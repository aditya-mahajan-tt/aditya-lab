// Survey coordinates are in a 600 × 440 orthographic frame, y up, z towards the visitor.
// The live instrument and its offline print share every point, including the star field.
import type { StationId } from "../../data/stations";

export type Subject = StationId | "identity" | "work" | "archive" | "log";
type Point = [number, number, number];
const { cos, sin, sqrt, PI } = Math;
const turn = 2 * PI;
export function cloud(subject: Subject) {
  let seed = 31343;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const normal = () => 2 * (random() + random() + random() - 1.5);
  const positions: number[] = [],
    light: number[] = [];
  function point([x, y, z]: Point, intensity = 0.55, green = 0, size = 1.45) {
    positions.push(x, y, z);
    light.push(intensity, green, size);
  }
  function flare(p: Point, size = 1, green = 0) {
    for (const [diameter, energy] of [
      [105, 0.05],
      [43, 0.15],
      [14, 0.5],
      [6, 1.4],
      [3, 2],
    ] as const)
      point(p, energy, green, diameter * size);
    for (let j = 0; j < 180; j++) {
      const d = normal() * 12 * size;
      point([p[0] + (j % 4 ? d : 0), p[1] + (j % 4 ? 0 : d * 0.62), p[2]], 0.09, green, 1);
    }
  }
  function trace(
    count: number,
    sample: (t: number) => Point,
    energy = 0.52,
    green = 0,
    blur = 0.25,
  ) {
    for (let j = 0; j < count; j++) {
      const [x, y, z] = sample((j + random()) / count);
      point(
        [x + blur * normal(), y + blur * normal(), z + blur * normal()],
        energy * (0.25 + random()),
        green,
        0.65 + random() * 1.45,
      );
    }
  }
  function line(a: Point, b: Point, power = 0.45, green = 0) {
    const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as Point;
    trace(2 * Math.hypot(x, y, z), (t) => [a[0] + t * x, a[1] + t * y, a[2] + t * z], power, green);
  }
  function orbit(radius: number, tilt: number, angle: number, height = 0) {
    return (t: number): Point => {
      const x = radius * cos(turn * t),
        z = radius * sin(turn * t),
        y = -z * tilt + height;
      return [
        x * cos(angle) - y * sin(angle),
        x * sin(angle) + y * cos(angle),
        z * sqrt(1 - tilt * tilt),
      ];
    };
  }
  function sphere(cx: number, cy: number, cz: number, r: number, green = 0) {
    const count = Math.round(3 * r * r);
    for (let j = 0; j < count; j++) {
      const y = random() * 2 - 1,
        a = random() * turn,
        x = cos(a) * sqrt(1 - y * y),
        z = sin(a) * sqrt(1 - y * y);
      const light = Math.max(0, -x * 0.66 + y * 0.65 + z * 0.3);
      const texture = sin(21 * y + 3 * sin(x * 5 + 2 * z) + 2 * sin(y * 14 + z * 7));
      const level =
        0.028 + light ** 2 * (0.42 + 0.14 * texture) + 0.13 * Math.exp(-Math.abs(z) * 8);
      point([cx + r * x, cy + r * y, cz + r * z], level * (random() + 0.5), green, 1.55);
    }
    trace(6 * r, (t) => [cx + r * cos(turn * t), cy + r * sin(turn * t), cz], 0.42, green);
  }
  // Stray grains live at different depths from the instrument.
  for (let j = 0; j < 2600; j++) {
    const x = normal() * 125,
      y = normal() * 96;
    const p: Point = [x, y, normal() * 140];
    if (j % 130 === 0) flare(p, 0.22 + random() * 0.32);
    else point(p, random() ** 3, 0.15, random() * 2 + 0.5);
  }
  function base(height: number, r: number) {
    for (const [s, h] of [
      [1, 0],
      [0.98, -4],
      [0.84, 0],
      [0.78, 4],
      [0.58, 1],
      [0.36, 0],
    ] as const) {
      trace(1300, orbit(s * r, 0.23, 0, height + h), 0.24, s === 0.78 ? 1 : 0);
    }
    for (let j = 0; j < 80; j++)
      line(orbit(r * 0.93, 0.23, 0, height)(j / 80), orbit(r, 0.23, 0, height)(j / 80), 0.3);
  }
  switch (subject) {
    case "workstation": {
      // A three-panel flight console with a suspended orrery and a split key bed.
      base(-126, 217);
      const panels = [-1, 0, 1];
      for (const side of panels) {
        const width = side ? 92 : 220,
          height = side ? 119 : 162;
        const screen = (x: number, y: number): Point => {
          const depth = side ? side * x * 0.69 + 45 : 0;
          return [side * 158 + x * (side ? 0.76 : 1), y + 57 - depth * 0.25, depth - y * 0.09 - 36];
        };
        function frame(w: number, h: number) {
          for (const n of [-1, 1]) {
            line(screen(-w, n * h), screen(w, n * h));
            line(screen(n * w, -h), screen(n * w, h));
          }
        }
        frame(width / 2, height / 2);
        frame(width / 2 + 4, height / 2 + 4);
        for (let j = 0; j < 4200; j++)
          point(screen((random() - 0.5) * width, (random() - 0.5) * height), 0.12, 0.18);
        for (let i = 0; i < 22; i++) {
          const y = height * 0.41 - i * height * 0.037;
          const x = -width * 0.43;
          if (!side && i > 1 && i < 19) continue;
          line(screen(x, y), screen(x + width * (0.1 + random() * 0.5), y), 0.36, i % 6 ? 0 : 1);
        }
        if (side) {
          for (let i = 0; i < 18; i++)
            line(screen(-38 + i * 4, -49), screen(-38 + i * 4, -49 + random() * 22), 0.74, 1);
        } else {
          sphere(0, 57, 16, 40, 0.85);
          for (const r of [57, 64, 80])
            trace(820, orbit(r, 0.32, 0.41, 54), 0.38, r === 64 ? 1 : 0);
          flare([-24, 87, 25], 1.2, 1);
          flare([46, 49, 72], 0.8);
        }
        flare(screen(width / 2, height / 2), 0.65);
        for (const s of [-1, 1])
          line(screen(s * 11, -height / 2), [side * 148 + s * 11, -78, 0], 0.45);
      }
      const deck = (x: number, z: number): Point => [x, -64 - z * 0.38, z];
      for (const z of [-38, -31, 118, 124]) line(deck(-152, z), deck(152, z));
      for (const s of [-1, 1]) line(deck(s * 152, -38), deck(s * 152, 124));
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 16; i++) {
          const x = i * 13 - 104 + (i > 7 ? 4 : 0),
            z = 12 + j * 17;
          for (const h of [0, 4, 9]) line(deck(x, z + h), deck(x + 9, z + h), 0.4, j === 4 ? 1 : 0);
        }
      for (let i = 0; i < 1500; i++) point(deck(normal() * 65, normal() * 30 + 60), 0.22, 0.6);
      break;
    }
    case "communication-terminal": {
      base(-131, 133);
      const dish = (r: number, a: number, h = (r * r) / 364): Point => {
        const x = r * cos(a * turn),
          z = r * sin(a * turn);
        return [x * 0.8 + h * 0.6 - 27, h * 0.75 - x * 0.56 - z * 0.33 - 12, z * 0.94 + h * 0.33];
      };
      for (let j = 0; j < 26; j++)
        trace(790, (t) => dish(144 * sqrt((j + 1) / 26), t), j === 25 ? 0.8 : 0.29);
      for (let j = 0; j < 48; j++) trace(400, (t) => dish(t * 144, j / 48), 0.36);
      const feed = dish(0, 0, 148);
      for (let j = 0; j < 4; j++) line(dish(135, j / 4 + 0.1), feed, 0.55);
      for (let j = 0; j < 32; j++)
        line(
          dish(23, j / 32),
          [-25 + 51 * cos((turn * j) / 32), -127 - 14 * sin((turn * j) / 32), 0],
          0.32,
        );
      for (let j = 0; j < 4; j++)
        trace(540, (t) => dish(22 + 13 * j, t, 174 + 24 * j), 0.55 - j * 0.12, 1);
      flare(feed, 2.3, 1);
      line(feed, dish(0, 0, 290), 0.46, 1);
      break;
    }
    case "automation-engine": {
      for (let k = -2; k <= 2; k++) {
        const h = k * 66;
        for (const r of [110, 106, 93, 71, 67, 38])
          trace(1300, orbit(r, 0.32, -0.23, h), 0.37, k === 0 ? 1 : 0);
        for (let j = 0; j < 48; j++)
          line(orbit(93, 0.32, -0.23, h)(j / 48), orbit(105, 0.32, -0.23, h)(j / 48), 0.58);
        flare(orbit(110, 0.32, -0.23, h)(0.22 + k * 0.09), 0.8, 1);
      }
      for (let j = 0; j < 110; j++)
        trace(
          220,
          (t) => [(t - 0.5) * 356 * 0.23 + normal() * 9, (t - 0.5) * 356, normal() * 8],
          0.39,
          1,
          1,
        );
      flare([0, 0, 0], 2, 1);
      break;
    }
    case "experiment-table": {
      for (let j = 0; j < 3; j++) {
        const ellipse = orbit(193, 0.31, (j * PI) / 3 + 0.21);
        trace(2200, ellipse, 0.51);
        trace(3900, ellipse, 0.29, 0.2, 4);
        const p = ellipse(0.44 + j * 0.36);
        sphere(...p, 10, 1);
        flare(p, 1.25, 1);
      }
      sphere(0, 0, 0, 39, 0.65);
      flare([-18, 24, 24], 1.5, 1);
      break;
    }
    case "neural-core": {
      const knots: Point[] = [];
      for (let j = 0; j < 100; j++) {
        const a = turn * random(),
          v = random() * 2 - 1,
          r = (92 + random() * 74) * sqrt(1 - v * v);
        knots.push([r * cos(a), v * 154, r * sin(a)]);
      }
      knots.forEach((k, j) => {
        flare(k, j % 8 ? 0.33 : 0.95, j % 8 ? 0 : 1);
        for (const b of knots.slice(j + 1))
          if (Math.hypot(k[0] - b[0], k[1] - b[1], k[2] - b[2]) < 89) line(k, b, 0.24);
        trace(180, (t) => [k[0] * t, k[1] * t, k[2] * t], 0.29, 1, 1.6);
      });
      sphere(0, 0, 0, 42, 1);
      flare([0, 0, 0], 2, 1);
      break;
    }
    case "strategy-wall": {
      for (let j = 0; j < 6; j++) {
        const track = orbit(60 + 34 * j, 0.58, 0.4);
        trace(1400, track, 0.38);
        const p = track(j * 0.39 + 0.13);
        sphere(...p, 7 + j * 2);
        flare(p, 0.8, 1);
      }
      sphere(0, 0, 0, 34, 1);
      flare([0, 0, 0], 2, 1);
      break;
    }
    case "identity":
    case "work": {
      const pair = subject === "work";
      const r = pair ? 88 : 111;
      sphere(pair ? -73 : 0, pair ? 21 : 0, 0, r, 0.12);
      if (pair) sphere(101, -38, 100, 54, 0.58);
      for (let j = 0; j < 110; j++) {
        const radius = 148 + random() * 106;
        if (radius > 191 && radius < 205) continue;
        const ring = orbit(radius, pair ? 0.42 : 0.26, pair ? -0.26 : 0.41);
        trace(
          600,
          (t) => {
            const p = ring(t);
            if (!pair && p[2] < 0 && Math.hypot(p[0], p[1]) < r) return [0, 400, 0];
            return p;
          },
          j % 6 ? 0.19 : 0.47,
          radius < 161 ? 1 : 0.06,
          j % 3 ? 0.6 : 3,
        );
      }
      if (!pair) {
        sphere(-151, 70, 140, 20);
        sphere(162, -76, 25, 11);
        flare([-77, 80, 0], 1.6, 1);
      } else flare([62, 0, 120], 1.2, 1);
      break;
    }
    case "archive":
    case "log": {
      const spiral = subject === "archive";
      for (let i = 0; i < 80000; i++) {
        const f = random() ** 1.6,
          a = f * 5 + ((i % 3) * turn) / 3 + normal() * 0.19;
        const x = spiral ? f * 236 * cos(a) : 129 - f * 356,
          y = spiral ? f * 127 * sin(a) : f * f * normal() * 32;
        const p: Point = [
          x * 0.91 - y * 0.41 + normal() * 8,
          x * 0.41 + y * 0.91 + normal() * 7,
          normal() * 19,
        ];
        if (i % 1900 === 0) flare(p, 0.55, random());
        else point(p, 0.08 + random() ** 4 * 0.75, f < 0.15 ? 1 : 0, 0.5 + random() * 1.7);
      }
      flare(spiral ? [0, 0, 0] : [119, 54, 0], 2, 1);
    }
  }
  return { positions: new Float32Array(positions), light: new Float32Array(light) };
}
