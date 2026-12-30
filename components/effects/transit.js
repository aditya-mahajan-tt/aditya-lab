import { duration } from "../../animations/tokens";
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
} from "../hero/particles";

const cover = duration.medium * 1000;
const blast = duration.slow * 1000;
const textures = new Map();

// Keep the expensive drawing out of the click and frame loops. Each texture
// is painted once. An early click can use whichever layers are ready.
function bake(name, size, paint, height = size) {
  const canvas = surface(size, height);
  const c = canvas.getContext("2d");
  if (!c) return;
  c.translate(size / 2, height / 2);
  c.globalCompositeOperation = "lighter";
  paint(c);
  textures.set(name, canvas);
}

function debris(c, inward) {
  for (let i = 0; i < 2300; i++) {
    const a = rand() * TAU,
      s = rand(),
      b = rand(),
      z = unit();
    const r = 440 * (0.12 + 0.87 * s);
    const point = (d, angle = a) => [d * Math.cos(angle), d * Math.sin(angle)];
    if (b < 0.5) {
      c.fillStyle = white;
      c.globalAlpha = 0.8;
      c.fillRect(...point(r), 1 + s, 1 + s);
    } else if (inward) {
      const tail = 440 * (0.015 + 0.23 * b ** 4);
      line(
        [point(r), point(r + tail * 0.42, a - 0.035), point(r + tail, a - 0.11)],
        s > 0.82 ? lime : white,
        0.62 * b * b,
        0.5 + b * 0.9,
        c,
      );
    } else {
      line(
        [point(r * (0.975 - 0.38 * b ** 5)), point(r)],
        z > 0.78 ? lime : z < 0 ? white : ember,
        b,
        0.45 + 1.42 * s,
        c,
      );
    }
  }
}

// The original noisy shock front, generated in small idle slices.
function* prepare() {
  bake("core", 512, (c) => {
    glow(0, 0, 250, ember, 1, 1, c);
    glow(0, 0, 60, white, 1, 1, c);
    glow(0, 0, 240, white, 1, 0.035, c);
  });
  bake("wave", 1024, (c) => {
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = [white, ember, lime, ember][i];
      c.globalAlpha = 0.85 - i * 0.18;
      c.lineWidth = i ? 0.75 : 1.5;
      c.beginPath();
      c.arc(0, 0, 385 * (0.94 - 0.076 * i), 0, TAU);
      c.stroke();
    }
  });
  yield;
  // Complementary stipples split a single scene into independent star clouds.
  const masks = Array.from({ length: 4 }, () => new ImageData(96, 96));
  for (let i = 3; i < masks[0].data.length; i += 4) {
    masks[Math.floor(rand() * masks.length)].data[i] = 255;
  }
  masks.forEach((mask, i) => bake(i, 96, (c) => c.putImageData(mask, 0, 0)));
  yield;
  bake("infall", 1024, (c) => debris(c, true));
  yield;
  const wave = textures.get("wave")?.getContext("2d");
  if (!wave) return;
  debris(wave, false);
  yield;
  bake(
    "jump",
    1024,
    (c) => {
      glow(0, 0, 760, lime, 1, 0.042, c);
      line(
        [
          [-512, 0],
          [512, 0],
        ],
        white,
        1,
        2,
        c,
      );
      for (let i = 0; i < 2300; i++) {
        const b = rand();
        c.fillStyle = rand() > 0.7 ? lime : white;
        c.globalAlpha = b;
        c.fillRect(unit() * 520, b * b * 140, 1 + rand(), 1 + 19 * b);
      }
    },
    320,
  );
  yield;
  const image = new ImageData(320, 320);
  for (let j = 0; j < 320; j++) {
    if (!(j % 8)) yield;
    for (let i = 0; i < 320; i++) {
      const x = (i - 160) * 1.6,
        y = (j - 160) * 1.6;
      const r = Math.hypot(x, y) / 250;
      if (r > 1) continue;
      const a = Math.atan2(y, x);
      const f = noise(x / 42, y / 42) + 0.48 * noise(x / 16, y / 16) + 0.21 * noise(x / 4, y / 4);
      const nd = r + f * 0.12 + 0.033 * Math.sin(a * 8) + 0.019 * Math.cos(a * 23);
      const edge = 1 / (1 + ((nd - 0.88) * 54) ** 2);
      const v =
        (0.12 + (1.1 * (1 - r)) ** 2.4 + 0.56 * edge + f * f * 0.34) *
        clamp(3 * (1 - nd)) *
        (0.6 + 0.4 * rand());
      const k = 4 * (i + 320 * j);
      image.data[k] = 255 * v * 2.2;
      image.data[k + 1] = 255 * v * 1.64;
      image.data[k + 2] = 255 * v;
      image.data[k + 3] = 255 * clamp(v * 1.8) * clamp((1 - r) * 9);
    }
  }
  const front = surface(320);
  const ctx = front.getContext("2d");
  if (!ctx) return;
  ctx.putImageData(image, 0, 0);
  wave.globalAlpha = 0.92;
  wave.drawImage(front, -335, -335, 670, 670);
}

let warming = false;
export function warmTransit() {
  if (warming || !window.ImageData) return;
  warming = true;
  const work = prepare();
  function schedule() {
    if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 250 });
    else setTimeout(run, 16);
  }
  function run(deadline) {
    const start = performance.now();
    do {
      if (work.next().done) return;
    } while (deadline?.timeRemaining() > 3 && performance.now() - start < 3);
    schedule();
  }
  schedule();
}

// One GPU copy of the actual map and one range per text run, never a
// synchronous pixel readback or a layout measurement for each character.
function capture(w, h) {
  const scale = Math.min(1, 640 / w, 640 / h);
  const image = surface(Math.round(w * scale), Math.round(h * scale));
  const c = image.getContext("2d");
  if (!c) return;
  c.scale(scale, scale);
  for (const sky of document.querySelectorAll(".web-field canvas")) {
    const b = sky.getBoundingClientRect();
    if (b.top < h && b.bottom > 0 && sky.width && sky.height)
      c.drawImage(sky, b.x, b.y, b.width, b.height);
  }
  c.textBaseline = "middle";
  const range = document.createRange();
  for (const el of document.querySelectorAll(
    "main h1, .web-intro p, .web-actions a, .web-node[data-labeled=true] > span",
  )) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      let text = node.data.trim();
      if (!text) continue;
      range.selectNodeContents(node);
      const boxes = Array.from(range.getClientRects());
      if (!boxes.length) continue;
      const s = getComputedStyle(node.parentElement);
      if (s.opacity === "0" || s.visibility === "hidden") continue;
      c.font = s.fontWeight + " " + s.fontSize + " " + s.fontFamily;
      c.fillStyle = s.color;
      if (s.textTransform === "uppercase") text = text.toUpperCase();
      let width = boxes.reduce((sum, b) => sum + b.width, 0);
      for (const b of boxes) {
        const count = Math.round((text.length * b.width) / width);
        if (b.bottom > 0 && b.top < h && b.width)
          c.fillText(text.slice(0, count), b.left, b.top + b.height / 2, b.width);
        text = text.slice(count);
        width -= b.width;
      }
    }
  }
  return image;
}

function collapse(root, w, h, animate) {
  const image = capture(w, h);
  if (!image) return;
  for (let i = 0; i < 4; i++) {
    const mask = textures.get(i);
    if (!mask) break;
    const cloud = surface(image.width, image.height);
    const c = cloud.getContext("2d");
    if (!c) break;
    c.fillStyle = c.createPattern(mask, "repeat");
    c.fillRect(0, 0, cloud.width, cloud.height);
    c.globalCompositeOperation = "source-in";
    c.drawImage(image, 0, 0);
    cloud.className = "web-dust";
    root.append(cloud);
    const frames = Array.from({ length: 13 }, (_, j) => {
      const k = (j / 12) ** 2;
      const shrink = (1 - k) ** (1.15 + i * 0.55);
      const turn = k * (0.6 + ((i * 3) % 4) * 0.7) + k * k * 1.3;
      return { transform: `rotate(${turn}rad) scale(${shrink})`, opacity: 1 - k };
    });
    animate(cloud, frames, cover * 0.75);
  }
}

function bang(root, veil, animate) {
  const w = innerWidth,
    h = innerHeight,
    size = Math.ceil(Math.hypot(w, h));
  animate(veil, [{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }]);
  collapse(root, w, h, animate);
  function play(name, frames, time, delay) {
    const layer = textures.get(name);
    if (!layer) return;
    layer.className = "web-" + name;
    layer.style.scale = String(size / layer.width);
    root.append(layer);
    animate(layer, frames, time, delay);
  }
  play(
    "infall",
    [
      { transform: "rotate(-35deg) scale(1.15)", opacity: 0 },
      { transform: "rotate(-24deg) scale(0.95)", opacity: 0.95, offset: 0.36 },
      { transform: "rotate(22deg) scale(0.4)", opacity: 1, offset: 0.72 },
      { transform: "rotate(80deg) scale(0.01)", opacity: 0 },
    ],
    cover * 0.75,
  );
  play("core", [
    { transform: "scale(0.02)", opacity: 0 },
    { transform: "scale(0.4)", opacity: 1, offset: 0.48 },
    { transform: "scale(0.042)", opacity: 1, offset: 0.75 },
    { transform: "scale(0.02)", opacity: 1, offset: 0.85 },
    { transform: "scale(0.75)", opacity: 0 },
  ]);
  // The route is revealed within the usual 400ms. Only transparent
  // light and debris keep travelling beyond that point.
  const frames = Array.from({ length: 17 }, (_, i) => {
    const p = i / 16;
    const scale = 1.5 * (1 - (1 - p) ** 2.35);
    return { transform: `scale(${scale})`, opacity: clamp(1.4 * (1 - p) ** 1.6) };
  });
  play("wave", frames, blast, cover * 0.85);
}

export function beginTransit(mode) {
  if (!textures.has("wave") || !textures.has("infall") || !textures.has("core")) return;
  const root = document.createElement("div");
  const veil = document.createElement("div");
  root.className = "web-transit";
  root.dataset.mode = mode;
  root.setAttribute("aria-hidden", "true");
  root.append(veil);
  const effects = [];
  function animate(el, frames, duration = cover, delay = 0) {
    effects.push(el.animate(frames, { duration, delay, fill: "both" }));
  }
  if (mode === "jump") {
    const beam = textures.get("jump");
    if (!beam) return;
    veil.append(beam);
    animate(veil, { transform: ["translateY(0)", "translateY(-100%)"] });
    animate(beam, { opacity: [1, 0] });
  } else {
    bang(root, veil, animate);
  }
  document.body.append(root);
  const last = effects.at(-1);
  function stop() {
    if (!root.isConnected) return;
    for (const effect of effects) {
      effect.onfinish = effect.oncancel = null;
      effect.cancel();
    }
    root.remove();
    // Cached textures must not retain the detached scene between visits.
    root.replaceChildren();
    window.dispatchEvent(new Event("lab:transit-end"));
  }
  last.onfinish = last.oncancel = stop;
  return stop;
}
