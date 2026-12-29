// The galaxy and filament textures. Heavy to paint, so scenery.worker.js runs this off the main thread.
import {
  TAU,
  white,
  clamp,
  rand,
  reseed,
  norm,
  surface,
  noise,
  glow as halo,
  dot as spot,
  line as stroke,
} from "./particles";
const { sin, cos } = Math;
function texture(w, h, paint) {
  const img = surface(w * 2, h * 2),
    // Software canvas: replaying ~400k grains on the GPU froze the compositor for about 400ms.
    c = img.getContext("2d", { willReadFrequently: true });
  c.scale(2, 2);
  c.translate(w / 2, h / 2);
  c.globalCompositeOperation = "lighter";
  paint(c);
  return img;
}
// Broken logarithmic arms of dust with gaps, globular clusters and a bright bulge.
function galaxy(k) {
  return texture(396, 396, (c) => {
    const hue = k === 0 ? "#bcff66" : k % 2 ? "#cadcfd" : "#ffe6c3";
    halo(0, 0, 190, hue, 0.27, 1, c);
    halo(0, 0, 69, hue, 0.65, 1, c);
    for (let j = 0; j < 38500; j++) {
      const u = rand(),
        r = 5 + u * 172,
        b = j % 3;
      const a =
        2.66 * Math.log(1 + r / 14) +
        (b * TAU) / 3 +
        norm() * (j % 4 === 1 ? 0.75 : 0.12) +
        0.13 * sin(8 * u + b);
      const x = r * cos(a),
        y = r * sin(a);
      const density = noise(x / 20, y / 20) + noise(x / 7, y / 7) * 0.54;
      const size = 0.3 + rand() ** 8 * 1.7;
      c.fillStyle = j % 4 ? hue : "#ffffff";
      c.globalAlpha = clamp((1 - u ** 1.5) * density ** 3 * rand() * 0.7);
      c.fillRect(x, y, size, size);
      if (j % 127 === 0) halo(x, y, rand() * 10 + 3, hue, 0.49 * (1 - u), 1, c);
    }
    halo(0, 0, 29, white, 0.88, 1, c);
  });
}
export function braid(k, t) {
  return sin(t * Math.PI) * (27 * sin(k * 2.8) + 13 * cos(t * 6 + k * 3.7));
}
function filament(k) {
  return texture(320, 176, (c) => {
    const hue = ["#c2d6ef", "#fce5c5", "#c6d4e8", "#f5efe4"][k % 4];
    for (let j = 0; j < 45; j++) {
      const phase = rand() * TAU,
        offset = norm() * 12,
        r = rand(),
        pts = [];
      for (let n = 0; n < 89; n++) {
        const t = n / 88,
          x = 320 * t - 160,
          f = sin(Math.PI * t);
        const y =
          braid(k, t) +
          f * (offset + sin(t * 10 + phase) * 9 + 3 * cos(19 * t + phase)) +
          norm() * 0.58;
        pts.push([x, y]);
        for (let m = 0; m < 4; m++) {
          const radius = 0.25 + rand() ** 10 * 1.46;
          c.globalAlpha = (0.063 + rand() ** 4 * 0.63) * (0.39 + noise(t * 9, k + 0.3) * 1.39);
          c.fillStyle = m ? hue : white;
          c.fillRect(x + norm() * 3, y + norm() * (m === 0 ? 19 : 5), radius, radius);
        }
      }
      stroke(pts, hue, 0.026 + r ** 4 * 0.085, 0.55, c);
    }
    for (let j = 0; j < 23; j++) {
      const t = rand(),
        x = t * 320 - 160,
        y = braid(k, t) + norm() * 21;
      halo(x, y, 6 + rand() * 15, hue, 0.32, 1, c);
      spot(x, y, 0.4 + rand() * 0.8, white, 0.66, c);
    }
  });
}
// Each texture has its own seed, so it looks the same whichever worker paints it.
const seeded = (paint, k, offset) => () => {
  reseed(321234 + 7919 * (k + offset));
  return paint(k);
};
/** Five galaxies, then twelve filaments. renderWeb.js indexes the result by this order. */
export const painters = [
  ...Array.from({ length: 5 }, (_, k) => seeded(galaxy, k, 0)),
  ...Array.from({ length: 12 }, (_, k) => seeded(filament, k, 5)),
];
