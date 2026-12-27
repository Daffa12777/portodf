import * as THREE from 'three';
import { mat, add, box, cyl, dispose, seeded, smooth, visibleLoop } from './kit';

const GATES = [-1.9, 1.1, 4.1];
const START = -7.1;
const END = 7.1;
const TAMPER = -4.5;

const colors = { idle: '#e9ece6', pass: '#3f9b63', fail: '#c4344a' };
const looks = {
  light: { floor: '#a5c47e', hemi: 1.7, sun: 2.6, sunColor: '#ffe6bd', sky: '#e8f5f8', ground: '#a8c19f' },
  dark: { floor: '#4f7d58', hemi: 1, sun: 1.7, sunColor: '#bcd4f0', sky: '#7fa3bd', ground: '#1c3a35' },
};

export function createGates(canvas, { theme, still, onStep }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.position.set(-6, 11, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 1, far: 30 });
  sun.shadow.normalBias = 0.03;
  sun.shadow.bias = -0.0005;
  scene.add(hemi, sun);

  const floor = mat('#a5c47e', { roughness: 1 });
  const track = mat('#e9dcb8');
  const leaf = mat('#2f6d74');
  add(scene, box(18.4, 0.6, 6.4, 0.28), floor, 0, -0.4, -0.3);
  add(scene, box(15.6, 0.1, 1.1, 0.05), track, 0, -0.06, 0);

  // Tea bushes and two trees, so this belongs to the same valley as the hero.
  const rand = seeded(4);
  const greens = ['#4d8a48', '#5b9a4e', '#6aa857'].map((v) => new THREE.Color(v));
  const spots = [];
  for (const [z, from, to] of [[-2.9, -8.4, 8.5], [-2.2, -5.6, 5.7], [2.25, -8.4, 8.5]]) {
    for (let x = from; x < to; x += 0.56) spots.push([x, z + Math.sin(x * 0.7) * 0.1]);
  }
  const bushes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.42, 2), mat('#ffffff', { roughness: 0.95 }), spots.length);
  const o = new THREE.Object3D();
  spots.forEach(([x, z], i) => {
    const s = 0.85 + rand() * 0.3;
    o.position.set(x, 0, z);
    o.scale.set(s, s * 0.85, s);
    o.updateMatrix();
    bushes.setMatrixAt(i, o.matrix);
    bushes.setColorAt(i, greens[Math.floor(rand() * 3)]);
  });
  bushes.castShadow = bushes.receiveShadow = true;
  scene.add(bushes);
  const crown = mat('#2f6b47', { roughness: 1 });
  for (const [x, s] of [[-3.6, 1], [6.1, 0.8]]) {
    add(scene, cyl(0.06, 0.1, 1.9 * s, 8), mat('#7b6249'), x, 0.8 * s, -2.55);
    [[0, 1.95, 0, 0.72], [0.55, 2.15, 0.1, 0.45], [-0.5, 2.25, -0.05, 0.42]].forEach(([dx, y, dz, q]) => {
      add(scene, new THREE.IcosahedronGeometry(q * s, 3), crown, x + dx * s, y * s, -2.55 + dz).scale.y = 0.78;
    });
  }

  // Sender and receiver
  const post = (x, color) => {
    const g = new THREE.Group();
    g.position.x = x;
    add(g, box(1.5, 0.34, 1.9, 0.14), color, 0, 0.05, 0);
    add(g, box(1.25, 1.15, 0.36, 0.14), color, 0, 0.85, -0.75);
    add(g, box(0.95, 0.72, 0.06, 0.05), mat('#17302a', { roughness: 0.35 }), 0, 0.93, -0.56);
    scene.add(g);
  };
  post(START, leaf);
  post(END, leaf);

  const gates = GATES.map((x) => {
    const skin = mat(colors.idle, { roughness: 0.6 });
    const g = new THREE.Group();
    g.position.x = x;
    const arch = new THREE.TorusGeometry(1.02, 0.15, 18, 48, Math.PI);
    add(g, arch, skin, 0, 0.62, 0).rotation.y = Math.PI / 2;
    for (const z of [-1.02, 1.02]) add(g, cyl(0.15, 0.15, 0.66, 20), skin, 0, 0.32, z);
    const bar = add(g, box(0.1, 0.62, 1.7, 0.05), skin, 0, 0.5, 0);
    scene.add(g);
    return { skin, bar, open: 0, color: new THREE.Color(colors.idle), target: new THREE.Color(colors.idle), opening: 0 };
  });

  const paper = mat('#ffffff', { roughness: 0.7 });
  const seal = mat('#3f9b63', { roughness: 0.45 });
  const packet = new THREE.Group();
  add(packet, box(0.95, 0.62, 0.2, 0.08), paper);
  const flap = new THREE.Shape();
  flap.moveTo(-0.42, 0.26);
  flap.lineTo(0, -0.06);
  flap.lineTo(0.42, 0.26);
  flap.closePath();
  const flapMesh = add(packet, new THREE.ExtrudeGeometry(flap, { depth: 0.025, bevelEnabled: false }), mat('#dfe5df'), 0, 0, 0.1);
  flapMesh.castShadow = false;
  add(packet, new THREE.SphereGeometry(0.12, 24, 16), seal, 0, -0.05, 0.13);
  packet.position.set(START, 0.85, 0.1);
  scene.add(packet);

  const paint = (name) => {
    const l = looks[name];
    floor.color.set(l.floor);
    hemi.color.set(l.sky);
    hemi.groundColor.set(l.ground);
    hemi.intensity = l.hemi;
    sun.color.set(l.sunColor);
    sun.intensity = l.sun;
  };
  paint(theme);

  let run = null;
  let time = 0;
  const pointer = { x: 0, s: 0 };
  const onPointer = (e) => { if (e.pointerType !== 'touch') pointer.x = e.clientX / window.innerWidth - 0.5; };
  window.addEventListener('pointermove', onPointer, { passive: true });

  const setGate = (i, state) => {
    gates[i].target.set(colors[state]);
    gates[i].opening = state === 'pass' ? 1 : 0;
  };

  function begin(job) {
    run = { ...job, x: START, wait: 0.35, next: 0, phase: 'move', t: 0 };
    gates.forEach((_, i) => setGate(i, 'idle'));
    paper.color.set('#ffffff');
    seal.color.set(colors.pass);
    packet.rotation.set(0, 0, 0);
    onStep({ type: 'start', job });
  }

  function advance(dt) {
    if (!run) return;
    if (run.wait > 0) { run.wait -= dt; return; }
    run.t += dt;
    if (run.phase === 'move') {
      const stop = run.next < 3 ? GATES[run.next] - 1.05 : END;
      const near = Math.min(1, Math.abs(stop - run.x) / 0.8 + 0.18);
      run.x = Math.min(stop, run.x + dt * 4.1 * near);
      if (run.tampered && run.x > TAMPER) paper.color.lerp(new THREE.Color('#f0a13a'), Math.min(1, dt * 9));
      if (run.x >= stop - 0.01) {
        if (run.next === 3) {
          run.phase = 'done';
          onStep({ type: 'accepted', job: run.job });
          const queued = run.then;
          if (queued) setTimeout(() => begin(queued), 900);
        } else if (run.failedAt === run.next) {
          setGate(run.next, 'fail');
          seal.color.set(colors.fail);
          onStep({ type: 'rejected', gate: run.next });
          run.phase = 'fall';
          run.t = 0;
          run.from = run.x;
        } else {
          setGate(run.next, 'pass');
          onStep({ type: 'passed', gate: run.next });
          run.next += 1;
          run.wait = 0.32;
        }
      }
    } else if (run.phase === 'fall') {
      // Bounce back off the gate and settle flat on the track.
      const k = Math.min(1, run.t / 0.95);
      run.x = run.from - 0.95 * (1 - (1 - k) ** 2);
      packet.position.y = 0.85 + Math.sin(k * Math.PI) * 0.75 - 0.72 * smooth(0.45, 1, k);
      packet.rotation.x = -Math.PI / 2 * smooth(0.2, 1, k);
      packet.rotation.z = 0.5 * smooth(0, 1, k);
      if (k === 1) run.phase = 'done';
    }
  }

  function frame(dt) {
    time += dt;
    advance(dt);
    packet.position.x = run ? run.x : START;
    if (!run || run.phase === 'move') {
      packet.position.y = 0.85 + Math.sin(time * 2.6) * 0.045;
      packet.rotation.y = Math.sin(time * 1.4) * 0.12;
    }
    gates.forEach((g) => {
      g.color.lerp(g.target, Math.min(1, dt * 10));
      g.skin.color.copy(g.color);
      g.open += (g.opening - g.open) * Math.min(1, dt * 9);
      g.bar.position.y = 0.5 - g.open * 0.95;
    });
    pointer.s += (pointer.x - pointer.s) * Math.min(1, dt * 2.5);
    // Narrow screens follow the packet, wide screens show the whole track.
    const wide = camera.aspect > 1.5;
    const target = wide ? 0 : THREE.MathUtils.clamp(packet.position.x, -5, 5);
    follow += (target - follow) * Math.min(1, dt * 3.5 || 1);
    const dist = wide ? Math.max(19.5, 47 / camera.aspect) : 14;
    camera.position.set(follow + (wide ? -2.2 : -2) + pointer.s * 3, dist * 0.38, dist * 0.92);
    camera.lookAt(follow, 0.45, -0.3);
    renderer.render(scene, camera);
  }
  let follow = -5;

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (still) frame(0);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  frame(0);
  const stop = still ? () => {} : visibleLoop(canvas, frame);

  // With reduced motion, jump straight to the outcome.
  function settle(job) {
    begin(job);
    while (run.phase !== 'done') { run.wait = 0; advance(0.05); }
    for (let i = 0; i < 20; i++) frame(0.05);
    if (job.then) settle(job.then);
  }

  return {
    play: (job) => (still ? settle({ ...job }) : begin(job)),
    setTheme(name) { paint(name); if (still) frame(0); },
    destroy() {
      run = null;
      stop();
      observer.disconnect();
      window.removeEventListener('pointermove', onPointer);
      dispose(scene, renderer);
    },
  };
}
