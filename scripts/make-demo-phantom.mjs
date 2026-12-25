// Draws the demo slices: a made-up test object, not a patient. Run: node scripts/make-demo-phantom.mjs
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const size = 256;
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};
const header = Buffer.alloc(13);
header.writeUInt32BE(size, 0);
header.writeUInt32BE(size, 4);
header[8] = 8; // 8-bit greyscale

[80, 95, 100, 95, 80].forEach((radius, slice) => {
  const rows = Buffer.alloc(size * (size + 1));
  const disc = (cx, cy, r, value) => {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) rows[y * (size + 1) + 1 + x] = value;
      }
    }
  };
  disc(128, 128, radius, 90); // body of the object
  disc(90, 110, 14, 230); // dense rod
  disc(110, 170, 12, 20); // hollow tube
  if (slice >= 1 && slice <= 3) disc(162, 148, 18, 102); // faint disc
  if (slice === 2) disc(132, 84, 4, 255); // small bead
  const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
  writeFileSync(`public/images/demo-phantom-${slice + 1}.png`, png);
});
