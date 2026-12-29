import { drawPortrait } from "./portrait";
import {
  TAU,
  lime,
  white,
  clamp,
  rand,
  unit,
  norm,
  surface,
  noise,
  glow as halo,
  dot as spot,
  line as stroke,
} from "./particles";
const { sin, cos, exp, abs, min, hypot, atan2 } = Math;
const scenery = new Map();
function texture(id, w, h, paint) {
  if (!scenery.has(id)) {
    const img = surface(w * 2, h * 2),
      c = img.getContext("2d");
    c.scale(2, 2);
    c.translate(w / 2, h / 2);
    c.globalCompositeOperation = "lighter";
    paint(c);
    scenery.set(id, img);
  }
  return scenery.get(id);
}
// Broken logarithmic arms of dust with gaps, globular clusters and a bright bulge.
function galaxy(k) {
  return texture("g" + k, 396, 396, (c) => {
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
function braid(k, t) {
  return sin(t * Math.PI) * (27 * sin(k * 2.8) + 13 * cos(t * 6 + k * 3.7));
}
function filament(k) {
  return texture("f" + k, 320, 176, (c) => {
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
const specks = Array.from({ length: 2230 }, () => [
  unit() * 542,
  unit() * 390,
  unit() * 341,
  rand() ** 6,
]);

export function mountWeb(field, space, edges, fail, story) {
  const sky = document.createElement("canvas"),
    ctx = sky.getContext("2d");
  if (!ctx) throw new Error("2D rendering unavailable");
  sky.setAttribute("aria-hidden", "true");
  const nodes = field.querySelectorAll(".web-node");
  const glow = (x, y, r, color, a, flat, c = ctx) => halo(x, y, r, color, a, flat, c);
  const dot = (x, y, r, color, a, c = ctx) => spot(x, y, r, color, a, c);
  const line = (points, color, a, width, c = ctx) => stroke(points, color, a, width, c);
  let W = 1,
    H = 1,
    scale = 1,
    dpr = 1,
    time = 0,
    ax = 0,
    ay = 0,
    px = 0,
    py = 0,
    spin = 0,
    guided = false,
    hover = -1,
    paused = false,
    expanded = false,
    filter = "all";
  const center = 0;
  let match = space.map(() => true);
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
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, sky.width, sky.height);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, sky.width / 2, sky.height / 2);
    const a = (W < 575 ? 0.36 : 0.53) * spin + 0.09 * ax + 0.052 * sin(time * 0.18),
      b = ay * 0.09 + 0.039 * sin(time * 0.24);
    const spread = expanded ? clamp((W / H) * 0.76, 1, 1.86) : 1;
    const height = expanded ? clamp((H / W) * 1.15, 1, 1.84) : 1;
    const project = ([x, y, z]) => {
      const depth = z * cos(a) - x * sin(a),
        p = 1130 / (1130 - depth * cos(b) + y * sin(b));
      return [
        (x * cos(a) + z * sin(a)) * p * spread,
        (y * cos(b) + depth * sin(b)) * p * height,
        p,
      ];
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
    for (const [x, y, z, s] of specks) {
      const [u, v, p] = project([x, y, z]);
      ctx.globalAlpha = 0.11 + s * 0.72;
      ctx.fillStyle = z > 0 ? "#fef1dd" : "#c8d7f3";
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
      drawBridge(
        projected[i],
        projected[j],
        k,
        lit,
        !lit && (!match[i] || !match[j] || hover >= 0),
      );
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
      const node = nodes[i],
        sx = x * scale + W / 2,
        sy = y * scale + H / 2;
      stops[i] = [sx, sy];

      node.style.transform =
        "translate3d(" + (sx - 23).toFixed(1) + "px," + (sy - 23).toFixed(1) + "px,0)";
      const slot = i;
      node.toggleAttribute(
        "data-up",
        guided ? y < -75 : ((slot !== 12 || W >= 575) && y < -94) || sy > H - 46,
      );
      node.toggleAttribute("data-left", sx < 57);
      node.toggleAttribute("data-right", sx > W - 57);
    });
    ctx.globalCompositeOperation = "source-over";
    if (guided) drawPortrait(ctx, a, time, Math.max(1, 0.55 / scale));
  }
  // A ship follows a small aiming reticle, so the click point is never
  // hidden by the fuselage. Heading, banking and the wake follow velocity.

  const pilot = {
    active: false,
    x: 0,
    y: 0,
    aimX: 0,
    aimY: 0,
    heading: 0,
    bank: 0,
    speed: 0,
    trail: [],
  };
  // Idle tour: fly to the nearest node not yet visited this lap, so every node gets a pass.
  const stops = [];
  let leg = -1,
    seen = new Set();
  function nextStop() {
    if (leg >= 0) seen.add(leg);
    if (match.every((active, i) => !active || (guided && i === center) || seen.has(i)))
      seen = new Set([leg]);
    let best = -1,
      far = Infinity;
    stops.forEach(([x, y], i) => {
      const d = hypot(x - pilot.x, y - pilot.y);
      if (match[i] && !(guided && i === center) && !seen.has(i) && d < far) [best, far] = [i, d];
    });
    return best < 0 ? Math.max(0, match.indexOf(true)) : best;
  }
  function resetPilot() {
    leg = -1;
    seen = new Set();
    Object.assign(pilot, {
      active: false,
      x: W * 0.62,
      y: H * 0.79,
      heading: -0.45,
      bank: 0,
      speed: 0,
      trail: [],
    });
    field.classList.remove("flying");
  }
  function shuttle(c, drive, bank) {
    const dark = "#10161a";
    const poly = (v, color, border = dark, w = 1) => {
      c.beginPath();
      for (let [x, y] of v) c.lineTo(x, y);
      c.closePath();
      c.fillStyle = color;
      c.fill();
      if (border) {
        c.strokeStyle = border;
        c.lineWidth = w;
        c.stroke();
      }
    };
    const metal = (y, r) => {
      const g = c.createLinearGradient(0, y - r, 0, y + r);
      ["#56636a", "#f8fbfa", "#cdd6d7", "#7c898e", "#30383d"].forEach((v, i) =>
        g.addColorStop(i / 4, v),
      );
      return g;
    };
    const nozzle = (x, y, r) => {
      c.save();
      c.translate(x, y);
      c.scale(r, r);
      const thrust = 13 + drive * 33 + sin(time * 45) * 2;
      const plume = c.createLinearGradient(-thrust, 0, 0, 0);
      plume.addColorStop(0, "#95ff3700");
      plume.addColorStop(0.6, "#a4f35880");
      plume.addColorStop(0.84, lime);
      plume.addColorStop(1, "#ffffff");
      poly(
        [
          [0, 4],
          [-thrust, 0],
          [0, -4],
        ],
        plume,
        null,
      );
      glow(0, 0, 15, lime, 0.65, 0.71, c);
      glow(-4, 0, 14, white, 0.63, 0.16, c);
      c.fillStyle = dark;
      c.fillRect(0, -4, 6, 8);
      c.fillStyle = lime;
      c.fillRect(0, -3, 1.5, 6);
      c.restore();
    };
    const makeFin = (sign) => {
      c.save();
      c.scale(1, sign);
      const panel = sign === 1 ? "#819098" : "#d5dfe1";
      poly(
        [
          [17, 4],
          [4, 13],
          [-9, 29],
          [-25, 32],
          [-22, 23],
          [-27, 6],
        ],
        panel,
      );
      poly(
        [
          [11, 8],
          [-12, 18],
          [-25, 29],
          [-20, 12],
        ],
        "#48545b",
        null,
      );
      poly(
        [
          [-9, 24],
          [-12, 29],
          [-23, 31],
          [-21, 27],
        ],
        lime,
        null,
      );
      poly(
        [
          [-24, 29],
          [-24, 34],
          [-12, 34],
          [-7, 31],
        ],
        metal(32, 2),
      );
      dot(-20, 32, 1.4, lime, 1, c);
      // Twin nacelles with ribbed heat sinks and steerable exhaust.
      nozzle(-38, 13, 1);
      poly(
        [
          [-32, 7],
          [-12, 7],
          [1, 11],
          [1, 15],
          [-10, 19],
          [-32, 19],
        ],
        metal(13, 6),
      );
      poly(
        [
          [-32, 10],
          [-21, 10],
          [-18, 16],
          [-32, 16],
        ],
        "#374049",
        null,
      );
      for (let i = 0; i < 4; i++)
        line(
          [
            [-31 + i * 3, 10],
            [-30 + i * 3, 16],
          ],
          "#abb5bc",
          1,
          1,
          c,
        );
      line(
        [
          [-12, 8],
          [-9, 18],
        ],
        dark,
        1,
        3,
        c,
      );
      line(
        [
          [-14, 8],
          [-11, 18],
        ],
        lime,
        1,
        2,
        c,
      );
      c.restore();
    };
    c.save();
    c.transform(1, 0.025 * bank, 0.17 * bank, 1 - 0.25 * abs(bank), 0, 0);
    makeFin(-1);
    makeFin(1);
    nozzle(-32, 0, 0.75);
    poly(
      [
        [-27, -7],
        [-7, -11],
        [19, -8],
        [31, -5],
        [38, -2],
        [38, 2],
        [31, 5],
        [19, 8],
        [-7, 11],
        [-27, 7],
      ],
      metal(0, 10),
    );
    poly(
      [
        [-19, -6],
        [1, -7],
        [7, -4],
        [7, 4],
        [1, 7],
        [-19, 6],
      ],
      "#89999e",
    );
    poly(
      [
        [-14, -5],
        [-2, -5],
        [-1, 5],
        [-14, 5],
      ],
      "#293439",
    );
    for (let i = 0; i < 4; i++)
      line(
        [
          [-12 + i * 3, -4],
          [-12 + i * 3, 4],
        ],
        "#819599",
        1,
        1,
        c,
      );
    poly(
      [
        [9, -6],
        [18, -6],
        [27, -2],
        [27, 2],
        [18, 6],
        [9, 6],
        [12, 0],
      ],
      "#0d1a20",
    );
    poly(
      [
        [13, -4],
        [18, -4],
        [25, -1],
        [14, -1],
      ],
      "#87b5b7",
      null,
    );
    line(
      [
        [12, 0],
        [26, 0],
      ],
      "#c1d3da",
      1,
      1,
      c,
    );
    line(
      [
        [31, -4],
        [31, 4],
      ],
      dark,
      1,
      2,
      c,
    );
    line(
      [
        [-23, 0],
        [-15, 0],
      ],
      lime,
      1,
      2,
      c,
    );
    c.restore();
  }
  function fly(dt) {
    const c = ctx,
      p = pilot;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.scale(dpr, dpr);
    if (paused) return;
    const z = clamp(W / 860, 0.54, 1.11);
    if (!p.active && (leg < 0 || hypot(stops[leg][0] - p.x, stops[leg][1] - p.y) < 36 * z))
      leg = nextStop();
    const x = p.active ? p.aimX : stops[leg][0],
      y = p.active ? p.aimY : stops[leg][1];
    const dx = x - p.x,
      dy = y - p.y,
      d = hypot(dx, dy),
      follow = p.active ? 52 * z : 0;
    const target = d > follow + 1 ? atan2(dy, dx) : p.heading;
    const turn = atan2(sin(target - p.heading), cos(target - p.heading));
    const step = 1 - exp(-dt * 13);
    p.heading += turn * step;
    p.bank += (clamp(turn * 1.5, -1, 1) - p.bank) * step;
    const speed = clamp((d - follow) / 125, 0.04, 1);
    p.speed += (speed - p.speed) * step;
    // Cap cruise speed on the tour, or the exponential chase jumps node to node in a few frames.
    const distance = min((d - follow) * step, p.active ? Infinity : 170 * z * dt);
    p.x += distance * cos(p.heading);
    p.y += distance * sin(p.heading);
    const tilt = sin(p.heading),
      forward = cos(p.heading);
    for (let s of p.trail) {
      s.life -= dt;
      s.x += s.dx * dt;
      s.y += s.dy * dt;
      if (s.life <= 0) continue;
      const k = s.life / s.duration;
      line(
        [
          [s.x, s.y],
          [s.x - s.dx * 0.035, s.y - s.dy * 0.035],
        ],
        lime,
        0.82 * k * k,
        2 * k * z,
        c,
      );
      dot(s.x, s.y, z * k, "#f3ffd9", k, c);
    }
    p.trail = p.trail.filter((s) => s.life > 0);
    for (const side of [-1, 1]) {
      const duration = 0.48 + 0.24 * p.speed,
        v = (95 + 135 * p.speed) * z;
      p.trail.push({
        x: p.x - z * (38 * forward + 13 * side * tilt),
        y: p.y - z * (38 * tilt - 13 * side * forward),
        dx: -forward * v + unit() * 9,
        dy: -tilt * v + unit() * 9,
        life: duration,
        duration,
      });
    }
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.heading);
    c.scale(z, z);
    shuttle(c, p.speed, p.bank);
    c.restore();
    if (p.active) {
      const r = hover >= 0 ? 11 : 5;
      c.strokeStyle = hover >= 0 ? lime : white;
      c.lineWidth = 1.25;
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(x, y, r, (TAU * i) / 4 + 0.22, (TAU * (i + 1)) / 4 - 0.22);
        c.stroke();
      }
      dot(x, y, 1.15, lime, 1, c);
    }
  }

  let frame = 0,
    last = 0,
    visible = false,
    disposed = false,
    origin = null;
  const events = new AbortController(),
    options = { signal: events.signal };
  function leave() {
    pilot.active = false;
    field.classList.remove("flying");
    px = py = 0;
    origin = null;
  }
  function move(e) {
    if (paused) return;
    const b = field.getBoundingClientRect();
    px = ((e.clientX - b.left) / W) * 2 - 1;
    py = ((e.clientY - b.top) / H) * 2 - 1;
    if (origin && e.buttons)
      spin = clamp(origin.angle + ((e.clientX - origin.x) * 3) / W, -0.69, 0.69);
    if (e.pointerType !== "mouse") return;
    pilot.active = true;
    pilot.aimX = e.clientX - b.left;
    pilot.aimY = e.clientY - b.top;
    field.classList.add("flying");
  }
  function resize() {
    W = field.clientWidth;
    H = field.clientHeight;
    if (!W || !H) return;
    dpr = min(devicePixelRatio, W < 650 ? 1.6 : 1.5);
    scale = min(W / 940, H / 720);
    sky.width = Math.round(W * dpr);
    sky.height = Math.round(H * dpr);
    resetPilot();
    request();
  }
  function request() {
    if (visible && !frame && !disposed && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (!visible || disposed || !W || !H) return;
    if (!paused && now - last < (W < 650 ? 32 : 20)) {
      request();
      return;
    }
    const dt = min(0.06, (now - last) * 0.001);
    last = now;
    try {
      if (!paused) {
        time += dt;
        ax += (px - ax) * dt * 13;
        ay += (py - ay) * dt * 13;
      }
      render();
      fly(dt);
      if (!sky.isConnected) field.prepend(sky);
      if (!paused) request();
    } catch {
      fail();
    }
  }
  const sizes = new ResizeObserver(resize),
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) leave();
      request();
    });
  sizes.observe(field);
  observer.observe(field);
  resize();
  field.addEventListener("pointermove", move, options);
  field.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.target.closest("a")) origin = { x: e.clientX, angle: spin };
    },
    options,
  );
  field.addEventListener(
    "pointerup",
    () => {
      origin = null;
    },
    options,
  );
  field.addEventListener("pointerleave", leave, options);
  field.addEventListener("pointercancel", leave, options);
  window.addEventListener("blur", leave, options);
  document.addEventListener("visibilitychange", request, options);
  sky.addEventListener("contextlost", fail, options);
  return {
    update(state) {
      if (guided !== state.guided || filter !== state.filter) {
        leg = -1;
        seen.clear();
      }
      ({ guided, hover, paused, expanded, filter, match } = state);
      if (paused) leave();
      request();
    },
    destroy() {
      disposed = true;
      leave();
      events.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
      sky.remove();
      for (const n of nodes) {
        n.style.removeProperty("transform");
        for (const attr of ["data-up", "data-left", "data-right"]) n.removeAttribute(attr);
      }
    },
  };
}
