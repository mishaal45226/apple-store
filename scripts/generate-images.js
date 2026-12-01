// Generates a clean product illustration (SVG) for every product + color into public/products.
// Run:  node scripts/generate-images.js
// Replace any file (or the image URL in the database / Admin panel) with a real photo whenever you like.
const fs = require("fs");
const path = require("path");
const { rows } = require("../prisma/products");
const { slug } = require("./lib");

const out = path.join(__dirname, "..", "public", "products");
fs.mkdirSync(out, { recursive: true });

const hex = (h) => h.replace("#", "");
const shade = (h, amt) => {
  const n = parseInt(hex(h), 16);
  const f = (v) => Math.max(0, Math.min(255, v + amt));
  return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("");
};
const isDark = (h) => {
  const n = parseInt(hex(h), 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 90;
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const shapes = {
  Phone: (c) => `
    <rect x="285" y="120" width="230" height="470" rx="40" fill="${shade(c, -25)}"/>
    <rect x="290" y="125" width="220" height="460" rx="36" fill="${c}"/>
    <rect x="312" y="150" width="176" height="410" rx="22" fill="#0d0e12"/>
    <rect x="312" y="150" width="176" height="410" rx="22" fill="url(#scr)"/>
    <rect x="370" y="162" width="60" height="16" rx="8" fill="#000"/>
    <rect x="462" y="190" width="6" height="50" rx="3" fill="${shade(c, -35)}"/>
    <g opacity=".9"><circle cx="338" cy="215" r="26" fill="#000" opacity=".25"/></g>`,
  Laptop: (c) => `
    <rect x="195" y="170" width="410" height="270" rx="16" fill="${shade(c, -25)}"/>
    <rect x="203" y="178" width="394" height="254" rx="10" fill="#0d0e12"/>
    <rect x="203" y="178" width="394" height="254" rx="10" fill="url(#scr)"/>
    <path d="M150 448 H650 L626 490 Q622 498 612 498 H188 Q178 498 174 490 Z" fill="${c}"/>
    <rect x="345" y="448" width="110" height="10" rx="5" fill="${shade(c, -35)}"/>`,
  Desktop: (c) => `
    <rect x="190" y="150" width="420" height="270" rx="14" fill="${shade(c, -25)}"/>
    <rect x="200" y="160" width="400" height="236" rx="8" fill="#0d0e12"/>
    <rect x="200" y="160" width="400" height="236" rx="8" fill="url(#scr)"/>
    <rect x="375" y="420" width="50" height="70" fill="${shade(c, -15)}"/>
    <rect x="320" y="488" width="160" height="14" rx="7" fill="${c}"/>`,
  Watch: (c) => `
    <rect x="345" y="70" width="110" height="130" rx="30" fill="${shade(c, -15)}"/>
    <rect x="345" y="400" width="110" height="130" rx="30" fill="${shade(c, -15)}"/>
    <rect x="285" y="190" width="230" height="230" rx="60" fill="${shade(c, -30)}"/>
    <rect x="293" y="198" width="214" height="214" rx="54" fill="${c}"/>
    <rect x="308" y="213" width="184" height="184" rx="42" fill="#0d0e12"/>
    <rect x="308" y="213" width="184" height="184" rx="42" fill="url(#scr)"/>
    <rect x="512" y="270" width="12" height="46" rx="5" fill="${shade(c, -35)}"/>
    <circle cx="400" cy="305" r="58" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>`,
  Bags: (c) => `
    <path d="M330 150 Q330 90 400 90 Q470 90 470 150" fill="none" stroke="${shade(c, -35)}" stroke-width="16" stroke-linecap="round"/>
    <rect x="230" y="140" width="340" height="400" rx="70" fill="${shade(c, -25)}"/>
    <rect x="236" y="146" width="328" height="388" rx="66" fill="${c}"/>
    <rect x="285" y="340" width="230" height="150" rx="30" fill="${shade(c, -18)}"/>
    <rect x="300" y="395" width="200" height="8" rx="4" fill="${shade(c, 40)}" opacity=".7"/>
    <rect x="275" y="190" width="250" height="14" rx="7" fill="${shade(c, -30)}"/>`,
  Accesories: (c) => `
    <rect x="270" y="230" width="260" height="210" rx="70" fill="${shade(c, -25)}"/>
    <rect x="276" y="236" width="248" height="198" rx="64" fill="${c}"/>
    <circle cx="360" cy="150" r="42" fill="${shade(c, -10)}"/><circle cx="440" cy="150" r="42" fill="${shade(c, -10)}"/>
    <circle cx="360" cy="150" r="22" fill="${shade(c, -35)}"/><circle cx="440" cy="150" r="22" fill="${shade(c, -35)}"/>
    <rect x="270" y="320" width="260" height="6" fill="${shade(c, -30)}" opacity=".6"/>
    <circle cx="400" cy="380" r="9" fill="${shade(c, 45)}" opacity=".8"/>`,
};

const wrap = (inner, name, colorName, c) => {
  const dark = isDark(c);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#faf8ff"/><stop offset="1" stop-color="#e9e3fb"/></linearGradient>
    <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d4de0"/><stop offset=".55" stop-color="#2f1d7a"/><stop offset="1" stop-color="#12123a"/></linearGradient>
    <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#2b1b6b" flood-opacity=".25"/></filter>
  </defs>
  <rect width="800" height="800" fill="url(#bg)"/>
  <circle cx="400" cy="340" r="300" fill="url(#glow)"/>
  <g filter="url(#sh)">${inner}</g>
  <text x="400" y="665" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="30" font-weight="700" fill="#2b1b6b">${esc(name.length > 34 ? name.slice(0, 33) + "…" : name)}</text>
  <text x="400" y="705" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="24" fill="#6b5fa3">${esc(colorName)}</text>
</svg>`;
};

let n = 0;
for (const [category, brand, name, , , colors] of rows) {
  for (const [colorName, code] of colors) {
    const svg = wrap(shapes[category](code), name, colorName, code);
    fs.writeFileSync(path.join(out, `${slug(name)}--${slug(colorName)}.svg`), svg);
    n++;
  }
}
console.log(`Generated ${n} images in public/products`);
