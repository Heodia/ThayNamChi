import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imageDir = path.join(rootDir, 'src/assets/images');
const avatarSource = path.join(
  rootDir,
  'public/assets/aistudio/Gemini_Generated_Image_4xoflg4xoflg4xof_e6aeb6b4.png'
);
const avatarTarget = path.join(imageDir, 'thay_nam_avatar.jpg');

async function exists(file) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

async function optimizeJpeg(file, maxWidth = 1200) {
  const before = (await fs.stat(file)).size;
  const temp = `${file}.tmp.jpg`;
  await sharp(file)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toFile(temp);
  const after = (await fs.stat(temp)).size;
  if (after < before) {
    await fs.rename(temp, file);
    console.log(`${path.relative(rootDir, file)}: ${before} -> ${after} bytes`);
  } else {
    await fs.rm(temp, { force: true });
    console.log(`${path.relative(rootDir, file)}: giữ nguyên ${before} bytes`);
  }
}

await fs.mkdir(imageDir, { recursive: true });

if (await exists(avatarSource)) {
  await sharp(avatarSource)
    .rotate()
    .resize({ width: 900, height: 1200, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#0E0C0A' })
    .jpeg({ quality: 86, mozjpeg: true, progressive: true })
    .toFile(avatarTarget);
  console.log(`Đã tạo ${path.relative(rootDir, avatarTarget)} từ ảnh avatar gốc`);
}

for (const entry of await fs.readdir(imageDir)) {
  if (/\.jpe?g$/i.test(entry)) {
    await optimizeJpeg(path.join(imageDir, entry));
  }
}
