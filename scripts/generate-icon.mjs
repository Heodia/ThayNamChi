import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceCandidates = [
  'src/assets/images/hero_thay_nam_study_1796806399739.jpg',
  'src/assets/images/thay_nam_avatar.jpg',
  'public/assets/aistudio/Gemini_Generated_Image_4xoflg4xoflg4xof_e6aeb6b4.png',
];

async function exists(file) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

async function loadSource() {
  for (const relativePath of sourceCandidates) {
    const absolutePath = path.join(rootDir, relativePath);
    if (await exists(absolutePath)) return { input: absolutePath, label: relativePath };
  }
  throw new Error('Không tìm thấy ảnh nguồn để tạo icon Thầy Năm Chỉ.');
}

function createIcoFromPng(pngBuffer, size = 256) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(pngBuffer.length, 8);
  entry.writeUInt32LE(header.length + entry.length, 12);
  return Buffer.concat([header, entry, pngBuffer]);
}

async function squarePng(input, size, paddingRatio = 0) {
  const inner = Math.round(size * (1 - paddingRatio * 2));
  const resized = await sharp(input)
    .rotate()
    .resize(inner, inner, { fit: 'cover', position: 'centre' })
    .png({ compressionLevel: 9, adaptiveFiltering: true, palette: true, quality: 88 })
    .toBuffer();
  if (paddingRatio === 0) return resized;
  const offset = Math.round((size - inner) / 2);
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 14, g: 12, b: 10, alpha: 1 },
    },
  })
    .composite([{ input: resized, left: offset, top: offset }])
    .png({ compressionLevel: 9, adaptiveFiltering: true, palette: true, quality: 88 })
    .toBuffer();
}

const { input, label } = await loadSource();
const assetsDir = path.join(rootDir, 'assets');
const buildDir = path.join(rootDir, 'build');
const publicDir = path.join(rootDir, 'public');
const iconsDir = path.join(publicDir, 'icons');
await Promise.all([
  fs.mkdir(assetsDir, { recursive: true }),
  fs.mkdir(buildDir, { recursive: true }),
  fs.mkdir(iconsDir, { recursive: true }),
]);

const icon512 = await squarePng(input, 512);
const icon256 = await squarePng(input, 256);
await fs.writeFile(path.join(assetsDir, 'icon.png'), icon512);
await fs.writeFile(path.join(buildDir, 'icon.png'), icon512);
await fs.writeFile(path.join(buildDir, 'icon.ico'), createIcoFromPng(icon256, 256));
await fs.writeFile(path.join(publicDir, 'apple-touch-icon.png'), await squarePng(input, 180));
await fs.writeFile(path.join(iconsDir, 'icon-192x192.png'), await squarePng(input, 192));
await fs.writeFile(path.join(iconsDir, 'icon-512x512.png'), icon512);
await fs.writeFile(
  path.join(iconsDir, 'icon-maskable-192x192.png'),
  await squarePng(input, 192, 0.12)
);
await fs.writeFile(
  path.join(iconsDir, 'icon-maskable-512x512.png'),
  await squarePng(input, 512, 0.12)
);

console.log(`Đã tạo icon Electron/PWA từ ${label}`);

// Android launcher/splash (nếu project Capacitor đã được tạo).
const androidResDir = path.join(rootDir, 'android/app/src/main/res');
if (await exists(androidResDir)) {
  const densities = [
    ['mdpi', 48, 108],
    ['hdpi', 72, 162],
    ['xhdpi', 96, 216],
    ['xxhdpi', 144, 288],
    ['xxxhdpi', 192, 432],
  ];
  for (const [density, launcherSize, foregroundSize] of densities) {
    const dir = path.join(androidResDir, `mipmap-${density}`);
    await fs.mkdir(dir, { recursive: true });
    const launcher = await squarePng(input, launcherSize);
    await fs.writeFile(path.join(dir, 'ic_launcher.png'), launcher);
    await fs.writeFile(path.join(dir, 'ic_launcher_round.png'), launcher);
    await fs.writeFile(
      path.join(dir, 'ic_launcher_foreground.png'),
      await squarePng(input, foregroundSize, 0.18)
    );
  }

  const splashFiles = [];
  async function collectSplash(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await collectSplash(full);
      else if (entry.name === 'splash.png') splashFiles.push(full);
    }
  }
  await collectSplash(androidResDir);
  for (const splashFile of splashFiles) {
    const metadata = await sharp(splashFile).metadata();
    if (!metadata.width || !metadata.height) continue;
    const scale = Math.min(1, 1080 / Math.max(metadata.width, metadata.height));
    const next = await sharp(input)
      .rotate()
      .resize(Math.round(metadata.width * scale), Math.round(metadata.height * scale), {
        fit: 'cover',
        position: 'centre',
      })
      .png({ compressionLevel: 9, adaptiveFiltering: true, palette: true, quality: 78 })
      .toBuffer();
    await fs.writeFile(splashFile, next);
  }
  console.log('Đã tạo icon và splash Android');
}
