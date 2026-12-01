// Writes IMAGE-LIST.csv: the exact file name to use for each product photo. Run: npm run images:list
const fs = require("fs");
const { rows } = require("../prisma/products");
const { slug } = require("./lib");
const lines = ["category,brand,product,color,one_photo_for_all_colors,photo_for_this_color"];
for (const [category, brand, name, , , colors] of rows)
  for (const [color] of colors)
    lines.push([category, brand, `"${name}"`, color, `${slug(name)}.jpg`, `${slug(name)}--${slug(color)}.jpg`].join(","));
fs.writeFileSync("IMAGE-LIST.csv", lines.join("\n"));
console.log("Wrote IMAGE-LIST.csv");
