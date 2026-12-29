// Gera a textura de papel que cobre o app. Uso: node scripts/grain.mjs
import sharp from "sharp";

const size = 220;
let seed = 27;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pixels = Buffer.alloc(size * size * 4);
for (let i = 0; i < size * size; i++) {
  const tone = random() > 0.5 ? 255 : 0;
  pixels.set([tone, tone, tone, Math.round(random() ** 2 * 13)], i * 4);
}
await sharp(pixels, { raw: { width: size, height: size, channels: 4 } }).png({ palette: true, colours: 32 }).toFile("public/grain.png");
