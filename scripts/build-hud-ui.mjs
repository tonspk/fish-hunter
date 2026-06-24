import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const assetsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets");

function pillSvg(w, h, opts) {
  const {
    top = "#3a9fd8",
    mid = "#0f6fb8",
    bottom = "#064a86",
    border = "#dff6ff",
    rim = "#ffffff",
    accent = null,
  } = opts;
  const r = h * 0.46;
  const accentSvg = accent
    ? `<circle cx="${h * 0.52}" cy="${h / 2}" r="${h * 0.28}" fill="url(#coin)" stroke="#fff6c8" stroke-width="${h * 0.03}"/>
       <text x="${h * 0.52}" y="${h * 0.58}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${h * 0.28}" font-weight="800" fill="#7a4a00">$</text>`
    : "";
  return `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${top}"/>
        <stop offset="55%" stop-color="${mid}"/>
        <stop offset="100%" stop-color="${bottom}"/>
      </linearGradient>
      <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(255,255,255,0.55)"/>
        <stop offset="45%" stop-color="rgba(255,255,255,0.08)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </linearGradient>
      <linearGradient id="coin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffe566"/>
        <stop offset="100%" stop-color="#f5a623"/>
      </linearGradient>
      <filter id="glow" x="-20%" y="-40%" width="140%" height="180%">
        <feDropShadow dx="0" dy="${h * 0.05}" stdDeviation="${h * 0.06}" flood-color="rgba(0,30,60,0.45)"/>
      </filter>
    </defs>
    <rect x="${h * 0.08}" y="${h * 0.1}" width="${w - h * 0.16}" height="${h * 0.8}" rx="${r}" fill="url(#body)" filter="url(#glow)"/>
    <rect x="${h * 0.08}" y="${h * 0.1}" width="${w - h * 0.16}" height="${h * 0.8}" rx="${r}" fill="none" stroke="${border}" stroke-width="${h * 0.035}" opacity="0.85"/>
    <rect x="${h * 0.12}" y="${h * 0.14}" width="${w - h * 0.24}" height="${h * 0.34}" rx="${r * 0.85}" fill="url(#shine)"/>
    <rect x="${h * 0.1}" y="${h * 0.12}" width="${w - h * 0.2}" height="${h * 0.76}" rx="${r * 0.95}" fill="none" stroke="${rim}" stroke-width="${h * 0.018}" opacity="0.35"/>
    ${accentSvg}
  </svg>`;
}

function circleBtnSvg(size, colors, symbol = "+") {
  const { top, mid, bottom, border } = colors;
  const r = size * 0.42;
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${top}"/>
        <stop offset="60%" stop-color="${mid}"/>
        <stop offset="100%" stop-color="${bottom}"/>
      </linearGradient>
      <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(255,255,255,0.65)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </linearGradient>
      <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="${size * 0.05}" stdDeviation="${size * 0.05}" flood-color="rgba(0,30,60,0.45)"/>
      </filter>
    </defs>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="url(#body)" filter="url(#glow)"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${border}" stroke-width="${size * 0.035}"/>
    <ellipse cx="${size / 2}" cy="${size * 0.34}" rx="${r * 0.72}" ry="${r * 0.34}" fill="url(#shine)"/>
    <text x="${size / 2}" y="${size * 0.58}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${size * 0.42}" font-weight="800" fill="#fff" stroke="rgba(0,40,20,0.25)" stroke-width="${size * 0.012}">${symbol}</text>
  </svg>`;
}

function levelBadgeSvg(size) {
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="body" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ff9ec4"/>
        <stop offset="65%" stop-color="#f04a8f"/>
        <stop offset="100%" stop-color="#c2206b"/>
      </radialGradient>
      <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(255,255,255,0.55)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </linearGradient>
      <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="${size * 0.05}" stdDeviation="${size * 0.05}" flood-color="rgba(0,30,60,0.45)"/>
      </filter>
    </defs>
    <circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.42}" fill="url(#body)" filter="url(#glow)"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.42}" fill="none" stroke="#ffd3e6" stroke-width="${size * 0.035}"/>
    <ellipse cx="${size / 2}" cy="${size * 0.34}" rx="${size * 0.3}" ry="${size * 0.14}" fill="url(#shine)"/>
  </svg>`;
}

function walletBtnSvg(size) {
  return pillSvg(size * 1.15, size, {
    top: "#8fe0ff",
    mid: "#1f8fe0",
    bottom: "#0c6bbd",
    border: "#e8f8ff",
    rim: "#ffffff",
  });
}

function muteBtnSvg(size, muted = false) {
  const r = size * 0.42;
  const cx = size / 2;
  const cy = size / 2;
  const speaker = muted
    ? `<rect x="${cx - size * 0.17}" y="${cy - size * 0.11}" width="${size * 0.11}" height="${size * 0.22}" rx="${size * 0.03}" fill="#fff"/>
       <path d="M ${cx - size * 0.06} ${cy - size * 0.08} L ${cx + size * 0.04} ${cy - size * 0.16} L ${cx + size * 0.04} ${cy + size * 0.16} L ${cx - size * 0.06} ${cy + size * 0.08} Z" fill="#fff"/>
       <line x1="${cx + size * 0.12}" y1="${cy - size * 0.12}" x2="${cx + size * 0.24}" y2="${cy + size * 0.12}" stroke="#ffb4b4" stroke-width="${size * 0.045}" stroke-linecap="round"/>
       <line x1="${cx + size * 0.24}" y1="${cy - size * 0.12}" x2="${cx + size * 0.12}" y2="${cy + size * 0.12}" stroke="#ffb4b4" stroke-width="${size * 0.045}" stroke-linecap="round"/>`
    : `<rect x="${cx - size * 0.17}" y="${cy - size * 0.11}" width="${size * 0.11}" height="${size * 0.22}" rx="${size * 0.03}" fill="#fff"/>
       <path d="M ${cx - size * 0.06} ${cy - size * 0.08} L ${cx + size * 0.04} ${cy - size * 0.16} L ${cx + size * 0.04} ${cy + size * 0.16} L ${cx - size * 0.06} ${cy + size * 0.08} Z" fill="#fff"/>
       <path d="M ${cx + size * 0.12} ${cy - size * 0.05} Q ${cx + size * 0.24} ${cy} ${cx + size * 0.12} ${cy + size * 0.05}" fill="none" stroke="#fff" stroke-width="${size * 0.035}" stroke-linecap="round"/>
       <path d="M ${cx + size * 0.16} ${cy - size * 0.1} Q ${cx + size * 0.3} ${cy} ${cx + size * 0.16} ${cy + size * 0.1}" fill="none" stroke="#fff" stroke-width="${size * 0.03}" stroke-linecap="round" opacity="0.9"/>
       <path d="M ${cx + size * 0.2} ${cy - size * 0.15} Q ${cx + size * 0.36} ${cy} ${cx + size * 0.2} ${cy + size * 0.15}" fill="none" stroke="#fff" stroke-width="${size * 0.025}" stroke-linecap="round" opacity="0.75"/>`;
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#8fe0ff"/>
        <stop offset="55%" stop-color="#1f8fe0"/>
        <stop offset="100%" stop-color="#0c6bbd"/>
      </linearGradient>
      <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(255,255,255,0.65)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </linearGradient>
      <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="${size * 0.05}" stdDeviation="${size * 0.05}" flood-color="rgba(0,30,60,0.45)"/>
      </filter>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#body)" filter="url(#glow)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8f8ff" stroke-width="${size * 0.035}"/>
    <ellipse cx="${cx}" cy="${size * 0.34}" rx="${r * 0.72}" ry="${r * 0.34}" fill="url(#shine)"/>
    ${speaker}
  </svg>`;
}

async function saveSvg(name, svg) {
  const out = path.join(assetsDir, name);
  await sharp(Buffer.from(svg)).trim().png().toFile(out);
  const meta = await sharp(out).metadata();
  console.log(`${name}: ${meta.width}x${meta.height}`);
}

await saveSvg(
  "ui-money-pill.png",
  pillSvg(1500, 560, {
    top: "#1a7ec8",
    mid: "#0a508c",
    bottom: "#03284b",
    border: "#b8e6ff",
    accent: true,
  })
);

await saveSvg(
  "ui-coin-pill.png",
  pillSvg(1180, 560, {
    top: "#1a7ec8",
    mid: "#0a508c",
    bottom: "#03284b",
    border: "#b8e6ff",
    accent: true,
  })
);

await saveSvg(
  "ui-plus-green.png",
  circleBtnSvg(420, {
    top: "#9ef07a",
    mid: "#2fb820",
    bottom: "#1d8f12",
    border: "#eaffd8",
  })
);

await saveSvg(
  "ui-plus-orange.png",
  circleBtnSvg(420, {
    top: "#ffd166",
    mid: "#f58a1f",
    bottom: "#d96a08",
    border: "#fff0c8",
  })
);

await saveSvg("ui-level-badge.png", levelBadgeSvg(420));
await saveSvg("ui-wallet-pill.png", walletBtnSvg(420));
await saveSvg("ui-mute-on.png", muteBtnSvg(420, false));
await saveSvg("ui-mute-off.png", muteBtnSvg(420, true));

console.log("done");
