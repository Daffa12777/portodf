import * as THREE from 'three';
import { mat, add, box, cyl, seeded, smooth, dispose, visibleLoop } from './kit';

// The road winds along z. Everything else is placed relative to it.
const roadX = (z) => 4.2 * Math.sin(z * 0.14 + 0.5);
const roadY = (z) => Math.max(0, -z) * 0.05;
const wave = (x, z) =>
  Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17) * 0.6 + Math.sin(x * 0.09 - z * 0.12 + 2) * 0.7;

const pads = [
  { x: -9.2, z: 1.5, r: 3.6 }, // lab
  { x: 11.4, z: -5.5, r: 4.4 }, // field
  { x: 8, z: 5.6, r: 2.5 }, // pump
  { x: 4.6, z: -25, r: 1.6 }, // tower
  { x: 20, z: -13, r: 1.6 }, // tower
];

function rawHeight(x, z) {
  const d = Math.abs(x - roadX(z));
  return roadY(z) + smooth(3, 21, d) * (4.6 + wave(x, z) * 1.8) + smooth(2, 7, d) * wave(x, z) * 0.55;
}
pads.forEach((p) => { p.y = rawHeight(p.x, p.z); });

function height(x, z) {
  let h = rawHeight(x, z);
  for (const p of pads) {
    h += (p.y - h) * (1 - smooth(p.r * 0.75, p.r * 1.5, Math.hypot(x - p.x, z - p.z)));
  }
  return h;
}

const looks = {
  light: {
    fog: '#dcebe6', sky: '#cfe8f2', ground: '#7d9a63', sun: '#ffdca6', sunPower: 3.1, hemi: 1.55,
    exposure: 1.05, far: '#6fa9c4',
  },
  dark: {
    fog: '#1b3040', sky: '#6f97b8', ground: '#1c3a35', sun: '#a9c8ec', sunPower: 1.3, hemi: 1.05,
    exposure: 1.1, far: '#465c6e',
  },
};

function buildLand(scene) {
  const g = new THREE.PlaneGeometry(110, 96, 150, 130).rotateX(-Math.PI / 2).translate(0, 0, -14);
  const p = g.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  const low = new THREE.Color('#8fae62');
  const high = new THREE.Color('#5f8f55');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    p.setY(i, height(x, z));
    c.copy(low).lerp(high, smooth(0, 6, p.getY(i)) * 0.8 + 0.2 * Math.sin(x * 1.7 + z * 2.3) ** 2);
    c.toArray(colors, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  const land = add(scene, g, mat('#ffffff', { vertexColors: true, roughness: 1 }));
  land.castShadow = false;
}

function buildRoad(scene) {
  const strip = (half, lift, color) => {
    const pos = [];
    const idx = [];
    const n = 260;
    for (let i = 0; i <= n; i++) {
      const z = 32 - (i / n) * 88;
      const slope = roadX(z + 0.05) - roadX(z - 0.05);
      const len = Math.hypot(0.1, slope);
      const nx = 0.1 / len;
      const nz = -slope / len;
      const y = roadY(z) + lift;
      pos.push(roadX(z) - nx * half, y, z - nz * half, roadX(z) + nx * half, y, z + nz * half);
      if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = add(scene, g, mat(color, { roughness: 1 }));
    m.castShadow = false;
  };
  strip(1.95, 0.05, '#d9c9a0');
  strip(1.6, 0.09, '#737b7c');

  const dash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.02, 0.7), mat('#f3efe2'), 50);
  const o = new THREE.Object3D();
  for (let i = 0; i < 50; i++) {
    const z = 30 - i * 1.6;
    o.position.set(roadX(z), roadY(z) + 0.11, z);
    o.rotation.y = Math.atan2(roadX(z + 0.1) - roadX(z - 0.1), 0.2);
    o.updateMatrix();
    dash.setMatrixAt(i, o.matrix);
  }
  scene.add(dash);
}

function buildPlants(scene, small) {
  const rand = seeded(12);
  const o = new THREE.Object3D();
  const clear = (x, z, extra = 0) => pads.every((p) => Math.hypot(x - p.x, z - p.z) > p.r + extra);

  // Tea bushes in rows that follow the bends of the road.
  const spots = [];
  const step = small ? 0.8 : 0.62;
  for (let row = 0; row < 19; row++) {
    for (const side of [-1, 1]) {
      const d = 3 + row * 1.18;
      if (row % 7 === 6) continue; // walking path between plots
      for (let z = 23; z > -44; z -= step) {
        const x = roadX(z) + side * d;
        if (!clear(x, z) || Math.sin(z * 0.33 + side + row * 0.05) > 0.965) continue;
        spots.push([x + (rand() - 0.5) * 0.1, z + (rand() - 0.5) * 0.12]);
      }
    }
  }
  const bush = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.5, small ? 1 : 2), mat('#ffffff', { roughness: 0.95 }), spots.length,
  );
  const greens = ['#4d8a48', '#5b9a4e', '#6aa857', '#447f47'].map((v) => new THREE.Color(v));
  const tint = new THREE.Color();
  spots.forEach(([x, z], i) => {
    const s = 0.88 + rand() * 0.3;
    o.position.set(x, height(x, z) + 0.13, z);
    o.rotation.set(0, rand() * 6, 0);
    o.scale.set(s, s * 0.82, s * 1.02);
    o.updateMatrix();
    bush.setMatrixAt(i, o.matrix);
    bush.setColorAt(i, tint.copy(greens[Math.floor(rand() * 4)]));
  });
  bush.castShadow = bush.receiveShadow = true;
  scene.add(bush);

  // Shade trees: a thin trunk with a cluster of soft crowns.
  const trees = [];
  while (trees.length < 78) {
    const z = 16 - rand() * 62;
    const side = rand() < 0.5 ? -1 : 1;
    const d = 7 + rand() ** 0.6 * 24;
    const x = roadX(z) + side * d;
    if (clear(x, z, 1.6)) trees.push([x, z, (0.75 + rand() * 0.75) * (side < 0 ? 0.62 : 1)]);
  }
  const trunks = new THREE.InstancedMesh(cyl(0.07, 0.12, 2.4, 7), mat('#7b6249'), trees.length);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), mat('#ffffff', { roughness: 1 }), trees.length * 4);
  const leaf = ['#2f6b47', '#3c7a4c', '#2a6047'].map((v) => new THREE.Color(v));
  trees.forEach(([x, z, s], i) => {
    const y = height(x, z);
    o.position.set(x, y + 1.1 * s, z);
    o.rotation.set(0, 0, 0);
    o.scale.setScalar(s);
    o.updateMatrix();
    trunks.setMatrixAt(i, o.matrix);
    const shade = leaf[Math.floor(rand() * 3)];
    for (let k = 0; k < 4; k++) {
      const r = (k === 0 ? 0.95 : 0.5 + rand() * 0.25) * s;
      o.position.set(x + (k && (rand() - 0.5) * 1.5 * s), y + (2.35 + (k ? rand() * 0.7 : 0)) * s, z + (k && (rand() - 0.5) * 1.5 * s));
      o.scale.set(r, r * 0.78, r);
      o.updateMatrix();
      crowns.setMatrixAt(i * 4 + k, o.matrix);
      crowns.setColorAt(i * 4 + k, shade);
    }
  });
  [trunks, crowns].forEach((m) => { m.castShadow = m.receiveShadow = true; scene.add(m); });
}

function buildMountains(scene) {
  const ridge = (x, z, radius, tall, seed, material) => {
    const g = new THREE.ConeGeometry(radius, tall, 72, 26, true);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i));
      const t = 0.5 - p.getY(i) / tall; // 0 at the summit, 1 at the foot
      const flare = 0.55 + 0.45 * t;
      const rough = 1 + (Math.sin(a * 7 + seed) * 0.07 + Math.sin(a * 13 + seed * 2) * 0.045) * smooth(0, 0.35, t);
      p.setX(i, p.getX(i) * flare * rough + Math.cos(a) * 1.3 * (1 - t));
      p.setZ(i, p.getZ(i) * flare * rough + Math.sin(a) * 1.3 * (1 - t));
      p.setY(i, p.getY(i) + Math.sin(a * 5 + seed) * 0.35 * (1 - t));
    }
    // Fade the foot into the mist through vertex alpha.
    const rgba = new Float32Array(p.count * 4);
    const snow = new THREE.Color('#ffffff');
    const foot = new THREE.Color('#c4e0cc');
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const t = 0.5 - p.getY(i) / tall;
      c.copy(snow).lerp(foot, smooth(0.25, 0.8, t)).toArray(rgba, i * 4);
      rgba[i * 4 + 3] = 1 - smooth(0.52, 0.86, t);
    }
    g.setAttribute('color', new THREE.BufferAttribute(rgba, 4));
    g.computeVertexNormals();
    const m = add(scene, g, material, x, tall / 2 - 2, z);
    m.castShadow = m.receiveShadow = false;
  };
  const material = mat('#6fa9c4', { roughness: 1, fog: false, vertexColors: true, transparent: true });
  ridge(19, -92, 46, 27, 1.4, material);
  ridge(-30, -100, 40, 10, 4, material);
  ridge(60, -96, 36, 13, 2.2, material);
  return material;
}

function buildClouds(scene) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0.9)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.32)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const material = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, opacity: 0.55, depthWrite: false, fog: false });
  const rand = seeded(5);
  const puffs = [];
  for (let i = 0; i < 22; i++) {
    const s = new THREE.Sprite(material);
    s.position.set(-60 + rand() * 120, 3.5 + rand() * 3, -48 - rand() * 22);
    const w = 16 + rand() * 18;
    s.scale.set(w, w * 0.22, 1);
    puffs.push(s);
    scene.add(s);
  }
  return { puffs, material };
}

function buildLab(scene, glow) {
  const g = new THREE.Group();
  const p = pads[0];
  g.position.set(p.x, p.y, p.z);
  g.rotation.y = 0.55;
  const wall = mat('#f4f0e6');
  const maroon = mat('#8e1f38');
  add(g, box(4.4, 0.16, 3.4), mat('#cfc8b8'), 0, 0.08, 0);
  add(g, box(3.7, 1.7, 2.5), wall, 0, 0.98, 0);
  add(g, box(2.1, 1.25, 2.2), wall, -0.6, 2.4, -0.1);
  add(g, box(4.1, 0.16, 2.9), maroon, 0, 1.86, 0);
  add(g, box(2.45, 0.14, 2.55), maroon, -0.6, 3.08, -0.1);
  [[-1.25, 1.05, 1.26], [-0.35, 1.05, 1.26], [-1.1, 2.45, 1.02], [-0.15, 2.45, 1.02]].forEach(([x, y, z]) => {
    add(g, box(0.6, 0.62, 0.05, 0.02), glow, x, y, z);
  });
  add(g, box(0.72, 1.2, 0.07, 0.03), mat('#3e5a50'), 0.95, 0.76, 1.27);
  add(g, box(0.16, 0.24, 0.08, 0.03), mat('#20302b'), 1.52, 0.95, 1.28);
  add(g, box(1.15, 0.08, 0.6), maroon, 0.95, 1.5, 1.5);
  // Roof panel
  const panel = add(g, box(1.1, 0.05, 0.8, 0.02), mat('#2d4a66', { roughness: 0.35 }), 1.05, 2.15, -0.2);
  panel.rotation.x = 0.35;
  scene.add(g);
  return new THREE.Vector3(p.x - 0.4, p.y + 3.4, p.z);
}

function buildField(scene, glow) {
  const g = new THREE.Group();
  const p = pads[1];
  g.position.set(p.x, p.y, p.z);
  g.rotation.y = -0.3;
  add(g, box(6.2, 0.14, 4.6), mat('#8a6a48', { roughness: 1 }), 0, 0.06, 0);
  const crop = new THREE.InstancedMesh(new THREE.ConeGeometry(0.15, 0.42, 6), mat('#8fc45a'), 7 * 17);
  const o = new THREE.Object3D();
  for (let r = 0; r < 7; r++) {
    add(g, box(5.8, 0.12, 0.34, 0.06), mat('#75573a', { roughness: 1 }), 0, 0.14, -1.9 + r * 0.63).castShadow = false;
    for (let i = 0; i < 17; i++) {
      const s = 0.8 + ((r * 7 + i * 5) % 6) * 0.08;
      o.position.set(-2.7 + i * 0.34, 0.36, -1.9 + r * 0.63);
      o.scale.setScalar(s);
      o.updateMatrix();
      crop.setMatrixAt(r * 17 + i, o.matrix);
    }
  }
  crop.castShadow = true;
  g.add(crop);
  // Soil sensor with its solar panel
  add(g, cyl(0.05, 0.05, 1.9, 10), mat('#e9e6dc'), -1.4, 1, 1.1);
  add(g, box(0.4, 0.5, 0.26, 0.05), mat('#ffffff'), -1.4, 1.3, 1.1);
  add(g, box(0.1, 0.1, 0.05, 0.02), glow, -1.4, 1.36, 1.24);
  const panel = add(g, box(0.95, 0.05, 0.62, 0.02), mat('#2d4a66', { roughness: 0.35 }), -1.4, 2, 1.1);
  panel.rotation.x = 0.5;
  scene.add(g);
  return new THREE.Vector3(p.x - 1.6, p.y + 2.3, p.z + 0.6);
}

function buildPump(scene, glow) {
  const g = new THREE.Group();
  const p = pads[2];
  g.position.set(p.x, p.y, p.z);
  g.rotation.y = -0.45;
  const teal = mat('#2f6d74', { roughness: 0.55 });
  const steel = mat('#c9ced0', { roughness: 0.4, metalness: 0.35 });
  add(g, box(3.2, 0.2, 2), mat('#cfc8b8'), 0, 0.1, 0);
  add(g, box(1.5, 0.85, 1.25, 0.12), teal, -0.65, 0.65, 0);
  const motor = add(g, cyl(0.38, 0.38, 1.25, 28), mat('#e0a63a', { roughness: 0.5 }), 0.8, 0.72, 0);
  motor.rotation.z = Math.PI / 2;
  add(g, cyl(0.2, 0.2, 0.85, 20), steel, -1, 1.45, -0.25);
  add(g, cyl(0.2, 0.2, 0.65, 20), steel, -0.45, 1.35, -0.25);
  const wheel = new THREE.Group();
  wheel.position.set(1.55, 0.72, 0);
  add(wheel, new THREE.TorusGeometry(0.44, 0.07, 10, 32), mat('#8e1f38'));
  for (let i = 0; i < 3; i++) {
    add(wheel, box(0.07, 0.84, 0.07, 0.02), steel).rotation.z = (i * Math.PI) / 3;
  }
  const holder = new THREE.Group();
  holder.position.copy(wheel.position);
  wheel.position.set(0, 0, 0);
  holder.rotation.y = Math.PI / 2;
  holder.add(wheel);
  g.add(holder);
  const pipe = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, 0.5, 0.5), new THREE.Vector3(0.3, 0.45, 0.85), new THREE.Vector3(1, 0.4, 0.75), new THREE.Vector3(1.1, 0.6, 0.35),
  ]), 24, 0.07, 10);
  add(g, pipe, steel);
  add(g, box(0.14, 0.14, 0.05, 0.03), glow, -0.65, 0.8, 0.64);
  scene.add(g);
  return { wheel, anchor: new THREE.Vector3(p.x - 0.4, p.y + 2, p.z) };
}

function buildTower(scene, pad, lamp) {
  const g = new THREE.Group();
  g.position.set(pad.x, pad.y, pad.z);
  const red = mat('#b8323f');
  const white = mat('#f4f1ea');
  const tall = 7.5;
  const width = (t) => 0.62 * (1 - t) + 0.14 * t;
  for (let s = 0; s < 6; s++) {
    const a = s / 6;
    const b = (s + 1) / 6;
    const m = s % 2 ? white : red;
    for (let k = 0; k < 4; k++) {
      const corner = (t, i) => {
        const ang = Math.PI / 4 + (i * Math.PI) / 2;
        return new THREE.Vector3(Math.cos(ang) * width(t) * 1.4, t * tall, Math.sin(ang) * width(t) * 1.4);
      };
      [[corner(a, k), corner(b, k), 0.05], [corner(a, k), corner(b, k + 1), 0.028], [corner(b, k), corner(b, k + 1), 0.028]].forEach(([from, to, r]) => {
        const bar = add(g, cyl(r, r, from.distanceTo(to), 6), m);
        bar.position.copy(from).lerp(to, 0.5);
        bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
      });
    }
  }
  const dish = add(g, new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, 1), mat('#ffffff', { side: THREE.DoubleSide }), 0.05, tall - 1.1, 0.4);
  dish.rotation.x = -Math.PI / 2;
  add(g, new THREE.SphereGeometry(0.14, 16, 12), lamp, 0, tall + 0.2, 0);
  scene.add(g);
  return new THREE.Vector3(pad.x, pad.y + tall + 0.2, pad.z);
}

function buildCamera(scene) {
  const z = 7;
  const x = roadX(z) - 2.5;
  const y = height(x, z);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const pole = mat('#39474a', { roughness: 0.5 });
  add(g, cyl(0.07, 0.1, 4.2, 12), pole, 0, 2.1, 0);
  add(g, box(1, 0.08, 0.08, 0.03), pole, 0.45, 4.1, 0);
  const head = new THREE.Group();
  head.position.set(0.95, 3.95, 0);
  head.rotation.set(0.5, 0.5, 0);
  add(head, box(0.34, 0.32, 0.8, 0.08), mat('#ffffff'));
  add(head, cyl(0.12, 0.12, 0.08, 20), mat('#15201d', { roughness: 0.2 }), 0, 0, 0.42).rotation.x = Math.PI / 2;
  g.add(head);
  scene.add(g);
  return new THREE.Vector3(x, y + 4.3, z);
}

function buildPothole(scene) {
  const z = -10.5;
  const x = roadX(z) + 0.7;
  const shape = new THREE.Shape();
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 0.6 + Math.sin(a * 3 + 1) * 0.07 + Math.sin(a * 5) * 0.05;
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 0.8);
  }
  const hole = add(scene, new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2), mat('#3a4041', { roughness: 1 }), x, roadY(z) + 0.105, z);
  hole.castShadow = false;
  return new THREE.Vector3(x, roadY(z) + 0.2, z);
}

const vehicleKinds = [
  { name: 'car', color: '#8e1f38', size: [0.95, 0.42, 1.9], cab: [0.82, 0.4, 1], cabZ: -0.1, speed: 1.9 },
  { name: 'truck', color: '#e0a63a', size: [1.05, 0.4, 2.7], cab: [1, 0.95, 0.7], cabZ: 0.95, cargo: true, speed: 1.35 },
  { name: 'car', color: '#f4f1ea', size: [0.95, 0.42, 1.85], cab: [0.82, 0.4, 1], cabZ: -0.1, speed: 2.1 },
  { name: 'bus', color: '#2f6d74', size: [1.1, 1.25, 3.2], speed: 1.5 },
  { name: 'car', color: '#4f7fa3', size: [0.95, 0.42, 1.8], cab: [0.82, 0.4, 1], cabZ: -0.1, speed: 1.75 },
];

function buildVehicles(scene, lamps) {
  const glass = mat('#2b3d42', { roughness: 0.25 });
  const tyre = mat('#1d2422');
  const shadow = new THREE.MeshBasicMaterial({ color: '#0d1a14', transparent: true, opacity: 0.28, depthWrite: false });
  return vehicleKinds.map((k, i) => {
    const g = new THREE.Group();
    const paint = mat(k.color, { roughness: 0.4 });
    const [w, h, l] = k.size;
    add(g, box(w, h, l, 0.14), paint, 0, 0.22 + h / 2, 0);
    let top = 0.22 + h;
    if (k.cab) {
      const [cw, ch, cl] = k.cab;
      add(g, box(cw, ch, cl, 0.13), k.cargo ? paint : glass, 0, top + ch / 2 - 0.05, k.cabZ);
      if (!k.cargo) add(g, box(cw * 0.94, 0.07, cl * 0.8, 0.03), paint, 0, top + ch - 0.05, k.cabZ);
      if (k.cargo) {
        add(g, box(1.08, 1.05, 1.75, 0.06), mat('#f4f1ea'), 0, top + 0.5, -0.42);
        add(g, box(0.86, 0.34, 0.06, 0.02), glass, 0, top + 0.58, 1.3);
      }
      top += k.cargo ? 1.05 : ch;
    } else {
      add(g, box(w + 0.02, 0.42, l * 0.86, 0.04), glass, 0, 1.08, -0.05);
      add(g, box(w * 0.9, 0.4, 0.05, 0.02), glass, 0, 1.05, l / 2);
    }
    for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) {
      for (const z of [-l * 0.31, l * 0.31]) add(g, cyl(0.21, 0.21, 0.16, 18), tyre, x, 0.21, z).rotation.z = Math.PI / 2;
      add(g, box(0.18, 0.12, 0.05, 0.03), lamps, x * 0.72, 0.45, l / 2 + 0.005);
    }
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.25, l * 1.12).rotateX(-Math.PI / 2), shadow);
    blob.position.set(-0.08, 0.03, 0);
    g.add(blob);
    // Vehicles move, and the shadow map is static, so they use a painted shadow instead.
    g.traverse((m) => { m.castShadow = false; });
    scene.add(g);
    return { g, name: k.name, speed: k.speed, dir: i % 2 ? -1 : 1, z: 22 - i * 12, half: [w / 2, top / 2, l / 2] };
  });
}

export function createValley(canvas, { theme, still, onFrame }) {
  const small = canvas.clientWidth < 720;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#dcebe6', 34, 92);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 220);

  const hemi = new THREE.HemisphereLight('#fff', '#7d9a63', 1.5);
  const sun = new THREE.DirectionalLight('#ffdca6', 3);
  sun.position.set(-26, 24, 14);
  sun.target.position.set(0, 0, -8);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 30, bottom: -30, near: 1, far: 90 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 3;
  scene.add(hemi, sun, sun.target);

  const windowGlow = mat('#56737a', { emissive: '#ffc766', emissiveIntensity: 0, roughness: 0.3 });
  const headlights = mat('#fff6dc', { emissive: '#ffe2a0', emissiveIntensity: 0 });
  const beacon = mat('#d63a45', { emissive: '#ff4b4b', emissiveIntensity: 0.4 });

  buildLand(scene);
  buildRoad(scene);
  buildPlants(scene, small);
  const mountains = buildMountains(scene);
  const clouds = buildClouds(scene);
  const anchors = {
    lab: buildLab(scene, windowGlow),
    field: buildField(scene, windowGlow),
    camera: buildCamera(scene),
    pothole: buildPothole(scene),
  };
  const pump = buildPump(scene, windowGlow);
  anchors.pump = pump.anchor;
  const from = buildTower(scene, pads[3], beacon);
  const to = buildTower(scene, pads[4], beacon);
  const vehicles = buildVehicles(scene, headlights);

  // A message travelling between the two towers.
  const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3(0, 3.4, 0));
  const link = new THREE.QuadraticBezierCurve3(from, mid, to);
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }), 64);
  const o = new THREE.Object3D();
  for (let i = 0; i < 64; i++) {
    link.getPoint(i / 63, o.position);
    o.updateMatrix();
    beads.setMatrixAt(i, o.matrix);
  }
  scene.add(beads);
  const envelope = new THREE.Group();
  add(envelope, box(0.95, 0.62, 0.14, 0.05), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.15 })).castShadow = false;
  add(envelope, new THREE.SphereGeometry(0.13, 16, 12), beacon, 0, 0, 0.1).castShadow = false;
  scene.add(envelope);
  anchors.towers = mid.clone().setY(link.getPoint(0.5).y + 0.5);

  const starGeo = new THREE.BufferGeometry();
  const rand = seeded(9);
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(
    Array.from({ length: 260 }, () => [-85 + rand() * 170, 14 + rand() * 40, -110]).flat(), 3,
  ));
  const starMat = new THREE.PointsMaterial({ color: '#fff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false });
  scene.add(new THREE.Points(starGeo, starMat));

  // Day and night are blended with one number, so the switch is a short dusk.
  let night = theme === 'dark' ? 1 : 0;
  let nightTarget = night;
  const mix = (key, target) => target.set(looks.light[key]).lerp(new THREE.Color(looks.dark[key]), night);
  const num = (key) => looks.light[key] + (looks.dark[key] - looks.light[key]) * night;
  function paint() {
    mix('fog', scene.fog.color);
    mix('sky', hemi.color);
    mix('ground', hemi.groundColor);
    mix('sun', sun.color);
    mix('far', mountains.color);
    hemi.intensity = num('hemi');
    sun.intensity = num('sunPower');
    renderer.toneMappingExposure = num('exposure');
    windowGlow.emissiveIntensity = 1.9 * night;
    headlights.emissiveIntensity = 3 * night;
    beacon.emissiveIntensity = 0.35 + 2 * night;
    starMat.opacity = 0.9 * night;
    clouds.material.opacity = 0.6 - 0.48 * night;
  }

  let time = 6;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  const v = new THREE.Vector3();
  let W = 1;
  let H = 1;
  const project = (p) => {
    v.copy(p).project(camera);
    return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H };
  };

  function frame(dt) {
    time += dt;
    if (Math.abs(night - nightTarget) > 0.002) {
      night += (nightTarget - night) * Math.min(1, dt * 3.2);
      paint();
    } else if (night !== nightTarget) {
      night = nightTarget;
      paint();
    }

    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 2.5);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 2.5);
    const portrait = camera.aspect < 0.9;
    const drift = still ? 0 : Math.sin(time * 0.12) * 0.7;
    camera.position.set(drift + pointer.sx * 3.2, 10.6 - pointer.sy * 1.4, portrait ? 37 : 33);
    camera.lookAt(portrait ? 1.5 : 0.6, portrait ? 10.6 : 8.7, -4);

    pump.wheel.rotation.z += dt * 2.4;
    clouds.puffs.forEach((p, i) => {
      p.position.x += dt * (0.25 + (i % 4) * 0.08);
      if (p.position.x > 66) p.position.x = -66;
    });

    const t = (time * 0.085) % 1;
    link.getPoint(t, envelope.position);
    envelope.position.y += 0.05;
    envelope.rotation.set(0, Math.sin(time * 0.9) * 0.35, Math.sin(time * 1.3) * 0.08);

    camera.updateMatrixWorld();
    const boxes = vehicles.map((c) => {
      c.z += c.dir * c.speed * dt;
      if (c.z > 27) c.z = -40;
      if (c.z < -40) c.z = 27;
      const slope = (roadX(c.z + 0.1) - roadX(c.z - 0.1)) / 0.2;
      const lane = c.dir * -0.78;
      const len = Math.hypot(1, slope);
      c.g.position.set(roadX(c.z) + lane / len, roadY(c.z) + 0.1, c.z - (lane * slope) / len);
      c.g.rotation.y = Math.atan2(slope, 1) + (c.dir < 0 ? Math.PI : 0);
      const seen = c.z > -5 && c.z < 10;
      if (!seen) return null;
      c.g.updateMatrixWorld();
      let x0 = 1e9; let y0 = 1e9; let x1 = -1e9; let y1 = -1e9;
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? c.half[0] : -c.half[0], i & 2 ? c.half[1] * 2 : 0, i & 4 ? c.half[2] : -c.half[2]);
        c.g.localToWorld(v).project(camera);
        const x = (v.x * 0.5 + 0.5) * W;
        const y = (-v.y * 0.5 + 0.5) * H;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      return { x: x0 - 3, y: y0 - 3, w: x1 - x0 + 6, h: y1 - y0 + 6, name: c.name };
    });
    renderer.render(scene, camera);
    onFrame({ anchors: Object.fromEntries(Object.entries(anchors).map(([k, p]) => [k, project(p)])), boxes });
  }

  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = W / H < 0.9 ? 40 : 34;
    camera.updateProjectionMatrix();
    if (still) frame(0);
  }

  paint();
  renderer.shadowMap.needsUpdate = true;
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  frame(0);
  const stop = still ? () => {} : visibleLoop(canvas, frame);

  return {
    setTheme(next) {
      nightTarget = next === 'dark' ? 1 : 0;
      if (still) { night = nightTarget; paint(); frame(0); }
    },
    destroy() {
      stop();
      observer.disconnect();
      window.removeEventListener('pointermove', onPointer);
      dispose(scene, renderer);
    },
  };
}
