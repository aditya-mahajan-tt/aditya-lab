// Run with Node 22.18+ after changing the survey geometry. Bake the light field
// for print, no-script and low-power views, without adding runtime dependencies.
import sharp from "sharp";
import { cloud } from "../components/cosmos/cloud.ts";
import { buildBrainMesh } from "../components/thinking/brainMesh.ts";

function plate(width, height) {
  const w = width * 2,
    h = height * 2;
  const lum = new Float32Array(w * h),
    signal = new Float32Array(w * h);
  function plot(x, y, energy, green, size) {
    const radius = Math.max(1.2, size);
    x *= 2;
    y *= 2;
    for (let j = Math.max(0, Math.ceil(y - radius)); j <= Math.min(h - 1, y + radius); j++)
      for (let i = Math.max(0, Math.ceil(x - radius)); i <= Math.min(w - 1, x + radius); i++) {
        const distance = ((j - y) ** 2 + (i - x) ** 2) / (radius * radius);
        const e = energy * Math.max(0, 1 - distance) ** 2;
        lum[j * w + i] += e;
        signal[j * w + i] += e * green;
      }
  }
  async function save(name) {
    const buf = Buffer.alloc(w * h * 3);
    for (let i = 0; i < lum.length; i++) {
      const v = lum[i],
        g = signal[i];
      for (let c = 0; c < 3; c++)
        buf[3 * i + c] = Math.min(
          255,
          [7, 8, 9][c] + 216 * (v * [0.95, 0.98, 1][c] + g * [-0.39, 0.21, -0.88][c]),
        );
    }
    const raw = { width: w, height: h, channels: 3 };
    const halo = await sharp(buf, { raw }).blur(13).linear(0.44, -4).raw().toBuffer();
    for (let i = 0; i < buf.length; i++) buf[i] = Math.min(255, buf[i] + halo[i]);
    await sharp(buf, { raw })
      .webp({ quality: 90 })
      .toFile("public/atlas/" + name + ".webp");
  }
  return { plot, save };
}
for (const name of [
  "workstation",
  "neural-core",
  "automation-engine",
  "strategy-wall",
  "experiment-table",
  "communication-terminal",
  "identity",
  "work",
  "archive",
  "log",
]) {
  const { positions: p, light: l } = cloud(name);
  const paper = plate(600, 440);
  for (let i = 0; i < p.length; i += 3)
    paper.plot(300 + p[i], 220 - p[i + 1], l[i], l[i + 1], l[i + 2]);
  await paper.save(name);
}

// Seed the filaments on the exact mesh used by the interactive hubs.
const brain = buildBrainMesh(8);
const paper = plate(580, 424);
let seed = 4321;
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const jitter = () => 2 * (rand() + rand() + rand() - 1.5);
function filament(a, b, power) {
  const length = Math.hypot(a.x - b.x, a.y - b.y);
  for (let i = 0; i < length * 6; i++) {
    const t = rand(),
      r = rand() ** 3 * 6;
    paper.plot(
      a.x * (1 - t) + b.x * t - 60 + jitter() * r,
      a.y * (1 - t) + b.y * t - 24 + jitter() * r,
      power * (rand() ** 2 + 0.1),
      0.15,
      rand() * 1.8 + 0.4,
    );
  }
}
for (const e of brain.edges) filament(brain.nodes[e.a], brain.nodes[e.b], 0.33);
brain.outlinePolygon.forEach(([x, y], i) => {
  const [u, v] = brain.outlinePolygon[(i + 1) % brain.outlinePolygon.length];
  filament({ x, y }, { x: u, y: v }, 0.76);
});
for (const { x, y } of brain.nodes) {
  const r = rand();
  for (let j = 0; j < 180; j++)
    paper.plot(
      x - 60 + jitter() * 8,
      y - 24 + jitter() * 7,
      rand() ** 3 * 0.72,
      r > 0.86 ? 1 : 0,
      1.6,
    );
  paper.plot(x - 60, y - 24, 0.12, r > 0.86 ? 1 : 0, 32);
  paper.plot(x - 60, y - 24, 0.7, r > 0.86 ? 1 : 0, 6);
}
await paper.save("brain");
