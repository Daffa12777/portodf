import * as THREE from 'three';
import {
  add, box, canvasTexture, createRenderer, cyl, dispose, ease, governor, plankton, seeded, underwater, visibleLoop, waterEnvironment,
} from './kit';
import { createSea } from './sea';

// A submarine fibre-optic cable, cut open layer by layer. The cable runs along x.
const CUT = { jacket: 0, armour: 2.1, sheath: 3.3, copper: 4.35, strand: 5.35, tube: 6.2, fibres: 5.9 };

class Helix extends THREE.Curve {
  constructor(from, to, radius, phase, pitch) {
    super();
    Object.assign(this, { from, to, radius, phase, pitch });
  }

  getPoint(t, target = new THREE.Vector3()) {
    const x = this.from + (this.to - this.from) * t;
    const a = this.phase + (x / this.pitch) * Math.PI * 2;
    return target.set(x, Math.cos(a) * this.radius, Math.sin(a) * this.radius);
  }
}

// A hollow layer with a softly bevelled cut at its right end.
function sleeve(from, to, outer, inner) {
  const b = Math.min(0.05, (outer - inner) * 0.4);
  const pts = [[outer, from], [outer, to - b], [outer - b * 0.3, to - b * 0.3], [outer - b, to], [inner + b * 0.4, to], [inner, to - b * 0.4], [inner, to - 0.7]];
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 96).rotateZ(-Math.PI / 2);
}

function wires(group, { count, radius, wire, from, to, pitch, material, rand, ragged = 0.12 }) {
  const cap = new THREE.InstancedMesh(new THREE.SphereGeometry(wire, 12, 8), material, count);
  const o = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const end = to - rand() * ragged;
    const curve = new Helix(from, end, radius, (i / count) * Math.PI * 2, pitch);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 70, wire, 9), material));
    curve.getPoint(1, o.position);
    const tangent = curve.getTangent(1);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tangent);
    o.scale.set(0.35, 1, 1);
    o.updateMatrix();
    cap.setMatrixAt(i, o.matrix);
  }
  group.add(cap);
}

function buildCable(time) {
  const rand = seeded(3);
  const cable = new THREE.Group();
  const water = (m, s = 0.5) => underwater(m, time, s, 0.13);

  // Outer jacket with a fine moulded texture, two stripes and a printed marking.
  const print = canvasTexture(4096, 1024, (c, w, h) => {
    c.fillStyle = '#10191d';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#e2b13c';
    c.fillRect(0, h * 0.13, w, 26);
    c.fillRect(0, h * 0.63, w, 26);
    c.fillStyle = '#d5e2e4';
    c.font = '600 64px "Instrument Sans Variable", Arial, sans-serif';
    c.textBaseline = 'middle';
    c.letterSpacing = '7px';
    for (const y of [0.36, 0.86]) {
      c.fillText('MUHAMMAD DAFFA FADLURRAHMAN     24 FIBRE     TELKOM UNIVERSITY     2026', 160, h * y);
    }
  });
  const grain = canvasTexture(512, 512, (c, w, h) => {
    const img = c.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const v = 120 + rand() * 60 + Math.sin((i % w) * 0.18) * 14;
      img.data.set([v, v, v, 255], i * 4);
    }
    c.putImageData(img, 0, 0);
  });
  grain.colorSpace = THREE.NoColorSpace;
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(10, 5);
  const jacketMat = water(new THREE.MeshPhysicalMaterial({ map: print, bumpMap: grain, bumpScale: 0.35, roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.4 }), 0.42);
  const jacket = add(cable, cyl(1.16, 1.16, 19, 128).rotateZ(-Math.PI / 2), jacketMat, -9.5);
  // Lay the print along the cable instead of around it.
  const uv = jacket.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), 1 - uv.getX(i));
  const rubber = water(new THREE.MeshPhysicalMaterial({ color: '#10191d', roughness: 0.5, clearcoat: 0.3 }), 0.3);
  cable.add(new THREE.Mesh(sleeve(-0.12, CUT.jacket + 0.06, 1.16, 0.99), rubber));

  // Machined clamp holding the cut end.
  const steel = water(new THREE.MeshStandardMaterial({ color: '#b9c6ca', metalness: 1, roughness: 0.26 }), 0.6);
  const darkSteel = water(new THREE.MeshStandardMaterial({ color: '#5d7078', metalness: 1, roughness: 0.34 }), 0.6);
  const clamp = new THREE.Group();
  clamp.position.x = -0.78;
  const ring = [[1.17, -0.26], [1.27, -0.26], [1.3, -0.23], [1.3, -0.1], [1.265, -0.07], [1.265, 0.07], [1.3, 0.1], [1.3, 0.23], [1.27, 0.26], [1.17, 0.26]];
  clamp.add(new THREE.Mesh(new THREE.LatheGeometry(ring.map(([r, y]) => new THREE.Vector2(r, y)), 128).rotateZ(-Math.PI / 2), steel));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bolt = add(clamp, cyl(0.075, 0.075, 0.09, 6), darkSteel, 0, Math.cos(a) * 1.29, Math.sin(a) * 1.29);
    bolt.rotation.x = a;
  }
  cable.add(clamp);

  // Galvanised armour wires, wound around a sheath.
  wires(cable, { count: 28, radius: 0.885, wire: 0.096, from: -0.3, to: CUT.armour, pitch: 7.4, material: steel, rand });
  const sheath = water(new THREE.MeshPhysicalMaterial({ color: '#0f6d80', roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 }), 0.5);
  cable.add(new THREE.Mesh(sleeve(-0.3, CUT.sheath, 0.775, 0.57), sheath));

  // Copper conductor, with the weld seam of a real one.
  const copper = water(new THREE.MeshStandardMaterial({ color: '#f0a06c', metalness: 0.92, roughness: 0.3 }), 0.6);
  cable.add(new THREE.Mesh(sleeve(1, CUT.copper, 0.555, 0.49), copper));
  add(cable, box(3.2, 0.03, 0.05, 0.015), copper, 2.7, 0.555, 0);

  // Inner strength strand, wound the other way.
  wires(cable, { count: 16, radius: 0.4, wire: 0.076, from: 2, to: CUT.strand, pitch: -4.6, material: darkSteel, rand, ragged: 0.08 });
  const gel = water(new THREE.MeshPhysicalMaterial({ color: '#dff3f2', roughness: 0.12, transparent: true, opacity: 0.55, clearcoat: 1 }), 0.4);
  cable.add(new THREE.Mesh(sleeve(3, CUT.tube, 0.3, 0.255), gel));
  return cable;
}

const swayGlsl = `
  uniform float uTime;
  vec3 sway(vec3 p, float t, float s) {
    float k = t * t;
    p.y += (sin(uTime * 0.55 + s * 6.0 - t * 3.0) * 0.42 + sin(uTime * 0.31 + s * 11.0) * 0.2) * k;
    p.z += cos(uTime * 0.47 + s * 9.0 - t * 2.4) * 0.45 * k;
    return p;
  }
  float pulse(float t, float s) {
    float a = fract(t * 1.15 - uTime * (0.2 + s * 0.07) + s * 7.3);
    float b = fract(t * 1.15 - uTime * 0.13 + s * 3.1 + 0.4);
    return pow(a, 14.0) * smoothstep(1.0, 0.965, a) * 1.5 + 0.7 * pow(b, 22.0) * smoothstep(1.0, 0.97, b);
  }`;

function buildFibres(time, small) {
  const group = new THREE.Group();
  const rand = seeded(8);
  const count = 24;
  const tips = { position: [], seed: [], color: [] };
  const aqua = new THREE.Color('#5fe3e6');
  const ice = new THREE.Color('#d8fbff');
  const coral = new THREE.Color('#ff9d6e');

  const make = (halo) => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: !halo,
    blending: halo ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uTime: time, uHalo: { value: halo ? 1 : 0 } },
    vertexShader: `attribute float seed; attribute vec3 tint; varying float vT, vS; varying vec3 vN, vV, vC; ${swayGlsl}
      void main(){ vT = uv.x; vS = seed; vC = tint;
        vec4 mv = modelViewMatrix * vec4(sway(position, uv.x, seed), 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uHalo; varying float vT, vS; varying vec3 vN, vV, vC; ${swayGlsl}
      void main(){
        float f = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        float p = pulse(vT, vS);
        float tail = smoothstep(1.0, 0.86, vT);
        if (uHalo > 0.5) { gl_FragColor = vec4(vC, pow(f, 2.6) * (p * 0.55 + 0.035)); }
        else {
          vec3 glass = mix(vec3(0.07, 0.3, 0.36), vec3(0.72, 0.98, 1.0), pow(1.0 - f, 1.8));
          vec3 spec = vec3(1.0) * pow(max(0.0, dot(normalize(vN), normalize(vec3(-0.35, 0.8, 0.5)))), 40.0);
          gl_FragColor = vec4(glass * 0.75 + spec * 0.8 + vC * (0.12 + p * 1.9), 0.62 + p * 0.38 + 0.2 * tail);
        }
        #include <colorspace_fragment>
      }`,
  });
  const core = make(false);
  const halo = make(true);

  for (let i = 0; i < count; i++) {
    const inner = i < 8;
    const a = (i / (inner ? 8 : count - 8)) * Math.PI * 2 + 0.3;
    const r0 = inner ? 0.08 : 0.19;
    const spread = (inner ? 0.9 : 2.15) * (0.75 + rand() * 0.5);
    const reach = 10.8 + rand() * 2.8;
    const at = (x, k) => new THREE.Vector3(x, Math.cos(a) * (r0 + spread * k) + 0.9 * k * k, Math.sin(a) * (r0 + spread * k));
    const curve = new THREE.CatmullRomCurve3([at(4.6, 0), at(CUT.tube, 0), at(7.4, 0.1), at(8.9, 0.36), at(10.4, 0.68), at(reach, 1)]);
    const seed = rand();
    const color = i % 6 === 4 ? coral : i % 3 ? aqua : ice;
    const tube = (radius, sides, material) => {
      const g = new THREE.TubeGeometry(curve, small ? 60 : 110, radius, sides);
      const n = g.attributes.position.count;
      g.setAttribute('seed', new THREE.BufferAttribute(new Float32Array(n).fill(seed), 1));
      g.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, k) => color.toArray()[k % 3]), 3));
      const m = new THREE.Mesh(g, material);
      m.frustumCulled = false;
      group.add(m);
    };
    tube(0.034, 10, core);
    tube(0.15, 10, halo);
    tips.position.push(...curve.getPoint(1).toArray());
    tips.seed.push(seed);
    tips.color.push(...color.toArray());
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tips.position, 3));
  g.setAttribute('seed', new THREE.Float32BufferAttribute(tips.seed, 1));
  g.setAttribute('tint', new THREE.Float32BufferAttribute(tips.color, 3));
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: time },
    vertexShader: `attribute float seed; attribute vec3 tint; varying vec3 vC; varying float vP; ${swayGlsl}
      void main(){ vC = tint; vP = 0.45 + pulse(1.0, seed) * 1.3;
        vec4 mv = modelViewMatrix * vec4(sway(position, 1.0, seed), 1.0);
        gl_PointSize = (150.0 + 170.0 * vP) * 8.0 / -mv.z * 0.42; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC; varying float vP; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0;
      float k = exp(-r * r * 60.0) * 1.2 + exp(-r * 5.5) * 0.55; gl_FragColor = vec4(mix(vC, vec3(1.0), exp(-r * r * 60.0)), k * vP * smoothstep(1.0, 0.6, r)); }`,
  }));
  points.frustumCulled = false;
  group.add(points);
  return group;
}

export function createCable(canvas, { calm = false, manual = false, onTooSlow } = {}) {
  const small = canvas.clientWidth < 720;
  const renderer = createRenderer(canvas, small ? 1.75 : 2);
  renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const time = { value: 4 };
  scene.environment = waterEnvironment(renderer);
  scene.environmentIntensity = 0.85;
  scene.fog = new THREE.FogExp2('#06303f', 0.016);
  const sea = createSea(scene, time, small);
  plankton(scene, time, small ? 160 : 340, [34, 20, 16]);

  const key = new THREE.DirectionalLight('#eafcff', 2.4);
  key.position.set(-3, 9, 6);
  const rim = new THREE.DirectionalLight('#4fc3cf', 1.6);
  rim.position.set(6, -3, -6);
  const glow = new THREE.PointLight('#7ff0f0', 26, 9, 1.8);
  scene.add(key, rim);

  const rig = new THREE.Group();
  const roll = new THREE.Group();
  roll.rotation.x = -0.9;
  roll.add(buildCable(time), buildFibres(time, small));
  glow.position.set(7.2, 0, 0.4);
  rig.add(roll, glow);
  scene.add(rig);

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const drag = { on: false, y: 0, spin: 0 };
  const host = canvas.parentElement;
  const onMove = (e) => {
    if (e.pointerType !== 'touch' && !calm) {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    }
    if (drag.on) {
      drag.spin = (e.clientY - drag.y) * 0.4;
      roll.rotation.x += (e.clientY - drag.y) * 0.006;
      drag.y = e.clientY;
      if (loop.held) frame(0);
    }
  };
  const onDown = (e) => {
    if (e.pointerType === 'touch') return;
    drag.on = true;
    drag.y = e.clientY;
    host.classList.add('dragging');
  };
  const onUp = () => { drag.on = false; host.classList.remove('dragging'); };
  host.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', onUp);

  let scroll = 0;

  function frame(dt) {
    time.value += dt;
    pointer.sx = ease(pointer.sx, pointer.x, 2.2, dt);
    pointer.sy = ease(pointer.sy, pointer.y, 2.2, dt);
    scroll = ease(scroll, calm || manual ? 0 : Math.min(1, window.scrollY / Math.max(1, canvas.clientHeight)), 6, dt);
    if (!drag.on) {
      drag.spin *= Math.exp(-2.2 * dt);
      roll.rotation.x += (0.055 + drag.spin * 0.1) * dt;
    }

    const portrait = camera.aspect < 0.9;
    const mid = !portrait && camera.aspect < 1.35;
    rig.rotation.set(0.12, portrait ? -0.42 : -0.34, portrait ? 0.62 : 0.36);
    rig.position.set((portrait ? -4 : mid ? -2.6 : -2.1), (portrait ? -7.4 : -2.9) + Math.sin(time.value * 0.32) * 0.12, 0);
    const dist = (portrait ? 35 : mid ? 26 : 23) - scroll * 5;
    camera.position.set(pointer.sx * 2.1 + scroll * 3, 0.6 - pointer.sy * 1.3 + scroll * 1.4, dist);
    camera.lookAt(portrait ? 0.2 : 0.4 + scroll * 2.5, scroll * 0.6, 0);
    sea.floor.position.y = portrait ? -9.4 : -5.6;
    sea.uniforms.uClear.value = dist - 7;
    // On phones the light sits further off, so the text over it stays readable.
    sea.uniforms.uSun.value.set(portrait ? 1.1 : 0.74, portrait ? 1.16 : 1.08);
    sea.update(camera);
    renderer.render(scene, camera);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    sea.uniforms.uAspect.value = camera.aspect;
    renderer.getDrawingBufferSize(sea.uniforms.uRes.value);
    camera.updateProjectionMatrix();
    frame(0);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  frame(0);
  const govern = governor(renderer, resize, onTooSlow);
  const loop = manual ? { stop() {}, setPaused() {} } : visibleLoop(canvas, (dt) => { govern(); frame(dt); });

  return {
    render: frame,
    setPaused(next) { loop.held = next; loop.setPaused(next); },
    destroy() {
      loop.stop();
      observer.disconnect();
      host.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dispose(scene, renderer);
    },
  };
}
