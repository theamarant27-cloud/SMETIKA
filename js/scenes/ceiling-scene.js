import { RoundedBoxGeometry } from "../../assets/vendor/three/RoundedBoxGeometry.js";

export function build(T, scene, color) {
  const camera = new T.PerspectiveCamera(32, 1, 0.05, 100);
  camera.position.set(4, 3.45, 5.45);
  camera.lookAt(0, 0.2, 0);
  const rig = new T.Group();
  scene.add(rig);
  const key = new T.DirectionalLight(0xfff9f7, 2.5);
  key.position.set(5, 7, -3);
  scene.add(key, new T.HemisphereLight(0xffffff, 0xb5a093, 1.75));
  const paint = new T.MeshStandardMaterial({ color: color("metal"), roughness: 0.46, metalness: 0.22 });
  const steel = new T.MeshStandardMaterial({ color: color("steel"), metalness: 0.44, roughness: 0.34 });
  const accent = new T.MeshStandardMaterial({ color: color("accent"), roughness: 0.38, metalness: 0.12 });
  const mineral = new T.MeshStandardMaterial({ roughness: 0.99 });
  const texture = new T.TextureLoader().load("assets/images/textures/mineral.webp");
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(2, 2);
  mineral.map = texture;
  mineral.bumpMap = texture;
  mineral.bumpScale = 0.024;
  const shadow = new T.MeshBasicMaterial({ color: 0x514c46 });
  const cache = new Map();
  function part(parent, geo, mat, x, y, z) {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function box(parent, mat, w, h, d, x, y, z, r = 0.015) {
    const id = [w, h, d, r].join(",");
    if (!cache.has(id)) cache.set(id, new RoundedBoxGeometry(w, h, d, 3, r));
    return part(parent, cache.get(id), mat, x, y, z);
  }
  function runner(parent, length, main) {
    const sheet = new T.Shape();
    sheet.moveTo(0, 0);
    sheet.lineTo(length, 0);
    sheet.lineTo(length, 0.59);
    sheet.lineTo(0, 0.59);
    sheet.closePath();
    for (let i = 0.61; i < length - 0.25; i += 0.84) {
      if (main && Math.abs(i - length / 2) < 0.22) continue;
      const hole = new T.Path();
      hole.absarc(i, 0.35, 0.065, 0, Math.PI * 2, true);
      sheet.holes.push(hole);
    }
    if (main) {
      const slot = new T.Path(),
        x = length / 2;
      slot.moveTo(x - 0.075, 0.09);
      slot.lineTo(x - 0.075, 0.49);
      slot.lineTo(x + 0.075, 0.49);
      slot.lineTo(x + 0.075, 0.09);
      slot.closePath();
      sheet.holes.push(slot);
    }
    const web = new T.ExtrudeGeometry(sheet, {
      depth: 0.035,
      bevelSize: 0.005,
      bevelThickness: 0.006,
      bevelSegments: 2,
    });
    part(parent, web, steel, 0, 0, -0.017);
    box(parent, paint, length, 0.05, 0.42, length / 2, 0.01, 0);
    box(parent, paint, length, 0.097, 0.123, length / 2, 0.58, 0, 0.025);
    box(parent, steel, length, 0.02, 0.03, length / 2, 0.54, 0.055);
    for (const z of [-0.035, 0.035]) box(parent, shadow, length, 0.009, 0.025, length / 2, 0.045, z);
  }
  const spine = new T.Group(),
    cross = new T.Group(),
    back = new T.Group();
  rig.add(spine, cross, back);
  spine.position.x = -6;
  runner(spine, 12, true);
  cross.rotation.y = -Math.PI / 2;
  back.rotation.y = Math.PI / 2;
  back.position.z = -0.03;
  runner(cross, 7, false);
  runner(back, 7, false);
  box(cross, accent, 1.3, 0.35, 0.084, 0.34, 0.29, 0);
  box(cross, accent, 0.64, 0.05, 0.16, 0.46, 0.459, 0);
  const rivet = new T.CylinderGeometry(0.053, 0.053, 0.12, 32);
  for (const x of [0.36, 0.8]) part(cross, rivet, paint, x, 0.28, 0).rotation.x = Math.PI / 2;
  const tile = box(rig, mineral, 6, 0.19, 6, 3.16, 0.134, 3.16);
  for (const [x, z] of [
    [-3.16, -3.16],
    [3.16, -3.16],
    [-3.16, 3.16],
  ])
    box(rig, mineral, 6, 0.19, 6, x, 0.134, z);
  box(rig, steel, 24, 0.2, 24, 0, -0.3, 0);
  return {
    camera,
    palette() {
      accent.color.set(color("accent"));
      steel.color.set(color("steel"));
      paint.color.set(color("metal"));
    },
    resize(aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    update(t, progress, pointer) {
      const a = Math.min(1, Math.max(0, (progress - 0.1) / 0.59));
      const gap = 1 - a * a * (3 - 2 * a);
      cross.position.z = 0.035 + gap * 0.95;
      tile.position.y = 0.134 + gap * 0.78;
      tile.position.x = 3.16 + gap * 0.58;
      rig.rotation.y += (0.16 - progress * 0.4 + pointer * 0.09 - rig.rotation.y) * 0.055;
    },
  };
}
