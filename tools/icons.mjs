// Custom minimalist 6-tier rising staircase icon for th-severance-pay (#f5f3ec + #d9a441 on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  // 6 ascending bars representing the 6 statutory severance tiers (30d..400d)
  const heights = [0.16, 0.28, 0.42, 0.56, 0.70, 0.86];
  const barW = n * 0.085;
  const gap = n * 0.032;
  const totalW = heights.length * barW + (heights.length - 1) * gap;
  const startX = (n - totalW) / 2;
  const baseY = n * 0.80;
  const maxH = n * 0.56;
  const capY = baseY - maxH * 0.72; // 600k THB tax-exempt cap line

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      let color = 0x2f5746;

      // Subtle dashed/solid cap line across chart width
      if (Math.abs(v - capY) < n * 0.014 && u >= startX - gap * 0.5 && u <= startX + totalW + gap * 0.5) {
        color = 0xd9a441;
      }

      for (let i = 0; i < heights.length; i++) {
        const bx = startX + i * (barW + gap);
        const bh = maxH * heights[i];
        const by = baseY - bh;
        if (u >= bx && u <= bx + barW && v >= by && v <= baseY) {
          color = i === heights.length - 1 && v < capY ? 0xd9a441 : 0xf5f3ec;
          break;
        }
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
