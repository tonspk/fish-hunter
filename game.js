/* Fish Hunter — เกมยิงปลาเพื่อความบันเทิง (ไม่ใช้เงินจริง) */

"use strict";

/* ---------- canvas ---------- */

const canvas = document.getElementById("sea");
const ctx = canvas.getContext("2d");

let W = 0;
let H = 0;
let DPR = 1;
let bgCanvas = null;

const BG = {
  img: new Image(),
  ready: false,
};

const CANNON = {
  unit: new Image(),
  ready: false,
  unitSheet: null,
  unitBounds: null,
  unitDraw: null,
};

const CANNON_UNIT_SHEET = { frames: 16, fps: 22, cols: 4, rows: 4 };
const CANNON_FIRE_ANIM_MS = 680;

function measureSprite(img) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 12) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }
  if (maxX < minX) {
    return { sx: 0, sy: 0, sw: w, sh: h, pivotX: w / 2, pivotY: h, muzzleY: 0 };
  }
  return {
    sx: minX,
    sy: minY,
    sw: maxX - minX + 1,
    sh: maxY - minY + 1,
    pivotX: (minX + maxX + 1) / 2,
    pivotY: maxY + 1,
    muzzleY: minY,
  };
}

const FX = {
  bullet: new Image(),
  muzzle: new Image(),
  ready: false,
  bulletBounds: null,
  muzzleBounds: null,
  bulletDraw: null,
  muzzleDraw: null,
};

const DEATH_SPRITES = {};

const DEATH_SHEET = { frames: 16, fps: 24, cols: 4, rows: 4 };

function measureSpriteFrameCell(img, frameIndex, frameW, frameH, cols, pivotYRatio = 0.52) {
  const col = frameIndex % cols;
  const row = Math.floor(frameIndex / cols);
  const ox = col * frameW;
  const oy = row * frameH;
  return {
    sx: ox,
    sy: oy,
    sw: frameW,
    sh: frameH,
    pivotX: ox + frameW / 2,
    pivotY: oy + frameH * pivotYRatio,
  };
}

function measureSpriteCenter(img) {
  const bounds = measureSprite(img);
  bounds.pivotX = bounds.sx + bounds.sw / 2;
  bounds.pivotY = bounds.sy + bounds.sh / 2;
  return bounds;
}

function measureSpriteInFrame(img, frameIndex, frameW, frameH, cols) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const col = frameIndex % cols;
  const row = Math.floor(frameIndex / cols);
  const ox = col * frameW;
  const oy = row * frameH;
  const c = document.createElement("canvas");
  c.width = frameW;
  c.height = frameH;
  const g = c.getContext("2d");
  g.drawImage(img, ox, oy, frameW, frameH, 0, 0, frameW, frameH);
  const data = g.getImageData(0, 0, frameW, frameH).data;
  let minX = frameW;
  let minY = frameH;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < frameH; y++) {
    for (let x = 0; x < frameW; x++) {
      if (data[(y * frameW + x) * 4 + 3] > 12) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }
  if (maxX < minX) {
    return {
      sx: ox,
      sy: oy,
      sw: frameW,
      sh: frameH,
      pivotX: ox + frameW / 2,
      pivotY: oy + frameH / 2,
    };
  }
  return {
    sx: ox + minX,
    sy: oy + minY,
    sw: maxX - minX + 1,
    sh: maxY - minY + 1,
    pivotX: ox + (minX + maxX + 1) / 2,
    pivotY: oy + (minY + maxY + 1) / 2,
  };
}

function measureSpriteBottomCenter(img) {
  const bounds = measureSprite(img);
  bounds.pivotX = bounds.sx + bounds.sw / 2;
  bounds.pivotY = bounds.sy + bounds.sh;
  return bounds;
}

const FISH_SPRITES = {};
const ITEM_SPRITES = {};

const FISH_SHEETS = {
  neon: { frames: 25, fps: 10, cols: 5, rows: 5 },
  clown: { frames: 25, fps: 10, cols: 5, rows: 5 },
  shark: { frames: 25, fps: 12, cols: 5, rows: 5 },
  turtle: { frames: 25, fps: 10, cols: 5, rows: 5 },
  puffer: { frames: 25, fps: 10, cols: 5, rows: 5 },
  butterfly: { frames: 25, fps: 10, cols: 5, rows: 5 },
  boss: { frames: 25, fps: 8, cols: 5, rows: 5 },
  "boss-kraken": {
    frames: 7,
    fps: 8,
    cols: 5,
    rows: 5,
    frameSequence: [0, 1, 2, 3, 4, 5, 6],
  },
  "boss-whale": { frames: 25, fps: 8, cols: 5, rows: 5 },
  ray: { frames: 25, fps: 10, cols: 5, rows: 5 },
  angel: { frames: 25, fps: 10, cols: 5, rows: 5 },
  jelly: { frames: 16, fps: 10, cols: 4, rows: 4 },
  seahorse: { frames: 16, fps: 10, cols: 4, rows: 4 },
  lionfish: { frames: 16, fps: 10, cols: 4, rows: 4 },
  octopus: { frames: 16, fps: 10, cols: 4, rows: 4 },
  dragon: { frames: 16, fps: 9, cols: 4, rows: 4 },
};

const FISH_TAIL_SPLIT = {
  neon: 0.34,
  clown: 0.40,
  angel: 0.36,
  butterfly: 0.38,
  puffer: 0.32,
  turtle: 0.24,
  ray: 0.30,
  shark: 0.28,
  boss: 0.32,
  "boss-kraken": 0.30,
  "boss-whale": 0.28,
  jelly: 0.26,
  seahorse: 0.24,
  lionfish: 0.32,
  octopus: 0.28,
  dragon: 0.34,
};

function getTailSplit(typeKey) {
  return FISH_TAIL_SPLIT[typeKey] ?? 0.36;
}

function getTailWagAngle(f) {
  const rate = 9 + f.speed * 0.035;
  return Math.sin(f.t * rate + f.phase) * 0.55;
}

function sheetGrid(sheet) {
  return {
    cols: sheet.cols ?? sheet.frames,
    rows: sheet.rows ?? 1,
  };
}

function layoutFishSprite(type, spr) {
  const sheet = FISH_SHEETS[type.key];
  if (sheet) {
    const { cols, rows } = sheetGrid(sheet);
    const fw = frameW(spr, sheet);
    const fh = frameH(spr, sheet);
    if (spr.img.naturalWidth >= fw * cols && spr.img.naturalHeight >= fh * rows) {
      const indices = sheet.frameSequence || Array.from({ length: sheet.frames }, (_, i) => i);
      spr.frames = indices.length;
      spr.fps = sheet.fps;
      spr.cols = cols;
      spr.frameW = fw;
      spr.frameH = fh;
      spr.frameBounds = [];
      let maxHalfW = 0;
      let maxHalfH = 0;
      const displayH = type.size * 2.35;
      for (const sheetIndex of indices) {
        const bounds = sheet.useFullCell
          ? measureSpriteFrameCell(spr.img, sheetIndex, fw, fh, cols)
          : measureSpriteInFrame(spr.img, sheetIndex, fw, fh, cols);
        spr.frameBounds.push(bounds);
        const cropW = sheet.useFullCell ? fw : bounds.sw;
        const cropH = sheet.useFullCell ? fh : bounds.sh;
        const scale = displayH / cropH;
        maxHalfW = Math.max(maxHalfW, (cropW * scale) / 2);
        maxHalfH = Math.max(maxHalfH, (cropH * scale) / 2);
      }
      spr.scale = displayH / (sheet.useFullCell ? fh : spr.frameBounds[0].sh);
      if (type.kind === "boss" && spr.frameBounds.length > 1) {
        // ยึด pivot ให้คงที่ทุกเฟรม กันบอสสั่นตอนกรอบ trim ขยับ —
        // แต่ pivot เป็นพิกัดสัมบูรณ์ (รวม offset เซลล์) จึงต้องยึดแบบ "ภายในเซลล์"
        // แล้วบวก offset ของเซลล์เฟรมนั้นกลับ ไม่งั้นเฟรมที่อยู่คนละเซลล์จะวาปออกไป
        const i0 = indices[0];
        const localX = spr.frameBounds[0].pivotX - (i0 % cols) * fw;
        const localY = spr.frameBounds[0].pivotY - Math.floor(i0 / cols) * fh;
        indices.forEach((sheetIndex, k) => {
          spr.frameBounds[k].pivotX = localX + (sheetIndex % cols) * fw;
          spr.frameBounds[k].pivotY = localY + Math.floor(sheetIndex / cols) * fh;
        });
      }
      spr.halfW = maxHalfW;
      spr.halfH = maxHalfH;
      spr.bounds = spr.frameBounds[0];
      return;
    }
  }

  spr.frames = 0;
  spr.frameBounds = null;
  spr.bounds = measureSpriteCenter(spr.img);
  const displayH = type.size * 2.35;
  spr.scale = displayH / spr.bounds.sh;
  spr.halfW = (spr.bounds.sw * spr.scale) / 2;
  spr.halfH = (spr.bounds.sh * spr.scale) / 2;
}

function frameW(spr, sheet) {
  const { cols } = sheetGrid(sheet);
  return Math.floor(spr.img.naturalWidth / cols);
}

function frameH(spr, sheet) {
  const { rows } = sheetGrid(sheet);
  return Math.floor(spr.img.naturalHeight / rows);
}

function updateFishLayouts() {
  FISH_TYPES.forEach((type) => {
    const spr = FISH_SPRITES[type.key];
    if (!spr?.img?.naturalWidth) return;
    layoutFishSprite(type, spr);
  });
}

function updateItemLayouts() {
  ITEM_PICKUP_TYPES.forEach((type) => {
    const spr = ITEM_SPRITES[type.key];
    if (!spr?.img?.naturalWidth) return;
    spr.bounds = measureSpriteCenter(spr.img);
  });
}

function layoutDeathSprite(type, spr) {
  const sheet = DEATH_SHEET;
  const { cols, rows } = sheetGrid(sheet);
  const fw = Math.floor(spr.img.naturalWidth / cols);
  const fh = Math.floor(spr.img.naturalHeight / rows);
  if (spr.img.naturalWidth < fw * cols || spr.img.naturalHeight < fh * rows) return;

  spr.frames = sheet.frames;
  spr.fps = sheet.fps;
  spr.cols = cols;
  spr.frameW = fw;
  spr.frameH = fh;
  spr.frameBounds = [];
  for (let i = 0; i < sheet.frames; i++) {
    spr.frameBounds.push(measureSpriteInFrame(spr.img, i, fw, fh, cols));
  }
  const displayH = type.size * 2.35;
  spr.scale = displayH / spr.frameBounds[0].sh;
  spr.ready = true;
}

function updateDeathLayouts() {
  FISH_TYPES.forEach((type) => {
    const spr = DEATH_SPRITES[type.key];
    if (!spr?.img?.naturalWidth) return;
    layoutDeathSprite(type, spr);
  });
}

function getFishHalfSize(f) {
  const spr = FISH_SPRITES[f.type.key];
  if (spr?.halfW && spr?.halfH) {
    const tailPad = spr.halfW * getTailSplit(f.type.key) * 0.28;
    return { halfW: spr.halfW + tailPad * 0.12, halfH: spr.halfH + tailPad };
  }
  const halfH = f.type.size * 1.175;
  return { halfW: halfH * 1.35, halfH };
}

function worldToFishLocal(f, wx, wy) {
  const dx = wx - f.x;
  const dy = wy - f.y;
  const ang = Math.sin(f.t * 7 + f.phase) * 0.12 * 0.28 + getTailWagAngle(f) * 0.12;
  const cos = Math.cos(-ang);
  const sin = Math.sin(-ang);
  const rx = dx * cos - dy * sin;
  const ry = dx * sin + dy * cos;
  return { x: rx * f.dir, y: ry };
}

function pointInFish(f, wx, wy, pad = 1.08) {
  const { halfW, halfH } = getFishHalfSize(f);
  const loc = worldToFishLocal(f, wx, wy);
  return Math.abs(loc.x) <= halfW * pad && Math.abs(loc.y) <= halfH * pad;
}

function fishHitByCircle(f, cx, cy, r) {
  const { halfW, halfH } = getFishHalfSize(f);
  const loc = worldToFishLocal(f, cx, cy);
  const clampX = Math.max(-halfW, Math.min(halfW, loc.x));
  const clampY = Math.max(-halfH, Math.min(halfH, loc.y));
  const dx = loc.x - clampX;
  const dy = loc.y - clampY;
  return dx * dx + dy * dy <= r * r;
}

function updateFxLayout() {
  if (!FX.bullet.naturalWidth || !FX.muzzle.naturalWidth) return;

  FX.bulletBounds = measureSpriteCenter(FX.bullet);
  FX.muzzleBounds = measureSpriteBottomCenter(FX.muzzle);

  const bulletScale = 16 / FX.bulletBounds.sh;
  FX.bulletDraw = {
    scale: bulletScale,
    w: FX.bulletBounds.sw * bulletScale,
    h: FX.bulletBounds.sh * bulletScale,
  };

  const muzzleScale = 46 / FX.muzzleBounds.sh;
  FX.muzzleDraw = {
    scale: muzzleScale,
    w: FX.muzzleBounds.sw * muzzleScale,
    h: FX.muzzleBounds.sh * muzzleScale,
  };
}

function findBaseMount(img, bounds) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, w, h).data;
  const cx = Math.round(bounds.pivotX);
  let mountY = bounds.sy + bounds.sh * 0.36;
  let seenHole = false;

  for (let y = bounds.sy; y <= bounds.sy + bounds.sh; y++) {
    const alpha = data[(y * w + cx) * 4 + 3];
    if (alpha <= 12) seenHole = true;
    else if (seenHole) {
      mountY = y + Math.round(bounds.sh * 0.03);
      break;
    }
  }

  return { mountX: bounds.pivotX, mountY };
}

function tuneBarrelPivot(bounds) {
  return {
    ...bounds,
    pivotY: bounds.sy + bounds.sh * 0.97,
  };
}

function refineUnitFrameAnchors(img, frameIndex, fw, fh, cols, bounds) {
  const col = frameIndex % cols;
  const row = Math.floor(frameIndex / cols);
  const ox = col * fw;
  const oy = row * fh;
  const c = document.createElement("canvas");
  c.width = fw;
  c.height = fh;
  const g = c.getContext("2d");
  g.drawImage(img, ox, oy, fw, fh, 0, 0, fw, fh);
  const data = g.getImageData(0, 0, fw, fh).data;

  // แกนลำกล้อง = centroid ถ่วงน้ำหนัก alpha ของส่วนบนของปืน (ตัวลำกล้อง)
  const barrelScanEnd = Math.floor(fh * 0.45);
  let muzzleLocalY = fh;
  let barrelSumX = 0;
  let barrelCount = 0;
  for (let y = 0; y < barrelScanEnd; y++) {
    for (let x = 0; x < fw; x++) {
      const a = data[(y * fw + x) * 4 + 3];
      if (a > 20) {
        if (y < muzzleLocalY) muzzleLocalY = y;
        barrelSumX += x;
        barrelCount++;
      }
    }
  }
  const muzzleLocalX = barrelCount ? barrelSumX / barrelCount : fw / 2;

  // จุดหมุน = centroid ของฐานปืนด้านล่าง
  const baseScanStart = Math.floor(fh * 0.62);
  let pivotLocalY = 0;
  let pivotSumX = 0;
  let pivotCount = 0;
  for (let y = fh - 1; y >= baseScanStart; y--) {
    for (let x = 0; x < fw; x++) {
      if (data[(y * fw + x) * 4 + 3] > 20) {
        if (y > pivotLocalY) pivotLocalY = y;
        pivotSumX += x;
        pivotCount++;
      }
    }
  }

  if (pivotCount) {
    bounds.pivotX = ox + pivotSumX / pivotCount;
    bounds.pivotY = oy + pivotLocalY + 1;
  }
  bounds.muzzleX = ox + muzzleLocalX;
  bounds.muzzleY = oy + (muzzleLocalY < fh ? muzzleLocalY : 0);
}

function measureCannonFrame(img, frameIndex, frameW, frameH, cols, kind) {
  const bounds = measureSpriteInFrame(img, frameIndex, frameW, frameH, cols);
  bounds.pivotX = bounds.sx + bounds.sw / 2;
  if (kind === "unit") {
    refineUnitFrameAnchors(img, frameIndex, frameW, frameH, cols, bounds);
  } else if (kind === "base") {
    bounds.pivotY = bounds.sy + bounds.sh;
  } else {
    bounds.muzzleY = bounds.sy;
    bounds.pivotY = bounds.sy + bounds.sh * 0.97;
  }
  return bounds;
}

function layoutCannonSheet(img, sheet, kind) {
  const fw = Math.floor(img.naturalWidth / sheet.cols);
  const fh = Math.floor(img.naturalHeight / sheet.rows);
  const frameBounds = [];
  for (let i = 0; i < sheet.frames; i++) {
    frameBounds.push(measureCannonFrame(img, i, fw, fh, sheet.cols, kind));
  }
  return { ...sheet, frameW: fw, frameH: fh, frameBounds };
}

function getCannonUnitFrame(now) {
  const sheet = CANNON.unitSheet;
  if (!sheet) return 0;
  const elapsed = now - muzzleFlash;
  if (elapsed >= 0 && elapsed < CANNON_FIRE_ANIM_MS) {
    return Math.min(Math.floor(elapsed * 0.001 * sheet.fps), sheet.frames - 1);
  }
  return 0;
}

function cannonSheetBounds(sheet, frameIndex, fallback) {
  if (!sheet?.frameBounds?.length) return fallback;
  return sheet.frameBounds[frameIndex] ?? sheet.frameBounds[0] ?? fallback;
}

function cannonLocalMuzzleOffset(bounds, scale) {
  const muzzleX = bounds.muzzleX ?? bounds.pivotX;
  const muzzleY = bounds.muzzleY ?? bounds.sy;
  return {
    x: (muzzleX - bounds.pivotX) * scale,
    y: (muzzleY - bounds.pivotY) * scale,
  };
}

function muzzlePosFromBounds(bounds, scale, origin, ang) {
  const off = cannonLocalMuzzleOffset(bounds, scale);
  const theta = ang + Math.PI / 2;
  return {
    x: origin.x + off.x * Math.cos(theta) - off.y * Math.sin(theta),
    y: origin.y + off.x * Math.sin(theta) + off.y * Math.cos(theta),
  };
}

function unitMuzzleDist(bounds, unitDraw) {
  const off = cannonLocalMuzzleOffset(bounds, unitDraw.scale);
  return Math.hypot(off.x, off.y);
}

function updateCannonLayout() {
  if (!CANNON.unit.naturalWidth) return;

  CANNON.unitSheet = layoutCannonSheet(CANNON.unit, CANNON_UNIT_SHEET, "unit");
  CANNON.unitBounds = CANNON.unitSheet.frameBounds[0];

  const c = currentCannon();
  const lv = activeCannonLevel();
  const sizeMul = c.scale * (1 + (lv - 1) * 0.045);
  const targetW = Math.min(W * 0.28, 132) * sizeMul;
  const scale = targetW / CANNON.unitBounds.sw;
  const muzzleDist = unitMuzzleDist(CANNON.unitBounds, { scale });
  CANNON.unitDraw = {
    scale,
    w: CANNON.unitBounds.sw * scale,
    h: CANNON.unitBounds.sh * scale,
    muzzleDist,
  };
}

function loadGameAssets() {
  const items = [
    { img: CANNON.unit, src: "assets/cannon-unit.png" },
    { img: FX.bullet, src: "assets/bullet.png" },
    { img: FX.muzzle, src: "assets/muzzle-flash.png" },
    { img: BG.img, src: "assets/sea-background.png" },
  ];
  FISH_TYPES.forEach((type) => {
    const img = new Image();
    FISH_SPRITES[type.key] = { img, bounds: null, scale: 1 };
    items.push({ img, src: `assets/fish-${type.key}.png` });

    const deathImg = new Image();
    DEATH_SPRITES[type.key] = { img: deathImg, ready: false, scale: 1 };
    items.push({ img: deathImg, src: `assets/fish-death-${type.key}.png` });
  });
  ITEM_PICKUP_TYPES.forEach((type) => {
    const img = new Image();
    ITEM_SPRITES[type.key] = { img, bounds: null };
    items.push({ img, src: `assets/item-${type.key}.png` });
  });
  let loaded = 0;
  const done = () => {
    if (++loaded < items.length) return;
    updateCannonLayout();
    updateFxLayout();
    updateFishLayouts();
    updateItemLayouts();
    updateDeathLayouts();
    CANNON.ready = true;
    FX.ready = true;
    BG.ready = BG.img.naturalWidth > 0;
    if (W > 0) renderBackground();
  };
  items.forEach(({ img, src }) => {
    img.onload = done;
    img.onerror = done;
    img.src = src;
  });
}

function drawRotatedSprite(img, bounds, draw, x, y, angle) {
  if (!draw) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  drawCroppedSprite(img, bounds, draw.scale, bounds.pivotX, bounds.pivotY);
  ctx.restore();
}

function drawCroppedSprite(img, bounds, scale, pivotX, pivotY) {
  const w = bounds.sw * scale;
  const h = bounds.sh * scale;
  const px = (pivotX - bounds.sx) * scale;
  const py = (pivotY - bounds.sy) * scale;
  ctx.drawImage(
    img,
    bounds.sx, bounds.sy, bounds.sw, bounds.sh,
    -px, -py, w, h
  );
  return { w, h };
}

function drawFishWithTailWag(img, bounds, scale, tailRatio, wagRad) {
  const tailSw = Math.max(4, Math.round(bounds.sw * tailRatio));
  const bodySw = bounds.sw - tailSw;
  const attachSrcX = bounds.sx + tailSw;
  const attachLocalX = (attachSrcX - bounds.pivotX) * scale;

  const tailBounds = {
    sx: bounds.sx,
    sy: bounds.sy,
    sw: tailSw,
    sh: bounds.sh,
    pivotX: attachSrcX,
    pivotY: bounds.pivotY,
  };
  const bodyBounds = {
    sx: attachSrcX,
    sy: bounds.sy,
    sw: bodySw,
    sh: bounds.sh,
    pivotX: attachSrcX,
    pivotY: bounds.pivotY,
  };

  ctx.save();
  ctx.translate(attachLocalX, 0);
  ctx.rotate(wagRad);
  drawCroppedSprite(img, tailBounds, scale, tailBounds.pivotX, tailBounds.pivotY);
  ctx.restore();

  ctx.save();
  ctx.translate(attachLocalX, 0);
  ctx.rotate(-wagRad * 0.14);
  drawCroppedSprite(img, bodyBounds, scale, bodyBounds.pivotX, bodyBounds.pivotY);
  ctx.restore();
}

function cannonPos() {
  return { x: W / 2, y: H - 54 };
}

function mountPos() {
  return cannonPos();
}

function muzzlePos() {
  const c = cannonPos();
  const ang = cannonAngle();
  if (!CANNON.unitBounds || !CANNON.unitDraw) {
    const dist = 52;
    return { x: c.x + Math.cos(ang) * dist, y: c.y + Math.sin(ang) * dist };
  }
  return muzzlePosFromBounds(CANNON.unitBounds, CANNON.unitDraw.scale, c, ang);
}

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  renderBackground();
  if (CANNON.unit.naturalWidth) updateCannonLayout();
  if (FX.bullet.naturalWidth) updateFxLayout();
  if (FISH_TYPES[0] && FISH_SPRITES[FISH_TYPES[0].key]?.img?.naturalWidth) updateFishLayouts();
  if (FISH_TYPES[0] && DEATH_SPRITES[FISH_TYPES[0].key]?.img?.naturalWidth) updateDeathLayouts();
}

/* ---------- config ---------- */

const BET_STEPS = [10, 20, 50, 100, 200, 500];
const FIRE_INTERVAL_MS = 170;
const BULLET_SPEED = 760;
const JACKPOT_BASE = 5000;

/*
 * mult = ตัวคูณรางวัล, p(catch) = CATCH_K / mult ต่อปลา 1 ตัวในตาข่าย
 */
const CATCH_K = 0.82;
const MAX_CANNON_LEVEL = 5;
const CANNON_SAVE_KEY = "fish-hunter-cannon-v1";

const CANNON_TYPES = [
  {
    key: "bronze",
    name: "ปืนทองแดง",
    icon: "🔫",
    hue: 0,
    sat: 100,
    scale: 1,
    unlockCost: 0,
    upgradeBase: 800,
    radiusBonus: 0,
    catchBonus: 0.05,
    speedMult: 1,
    fireMult: 1,
    desc: "ปืนเริ่มต้น สมดุล",
  },
  {
    key: "silver",
    name: "ปืนเงิน",
    icon: "⚙️",
    hue: 195,
    sat: 70,
    scale: 1.06,
    unlockCost: 3500,
    upgradeBase: 1500,
    radiusBonus: 8,
    catchBonus: 0.07,
    speedMult: 1.06,
    fireMult: 0.94,
    desc: "ยิงเร็วขึ้น รัศมีกว้าง",
  },
  {
    key: "gold",
    name: "ปืนทอง",
    icon: "👑",
    hue: 38,
    sat: 125,
    scale: 1.12,
    unlockCost: 9000,
    upgradeBase: 3200,
    radiusBonus: 14,
    catchBonus: 0.09,
    speedMult: 1.12,
    fireMult: 0.88,
    desc: "จับปลาได้ง่ายขึ้น",
  },
  {
    key: "laser",
    name: "ปืนเลเซอร์",
    icon: "⚡",
    hue: 285,
    sat: 140,
    scale: 1.18,
    unlockCost: 22000,
    upgradeBase: 6500,
    radiusBonus: 22,
    catchBonus: 0.12,
    speedMult: 1.2,
    fireMult: 0.82,
    desc: "ทรงพลังสูงสุด",
    projectile: "laser",
  },
];

const FISH_TYPES = [
  { key: "neon",    mult: 2,  size: 16, speed: 95,  school: 5, weight: 26, kind: "fish",  body: ["#7df3ff", "#1fa7d8"], belly: "#e8ffff", tail: "#37c4ec" },
  { key: "clown",   mult: 3,  size: 19, speed: 85,  school: 4, weight: 20, kind: "fish",  body: ["#ffb24a", "#f0641e"], belly: "#ffe9c4", tail: "#f08030", stripes: "#fff" },
  { key: "angel",   mult: 4,  size: 22, speed: 78,  school: 3, weight: 15, kind: "fish",  body: ["#ffe35e", "#f0a818"], belly: "#fff7c8", tail: "#f5b62e" },
  { key: "butterfly", mult: 5, size: 24, speed: 72, school: 3, weight: 12, kind: "fish",  body: ["#f78ae0", "#b13db8"], belly: "#ffd9f6", tail: "#d05ec8" },
  { key: "jelly",   mult: 6,  size: 26, speed: 56,  school: 2, weight: 10, kind: "fish",  body: ["#f7a8e8", "#c05ad0"], belly: "#ffd9f6", tail: "#d77ad8" },
  { key: "seahorse", mult: 7, size: 24, speed: 52,  school: 2, weight: 8,  kind: "fish",  flip: true, body: ["#ffd45e", "#f0921e"], belly: "#fff2c8", tail: "#f5a82e" },
  { key: "puffer",  mult: 8,  size: 28, speed: 60,  school: 2, weight: 9,  kind: "fish",  body: ["#aef06a", "#4ca922"], belly: "#eaffd2", tail: "#6cc23c" },
  { key: "lionfish", mult: 10, size: 30, speed: 58, school: 1, weight: 6,  kind: "fish",  flip: true, body: ["#ff6a5a", "#d8281e"], belly: "#fff0ec", tail: "#f04030" },
  { key: "turtle",  mult: 12, size: 36, speed: 45,  school: 1, weight: 7,  kind: "turtle", body: ["#5ecf72", "#1d8f3c"], belly: "#cfe8b0", tail: "#2da34e" },
  { key: "ray",     mult: 15, size: 44, speed: 50,  school: 1, weight: 5,  kind: "ray",   body: ["#6f9fe8", "#2a4fb0"], belly: "#cfe0ff", tail: "#3a62c4" },
  { key: "octopus", mult: 18, size: 46, speed: 48,  school: 1, weight: 4,  kind: "fish",  body: ["#b06ae0", "#7a28c0"], belly: "#e8d2ff", tail: "#9450d0" },
  { key: "shark",   mult: 25, size: 58, speed: 65,  school: 1, weight: 3,  kind: "shark", body: ["#9fb4c4", "#5a7488"], belly: "#e8f0f5", tail: "#7290a4" },
  { key: "dragon",  mult: 35, size: 64, speed: 42,  school: 1, weight: 2,  kind: "fish",  flip: true, body: ["#ffd45e", "#f0921e"], belly: "#fff2c8", tail: "#f5a82e" },
  { key: "boss",    mult: 50, size: 78, speed: 38,  school: 1, weight: 0,  kind: "boss",  body: ["#ffe35e", "#f0a818"], belly: "#fff7c8", tail: "#f5b62e" },
  { key: "boss-kraken", mult: 55, size: 82, speed: 36, school: 1, weight: 0, kind: "boss", body: ["#b06ae0", "#5a18a0"], belly: "#e8d2ff", tail: "#7a28c0" },
  { key: "boss-whale", mult: 60, size: 88, speed: 34, school: 1, weight: 0, kind: "boss", body: ["#ffd45e", "#c8901a"], belly: "#fff2c8", tail: "#f5a82e" },
];

const TOTAL_WEIGHT = FISH_TYPES.reduce((sum, t) => sum + t.weight, 0);
const TARGET_FISH_COUNT = 22;
const DEBUG_FREQUENT_BOSS = true;
const BOSS_INTERVAL_MS = DEBUG_FREQUENT_BOSS ? 6000 : 26000;

const GAME_SAVE_KEY = "fish-hunter-save-v1";
const COMBO_DECAY_MS = 2500;
const BAIT_DURATION_MS = 8000;
const LURE_DURATION_MS = 15000;
const WAVE_INTERVAL_MS = 48000;
const MISSION_DURATION_MS = 75000;
const BAIT_MIN_MULT = 8;

const ITEM_PICKUP_TYPES = [
  { key: "torpedo", icon: "🐡", label: "กระสุนทะลุ", ring: "#7df3ff", glow: "rgba(125,243,255,0.55)" },
  { key: "bait", icon: "🥫", label: "เหยื่อ", ring: "#ffb24a", glow: "rgba(255,178,74,0.55)" },
  { key: "lure", icon: "🐠", label: "เหยื่อล่อ", ring: "#aef06a", glow: "rgba(174,240,106,0.55)" },
  { key: "lightning", icon: "⚡", label: "สายฟ้า", ring: "#fde047", glow: "rgba(253,224,71,0.55)" },
  { key: "net", icon: "🕸️", label: "ตาข่าย", ring: "#a78bfa", glow: "rgba(167,139,250,0.5)" },
];
const MAX_FLOATING_ITEMS = 3;
const ITEM_SPAWN_MIN_MS = 9000;
const ITEM_SPAWN_MAX_MS = 17000;
const ITEM_FLOAT_LIFE_S = 16;
const PIERCE_DURATION_MS = 5000;

const META_SAVE_KEY = "fish-hunter-meta-v1";
const DAILY_LOGIN_REWARD = 2000;

const SHOP_ITEMS = [
  { key: "double", icon: "×2", name: "รางวัล x2", desc: "ชนะ x2 เป็นเวลา 30 วิ", cost: 800, durationMs: 30000 },
  { key: "pierce", icon: "🐡", name: "กระสุนทะลุ", desc: "ยิงทะลุปลา 8 วิ", cost: 1200, durationMs: 8000 },
  { key: "bait", icon: "🥫", name: "เหยื่อ", desc: "ดึงปลารางวัลสูง 8 วิ", cost: 600 },
  { key: "lure", icon: "🐠", name: "เหยื่อล่อ", desc: "เรียกฝูงปลาเข้ามา", cost: 900 },
  { key: "rapid", icon: "⚡", name: "ยิงเร็ว", desc: "ยิงถี่ขึ้น 20 วิ", cost: 700, durationMs: 20000 },
];

const DAILY_QUESTS = [
  { key: "catch", icon: "🐟", label: "จับปลา", target: 15, reward: 1500 },
  { key: "earn", icon: "💰", label: "ชนะรางวัล", target: 8000, reward: 2000 },
  { key: "combo", icon: "🔥", label: "คอมโบสูงสุด", target: 6, reward: 1800 },
];

const MISSION_POOL = [
  { kind: "fish", key: "shark", icon: "🦈", label: "จับฉลาม", count: 3, reward: 2500 },
  { kind: "fish", key: "boss", icon: "🐉", label: "จับบอส", count: 1, reward: 5000 },
  { kind: "fish", key: "boss-kraken", icon: "🦑", label: "จับคราเคน", count: 1, reward: 5500 },
  { kind: "fish", key: "boss-whale", icon: "🐋", label: "จับวาฬบอส", count: 1, reward: 6000 },
  { kind: "fish", key: "puffer", icon: "🐡", label: "จับปลาปักเป้า", count: 4, reward: 1800 },
  { kind: "fish", key: "octopus", icon: "🐙", label: "จับปลาหมึก", count: 2, reward: 3000 },
  { kind: "fish", key: "dragon", icon: "🐲", label: "จับมังกรทะเล", count: 1, reward: 4200 },
  { kind: "fish", key: "jelly", icon: "🪼", label: "จับแมงกะพรุน", count: 4, reward: 1600 },
  { kind: "mult", minMult: 12, icon: "🎯", label: "จับปลารางวัลสูง", count: 5, reward: 3200 },
  { kind: "earn", icon: "💰", label: "ชนะรางวัล", earn: 6000, reward: 2000 },
  { kind: "combo", icon: "🔥", label: "คอมโบสูงสุด", combo: 8, reward: 2800 },
];

/* ---------- state ---------- */

let balance = window.ArcadeWallet ? ArcadeWallet.get() : 10000;
let betIndex = 2;
let sessionWin = 0;
let jackpot = JACKPOT_BASE + 2200;
let soundOn = true;
let cannonIndex = 0;
let cannonLevels = { bronze: 1, silver: 1, gold: 1, laser: 1 };
let cannonUnlocked = { bronze: true, silver: false, gold: false, laser: false };

const fishes = [];
const bullets = [];
const hitParticles = [];
const coins = [];
const floats = [];   // floating win text
const bubbles = [];
const torpedoes = [];
const floatingItems = [];
const weaponFx = [];
const deathAnims = [];

const SPECIAL_FISH_META = {
  gold: { icon: "✨", ring: "#ffe566", glow: "rgba(255,229,102,0.65)", label: "ทอง" },
  ghost: { icon: "👻", ring: "#c4b5fd", glow: "rgba(196,181,253,0.55)", label: "ผี" },
  bomb: { icon: "💣", ring: "#ff6b6b", glow: "rgba(255,107,107,0.65)", label: "ระเบิด" },
};

let aimX = 0;
let aimY = 0;
let firing = false;
let lastShotAt = 0;
let muzzleFlash = 0;
let lastBossAt = 0;
let lastTime = 0;

let baitUntil = 0;
let lureUntil = 0;
let pierceUntil = 0;
let nextItemSpawnAt = 0;
let comboCount = 0;
let comboUntil = 0;
let comboPeak = 0;
let doubleRewardUntil = 0;
let waveBannerUntil = 0;
let waveBannerText = "";
let screenShake = 0;
let lastWaveAt = 0;
let mission = null;
let playerLevel = 1;
let playerXp = 0;
let rapidFireUntil = 0;

let lifetimeStats = {
  totalCaught: 0,
  totalEarned: 0,
  bestCombo: 0,
  bestSessionWin: 0,
};

let dailyState = {
  date: "",
  loginClaimed: false,
  catchCount: 0,
  earnTotal: 0,
  comboPeak: 0,
  claimed: { catch: false, earn: false, combo: false },
};

/* ---------- dom ---------- */

const $ = (id) => document.getElementById(id);
const balanceEl = $("balance");
const betEl = $("bet");
const jackpotEl = $("jackpot");
const sessionWinEl = $("session-win");
const cannonLevelEl = $("cannon-level");
const cannonListEl = $("cannon-list");
const cannonStatsEl = $("cannon-stats");
const cannonUpgradeBtn = $("cannon-upgrade");
const cannonPanelEl = $("cannon-panel");
const missionTitleEl = $("mission-title");
const missionIconEl = $("mission-icon");
const missionDescEl = $("mission-desc");
const missionBarEl = $("mission-bar");
const missionTimerEl = $("mission-timer");
const waveBannerEl = $("wave-banner");
const comboHudEl = $("combo-hud");
const shopPanelEl = $("shop-panel");
const shopListEl = $("shop-list");
const activityPanelEl = $("activity-panel");
const dailyQuestListEl = $("daily-quest-list");
const dailyLoginBtn = $("daily-login-btn");
const leaderboardPanelEl = $("leaderboard-panel");
const leaderboardStatsEl = $("leaderboard-stats");
const activityBtnEl = $("activity-btn");

const fmt = (n) => Math.round(n).toLocaleString("th-TH");

function currentCannon() {
  return CANNON_TYPES[cannonIndex];
}

function activeCannonLevel() {
  return cannonLevels[currentCannon().key];
}

function upgradeCost(type = currentCannon()) {
  const lv = cannonLevels[type.key];
  if (lv >= MAX_CANNON_LEVEL) return null;
  return Math.round(type.upgradeBase * 1.55 ** (lv - 1));
}

function getCatchRadius() {
  const c = currentCannon();
  const lv = activeCannonLevel();
  return 46 + betIndex * 9 + c.radiusBonus + (lv - 1) * 5;
}

function getCatchChance(fishMult) {
  const c = currentCannon();
  const lv = activeCannonLevel();
  const typeBonus = c.key === "bronze" ? 0 : 0.05;
  const bonus = typeBonus + (lv - 1) * c.catchBonus;
  return (CATCH_K * (1 + bonus)) / fishMult;
}

function getBulletSpeed() {
  const c = currentCannon();
  const lv = activeCannonLevel();
  return BULLET_SPEED * c.speedMult * (1 + (lv - 1) * 0.035);
}

function getFireInterval() {
  const c = currentCannon();
  const lv = activeCannonLevel();
  let interval = FIRE_INTERVAL_MS * c.fireMult * (1 - (lv - 1) * 0.045);
  if (performance.now() < rapidFireUntil) interval *= 0.62;
  return interval;
}

function saveCannonState() {
  try {
    localStorage.setItem(
      CANNON_SAVE_KEY,
      JSON.stringify({ cannonIndex, cannonLevels, cannonUnlocked })
    );
  } catch (_) { /* optional */ }
}

function loadCannonState() {
  try {
    const raw = localStorage.getItem(CANNON_SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Number.isInteger(data.cannonIndex) && data.cannonIndex < CANNON_TYPES.length) {
      cannonIndex = data.cannonIndex;
    }
    if (data.cannonLevels) Object.assign(cannonLevels, data.cannonLevels);
    if (data.cannonUnlocked) Object.assign(cannonUnlocked, data.cannonUnlocked);
    if (!cannonUnlocked[CANNON_TYPES[cannonIndex].key]) {
      cannonIndex = CANNON_TYPES.findIndex((c) => cannonUnlocked[c.key]);
      if (cannonIndex < 0) cannonIndex = 0;
    }
  } catch (_) { /* optional */ }
}

function syncSharedWallet() {
  if (window.ArcadeWallet) balance = ArcadeWallet.set(balance);
}

function bindSharedWallet() {
  if (!window.ArcadeWallet) return;
  ArcadeWallet.onChange((nextBalance) => {
    if (Math.abs(nextBalance - balance) < 1e-9) return;
    balance = nextBalance;
    updateHud();
  });
}

function updateHud() {
  syncSharedWallet();
  balanceEl.textContent = fmt(balance);
  betEl.textContent = fmt(BET_STEPS[betIndex]);
  jackpotEl.textContent = fmt(jackpot);
  sessionWinEl.textContent = fmt(sessionWin);
  if (cannonLevelEl) {
    cannonLevelEl.textContent = String(playerLevel);
    cannonLevelEl.title = `Lv.${playerLevel} · XP ${playerXp}/${xpToNextLevel()}`;
  }
  updateMissionHud();
  updateComboHud();
  updateActivityBadge();
  if (isCannonPanelOpen()) renderCannonPanel();
  if (shopPanelEl && !shopPanelEl.classList.contains("hidden")) renderShopPanel();
  if (activityPanelEl && !activityPanelEl.classList.contains("hidden")) renderActivityPanel();
}

/* ---------- audio (เสียงสั้นๆ ผ่าน WebAudio) ---------- */

let audioCtx = null;

function beep(freq, dur = 0.07, type = "triangle", gain = 0.05) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (_) { /* audio optional */ }
}

function playCatchSound(isJackpot, combo = 1) {
  if (isJackpot) {
    beep(1320, 0.12, "triangle", 0.06);
    beep(660, 0.4, "sawtooth", 0.05);
    return;
  }
  const base = 880 + Math.min(combo, 12) * 35;
  beep(base, 0.1, "triangle", 0.055);
  if (combo >= 3) beep(base * 1.25, 0.07, "sine", 0.035);
  if (combo >= 6) beep(base * 1.5, 0.05, "square", 0.025);
}

function saveGameState() {
  try {
    localStorage.setItem(
      GAME_SAVE_KEY,
      JSON.stringify({ playerLevel, playerXp })
    );
  } catch (_) { /* optional */ }
}

function loadGameState() {
  try {
    const raw = localStorage.getItem(GAME_SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Number.isFinite(data.playerLevel) && data.playerLevel >= 1) {
      playerLevel = Math.floor(data.playerLevel);
    }
    if (Number.isFinite(data.playerXp) && data.playerXp >= 0) {
      playerXp = Math.floor(data.playerXp);
    }
  } catch (_) { /* optional */ }
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function freshDailyState() {
  return {
    date: todayKey(),
    loginClaimed: false,
    catchCount: 0,
    earnTotal: 0,
    comboPeak: 0,
    claimed: { catch: false, earn: false, combo: false },
  };
}

function ensureDailyState() {
  if (dailyState.date !== todayKey()) dailyState = freshDailyState();
}

function saveMetaState() {
  try {
    localStorage.setItem(
      META_SAVE_KEY,
      JSON.stringify({ lifetimeStats, dailyState })
    );
  } catch (_) { /* optional */ }
}

function loadMetaState() {
  try {
    const raw = localStorage.getItem(META_SAVE_KEY);
    if (!raw) {
      ensureDailyState();
      return;
    }
    const data = JSON.parse(raw);
    if (data.lifetimeStats) {
      lifetimeStats = { ...lifetimeStats, ...data.lifetimeStats };
    }
    if (data.dailyState) dailyState = { ...freshDailyState(), ...data.dailyState };
    ensureDailyState();
  } catch (_) {
    ensureDailyState();
  }
}

function recordLifetimeStats(winAmount) {
  lifetimeStats.totalCaught += 1;
  lifetimeStats.totalEarned += winAmount;
  if (sessionWin > lifetimeStats.bestSessionWin) {
    lifetimeStats.bestSessionWin = sessionWin;
  }
  saveMetaState();
}

function recordDailyProgress(kind, value) {
  ensureDailyState();
  if (kind === "catch") dailyState.catchCount += 1;
  else if (kind === "earn") dailyState.earnTotal += value;
  else if (kind === "combo") dailyState.comboPeak = Math.max(dailyState.comboPeak, value);
  saveMetaState();
  updateActivityBadge();
}

function dailyQuestProgress(key) {
  ensureDailyState();
  if (key === "catch") return dailyState.catchCount;
  if (key === "earn") return dailyState.earnTotal;
  if (key === "combo") return dailyState.comboPeak;
  return 0;
}

function isDailyQuestComplete(key) {
  const q = DAILY_QUESTS.find((item) => item.key === key);
  if (!q) return false;
  return dailyQuestProgress(key) >= q.target;
}

function hasActivityRewards() {
  ensureDailyState();
  if (!dailyState.loginClaimed) return true;
  return DAILY_QUESTS.some((q) => isDailyQuestComplete(q.key) && !dailyState.claimed[q.key]);
}

function updateActivityBadge() {
  if (!activityBtnEl) return;
  activityBtnEl.classList.toggle("has-badge", hasActivityRewards());
}

function xpToNextLevel(lv = playerLevel) {
  return Math.round(80 + lv * 55 + lv * lv * 12);
}

function addPlayerXp(amount) {
  if (amount <= 0) return;
  playerXp += amount;
  while (playerXp >= xpToNextLevel()) {
    playerXp -= xpToNextLevel();
    playerLevel += 1;
    balance += 400 + playerLevel * 80;
    pushFloat(W / 2, H * 0.22, `LEVEL UP! Lv.${playerLevel}`, "#ffd24a", 24);
    beep(520, 0.08, "sine", 0.05);
    beep(780, 0.12, "sine", 0.05);
    beep(1040, 0.16, "triangle", 0.05);
  }
  saveGameState();
}

function rollSpecialFish(type) {
  if (type.kind === "boss") return null;
  const r = Math.random();
  if (r < 0.015) return "ghost";
  if (r < 0.035) return "bomb";
  if (r < 0.08) return "gold";
  return null;
}

function effectiveFishMult(f) {
  let mult = f.type.mult;
  if (f.special === "gold") mult *= 3;
  if (f.special === "ghost") mult *= 1.6;
  return mult;
}

function getEffectiveCatchChance(f) {
  let p = getCatchChance(f.type.mult);
  if (f.special === "ghost") p *= 0.55;
  if (f.special === "gold") p *= 1.15;
  return p;
}

function registerCombo() {
  const now = performance.now();
  if (now > comboUntil) comboCount = 0;
  comboCount += 1;
  comboPeak = Math.max(comboPeak, comboCount);
  comboUntil = now + COMBO_DECAY_MS;
  if (comboPeak > lifetimeStats.bestCombo) {
    lifetimeStats.bestCombo = comboPeak;
    saveMetaState();
  }
  recordDailyProgress("combo", comboPeak);
  if (comboCount >= 2) {
    pushFloat(W / 2, H * 0.14, `COMBO x${comboCount}!`, "#ffb24a", 16 + Math.min(comboCount, 8));
  }
  if (mission?.kind === "combo" && comboPeak >= mission.combo) {
    completeMission();
  } else {
    updateComboHud();
    updateMissionHud(now);
  }
}

function comboBonusMult() {
  if (performance.now() > comboUntil || comboCount < 2) return 1;
  return 1 + Math.min(comboCount - 1, 10) * 0.06;
}

function updateComboHud() {
  if (!comboHudEl) return;
  if (comboCount >= 2 && performance.now() < comboUntil) {
    comboHudEl.textContent = `COMBO x${comboCount}`;
    comboHudEl.classList.remove("hidden");
  } else {
    comboHudEl.classList.add("hidden");
  }
}

function showWaveBanner(text, color = "#ffe566") {
  waveBannerText = text;
  waveBannerUntil = performance.now() + 3200;
  if (waveBannerEl) {
    waveBannerEl.textContent = text;
    waveBannerEl.style.color = color;
    waveBannerEl.classList.remove("hidden");
  }
  screenShake = Math.max(screenShake, 0.35);
}

function hideWaveBannerIfExpired(now) {
  if (waveBannerEl && now > waveBannerUntil) {
    waveBannerEl.classList.add("hidden");
  }
}

function pickMissionTemplate() {
  return MISSION_POOL[Math.floor(Math.random() * MISSION_POOL.length)];
}

function startMission(now = performance.now()) {
  const tpl = pickMissionTemplate();
  mission = {
    ...tpl,
    progress: 0,
    deadline: now + MISSION_DURATION_MS,
    earnProgress: 0,
  };
  comboPeak = 0;
  updateMissionHud();
}

function updateMissionHud(now = performance.now()) {
  if (!mission) return;
  if (missionIconEl) missionIconEl.textContent = mission.icon;
  if (missionTitleEl) missionTitleEl.textContent = "ภารกิจ";

  let desc = mission.label;
  let pct = 0;
  if (mission.kind === "earn") {
    desc = `${mission.label} ${fmt(mission.earnProgress)}/${fmt(mission.earn)}`;
    pct = mission.earnProgress / mission.earn;
  } else if (mission.kind === "combo") {
    desc = `${mission.label} ${comboPeak}/${mission.combo}`;
    pct = comboPeak / mission.combo;
  } else {
    desc = `${mission.label} ${mission.progress}/${mission.count}`;
    pct = mission.progress / mission.count;
  }
  if (missionDescEl) missionDescEl.textContent = desc;
  if (missionBarEl) missionBarEl.style.width = `${Math.min(100, pct * 100)}%`;

  const left = Math.max(0, mission.deadline - now);
  const sec = Math.ceil(left / 1000);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (missionTimerEl) {
    missionTimerEl.textContent = `${m}:${String(s).padStart(2, "0")}`;
    missionTimerEl.style.color = sec <= 10 ? "#ff8a8a" : "#ffd24a";
  }
}

function completeMission() {
  if (!mission) return;
  const reward = mission.reward + playerLevel * 120;
  balance += reward;
  spawnFloatingItem();
  pushFloat(W * 0.78, 120, `ภารกิจสำเร็จ! +${fmt(reward)}`, "#aef06a", 18);
  beep(660, 0.1, "triangle", 0.05);
  beep(990, 0.14, "sine", 0.05);
  addPlayerXp(25);
  mission = null;
  startMission();
  updateHud();
}

function failMission() {
  if (!mission) return;
  pushFloat(W * 0.78, 120, "ภารกิจหมดเวลา", "#ff8a8a", 16);
  beep(220, 0.2, "sawtooth", 0.04);
  mission = null;
  startMission();
  updateHud();
}

function onMissionProgress(f, win) {
  if (!mission) return;
  if (mission.kind === "fish" && (f.type.key === mission.key || (mission.key === "boss" && f.type.kind === "boss"))) {
    mission.progress += 1;
  } else if (mission.kind === "mult" && f.type.mult >= mission.minMult) {
    mission.progress += 1;
  } else if (mission.kind === "earn") {
    mission.earnProgress += win;
  }

  let done = false;
  if (mission.kind === "fish" || mission.kind === "mult") {
    done = mission.progress >= mission.count;
  } else if (mission.kind === "earn") {
    done = mission.earnProgress >= mission.earn;
  } else if (mission.kind === "combo") {
    done = comboPeak >= mission.combo;
  }

  if (done) {
    completeMission();
    return;
  }
  updateMissionHud();
}

function updateMission(now) {
  if (!mission) {
    startMission(now);
    return;
  }
  if (now > mission.deadline) {
    failMission();
    return;
  }
  if (mission.kind === "combo" && comboPeak >= mission.combo) {
    completeMission();
    return;
  }
  updateMissionHud(now);
}

function triggerWave(now) {
  const waves = ["swarm", "double", "bossRush"];
  const type = waves[Math.floor(Math.random() * waves.length)];
  if (type === "swarm") {
    for (let i = 0; i < 5; i++) {
      const small = FISH_TYPES.filter((t) => t.mult <= 5);
      spawnFish(small[Math.floor(Math.random() * small.length)], i * 0.6);
    }
    showWaveBanner("🐟 ฝูงปลา!", "#aef06a");
    beep(440, 0.12, "sine", 0.05);
    beep(660, 0.1, "triangle", 0.04);
  } else if (type === "double") {
    doubleRewardUntil = now + 25000;
    showWaveBanner("×2 รางวัล 25 วิ!", "#ffd24a");
    beep(880, 0.08, "sine", 0.05);
    beep(1100, 0.1, "sine", 0.04);
  } else {
    spawnBoss();
    const shark = FISH_TYPES.find((t) => t.key === "shark");
    spawnFish(shark);
    showWaveBanner("🐉 คลื่นบอส!", "#ffb24a");
    beep(180, 0.25, "sawtooth", 0.06);
  }
  lastWaveAt = now;
}

function getTargetFishCount() {
  let n = TARGET_FISH_COUNT;
  if (performance.now() < lureUntil) n += 10;
  return n;
}

function scheduleNextItemSpawn(now = performance.now()) {
  nextItemSpawnAt = now + ITEM_SPAWN_MIN_MS + Math.random() * (ITEM_SPAWN_MAX_MS - ITEM_SPAWN_MIN_MS);
}

function spawnFloatingItem() {
  if (floatingItems.filter((it) => !it.dead).length >= MAX_FLOATING_ITEMS) return;
  const type = ITEM_PICKUP_TYPES[Math.floor(Math.random() * ITEM_PICKUP_TYPES.length)];
  floatingItems.push({
    key: type.key,
    icon: type.icon,
    label: type.label,
    ring: type.ring,
    glow: type.glow,
    x: W * (0.12 + Math.random() * 0.76),
    y: H + 36,
    speed: 38 + Math.random() * 26,
    drift: (Math.random() - 0.5) * 22,
    phase: Math.random() * Math.PI * 2,
    t: 0,
    life: ITEM_FLOAT_LIFE_S,
    r: 26,
    dead: false,
  });
}

function trySpawnFloatingItem(now) {
  if (now < nextItemSpawnAt) return;
  scheduleNextItemSpawn(now);
  spawnFloatingItem();
}

function updateFloatingItems(dt) {
  floatingItems.forEach((it) => {
    it.t += dt;
    it.y -= it.speed * dt;
    it.x += Math.sin(it.t * 2.4 + it.phase) * it.drift * dt;
    if (it.t >= it.life || it.y < -50) it.dead = true;
  });
}

function pointInFloatingItem(it, x, y) {
  return Math.hypot(x - it.x, y - it.y) <= it.r * 1.05;
}

function isPierceActive(now = performance.now()) {
  return now < pierceUntil;
}

function activatePierceEffect() {
  pierceUntil = performance.now() + PIERCE_DURATION_MS;
  pushFloat(W / 2, H * 0.32, "กระสุนทะลุ 5 วิ!", "#7df3ff", 20);
  beep(660, 0.1, "sine", 0.05);
  beep(990, 0.12, "triangle", 0.05);
  beep(1320, 0.08, "sine", 0.04);
}

function activateBaitEffect() {
  baitUntil = performance.now() + BAIT_DURATION_MS;
  pushFloat(W / 2, H * 0.45, "เหยื่อดึงปลาใหญ่!", "#ffb24a", 18);
  beep(330, 0.12, "sine", 0.05);
  beep(440, 0.1, "triangle", 0.04);
}

function activateLureEffect() {
  lureUntil = performance.now() + LURE_DURATION_MS;
  const small = FISH_TYPES.filter((t) => t.mult <= 5 && t.school > 1);
  for (let i = 0; i < 4; i++) {
    const type = small[Math.floor(Math.random() * small.length)] || FISH_TYPES[0];
    const count = type.school + 2;
    for (let j = 0; j < count; j++) spawnFish(type, j + i);
  }
  pushFloat(W / 2, H * 0.38, "ฝูงปลามาแล้ว!", "#aef06a", 18);
  beep(550, 0.08, "sine", 0.05);
  beep(770, 0.1, "triangle", 0.04);
}

function activateItemEffect(key) {
  if (key === "torpedo") activatePierceEffect();
  else if (key === "bait") activateBaitEffect();
  else if (key === "lure") activateLureEffect();
  else if (key === "lightning") activateLightningEffect();
  else if (key === "net") activateNetEffect();
}

function collectFloatingItem(it) {
  if (it.dead) return;
  it.dead = true;
  spawnHitFx(it.x, it.y);
  activateItemEffect(it.key);
  pushFloat(it.x, it.y - 28, `${it.icon} ${it.label}!`, it.ring, 20);
  beep(880, 0.08, "sine", 0.05);
  beep(1100, 0.1, "triangle", 0.04);
}

function drawFloatingItems(now) {
  floatingItems.forEach((it) => {
    if (it.dead) return;
    const pulse = 0.9 + Math.sin(now * 0.006 + it.phase) * 0.1;
    const lifeLeft = 1 - it.t / it.life;
    const bob = Math.sin(now * 0.005 + it.phase) * 4;

    ctx.save();
    ctx.translate(it.x, it.y + bob);
    ctx.globalAlpha = Math.min(1, lifeLeft * 1.2);

    ctx.shadowColor = it.glow;
    ctx.shadowBlur = 18 * pulse;
    const ring = ctx.createRadialGradient(0, 0, it.r * 0.2, 0, 0, it.r * pulse);
    ring.addColorStop(0, "rgba(255,255,255,0.95)");
    ring.addColorStop(0.45, it.glow);
    ring.addColorStop(1, "rgba(4,35,65,0.15)");
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(0, 0, it.r * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = it.ring;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, it.r * pulse, 0, Math.PI * 2);
    ctx.stroke();

    const spr = ITEM_SPRITES[it.key];
    if (spr?.bounds && spr.img.naturalWidth) {
      const target = it.r * 1.7 * pulse;
      const scale = target / Math.max(spr.bounds.sw, spr.bounds.sh);
      drawCroppedSprite(spr.img, spr.bounds, scale, spr.bounds.pivotX, spr.bounds.pivotY);
    } else {
      ctx.font = `${Math.round(it.r * 1.15)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(it.icon, 0, 1);
    }
    ctx.restore();
  });
}

function updateTorpedoes(dt) {
  torpedoes.forEach((tp) => {
    tp.x += tp.vx * dt;
    tp.y += tp.vy * dt;
    if (tp.x < -40 || tp.x > W + 40 || tp.y < -40 || tp.y > H + 40) {
      tp.dead = true;
      return;
    }
    for (const f of fishes) {
      if (f.dead) continue;
      const fid = f;
      if (tp.hitIds.has(fid)) continue;
      if (!pointInFish(f, tp.x, tp.y, 1.15)) continue;
      tp.hitIds.add(fid);
      spawnHitFx(f.x, f.y);
      const p = Math.min(0.92, getEffectiveCatchChance(f) * 1.35);
      if (Math.random() < p) catchFish(f, tp.bet, { fromTorpedo: true });
    }
  });
}

function drawTorpedoes(now) {
  torpedoes.forEach((tp) => {
    const ang = Math.atan2(tp.vy, tp.vx);
    ctx.save();
    ctx.translate(tp.x, tp.y);
    ctx.rotate(ang);
    ctx.shadowColor = "#7df3ff";
    ctx.shadowBlur = 16;
    const grad = ctx.createLinearGradient(-28, 0, 36, 0);
    grad.addColorStop(0, "rgba(125,243,255,0)");
    grad.addColorStop(0.35, "rgba(56,189,248,0.85)");
    grad.addColorStop(0.55, "#fff");
    grad.addColorStop(1, "rgba(255,180,80,0.95)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-24, -tp.width * 0.35);
    ctx.lineTo(34, -tp.width * 0.18);
    ctx.lineTo(34, tp.width * 0.18);
    ctx.lineTo(-24, tp.width * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
  });
}

function explodeBombFish(x, y, bet) {
  const radius = 72 + betIndex * 8;
  spawnHitFx(x, y);
  weaponFx.push({ kind: "bombRing", x, y, r: 8, targetR: radius, t: 0, life: 0.45 });
  screenShake = Math.max(screenShake, 0.25);
  beep(90, 0.15, "sawtooth", 0.06);
  beep(160, 0.12, "square", 0.04);
  fishes.forEach((f) => {
    if (f.dead) return;
    const dx = f.x - x;
    const dy = f.y - y;
    if (dx * dx + dy * dy > radius * radius) return;
    if (Math.random() < getEffectiveCatchChance(f) * 0.75) {
      catchFish(f, bet, { fromBomb: true, skipCombo: true });
    }
  });
  pushFloat(x, y - 20, "BOOM!", "#ff8a8a", 22);
}

function livingFish(exclude) {
  return fishes.filter((f) => !f.dead && f !== exclude);
}

function buildLightningChain(start, maxCount, maxDist) {
  const chain = [start];
  const used = new Set([start]);
  let current = start;
  while (chain.length < maxCount) {
    let nearest = null;
    let bestD = maxDist * maxDist;
    for (const f of livingFish()) {
      if (used.has(f)) continue;
      const dx = f.x - current.x;
      const dy = f.y - current.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD) {
        bestD = d2;
        nearest = f;
      }
    }
    if (!nearest) break;
    chain.push(nearest);
    used.add(nearest);
    current = nearest;
  }
  return chain;
}

function pushLightningFx(chain) {
  weaponFx.push({
    kind: "lightning",
    points: chain.map((f) => ({ x: f.x, y: f.y })),
    t: 0,
    life: 0.42,
  });
}

function activateLightningEffect() {
  const candidates = livingFish();
  if (!candidates.length) {
    pushFloat(W / 2, H * 0.4, "ไม่มีปลา!", "#ffe566", 16);
    return;
  }
  const start = candidates[Math.floor(Math.random() * candidates.length)];
  const chain = buildLightningChain(start, 5, 150);
  pushLightningFx(chain);
  const bet = BET_STEPS[betIndex];
  chain.forEach((f, i) => {
    spawnHitFx(f.x, f.y);
    const p = Math.min(0.95, getEffectiveCatchChance(f) * (1.05 - i * 0.06));
    if (Math.random() < p) catchFish(f, bet, { fromLightning: true, skipCombo: i > 0 });
  });
  pushFloat(start.x, start.y - 24, "⚡ สายฟ้า!", "#fde047", 20);
  beep(220, 0.06, "sawtooth", 0.05);
  beep(440, 0.08, "square", 0.045);
  beep(880, 0.05, "sine", 0.04);
}

function activateNetEffect() {
  const x = W * (0.28 + Math.random() * 0.44);
  const y = H * (0.22 + Math.random() * 0.42);
  const radius = 98;
  weaponFx.push({ kind: "net", x, y, r: 0, targetR: radius, t: 0, life: 0.55 });
  const bet = BET_STEPS[betIndex];
  let caught = 0;
  fishes.forEach((f) => {
    if (f.dead) return;
    if (f.type.mult > 5) return;
    const dx = f.x - x;
    const dy = f.y - y;
    if (dx * dx + dy * dy > radius * radius) return;
    if (Math.random() < getEffectiveCatchChance(f) * 1.08) {
      catchFish(f, bet, { fromNet: true, skipCombo: true });
      caught += 1;
    }
  });
  pushFloat(x, y - 18, caught ? `🕸️ จับ ${caught} ตัว!` : "🕸️ พลาด!", "#a78bfa", 18);
  beep(520, 0.08, "triangle", 0.045);
  beep(780, 0.1, "sine", 0.035);
}

function updateWeaponFx(dt) {
  weaponFx.forEach((fx) => {
    fx.t += dt;
    if (fx.kind === "bombRing" || fx.kind === "net") {
      const k = Math.min(1, fx.t / (fx.life * 0.55));
      fx.r = fx.targetR * k;
    }
  });
}

function drawLightningBolt(p1, p2, alpha) {
  const mx = (p1.x + p2.x) / 2 + (Math.random() - 0.5) * 18;
  const my = (p1.y + p2.y) / 2 + (Math.random() - 0.5) * 18;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.shadowColor = "#fde047";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(mx, my);
  ctx.lineTo(p2.x, p2.y);
  ctx.stroke();
  ctx.strokeStyle = "rgba(125,210,255,0.85)";
  ctx.lineWidth = 1.5;
  ctx.shadowBlur = 8;
  ctx.stroke();
  ctx.restore();
}

function drawWeaponFx() {
  weaponFx.forEach((fx) => {
    const k = 1 - fx.t / fx.life;
    if (k <= 0) return;
    ctx.save();
    if (fx.kind === "lightning") {
      for (let i = 1; i < fx.points.length; i++) {
        drawLightningBolt(fx.points[i - 1], fx.points[i], k);
      }
      fx.points.forEach((p) => {
        ctx.globalAlpha = k * 0.9;
        ctx.fillStyle = "#fff";
        ctx.shadowColor = "#fde047";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (fx.kind === "bombRing") {
      ctx.globalAlpha = k * 0.75;
      ctx.strokeStyle = `rgba(255,120,80,${0.85 * k})`;
      ctx.lineWidth = 3 + (1 - k) * 4;
      ctx.shadowColor = "#ff6b6b";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,140,80,${0.12 * k})`;
      ctx.fill();
    } else if (fx.kind === "net") {
      ctx.translate(fx.x, fx.y);
      ctx.globalAlpha = k * 0.85;
      ctx.strokeStyle = `rgba(167,139,250,${0.9 * k})`;
      ctx.lineWidth = 2;
      ctx.shadowColor = "#a78bfa";
      ctx.shadowBlur = 12;
      const rings = 4;
      for (let i = 1; i <= rings; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, (fx.r / rings) * i, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let a = 0; a < 8; a++) {
        const ang = (Math.PI * 2 * a) / 8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * fx.r, Math.sin(ang) * fx.r);
        ctx.stroke();
      }
    }
    ctx.restore();
  });
}

/* ---------- background (cover image + vignette) ---------- */

function drawCoverImage(c, img, w, h) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return false;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  c.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return true;
}

function renderBackground() {
  if (W <= 0 || H <= 0) return;

  bgCanvas = document.createElement("canvas");
  bgCanvas.width = Math.round(W * DPR);
  bgCanvas.height = Math.round(H * DPR);
  const b = bgCanvas.getContext("2d");
  b.setTransform(DPR, 0, 0, DPR, 0, 0);

  if (!(BG.ready && drawCoverImage(b, BG.img, W, H))) {
    const sea = b.createLinearGradient(0, 0, 0, H);
    sea.addColorStop(0, "#2ec3e8");
    sea.addColorStop(0.45, "#1390cf");
    sea.addColorStop(1, "#06568f");
    b.fillStyle = sea;
    b.fillRect(0, 0, W, H);
  }

  const vig = b.createRadialGradient(
    W / 2, H / 2, Math.min(W, H) * 0.38,
    W / 2, H / 2, Math.max(W, H) * 0.78
  );
  vig.addColorStop(0, "rgba(0,20,40,0)");
  vig.addColorStop(1, "rgba(0,16,36,0.35)");
  b.fillStyle = vig;
  b.fillRect(0, 0, W, H);
}

/* ---------- fish ---------- */

function pickFishType() {
  let r = Math.random() * TOTAL_WEIGHT;
  for (const t of FISH_TYPES) {
    r -= t.weight;
    if (r <= 0) return t;
  }
  return FISH_TYPES[0];
}

function spawnFish(type, offset = 0) {
  const fromLeft = Math.random() < 0.5;
  const margin = type.size * 2 + 40;
  const y = H * (0.12 + Math.random() * 0.6);
  const fish = {
    type,
    x: fromLeft ? -margin - offset * (type.size * 2.4) : W + margin + offset * (type.size * 2.4),
    y: y + offset * (type.size * 1.1) * (Math.random() < 0.5 ? 1 : -1),
    dir: fromLeft ? 1 : -1,
    speed: type.speed * (0.85 + Math.random() * 0.3),
    waveAmp: 14 + Math.random() * 26,
    waveFreq: 0.8 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
    baseY: 0,
    t: 0,
    dead: false,
  };
  fish.baseY = fish.y;
  fish.special = rollSpecialFish(type);
  fishes.push(fish);
}

function spawnSchool() {
  const type = pickFishType();
  const count = type.school + (type.school > 1 ? Math.floor(Math.random() * 2) : 0);
  for (let i = 0; i < count; i++) spawnFish(type, i);
}

function spawnBoss() {
  const bosses = FISH_TYPES.filter((t) => t.kind === "boss");
  const boss = bosses[Math.floor(Math.random() * bosses.length)];
  spawnFish(boss);
  beep(220, 0.3, "sawtooth", 0.06);
  beep(330, 0.3, "sawtooth", 0.04);
}

function updateFish(f, dt) {
  f.t += dt;
  const baitActive = performance.now() < baitUntil;
  if (baitActive && f.type.mult >= BAIT_MIN_MULT) {
    const tx = W * 0.5;
    const ty = H * 0.58;
    const dx = tx - f.x;
    const dy = ty - f.y;
    const dist = Math.hypot(dx, dy) || 1;
    f.x += (dx / dist) * f.speed * 0.6 * dt;
    f.baseY += (dy / dist) * f.speed * 0.4 * dt;
    if (Math.abs(dx) > 8) f.dir = dx > 0 ? 1 : -1;
  } else {
    f.x += f.dir * f.speed * dt;
  }
  f.y = f.baseY + Math.sin(f.t * f.waveFreq + f.phase) * f.waveAmp;
  const margin = f.type.size * 3 + 80;
  if ((f.dir > 0 && f.x > W + margin) || (f.dir < 0 && f.x < -margin)) f.dead = true;
}

function drawSpecialFishAura(f, now) {
  if (!f.special) return;
  const meta = SPECIAL_FISH_META[f.special];
  if (!meta) return;
  const pulse = 0.82 + Math.sin(f.t * 6 + f.phase) * 0.18;
  const ringR = f.type.size * (1.05 + pulse * 0.18);

  ctx.save();
  ctx.globalAlpha = 0.55 + pulse * 0.25;
  ctx.strokeStyle = meta.ring;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = meta.glow;
  ctx.shadowBlur = 14 + pulse * 8;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = 0.35 + pulse * 0.2;
  const fill = ctx.createRadialGradient(0, 0, ringR * 0.2, 0, 0, ringR);
  fill.addColorStop(0, meta.glow);
  fill.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.sin(f.t * 5 + f.phase) * 3;
  ctx.globalAlpha = 0.95;
  ctx.shadowBlur = 0;
  ctx.font = `800 ${Math.round(12 + f.type.size * 0.12)}px "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "rgba(0,30,60,0.75)";
  ctx.lineWidth = 3;
  ctx.strokeText(meta.icon, 0, -ringR - 10 + bob);
  ctx.fillText(meta.icon, 0, -ringR - 10 + bob);
  ctx.restore();
}

function drawFish(f) {
  if (f.dead) return;
  const spr = FISH_SPRITES[f.type.key];
  const wig = Math.sin(f.t * 7 + f.phase) * 0.08;
  const wag = getTailWagAngle(f);

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.dir * (f.type.flip ? -1 : 1), 1);
  ctx.rotate(wig * 0.35);
  drawSpecialFishAura(f, performance.now());

  if (f.type.kind === "boss") {
    ctx.shadowColor = "rgba(255, 210, 60, 0.9)";
    ctx.shadowBlur = 26;
  }
  if (f.special === "gold") {
    ctx.shadowColor = "rgba(255, 210, 60, 0.95)";
    ctx.shadowBlur = 20;
  } else if (f.special === "ghost") {
    ctx.globalAlpha = 0.72 + Math.sin(f.t * 8 + f.phase) * 0.14;
  } else if (f.special === "bomb") {
    ctx.shadowColor = "rgba(255, 90, 70, 0.9)";
    ctx.shadowBlur = 16;
  }

  let bounds = spr?.bounds;
  if (spr?.frameBounds?.length) {
    const fi = spr.fps > 0 ? Math.floor(f.t * spr.fps) % spr.frames : 0;
    bounds = spr.frameBounds[fi];
  }

  if (bounds && spr?.scale) {
    if (spr.fps > 0) {
      drawCroppedSprite(spr.img, bounds, spr.scale, bounds.pivotX, bounds.pivotY);
    } else {
      drawFishWithTailWag(spr.img, bounds, spr.scale, getTailSplit(f.type.key), wag);
    }
  } else {
    ctx.fillStyle = f.type.body?.[0] || "#7df3ff";
    ctx.beginPath();
    ctx.ellipse(0, 0, f.type.size, f.type.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/* ---------- cannon / bullets / nets ---------- */

function cannonAngle() {
  const m = mountPos();
  let ang = Math.atan2(aimY - m.y, aimX - m.x);
  // ยิงขึ้นเท่านั้น
  ang = Math.max(-Math.PI + 0.18, Math.min(-0.18, ang));
  return ang;
}

function isLaserCannon(type = currentCannon()) {
  return type.projectile === "laser";
}

function shoot(now) {
  const bet = BET_STEPS[betIndex];
  if (balance < bet) {
    pushFloat(cannonPos().x, H - 90, "เครดิตไม่พอ! กด + สีเขียว", "#ff8a8a");
    firing = false;
    return;
  }
  balance -= bet;
  jackpot += bet * 0.04;
  sessionWin = Math.max(0, sessionWin); // คงค่า
  const ang = cannonAngle();
  const muzzle = muzzlePos();
  const laser = isLaserCannon();
  const pierce = isPierceActive(now);
  bullets.push({
    x: muzzle.x,
    y: muzzle.y,
    vx: Math.cos(ang) * getBulletSpeed(),
    vy: Math.sin(ang) * getBulletSpeed(),
    bet,
    kind: laser ? "laser" : "bullet",
    phase: Math.random() * Math.PI * 2,
    pierce,
    hitIds: new Set(),
    dead: false,
  });
  muzzleFlash = now;
  updateHud();
  if (laser) {
    beep(pierce ? 990 : 1180, 0.045, "sine", 0.035);
    beep(pierce ? 1320 : 1760, 0.03, "sine", pierce ? 0.03 : 0.02);
  } else {
    beep(pierce ? 770 : 880, 0.05, pierce ? "triangle" : "square", 0.03);
  }
}

function drawLaserBolt(bl, now) {
  if (bl.pierce) {
    drawPierceLaserBolt(bl, now);
    return;
  }
  const ang = Math.atan2(bl.vy, bl.vx);
  const pulse = 0.88 + Math.sin(now * 0.022 + bl.phase) * 0.12;
  const len = (54 + betIndex * 4) * pulse;
  const halfW = (4.5 + betIndex * 0.35) * pulse;

  ctx.save();
  ctx.translate(bl.x, bl.y);
  ctx.rotate(ang);

  ctx.shadowColor = "#c084fc";
  ctx.shadowBlur = 20;
  const outer = ctx.createLinearGradient(-len * 0.42, 0, len * 0.58, 0);
  outer.addColorStop(0, "rgba(168,85,247,0)");
  outer.addColorStop(0.25, "rgba(56,189,248,0.55)");
  outer.addColorStop(0.5, "rgba(224,242,254,0.92)");
  outer.addColorStop(0.72, "rgba(56,189,248,0.55)");
  outer.addColorStop(1, "rgba(168,85,247,0)");
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, -halfW * 1.35);
  ctx.lineTo(len * 0.58, -halfW * 0.45);
  ctx.lineTo(len * 0.58, halfW * 0.45);
  ctx.lineTo(-len * 0.42, halfW * 1.35);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 10;
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -halfW * 0.42);
  ctx.lineTo(len * 0.46, -halfW * 0.18);
  ctx.lineTo(len * 0.46, halfW * 0.18);
  ctx.lineTo(-len * 0.18, halfW * 0.42);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(192,132,252,0.75)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-len * 0.3, 0);
  ctx.lineTo(len * 0.52, 0);
  ctx.stroke();
  ctx.restore();
}

function drawPierceLaserBolt(bl, now) {
  const ang = Math.atan2(bl.vy, bl.vx);
  const pulse = 0.9 + Math.sin(now * 0.028 + bl.phase) * 0.1;
  const len = (72 + betIndex * 5) * pulse;
  const halfW = (6 + betIndex * 0.45) * pulse;

  ctx.save();
  ctx.translate(bl.x, bl.y);
  ctx.rotate(ang);

  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 24;
  const outer = ctx.createLinearGradient(-len * 0.45, 0, len * 0.62, 0);
  outer.addColorStop(0, "rgba(56,189,248,0)");
  outer.addColorStop(0.2, "rgba(125,243,255,0.65)");
  outer.addColorStop(0.5, "rgba(255,255,255,0.98)");
  outer.addColorStop(0.78, "rgba(56,189,248,0.65)");
  outer.addColorStop(1, "rgba(14,165,233,0)");
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.moveTo(-len * 0.45, -halfW * 1.4);
  ctx.lineTo(len * 0.62, -halfW * 0.5);
  ctx.lineTo(len * 0.62, halfW * 0.5);
  ctx.lineTo(-len * 0.45, halfW * 1.4);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 12;
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -halfW * 0.35);
  ctx.lineTo(len * 0.5, -halfW * 0.16);
  ctx.lineTo(len * 0.5, halfW * 0.16);
  ctx.lineTo(-len * 0.12, halfW * 0.35);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(186,230,253,0.9)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-len * 0.28, 0);
  ctx.lineTo(len * 0.55, 0);
  ctx.stroke();
  ctx.restore();
}

function drawPierceBullet(x, y, ang, now, phase = 0) {
  const pulse = 0.92 + Math.sin(now * 0.024 + phase) * 0.08;
  const len = 34 * pulse;
  const halfW = 7.5 * pulse;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);

  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 18;
  const trail = ctx.createLinearGradient(-len * 0.55, 0, len * 0.65, 0);
  trail.addColorStop(0, "rgba(56,189,248,0)");
  trail.addColorStop(0.22, "rgba(125,243,255,0.55)");
  trail.addColorStop(0.48, "rgba(255,255,255,0.96)");
  trail.addColorStop(0.72, "rgba(56,189,248,0.75)");
  trail.addColorStop(1, "rgba(14,165,233,0.95)");
  ctx.fillStyle = trail;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, -halfW * 0.55);
  ctx.lineTo(len * 0.58, -halfW * 0.28);
  ctx.lineTo(len * 0.72, 0);
  ctx.lineTo(len * 0.58, halfW * 0.28);
  ctx.lineTo(-len * 0.42, halfW * 0.55);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 8;
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.beginPath();
  ctx.moveTo(-len * 0.08, -halfW * 0.18);
  ctx.lineTo(len * 0.42, -halfW * 0.1);
  ctx.lineTo(len * 0.42, halfW * 0.1);
  ctx.lineTo(-len * 0.08, halfW * 0.18);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(186,230,253,0.85)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-len * 0.2, 0);
  ctx.lineTo(len * 0.62, 0);
  ctx.stroke();
  ctx.restore();
}

function drawPierceMuzzleFlash(flashLife) {
  const a = flashLife;
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 28 * a;

  const bloom = ctx.createRadialGradient(0, 0, 0, 0, 0, 24);
  bloom.addColorStop(0, `rgba(255,255,255,${0.98 * a})`);
  bloom.addColorStop(0.35, `rgba(125,243,255,${0.82 * a})`);
  bloom.addColorStop(1, "rgba(56,189,248,0)");
  ctx.fillStyle = bloom;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();

  const beam = ctx.createLinearGradient(0, 0, 0, -58);
  beam.addColorStop(0, `rgba(255,255,255,${0.95 * a})`);
  beam.addColorStop(0.45, `rgba(125,243,255,${0.7 * a})`);
  beam.addColorStop(1, "rgba(56,189,248,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(6, 0);
  ctx.lineTo(3, -58);
  ctx.lineTo(-3, -58);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawLaserMuzzleFlash(flashLife) {
  const a = flashLife;
  ctx.shadowColor = "#e879f9";
  ctx.shadowBlur = 26 * a;

  const bloom = ctx.createRadialGradient(0, 0, 0, 0, 0, 22);
  bloom.addColorStop(0, `rgba(255,255,255,${0.95 * a})`);
  bloom.addColorStop(0.35, `rgba(56,189,248,${0.75 * a})`);
  bloom.addColorStop(1, "rgba(168,85,247,0)");
  ctx.fillStyle = bloom;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  const beam = ctx.createLinearGradient(0, 0, 0, -52);
  beam.addColorStop(0, `rgba(255,255,255,${0.9 * a})`);
  beam.addColorStop(0.5, `rgba(56,189,248,${0.55 * a})`);
  beam.addColorStop(1, "rgba(168,85,247,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(5, 0);
  ctx.lineTo(2.5, -52);
  ctx.lineTo(-2.5, -52);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
}

function spawnHitFx(x, y) {
  const bubbleCount = 14 + betIndex * 2;
  for (let i = 0; i < bubbleCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 60 + Math.random() * 140;
    hitParticles.push({
      kind: "bubble",
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 50,
      r: 2 + Math.random() * 4.5,
      t: 0,
      life: 0.4 + Math.random() * 0.45,
    });
  }

  for (let i = 0; i < 22; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 100 + Math.random() * 240;
    hitParticles.push({
      kind: "droplet",
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: 1 + Math.random() * 2.5,
      t: 0,
      life: 0.16 + Math.random() * 0.22,
      hue: 190 + Math.random() * 30,
    });
  }
}

function updateHitFx(dt) {
  hitParticles.forEach((p) => {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === "bubble") {
      p.vy -= 42 * dt;
      p.vx *= 0.985;
    } else if (p.kind === "droplet") {
      p.vy += 55 * dt;
      p.vx *= 0.9;
      p.vy *= 0.94;
    }
  });
}

function drawHitFx() {
  hitParticles.forEach((p) => {
    const k = 1 - p.t / p.life;
    if (k <= 0) return;
    ctx.save();
    if (p.kind === "bubble") {
      ctx.globalAlpha = k * 0.75;
      ctx.strokeStyle = "rgba(220,245,255,0.9)";
      ctx.fillStyle = `rgba(180,230,255,${0.25 * k})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.7 + k * 0.3), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = k * 0.5;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(p.x - p.r * 0.25, p.y - p.r * 0.25, p.r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === "droplet") {
      ctx.globalAlpha = k * 0.85;
      ctx.fillStyle = `hsla(${p.hue}, 80%, 78%, ${0.7 * k})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });
}

function spawnDeathAnim(x, y, typeKey, dir, flip) {
  const fishSpr = FISH_SPRITES[typeKey];
  const life = DEATH_SHEET.frames / DEATH_SHEET.fps;
  deathAnims.push({
    x,
    y,
    typeKey,
    dir: dir || 1,
    flip: !!flip,
    t: 0,
    life,
    liveScale: fishSpr?.scale ?? null,
    liveSh: fishSpr?.bounds?.sh ?? null,
  });
}

function updateDeathAnims(dt) {
  deathAnims.forEach((a) => { a.t += dt; });
}

function drawDeathAnims() {
  deathAnims.forEach((a) => {
    const spr = DEATH_SPRITES[a.typeKey];
    if (!spr?.ready || !spr.frameBounds?.length) return;
    const fi = Math.min(spr.frames - 1, Math.floor(a.t * spr.fps));
    const bounds = spr.frameBounds[fi];
    let scale = spr.scale;
    if (a.liveScale != null && a.liveSh != null) {
      scale = (a.liveScale * a.liveSh) / bounds.sh;
    }
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.scale(a.dir * (a.flip ? -1 : 1), 1);
    drawCroppedSprite(spr.img, bounds, scale, bounds.pivotX, bounds.pivotY);
    ctx.restore();
  });
}

function hitFishDirect(f, x, y, bet) {
  if (f.dead) return;
  spawnHitFx(x, y);
  beep(520, 0.08, "triangle", 0.04);
  beep(180 + betIndex * 40, 0.06, "sine", 0.025);
  const radiusBonus = Math.max(0, getCatchRadius() - 46);
  const p = Math.min(0.98, getEffectiveCatchChance(f) * (1 + radiusBonus * 0.004));
  if (Math.random() < p) catchFish(f, bet);
}

function catchFish(f, bet, opts = {}) {
  if (f.dead) return;
  f.dead = true;
  spawnDeathAnim(f.x, f.y, f.type.key, f.dir, f.type.flip);

  if (!opts.skipCombo) registerCombo();

  let win = Math.round(effectiveFishMult(f) * bet * comboBonusMult());
  if (performance.now() < doubleRewardUntil) win *= 2;

  let isJackpot = false;
  if (f.type.kind === "boss") {
    win += Math.round(jackpot);
    isJackpot = true;
    jackpot = JACKPOT_BASE;
  } else if (f.special === "ghost") {
    jackpot += Math.round(bet * 0.12);
  }
  balance += win;
  sessionWin += win;
  recordLifetimeStats(win);
  recordDailyProgress("catch", 1);
  recordDailyProgress("earn", win);

  const count = Math.min(18, 5 + Math.round(f.type.mult / 3));
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const burst = 16 + Math.random() * 28;
    coins.push({
      x: f.x + Math.cos(ang) * burst * 0.35,
      y: f.y + Math.sin(ang) * burst * 0.35,
      t: -Math.random() * 0.14,
      dur: 0.58 + Math.random() * 0.28,
      sx: f.x + Math.cos(ang) * burst,
      sy: f.y + Math.sin(ang) * burst,
    });
  }

  let label = `+${fmt(win)}`;
  if (f.special === "gold") label = `✨ +${fmt(win)}`;
  if (f.special === "ghost") label = `👻 +${fmt(win)}`;
  if (f.special === "bomb") label = `💣 +${fmt(win)}`;
  if (opts.fromTorpedo) label = `🐡 +${fmt(win)}`;
  if (opts.fromLightning) label = `⚡ +${fmt(win)}`;
  if (opts.fromNet) label = `🕸️ +${fmt(win)}`;
  const color = isJackpot ? "#ffd24a" : f.special === "gold" ? "#ffe566" : "#aef06a";
  pushFloat(f.x, f.y - f.type.size, label, color, isJackpot ? 26 : 18);

  onMissionProgress(f, win);
  addPlayerXp(Math.round(f.type.mult * 2 + (f.special ? 8 : 0)));
  updateHud();
  playCatchSound(isJackpot, comboCount);
  if (isJackpot) {
    pushFloat(W / 2, H * 0.3, "JACKPOT!", "#ffd24a", 40);
  }
  if (f.special === "bomb" && !opts.fromBomb) {
    explodeBombFish(f.x, f.y, bet);
  }
}

function pushFloat(x, y, text, color, size = 18) {
  floats.push({ x, y, text, color, size, t: 0, life: 1.1 });
}

function updateBullets(dt) {
  bullets.forEach((bl) => {
    bl.x += bl.vx * dt;
    bl.y += bl.vy * dt;

    if (bl.x < -20 || bl.x > W + 20 || bl.y < -20 || bl.y > H + 20) {
      bl.dead = true;
      return;
    }

    // ชนปลา / ไอเทมลอย
    for (const it of floatingItems) {
      if (it.dead) continue;
      if (pointInFloatingItem(it, bl.x, bl.y)) {
        bl.dead = true;
        collectFloatingItem(it);
        return;
      }
    }

    for (const f of fishes) {
      if (f.dead) continue;
      if (!pointInFish(f, bl.x, bl.y)) continue;
      if (bl.pierce) {
        if (bl.hitIds.has(f)) continue;
        bl.hitIds.add(f);
        hitFishDirect(f, bl.x, bl.y, bl.bet);
        continue;
      }
      bl.dead = true;
      hitFishDirect(f, bl.x, bl.y, bl.bet);
      break;
    }
  });
}

/* ---------- bubbles ---------- */

function spawnBubble() {
  bubbles.push({
    x: Math.random() * W,
    y: H + 12,
    r: 2 + Math.random() * 5,
    speed: 26 + Math.random() * 40,
    drift: (Math.random() - 0.5) * 18,
    t: 0,
  });
}

/* ---------- main loop ---------- */

function update(dt, now) {
  // spawn ปลาให้ครบจำนวน
  while (fishes.filter((f) => !f.dead).length < getTargetFishCount()) spawnSchool();

  updateMission(now);
  if (now - lastWaveAt > WAVE_INTERVAL_MS) triggerWave(now);
  hideWaveBannerIfExpired(now);

  if (now > comboUntil && comboCount > 0) {
    comboCount = 0;
    updateComboHud();
  }

  // บอสทอง
  if (now - lastBossAt > BOSS_INTERVAL_MS) {
    lastBossAt = now;
    if (!fishes.some((f) => !f.dead && f.type.kind === "boss")) spawnBoss();
  }

  fishes.forEach((f) => updateFish(f, dt));
  updateFloatingItems(dt);
  trySpawnFloatingItem(now);
  updateBullets(dt);
  updateTorpedoes(dt);
  updateHitFx(dt);
  updateWeaponFx(dt);
  updateDeathAnims(dt);

  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 1.8);

  coins.forEach((c) => { c.t += dt; });
  floats.forEach((fl) => { fl.t += dt; });
  bubbles.forEach((bb) => {
    bb.t += dt;
    bb.y -= bb.speed * dt;
    bb.x += Math.sin(bb.t * 2.2) * bb.drift * dt;
  });
  if (Math.random() < dt * 2.4) spawnBubble();

  // ยิงต่อเนื่องเมื่อกดค้าง
  if (firing && now - lastShotAt >= getFireInterval()) {
    lastShotAt = now;
    shoot(now);
  }

  // cleanup
  filterInPlace(fishes, (f) => !f.dead);
  filterInPlace(bullets, (bl) => !bl.dead);
  filterInPlace(torpedoes, (tp) => !tp.dead);
  filterInPlace(floatingItems, (it) => !it.dead);
  filterInPlace(hitParticles, (p) => p.t < p.life);
  filterInPlace(weaponFx, (fx) => fx.t < fx.life);
  filterInPlace(deathAnims, (a) => a.t < a.life);
  filterInPlace(coins, (c) => c.t < c.dur);
  filterInPlace(floats, (fl) => fl.t < fl.life);
  filterInPlace(bubbles, (bb) => bb.y > -20);
}

function filterInPlace(arr, keep) {
  let w = 0;
  for (let i = 0; i < arr.length; i++) {
    if (keep(arr[i])) arr[w++] = arr[i];
  }
  arr.length = w;
}

function draw(now) {
  ctx.save();
  if (screenShake > 0) {
    const s = screenShake * 8;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }

  ctx.clearRect(0, 0, W, H);
  if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0, W, H);

  if (performance.now() < baitUntil) {
    const pulse = 0.55 + Math.sin(now * 0.004) * 0.15;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = "rgba(255, 180, 80, 0.12)";
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.58, 48 + Math.sin(now * 0.005) * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 210, 120, 0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  if (performance.now() < doubleRewardUntil) {
    ctx.save();
    ctx.fillStyle = "rgba(255, 210, 60, 0.08)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255, 230, 120, 0.9)";
    ctx.font = '800 14px "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("×2 รางวัล!", W / 2, 36);
    ctx.restore();
  }

  if (isPierceActive(now)) {
    ctx.save();
    ctx.fillStyle = "rgba(125, 243, 255, 0.06)";
    ctx.fillRect(0, 0, W, H);
    const left = Math.max(0, pierceUntil - now);
    ctx.fillStyle = "rgba(125, 243, 255, 0.95)";
    ctx.font = '800 14px "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(`กระสุนทะลุ ${(left / 1000).toFixed(1)}s`, W / 2, performance.now() < doubleRewardUntil ? 54 : 36);
    ctx.restore();
  }

  // ฟองอากาศ
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 1.4;
  bubbles.forEach((bb) => {
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();

  fishes.forEach(drawFish);
  drawDeathAnims();

  drawWeaponFx();
  drawFloatingItems(now);
  drawTorpedoes(now);

  // กระสุน / เลเซอร์
  bullets.forEach((bl) => {
    if (bl.kind === "laser") {
      drawLaserBolt(bl, now);
      return;
    }
    const ang = Math.atan2(bl.vy, bl.vx);
    if (bl.pierce) {
      drawPierceBullet(bl.x, bl.y, ang, now, bl.phase);
      return;
    }
    if (FX.ready && FX.bulletDraw) {
      ctx.save();
      drawRotatedSprite(FX.bullet, FX.bulletBounds, FX.bulletDraw, bl.x, bl.y, ang);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(bl.x, bl.y);
    ctx.rotate(ang);
    ctx.fillStyle = "#ffe566";
    ctx.strokeStyle = "#f0a818";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  drawHitFx();

  // เหรียญลอยไปแถบเงิน
  const targetX = 110;
  const targetY = H - 28;
  coins.forEach((c) => {
    if (c.t < 0) return;
    const k = Math.min(1, c.t / c.dur);
    const ease = k * k * (3 - 2 * k);
    const cx = c.sx + (targetX - c.sx) * ease;
    const cy = c.sy + (targetY - c.sy) * ease - Math.sin(k * Math.PI) * 60;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#ffd24a";
    ctx.strokeStyle = "#b8860b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#b8860b";
    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", 0, 1);
    ctx.restore();
  });

  // ข้อความลอย
  floats.forEach((fl) => {
    const k = fl.t / fl.life;
    ctx.save();
    ctx.globalAlpha = 1 - k;
    ctx.fillStyle = fl.color;
    ctx.font = `800 ${fl.size}px "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0,30,60,0.8)";
    ctx.shadowBlur = 6;
    ctx.fillText(fl.text, fl.x, fl.y - k * 46);
    ctx.restore();
  });

  drawCannon(now);
  ctx.restore();
}

function cannonGlowColor(type = currentCannon()) {
  switch (type.key) {
    case "silver": return "rgba(120,210,255,0.85)";
    case "gold": return "rgba(255,210,80,0.9)";
    case "laser": return "rgba(192,132,252,0.9)";
    default: return "rgba(255,170,80,0.85)";
  }
}

function drawNormalBullet(bl, ang, now) {
  const type = currentCannon();
  const lv = activeCannonLevel();
  const scaleMul = 1 + (lv - 1) * 0.09;
  const glow = cannonGlowColor(type);

  ctx.save();
  ctx.translate(bl.x, bl.y);
  ctx.rotate(ang);

  // หางกระสุน ยาวขึ้นตามเลเวล
  const trailLen = 12 + lv * 6;
  const trailW = 2 + lv * 0.5;
  const tg = ctx.createLinearGradient(-trailLen, 0, 4, 0);
  tg.addColorStop(0, "rgba(255,255,255,0)");
  tg.addColorStop(1, glow);
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.moveTo(-trailLen, -trailW * 0.5);
  ctx.lineTo(2, -trailW);
  ctx.lineTo(2, trailW);
  ctx.lineTo(-trailLen, trailW * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.shadowColor = glow;
  ctx.shadowBlur = 7 + lv * 2.5;
  if (FX.ready && FX.bulletDraw) {
    ctx.filter = `hue-rotate(${type.hue}deg) saturate(${type.sat}%) brightness(${1 + (lv - 1) * 0.04})`;
    drawCroppedSprite(
      FX.bullet,
      FX.bulletBounds,
      FX.bulletDraw.scale * scaleMul,
      FX.bulletBounds.pivotX,
      FX.bulletBounds.pivotY
    );
    ctx.filter = "none";
  } else {
    ctx.filter = `hue-rotate(${type.hue}deg) saturate(${type.sat}%)`;
    ctx.fillStyle = "#ffe566";
    ctx.strokeStyle = "#f0a818";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11 * scaleMul, 6 * scaleMul, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.filter = "none";
  }
  ctx.restore();
}

function drawCannon(now) {
  const c = cannonPos();
  const ang = cannonAngle();
  const type = currentCannon();
  const lv = activeCannonLevel();
  const pierce = isPierceActive(now);
  const filter = pierce
    ? `hue-rotate(${type.hue + 155}deg) saturate(${type.sat + 35}%) brightness(1.12)`
    : `hue-rotate(${type.hue}deg) saturate(${type.sat}%)`;
  const fireElapsed = now - muzzleFlash;
  const firing = fireElapsed >= 0 && fireElapsed < CANNON_FIRE_ANIM_MS;
  const recoil = firing ? Math.sin(Math.min(fireElapsed / 110, 1) * Math.PI) * 6 : 0;

  ctx.save();
  ctx.translate(c.x, c.y);

  if (CANNON.ready && CANNON.unitDraw) {
    const unitFrame = getCannonUnitFrame(now);
    const unitBounds = cannonSheetBounds(CANNON.unitSheet, unitFrame, CANNON.unitBounds);

    ctx.rotate(ang + Math.PI / 2);
    ctx.translate(0, recoil);
    const squash = firing ? 1 - Math.sin(Math.min(fireElapsed / 100, 1) * Math.PI) * 0.05 : 1;
    ctx.scale(1, squash);

    if (pierce) {
      ctx.shadowColor = "rgba(56,189,248,0.75)";
      ctx.shadowBlur = 18;
    }
    ctx.filter = filter;
    drawCroppedSprite(
      CANNON.unit,
      unitBounds,
      CANNON.unitDraw.scale,
      unitBounds.pivotX,
      unitBounds.pivotY
    );
    ctx.filter = "none";
    ctx.shadowBlur = 0;

    if (firing && fireElapsed < 90 && (pierce || type.key === "laser")) {
      const muzzleOff = cannonLocalMuzzleOffset(unitBounds, CANNON.unitDraw.scale);
      const flashLife = 1 - fireElapsed / 90;
      ctx.translate(muzzleOff.x, muzzleOff.y);
      if (pierce) drawPierceMuzzleFlash(flashLife);
      else drawLaserMuzzleFlash(flashLife);
    }
  } else {
    ctx.fillStyle = "#0a3d66";
    ctx.beginPath();
    ctx.arc(0, 6, 34, Math.PI, 0);
    ctx.fill();
    const baseGrad = ctx.createLinearGradient(0, -26, 0, 10);
    baseGrad.addColorStop(0, "#6ed3ff");
    baseGrad.addColorStop(1, "#0c6bbd");
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.arc(0, 4, 26, Math.PI, 0);
    ctx.fill();
    ctx.rotate(ang + Math.PI / 2);
    const barrelGrad = ctx.createLinearGradient(-12, 0, 12, 0);
    barrelGrad.addColorStop(0, "#f5b62e");
    barrelGrad.addColorStop(0.5, "#ffe566");
    barrelGrad.addColorStop(1, "#d98c08");
    ctx.fillStyle = barrelGrad;
    ctx.strokeStyle = "#8a5a00";
    ctx.lineWidth = 2;
    roundRect(ctx, -11, -56, 22, 52, 7);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/* ---------- hud panels (shop / activity / leaderboard) ---------- */

function closeAllHudPanels() {
  closeCannonPanel();
  closeShopPanel();
  closeActivityPanel();
  closeLeaderboardPanel();
}

function openShopPanel() {
  if (!shopPanelEl) return;
  closeAllHudPanels();
  shopPanelEl.classList.remove("hidden");
  shopPanelEl.setAttribute("aria-hidden", "false");
  renderShopPanel();
}

function closeShopPanel() {
  if (!shopPanelEl) return;
  shopPanelEl.classList.add("hidden");
  shopPanelEl.setAttribute("aria-hidden", "true");
}

function openActivityPanel() {
  if (!activityPanelEl) return;
  closeAllHudPanels();
  activityPanelEl.classList.remove("hidden");
  activityPanelEl.setAttribute("aria-hidden", "false");
  renderActivityPanel();
}

function closeActivityPanel() {
  if (!activityPanelEl) return;
  activityPanelEl.classList.add("hidden");
  activityPanelEl.setAttribute("aria-hidden", "true");
}

function openLeaderboardPanel() {
  if (!leaderboardPanelEl) return;
  closeAllHudPanels();
  leaderboardPanelEl.classList.remove("hidden");
  leaderboardPanelEl.setAttribute("aria-hidden", "false");
  renderLeaderboardPanel();
}

function closeLeaderboardPanel() {
  if (!leaderboardPanelEl) return;
  leaderboardPanelEl.classList.add("hidden");
  leaderboardPanelEl.setAttribute("aria-hidden", "true");
}

function isShopBuffActive(key) {
  const now = performance.now();
  if (key === "double") return now < doubleRewardUntil;
  if (key === "pierce") return isPierceActive(now);
  if (key === "bait") return now < baitUntil;
  if (key === "rapid") return now < rapidFireUntil;
  return false;
}

function buyShopItem(key) {
  const item = SHOP_ITEMS.find((i) => i.key === key);
  if (!item) return;
  if (balance < item.cost) {
    pushFloat(W / 2, H * 0.45, "เครดิตไม่พอ!", "#ff8a8a", 18);
    beep(220, 0.08);
    return;
  }
  const now = performance.now();
  if (item.key === "double") {
    if (now < doubleRewardUntil) {
      pushFloat(W / 2, H * 0.4, "buff นี้ยังทำงานอยู่", "#ffe566", 16);
      return;
    }
    doubleRewardUntil = now + item.durationMs;
    pushFloat(W / 2, H * 0.32, "×2 รางวัล 30 วิ!", "#ffd24a", 20);
  } else if (item.key === "pierce") {
    if (isPierceActive(now)) {
      pushFloat(W / 2, H * 0.4, "กระสุนทะลุยังทำงานอยู่", "#7df3ff", 16);
      return;
    }
    pierceUntil = now + item.durationMs;
    pushFloat(W / 2, H * 0.32, "กระสุนทะลุ 8 วิ!", "#7df3ff", 20);
    beep(660, 0.1, "sine", 0.05);
  } else if (item.key === "bait") {
    if (now < baitUntil) {
      pushFloat(W / 2, H * 0.4, "เหยื่อยังทำงานอยู่", "#ffb24a", 16);
      return;
    }
    activateBaitEffect();
  } else if (item.key === "lure") {
    activateLureEffect();
  } else if (item.key === "rapid") {
    if (now < rapidFireUntil) {
      pushFloat(W / 2, H * 0.4, "ยิงเร็วยังทำงานอยู่", "#ffe566", 16);
      return;
    }
    rapidFireUntil = now + item.durationMs;
    pushFloat(W / 2, H * 0.32, "ยิงเร็ว 20 วิ!", "#ffe566", 18);
    beep(880, 0.08, "sine", 0.05);
  }
  balance -= item.cost;
  updateHud();
  renderShopPanel();
  beep(720, 0.06);
}

function renderShopPanel() {
  if (!shopListEl) return;
  shopListEl.innerHTML = SHOP_ITEMS.map((item) => {
    const active = isShopBuffActive(item.key);
    const canBuy = balance >= item.cost && !active;
    const action = active ? "ใช้งานอยู่" : fmt(item.cost);
    return `
      <button type="button" class="hud-card${active ? " active-buff" : ""}" data-shop="${item.key}" ${canBuy ? "" : "disabled"}>
        <span class="hud-card-icon">${item.icon}</span>
        <span class="hud-card-body">
          <span class="hud-card-name">${item.name}</span>
          <span class="hud-card-meta">${item.desc}</span>
        </span>
        <span class="hud-card-action">${action}</span>
      </button>`;
  }).join("");

  shopListEl.querySelectorAll("[data-shop]").forEach((btn) => {
    btn.addEventListener("click", () => buyShopItem(btn.dataset.shop));
  });
}

function claimDailyLogin() {
  ensureDailyState();
  if (dailyState.loginClaimed) return;
  dailyState.loginClaimed = true;
  balance += DAILY_LOGIN_REWARD;
  saveMetaState();
  updateHud();
  renderActivityPanel();
  pushFloat(W / 2, H * 0.28, `+${fmt(DAILY_LOGIN_REWARD)} รายวัน!`, "#ffd24a", 22);
  beep(880, 0.1);
  beep(1100, 0.12, "triangle", 0.05);
}

function claimDailyQuest(key) {
  ensureDailyState();
  const quest = DAILY_QUESTS.find((q) => q.key === key);
  if (!quest || dailyState.claimed[key] || !isDailyQuestComplete(key)) return;
  dailyState.claimed[key] = true;
  balance += quest.reward;
  saveMetaState();
  updateHud();
  renderActivityPanel();
  pushFloat(W / 2, H * 0.32, `+${fmt(quest.reward)}!`, "#aef06a", 20);
  beep(990, 0.1);
}

function renderActivityPanel() {
  ensureDailyState();
  if (dailyLoginBtn) {
    dailyLoginBtn.textContent = dailyState.loginClaimed
      ? "รับแล้ววันนี้ ✓"
      : `รับ ${fmt(DAILY_LOGIN_REWARD)} เครดิต`;
    dailyLoginBtn.disabled = dailyState.loginClaimed;
  }
  if (!dailyQuestListEl) return;

  dailyQuestListEl.innerHTML = DAILY_QUESTS.map((q) => {
    const progress = Math.min(q.target, dailyQuestProgress(q.key));
    const pct = Math.round((progress / q.target) * 100);
    const done = isDailyQuestComplete(q.key);
    const claimed = dailyState.claimed[q.key];
    let action = `${progress}/${q.target}`;
    let extraClass = "";
    if (claimed) {
      action = "รับแล้ว ✓";
      extraClass = " claimed";
    } else if (done) {
      action = `รับ ${fmt(q.reward)}`;
      extraClass = " ready";
    }
    return `
      <button type="button" class="hud-card${extraClass}" data-daily="${q.key}" ${done && !claimed ? "" : "disabled"}>
        <span class="hud-card-icon">${q.icon}</span>
        <span class="hud-card-body">
          <span class="hud-card-name">${q.label}</span>
          <span class="hud-card-meta">${q.key === "earn" ? `ชนะ ${fmt(progress)} / ${fmt(q.target)}` : `${progress} / ${q.target}`}</span>
          <div class="hud-card-progress"><div class="hud-card-progress-fill" style="width:${pct}%"></div></div>
        </span>
        <span class="hud-card-action">${action}</span>
      </button>`;
  }).join("");

  dailyQuestListEl.querySelectorAll("[data-daily]").forEach((btn) => {
    btn.addEventListener("click", () => claimDailyQuest(btn.dataset.daily));
  });
  updateActivityBadge();
}

function renderLeaderboardPanel() {
  if (!leaderboardStatsEl) return;
  const stats = [
    { label: "รอบนี้ชนะ", value: fmt(sessionWin) },
    { label: "สูงสุดต่อรอบ", value: fmt(lifetimeStats.bestSessionWin) },
    { label: "คอมโบสูงสุด", value: `x${lifetimeStats.bestCombo}` },
    { label: "จับปลาทั้งหมด", value: fmt(lifetimeStats.totalCaught) },
    { label: "ชนะสะสม", value: fmt(lifetimeStats.totalEarned) },
    { label: "เลเวลผู้เล่น", value: String(playerLevel) },
  ];
  leaderboardStatsEl.innerHTML = stats.map((s) => `
    <div class="hud-stat">
      <span class="hud-stat-value">${s.value}</span>
      <span class="hud-stat-label">${s.label}</span>
    </div>`).join("");
}

/* ---------- cannon shop ---------- */

function isCannonPanelOpen() {
  return cannonPanelEl && !cannonPanelEl.classList.contains("hidden");
}

function openCannonPanel() {
  if (!cannonPanelEl) return;
  closeShopPanel();
  closeActivityPanel();
  closeLeaderboardPanel();
  cannonPanelEl.classList.remove("hidden");
  cannonPanelEl.setAttribute("aria-hidden", "false");
  renderCannonPanel();
}

function closeCannonPanel() {
  if (!cannonPanelEl) return;
  cannonPanelEl.classList.add("hidden");
  cannonPanelEl.setAttribute("aria-hidden", "true");
}

function selectCannon(index) {
  const type = CANNON_TYPES[index];
  if (!cannonUnlocked[type.key]) return;
  cannonIndex = index;
  updateCannonLayout();
  saveCannonState();
  updateHud();
  beep(720, 0.06);
  pushFloat(cannonPos().x, H - 110, type.name, "#aef06a", 16);
}

function unlockCannon(index) {
  const type = CANNON_TYPES[index];
  if (cannonUnlocked[type.key]) {
    selectCannon(index);
    return;
  }
  if (balance < type.unlockCost) {
    pushFloat(W / 2, H * 0.45, "เครดิตไม่พอ!", "#ff8a8a", 18);
    beep(220, 0.08);
    return;
  }
  balance -= type.unlockCost;
  cannonUnlocked[type.key] = true;
  cannonIndex = index;
  updateCannonLayout();
  saveCannonState();
  updateHud();
  beep(880, 0.12);
  pushFloat(W / 2, H * 0.4, `ปลดล็อก ${type.name}!`, "#ffd24a", 22);
}

function upgradeCurrentCannon() {
  const type = currentCannon();
  const cost = upgradeCost(type);
  if (cost == null) {
    pushFloat(W / 2, H * 0.45, "อัพเกรดเต็มแล้ว!", "#ffe566", 18);
    return;
  }
  if (balance < cost) {
    pushFloat(W / 2, H * 0.45, "เครดิตไม่พอ!", "#ff8a8a", 18);
    beep(220, 0.08);
    return;
  }
  balance -= cost;
  cannonLevels[type.key]++;
  updateCannonLayout();
  saveCannonState();
  updateHud();
  beep(990, 0.1);
  pushFloat(cannonPos().x, H - 120, `Lv.${cannonLevels[type.key]}`, "#ffd24a", 20);
}

function renderCannonPanel() {
  if (!cannonListEl || !cannonStatsEl || !cannonUpgradeBtn) return;

  const active = currentCannon();
  const lv = activeCannonLevel();
  const cost = upgradeCost(active);

  cannonStatsEl.innerHTML =
    `<strong>${active.icon} ${active.name}</strong> · Lv.${lv}/${MAX_CANNON_LEVEL}<br>` +
    `โบนัสจับ: +${Math.round(Math.max(0, getCatchRadius() - 46) * 0.4)}% · ความเร็วกระสุน: ${Math.round(getBulletSpeed())}<br>` +
    `ยิงทุก ${(getFireInterval() / 1000).toFixed(2)} วิ`;

  if (cost == null) {
    cannonUpgradeBtn.textContent = "อัพเกรดเต็มแล้ว";
    cannonUpgradeBtn.disabled = true;
  } else {
    cannonUpgradeBtn.textContent = `อัพเกรด · ${fmt(cost)}`;
    cannonUpgradeBtn.disabled = balance < cost;
  }

  cannonListEl.innerHTML = CANNON_TYPES.map((type, i) => {
    const unlocked = cannonUnlocked[type.key];
    const equipped = i === cannonIndex;
    const lvText = unlocked ? `Lv.${cannonLevels[type.key]}` : "ล็อก";
    const action = unlocked
      ? (equipped ? "ใช้งานอยู่" : "เลือก")
      : `ปลดล็อก ${fmt(type.unlockCost)}`;
    return `
      <button type="button" class="cannon-card${equipped ? " equipped" : ""}${unlocked ? "" : " locked"}" data-cannon="${i}">
        <span class="cannon-card-icon">${type.icon}</span>
        <span class="cannon-card-body">
          <span class="cannon-card-name">${type.name}</span>
          <span class="cannon-card-meta">${lvText} · ${type.desc}</span>
        </span>
        <span class="cannon-card-action">${action}</span>
      </button>`;
  }).join("");

  cannonListEl.querySelectorAll("[data-cannon]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.cannon);
      if (cannonUnlocked[CANNON_TYPES[i].key]) selectCannon(i);
      else unlockCannon(i);
    });
  });
}

function roundRect(c2d, x, y, w, h, r) {
  c2d.beginPath();
  c2d.moveTo(x + r, y);
  c2d.arcTo(x + w, y, x + w, y + h, r);
  c2d.arcTo(x + w, y + h, x, y + h, r);
  c2d.arcTo(x, y + h, x, y, r);
  c2d.arcTo(x, y, x + w, y, r);
  c2d.closePath();
}

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  update(dt, now);
  draw(now);
  requestAnimationFrame(loop);
}

/* ---------- input ---------- */

canvas.addEventListener("pointerdown", (e) => {
  if (isCannonPanelOpen()) return;
  aimX = e.clientX;
  aimY = e.clientY;
  firing = true;
  lastShotAt = performance.now() - getFireInterval();
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", (e) => {
  aimX = e.clientX;
  aimY = e.clientY;
});

canvas.addEventListener("pointerup", () => { firing = false; });
canvas.addEventListener("pointercancel", () => { firing = false; });

/* ---------- hud buttons ---------- */

$("bet-up").addEventListener("click", () => {
  betIndex = Math.min(betIndex + 1, BET_STEPS.length - 1);
  updateHud();
  beep(660, 0.05);
});

$("bet-down").addEventListener("click", () => {
  betIndex = Math.max(betIndex - 1, 0);
  updateHud();
  beep(440, 0.05);
});

$("bet-max").addEventListener("click", () => {
  betIndex = BET_STEPS.length - 1;
  updateHud();
  beep(770, 0.06);
});

$("add-money").addEventListener("click", () => {
  balance += 10000;
  updateHud();
  pushFloat(110, H - 70, "+10,000 ฟรี!", "#aef06a", 20);
  beep(990, 0.1);
});

function updateMuteBtn() {
  const btn = $("mute-btn");
  const icon = $("mute-btn-icon");
  if (icon) icon.src = soundOn ? "assets/ui-mute-on.png" : "assets/ui-mute-off.png";
  btn.title = soundOn ? "ปิดเสียง" : "เปิดเสียง";
  btn.setAttribute("aria-label", btn.title);
}

$("mute-btn").addEventListener("click", () => {
  soundOn = !soundOn;
  updateMuteBtn();
});

$("cannon-btn")?.addEventListener("click", () => {
  openCannonPanel();
  beep(660, 0.05);
});

$("cannon-close")?.addEventListener("click", () => {
  closeCannonPanel();
  beep(440, 0.04);
});

cannonUpgradeBtn?.addEventListener("click", () => {
  upgradeCurrentCannon();
});

cannonPanelEl?.addEventListener("click", (e) => {
  if (e.target === cannonPanelEl) closeCannonPanel();
});

$("shop-btn")?.addEventListener("click", () => {
  openShopPanel();
  beep(660, 0.05);
});

$("shop-close")?.addEventListener("click", () => {
  closeShopPanel();
  beep(440, 0.04);
});

shopPanelEl?.addEventListener("click", (e) => {
  if (e.target === shopPanelEl) closeShopPanel();
});

$("activity-btn")?.addEventListener("click", () => {
  openActivityPanel();
  beep(660, 0.05);
});

$("activity-close")?.addEventListener("click", () => {
  closeActivityPanel();
  beep(440, 0.04);
});

dailyLoginBtn?.addEventListener("click", () => {
  claimDailyLogin();
});

activityPanelEl?.addEventListener("click", (e) => {
  if (e.target === activityPanelEl) closeActivityPanel();
});

$("leaderboard-btn")?.addEventListener("click", () => {
  openLeaderboardPanel();
  beep(660, 0.05);
});

$("leaderboard-close")?.addEventListener("click", () => {
  closeLeaderboardPanel();
  beep(440, 0.04);
});

leaderboardPanelEl?.addEventListener("click", (e) => {
  if (e.target === leaderboardPanelEl) closeLeaderboardPanel();
});

/* ---------- init ---------- */

loadGameState();
loadMetaState();
loadCannonState();
bindSharedWallet();
window.addEventListener("resize", resize);
loadGameAssets();
resize();
aimX = W / 2;
aimY = H * 0.4;
for (let i = 0; i < 6; i++) spawnSchool();
// กระจายปลาให้อยู่ในจอตั้งแต่เริ่ม
fishes.forEach((f) => {
  f.x = Math.random() * W;
  f.baseY = H * (0.12 + Math.random() * 0.6);
});
lastBossAt = performance.now() - BOSS_INTERVAL_MS + (DEBUG_FREQUENT_BOSS ? 1500 : 6000);
lastWaveAt = performance.now() - WAVE_INTERVAL_MS + 22000;
scheduleNextItemSpawn(performance.now() - ITEM_SPAWN_MIN_MS + 4000);
if (DEBUG_FREQUENT_BOSS) spawnBoss();
startMission();
updateHud();
updateMuteBtn();
updateActivityBadge();
requestAnimationFrame(loop);
