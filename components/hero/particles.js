const TAU = 2 * Math.PI,
  { min, max, floor } = Math;
const lime = "#b6ff4a",
  white = "#e9eceb",
  clamp = (v, a = 0, b = 1) => max(a, min(v, b));
let seed = 321234;
export const reseed = (n) => {
  seed = n;
};
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  unit = () => rand() * 2 - 1,
  norm = () => unit() + unit() + unit();
// Workers have no document. scenery.worker.js paints with the same helpers.
const surface = (w, h = w) =>
  typeof document === "undefined"
    ? new OffscreenCanvas(w, h)
    : Object.assign(document.createElement("canvas"), { width: w, height: h });
const sprites = new Map();
// Building a gradient per glow per frame was a large share of the draw. Paint each colour once.
function glowSprite(color) {
  let img = sprites.get(color);
  if (!img) {
    img = surface(512);
    const c = img.getContext("2d"),
      g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    for (const [p, v] of [
      [0, 255],
      [0.08, 180],
      [0.22, 85],
      [0.48, 29],
      [0.76, 8],
      [1, 0],
    ])
      g.addColorStop(p, color + v.toString(16).padStart(2, "0"));
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    sprites.set(color, img);
  }
  return img;
}
export function glow(x, y, r, color, a = 1, flat = 1, c) {
  c.save();
  c.translate(x, y);
  c.scale(1, flat);
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = a;
  c.drawImage(glowSprite(color), -r, -r, r * 2, r * 2);
  c.restore();
}
export function dot(x, y, r, color = white, a = 1, c) {
  c.globalAlpha = a;
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
  c.globalAlpha = 1;
}
export function line(points, color = white, alpha = 0.3, width = 1, c) {
  c.strokeStyle = color;
  c.globalAlpha = alpha;
  c.lineWidth = width;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
  c.globalAlpha = 1;
}
const table = Float32Array.from({ length: 65536 }, rand);
function noise(x, y) {
  const X = floor(x),
    Y = floor(y),
    i = (Y * 256 + X) & 65535;
  x -= X;
  y -= Y;
  x *= x * (3 - 2 * x);
  y *= y * (3 - 2 * y);
  return (
    (table[i] * (1 - x) + table[(i + 1) & 65535] * x) * (1 - y) +
    (table[(i + 256) & 65535] * (1 - x) + table[(i + 257) & 65535] * x) * y
  );
}
const ember = "#ffd7a1";
export { TAU, lime, white, ember, clamp, rand, unit, norm, surface, noise };
