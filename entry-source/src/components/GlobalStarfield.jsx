import { useEffect, useRef } from "react";

// Stylized outlines, in local coordinates so they keep their shape on resize.
const dipper = {
  points: [[0, 7], [24, 0], [45, 8], [67, 25], [64, 56], [105, 61], [119, 27]],
  edges: [0, 1, 2, 3, 4, 5, 6, 3],
  bright: [1, 6],
};
const orion = {
  points: [[7, 12], [40, 0], [62, 19], [45, 57], [36, 54], [27, 51], [9, 100], [56, 109]],
  edges: [5, 0, 1, 2, 3, 4, 5, 6, 7, 3],
  bright: [0, 7],
};

function constellation(ctx, shape, x, y, scale, time, opacity) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.min(1, opacity * 2);
  ctx.lineWidth = 0.85 / scale;
  ctx.strokeStyle = "rgba(184, 199, 255, .38)";
  ctx.setLineDash([400 * opacity, 400]);
  ctx.beginPath();
  for (const i of shape.edges) ctx.lineTo(...shape.points[i]);
  ctx.stroke();
  ctx.setLineDash([]);

  shape.points.forEach(([px, py], index) => {
    const bright = shape.bright.includes(index);
    ctx.globalAlpha = opacity * (0.83 + 0.17 * Math.sin(time * 1.6 + index));
    ctx.fillStyle = "#fcfaff";
    ctx.shadowBlur = bright ? 12 : 6;
    ctx.shadowColor = "#aaa3ff";
    ctx.beginPath();
    ctx.arc(px, py, (bright ? 2.3 : 1.5) / Math.sqrt(scale), 0, Math.PI * 2);
    ctx.fill();
    if (bright) {
      ctx.beginPath();
      ctx.moveTo(px - 7, py);
      ctx.lineTo(px + 7, py);
      ctx.moveTo(px, py - 7);
      ctx.lineTo(px, py + 7);
      ctx.strokeStyle = "#e7e3ff99";
      ctx.stroke();
    }
  });
  ctx.restore();
}

function meteor(ctx, x, y, length, progress) {
  if (progress >= 1) return;
  const head = x - length * progress * 2.5;
  const top = y + length * progress;
  const trail = ctx.createLinearGradient(head, top, head + length, top - length * 0.4);
  trail.addColorStop(0, "#f5f5ff");
  trail.addColorStop(0.18, "#b3bdff85");
  trail.addColorStop(1, "#aba5ff00");
  ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.9;
  ctx.strokeStyle = trail;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(head, top);
  ctx.lineTo(head + length, top - length * 0.4);
  ctx.stroke();
}

export default function Starfield() {
  const canvas = useRef(null);

  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stars = [];
    let width, height, frame;
    let t = 0;
    const pointer = { x: -500, y: -500 };
    const leave = () => { pointer.x = pointer.y = -500; requestDraw(); };
    const move = (event) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      requestDraw();
    };

    function draw() {
      const stacked = width <= 640 || width / height <= 0.8;
      ctx.clearRect(0, 0, width, height);
      // Illuminate the nearby stars as the pointer sweeps across the sky.
      if (pointer.x > 0 && pointer.y < height * 0.68) {
        const { x, y } = pointer;
        const halo = ctx.createRadialGradient(x, y, 0, x, y, 175);
        halo.addColorStop(0, "#a9a1ff1f");
        halo.addColorStop(1, "#a9a1ff00");
        ctx.globalAlpha = 1;
        ctx.fillStyle = halo;
        ctx.fillRect(x - 175, y - 175, 350, 350);
      }
      ctx.fillStyle = "#e7e5ff";
      for (const star of stars) {
        const x = (star.x * width + t * star.speed) % width;
        const y = star.y * height;
        const distance = Math.hypot(pointer.x - x, pointer.y - y);
        const light = Math.max(0, 1 - distance / 160);
        ctx.globalAlpha = Math.min(1, 0.44 + 0.31 * Math.sin(t * star.speed + star.x * 47) + light);
        ctx.beginPath();
        ctx.arc(x, y, star.radius + light, 0, Math.PI * 2);
        ctx.fill();
      }

      const size = stacked
        ? Math.min(width / 525, height / 810)
        : Math.min(width / 850, height / 440, 2.2);
      const progress = Math.min(1, 0.1 + t * 0.65);
      constellation(ctx, dipper, width * 0.055, height * (stacked ? 0.16 : 0.285), size, t, progress);
      constellation(ctx, orion, width * 0.94 - 62 * size, height * (stacked ? 0.54 : 0.35), size, t, progress);
      const length = Math.min(width * 0.15, height * 0.19);
      meteor(ctx, 0.75 * width, 0.04 * height, length, (t + 0.3) / 1.75);
      if (t > 2.2) meteor(ctx, 0.37 * width, 0.37 * height, length * 0.8, (t - 2.2) / 1.35);
    }

    function resize() {
      width = surface.clientWidth;
      height = surface.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      surface.width = width * ratio;
      surface.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(540, Math.ceil(width * height / 3400));
      while (stars.length < count) {
        stars.push({
          x: Math.random(), y: Math.random() * 0.69,
          speed: 0.6 + Math.random() * 2.6, radius: 0.35 + Math.random() * 0.85,
        });
      }
      stars.length = count;
      draw();
    }

    // Let the sky settle after the entrance. Later frames only respond to the visitor.
    const duration = 4.6;
    const start = performance.now();
    function requestDraw() {
      if (!frame && !reduceMotion.matches) frame = requestAnimationFrame(tick);
    }
    function tick(now) {
      frame = 0;
      t = Math.min(duration, (now - start) / 1000);
      draw();
      if (t < duration) requestDraw();
    }
    function syncMotion() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (reduceMotion.matches) {
        t = duration;
        leave();
        draw();
      } else {
        requestDraw();
      }
    }

    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    resize();
    syncMotion();
    reduceMotion.addEventListener("change", syncMotion);
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      reduceMotion.removeEventListener("change", syncMotion);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas className="layer" ref={canvas} aria-hidden="true" />;
}
