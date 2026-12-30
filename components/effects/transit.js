import { duration, ease } from "../../animations/tokens";
import { TAU, lime, white, ember, rand, surface, glow, line } from "../hero/particles";

// Paint a bounded texture once per effect. Never read back the hero canvas or
// measure the outgoing page's glyphs in a navigation handler.
const textures = new Map();
function texture(mode) {
  if (textures.has(mode)) return textures.get(mode);
  const jump = mode === "jump";
  const layer = surface(768, jump ? 128 : 768);
  const ctx = layer.getContext("2d");
  if (!ctx) return;
  ctx.translate(384, layer.height / 2);
  ctx.globalCompositeOperation = "lighter";
  if (jump) {
    glow(0, 0, 600, lime, 0.55, 0.1, ctx);
    line(
      [
        [-384, 0],
        [384, 0],
      ],
      white,
      1,
      1,
      ctx,
    );
  } else {
    glow(0, 0, 370, ember, 0.95, 1, ctx);
    glow(0, 0, 95, white, 1, 1, ctx);
    ctx.strokeStyle = ember;
    for (const r of [205, 222, 228]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 720; i++) {
    const a = rand() * TAU;
    const r = 40 + 280 * rand();
    const tail = 1 + rand() ** 4 * 55;
    const x = jump ? rand() * 768 - 384 : Math.cos(a) * r;
    const y = jump ? rand() * 10 : Math.sin(a) * r;
    const end = jump ? [x, y + tail] : [x + Math.cos(a) * tail, y + Math.sin(a) * tail];
    line([[x, y], end], i % 4 ? white : lime, rand(), 0.4 + rand(), ctx);
  }
  textures.set(mode, layer);
  return layer;
}

export function beginTransit(mode) {
  const layer = texture(mode);
  if (!layer) return;
  const jump = mode === "jump";
  layer.className = "web-transit";
  layer.dataset.mode = mode;
  layer.setAttribute("aria-hidden", "true");
  // The destination remains visible and clickable throughout. Only transform
  // and opacity animate, even when the main thread is busy mounting the route.
  const frames = jump
    ? [
        { transform: "translateY(100vh)", opacity: 0 },
        { opacity: 0.85, offset: 0.25 },
        { transform: "translateY(-100%)", opacity: 0 },
      ]
    : [
        { transform: "scale(1.1) rotate(-12deg)", opacity: 0 },
        { transform: "scale(0.12) rotate(0deg)", opacity: 0.95, offset: 0.4 },
        { transform: "scale(1.65) rotate(8deg)", opacity: 0 },
      ];
  const animation = layer.animate(frames, {
    duration: duration.medium * 1000,
    easing: ease.inOut,
  });
  document.body.append(layer);
  function stop() {
    if (!layer.isConnected || animation.onfinish !== stop) return;
    animation.onfinish = animation.oncancel = null;
    animation.cancel();
    layer.remove();
    window.dispatchEvent(new Event("lab:transit-end"));
  }
  animation.onfinish = animation.oncancel = stop;
  return stop;
}
