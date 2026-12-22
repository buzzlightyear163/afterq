// 3D coins (SOL, ZEC, BTC) with the site's coin faces.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const SOL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#9945ff"/><stop offset=".55" stop-color="#5c8ef0"/><stop offset="1" stop-color="#14f195"/></linearGradient></defs><circle cx="16" cy="16" r="16" fill="#121118"/><circle cx="16" cy="16" r="13.9" fill="none" stroke="url(#g)" stroke-opacity=".5" stroke-width=".55"/><path fill="url(#g)" d="M10.2 10h13.6l-2.6 2.7H7.6zM7.6 14.65h13.6l2.6 2.7H10.2zM10.2 19.3h13.6l-2.6 2.7H7.6z"/></svg>`;
const ZEC = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#f4b728"/><circle cx="16" cy="16" r="13.4" fill="none" stroke="#1c1405" stroke-opacity=".22" stroke-width=".8"/><path fill="#1c1405" d="M15.05 6.6h1.9v3.1h4.3v2.55l-6.35 8.4h6.35v2.65h-4.3v3.1h-1.9v-3.1h-4.3v-2.55l6.35-8.4h-6.35V9.7h4.3z"/></svg>`;
const BTC = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#f7931a"/><circle cx="32" cy="32" r="27" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.4"/><path fill="#fff" d="M46.103 27.444c.637-4.258-2.605-6.547-7.038-8.074l1.438-5.768-3.511-.875-1.4 5.616c-.923-.23-1.871-.447-2.813-.662l1.41-5.653-3.509-.875-1.439 5.766c-.764-.174-1.514-.346-2.242-.527l.004-.018-4.842-1.209-.934 3.75s2.605.597 2.55.634c1.422.355 1.679 1.296 1.636 2.042l-1.638 6.571c.098.025.225.061.365.117l-.371-.092-2.296 9.205c-.174.432-.615 1.08-1.609.834.035.051-2.552-.637-2.552-.637l-1.743 4.019 4.569 1.139c.85.213 1.683.436 2.503.646l-1.453 5.834 3.507.875 1.439-5.772c.958.26 1.888.5 2.798.726l-1.434 5.745 3.511.875 1.453-5.823c5.987 1.133 10.489.676 12.384-4.739 1.527-4.36-.076-6.875-3.226-8.515 2.294-.529 4.022-2.038 4.483-5.155zM38.08 38.69c-1.085 4.36-8.426 2.003-10.806 1.412l1.928-7.729c2.38.594 10.012 1.77 8.878 6.317zm1.086-11.312c-.99 3.966-7.1 1.951-9.082 1.457l1.748-7.01c1.982.494 8.365 1.416 7.334 5.553z"/></svg>`;

export const FACES = { sol: SOL, zec: ZEC, btc: BTC };
export const EDGES = { sol: 0x2a2833, zec: 0xc98f12, btc: 0xd47812 };

async function svgTexture(svg, size = 1024) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext("2d"); g.drawImage(img, 0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function reedNormal() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 8;
  const g = c.getContext('2d');
  for (let x = 0; x < 1024; x++) {
    const ph = Math.sin((x / 1024) * Math.PI * 2 * 160);
    const nx = Math.round(128 + ph * 90);
    g.fillStyle = `rgb(${nx},128,255)`; g.fillRect(x, 0, 1, 8);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export async function makeCoin(kind, { r = 10, h = 2.1 } = {}) {
  const face = await svgTexture(FACES[kind]);
  const edge = new THREE.MeshPhysicalMaterial({ color: EDGES[kind], metalness: .85, roughness: .32, clearcoat: .6, normalMap: reedNormal(), normalScale: new THREE.Vector2(.7, .7) });
  const top = new THREE.MeshPhysicalMaterial({ map: face, roughness: .4, metalness: .05, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .45 });
  const capCol = new THREE.MeshPhysicalMaterial({ color: EDGES[kind], metalness: .6, roughness: .4 });
  const geo = new THREE.CylinderGeometry(r, r, h, 160, 1);
  const m = new THREE.Mesh(geo, [edge, capCol, capCol]);
  m.castShadow = true; m.receiveShadow = true;
  const g = new THREE.Group();
  m.rotation.x = Math.PI / 2; // caps face +/- z
  g.add(m);
  const fr = new THREE.Mesh(new THREE.CircleGeometry(r * .995, 160), top);
  fr.position.z = h / 2 + 0.01; g.add(fr);
  const bk = new THREE.Mesh(new THREE.CircleGeometry(r * .995, 160), top);
  bk.position.z = -h / 2 - 0.01; bk.rotation.y = Math.PI; g.add(bk);
  return g;
}

export function stage(canvas, W, H, { fov = 22, exposure = 1.05 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  const camera = new THREE.PerspectiveCamera(fov, W / H, 1, 2000);
  const L = new THREE.DirectionalLight(0xffffff, 2.2); L.position.set(-40, 60, 80); L.castShadow = true;
  L.shadow.mapSize.set(2048, 2048); const s = 80; Object.assign(L.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 300 });
  L.shadow.radius = 24; L.shadow.blurSamples = 25; L.shadow.bias = -0.0006;
  scene.add(L);
  const rim = new THREE.DirectionalLight(0xbfd4ff, .9); rim.position.set(60, -10, -40); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, .12));
  return { renderer, scene, camera, THREE };
}

export { THREE };
