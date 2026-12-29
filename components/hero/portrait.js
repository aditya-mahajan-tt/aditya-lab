// A small, original point-cloud sculpture. Horizontal sections describe the
// cranium, jaw, neck and shoulders. The same camera angle that turns the map
// turns the sculpture. No extra canvas, WebGL context or downloaded model.
import { surface } from "./particles";
const { sin, cos, abs, exp, hypot, max, min, ceil, floor } = Math;
const head = [
  [-81, 1, 1, -7],
  [-78, 16, 17, -6],
  [-71, 27, 27, -5],
  [-61, 33, 34, -4],
  [-49, 35, 37, -3],
  [-34, 34, 38, -3],
  [-23, 34, 39, -3],
  [-11, 33, 38, -2],
  [0, 30, 34, 2],
  [11, 27, 27, 9],
  [19, 18, 17, 19],
  [24, 10, 10, 25],
  [25, 2, 3, 30],
];
const torso = [
  [-4, 21, 19, -6],
  [18, 20, 20, -6],
  [31, 22, 21, -6],
  [40, 32, 26, -7],
  [49, 53, 32, -7],
  [56, 72, 37, -9],
  [63, 82, 40, -10],
  [82, 89, 43, -10],
];
const bump = (x, y, w, h) => exp(-((x / w) ** 2 + (y / h) ** 2));
function relief(x, y) {
  const u = abs(x);
  return (
    13 * bump(x, y + 17, 5, 15) +
    10 * bump(x, y + 10, 6, 5) + // bridge and tip
    4 * bump(u - 6, y + 9, 3, 3) -
    5 * bump(u - 5, y + 7, 2, 1.5) +
    5 * bump(u - 14, y + 35, 12, 5) -
    7 * bump(u - 14, y + 27, 10, 5) + // orbital ridge
    3 * bump(u - 14, y + 26, 7, 2) +
    4 * bump(u - 21, y + 16, 10, 7) +
    4 * bump(x, y - 2, 15, 6) +
    2 * bump(x, y - 6, 9, 2) -
    3 * bump(x, y - 3, 10, 1.1) +
    4 * bump(x, y - 16, 11, 6)
  );
}
function sculpt() {
  const pts = [];
  let seed = 278;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (const rows of [torso, head]) {
    const face = rows === head;
    for (let i = 1; i < rows.length; i++) {
      const [y0, w0, d0, z0] = rows[i - 1],
        [y1, w1, d1, z1] = rows[i];
      for (let yy = y0; yy < y1; yy += 1.34) {
        const t = (yy - y0) / (y1 - y0),
          w = w0 + (w1 - w0) * t,
          d = d0 + (d1 - d0) * t;
        for (let angle = -2.6; angle < 2.6; angle += 1.15 / max(1, w)) {
          const a = angle + (random() - 0.5) / w,
            x = w * sin(a),
            y = yy + (random() - 0.5) * 0.75;
          const front = cos(a);
          const r = face && front > 0 ? relief(x, y) : 0;
          const hair = face && y < -56 + 12 * (x / w) ** 2 + 3 * sin(x * 0.1);
          const wave = hair
            ? (2.4 + 2 * sin(0.5 * x + y * 0.25) + random() * 3) * max(0, (-y - 51) / 30)
            : 0;
          const z = z0 + (z1 - z0) * t + d * front + r * max(0, front);
          const dx = face && front > 0 ? relief(x + 1, y) - r : 0;
          const dy = face && front > 0 ? relief(x, y + 1) - r : 0;
          const light =
            (0.55 * front - 0.55 * (sin(a) - dx) + 0.65 * (dy + (d1 - d0) / (y1 - y0))) /
            hypot(1, dx, dy);
          const fade = face ? 1 : min(1, (82 - y) / 23) * (y < 24 ? 0.36 : 0.85);
          const shade = hair ? 0.18 + 0.26 * random() : 0.32 + light * 0.54;
          pts.push([
            x + wave * sin(a),
            y - wave,
            z + wave * front,
            sin(a),
            cos(a),
            fade,
            shade,
            0.6 + random() ** 3 * 1.2,
          ]);
        }
      }
    }
  }
  return pts;
}
let sculpture,
  layer,
  turn = 0;
export function drawPortrait(ctx, angle, time, zoom) {
  sculpture ??= sculpt();
  const yaw = -0.58 + angle * 1.1 + 0.13 * sin(time * 0.45),
    s = sin(yaw),
    c = cos(yaw);
  ctx.save();
  ctx.scale(zoom, zoom);
  const shade = ctx.createRadialGradient(0, -10, 29, 0, 0, 115);
  shade.addColorStop(0, "#070909");
  shade.addColorStop(0.58, "#070909eb");
  shade.addColorStop(1, "#07090900");
  ctx.fillStyle = shade;
  ctx.fillRect(-120, -120, 240, 240);
  // Thousands of grains on a slow sway: repaint them every other frame and reuse the layer between.
  // It sits on whole pixels, so a reused frame is exactly as sharp as a fresh one.
  const { a: k, e, f } = ctx.getTransform(),
    half = ceil(120 * k),
    left = floor(e) - half,
    top = floor(f) - half;
  const stale = layer?.width !== half * 2;
  if (stale) layer = surface(half * 2);
  if (stale || turn++ % 2 === 0) paintGrains(layer.getContext("2d"), k, e - left, f - top, s, c);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  ctx.drawImage(layer, left, top);
  ctx.restore();
}
function paintGrains(ctx, k, x0, y0, s, c) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(k, 0, 0, k, x0, y0);
  ctx.globalCompositeOperation = "lighter";
  let fill;
  for (const [x, y, z, sa, ca, fade, light, size] of sculpture) {
    const normal = ca * c - sa * s; // cos(a + yaw)
    if (normal < 0) continue;
    const p = 440 / (440 - z * c + x * s);
    ctx.globalAlpha = fade * min(1, max(0.08, light) + (1 - normal) ** 6 * 0.86);
    const color = normal < 0.32 ? "#b6ff4a" : light > 0.64 ? "#f7fff0" : "#a1bf81";
    if (color !== fill) ctx.fillStyle = fill = color;
    ctx.fillRect((x * c + z * s) * p, y * p, size * p, size * p);
  }
}
