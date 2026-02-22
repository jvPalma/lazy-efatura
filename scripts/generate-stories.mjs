import sharp from 'sharp';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const storiesDir = resolve(root, 'stories');
const assetsDir = resolve(root, 'assets');

const WIDTH = 1080;
const HEIGHT = 1920;

const SCREENSHOT_CONFIG = {
  'story1-hero': {
    src: resolve(assetsDir, 'faturas-tab.jpg'),
    // Crop the left sidebar area (browser chrome + navigation)
    extract: { left: 130, top: 65, width: 900, height: 1780 },
    // Resize to fill the right side — extends 20px past canvas edge to hide right rounded corners
    resizeWidth: 640,
    // Flush right: left + width > 1080, so right corners are clipped off-canvas
    top: 260,
    left: 460,
    borderRadius: 18,
  },
};

async function roundCorners(buffer, width, height, radius) {
  const mask = Buffer.from(
    `<svg width="${width}" height="${height}">
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" ry="${radius}" fill="white"/>
    </svg>`,
  );
  return sharp(buffer)
    .ensureAlpha()
    .composite([{ input: await sharp(mask).resize(width, height).toBuffer(), blend: 'dest-in' }])
    .png()
    .toBuffer();
}

async function generateStory(svgFile) {
  const name = basename(svgFile, '.svg');
  const svgPath = resolve(storiesDir, svgFile);
  const outputPath = resolve(storiesDir, `${name}.png`);
  const svgBuffer = readFileSync(svgPath);

  // Render SVG to PNG at target dimensions
  let image = sharp(svgBuffer).resize(WIDTH, HEIGHT).png();

  const screenshotConf = SCREENSHOT_CONFIG[name];
  if (screenshotConf) {
    const bgBuffer = await image.toBuffer();

    // Process screenshot: crop, resize, round corners
    const cropped = await sharp(screenshotConf.src)
      .extract(screenshotConf.extract)
      .resize(screenshotConf.resizeWidth)
      .png()
      .toBuffer();

    const meta = await sharp(cropped).metadata();
    const rounded = await roundCorners(
      cropped,
      meta.width,
      meta.height,
      screenshotConf.borderRadius,
    );

    // Composite screenshot onto the rendered SVG
    image = sharp(bgBuffer).composite([
      { input: rounded, top: screenshotConf.top, left: screenshotConf.left },
    ]);
  }

  await image.png().toFile(outputPath);
  console.log(`Generated ${name}.png (${WIDTH}x${HEIGHT})`);
}

const svgs = readdirSync(storiesDir).filter((f) => f.endsWith('.svg'));
for (const svg of svgs) {
  await generateStory(svg);
}
