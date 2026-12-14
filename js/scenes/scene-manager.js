// Render only visible scenes, and keep the static poster on low-power devices.
const compact = matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)");
const targets = [...document.querySelectorAll("[data-scene]")];
const running = new Map();
let pointer = 0;
window.addEventListener(
  "pointermove",
  (event) => {
    pointer = event.clientX / innerWidth - 0.5;
  },
  { passive: true },
);

async function mount(target) {
  const state = { visible: true };
  running.set(target, state);
  try {
    const [T, { build }] = await Promise.all([
      import("../../assets/vendor/three/three.module.min.js"),
      target.dataset.scene === "hero" ? import("./hero-scene.js") : import("./ceiling-scene.js"),
    ]);
    if (running.get(target) !== state) return;
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    state.renderer = renderer;
    const style = getComputedStyle(document.documentElement);
    const color = (key) => style.getPropertyValue("--" + key).trim();
    const scene = new T.Scene();
    const model = build(T, scene, color);
    const canvas = renderer.domElement;
    const start = performance.now();
    let frame = 0,
      until = 0;
    function draw(now) {
      const r = target.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height)));
      model.update((now - start) / 1000, progress, pointer);
      renderer.render(scene, model.camera);
    }
    // The settled view costs no animation frames. Wake only for motion.
    function tick(now) {
      frame = 0;
      if (!state.visible || document.hidden) return;
      draw(now);
      if (now < until) frame = requestAnimationFrame(tick);
    }
    function animate() {
      if (!state.visible || document.hidden) return;
      until = Math.max(until, performance.now() + 400);
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function resize() {
      const w = target.clientWidth,
        h = target.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4, 1920 / w));
      renderer.setSize(w, h, false);
      model.resize(w / h);
      draw(performance.now());
    }
    function palette() {
      model.palette();
      draw(performance.now());
    }
    const resizeObserver = new ResizeObserver(resize);
    state.animate = animate;
    state.destroy = () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", animate);
      window.removeEventListener("scroll", animate);
      window.removeEventListener("pointermove", animate);
      window.removeEventListener("palettechange", palette);
      resizeObserver.disconnect();
      target.classList.remove("ready");
      canvas.remove();
      const materials = new Set(),
        geometry = new Set();
      scene.traverse((node) => {
        if (node.material) materials.add(node.material);
        if (node.geometry) geometry.add(node.geometry);
      });
      materials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      geometry.forEach((g) => g.dispose());
      renderer.dispose();
    };
    canvas.addEventListener(
      "webglcontextlost",
      () => {
        state.destroy();
        running.delete(target);
      },
      { once: true },
    );
    window.addEventListener("scroll", animate, { passive: true });
    window.addEventListener("pointermove", animate, { passive: true });
    document.addEventListener("visibilitychange", animate);
    window.addEventListener("palettechange", palette);
    resizeObserver.observe(target);
    resize();
    target.append(canvas);
    target.classList.add("ready");
    until = performance.now() + 1350;
    animate();
  } catch {
    state.destroy?.();
    state.renderer?.dispose();
    running.delete(target);
  }
}

const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    const state = running.get(target);
    if (state) {
      state.visible = isIntersecting;
      state.animate?.();
    } else if (isIntersecting && !compact.matches) mount(target);
  }
});
function refresh() {
  observer.disconnect();
  if (compact.matches || navigator.connection?.saveData) {
    running.forEach((s) => s.destroy?.());
    running.clear();
    return;
  }
  targets.forEach((t) => observer.observe(t));
}
// A local still paints immediately. Upgrade to WebGL on first interaction.
function activate() {
  for (const name of events) window.removeEventListener(name, activate);
  compact.addEventListener("change", refresh);
  refresh();
}
const events = ["pointermove", "pointerdown", "keydown", "scroll"];
for (const name of events) window.addEventListener(name, activate, { passive: true });
