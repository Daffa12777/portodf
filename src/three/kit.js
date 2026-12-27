import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const mat = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });

export function add(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
export const cyl = (a, b, h, s = 20) => new THREE.CylinderGeometry(a, b, h, s);

// Small deterministic random generator, so the scene looks the same on every visit.
export function seeded(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function dispose(scene, renderer) {
  scene.traverse((o) => {
    o.geometry?.dispose();
    [o.material].flat().forEach((m) => { m?.map?.dispose(); m?.dispose(); });
  });
  renderer.dispose();
}

// Runs a render loop only while the canvas is on screen and the tab is visible.
export function visibleLoop(element, tick) {
  let frame = 0;
  let last = 0;
  let onScreen = false;
  const run = (now) => {
    frame = requestAnimationFrame(run);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tick(dt);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (onScreen && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(run);
    }
  };
  const observer = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); });
  observer.observe(element);
  document.addEventListener('visibilitychange', update);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener('visibilitychange', update);
  };
}
