/**
 * Run this once with Node.js to generate the PNG icons:
 *   node icons/generate-icons.js
 *
 * Requires the `canvas` package: npm install canvas
 * (Only needed once to create the icon files — not a runtime dependency.)
 */
const { createCanvas } = require("canvas");
const fs = require("fs");
const path = require("path");

const SIZES = [16, 48, 128];

for (const size of SIZES) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");

  // Background circle — LinkedIn blue
  ctx.fillStyle = "#0a66c2";
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();

  // Letter "G" for Ghostwriter
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${Math.round(size * 0.55)}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("G", size / 2, size / 2 + size * 0.03);

  const buffer = canvas.toBuffer("image/png");
  const outPath = path.join(__dirname, `icon${size}.png`);
  fs.writeFileSync(outPath, buffer);
  console.log(`Created ${outPath}`);
}
