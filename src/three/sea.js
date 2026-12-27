import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { causticsGlsl, clamp01, seeded, smooth } from './kit';

// The sea around the cable: surface, light shafts, sand, rocks, plants and animals.

const noiseGlsl = `
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.28 + noise(p * 4.3 + 3.0) * 0.17; }`;

// The colour of open water at a point on screen. Everything far away fades into exactly this.
const waterGlsl = `
  uniform float uTime, uAspect; uniform vec2 uRes, uSun;
  ${noiseGlsl}
  vec3 openWater(vec2 uv){
    float r = length((uv - uSun) * vec2(uAspect * 0.8, 1.0));
    vec3 c = mix(vec3(0.0008, 0.011, 0.028), vec3(0.0015, 0.03, 0.066), smoothstep(0.0, 0.9, uv.y));
    c += vec3(0.002, 0.125, 0.185) * exp(-r * r * 1.9);
    return c + vec3(0.09, 0.42, 0.42) * exp(-r * 4.4);
  }
  float shafts(vec2 uv){
    vec2 d = (uv - uSun - vec2(0.06, 0.32)) * vec2(uAspect, 1.0);
    float a = atan(d.x, -d.y);
    float s = noise(vec2(a * 9.0 + 20.0, uTime * 0.1)) * noise(vec2(a * 23.0 + 50.0, uTime * 0.17 + 4.0));
    s += 0.35 * noise(vec2(a * 60.0 + 90.0, uTime * 0.2)) * noise(vec2(a * 9.0 + 20.0, uTime * 0.1));
    return smoothstep(0.16, 0.95, s) * exp(-length(d) * 1.25) * smoothstep(1.3, 0.2, abs(a));
  }`;

const screenVertex = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }';

function screen(scene, uniforms, fragmentShader, options, order) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms, vertexShader: screenVertex, fragmentShader, ...options,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  scene.add(mesh);
}

// One lit material for everything that lives here. Vertex colours carry the base colour.
function seaMaterial(uniforms, { move = '', surface = '', side = THREE.FrontSide } = {}) {
  return new THREE.ShaderMaterial({
    uniforms, side, vertexColors: true,
    vertexShader: `uniform float uTime; varying vec3 vP, vN, vC; varying float vD;
      #ifdef USE_INSTANCING
        attribute float phase;
      #else
        const float phase = 0.0;
      #endif
      void main(){
        vec3 p = position; vec3 n = normal; vC = color;
        ${move}
        vec4 w = vec4(p, 1.0);
        #ifdef USE_INSTANCING
          w = instanceMatrix * w; n = mat3(instanceMatrix) * n;
        #endif
        w = modelMatrix * w;
        vP = w.xyz; vN = mat3(modelMatrix) * n;
        vec4 mv = viewMatrix * w; vD = -mv.z;
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vP, vN, vC; varying float vD; uniform float uClear;
      ${waterGlsl}
      ${causticsGlsl}
      void main(){
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 base = vC;
        float gloss = 0.0;
        ${surface}
        vec3 sun = normalize(vec3(0.35, 0.85, 0.3));
        float light = max(0.0, dot(n, sun));
        vec2 at = vP.xz * 0.13 + vP.y * 0.05;
        float web = caustics(at, uTime * 0.4) + 0.4 * caustics(at * 1.7 + 0.3, uTime * 0.5);
        vec3 c = base * (vec3(0.06, 0.15, 0.2) * (0.65 + 0.35 * n.y) + vec3(0.62, 0.8, 0.74) * light * (0.42 + web * 2.6));
        vec3 v = normalize(cameraPosition - vP);
        c += vec3(0.5, 0.9, 0.95) * gloss * pow(max(0.0, dot(n, normalize(sun + v))), 24.0);
        float d = max(0.0, vD - uClear);
        c *= exp(-d * vec3(0.03, 0.01, 0.005));
        gl_FragColor = vec4(mix(openWater(gl_FragCoord.xy / uRes), c, exp(-d * 0.044)), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// The same smooth noise on the CPU, so things can be planted on the ground.
const lattice = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = smooth(0, 1, x - i);
  const v = smooth(0, 1, y - j);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(lattice(i, j), lattice(i + 1, j), u),
    THREE.MathUtils.lerp(lattice(i, j + 1), lattice(i + 1, j + 1), u), v);
}
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 7, y * 2.1) * 0.28 + noise(x * 4.3 + 3, y * 4.3) * 0.17;

function ground(x, z) {
  const crag = 1 - Math.abs(fbm(x * 0.11 + 9, z * 0.11 + 4) * 2 - 1);
  const ridge = smooth(-13, -34, z) * smooth(2, 22, Math.abs(x - 4)) * crag * crag * 13;
  return (fbm(x * 0.14, z * 0.14) - 0.5) * 2.2 + ridge;
}

const paint = (geometry, colorAt) => {
  const p = geometry.attributes.position;
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) colorAt(p.getX(i), p.getY(i), p.getZ(i), i).toArray(c, i * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return geometry;
};

function buildSand(uniforms, small) {
  const g = new THREE.PlaneGeometry(100, 66, small ? 150 : 260, small ? 100 : 170).rotateX(-Math.PI / 2).translate(0, 0, -19);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const sand = new THREE.Color('#d9cfae');
  const rock = new THREE.Color('#4c5a58');
  paint(g, (x, y, z, i) => sand.clone().lerp(rock, clamp01((0.93 - g.attributes.normal.getY(i)) * 7)));
  return new THREE.Mesh(g, seaMaterial(uniforms, {
    surface: `
      vec2 q = vP.xz; float bend = noise(q * 0.35) * 5.0;
      float near = exp(-max(0.0, vD - uClear) * 0.07);
      float r = q.y * 5.2 + q.x * 1.6 + bend + noise(q * 1.7) * 1.4;
      float flatness = smoothstep(0.8, 0.96, n.y);
      n = normalize(n + vec3(0.18, 0.0, 0.62) * cos(r) * 0.42 * near * flatness);
      base *= 0.82 + 0.2 * sin(r) * near * flatness;
      base *= 0.72 + 0.5 * fbm(q * 0.9);
      base *= 0.9 + 0.22 * hash(floor(q * 46.0)) * near;`,
  }));
}

function buildRocks(uniforms, rand, small) {
  const spots = [[-15, -8, 2.6], [-6.5, -9, 0.8], [-1.6, -7.4, 0.6], [-11.5, -11, 1.7], [-18, -3, 1.8], [3.4, -5.5, 1.25], [5.2, -6.8, 2.1], [7.6, -6, 1.2], [12.5, -4.5, 2.4], [14.6, -7, 3.2], [10.4, -2.4, 0.75], [1.2, -14, 2.2], [-4, -17, 3], [20, -13, 4.4], [9.2, -1.2, 0.4], [4.2, -2.6, 0.45]];
  const stone = new THREE.Color('#5d6a66');
  const algae = new THREE.Color('#4f7a4e');
  const crust = new THREE.Color('#a8607a');
  const parts = spots.map(([x, z, size]) => {
    const g = new THREE.IcosahedronGeometry(1, small ? 8 : 13);
    const p = g.attributes.position;
    const k = rand() * 50;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const big = noise(v.x * 1.5 + k + v.z, v.y * 1.5 + k) - 0.5;
      const cut = Math.abs(noise(v.x * 3.2 + k, v.z * 3.2 + v.y * 2.4 + k) - 0.5);
      const fine = noise(v.x * 11 + k, v.z * 11 + v.y * 9) - 0.5;
      v.multiplyScalar(1 + big * 0.75 - cut * 0.42 + fine * 0.07);
      p.setXYZ(i, v.x * size * 1.25, v.y * size * 0.78, v.z * size);
    }
    g.computeVertexNormals();
    g.rotateY(rand() * 6).translate(x, ground(x, z) + size * 0.12, z);
    return paint(g, (a, b, c, i) => {
      const top = smooth(0.1, 0.85, g.attributes.normal.getY(i));
      return stone.clone().multiplyScalar(0.6 + 0.6 * noise(a * 2.2, c * 2.2 + b))
        .lerp(algae, top * smooth(0.4, 0.7, noise(a * 1.4 + 4, c * 1.4)) * 0.8)
        .lerp(crust, smooth(0.62, 0.8, noise(a * 2.6 + 31, c * 2.6 + b * 2)) * 0.7);
    });
  });
  // Icosahedra have no shared vertices, so blend their facets with fine shader detail.
  return new THREE.Mesh(mergeGeometries(parts), seaMaterial(uniforms, {
    surface: `
      float g1 = noise(vP.xy * 9.0 + vP.z * 7.0), g2 = noise(vP.zy * 21.0 + vP.x * 13.0);
      n = normalize(n + (vec3(g1, g2, g1 * g2) - vec3(0.5, 0.5, 0.25)) * 0.7);
      base *= 0.55 + 0.6 * g1 + 0.3 * g2;`,
  }));
}

// Sea fans: a branching skeleton that grows in one plane and leans with the current.
function buildFans(uniforms, rand, small) {
  const spots = [[5.6, -5.2, 3.1, '#ff6a48'], [4.4, -5.6, 2.1, '#e04f7c'], [12.2, -2.6, 3.0, '#ee5a86'], [13.6, -3.4, 3.9, '#ff8a4c'], [-13.2, -6.4, 3.4, '#c95592'], [-15.4, -5.6, 2.4, '#d9644a'], [2.2, -12, 3, '#b8476a'], [9.9, -2.1, 1.3, '#ffb74c']];
  const up = new THREE.Vector3(0, 1, 0);
  const parts = spots.map(([x, z, size, tint]) => {
    const twigs = [];
    const color = new THREE.Color(tint);
    const grow = (from, angle, length, width, depth) => {
      const to = from.clone().add(new THREE.Vector3(Math.sin(angle) * length, Math.cos(angle) * length, (rand() - 0.5) * length * 0.25));
      const way = to.clone().sub(from);
      const g = new THREE.CylinderGeometry(width * 0.72, width, way.length() * 1.05, 5, 1, true);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, way.clone().normalize()));
      g.translate((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2);
      twigs.push(paint(g, () => color.clone().multiplyScalar(0.55 + (1 - depth / 7) * 0.75)));
      if (!depth) return;
      const turn = 0.24 + rand() * 0.2;
      grow(to, angle * 0.96 - turn, length * (0.78 + rand() * 0.14), width * 0.74, depth - 1);
      grow(to, angle * 0.96 + turn, length * (0.78 + rand() * 0.14), width * 0.74, depth - 1);
    };
    grow(new THREE.Vector3(), (rand() - 0.5) * 0.2, 0.22, 0.026, small ? 6 : 7);
    return mergeGeometries(twigs).scale(size, size, size).rotateY((rand() - 0.5) * 0.9).translate(x, ground(x, z) + 0.15, z);
  });
  return new THREE.Mesh(mergeGeometries(parts), seaMaterial(uniforms, {
    move: 'p.x += sin(uTime * 0.7 + p.x * 0.35 + p.y * 0.5) * 0.045 * (p.y + 2.0); p.z += cos(uTime * 0.5 + p.x * 0.4) * 0.03 * (p.y + 2.0);',
  }));
}

function buildGrass(uniforms, rand, small) {
  const count = small ? 700 : 2400;
  const g = new THREE.PlaneGeometry(0.06, 1, 1, 7).translate(0, 0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - p.getY(i) ** 3 * 0.9));
  const dark = new THREE.Color('#1f4a38');
  const tip = new THREE.Color('#b9d873');
  const root = new THREE.Color('#a39f86');
  paint(g, (x, y) => dark.clone().lerp(tip, y * y).lerp(root, 1 - smooth(0, 0.28, y)));
  const phase = new Float32Array(count);
  g.setAttribute('phase', new THREE.InstancedBufferAttribute(phase, 1));
  const mesh = new THREE.InstancedMesh(g, seaMaterial(uniforms, {
    side: THREE.DoubleSide,
    move: 'float k = p.y * p.y; p.x += (sin(uTime * 0.9 + phase + p.y * 1.8) * 0.16 + 0.16) * k; p.z += cos(uTime * 0.6 + phase * 1.7) * 0.12 * k; n = normalize(vec3(p.x * 9.0, 0.5, 1.0));',
  }), count);
  const beds = [[-9, -9, 4.5], [-19, -6, 5], [8.6, -9, 3.6], [17, -8, 4.5], [1, -9.5, 2.4], [11.4, -3.4, 1.3], [-3, -12, 3]];
  const o = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const [bx, bz, r] = beds[i % beds.length];
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r;
    const x = bx + Math.cos(a) * d;
    const z = bz + Math.sin(a) * d * 0.7;
    o.position.set(x, ground(x, z) - 0.05, z);
    o.rotation.y = rand() * 1.6 - 0.8;
    o.scale.set(1, (0.35 + rand() * 1.5) * (1.2 - d / r * 0.75), 1);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    phase[i] = x * 0.55 + rand() * 0.9;
  }
  mesh.frustumCulled = false;
  return mesh;
}

// A slim silver fish, head towards +x.
function fishGeometry() {
  const body = new THREE.SphereGeometry(0.5, 18, 12).rotateZ(-Math.PI / 2);
  const p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const slim = x < 0 ? 1 - smooth(0, 0.5, -x) * 0.55 : 1;
    p.setXYZ(i, x * 1.15, p.getY(i) * 0.36 * slim, p.getZ(i) * 0.17 * slim);
  }
  body.computeVertexNormals();
  const fin = (points) => new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))));
  const tail = fin([[-0.52, 0], [-0.86, 0.2], [-0.76, 0], [-0.86, -0.2]]);
  const back = fin([[0.12, 0.16], [-0.12, 0.27], [-0.2, 0.13]]);
  const keel = fin([[-0.02, -0.15], [-0.2, -0.24], [-0.24, -0.1]]);
  const top = new THREE.Color('#1a4f6b');
  const side = new THREE.Color('#dff1f2');
  return paint(mergeGeometries([body, tail, back, keel].map((g) => g.index ? g.toNonIndexed() : g)), (x, y, z) => {
    const eye = Math.hypot(x - 0.42, y - 0.03) < 0.035 && Math.abs(z) > 0.01;
    return eye ? new THREE.Color('#04090c') : side.clone().lerp(top, smooth(-0.01, 0.09, y));
  });
}

function buildFish(uniforms, rand, small) {
  const count = small ? 46 : 120;
  const g = fishGeometry();
  const fish = Array.from({ length: count }, () => ({
    lag: (rand() + rand() + rand()) / 3 * 1.35, y: (rand() + rand() - 1) * 1.5, out: (rand() + rand() - 1) * 2.1, size: 0.42 + rand() * 0.26, wob: rand() * 6.28,
  }));
  g.setAttribute('phase', new THREE.InstancedBufferAttribute(new Float32Array(fish.map((f) => f.wob)), 1));
  const mesh = new THREE.InstancedMesh(g, seaMaterial(uniforms, {
    side: THREE.DoubleSide,
    move: 'float bend = smoothstep(0.45, -0.9, p.x); p.z += sin(uTime * 7.0 + phase + p.x * 4.2) * 0.13 * bend;',
    surface: 'gloss = 2.2; base *= 1.25;',
  }), count);
  mesh.frustumCulled = false;
  const at = (t, f, out) => out.set(
    4 + Math.cos(t) * (11.5 + f.out),
    3.6 + Math.sin(t * 2 + 0.6) * 0.9 + f.y + Math.sin(t * 5 + f.wob) * 0.14,
    -8 + Math.sin(t) * (5.2 + f.out * 0.6));
  const here = new THREE.Vector3();
  const next = new THREE.Vector3();
  const o = new THREE.Object3D();
  const swim = (time) => {
    fish.forEach((f, i) => {
      const t = -time * 0.075 - f.lag + 2.3;
      at(t, f, here);
      at(t - 0.02, f, next);
      o.position.copy(here);
      o.rotation.set(0, Math.atan2(-(next.z - here.z), next.x - here.x), Math.atan2(next.y - here.y, Math.hypot(next.x - here.x, next.z - here.z)), 'YZX');
      o.scale.setScalar(f.size);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  return { mesh, swim };
}

// A manta ray, head towards +x. Its wings beat in the vertex shader.
function buildManta(uniforms) {
  const spans = 48;
  const chords = 14;
  const face = (sign) => {
    const g = new THREE.PlaneGeometry(1, 1, spans, chords);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const s = p.getX(i) * 2;
      const c = p.getY(i) + 0.5;
      const w = Math.abs(s);
      const front = 0.5 - 0.62 * w ** 1.7 + 0.06 * Math.exp(-(((w - 0.13) / 0.05) ** 2));
      const rear = -0.46 + 0.3 * Math.sin(w * Math.PI * 0.9) * 0.5 + 0.28 * w ** 3;
      const thick = 0.12 * (1 - w) ** 1.4 * Math.sin(Math.PI * c ** 0.8) ** 0.7;
      p.setXYZ(i, THREE.MathUtils.lerp(rear, Math.max(front, rear), c), sign * thick * (sign > 0 ? 1 : 0.6), s);
    }
    return g;
  };
  const tail = new THREE.CylinderGeometry(0.004, 0.014, 0.95, 6, 8).rotateZ(Math.PI / 2).translate(-0.9, 0, 0);
  const g = mergeGeometries([face(1), face(-1), tail]);
  g.computeVertexNormals();
  const top = new THREE.Color('#12262f');
  const belly = new THREE.Color('#c9dcdc');
  paint(g, (x, y, z) => top.clone().lerp(belly, y < -0.002 ? smooth(0.8, 0.3, Math.abs(z)) : 0.45 * Math.exp(-(((x - 0.18) / 0.07) ** 2)) * smooth(0.1, 0.2, Math.abs(z)) * smooth(0.5, 0.25, Math.abs(z))));
  const mesh = new THREE.Mesh(g, seaMaterial(uniforms, {
    side: THREE.DoubleSide,
    move: 'float wing = abs(p.z); p.y += sin(uTime * 1.15 - wing * 1.5) * 0.42 * pow(wing, 1.6) + 0.06 * wing; p.y += sin(uTime * 1.15 + p.x * 2.0) * 0.02;',
    surface: 'gloss = 0.25;',
  }));
  mesh.scale.setScalar(3.4);
  mesh.rotation.order = 'YXZ';
  return mesh;
}

function buildBubbles(uniforms, rand, small) {
  const count = small ? 40 : 90;
  const vents = [[7.4, -3.2], [3.2, -7], [13, -1.6]];
  const g = new THREE.BufferGeometry();
  const from = [];
  for (let i = 0; i < count; i++) {
    const [x, z] = vents[i % 3];
    from.push(x + (rand() - 0.5) * 0.5, 0, z + (rand() - 0.5) * 0.5);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(from, 3));
  g.setAttribute('seed', new THREE.Float32BufferAttribute(Array.from({ length: count }, rand), 1));
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms,
    vertexShader: `attribute float seed; uniform float uTime; uniform vec2 uRes; varying float vA;
      void main(){ float t = fract(uTime * (0.045 + seed * 0.03) + seed * 17.0);
        vec3 p = position; p.y += t * 15.0;
        p.x += sin(t * 26.0 + seed * 40.0) * (0.08 + t * 0.3); p.z += cos(t * 21.0 + seed * 30.0) * 0.12;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uRes.y * (0.05 + 0.13 * seed * seed) * (0.7 + t * 0.7) * 1.9 / -mv.z;
        vA = smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.75, t);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q);
      float rim = smoothstep(0.5, 0.92, r) * smoothstep(1.0, 0.92, r);
      float spot = exp(-dot(q - vec2(-0.32, -0.4), q - vec2(-0.32, -0.4)) * 26.0);
      gl_FragColor = vec4(vec3(0.66, 0.95, 1.0), vA * (rim * 0.6 + spot * 0.9 + 0.05 * step(r, 0.95))); }`,
  }));
  points.frustumCulled = false;
  return points;
}

export function createSea(scene, time, small) {
  const uniforms = {
    uTime: time, uAspect: { value: 1.6 }, uRes: { value: new THREE.Vector2(1, 1) }, uSun: { value: new THREE.Vector2(0.72, 1.08) }, uClear: { value: 16 }, uDrift: { value: new THREE.Vector2() },
  };
  const rand = seeded(12);

  // Open water, with the rippling surface seen from below.
  screen(scene, uniforms, `varying vec2 vUv; uniform vec2 uDrift; ${waterGlsl} ${causticsGlsl}
    void main(){
      vec3 c = openWater(vUv);
      float up = max(0.02, vUv.y - 0.6);
      vec2 p = vec2((vUv.x - 0.5) * uAspect, 1.0) / up + uDrift;
      p += (vec2(noise(p * 0.8 + uTime * 0.12), noise(p * 0.8 - uTime * 0.1 + 9.0)) - 0.5) * 1.1;
      float web = caustics(p * vec2(0.17, 0.12), uTime * 0.32) + 0.5 * caustics(p * vec2(0.31, 0.23) + 0.4, uTime * 0.4);
      float r = length((vUv - uSun) * vec2(uAspect * 0.62, 1.0));
      c += vec3(0.16, 0.62, 0.66) * web * smoothstep(0.7, 1.0, vUv.y) * exp(-r * 2.2) * 1.9;
      c += vec3(0.05, 0.27, 0.31) * shafts(vUv) * 1.1;
      c += (hash(gl_FragCoord.xy * 0.37) - 0.5) / 170.0;
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`, {}, -10);
  // The same shafts again in front, so the cable stands inside the light.
  screen(scene, uniforms, `varying vec2 vUv; ${waterGlsl}
    void main(){ gl_FragColor = vec4(vec3(0.3, 0.75, 0.8), shafts(vUv) * 0.3); }`, { transparent: true, blending: THREE.AdditiveBlending }, 10);

  const floor = new THREE.Group();
  const fish = buildFish(uniforms, rand, small);
  const manta = buildManta(uniforms);
  floor.add(buildSand(uniforms, small), buildRocks(uniforms, rand, small), buildFans(uniforms, rand, small), buildGrass(uniforms, rand, small), buildBubbles(uniforms, rand, small), fish.mesh);
  scene.add(floor, manta);

  return {
    floor,
    uniforms,
    update(camera) {
      const t = time.value;
      fish.swim(t);
      const a = t * 0.055 + 0.5;
      manta.position.set(7.4 + Math.cos(a) * 4.6, 4.6 + Math.sin(a * 2) * 0.7, -13 + Math.sin(a) * 5);
      manta.rotation.set(0.32, -a - Math.PI / 2, 0.1);
      uniforms.uDrift.value.set(camera.position.x * 0.08, t * 0.02);
    },
  };
}
