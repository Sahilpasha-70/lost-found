// Builds the PNG icons (apple-touch and PWA) from app/icon.svg: node scripts/make-icons.mjs. The browser tab icon is app/icon.svg itself.
import sharp from "sharp";

const BG = "#fff8f6";
const RUST = "#b23f2a";
const logo = "app/icon.svg"; // the MVJ mark on its own, drawn as a vector

async function icon(size, { widthRatio, maskable = false }) {
  const mark = await sharp(logo, { density: 300 }).resize({ width: Math.round(size * widthRatio) }).toBuffer();
  const frame = maskable
    ? ""
    : `<rect x="${size * 0.04}" y="${size * 0.04}" width="${size * 0.92}" height="${size * 0.92}" rx="${size * 0.22}" fill="none" stroke="${RUST}" stroke-width="${size * 0.025}"/>`;
  const base = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${BG}"/>${frame}</svg>`);
  return sharp(base).composite([{ input: mark, gravity: "center", top: undefined, left: undefined }]).png().toBuffer();
}

const outputs = [
    ["app/apple-icon.png", 180, { widthRatio: 0.72 }],
  ["public/icons/icon-192.png", 192, { widthRatio: 0.66 }],
  ["public/icons/icon-512.png", 512, { widthRatio: 0.66 }],
  ["public/icons/maskable-512.png", 512, { widthRatio: 0.56, maskable: true }],
];
for (const [file, size, options] of outputs) {
  await sharp(await icon(size, options)).toFile(file);
  console.log("wrote", file);
}
