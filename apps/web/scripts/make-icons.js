// Draws the app icons as PNG, matching public/favicon.svg. Run after changing the logo:
//   node apps/web/scripts/make-icons.js
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const BG = [0x12, 0x12, 0x12];
// [x, y, width, height, colour] on the favicon's 32 x 32 grid
const SHAPES = [
  [6, 9, 12, 3.4, [0xe9, 0xe7, 0xe2]],
  [10.2, 9, 3.6, 15, [0xe9, 0xe7, 0xe2]],
  [21.5, 8, 4, 17, [0xe2, 0xb7, 0x14]],
];
const SAMPLES = 4;

function crc32(bytes) {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

function inRoundedSquare(x, y, radius) {
  const dx = Math.max(radius - x, x - (32 - radius), 0);
  const dy = Math.max(radius - y, y - (32 - radius), 0);
  return dx * dx + dy * dy <= radius * radius;
}

/** `scale` shrinks the logo towards the centre; `radius` rounds the corners. */
function draw(size, { scale = 1, radius = 0 }) {
  const rows = Buffer.alloc((size * 4 + 1) * size);
  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      const sum = [0, 0, 0, 0];
      for (let s = 0; s < SAMPLES * SAMPLES; s += 1) {
        const x = ((px + ((s % SAMPLES) + 0.5) / SAMPLES) / size) * 32;
        const y = ((py + (Math.floor(s / SAMPLES) + 0.5) / SAMPLES) / size) * 32;
        if (!inRoundedSquare(x, y, radius)) continue;
        const [lx, ly] = [(x - 16) / scale + 16, (y - 16) / scale + 16];
        const shape = SHAPES.find(([sx, sy, w, h]) => lx >= sx && lx < sx + w && ly >= sy && ly < sy + h);
        (shape?.[4] ?? BG).forEach((v, i) => { sum[i] += v; });
        sum[3] += 1;
      }
      const at = py * (size * 4 + 1) + 1 + px * 4;
      for (let i = 0; i < 3; i += 1) rows[at + i] = sum[3] ? Math.round(sum[i] / sum[3]) : 0;
      rows[at + 3] = Math.round((sum[3] / SAMPLES ** 2) * 255);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6], 8); // 8 bits per channel, RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const ICONS = {
  'icon-192.png': [192, { radius: 7 }],
  'icon-512.png': [512, { radius: 7 }],
  'icon-maskable-512.png': [512, { scale: 0.8 }], // platforms crop up to 20%
  'apple-touch-icon.png': [180, { scale: 0.9 }],
};
for (const [name, [size, options]] of Object.entries(ICONS)) {
  writeFileSync(new URL(`../public/${name}`, import.meta.url), draw(size, options));
}
