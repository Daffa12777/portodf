import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const box = (w, h, d, r = 0.05, s = 4) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2, h / 2, d / 2));
export const cyl = (a, b, h, s = 32) => new THREE.CylinderGeometry(a, b, h, s);
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
// Frame-rate independent easing towards a target.
export const ease = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));

export function add(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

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

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.redraw = (next) => { next(ctx, width, height); texture.needsUpdate = true; };
  return texture;
}

export function createRenderer(canvas, maxRatio) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  return renderer;
}

// Reflections: bright surface light from above, deep water below, two soft boxes.
export function waterEnvironment(renderer) {
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 p; void main(){
      vec3 low = vec3(0.02, 0.07, 0.09), mid = vec3(0.06, 0.24, 0.29), high = vec3(0.55, 1.05, 1.1);
      vec3 c = mix(low, mid, smoothstep(-0.7, 0.15, p.y));
      gl_FragColor = vec4(mix(c, high, smoothstep(0.35, 1.0, p.y)), 1.0); }`,
  })));
  const panel = (x, y, z, w, h, power, color = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel(-6, 9, 7, 9, 2.2, 9);
  panel(10, 4, 6, 1.4, 8, 6, '#bdeff2');
  panel(2, -5, 9, 10, 0.7, 1.4, '#6fc8d2');
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.025);
  pmrem.dispose();
  scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return target.texture;
}

export const causticsGlsl = `
  float caustics(vec2 uv, float time) {
    vec2 p = mod(uv * 6.2831, 6.2831) - 250.0;
    vec2 i = p;
    float c = 1.0;
    for (int n = 0; n < 3; n++) {
      float t = time * (1.0 - 3.5 / float(n + 1));
      i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
      c += 1.0 / length(vec2(p.x / (sin(i.x + t) / 0.005), p.y / (cos(i.y + t) / 0.005)));
    }
    c = 1.17 - pow(c / 3.0, 1.4);
    return pow(abs(c), 8.0);
  }`;

// Adds slowly moving light, as refracted by a water surface, to any standard material.
export function underwater(material, time, strength = 0.5, scale = 0.16) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWaterPos;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 waterPos = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          waterPos = instanceMatrix * waterPos;
        #endif
        vWaterPos = (modelMatrix * waterPos).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWaterPos;\nuniform float uTime;\n${causticsGlsl}`)
      .replace('#include <opaque_fragment>', `
        vec3 upDir = inverseTransformDirection(normal, viewMatrix);
        float lit = caustics(vWaterPos.xz * ${scale.toFixed(3)} + vWaterPos.y * 0.05, uTime * 0.45);
        outgoingLight += vec3(0.62, 0.95, 1.0) * lit * smoothstep(-0.1, 0.9, upDir.y) * ${strength.toFixed(3)};
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `water-${strength}-${scale}`;
  return material;
}

// Backdrop: deep water with shafts of light coming down from the surface.
export function waterBackdrop(scene, time, { glow = [0.72, 1.05], power = 1 } = {}) {
  const material = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: { uTime: time, uGlow: { value: new THREE.Vector2(...glow) }, uPower: { value: power }, uAspect: { value: 1.6 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform float uTime, uPower, uAspect; uniform vec2 uGlow;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 d = (vUv - uGlow) * vec2(uAspect, 1.0);
        float r = length(d);
        float a = atan(d.x, -d.y);
        vec3 c = mix(vec3(0.0012, 0.0095, 0.018), vec3(0.003, 0.032, 0.05), smoothstep(0.0, 1.0, vUv.y));
        c += vec3(0.008, 0.17, 0.215) * exp(-r * 2.3) * uPower;
        float s = 0.5 + 0.22 * sin(a * 9.0 + uTime * 0.13) + 0.17 * sin(a * 15.0 - uTime * 0.19 + 1.7) + 0.11 * sin(a * 26.0 + uTime * 0.11);
        c += vec3(0.02, 0.15, 0.175) * s * s * exp(-r * 2.0) * smoothstep(0.0, 0.35, r) * uPower;
        c += (hash(gl_FragCoord.xy) - 0.5) / 190.0;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  scene.add(mesh);
  return material;
}

// Fine suspended particles that give the water depth.
export function plankton(scene, time, count, [w, h, d], size = 26) {
  const rand = seeded(21);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: count }, () => [(rand() - 0.5) * w, (rand() - 0.5) * h, (rand() - 0.5) * d]).flat(), 3));
  g.setAttribute('seed', new THREE.Float32BufferAttribute(Array.from({ length: count }, rand), 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: time, uSize: { value: size }, uH: { value: h } },
    vertexShader: `attribute float seed; uniform float uTime, uSize, uH; varying float vA;
      void main(){ vec3 p = position;
        p.y = mod(p.y + uH * 0.5 + uTime * (0.04 + seed * 0.09), uH) - uH * 0.5;
        p.x += sin(uTime * 0.16 + seed * 40.0) * 0.6; p.z += cos(uTime * 0.13 + seed * 60.0) * 0.4;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * (0.35 + seed * seed) * 10.0 / -mv.z;
        vA = (0.12 + 0.4 * seed * seed) * (0.6 + 0.4 * sin(uTime * 0.7 + seed * 90.0));
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.62, 0.95, 1.0), vA * smoothstep(0.5, 0.05, r)); }',
  });
  const points = new THREE.Points(g, m);
  points.frustumCulled = false;
  scene.add(points);
}

export function dispose(scene, renderer) {
  scene.environment?.dispose();
  scene.traverse((o) => {
    o.geometry?.dispose();
    [o.material].flat().forEach((m) => {
      if (!m) return;
      ['map', 'bumpMap', 'emissiveMap', 'alphaMap'].forEach((k) => m[k]?.dispose());
      m.dispose();
    });
  });
  renderer.dispose();
}

// Lowers the render resolution step by step on devices that cannot keep up,
// and reports back when even the lowest step is too slow to look like motion.
export function governor(renderer, resize, onTooSlow) {
  const forced = new URLSearchParams(window.location.search).has('3d');
  let last = 0;
  let sum = 0;
  let frames = 0;
  let strikes = 0;
  return () => {
    const now = performance.now();
    const gap = now - last;
    last = now;
    if (gap > 1500) { sum = frames = 0; return; } // first frame, or back from a pause
    sum += gap;
    frames += 1;
    if (frames < 45 && sum < 3000) return;
    const average = sum / frames;
    const ratio = renderer.getPixelRatio();
    sum = frames = 0;
    if (average > 24 && ratio > 0.75) {
      renderer.setPixelRatio(Math.max(0.75, ratio * (average > 60 ? 0.6 : 0.8)));
      resize();
    } else if (average > 75 && !forced) {
      strikes += 1;
      if (strikes === 2) onTooSlow?.();
    }
  };
}

// Runs a render loop only while the canvas is on screen, the tab is visible and nobody paused it.
export function visibleLoop(element, tick) {
  let frame = 0;
  let last = 0;
  let onScreen = false;
  let paused = false;
  const run = (now) => {
    frame = requestAnimationFrame(run);
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    tick(dt);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (onScreen && !paused && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(run);
    }
  };
  const observer = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); });
  observer.observe(element);
  document.addEventListener('visibilitychange', update);
  return {
    setPaused(next) { paused = next; update(); },
    stop() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    },
  };
}
