/**
 * Crop the Dreamina watermarks (top-left "AI", bottom-right "DreaminaAI") off the
 * dish images by trimming a strip from the top and bottom of each PNG.
 *   npx tsx scripts/crop-watermark.ts
 * Destructive: overwrites the files. Re-run only if you re-add watermarked images.
 */
import sharp from "sharp";
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DIR = join(process.cwd(), "public", "dishes");
const TOP = 0.07; // trim 7% off the top  (removes top-left "AI")
const BOTTOM = 0.09; // trim 9% off the bottom (removes bottom-right "DreaminaAI")

async function main() {
  const files = readdirSync(DIR).filter((f) => f.endsWith(".png"));
  for (const f of files) {
    const path = join(DIR, f);
    const meta = await sharp(path).metadata();
    const w = meta.width!;
    const h = meta.height!;
    const top = Math.round(h * TOP);
    const height = h - top - Math.round(h * BOTTOM);
    const buf = await sharp(path).extract({ left: 0, top, width: w, height }).png().toBuffer();
    writeFileSync(path, buf);
    console.log(`✓ ${f}  ${w}x${h} -> ${w}x${height}`);
  }
}

main();
