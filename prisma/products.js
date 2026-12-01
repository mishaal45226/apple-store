// SmartTech demo catalogue - Apple products only. Prices are in Pakistani Rupees (PKR).
// v:1  = price checked against Pakistani listings (Nov 2026)
// v:0  = estimate - please check before going live (client can change prices in Admin > Manage Products)
// Row format: [category, brand, name, price, v, [[colorName, hex], ...], [specs...], blurb]

const C = {
  black: ["Black", "#1c1c1e"], white: ["White", "#f5f5f7"], silver: ["Silver", "#c9ccd1"], gray: ["Space Gray", "#6e6e73"],
  blue: ["Blue", "#2f5fd0"], navy: ["Navy", "#1f2d4d"], green: ["Green", "#2e7d5b"], red: ["Red", "#d0312d"],
  gold: ["Gold", "#d9b36c"], pink: ["Pink", "#e9a8b8"], purple: ["Purple", "#7a5cc7"], orange: ["Orange", "#e8803a"],
  graphite: ["Graphite", "#383838"], titanium: ["Titanium", "#b8aea0"], midnight: ["Midnight", "#232a3b"], starlight: ["Starlight", "#ece6da"],
  brown: ["Brown", "#6b4a32"], gray2: ["Gray", "#808080"], beige: ["Beige", "#d8c8ad"], mint: ["Mint", "#a8d8c4"],
};
const c = (...k) => k.map((x) => (typeof x === "string" ? C[x] : x));

const rows = [
  // ---------------------------------------------------------------- PHONES
  ["Phone", "Apple", "iPhone 18 Pro", 565000, 1, c("black", "silver", ["Glacier", "#b9d3e6"], ["Burgundy", "#6e1f33"]),
    ["Display: 6.3-inch Super Retina XDR OLED, 2622 x 1206 (460 ppi), 120Hz ProMotion, Always-On", "Chip: A20 Pro, 6-core CPU, 7-core GPU with Neural Accelerators", "RAM: 12GB", "Rear camera: 48MP Pro Fusion system (Main with variable aperture f/1.48-f/4.0, Ultra Wide, Telephoto), up to 8x optical-quality zoom", "Front camera: 18MP Center Stage", "Battery: up to 33 hours video streaming, fast charge 50% in about 30 minutes (35W adapter)", "Build: aluminium unibody, Ceramic Shield 2 front, Ceramic Shield back, 211 g", "OS: iOS with Apple Intelligence and Siri AI", "Storage & price in Pakistan: 256GB Rs 565,000 | 512GB Rs 649,999 | 1TB Rs 819,999 | 2TB Rs 1,075,000", "Warranty: PTA approved, official Apple distributor warranty"],
    "Apple's newest Pro iPhone with the vapor-cooled A20 Pro chip and a camera that adjusts its aperture like a real lens."],
  ["Phone", "Apple", "iPhone 18 Pro Max", 605000, 1, c("black", "silver", ["Glacier", "#b9d3e6"], ["Burgundy", "#6e1f33"]),
    ["Display: 6.9-inch Super Retina XDR OLED, 2868 x 1320 (460 ppi), 120Hz ProMotion, Always-On", "Chip: A20 Pro, 6-core CPU, 7-core GPU with Neural Accelerators", "RAM: 12GB", "Rear camera: 48MP Pro Fusion system (Main with variable aperture, Ultra Wide, Telephoto), up to 8x optical-quality zoom", "Front camera: 18MP Center Stage", "Battery: up to 43 hours video playback, the longest of any iPhone", "Build: aluminium unibody, Ceramic Shield 2 front, Ceramic Shield back, 249 g", "OS: iOS with Apple Intelligence and Siri AI", "Storage & price in Pakistan: 256GB Rs 605,000 | 512GB Rs 690,000 | 1TB Rs 860,000 | 2TB Rs 1,115,000", "Warranty: PTA approved, official Apple distributor warranty"],
    "The biggest screen and the longest battery life ever in an iPhone."],
  ["Phone", "Apple", "iPhone Air", 340000, 0, c(["Sky Blue", "#b7d3ea"], ["Light Gold", "#e6d5b0"], "white", ["Space Black", "#232326"]),
    ["Display: 6.5-inch Super Retina XDR OLED, 120Hz ProMotion", "Chip: A19 Pro, 5-core GPU with Neural Accelerators", "Rear camera: 48MP Fusion Main", "Front camera: 18MP Center Stage", "Battery: up to 27 hours video playback", "Build: ultra-thin titanium design", "Storage: 256GB / 512GB / 1TB"],
    "Apple's thinnest and lightest iPhone with pro-level performance."],
  ["Phone", "Apple", "iPhone 17 Pro Max", 480000, 0, c(["Cosmic Orange", "#d9742e"], ["Deep Blue", "#1f3358"], "silver"),
    ["Display: 6.9-inch Super Retina XDR OLED, 120Hz ProMotion", "Chip: A19 Pro", "RAM: 12GB", "Rear camera: 48MP triple system with 8x zoom", "Front camera: 18MP Center Stage", "Battery: up to 39 hours video playback", "Storage: 256GB / 512GB / 1TB / 2TB"],
    "Last year's flagship at a more friendly price, still a powerhouse."],
  ["Phone", "Apple", "iPhone 17 Pro", 430000, 0, c(["Cosmic Orange", "#d9742e"], ["Deep Blue", "#1f3358"], "silver"),
    ["Display: 6.3-inch Super Retina XDR OLED, 120Hz ProMotion", "Chip: A19 Pro with vapor chamber cooling", "RAM: 12GB", "Rear camera: 48MP triple system", "Front camera: 18MP Center Stage", "Storage: 256GB / 512GB / 1TB"],
    "Pro performance and the 48MP triple camera in a pocket-friendly size."],
  ["Phone", "Apple", "iPhone 17", 300000, 0, c("black", "white", ["Mist Blue", "#aebfd1"], ["Sage", "#9fae92"], ["Lavender", "#c4b5d9"]),
    ["Display: 6.3-inch Super Retina XDR OLED, 120Hz ProMotion", "Chip: A19", "Rear camera: 48MP Fusion Main + 48MP Ultra Wide", "Front camera: 18MP Center Stage", "Storage: 256GB / 512GB"],
    "The all-rounder iPhone with a 120Hz display and a great dual camera."],
  // ---------------------------------------------------------------- LAPTOPS
  ["Laptop", "Apple", "MacBook Air 13-inch (M5)", 369999, 0, c("midnight", "starlight", "silver", "gray"),
    ["Chip: Apple M5, 10-core CPU", "Display: 13.6-inch Liquid Retina, 500 nits", "Memory: 16GB unified", "Storage: 512GB SSD", "Battery: up to 18 hours", "Weight: 1.24 kg, fanless design", "Ports: 2x Thunderbolt, MagSafe, headphone jack"],
    "Light, silent and fast. The everyday MacBook."],
  ["Laptop", "Apple", "MacBook Air 15-inch (M5)", 449999, 0, c("midnight", "starlight", "silver", "gray"),
    ["Chip: Apple M5", "Display: 15.3-inch Liquid Retina", "Memory: 16GB unified", "Storage: 512GB SSD", "Battery: up to 18 hours", "Weight: 1.51 kg"],
    "More screen for multitasking, still thin and fanless."],
  ["Laptop", "Apple", "MacBook Pro 14-inch (M5)", 549999, 0, c(["Space Black", "#2a2a2c"], "silver"),
    ["Chip: Apple M5, 10-core CPU and GPU", "Display: 14.2-inch Liquid Retina XDR, 120Hz", "Memory: 16GB unified", "Storage: 512GB SSD", "Battery: up to 24 hours", "Ports: 3x Thunderbolt 4, HDMI, SDXC, MagSafe"],
    "Pro display and all-day battery for creators."],
  ["Laptop", "Apple", "MacBook Pro 16-inch (M5 Pro)", 929999, 0, c(["Space Black", "#2a2a2c"], "silver"),
    ["Chip: Apple M5 Pro", "Display: 16.2-inch Liquid Retina XDR, 120Hz", "Memory: 24GB unified", "Storage: 1TB SSD", "Battery: up to 22 hours"],
    "Desktop-class power for video, 3D and development."],
  // ---------------------------------------------------------------- DESKTOPS
  ["Desktop", "Apple", "iMac 24-inch (M4)", 479999, 0, c(["Blue", "#6a8fcf"], ["Silver", "#d3d5d9"], ["Pink", "#e8aab8"], ["Green", "#7fb08a"], ["Yellow", "#ecd36a"], ["Orange", "#e8935a"], ["Purple", "#a592d6"]),
    ["Chip: Apple M4, 10-core CPU and GPU", "Display: 24-inch 4.5K Retina", "Memory: 16GB", "Storage: 256GB SSD", "Camera: 12MP Center Stage", "Includes: Magic Keyboard and Magic Mouse"],
    "A gorgeous all-in-one in seven colors."],
  ["Desktop", "Apple", "Mac mini (M4)", 209999, 0, c("silver"),
    ["Chip: Apple M4", "Memory: 16GB", "Storage: 256GB SSD", "Ports: 3x Thunderbolt 4, HDMI, Gigabit Ethernet, 2 USB-C front", "Size: 12.7 x 12.7 cm"],
    "Tiny desktop with big performance."],
  ["Desktop", "Apple", "Mac mini (M4 Pro)", 429999, 0, c("silver"),
    ["Chip: Apple M4 Pro, 12-core CPU", "Memory: 24GB", "Storage: 512GB SSD", "Ports: 3x Thunderbolt 5, HDMI, 10Gb Ethernet option"],
    "Pro performance in a palm-sized box."],
  ["Desktop", "Apple", "Mac Studio (M4 Max)", 799999, 0, c("silver"),
    ["Chip: Apple M4 Max", "Memory: 36GB", "Storage: 512GB SSD", "Ports: 4x Thunderbolt 5, 10Gb Ethernet, SD card"],
    "Workstation power for editors and 3D artists."],
  // ---------------------------------------------------------------- WATCHES
  ["Watch", "Apple", "Apple Watch Series 11", 119999, 0, c(["Jet Black", "#1b1b1d"], ["Rose Gold", "#e5b9a6"], "silver", ["Space Gray", "#5f6064"]),
    ["Sizes: 42mm / 46mm", "Display: Always-On Retina, Ion-X glass", "Health: ECG, blood oxygen, sleep score, hypertension notifications", "Battery: up to 24 hours", "Connectivity: GPS / GPS + Cellular"],
    "The everyday Apple Watch with a longer battery."],
  ["Watch", "Apple", "Apple Watch Ultra 3", 269999, 0, c(["Natural Titanium", "#b8aea0"], ["Black Titanium", "#2b2b2d"]),
    ["Size: 49mm titanium case", "Display: brightest Apple Watch display, 3000 nits", "Battery: up to 42 hours", "Features: dual-frequency GPS, 100m water resistance, satellite connectivity"],
    "Built for adventure with a titanium case."],
  ["Watch", "Apple", "Apple Watch SE 3", 69999, 0, c(["Midnight", "#232a3b"], ["Starlight", "#ece6da"]),
    ["Sizes: 40mm / 44mm", "Display: Always-On Retina", "Health: heart rate, sleep tracking, crash detection", "Battery: up to 18 hours"],
    "The affordable way into Apple Watch."],
  // ---------------------------------------------------------------- ACCESSORIES
  ["Accesories", "Apple", "AirPods Pro 3", 74999, 0, c("white"),
    ["Features: Active Noise Cancellation, Adaptive Audio, heart rate sensing", "Battery: up to 8 hours (case up to 24 hours)", "Charging: USB-C / MagSafe"],
    "Apple's best earbuds with stronger noise cancellation."],
  ["Accesories", "Apple", "AirPods 4", 39999, 0, c("white"),
    ["Features: open-ear design, Personalized Spatial Audio", "Battery: up to 5 hours (case up to 30 hours)", "Charging: USB-C"],
    "Comfortable everyday AirPods."],
  ["Accesories", "Apple", "AirPods Max", 164999, 0, c(["Space Gray", "#6e6e73"], "silver", ["Blue", "#8da9c4"], ["Pink", "#e9b9c4"], ["Green", "#a8c7b0"]),
    ["Features: Active Noise Cancellation, Spatial Audio", "Battery: up to 20 hours", "Charging: USB-C"],
    "Premium over-ear headphones."],
  ["Accesories", "Apple", "Apple Pencil Pro", 42999, 0, c("white"),
    ["Features: squeeze, barrel roll, haptic feedback, Find My", "Compatible with: iPad Pro (M4), iPad Air (M2+)"],
    "The most advanced Apple Pencil."],
  ["Accesories", "Apple", "MagSafe Charger 25W", 14999, 0, c("white"),
    ["Charging: up to 25W with 30W adapter", "Compatible with: iPhone 12 and newer, AirPods"],
    "Snap-on wireless charging."],
  ["Accesories", "Apple", "AirTag (2-pack)", 21999, 0, c("white"),
    ["Features: Precision Finding, Find My network", "Battery: replaceable CR2032"],
    "Never lose your keys again."],
];

module.exports = { rows };
