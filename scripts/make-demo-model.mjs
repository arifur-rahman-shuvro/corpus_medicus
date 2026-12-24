// Writes public/models/demo-house.glb, the non-medical test model for the 3D viewer. Own work.
import { writeFileSync } from 'node:fs';

const quad = (a, b, c, d) => [a, b, c, a, c, d];
const box = ([x0, y0, z0], [x1, y1, z1]) => [
  ...quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]),
  ...quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]),
  ...quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]),
  ...quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]),
  ...quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]),
  ...quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]),
];
/** A gable roof over x from -w to w, with its ridge running front to back. */
const roof = (w, low, high, d) => [
  [-w, low, d], [w, low, d], [0, high, d],
  [w, low, -d], [-w, low, -d], [0, high, -d],
  ...quad([w, low, d], [w, low, -d], [0, high, -d], [0, high, d]),
  ...quad([-w, low, -d], [-w, low, d], [0, high, d], [0, high, -d]),
  ...quad([-w, low, -d], [w, low, -d], [w, low, d], [-w, low, d]),
];
const parts = [
  ['walls', '#e8c48a', box([-1.1, 0, -0.8], [1.1, 1.2, 0.8])],
  ['roof', '#b5452f', roof(1.25, 1.2, 2.05, 0.9)],
  ['chimney', '#8a4b32', box([0.6, 1.3, -0.45], [0.9, 2.1, -0.15])],
  ['door', '#5b3a29', box([-0.1, 0, 0.8], [0.35, 0.75, 0.84])],
  ['window', '#3f8fc0', box([-0.75, 0.5, 0.8], [-0.3, 0.9, 0.83])],
];

// glTF colours are linear, not sRGB.
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2).concat(1);
const json = { asset: { version: '2.0', generator: 'corpus-medica demo' }, scene: 0, scenes: [{ nodes: parts.map((_, i) => i) }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [], buffers: [] };
const chunks = [];
let offset = 0;
const accessor = (values) => {
  const data = Buffer.from(new Float32Array(values.flat()).buffer);
  json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: data.length, target: 34962 });
  chunks.push(data);
  offset += data.length;
  const axis = [0, 1, 2].map((i) => values.map((v) => Math.fround(v[i])));
  json.accessors.push({ bufferView: json.bufferViews.length - 1, componentType: 5126, count: values.length, type: 'VEC3', min: axis.map((a) => Math.min(...a)), max: axis.map((a) => Math.max(...a)) });
  return json.accessors.length - 1;
};
const normals = (p) => p.flatMap((_, i) => {
  if (i % 3) return [];
  const [a, b, c] = p.slice(i, i + 3);
  const u = b.map((v, k) => v - a[k]);
  const v = c.map((w, k) => w - a[k]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const length = Math.hypot(...n);
  const unit = n.map((x) => x / length);
  return [unit, unit, unit];
});
parts.forEach(([name, colour, positions], i) => {
  json.materials.push({ pbrMetallicRoughness: { baseColorFactor: linear(colour), metallicFactor: 0, roughnessFactor: 0.9 } });
  json.meshes.push({ primitives: [{ attributes: { POSITION: accessor(positions), NORMAL: accessor(normals(positions)) }, material: i }] });
  json.nodes.push({ name, mesh: i });
});
json.buffers.push({ byteLength: offset });
const pad = (data, fill) => Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4, fill)]);
const chunk = (type, data) => {
  const head = Buffer.alloc(8);
  head.writeUInt32LE(data.length, 0);
  head.writeUInt32LE(type, 4);
  return Buffer.concat([head, data]);
};
const body = Buffer.concat([chunk(0x4e4f534a, pad(Buffer.from(JSON.stringify(json)), 0x20)), chunk(0x004e4942, pad(Buffer.concat(chunks), 0))]);
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(12 + body.length, 8);
writeFileSync('public/models/demo-house.glb', Buffer.concat([header, body]));
console.log(`demo-house.glb: ${12 + body.length} bytes`);
