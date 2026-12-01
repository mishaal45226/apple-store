// Adds the demo catalogue to the database (Apple products only, max 6 per category).
// Run:  npm run seed
// Safe to run again: products that already exist (same name) are skipped.
// Use  npm run seed -- --images  after adding photos, to update existing products.
// Use  npm run seed -- --prune   to delete every product that is NOT an Apple product in the list below (use this to clear Samsung etc. from an existing database).
// Use  npm run seed -- --reset   to delete ALL products first and add them again.
const { PrismaClient } = require("@prisma/client");
const { rows: allRows } = require("./products");
const { slug } = require("../scripts/lib");

const fs = require("fs");
const path = require("path");
const prisma = new PrismaClient();
const dir = path.join(__dirname, "..", "public", "images");

// The only products kept (names must match prisma/products.js exactly).
const KEEP = [
  // Phone (6)
  "iPhone 18 Pro Max", "iPhone 18 Pro", "iPhone Air", "iPhone 17 Pro Max", "iPhone 17 Pro", "iPhone 17",
  // Laptop (4)
  "MacBook Air 13-inch (M5)", "MacBook Air 15-inch (M5)", "MacBook Pro 14-inch (M5)", "MacBook Pro 16-inch (M5 Pro)",
  // Desktop (4)
  "iMac 24-inch (M4)", "Mac mini (M4)", "Mac mini (M4 Pro)", "Mac Studio (M4 Max)",
  // Watch (3)
  "Apple Watch Series 11", "Apple Watch Ultra 3", "Apple Watch SE 3",
  // Accessories (6)
  "AirPods Pro 3", "AirPods 4", "AirPods Max", "Apple Pencil Pro", "MagSafe Charger 25W", "AirTag (2-pack)",
];
const rows = allRows.filter((r) => KEEP.includes(r[2]));

// Picks the best picture that exists:  slug--color.(jpg|png|webp)  >  slug.(jpg|png|webp)  >  placeholder
const pickImage = (name, color) => {
  for (const base of [`${slug(name)}--${slug(color)}`, slug(name)]) {
    for (const ext of ["jpg", "jpeg", "png", "webp"]) {
      if (fs.existsSync(path.join(dir, `${base}.${ext}`))) return `/images/${base}.${ext}`;
    }
  }
  return "/placeholder.svg";
};

const buildDescription = (blurb, specs) => `${blurb}\n\nKey specifications\n${specs.map((s) => `• ${s}`).join("\n")}`;

async function main() {
  const missing = KEEP.filter((n) => !allRows.some((r) => r[2] === n));
  if (missing.length) console.log("WARNING: not found in prisma/products.js (check the spelling):", missing);

  if (process.argv.includes("--reset")) {
    const del = await prisma.product.deleteMany({});
    console.log(`Deleted ${del.count} existing products`);
  } else if (process.argv.includes("--prune")) {
    const del = await prisma.product.deleteMany({ where: { OR: [{ brand: { not: "Apple" } }, { name: { notIn: KEEP } }] } });
    console.log(`Deleted ${del.count} products that are not Apple / not in the keep list`);
  }

  let added = 0, skipped = 0;
  for (const [category, brand, name, price, , colors, specs, blurb] of rows) {
    const exists = await prisma.product.findFirst({ where: { name } });
    if (exists && process.argv.includes("--images")) {
      await prisma.product.update({
        where: { id: exists.id },
        data: { images: colors.map(([color, colorCode]) => ({ color, colorCode, image: pickImage(name, color) })) },
      });
      added++; continue;
    }
    if (exists) { skipped++; continue; }
    await prisma.product.create({
      data: {
        name,
        description: buildDescription(blurb, specs),
        price,
        brand,
        category,
        inStock: true,
        images: colors.map(([color, colorCode]) => ({ color, colorCode, image: pickImage(name, color) })),
      },
    });
    added++;
  }
  console.log(`Done. Added ${added}, skipped ${skipped} (already there).`);
  const estimated = rows.filter((r) => !r[4]).length;
  console.log(`Note: ${rows.length - estimated} prices were checked against Pakistani listings, ${estimated} are estimates - review them before going live.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());