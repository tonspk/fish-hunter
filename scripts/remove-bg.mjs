import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.join(__dirname, "..", "assets");
const files = [
  "cannon-base.png",
  "cannon-barrel.png",
  "bullet.png",
  "muzzle-flash.png",
  // fish-neon.png — sprite sheet 5x5 โปร่งใส ห้าม remove-bg
  // fish-clown.png — sprite sheet 5x5 โปร่งใส ห้าม remove-bg
  // fish-angel.png — sprite sheet 5x5 โปร่งใส ห้าม remove-bg
  // fish-butterfly.png — sprite sheet 5x5 โปร่งใส ห้าม remove-bg
  // fish-puffer.png — sprite sheet 5x5 โปร่งใส ห้าม remove-bg
  // fish-turtle.png — sprite sheet 5x5 โปร่งใส ห้าม remove-bg
  // fish-ray.png — sprite sheet 5x5 โปร่งใส ห้าม remove-bg
  // fish-shark.png — sprite sheet 5x5 ใช้พื้นหลังดำตามต้นฉบับ ห้าม remove-bg
  // fish-boss.png — sprite sheet 5x5 โปร่งใส ห้าม remove-bg
  // fish-jelly.png — sprite sheet 4x4 (AutoSprite) โปร่งใสแล้ว ห้าม remove-bg
  // fish-seahorse.png — sprite sheet 4x4 (AutoSprite) โปร่งใสแล้ว ห้าม remove-bg
  // fish-lionfish.png — sprite sheet 4x4 (AutoSprite) โปร่งใสแล้ว ห้าม remove-bg
  // fish-octopus.png — sprite sheet 4x4 (AutoSprite) โปร่งใสแล้ว ห้าม remove-bg
  // fish-dragon.png — sprite sheet 4x4 (AutoSprite) โปร่งใสแล้ว ห้าม remove-bg
  // fish-death.png — legacy generic death VFX
  // fish-death-*.png — per-fish death sprite sheets (AutoSprite) ห้าม remove-bg
  // fish-boss-kraken.png, fish-boss-whale.png, fish-boss-megalodon.png — boss swim sheets (AutoSprite) ห้าม remove-bg
  // ui-btn-*.png, ui-mute-*.png — HUD bubble buttons (AutoSprite nobg) ห้าม remove-bg
];
const TOLERANCE = 52;

function close(a, b, tol = TOLERANCE) {
  return (
    Math.abs(a[0] - b[0]) <= tol &&
    Math.abs(a[1] - b[1]) <= tol &&
    Math.abs(a[2] - b[2]) <= tol
  );
}

async function removeBg(filePath) {
  const { data, info } = await sharp(filePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const px = data;

  const sample = (x, y) => {
    const i = (y * width + x) * channels;
    return [px[i], px[i + 1], px[i + 2]];
  };

  const refs = [
    sample(0, 0),
    sample(width - 1, 0),
    sample(0, height - 1),
    sample(width - 1, height - 1),
    sample(Math.floor(width / 2), 0),
    sample(Math.floor(width / 2), height - 1),
    sample(0, Math.floor(height / 2)),
    sample(width - 1, Math.floor(height / 2)),
  ];

  const isBgColor = (x, y) => refs.some((ref) => close(sample(x, y), ref));

  const visited = new Uint8Array(width * height);
  const queue = [];

  const pushIfBg = (x, y) => {
    const idx = y * width + x;
    if (visited[idx] || !isBgColor(x, y)) return;
    visited[idx] = 1;
    queue.push([x, y]);
  };

  for (let x = 0; x < width; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    pushIfBg(0, y);
    pushIfBg(width - 1, y);
  }

  let removed = 0;
  while (queue.length) {
    const [x, y] = queue.pop();
    const i = (y * width + x) * channels;
    px[i + 3] = 0;
    removed++;

    if (x + 1 < width) pushIfBg(x + 1, y);
    if (x > 0) pushIfBg(x - 1, y);
    if (y + 1 < height) pushIfBg(x, y + 1);
    if (y > 0) pushIfBg(x, y - 1);
  }

  // soften edge pixels next to transparency
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      if (px[i + 3] === 0) continue;
      const neighbors = [
        [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1],
      ];
      if (neighbors.some(([nx, ny]) => {
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) return false;
        return px[(ny * width + nx) * channels + 3] === 0;
      })) {
        px[i + 3] = Math.floor(px[i + 3] * 0.55);
      }
    }
  }

  await sharp(px, { raw: { width, height, channels } })
    .png()
    .toFile(filePath);

  const pct = Math.round((removed * 100) / (width * height));
  console.log(`${path.basename(filePath)}: removed ${pct}% background`);
}

for (const name of files) {
  await removeBg(path.join(assetsDir, name));
}

console.log("done");
