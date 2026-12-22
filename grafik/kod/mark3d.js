// Shared 3D builder for the AFTERQ pixel-Q mark.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Tiles from the #i-mark symbol (32x32 viewBox): [x, y, size, kind]
export const TILES = [
  [1, 1, 7, 'solid'], [9.5, 1, 7, 'solid'], [18, 1, 7, 'glass'],
  [1, 9.5, 7, 'solid'], [18, 9.5, 7, 'solid'],
  [1, 18, 7, 'solid'], [9.5, 18, 7, 'solid'], [18, 18, 7, 'solid'],
  [25.5, 25.5, 5.5, 'tail'],
];

export function gradientTexture(stops, w = 1024, h = 1024, radial = null) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  let gr;
  if (radial) gr = g.createRadialGradient(w * radial[0], h * radial[1], 0, w * radial[0], h * radial[1], w * radial[2]);
  else gr = g.createLinearGradient(0, 0, w * .35, h);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function glowTexture(color) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, color); gr.addColorStop(.25, color.replace('1)', '.55)')); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function setup(canvas, W, H, { fov = 26, exposure = 1 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  const camera = new THREE.PerspectiveCamera(fov, W / H, 1, 1000);
  return { renderer, scene, camera };
}

export function materials(style) {
  const M = {};
  if (style === 'obsidian') {
    M.solid = new THREE.MeshPhysicalMaterial({ color: 0x101012, roughness: .22, metalness: .1, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.3 });
  } else {
    M.solid = new THREE.MeshPhysicalMaterial({ color: 0xf3f3f5, roughness: .3, metalness: 0, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.05, sheen: .2 });
  }
  M.glass = new THREE.MeshPhysicalMaterial({ color: style === 'obsidian' ? 0x2a2a30 : 0xffffff, transmission: style === 'obsidian' ? .35 : .62, roughness: .42, thickness: 3.2, ior: 1.4,
    clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2, transparent: true, opacity: 1 });
  M.tail = M.solid;
  return M;
}

export function buildMark(M, { depth = 3.4, radius = 1.25, tailMat = null } = {}) {
  const group = new THREE.Group();
  for (const [x, y, s, kind] of TILES) {
    const d = kind === 'tail' ? depth * .82 : depth;
    const geo = new RoundedBoxGeometry(s, s, d, 6, kind === 'tail' ? radius * .85 : radius);
    const mat = kind === 'tail' ? (tailMat || M.tail) : M[kind];
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x + s / 2 - 16, -(y + s / 2 - 16), 0);
    m.castShadow = kind !== 'glass'; m.receiveShadow = true;
    m.userData.kind = kind;
    group.add(m);
  }
  return group;
}

export function keyLight(scene, { x = -18, y = 26, z = 30, intensity = 2.2, target = null } = {}) {
  const L = new THREE.DirectionalLight(0xffffff, intensity);
  L.position.set(x, y, z); L.castShadow = true;
  L.shadow.mapSize.set(2048, 2048);
  const s = 30; Object.assign(L.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 120 });
  L.shadow.radius = 22; L.shadow.blurSamples = 25; L.shadow.bias = -0.0008;
  if (target) L.target = target;
  scene.add(L); scene.add(L.target);
  return L;
}

export function shadowCatcher(scene, z = -4.5, opacity = .32, size = 200) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ opacity }));
  p.position.z = z; p.receiveShadow = true; scene.add(p); return p;
}

export { THREE };
