import { RoundedBoxGeometry } from "../../assets/vendor/three/RoundedBoxGeometry.js";

// Print a different technical drawing on each stage of the estimate.
function printLayer(ctx, step, accent, base) {
  ctx.clearRect(0, 0, 768, 768);
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 40, 688, 688);
  ctx.font = "500 23px monospace";
  ctx.fillText(["01 / PDF", "02 / AI", "03 / M²", "04 / XLSX"][step], 62, 84);
  for (let i = 0; i < 46; i++) ctx.fillRect(70 + i * 14, 704, 2, i % 5 ? 7 : 15);
  ctx.save();
  ctx.translate(118, 138);
  if (step === 3) {
    ctx.fillRect(0, 0, 526, 60);
    for (let i = 0; i < 9; i++) ctx.fillRect(0, 60 + i * 52, 526, 4);
    for (const x of [0, 68, 343, 450, 524]) ctx.fillRect(x, 60, 4, 416);
    for (let i = 0; i < 7; i++) ctx.fillRect(94, 82 + i * 52, 80 + ((i * 57) % 140), 8);
  } else {
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 486, 460);
    ctx.lineWidth = 13;
    ctx.strokeRect(45, 48, 432, 395);
    ctx.beginPath();
    for (const [x, y, w, h] of [
      [45, 223, 160, 0],
      [261, 48, 0, 160],
      [261, 206, 90, 0],
      [404, 206, 70, 0],
      [192, 275, 0, 165],
      [192, 275, 66, 0],
      [343, 273, 0, 170],
      [342, 275, 133, 0],
      [135, 47, 0, 90],
      [134, 137, 53, 0],
    ]) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y + h);
    }
    ctx.stroke();
    ctx.lineWidth = 2;
    for (const [x, y] of [
      [205, 223],
      [352, 206],
      [258, 275],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 52);
      ctx.arc(x, y, 52, -Math.PI / 2, 0);
      ctx.stroke();
    }
    if (step === 2)
      for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) ctx.fillRect(59 + 41 * i, 63 + 41 * j, 34, 34);
    if (step === 1) {
      ctx.fillRect(274, 60, 190, 131);
      ctx.fillStyle = base;
      ctx.font = "bold 36px monospace";
      ctx.fillText("A.02", 326, 139);
    }
  }
  ctx.restore();
}
export function build(T, scene, color) {
  const camera = new T.OrthographicCamera(-8, 8, 4, -4, 0.1, 100);
  camera.position.set(0, 12, 19);
  camera.lookAt(0, 0, 0);
  const main = new T.Group();
  main.rotation.y = -Math.PI / 4;
  main.position.set(-3.85, -1.1, 0);
  scene.add(main);
  const groups = [],
    layers = [],
    labels = [];
  function basic(value) {
    return new T.MeshBasicMaterial({ color: value });
  }
  const white = basic(color("metal")),
    graphite = basic(color("panel")),
    signal = basic(color("scene-accent"));
  const seam = basic(0xcac6c4),
    dim = basic(0x5c5653),
    lip = basic(0xfffdfb);
  const key = new T.DirectionalLight(0xfff4eb, 2.15);
  key.position.set(-6, 12, 4);
  scene.add(key, new T.HemisphereLight(0xfffaf6, 0xf6d3c8, 1.95));
  const geometries = new Map();
  function box(parent, mat, w, h, d, x, y, z, r = 0) {
    const id = [w, h, d, r].join(",");
    if (!geometries.has(id))
      geometries.set(id, r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d));
    const obj = new T.Mesh(geometries.get(id), mat);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  // Matte base with parallel rails and indexed subdivisions.
  const track = basic(0xebe6e3);
  box(main, track, 32, 0.28, 3.35, 0, -0.82, 0);
  box(main, basic(0xdbcfc9), 32, 0.7, 3.38, 0, -1.31, 0);
  for (const z of [-1.54, 1.54]) box(main, lip, 32, 0.03, 0.08, 0, -0.674, z);
  const ticks = new T.InstancedMesh(new T.BoxGeometry(0.121, 0.008, 2.96), basic(0xded9d6), 92);
  for (let i = 0; i < 92; i++) ticks.setMatrixAt(i, new T.Matrix4().makeTranslation(-11 + i * 0.24, -0.674, 0));
  main.add(ticks);
  const decal = new T.PlaneGeometry(2.42, 2.42);
  const dotGeometry = new T.CircleGeometry(0.052, 20);
  const rib = new T.BoxGeometry(0.012, 0.24, 0.012);
  for (let i = 0; i < 4; i++) {
    const unit = new T.Group(),
      dark = i === 1;
    main.add(unit);
    unit.position.set((i - 1) * 3.63, 0, 0);
    groups.push(unit);
    const casing = new T.MeshStandardMaterial({ color: dark ? 0x282321 : 0xfffcf7, roughness: 0.62 });
    const border = dark ? dim : seam;
    const shadow = new T.MeshBasicMaterial({ color: 0x332621, transparent: true, opacity: 0.085 });
    for (let j = 0; j < 5; j++)
      box(unit, shadow, 2.71 + j * 0.06, 0.001, 2.71 + j * 0.06, 0.05, -0.661 + j * 0.002, 0.04);
    const count = dark ? 4 : 2;
    for (let j = 0; j < count; j++) {
      const layer = new T.Group();
      layer.position.y = -0.49 + j * 0.327;
      unit.add(layer);
      box(layer, casing, 2.68, 0.318, 2.68, 0, 0, 0, 0.108);
      box(layer, border, 2.65, 0.018, 2.65, 0, -0.15, 0, 0.009);
      if (dark) layers.push(layer);
      if (j === 0)
        for (let n = 0; n < 3; n++) {
          const dot = new T.Mesh(dotGeometry, signal);
          dot.position.set(-1 + n * 0.19, -0.02, 1.342);
          layer.add(dot);
        }
      if (j !== count - 1) continue;
      box(layer, dark ? graphite : white, 2.61, 0.075, 2.61, 0, 0.15, 0, 0.037);
      const ribs = new T.InstancedMesh(rib, border, 144);
      for (let n = 0; n < 72; n++) {
        const p = -1.206 + n * 0.034;
        ribs.setMatrixAt(n, new T.Matrix4().makeTranslation(p, 0, 1.34));
        ribs.setMatrixAt(n + 72, new T.Matrix4().makeTranslation(1.34, 0, p));
      }
      layer.add(ribs);
      const c = document.createElement("canvas");
      c.width = c.height = 768;
      const texture = new T.CanvasTexture(c);
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 4;
      const plane = new T.Mesh(decal, new T.MeshBasicMaterial({ map: texture, transparent: true }));
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = 0.19;
      layer.add(plane);
      labels.push(() => {
        printLayer(c.getContext("2d"), i, color("scene-accent"), color("panel"));
        texture.needsUpdate = true;
      });
    }
  }
  function palette() {
    signal.color.set(color("scene-accent"));
    white.color.set(color("metal"));
    graphite.color.set(color("panel"));
    labels.forEach((draw) => draw());
  }
  palette();
  return {
    camera,
    resize(aspect) {
      camera.top = 8 / aspect;
      camera.bottom = -8 / aspect;
      camera.updateProjectionMatrix();
    },
    update(t, progress, pointer) {
      groups.forEach((g, i) => {
        g.position.y = 0.21 * Math.pow(1 - Math.min(1, Math.max(0, (t - i * 0.09) / 0.9)), 3);
      });
      layers.forEach(
        (g, i) =>
          (g.position.y =
            -0.49 +
            i * (0.327 + 0.055 * (1 + Math.sin(Math.min(1.2, t) * 1.3)) + 0.22 * Math.max(0, progress - 0.55))),
      );
      main.rotation.y += (-Math.PI / 4 + pointer * 0.052 - main.rotation.y) * 0.06;
    },
  };
}
