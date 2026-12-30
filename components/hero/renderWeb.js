import { renderScene } from "./renderScene";
import {
  TAU,
  lime,
  white,
  clamp,
  unit,
  glow as halo,
  dot as spot,
  line as stroke,
} from "./particles";
const { sin, cos, exp, abs, min, hypot, atan2 } = Math;
let sceneryReady;
function bakeShare(start, step) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./scenery.worker.js", import.meta.url));
    worker.onmessage = ({ data }) => {
      worker.terminate();
      resolve(data);
    };
    worker.onerror = (e) => {
      e.preventDefault();
      worker.terminate();
      reject(e);
    };
    worker.postMessage({ start, step });
  });
}
async function bakeInWorkers() {
  const step = clamp((navigator.hardwareConcurrency || 2) - 1, 1, 4);
  const shares = await Promise.all(Array.from({ length: step }, (_, i) => bakeShare(i, step)));
  return Array.from({ length: 17 }, (_, i) => shares[i % step][Math.floor(i / step)]);
}
// Browsers without a 2D OffscreenCanvas bake here instead, one texture per task.
async function bakeInSlices() {
  const { painters } = await import("./scenery");
  const done = [];
  for (const paint of painters) {
    done.push(paint());
    await new Promise((next) => setTimeout(next));
  }
  return done;
}
// Baked once per visit. The SVG map stays up until the textures arrive.
function loadScenery() {
  return (sceneryReady ??= bakeInWorkers().catch(bakeInSlices));
}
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
  let scenery = null;
  let match = space.map(() => true);
  let worker,
    background,
    positions,
    pending = false,
    dirty = true,
    revision = 0;
  function invalidate() {
    revision++;
    dirty = true;
  }
  function positionNodes(projected) {
    projected.forEach(([x, y], i) => {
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
  }

  function fallbackToMainThread() {
    worker?.terminate();
    worker = null;
    pending = false;
    invalidate();
    request();
  }
  function startScene(textures) {
    if (disposed) return;
    scenery = textures;
    if (typeof ImageBitmap !== "undefined" && textures[0] instanceof ImageBitmap) {
      try {
        worker = new Worker(new URL("./scene.worker.js", import.meta.url));
        worker.onerror = (event) => {
          event.preventDefault();
          fallbackToMainThread();
        };
        worker.onmessageerror = fallbackToMainThread;
        worker.onmessage = ({ data }) => {
          pending = false;
          if (disposed || data.revision !== revision) {
            data.image.close();
          } else {
            background?.close();
            background = data.image;
            positions = data.projected;
          }
          request();
        };
        // Clone rather than transfer the cached textures: later visits reuse them.
        worker.postMessage({ scene: { space, edges, story, scenery } });
      } catch {
        fallbackToMainThread();
      }
    }
    request();
  }

  function render() {
    // At most one frame in flight. Drop stale work on resize, pause or filter change.
    if (!pending && (dirty || !paused)) {
      dirty = false;
      const state = {
        W,
        H,
        scale,
        dpr,
        time,
        ax,
        ay,
        spin,
        guided,
        hover,
        expanded,
        filter,
        match,
      };
      if (!worker) {
        positionNodes(renderScene(ctx, { space, edges, story, scenery }, state));
        return true;
      }
      pending = true;
      worker.postMessage({ state, revision });
    }
    if (!background) return false;
    // Commit link positions in the very same frame as their new pixels.
    if (positions) {
      positionNodes(positions);
      positions = null;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, sky.width, sky.height);
    ctx.drawImage(background, 0, 0, sky.width, sky.height);
    return true;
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
    emit: 0,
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
    // Emit by time, not by frame, so the wake looks the same at any frame rate.
    p.emit += dt;
    for (const side of p.emit > 0.03 ? [-1, 1] : []) {
      p.emit = 0;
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
    tick = 0,
    beat = 16,
    cost = 0,
    relaxed = false,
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
    const width = field.clientWidth,
      height = field.clientHeight;
    if (W === width && H === height) return;
    W = width;
    H = height;
    invalidate();
    if (!W || !H) return;
    dpr = min(devicePixelRatio, W < 650 ? 1.6 : 1.5);
    scale = min(W / 940, H / 720);
    sky.width = Math.round(W * dpr);
    sky.height = Math.round(H * dpr);
    resetPilot();
    request();
  }
  function request() {
    if (scenery && visible && !frame && !disposed && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (!visible || disposed || document.hidden || !W || !H) return;
    beat += (min(now - tick, 50) - beat) * 0.05;
    tick = now;
    // Full display rate only while the device keeps up. Otherwise settle at every other frame.
    if (time > 2 && (beat > 22 || cost > 8)) relaxed = true;
    if (!paused && now - last < (W < 650 ? 32 : relaxed ? 20 : 12)) {
      request();
      return;
    }
    const dt = min(0.06, (now - last) * 0.001);
    last = now;
    const began = performance.now();
    try {
      if (!paused) {
        time += dt;
        ax += (px - ax) * dt * 13;
        ay += (py - ay) * dt * 13;
      }
      if (!render()) return;
      fly(dt);
      if (!sky.isConnected) field.prepend(sky);
      cost += (performance.now() - began - cost) * 0.05;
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
  loadScenery().then(startScene, fail);
  return {
    update(state) {
      invalidate();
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
      worker?.terminate();
      background?.close();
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
