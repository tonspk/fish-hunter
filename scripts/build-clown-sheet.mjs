import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const inputPath = path.join(__dirname, "..", "assets", "fish-clown.png");
const outputPath = inputPath;

const FRAMES = 8;
const TAIL_SWING = 24;
const BODY_SWING = 8;

async function rotateAtAnchor(buffer, angleDeg, anchorX, anchorY) {
  const meta = await sharp(buffer).metadata();
  const w = meta.width;
  const h = meta.height;
  const margin = Math.ceil(Math.max(w, h) * 0.55);
  const canvasW = w + margin * 2;
  const canvasH = h + margin * 2;
  const cx = canvasW / 2;
  const cy = canvasH / 2;
  const left = Math.round(cx - anchorX);
  const top = Math.round(cy - anchorY);

  const centered = await sharp({
    create: { width: canvasW, height: canvasH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: buffer, left, top }])
    .png()
    .toBuffer();

  const rotated = await sharp(centered)
    .rotate(angleDeg, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const rMeta = await sharp(rotated).metadata();

  return { buffer: rotated, anchorX: rMeta.width / 2, anchorY: rMeta.height / 2 };
}

async function buildFrame(source, width, height, splitTail, phase) {
  const tailAngle = Math.sin(phase) * TAIL_SWING;
  const bodyAngle = Math.sin(phase + Math.PI * 0.45) * BODY_SWING;
  const cy = Math.floor(height / 2);
  const bodyW = width - splitTail;
  const attachX = 450 + splitTail;
  const attachY = 450 + cy;

  const tailBuf = await sharp(source)
    .extract({ left: 0, top: 0, width: splitTail, height })
    .toBuffer();
  const bodyBuf = await sharp(source)
    .extract({ left: splitTail, top: 0, width: bodyW, height })
    .toBuffer();

  const tail = await rotateAtAnchor(tailBuf, tailAngle, splitTail, cy);
  const body = await rotateAtAnchor(bodyBuf, bodyAngle, 0, cy);

  const tailLeft = Math.round(attachX - tail.anchorX);
  const tailTop = Math.round(attachY - tail.anchorY);
  const bodyLeft = Math.round(attachX - body.anchorX);
  const bodyTop = Math.round(attachY - body.anchorY);

  const tailMeta = await sharp(tail.buffer).metadata();
  const bodyMeta = await sharp(body.buffer).metadata();
  const minLeft = Math.min(tailLeft, bodyLeft);
  const minTop = Math.min(tailTop, bodyTop);
  const maxRight = Math.max(tailLeft + tailMeta.width, bodyLeft + bodyMeta.width);
  const maxBottom = Math.max(tailTop + tailMeta.height, bodyTop + bodyMeta.height);
  const pad = 20;
  const outW = maxRight - minLeft + pad * 2;
  const outH = maxBottom - minTop + pad * 2;

  return sharp({
    create: { width: outW, height: outH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      { input: tail.buffer, left: tailLeft - minLeft + pad, top: tailTop - minTop + pad },
      { input: body.buffer, left: bodyLeft - minLeft + pad, top: bodyTop - minTop + pad },
    ])
    .png()
    .toBuffer();
}

async function main() {
  const trimmed = await sharp(inputPath).trim({ threshold: 12 }).png().toBuffer();
  const meta = await sharp(trimmed).metadata();
  const width = meta.width;
  const height = meta.height;
  const splitTail = Math.round(width * 0.36);

  const frameBuffers = [];
  for (let i = 0; i < FRAMES; i++) {
    const phase = (i / FRAMES) * Math.PI * 2;
    const raw = await buildFrame(trimmed, width, height, splitTail, phase);
    const trimmedFrame = await sharp(raw).trim({ threshold: 12 }).png().toBuffer();
    frameBuffers.push(trimmedFrame);
  }

  const metas = await Promise.all(frameBuffers.map((buf) => sharp(buf).metadata()));
  const frameW = Math.max(...metas.map((m) => m.width));
  const frameH = Math.max(...metas.map((m) => m.height));
  const normalized = [];

  for (const frame of frameBuffers) {
    const m = await sharp(frame).metadata();
    normalized.push(
      await sharp({
        create: { width: frameW, height: frameH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
      })
        .composite([{ input: frame, left: Math.floor((frameW - m.width) / 2), top: Math.floor((frameH - m.height) / 2) }])
        .png()
        .toBuffer()
    );
  }

  await sharp({
    create: {
      width: frameW * FRAMES,
      height: frameH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(normalized.map((buf, i) => ({ input: buf, left: i * frameW, top: 0 })))
    .png()
    .toFile(outputPath);

  console.log(`fish-clown.png -> ${FRAMES} frames (${frameW}x${frameH}, sheet ${frameW * FRAMES}x${frameH})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
