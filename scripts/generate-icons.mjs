import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const publicDir = resolve(root, 'public');
const svgPath = resolve(publicDir, 'icon.svg');

const sizes = [16, 48, 128];

for (const size of sizes) {
  const output = resolve(publicDir, `icon${size}.png`);
  execSync(
    `npx --yes sharp-cli -i "${svgPath}" -o "${output}" resize ${size} ${size}`,
    { stdio: 'inherit' },
  );
  console.log(`Generated icon${size}.png`);
}
