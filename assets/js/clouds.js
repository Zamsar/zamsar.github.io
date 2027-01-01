// Draws the drifting dot-matrix clouds behind the home page title.
(() => {
  const canvas = document.getElementById("clouds");
  const ctx = canvas && canvas.getContext("2d");
  if (!ctx) return;

  const TOP = [139, 92, 246];     // violet
  const BOTTOM = [255, 176, 136]; // peach
  const FRAME_MS = 1000 / 30;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let width, height, gap, visible = true, frame = 0, last = 0, time = 40;
  const pointer = { x: -9999, y: -9999 };

  const hash = (x, y) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
  };
  const density = (x, y) =>
    noise(x + time * 0.05, y) * 0.55 +
    noise(x * 2.1 + time * 0.08, y * 2.1 + 9) * 0.3 +
    noise(x * 4.3 + time * 0.12, y * 4.3 + 31) * 0.15;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (let y = gap / 2; y < height; y += gap) {
      const t = y / height;
      const fade = t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.4);
      const mix = Math.min(1, t * 1.5);
      const rgb = TOP.map((c, i) => Math.round(c + (BOTTOM[i] - c) * mix));
      ctx.fillStyle = `rgb(${rgb})`;
      ctx.beginPath();
      for (let x = gap / 2; x < width; x += gap) {
        let size = (density(x / 260, y / 150) - 0.44) * 3.4 * fade;
        const dx = x - pointer.x, dy = y - pointer.y;
        size *= 1 - Math.exp(-(dx * dx + dy * dy) / 9000);
        if (size < 0.06) continue;
        const r = Math.min(1, size) * gap * 0.46;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < FRAME_MS) return;
    time += Math.min(now - last, 100) / 1000;
    last = now;
    draw();
  }

  function update() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    gap = width < 600 ? 9 : 12;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(canvas);
  document.addEventListener("visibilitychange", update);
  reduced.addEventListener("change", update);
  canvas.parentElement.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || reduced.matches) return;
    const box = canvas.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
  });
  canvas.parentElement.addEventListener("pointerleave", () => { pointer.x = pointer.y = -9999; });
})();
