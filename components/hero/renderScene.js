import { drawPortrait } from "./portrait";
import { braid } from "./scenery";
import {
  lime,
  white,
  clamp,
  rand,
  unit,
  glow as halo,
  dot as spot,
  line as stroke,
} from "./particles";
const { sin, cos, hypot, atan2 } = Math;
const specks = Array.from({ length: 2230 }, () => [
  unit() * 542,
  unit() * 390,
  unit() * 341,
  rand() ** 6,
]).sort((a, b) => a[2] - b[2]);

// Same renderer in a worker and in the no-worker fallback. The ship and
// accessible links stay on the main thread so input never queues behind it.
export function renderScene(
  ctx,
  { space, edges, story, scenery },
  { W, H, scale, dpr, time, ax, ay, spin, guided, hover, expanded, filter, match },
) {
  const sky = ctx.canvas;
  const center = 0;
  const glow = (x, y, r, color, a, flat, c = ctx) => halo(x, y, r, color, a, flat, c);
  const dot = (x, y, r, color, a, c = ctx) => spot(x, y, r, color, a, c);
  const line = (points, color, a, width, c = ctx) => stroke(points, color, a, width, c);
  const galaxy = (k) => scenery[k],
    filament = (k) => scenery[5 + k];

  function drawBridge(a, b, k, lit, dim) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = hypot(dx, dy);
    ctx.save();
    ctx.translate(a[0], a[1]);
    ctx.rotate(atan2(dy, dx));
    ctx.globalAlpha = dim ? (guided && hover < 0 ? 0.68 : 0.14) : lit ? 1 : 0.95;
    ctx.drawImage(filament(k % 12), 0, -88, len, 176);
    ctx.globalAlpha = 1;
    if (!dim) {
      const trail = (t) => [t * len, braid(k % 12, t)];
      line(
        Array.from({ length: 49 }, (_, n) => trail(n / 48)),
        lit ? lime : white,
        lit ? 0.69 : 0.18,
        (lit ? 0.93 : 0.56) / scale,
      );
      for (let n = 0; n < (lit ? 4 : 1); n++) {
        const t = (n * 0.33 + k * 0.17 + time * 0.083) % 1,
          [x, y] = trail(t);
        glow(x, y, lit ? 24 : 12, lit ? lime : white, lit ? 0.8 : 0.48, 1);
        dot(x, y, lit ? 2 : 1.28, white, 0.95);
      }
    }
    ctx.restore();
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, sky.width, sky.height);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, sky.width / 2, sky.height / 2);
  const a = (W < 575 ? 0.36 : 0.53) * spin + 0.09 * ax + 0.052 * sin(time * 0.18),
    b = ay * 0.09 + 0.039 * sin(time * 0.24);
  const spread = expanded ? clamp((W / H) * 0.76, 1, 1.86) : 1;
  const height = expanded ? clamp((H / W) * 1.15, 1, 1.84) : 1;
  const ca = cos(a),
    sa = sin(a),
    cb = cos(b),
    sb = sin(b);
  const project = ([x, y, z]) => {
    const depth = z * ca - x * sa,
      p = 1130 / (1130 - depth * cb + y * sb);
    return [(x * ca + z * sa) * p * spread, (y * cb + depth * sb) * p * height, p];
  };
  const focus = hover < 0 ? center : hover;
  const projected = space.map((point, i) => project(guided ? (story.space[i] ?? point) : point));

  ctx.globalCompositeOperation = "lighter";

  // Strands of faint intracluster dust sit behind the navigable graph.
  ctx.save();
  ctx.globalAlpha = filter === "all" && hover < 0 ? 0.4 : 0.14;
  for (const [i, j] of [
    [0, 1],
    [0, 2],
    [0, 6],
    [0, 11],
    [4, 7],
    [0, 5],
    [6, 4],
    [1, 14],
    [3, 10],
    [2, 3],
    [10, 11],
    [9, 8],
    [5, 7],
    [7, 13],
    [12, 8],
  ]) {
    if (!projected[i] || !projected[j]) continue;
    const [x, y] = projected[i],
      [u, v] = projected[j];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(atan2(v - y, u - x));
    ctx.drawImage(filament((i + j) % 12), 0, -130, hypot(u - x, v - y), 260);
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = "#c8d7f3";
  let near = false;
  for (const speck of specks) {
    const s = speck[3],
      [u, v, p] = project(speck);
    if (!near && speck[2] > 0) {
      near = true;
      ctx.fillStyle = "#fef1dd";
    }
    ctx.globalAlpha = 0.11 + s * 0.72;
    const r = p * (0.52 + s ** 3 * 1.54);
    ctx.fillRect(u, v, r, r);
  }
  ctx.globalAlpha = 1;
  if (guided) {
    edges.forEach(([i, j], k) => drawBridge(projected[i], projected[j], k, false, true));
  }
  (guided ? story.edges : edges).forEach(([i, j], k) => {
    const lit =
      match[i] &&
      match[j] &&
      (hover >= 0
        ? i === focus || j === focus
        : filter !== "all"
          ? match[i] && match[j]
          : i === center || j === center);
    drawBridge(projected[i], projected[j], k, lit, !lit && (!match[i] || !match[j] || hover >= 0));
  });
  projected.forEach(([x, y, p], i) => {
    const hub = i === center,
      hit = i === hover,
      dim = !match[i] && !hit;
    const s = (hub ? 1.17 : guided && !dim ? 0.66 : i < 3 ? 0.57 : i < 9 ? 0.43 : 0.34) * p;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(hub ? -0.46 : 1.9 * i);
    ctx.scale(s, s * (hub ? 0.59 : 0.58 + 0.28 * sin(i * 8)));
    ctx.rotate(time * 0.065 + i);
    ctx.globalAlpha = dim ? (guided && hover < 0 ? 0.52 : 0.19) : 1;
    ctx.drawImage(galaxy(hub ? 0 : 1 + (i % 4)), -198, -198, 396, 396);
    ctx.restore();
    const r = hub ? 125 : hit ? 85 : guided || i < 3 ? 64 : 44,
      color = hub || hit ? lime : white;
    if (!dim) {
      glow(x, y, r * 1.08, color, 0.77);
      glow(x, y, r * 1.35, white, 0.8, 0.032);
      glow(x, y, r * 0.022, color, 0.55, 22);
      dot(x, y, hub ? 6 : 3.5, white, 1);
    }
  });
  ctx.globalCompositeOperation = "source-over";
  if (guided) drawPortrait(ctx, a, time, Math.max(1, 0.55 / scale));
  return projected;
}
