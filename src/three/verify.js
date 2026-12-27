import * as THREE from 'three';
import {
  add, box, canvasTexture, createRenderer, cyl, dispose, ease, governor, plankton, smooth, underwater, visibleLoop, waterBackdrop, waterEnvironment,
} from './kit';

// The HMAC project as a test bench: sender, glass conduit with three scanners, receiver.
// Every bar in the two crowns is one byte of a real HMAC-SHA256 tag.
const SENDER = -7.6;
const RECEIVER = 7.6;
const GATES = [-0.9, 1.6, 4.1];
const TAP = -3.7;
const AXIS = 1.25;
const TUBE = 0.74;
const NAMES = ['TAG', 'AGE', 'NONCE'];

const tone = {
  idle: new THREE.Color('#2f7f8d'),
  scan: new THREE.Color('#bff8ff'),
  pass: new THREE.Color('#3fe0b8'),
  fail: new THREE.Color('#ff5a4d'),
  amber: new THREE.Color('#ffae4a'),
  tile: new THREE.Color('#a9dfe6'),
};
const font = (size, weight = 600) => `${weight} ${size}px "Instrument Sans Variable", Arial, sans-serif`;
const glow = (color, power = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) });

function repeat(parent, geometry, material, places) {
  const mesh = new THREE.InstancedMesh(geometry, material, places.length);
  const o = new THREE.Object3D();
  places.forEach(([x, y, z, rx = 0, ry = 0, rz = 0], i) => {
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function createVerify(canvas, { still, onStep }) {
  const small = canvas.clientWidth < 720;
  const renderer = createRenderer(canvas, small ? 1.75 : 2);
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 90);
  const time = { value: 3 };
  scene.environment = waterEnvironment(renderer);
  scene.environmentIntensity = 0.8;
  scene.fog = new THREE.FogExp2('#04222e', 0.012);
  const backdrop = waterBackdrop(scene, time, { glow: [0.5, 1.12], power: 0.85 });
  plankton(scene, time, small ? 70 : 150, [26, 9, 9], 18);

  const key = new THREE.DirectionalLight('#f0fdff', 2.7);
  key.position.set(-5, 12, 8);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 7, bottom: -7, near: 1, far: 32 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight('#46bccb', 2);
  rim.position.set(5, 4, -9);
  const packetLight = new THREE.PointLight('#9ff6ff', 5, 4, 1.8);
  scene.add(key, rim, packetLight);

  const water = (m, s) => underwater(m, time, s, 0.17);
  const alloy = water(new THREE.MeshStandardMaterial({ color: '#c3d0d3', metalness: 1, roughness: 0.27 }), 0.4);
  const dark = water(new THREE.MeshStandardMaterial({ color: '#24414c', metalness: 0.85, roughness: 0.38 }), 0.35);
  const shell = water(new THREE.MeshPhysicalMaterial({ color: '#dfe9ea', metalness: 0.1, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25 }), 0.35);
  const black = new THREE.MeshStandardMaterial({ color: '#081318', metalness: 0.4, roughness: 0.5 });
  const copper = new THREE.MeshStandardMaterial({ color: '#f0a06c', metalness: 0.95, roughness: 0.28 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#c9f5f8', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.13, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.4, side: THREE.DoubleSide, depthWrite: false,
  });

  // Seabed: a dark plate that only shows light and shadow, fading out at the edges.
  const fade = canvasTexture(512, 256, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.55, '#999');
    g.addColorStop(1, '#000');
    c.setTransform(1, 0, 0, h / w, 0, 0);
    c.translate(0, (w * w / h - h) / 2 - (w * w / h - w) / 2);
    c.fillStyle = '#000';
    c.fillRect(-w, -w, w * 3, w * 4);
    c.setTransform(1, 0, 0, h / w, 0, 0);
    const k = c.createRadialGradient(w / 2, w / 2, 10, w / 2, w / 2, w / 2);
    k.addColorStop(0, '#fff');
    k.addColorStop(0.5, '#888');
    k.addColorStop(1, '#000');
    c.fillStyle = k;
    c.fillRect(0, 0, w, w);
  });
  fade.colorSpace = THREE.NoColorSpace;
  const floor = add(scene, new THREE.PlaneGeometry(44, 22).rotateX(-Math.PI / 2), underwater(new THREE.MeshStandardMaterial({ color: '#0b3a48', roughness: 0.75, metalness: 0.1, transparent: true, alphaMap: fade }), time, 0.32, 0.11), 0, -0.78, 0);
  floor.receiveShadow = true;

  const bench = new THREE.Group();
  scene.add(bench);

  // Machined rail with a copper bus, a cable channel and evenly spaced bolts.
  add(bench, box(17.6, 0.34, 2.3, 0.09), dark, 0, -0.42, 0);
  add(bench, box(17.2, 0.12, 1.9, 0.05), alloy, 0, -0.22, 0);
  add(bench, box(10.4, 0.05, 0.34, 0.02), black, 0.1, -0.155, 0.42);
  const bus = glow('#5fe3e6', 0.7);
  add(bench, box(10.3, 0.02, 0.05, 0.01), bus, 0.1, -0.125, 0.42);
  add(bench, box(10.4, 0.05, 0.1, 0.02), copper, 0.1, -0.14, -0.55);
  add(bench, box(10.4, 0.05, 0.1, 0.02), copper, 0.1, -0.14, -0.75);
  const bolts = [];
  for (let x = -5; x <= 5.4; x += 0.8) for (const z of [-0.88, 0.88]) bolts.push([x, -0.14, z]);
  repeat(bench, cyl(0.055, 0.055, 0.07, 6), dark, bolts);
  const ribs = [];
  for (let x = -8.5; x <= 8.55; x += 0.17) ribs.push([x, -0.42, 1.16]);
  repeat(bench, box(0.06, 0.22, 0.06, 0.01), alloy, ribs);
  repeat(bench, cyl(0.24, 0.3, 0.18, 32), black, [[-7.6, -0.68, 0.75], [-7.6, -0.68, -0.75], [7.6, -0.68, 0.75], [7.6, -0.68, -0.75], [0, -0.68, 0.75], [0, -0.68, -0.75]]);

  // Glass conduit
  const start = SENDER + 1.35;
  const end = RECEIVER - 1.35;
  const mid = (start + end) / 2;
  const tube = add(bench, cyl(TUBE, TUBE, end - start, 72).rotateZ(Math.PI / 2), glass, mid, AXIS, 0);
  tube.geometry.dispose();
  tube.geometry = new THREE.CylinderGeometry(TUBE, TUBE, end - start, 72, 1, true).rotateZ(Math.PI / 2);
  tube.renderOrder = 5;
  const streakMat = new THREE.MeshBasicMaterial({ color: '#dffcff', transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [a, w] of [[0.95, 0.05], [1.25, 0.018], [2.5, 0.03]]) {
    const s = add(bench, new THREE.CylinderGeometry(TUBE + 0.004, TUBE + 0.004, end - start - 0.3, 6, 1, true, Math.PI / 2 - a, w * 2).rotateZ(Math.PI / 2), streakMat, mid, AXIS, 0);
    s.renderOrder = 6;
  }
  const collar = (x, w = 0.2, r = TUBE + 0.14) => {
    const g = new THREE.LatheGeometry([[TUBE + 0.005, -w / 2], [r - 0.03, -w / 2], [r, -w / 2 + 0.03], [r, w / 2 - 0.03], [r - 0.03, w / 2], [TUBE + 0.005, w / 2]].map(([a, b]) => new THREE.Vector2(a, b)), 72).rotateZ(-Math.PI / 2);
    const m = add(bench, g, alloy, x, AXIS, 0);
    m.castShadow = true;
    const n = 12;
    repeat(bench, cyl(0.032, 0.032, 0.03, 6).rotateZ(Math.PI / 2), dark, Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return [x + w / 2 + 0.01, AXIS + Math.cos(a) * (TUBE + 0.075), Math.sin(a) * (TUBE + 0.075)];
    }));
  };
  collar(start + 0.1, 0.24, TUBE + 0.18);
  collar(end - 0.1, 0.24, TUBE + 0.18);
  collar(TAP - 0.75);

  // Sender and receiver cabinets
  const station = (x, side, title, address) => {
    const g = new THREE.Group();
    g.position.set(x, 0, 0);
    bench.add(g);
    const body = add(g, box(2.3, 2.25, 2.1, 0.16, 6), shell, 0, 0.98, 0);
    add(g, box(2.36, 0.1, 2.16, 0.05), dark, 0, 0.12, 0);
    add(g, box(2.36, 0.035, 2.16, 0.015), dark, 0, 1.72, 0);
    add(g, box(2.02, 1.38, 0.06, 0.07), black, 0, 0.92, 1.045);
    const screen = canvasTexture(768, 512, () => {});
    const face = add(g, new THREE.PlaneGeometry(1.9, 1.27), new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }), 0, 0.92, 1.082);
    face.castShadow = false;
    // Vents on the outer side, ports and status lights along the top edge
    const vents = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) vents.push([side * 1.152, 0.45 + i * 0.13, -0.42 + j * 0.84]);
    repeat(g, box(0.02, 0.05, 0.62, 0.01), black, vents);
    repeat(g, box(0.17, 0.11, 0.03, 0.02), black, Array.from({ length: 4 }, (_, i) => [-0.78 + i * 0.25, 1.9, 1.05]));
    const lamps = Array.from({ length: 5 }, (_, i) => add(g, new THREE.SphereGeometry(0.028, 12, 8), glow('#5fe3e6'), 0.36 + i * 0.12, 1.9, 1.05));
    // Port into the conduit
    add(g, cyl(0.98, 0.98, 0.12, 64).rotateZ(Math.PI / 2), dark, -side * 1.16, AXIS, 0);
    add(g, cyl(0.86, 0.94, 0.12, 64).rotateZ(Math.PI / 2), alloy, -side * 1.24, AXIS, 0);
    // Crown: one bar per byte of the tag
    const crown = new THREE.Group();
    crown.position.y = 2.1;
    add(crown, cyl(1.02, 1.08, 0.12, 72), dark, 0, 0.04, 0);
    add(crown, cyl(0.96, 0.96, 0.05, 72), alloy, 0, 0.12, 0);
    add(crown, cyl(0.52, 0.56, 0.16, 48), dark, 0, 0.16, 0);
    add(crown, new THREE.TorusGeometry(0.44, 0.012, 8, 64).rotateX(Math.PI / 2), glow('#5fe3e6'), 0, 0.245, 0);
    const bars = new THREE.InstancedMesh(box(0.1, 1, 0.13, 0.03), new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0.15, roughness: 0.3 }), 32);
    bars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    bars.castShadow = true;
    bars.frustumCulled = false;
    crown.add(bars);
    g.add(crown);
    g.traverse((m) => { if (m.isMesh && m !== face) { m.castShadow = true; m.receiveShadow = true; } });
    body.castShadow = true;
    return {
      crown, bars, lamps, screen, title, address,
      now: new Float32Array(32).fill(0.05), goal: new Float32Array(32).fill(0.05),
      tint: Array.from({ length: 32 }, () => new THREE.Color('#1c5663')), aim: Array.from({ length: 32 }, () => new THREE.Color('#1c5663')),
    };
  };
  const sender = station(SENDER, -1, 'Sender', '192.168.1.10');
  const receiver = station(RECEIVER, 1, 'Receiver', '192.168.1.20');

  const show = (s, message, status, color = '#8ff0ea') => s.screen.redraw((c, w, h) => {
    c.fillStyle = '#06151b';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,220,230,0.08)';
    for (let y = 0; y < h; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#e8fbfc';
    c.font = font(62);
    c.fillText(s.title, 52, 104);
    c.fillStyle = '#78a7b0';
    c.font = font(38, 500);
    c.fillText(s.address, 52, 160);
    c.fillStyle = 'rgba(120,220,230,0.25)';
    c.fillRect(52, 200, w - 104, 2);
    c.fillStyle = '#d6f3f5';
    c.font = font(44, 500);
    const words = message.split(' ');
    const lines = message ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : [''];
    lines.forEach((l, i) => c.fillText(l, 52, 276 + i * 58));
    c.fillStyle = color;
    c.font = font(46);
    c.fillText(status, 52, h - 52);
  });
  show(sender, '', 'Ready');
  show(receiver, '', 'Listening on 5000');

  const setBars = (s, tag, compare) => {
    for (let i = 0; i < 32; i++) {
      const byte = tag ? parseInt(tag.substr(i * 2, 2), 16) : 0;
      s.goal[i] = tag ? 0.14 + (byte / 255) * 1.15 : 0.05;
      const bad = compare && tag && compare.substr(i * 2, 2) !== tag.substr(i * 2, 2);
      s.aim[i].set(tag ? (bad ? '#ff5a4d' : '#46cfd3') : '#1c5663');
      if (tag && !bad) s.aim[i].lerp(new THREE.Color('#e6feff'), (byte / 255) * 0.45);
    }
  };

  // Scanners around the conduit
  const gates = GATES.map((x, index) => {
    const g = new THREE.Group();
    g.position.set(x, AXIS, 0);
    bench.add(g);
    const profile = [[0.98, -0.2], [1.2, -0.2], [1.25, -0.15], [1.25, -0.07], [1.2, -0.05], [1.2, 0.05], [1.25, 0.07], [1.25, 0.15], [1.2, 0.2], [0.98, 0.2], [0.94, 0.15], [0.94, -0.15], [0.98, -0.2]];
    add(g, new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 96).rotateZ(-Math.PI / 2), shell);
    const light = glow('#2f7f8d');
    add(g, new THREE.TorusGeometry(1.205, 0.022, 10, 96).rotateY(Math.PI / 2), light);
    for (const s of [-0.205, 0.205]) add(g, new THREE.TorusGeometry(1.09, 0.018, 8, 96).rotateY(Math.PI / 2), light, s);
    // Rotor: sensor heads that spin around the glass while scanning
    const rotor = new THREE.Group();
    const n = 9;
    repeat(rotor, box(0.24, 0.11, 0.2, 0.03), dark, Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return [0, Math.cos(a) * 0.88, Math.sin(a) * 0.88, a];
    }));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      add(rotor, new THREE.SphereGeometry(0.028, 10, 8), light, 0, Math.cos(a) * 0.81, Math.sin(a) * 0.81);
    }
    g.add(rotor);
    // Light sheet inside the glass
    const sheet = add(g, new THREE.CircleGeometry(TUBE - 0.02, 64).rotateY(Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uTime: time, uColor: { value: new THREE.Color('#bff8ff') }, uPower: { value: 0 }, uSolid: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime, uPower, uSolid; uniform vec3 uColor;
        void main(){ float r = length(vUv) * 2.0; float a = atan(vUv.y, vUv.x);
          float sweep = pow(fract(a / 6.2831 - uTime * 0.9), 5.0);
          float rings = 0.5 + 0.5 * sin(r * 42.0 - uTime * 7.0);
          float hex = max(rings * 0.22, sweep * 0.8);
          float v = mix(hex, 0.42 + 0.16 * rings, uSolid) + smoothstep(0.86, 1.0, r) * 0.5;
          gl_FragColor = vec4(uColor * v * uPower, v * uPower); }`,
    }));
    sheet.renderOrder = 4;
    // Pedestal and name plate
    add(bench, box(0.34, 0.62, 1.1, 0.06), dark, x, -0.02, 0);
    add(bench, box(0.62, 0.12, 1.5, 0.04), alloy, x, -0.12, 0);
    const plate = add(bench, new THREE.PlaneGeometry(0.98, 0.3), new THREE.MeshBasicMaterial({
      transparent: true, toneMapped: false,
      map: canvasTexture(392, 120, (c, w, h) => { c.fillStyle = '#e9fbfc'; c.font = font(74); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NAMES[index], w / 2, h / 2 + 4); }),
    }), x, 2.78, 0);
    plate.renderOrder = 8;
    g.traverse((m) => { if (m.isMesh && m !== sheet) { m.castShadow = true; m.receiveShadow = true; } });
    return { light, rotor, sheet, plate, state: 'idle', spin: 0.25, color: tone.idle.clone(), power: 0, solid: 0 };
  });

  // The tap: a clamp that lowers onto the line when someone tampers with the message
  const tap = new THREE.Group();
  tap.position.set(TAP, 5.2, 0);
  bench.add(tap);
  add(tap, cyl(0.07, 0.07, 3.4, 20), alloy, 0, 2.6, 0);
  add(tap, box(0.62, 0.42, 0.62, 0.08), dark, 0, 1.12, 0);
  add(tap, box(0.66, 0.05, 0.66, 0.02), alloy, 0, 1.12, 0);
  const tapLight = glow('#ffae4a', 1.2);
  add(tap, box(0.3, 0.05, 0.02, 0.01), tapLight, 0, 1.2, 0.32);
  for (const s of [-1, 1]) {
    const arm = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 1, 0.2], [0, 0.72, 0.72], [0, 0.1, 0.98], [0, -0.42, 0.82]].map(([x, y, z]) => new THREE.Vector3(x, y, z * s))), 32, 0.06, 12);
    add(tap, arm, alloy);
    add(tap, new THREE.SphereGeometry(0.085, 20, 14), dark, 0, -0.42, 0.82 * s);
  }
  add(tap, new THREE.ConeGeometry(0.09, 0.34, 24).rotateX(Math.PI), copper, 0, 0.8, 0);
  const beam = add(tap, cyl(0.02, 0.05, 0.75, 16), new THREE.MeshBasicMaterial({ color: '#ffc27a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0.3, 0);
  tap.traverse((m) => { if (m.isMesh && m !== beam) m.castShadow = true; });

  // Delay dial: a sweep around the glass while a packet is held back
  const dial = add(bench, new THREE.TorusGeometry(TUBE + 0.12, 0.028, 10, 90, Math.PI * 2).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffae4a', transparent: true, opacity: 0, depthWrite: false }), TAP, AXIS, 0);
  const dialCount = dial.geometry.index.count;

  // The packet: 25 characters on tiles, wrapped by the 32 bytes of its tag
  const packet = new THREE.Group();
  bench.add(packet);
  const tileGeo = box(0.15, 0.15, 0.1, 0.03, 3);
  const tiles = Array.from({ length: 25 }, (_, i) => {
    const holder = new THREE.Group();
    holder.position.set((i % 5) * 0.185 - 0.37, 0.37 - Math.floor(i / 5) * 0.185, 0);
    const skin = new THREE.MeshPhysicalMaterial({ color: tone.tile, emissive: '#3aa9b4', emissiveIntensity: 0.16, roughness: 0.25, clearcoat: 0.8 });
    const block = add(holder, tileGeo, skin);
    block.castShadow = true;
    const map = canvasTexture(64, 64, () => {});
    add(holder, new THREE.PlaneGeometry(0.13, 0.13), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }), 0, 0, 0.053);
    packet.add(holder);
    return { holder, skin, map, home: holder.position.clone(), char: '' };
  });
  const setChar = (tile, char) => {
    if (tile.char === char) return;
    tile.char = char;
    tile.map.redraw((c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#052028';
      c.font = font(46, 700);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(char, w / 2, h / 2 + 2);
    });
  };
  const orbit = new THREE.Group();
  packet.add(orbit);
  const beadMat = new THREE.MeshBasicMaterial({ color: tone.pass });
  const beads = new THREE.InstancedMesh(box(0.05, 0.05, 0.05, 0.012, 2), beadMat, 32);
  const o = new THREE.Object3D();
  orbit.add(beads);
  const halo = add(packet, new THREE.PlaneGeometry(2.6, 2.6), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uColor: { value: new THREE.Color('#5fe3e6') }, uPower: { value: 0.3 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 uColor; uniform float uPower; void main(){ float r = length(vUv) * 2.0; gl_FragColor = vec4(uColor, uPower * exp(-r * 4.2) * smoothstep(1.0, 0.5, r)); }',
  }), 0, 0, -0.2);
  halo.renderOrder = 3;

  let run = null;
  let burst = 0;
  let burstGoal = 0;
  let follow = -4;
  let close = 0;
  let tapDown = 0;
  let hold = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  function begin(job) {
    run = { ...job, x: SENDER, speed: 0, next: 0, phase: 'load', t: 0, changed: false };
    burst = burstGoal = 0;
    hold = 0;
    gates.forEach((g) => { g.state = 'idle'; });
    tiles.forEach((tile, i) => { setChar(tile, job.message[i] ?? ''); tile.skin.color.copy(tone.tile); tile.skin.emissive.set('#3aa9b4'); });
    beadMat.color.copy(tone.pass);
    setBars(sender, job.sent);
    setBars(receiver, null);
    show(sender, job.message, job.repeat ? 'Same packet again' : 'Tag created');
    show(receiver, '', 'Listening on 5000');
    onStep({ type: 'start' });
  }

  const go = (phase) => { run.phase = phase; run.t = 0; };

  function advance(dt) {
    if (!run || run.phase === 'done') return;
    run.t += dt;
    const travel = (target) => {
      const gap = target - run.x;
      run.speed = ease(run.speed, Math.min(4.6, gap * 2.6 + 0.12), 5, dt);
      run.x = Math.min(target, run.x + run.speed * dt);
      return gap < 0.02;
    };
    if (run.phase === 'load' && run.t > 0.9) go(run.tampered || run.late ? 'toTap' : 'move');
    else if (run.phase === 'toTap') { if (travel(TAP)) go(run.tampered ? 'tamper' : 'wait'); }
    else if (run.phase === 'tamper') {
      if (run.t > 1.15 && !run.changed) {
        run.changed = true;
        [...run.received].forEach((char, i) => {
          if (char === run.message[i]) return;
          setChar(tiles[i], char);
          tiles[i].skin.color.copy(tone.amber);
          tiles[i].skin.emissive.set('#ff7a1a');
        });
      }
      if (run.t > 2) go('move');
    } else if (run.phase === 'wait') {
      hold = Math.min(1, run.t / 2.1);
      if (run.t > 2.4) go('move');
    } else if (run.phase === 'move') {
      const last = run.next === 3;
      if (travel(last ? RECEIVER : GATES[run.next])) {
        if (last) {
          setBars(receiver, run.computed, run.sent);
          show(receiver, run.received, 'Accepted', '#3fe0b8');
          onStep({ type: 'accepted' });
          go('done');
          const queued = run.then;
          if (queued && !still) setTimeout(() => { if (run) begin(queued); }, 1500);
        } else {
          gates[run.next].state = 'scan';
          if (run.next === 0) {
            setBars(receiver, run.computed, run.sent);
            show(receiver, run.received, 'Computing tag');
          }
          go('scan');
        }
      }
    } else if (run.phase === 'scan' && run.t > 1.05) {
      const ok = run.failedAt !== run.next;
      gates[run.next].state = ok ? 'pass' : 'fail';
      onStep({ type: ok ? 'passed' : 'rejected', gate: run.next });
      if (ok) { run.next += 1; run.speed = 0; go('move'); } else {
        show(receiver, run.received, ['Tags differ', 'Too old', 'Nonce already used'][run.next], '#ff7a6b');
        beadMat.color.copy(tone.fail);
        burstGoal = 1;
        go('reject');
      }
    } else if (run.phase === 'reject') {
      run.x -= dt * 0.9 * Math.exp(-run.t * 1.6);
      if (run.t > 2.4) go('done');
    }
  }

  function frame(dt) {
    time.value += dt;
    const t = time.value;
    advance(dt);
    burst = ease(burst, burstGoal, 2.6, dt);
    tapDown = ease(tapDown, run && ((run.phase === 'toTap' && run.tampered && run.x > TAP - 2.4) || run.phase === 'tamper') ? 1 : 0, 4.5, dt);
    tap.position.y = AXIS + 4.6 * (1 - tapDown);
    tap.visible = tapDown > 0.01;
    beam.material.opacity = run?.phase === 'tamper' && run.t > 0.45 && run.t < 1.6 ? 0.55 + 0.35 * Math.sin(t * 40) : 0;
    dial.material.opacity = ease(dial.material.opacity, run?.phase === 'wait' ? 1 : 0, 6, dt);
    dial.visible = dial.material.opacity > 0.01;
    dial.geometry.setDrawRange(0, Math.max(0, Math.floor((hold * dialCount) / 60) * 60));

    // Packet
    const x = run ? run.x : SENDER;
    const inside = smooth(SENDER + 1, SENDER + 1.7, x) * (1 - smooth(RECEIVER - 1.7, RECEIVER - 1, x));
    packet.visible = inside > 0.01;
    packet.position.set(x, AXIS + Math.sin(t * 1.7) * 0.02, 0);
    packet.scale.setScalar(0.35 + 0.65 * inside);
    packet.rotation.y = -0.16 + Math.sin(t * 0.8) * 0.1;
    tiles.forEach((tile, i) => {
      const w = Math.sin(t * 2.1 + i * 0.7);
      const a = i * 2.4;
      tile.holder.position.set(
        tile.home.x + Math.cos(a) * 0.13 * burst,
        tile.home.y + Math.sin(a) * 0.12 * burst,
        w * 0.022 + Math.sin(i * 5.1) * 0.24 * burst,
      );
      tile.holder.rotation.set(Math.sin(i * 3.3) * 0.9 * burst, Math.cos(i * 2.7) * 0.9 * burst, Math.sin(i) * 0.5 * burst);
    });
    orbit.rotation.x = t * 0.55;
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const r = 0.64 + 0.05 * burst * Math.sin(i * 7);
      o.position.set(Math.sin(a * 4 + t * 1.2) * 0.035 + burst * Math.sin(i * 2.2) * 0.2, Math.cos(a) * r, Math.sin(a) * r);
      o.rotation.set(-a, 0, 0);
      o.updateMatrix();
      beads.setMatrixAt(i, o.matrix);
    }
    beads.instanceMatrix.needsUpdate = true;
    halo.material.uniforms.uColor.value.copy(beadMat.color).lerp(tone.scan, burstGoal ? 0 : 0.5);
    halo.quaternion.copy(packet.quaternion).invert();
    packetLight.position.set(x, AXIS + 0.1, 0.5);
    packetLight.color.copy(halo.material.uniforms.uColor.value);
    packetLight.intensity = 2.6 * inside;

    gates.forEach((g) => {
      g.color.lerp(tone[g.state], 1 - Math.exp(-7 * dt));
      g.light.color.copy(g.color).multiplyScalar(g.state === 'idle' ? 0.8 : 1.35);
      g.spin = ease(g.spin, { idle: 0.25, scan: 7.5, pass: 0.7, fail: 0 }[g.state], 4, dt);
      g.rotor.rotation.x += g.spin * dt;
      g.power = ease(g.power, { idle: 0, scan: 0.75, pass: 0.16, fail: 0.95 }[g.state], 6, dt);
      g.solid = ease(g.solid, g.state === 'fail' ? 1 : 0, 6, dt);
      g.sheet.material.uniforms.uColor.value.copy(g.color);
      g.sheet.material.uniforms.uPower.value = g.power;
      g.sheet.material.uniforms.uSolid.value = g.solid;
      g.plate.material.color.set('#8fb6bd').lerp(g.color, g.state === 'idle' ? 0 : 0.85);
    });

    [sender, receiver].forEach((s, k) => {
      s.crown.rotation.y = t * 0.16 * (k ? -1 : 1);
      for (let i = 0; i < 32; i++) {
        s.now[i] = ease(s.now[i], s.goal[i], 3.2 + (i % 7) * 0.7, dt);
        s.tint[i].lerp(s.aim[i], 1 - Math.exp(-4 * dt));
        const a = (i / 32) * Math.PI * 2;
        const height = s.now[i] * (1 + 0.025 * Math.sin(t * 2.4 + i));
        o.position.set(Math.cos(a) * 0.78, 0.15 + height / 2, Math.sin(a) * 0.78);
        o.rotation.set(0, -a, 0);
        o.scale.set(1, height, 1);
        o.updateMatrix();
        s.bars.setMatrixAt(i, o.matrix);
        s.bars.setColorAt(i, s.tint[i]);
      }
      o.scale.setScalar(1);
      s.bars.instanceMatrix.needsUpdate = true;
      s.bars.instanceColor.needsUpdate = true;
      s.lamps.forEach((lamp, i) => lamp.material.color.set('#5fe3e6').multiplyScalar(Math.sin(t * (2.3 + i * 0.9) + i * 2 + k) > -0.2 ? 1.2 : 0.18));
    });
    bus.color.set('#5fe3e6').multiplyScalar(0.55 + 0.25 * Math.sin(t * 2.2));

    // The camera rides along with the packet, then pulls back to compare the two tags.
    pointer.sx = ease(pointer.sx, pointer.x, 2.4, dt);
    pointer.sy = ease(pointer.sy, pointer.y, 2.4, dt);
    const wide = camera.aspect > 1.55;
    const riding = Boolean(run) && (['toTap', 'tamper', 'wait', 'move', 'scan'].includes(run.phase) || (run.phase === 'reject' && run.t < 1.1));
    close = still ? 0 : ease(close, riding ? 1 : 0, riding ? 1.5 : 1.8, dt);
    const near = close * close * (3 - 2 * close);
    const focus = wide ? x * (riding ? 1 : 0.08) : THREE.MathUtils.clamp(x, -6.6, 6.6);
    follow = still ? focus : ease(follow, focus, riding ? 3.4 : 1.8, dt);
    const far = wide ? Math.max(17, 49 / camera.aspect) : 17;
    const dist = far + ((wide ? 8.4 : 10.5) - far) * near;
    camera.position.set(follow - 1.7 - near * 1.5 + pointer.sx * 3, 1.1 + dist * 0.24 - pointer.sy * 1.5, dist * 0.98);
    camera.lookAt(follow + near * 0.35, 1.42, 0);
    renderer.render(scene, camera);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    backdrop.uniforms.uAspect.value = camera.aspect;
    camera.updateProjectionMatrix();
    if (still) frame(0);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  frame(0);
  const govern = governor(renderer, resize);
  const stop = still ? () => {} : visibleLoop(canvas, (dt) => { govern(); frame(dt); });

  // With reduced motion, jump straight to the outcome.
  function settle(job) {
    begin(job);
    for (let i = 0; i < 900 && run.phase !== 'done'; i++) advance(0.05);
    if (job.then) { settle(job.then); return; }
    frame(4);
  }

  return {
    play: (job) => (still ? settle(job) : begin(job)),
    destroy() {
      run = null;
      stop();
      observer.disconnect();
      window.removeEventListener('pointermove', onPointer);
      dispose(scene, renderer);
    },
  };
}
