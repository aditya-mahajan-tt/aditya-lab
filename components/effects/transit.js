import {
  TAU,
  lime,
  white,
  ember,
  clamp,
  rand,
  unit,
  surface,
  noise,
  line,
  glow,
  dot,
} from "../hero/particles";
const { min, max, hypot, atan2, pow, cos, sin } = Math;
let shock;
// Collect luminous samples from the actual scene and glyphs. Compressing
// this cloud preserves the old world's colour, layout and silhouette.
function captureDust() {
  const w = innerWidth,
    h = innerHeight,
    ratio = min(1, 840 / w, 1120 / h),
    snap = surface(Math.round(w * ratio), Math.round(h * ratio));
  const c = snap.getContext("2d", { willReadFrequently: true });
  c.scale(ratio, ratio);
  for (const el of document.querySelectorAll(".web-field canvas")) {
    const b = el.getBoundingClientRect();
    if (b.top < h && b.bottom > 0 && el.width && el.height)
      c.drawImage(el, b.x, b.y, b.width, b.height);
  }
  const range = document.createRange();
  for (const el of document.querySelectorAll(
    "main h1, .web-intro p, .web-actions a, .web-node span, .web-tools button",
  )) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode,
        s = getComputedStyle(text.parentElement);
      c.font = s.fontWeight + " " + s.fontSize + " " + s.fontFamily;
      c.fillStyle = s.color;
      c.textBaseline = "middle";
      const size = parseFloat(s.fontSize);
      if (!text.parentElement.getClientRects().length || s.opacity === "0") continue;
      const value = s.textTransform === "uppercase" ? text.data.toUpperCase() : text.data;
      for (let i = 0; i < value.length; i++) {
        if (value[i] === " ") continue;
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const b = range.getBoundingClientRect();
        if (b.bottom < 0 || b.y > h) continue;
        c.fillText(value[i], b.left, b.y + b.height / 2 + size * 0.04);
      }
    }
  }
  const arr = c.getImageData(0, 0, snap.width, snap.height).data,
    pts = [];
  for (let j = 0; j < snap.height; j += 2)
    for (let i = 0; i < snap.width; i += 2) {
      const n = 4 * (i + j * snap.width),
        r = arr[n],
        g = arr[n + 1],
        b = arr[n + 2];
      if (max(r, g, b) < 32 || rand() > 0.76) continue;
      const x = i / ratio - w / 2,
        y = j / ratio - h / 2;
      pts.push([
        hypot(x, y),
        atan2(y, x),
        rand(),
        rand(),
        g > b * 1.45 && g > r ? lime : r > b * 1.22 ? ember : white,
        clamp((g + r) * 0.0024, 0.12, 1),
      ]);
    }
  return pts;
}
const debrisField = Array.from({ length: 2300 }, () => [rand() * TAU, rand(), rand(), unit()]);

// Painted in idle slices, so the first click does not pay for it.
let column = 0,
  shockImage;
function paintShock(more = () => true) {
  shockImage ??= new ImageData(512, 512);
  const p = shockImage.data;
  for (; column < 512 && more(); column++) {
    const i = column;
    for (let j = 0; j < 512; j++) {
      const x = i - 256,
        y = j - 256,
        r = hypot(x, y) / 250,
        k = 4 * (i + 512 * j);
      if (r > 1) continue;
      const a = atan2(y, x),
        f = noise(x / 42, y / 42) + 0.48 * noise(x / 16, y / 16) + 0.21 * noise(x / 4, y / 4);
      const nd = r + f * 0.12 + 0.033 * sin(a * 8) + 0.019 * cos(a * 23);
      const edge = 1 / (1 + ((nd - 0.88) * 54) ** 2),
        light = clamp(1 - r);
      const v =
        (0.12 + pow(1.1 * light, 2.4) + 0.56 * edge + f * f * 0.34) *
        clamp(3 * (1 - nd)) *
        (0.6 + 0.4 * rand());
      p[k] = 255 * clamp(v * 2.2);
      p[k + 1] = 255 * clamp(v * 1.64);
      p[k + 2] = 255 * clamp(v);
      p[k + 3] = 255 * clamp(v * 1.8) * clamp((1 - r) * 9);
    }
  }
}
export function warmTransit() {
  // Safari has no requestIdleCallback. There the first click paints it, as before.
  window.requestIdleCallback?.((deadline) => {
    paintShock(() => deadline.timeRemaining() > 3);
    if (column < 512) warmTransit();
  });
}
function shockMap() {
  paintShock();
  const map = surface(512);
  map.getContext("2d").putImageData(shockImage, 0, 0);
  return map;
}

// The route proceeds immediately. This temporary canvas only paints over it.
// Never hide actual content or wait for an animation to invoke the router.
export function beginTransit(mode) {
  const warp = document.createElement("canvas"),
    fx = warp.getContext("2d");
  if (!fx) return;
  const w = innerWidth,
    h = innerHeight,
    dpr = min(devicePixelRatio, 1.5);
  const f = { extent: hypot(w, h) / 2, dust: mode === "bang" ? captureDust() : [] };
  if (mode === "bang") shock ??= shockMap();
  warp.width = w * dpr;
  warp.height = h * dpr;
  warp.className = "web-transit";
  warp.setAttribute("aria-hidden", "true");
  document.body.append(warp);
  function collapse(p, f) {
    const k = p * p,
      shrink = 1 - k;

    // The image gives way to a rotating cloud. The centre takes longer to
    // surrender its mass, leaving the final few frames almost completely black.

    fx.globalCompositeOperation = "lighter";
    const peak = sin(p * Math.PI);
    for (const [r, a, s, z, col, b] of f.dust) {
      const rad = r * shrink ** (1.15 + s * 1.7),
        u = a + k * (0.6 + z * 2.1) + p ** 4 * 1.3;
      const size = 1 + 2 * b + 1.6 * peak * z;
      fx.fillStyle = col;
      fx.globalAlpha = clamp(p * 4) * b * (1 - 0.94 * k);
      fx.fillRect(cos(u) * rad, sin(u) * rad, size, size);
    }
    for (const [a, s, b, z] of debrisField) {
      let d = f.extent * (0.12 + 0.95 * s) * (1 - p ** (1.15 + b)) ** 1.6,
        u = a + k * (1 + z * 0.57);
      const tail = peak * (0.015 + b ** 4 * 0.23) * f.extent * shrink;
      if (b < 0.43) {
        fx.fillStyle = white;
        fx.globalAlpha = peak * 0.72;
        fx.fillRect(d * cos(u), d * sin(u), 1.5, 1.5);
        continue;
      }
      line(
        [
          [d * cos(u), d * sin(u)],
          [(d + tail * 0.42) * cos(u - 0.035 * k), (d + tail * 0.42) * sin(u - 0.035 * k)],
          [(d + tail) * cos(u - 0.11 * k), (d + tail) * sin(u - 0.11 * k)],
        ],
        s > 0.82 ? lime : white,
        peak * 0.62 * b ** 2,
        0.5 + b * 0.9,
        fx,
      );
    }
    fx.globalAlpha = 1;
    glow(0, 0, 12 + peak * f.extent * 0.37, ember, p * 0.94, 0.98, fx);
    glow(0, 0, 34 + p * 32, white, p, 0.88, fx);
    glow(0, 0, 24 + f.extent * peak * 0.65, white, p, 0.023, fx);
  }
  function ignite(p, f) {
    fx.globalCompositeOperation = "lighter";
    const extent = f.extent;

    const radius = extent * 1.15 * (1 - (1 - p) ** 2.35);
    const reveal = clamp((p - 0.105) / 0.79);
    const mask = (1 - (1 - reveal) ** 2.1) * extent;
    fx.save();
    fx.globalCompositeOperation = "destination-out";
    fx.beginPath();
    fx.arc(0, 0, mask, 0, TAU);
    fx.fill();
    fx.restore();
    const energy = (1 - p) ** 1.6;
    const fireRadius = max(2, radius * 0.84);
    fx.globalAlpha = clamp(energy * 1.7);
    fx.drawImage(shock, -fireRadius, -fireRadius, fireRadius * 2, fireRadius * 2);
    fx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const r = radius * (0.94 - 0.076 * i),
        op = energy * (1 - i * 0.23);
      fx.strokeStyle = i === 0 ? "#fff1cc" : i === 2 ? lime : ember;
      fx.globalAlpha = op * 0.76;
      fx.lineWidth = i === 0 ? 1.5 : 0.75;
      fx.beginPath();
      fx.arc(0, 0, r, 0, TAU);
      fx.stroke();
    }
    for (const [a, s, b, z] of debrisField) {
      const u = a + 0.19 * z * (1 - p);
      const d = radius * (0.22 + s * 0.86 + z * 0.045) * (1 + 0.6 * p * b);
      const x = cos(u),
        y = sin(u),
        tail = d * (0.025 + 0.38 * b ** 5) * energy;
      if (b < 0.53) {
        fx.fillStyle = white;
        fx.globalAlpha = energy;
        fx.fillRect(x * d, y * d, 1 + 1.6 * s, 1 + 1.6 * s);
        continue;
      }
      line(
        [
          [x * (d - tail), y * (d - tail)],
          [x * d, y * d],
        ],
        z > 0.78 ? lime : z < 0 ? white : ember,
        clamp(energy * 1.7) * b,
        0.45 + 1.42 * s,
        fx,
      );
    }
    fx.globalAlpha = 1;
    glow(0, 0, 45 + radius * 0.8, ember, energy, 1, fx);
    glow(0, 0, extent * 0.9, white, energy, 0.04, fx);
    glow(0, 0, extent * 0.44, white, energy ** 3, 0.89, fx);
  }

  let frame,
    stopped = false;
  const start = performance.now();
  function stop() {
    stopped = true;
    cancelAnimationFrame(frame);
    warp.remove();
    window.dispatchEvent(new Event("lab:transit-end"));
  }
  function draw(now) {
    try {
      paint(now);
    } catch {
      stop();
    }
  }
  function paint(now) {
    if (stopped) return;
    // The rAF timestamp describes the start of the frame and can predate
    // the synchronous click handler that captured the outgoing page.
    const t = max(0, now - start);
    fx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fx.clearRect(0, 0, w, h);
    fx.save();
    fx.translate(w / 2, h / 2);
    if (mode === "jump") {
      const p = clamp(t / 570),
        y = (0.5 - p) * h;
      fx.fillStyle = "#070809";
      fx.fillRect(-w / 2, -h / 2, w, h * (1 - p));
      glow(0, y, w * 0.72, lime, 1 - p, 0.042, fx);
      line(
        [
          [-w / 2, y],
          [w / 2, y],
        ],
        white,
        1 - p,
        2,
        fx,
      );
      for (const [, s, b, z] of debrisField) {
        fx.fillStyle = s > 0.7 ? lime : white;
        fx.globalAlpha = (1 - p) * b;
        fx.fillRect(z * w * 0.51, y + b * b * 140, 1 + s, 1 + 19 * b);
      }
    } else {
      fx.fillStyle = "#070809";
      fx.fillRect(-w / 2, -h / 2, w, h);
      if (t < 490) collapse(t / 490, f);
      else if (t < 600) {
        glow(0, 0, 35 - (t - 490) * 0.2, white, 0.9, 1, fx);
        dot(0, 0, 2, white, 1, fx);
      } else ignite(clamp((t - 600) / 720), f);
    }
    fx.restore();
    if (t < (mode === "bang" ? 1320 : 570)) frame = requestAnimationFrame(draw);
    else stop();
  }
  frame = requestAnimationFrame(draw);
  return stop;
}
