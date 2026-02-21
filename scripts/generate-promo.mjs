import sharp from 'sharp';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const assetsDir = resolve(root, 'assets');
const publicDir = resolve(root, 'public');

const FONT = 'IBM Plex Sans, Arial, Helvetica, sans-serif';

// ── Shared helpers ──────────────────────────────────────────────────

const roundedMask = (w, h, r) => Buffer.from(
  `<svg width="${w}" height="${h}">
    <rect x="0" y="0" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="white"/>
  </svg>`,
);

const shadowLayer = (w, h, r, blur) => Buffer.from(
  `<svg width="${w + blur * 2}" height="${h + blur * 2}">
    <defs>
      <filter id="s" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="${blur}"/>
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.4 0"/>
      </filter>
    </defs>
    <rect x="${blur}" y="${blur}" width="${w}" height="${h}" rx="${r}" ry="${r}" filter="url(#s)" fill="black"/>
  </svg>`,
);

const borderLayer = (w, h, r) => Buffer.from(
  `<svg width="${w}" height="${h}">
    <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" ry="${r}" fill="none" stroke="white" stroke-opacity="0.12" stroke-width="2"/>
  </svg>`,
);

const bgGradient = (w, h) => Buffer.from(
  `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1a6bb5"/>
        <stop offset="50%" stop-color="#0f5a9e"/>
        <stop offset="100%" stop-color="#0a3d6b"/>
      </linearGradient>
      <radialGradient id="glow" cx="0.5" cy="0.4" r="0.6">
        <stop offset="0%" stop-color="#2a8ad8" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="#0a3d6b" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <rect width="${w}" height="${h}" fill="url(#glow)"/>
    <circle cx="${w * 0.08}" cy="${h * 0.88}" r="${h * 0.38}" fill="white" opacity="0.03"/>
    <circle cx="${w * 0.92}" cy="${h * 0.12}" r="${h * 0.25}" fill="white" opacity="0.03"/>
  </svg>`,
);

// Crop amounts to remove left-side browser chrome from source screenshots
const LEFT_CROP = 140;

const prepareScreenshot = async (path, w, h, r, { leftCrop = LEFT_CROP } = {}) => {
  const meta = await sharp(path).metadata();
  return sharp(path)
    .extract({ left: leftCrop, top: 0, width: meta.width - leftCrop, height: meta.height })
    .resize(w, h, { fit: 'cover', position: 'top' })
    .composite([{ input: roundedMask(w, h, r), blend: 'dest-in' }])
    .png()
    .toBuffer();
};

const prepareIcon = (size) =>
  sharp(resolve(publicDir, 'icon.svg')).resize(size, size).png().toBuffer();

// Helper: composite a screenshot with shadow + border
const screenshotLayers = (ss, shadow, border, top, left, blur) => [
  { input: shadow, top: top - blur, left: left - blur },
  { input: ss, top, left },
  { input: border, top, left },
];

// ── 1. Screenshots 1280x800 ────────────────────────────────────────

const generateScreenshots = async (faturasPath, receitasPath, pickerPath) => {
  const W = 1280;
  const H = 800;
  const ssW = 420;
  const ssH = 736;
  const ssR = 16;
  const blur = 14;

  // Picker is shorter aspect ratio — use same width but proportional height
  const pickerH = 580;

  const makeSingle = async (imgPath, filename, { ssWidth = ssW, ssHeight = ssH, cropLeft = LEFT_CROP } = {}) => {
    const ss = await prepareScreenshot(imgPath, ssWidth, ssHeight, ssR, { leftCrop: cropLeft });
    const shadow = await sharp(shadowLayer(ssWidth, ssHeight, ssR, blur)).png().toBuffer();
    const border = await sharp(borderLayer(ssWidth, ssHeight, ssR)).png().toBuffer();
    const bg = await sharp(bgGradient(W, H)).png().toBuffer();

    const textSvg = Buffer.from(
      `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
        <text x="80" y="340" font-family="${FONT}" font-weight="bold" font-size="54" fill="white" letter-spacing="-1">Lazy eFatura</text>
        <text x="80" y="400" font-family="${FONT}" font-weight="600" font-size="23" fill="white" opacity="0.8">Categoriza as tuas faturas</text>
        <text x="80" y="435" font-family="${FONT}" font-weight="600" font-size="23" fill="white" opacity="0.8">automaticamente no portal e-Fatura</text>
      </svg>`,
    );
    const text = await sharp(textSvg).png().toBuffer();
    const icon = await prepareIcon(72);

    const ssLeft = W - ssWidth - 80;
    const ssTop = Math.round((H - ssHeight) / 2);

    await sharp(bg)
      .composite([
        { input: text, top: 0, left: 0 },
        { input: icon, top: 296, left: 0 },
        { input: shadow, top: ssTop - blur, left: ssLeft - blur },
        { input: ss, top: ssTop, left: ssLeft },
        { input: border, top: ssTop, left: ssLeft },
      ])
      .flatten({ background: { r: 15, g: 61, b: 107 } })
      .jpeg({ quality: 95 })
      .toFile(resolve(assetsDir, filename));

    console.log(`Created ${filename}`);
  };

  await Promise.all([
    makeSingle(faturasPath, 'screenshot-faturas-1280x800.jpg'),
    makeSingle(receitasPath, 'screenshot-receitas-1280x800.jpg', { ssWidth: 540, cropLeft: LEFT_CROP }),
  ]);
};

// ── 2. Small promo tile 440x280 ─────────────────────────────────────

const generateSmallPromo = async (faturasPath, receitasPath, pickerPath) => {
  const W = 440;
  const H = 280;
  const ssW = 140;
  const ssH = 245;
  const ssR = 8;
  const blur = 5;

  const pickerH = 190;

  const [receitas, faturas, picker] = await Promise.all([
    prepareScreenshot(receitasPath, ssW, ssH, ssR),
    prepareScreenshot(faturasPath, ssW, ssH, ssR),
    prepareScreenshot(pickerPath, ssW, pickerH, ssR),
  ]);

  const shadow = await sharp(shadowLayer(ssW, ssH, ssR, blur)).png().toBuffer();
  const shadowPicker = await sharp(shadowLayer(ssW, pickerH, ssR, blur)).png().toBuffer();
  const border = await sharp(borderLayer(ssW, ssH, ssR)).png().toBuffer();
  const borderPicker = await sharp(borderLayer(ssW, pickerH, ssR)).png().toBuffer();
  const bg = await sharp(bgGradient(W, H)).png().toBuffer();
  const icon = await prepareIcon(32);

  const textSvg = Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <text x="52" y="128" font-family="${FONT}" font-weight="bold" font-size="26" fill="white" letter-spacing="-0.5">Lazy eFatura</text>
      <text x="52" y="155" font-family="${FONT}" font-weight="600" font-size="11" fill="white" opacity="0.8">Categoriza as tuas faturas</text>
      <text x="52" y="171" font-family="${FONT}" font-weight="600" font-size="11" fill="white" opacity="0.8">automaticamente no e-Fatura</text>
    </svg>`,
  );
  const text = await sharp(textSvg).png().toBuffer();

  // Layout: receitas behind left, picker behind right, faturas front center
  const recLeft = 210;
  const recTop = 20;
  const pickLeft = 320;
  const pickTop = 50;
  const fatLeft = 255;
  const fatTop = 10;

  await sharp(bg)
    .composite([
      { input: text, top: 0, left: 0 },
      { input: icon, top: 100, left: 12 },
      // Receitas (back)
      ...screenshotLayers(receitas, shadow, border, recTop, recLeft, blur),
      // Picker (back-right)
      ...screenshotLayers(picker, shadowPicker, borderPicker, pickTop, pickLeft, blur),
      // Faturas (front)
      ...screenshotLayers(faturas, shadow, border, fatTop, fatLeft, blur),
    ])
    .flatten({ background: { r: 15, g: 61, b: 107 } })
    .jpeg({ quality: 95 })
    .toFile(resolve(assetsDir, 'promo-small-440x280.jpg'));

  console.log('Created promo-small-440x280.jpg');
};

// ── 3. Large promo tile 1400x560 ────────────────────────────────────

const generateLargePromo = async (faturasPath, receitasPath) => {
  const W = 1400;
  const H = 560;
  const ssW = 310;
  const ssH = 520;
  const ssR = 14;
  const blur = 10;

  const [receitas, faturas] = await Promise.all([
    prepareScreenshot(receitasPath, ssW, ssH, ssR),
    prepareScreenshot(faturasPath, ssW, ssH, ssR),
  ]);

  const shadow = await sharp(shadowLayer(ssW, ssH, ssR, blur)).png().toBuffer();
  const border = await sharp(borderLayer(ssW, ssH, ssR)).png().toBuffer();
  const bg = await sharp(bgGradient(W, H)).png().toBuffer();
  const icon = await prepareIcon(60);

  const textSvg = Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <text x="82" y="245" font-family="${FONT}" font-weight="bold" font-size="48" fill="white" letter-spacing="-1">Lazy eFatura</text>
      <text x="82" y="296" font-family="${FONT}" font-weight="600" font-size="21" fill="white" opacity="0.8">Categoriza as tuas faturas</text>
      <text x="82" y="328" font-family="${FONT}" font-weight="600" font-size="21" fill="white" opacity="0.8">automaticamente no portal e-Fatura</text>
    </svg>`,
  );
  const text = await sharp(textSvg).png().toBuffer();

  // Layout: receitas behind, faturas in front
  const recLeft = 780;
  const recTop = 15;
  const fatLeft = 1020;
  const fatTop = 10;

  await sharp(bg)
    .composite([
      { input: text, top: 0, left: 0 },
      { input: icon, top: 210, left: 12 },
      // Receitas (back)
      ...screenshotLayers(receitas, shadow, border, recTop, recLeft, blur),
      // Faturas (front)
      ...screenshotLayers(faturas, shadow, border, fatTop, fatLeft, blur),
    ])
    .flatten({ background: { r: 15, g: 61, b: 107 } })
    .jpeg({ quality: 95 })
    .toFile(resolve(assetsDir, 'promo-large-1400x560.jpg'));

  console.log('Created promo-large-1400x560.jpg');
};

// ── Run all ─────────────────────────────────────────────────────────

async function main() {
  const faturasPath = resolve(assetsDir, 'faturas-tab.jpg');
  const receitasPath = resolve(assetsDir, 'receitas-tab.jpg');
  const pickerPath = resolve(assetsDir, 'faturas-picker.jpg');

  await Promise.all([
    generateScreenshots(faturasPath, receitasPath, pickerPath),
    generateSmallPromo(faturasPath, receitasPath, pickerPath),
    generateLargePromo(faturasPath, receitasPath),
  ]);

  console.log('\nAll store assets generated in assets/');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
