// Gera os ícones do app a partir do lacre. Uso: node scripts/icons.mjs
import sharp from "sharp";

const icon = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#0b1430"/>
<g transform="translate(256 256) scale(${scale})">
<path fill="#f2794b" d="M8-188c58-8 103 20 139 58 38 40 51 83 43 136-7 55-27 100-73 133-42 31-86 53-139 45-55-8-99-33-131-78-31-43-43-88-33-141 9-51 33-91 76-119 37-25 73-28 118-34z"/>
<circle r="128" fill="none" stroke="#a83c14" stroke-width="9"/>
<path d="M0-78C8-20 20-8 78 0 20 8 8 20 0 78-8 20-20 8-78 0-20-8-8-20 0-78z" fill="#0b1430"/>
</g></svg>`;

for (const [file, size, scale] of [
  ["icon-192", 192, 1.05],
  ["icon-512", 512, 1.05],
  ["icon-maskable", 512, 0.8],
  ["apple-icon", 180, 0.95],
]) {
  await sharp(Buffer.from(icon(scale)), { density: 144 }).resize(size, size).png().toFile(`public/${file}.png`);
}
