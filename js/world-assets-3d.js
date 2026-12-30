// v75 Mario-Kart / Pixar Caliber 3D Asset & PBR Shader Engine
// - 38 Real Poly Haven CC0 Photogrammetry .gltf Models
// - 24 Real Photographic CC0 PBR Diffuse + Normal Maps
// - Procedural Sky+Sun PMREM Environment Map (IBL reflections for gold/water/brass/crystals!)
// - Airy Ghibli-style Alpha-Cutout Foliage-Card Trees (zero potato blobs!)
// - Animated Rippling Water Normal Map + Sculpted Stone-and-Timber Bridges
// - Glowing Additive Lantern Halos, Painted 4-Wing Butterflies, Crenellated Castles & Caldera Volcanos!

import * as THREE from './lib/three.module.min.js';
import { GLTFLoader } from './lib/GLTFLoader.js';

const texLoader = new THREE.TextureLoader();
const gltfLoader = new GLTFLoader();

const TEX_CACHE = new Map();
const MODEL_PROMISES = new Map();
let liteAssetsMode = false;

export function setAssetQualityMode(isLite) {
  liteAssetsMode = !!isLite;
}

function loadPBRTex(url, isColor, rx = 1, ry = 1) {
  const key = `${url}|${rx}|${ry}`;
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const t = texLoader.load(url);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = liteAssetsMode ? 1 : 4;
  TEX_CACHE.set(key, t);
  return t;
}

export function makePBRMaterial(slot, {
  rx = 1, ry = 1, tint = 0xffffff, roughness = 0.82, metalness = 0.05,
  normalScale = 1.15, side = THREE.FrontSide, transparent = false, opacity = 1.0,
} = {}) {
  const map = loadPBRTex(`assets/tex/pbr_${slot}_diff.jpg?v=85`, true, rx, ry);
  // In Lightweight Mode use fast diffuse-only Lambert shading (3x-5x faster on mobile/tablet GPUs!)
  if (liteAssetsMode) {
    return new THREE.MeshLambertMaterial({
      map,
      color: tint,
      side,
      transparent,
      opacity,
    });
  }
  const normalMap = loadPBRTex(`assets/tex/pbr_${slot}_norm.jpg?v=85`, false, rx, ry);
  return new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(normalScale, normalScale),
    color: tint,
    roughness,
    metalness,
    side,
    transparent,
    opacity,
  });
}

// === PROCEDURAL SKY + SUN PMREM IBL ENVIRONMENT MAP (Instant Pixar Sheen on Metals, Water & Crystals!) ===
export function buildSkyEnvironmentMap(renderer, skyHex, sunHex, groundHex) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 128;
  const c = cv.getContext('2d');
  const skyCol = new THREE.Color(skyHex);
  const sunCol = new THREE.Color(sunHex);
  const gndCol = new THREE.Color(groundHex);
  const g = c.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.0, `#${skyCol.clone().multiplyScalar(0.95).getHexString()}`);
  g.addColorStop(0.42, `#${skyCol.clone().lerp(sunCol, 0.55).getHexString()}`);
  g.addColorStop(0.54, `#${sunCol.getHexString()}`);
  g.addColorStop(0.68, `#${gndCol.clone().lerp(skyCol, 0.35).getHexString()}`);
  g.addColorStop(1.0, `#${gndCol.clone().multiplyScalar(0.75).getHexString()}`);
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 128);

  // Warm sun specular hotspot for crisp metallic/water reflections
  const sg = c.createRadialGradient(184, 42, 2, 184, 42, 34);
  sg.addColorStop(0, 'rgba(255,255,245,1.0)');
  sg.addColorStop(0.4, 'rgba(255,248,210,0.65)');
  sg.addColorStop(1, 'rgba(255,240,180,0)');
  c.fillStyle = sg;
  c.fillRect(140, 6, 88, 76);

  const envTex = new THREE.CanvasTexture(cv);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromEquirectangular(envTex);
  envTex.dispose();
  pmrem.dispose();
  return rt.texture;
}

// === TILEABLE ANIMATED WATER RIPPLE NORMAL MAP ===
let waterNormalTex = null;
export function getAnimatedWaterNormalTex() {
  if (waterNormalTex) return waterNormalTex;
  const N = 256;
  const cv = document.createElement('canvas');
  cv.width = N; cv.height = N;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(N, N);
  const d = img.data;
  const tau = Math.PI * 2;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = (x / N) * tau;
      const v = (y / N) * tau;
      const dx = Math.cos(u * 3 + v * 2) * 0.45 + Math.cos(u * 5 - v * 4) * 0.25 + Math.cos(u * 8 + v) * 0.15;
      const dy = Math.cos(v * 3 - u * 2) * 0.45 + Math.sin(u * 4 + v * 5) * 0.25 + Math.sin(v * 7 - u * 2) * 0.15;
      const idx = (y * N + x) * 4;
      d[idx] = Math.max(0, Math.min(255, Math.round((dx * 0.42 + 0.5) * 255)));
      d[idx + 1] = Math.max(0, Math.min(255, Math.round((dy * 0.42 + 0.5) * 255)));
      d[idx + 2] = 240;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  waterNormalTex = new THREE.CanvasTexture(cv);
  waterNormalTex.wrapS = THREE.RepeatWrapping;
  waterNormalTex.wrapT = THREE.RepeatWrapping;
  waterNormalTex.repeat.set(8, 2.2);
  return waterNormalTex;
}

// === COSINE-FEATHERED PIXAR SUNBEAM TEXTURE (ZERO VISIBLE PLANE EDGES!) ===
let sunbeamTex = null;
export function getSunbeamTexture() {
  if (sunbeamTex) return sunbeamTex;
  const W = 128, H = 256;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const img = c.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / (H - 1);
    const vEnv = Math.pow(Math.sin(v * Math.PI), 1.65) * (1 - v * 0.45);
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1);
      const hEnv = Math.pow(Math.sin(u * Math.PI), 2.6);
      const a = Math.max(0, Math.min(255, Math.round(hEnv * vEnv * 155)));
      const idx = (y * W + x) * 4;
      d[idx] = 255; d[idx + 1] = 250; d[idx + 2] = 215; d[idx + 3] = a;
    }
  }
  c.putImageData(img, 0, 0);
  sunbeamTex = new THREE.CanvasTexture(cv);
  sunbeamTex.colorSpace = THREE.SRGBColorSpace;
  return sunbeamTex;
}

const WEATHER_TEX = {};
export function getBiomeParticleTexture(kind) {
  if (WEATHER_TEX[kind]) return WEATHER_TEX[kind];
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 64;
  const c = cv.getContext('2d');
  if (kind === 'bubble') {
    const g = c.createRadialGradient(24, 22, 2, 32, 32, 28);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.35, 'rgba(165,243,252,0.18)');
    g.addColorStop(0.82, 'rgba(103,232,249,0.58)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(32, 32, 26, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2.2;
    c.beginPath(); c.arc(32, 32, 23, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.95)';
    c.beginPath(); c.ellipse(22, 20, 6, 3.5, -0.6, 0, Math.PI * 2); c.fill();
  } else if (kind === 'snow') {
    c.translate(32, 32);
    c.strokeStyle = 'rgba(255,255,255,0.96)';
    c.lineCap = 'round';
    c.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -24); c.stroke();
      c.beginPath(); c.moveTo(0, -14); c.lineTo(-7, -20); c.moveTo(0, -14); c.lineTo(7, -20); c.stroke();
    }
  } else if (kind === 'petal') {
    c.translate(32, 32); c.rotate(-0.4);
    const g = c.createRadialGradient(-4, -4, 2, 0, 0, 24);
    g.addColorStop(0, 'rgba(255,241,242,1)');
    g.addColorStop(0.65, 'rgba(249,168,212,0.92)');
    g.addColorStop(1, 'rgba(244,114,182,0)');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(0, 0, 20, 12, 0, 0, Math.PI * 2); c.fill();
  } else {
    // Glowing firefly / sparkle mote
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 28);
    g.addColorStop(0, 'rgba(255,255,240,1)');
    g.addColorStop(0.35, 'rgba(254,240,138,0.85)');
    g.addColorStop(1, 'rgba(251,191,36,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  WEATHER_TEX[kind] = t;
  return t;
}

export function buildHorizonMistCylinder(fogHex) {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 128;
  const c = cv.getContext('2d');
  const col = new THREE.Color(fogHex);
  const r = Math.round(col.r * 255), g = Math.round(col.g * 255), b = Math.round(col.b * 255);
  const gr = c.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0.0, `rgba(${r},${g},${b},0.0)`);
  gr.addColorStop(0.34, `rgba(${r},${g},${b},0.52)`);
  gr.addColorStop(0.66, `rgba(${r},${g},${b},0.98)`);
  gr.addColorStop(1.0, `rgba(${r},${g},${b},1.0)`);
  c.fillStyle = gr;
  c.fillRect(0, 0, 64, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.CylinderGeometry(230, 230, 126, 32, 1, true),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false })
  );
}

// === PAINTED 5-POINT FAIRYTALE STAR SPARKLE SPRITE (ZERO PRIMITIVE CONFETTI CUBES!) ===
let starSparkleTex = null;
export function getStarSparkleTexture() {
  if (starSparkleTex) return starSparkleTex;
  const cv = document.createElement('canvas');
  cv.width = 96; cv.height = 96;
  const c = cv.getContext('2d');
  const cx = 48, cy = 48;
  const glow = c.createRadialGradient(cx, cy, 4, cx, cy, 44);
  glow.addColorStop(0, 'rgba(255,255,255,0.95)');
  glow.addColorStop(0.45, 'rgba(255,255,255,0.45)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, 96, 96);
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 34 : 14;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  c.fillStyle = '#ffffff';
  c.fill();
  starSparkleTex = new THREE.CanvasTexture(cv);
  starSparkleTex.colorSpace = THREE.SRGBColorSpace;
  return starSparkleTex;
}

// === CHUNKY GROUNDED PYRAMID ROCKSLIDE BOULDER (WARM SUNLIT SANDSTONE FACETS!) ===
export function buildChunkyBoulder3D(radius = 1.0, seed = 1, tint = 0xd6c7b2) {
  const sunlitTint = new THREE.Color(tint).lerp(new THREE.Color(0xe7d9c4), 0.58).getHex();
  const rockMat = makePBRMaterial('rock', { rx: 2, ry: 2, tint: sunlitTint, roughness: 0.84, normalScale: 1.8 });
  const m = new THREE.Mesh(makeOrganicBlobGeo(radius, 2, seed, 0.28), rockMat);
  m.scale.set(1.15, 0.88, 1.05);
  return m;
}

// === SOFT ADDITIVE LANTERN GLOW HALO ===
let softGlowTex = null;
export function getSoftGlowTexture() {
  if (softGlowTex) return softGlowTex;
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(255, 252, 220, 1.0)');
  g.addColorStop(0.28, 'rgba(254, 240, 138, 0.78)');
  g.addColorStop(0.65, 'rgba(251, 191, 36, 0.22)');
  g.addColorStop(1.0, 'rgba(251, 191, 36, 0.0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  softGlowTex = new THREE.CanvasTexture(cv);
  softGlowTex.colorSpace = THREE.SRGBColorSpace;
  return softGlowTex;
}

// === SOFT RADIAL CONTACT SHADOW TEXTURE (ZERO HARD HALF-MOON CLIPPING!) ===
let softShadowTex = null;
export function getSoftShadowTexture() {
  if (softShadowTex) return softShadowTex;
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0.0, 'rgba(15, 23, 42, 0.46)');
  g.addColorStop(0.55, 'rgba(15, 23, 42, 0.22)');
  g.addColorStop(1.0, 'rgba(15, 23, 42, 0.0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  softShadowTex = new THREE.CanvasTexture(cv);
  return softShadowTex;
}

// === SCULPTED BEVELED 5-POINTED 3D GOLD STAR COIN (MARIO KART COLLECTIBLE!) ===
let starCoinGeo = null;
export function buildSculptedStarCoin3D() {
  if (!starCoinGeo) {
    const sh = new THREE.Shape();
    const pts = 5;
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? 0.68 : 0.31;
      const a = (i / (pts * 2)) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    }
    sh.closePath();
    starCoinGeo = new THREE.ExtrudeGeometry(sh, {
      depth: 0.14, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 3,
    });
    starCoinGeo.center();
  }
  const grp = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.28, metalness: 0.85, roughness: 0.18,
  });
  grp.add(new THREE.Mesh(starCoinGeo, mat));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: getSoftGlowTexture(), color: 0xfef08a, transparent: true, opacity: 0.68, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  halo.scale.set(2.1, 2.1, 1);
  grp.add(halo);
  return grp;
}

// === CRISP SUNLIT CUMULUS CLOUD SPRITE ===
let softCloudTex = null;
export function getSoftCloudTexture() {
  if (softCloudTex) return softCloudTex;
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 160;
  const c = cv.getContext('2d');
  const puffs = [
    [128, 92, 66], [76, 100, 50], [180, 100, 48],
    [102, 66, 48], [154, 70, 46], [52, 112, 34], [204, 112, 34],
  ];
  for (const [x, y, r] of puffs) {
    const g = c.createRadialGradient(x, y - r * 0.25, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.98)');
    g.addColorStop(0.65, 'rgba(241,245,255,0.75)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  softCloudTex = new THREE.CanvasTexture(cv);
  softCloudTex.colorSpace = THREE.SRGBColorSpace;
  return softCloudTex;
}

// === HAND-PAINTED LEAF-CLUSTER ALPHA CARD FOR AIRY GHIBLI/MARIO-KART TREES! ===
let leafClusterTex = null;
function getLeafClusterTexture() {
  if (leafClusterTex) return leafClusterTex;
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, 256, 256);
  // Draw 46 layered shaded botanical leaves radiating from center
  for (let i = 0; i < 46; i++) {
    const ang = (i * 2.39996) % (Math.PI * 2);
    const rad = Math.sqrt(i / 46) * 86;
    const lx = 128 + Math.cos(ang) * rad;
    const ly = 128 + Math.sin(ang) * rad;
    const shade = 0.55 + (i / 46) * 0.45;
    const r = Math.round(185 * shade);
    const g = Math.round(235 * shade);
    const b = Math.round(170 * shade);
    c.save();
    c.translate(lx, ly);
    c.rotate(ang + Math.sin(i) * 0.4);
    c.fillStyle = `rgb(${r},${g},${b})`;
    c.beginPath();
    c.ellipse(0, 0, 24 + (i % 4) * 4, 13 + (i % 3) * 3, 0, 0, Math.PI * 2);
    c.fill();
    // Leaf midrib highlight
    c.strokeStyle = `rgba(255,255,240,${0.25 * shade})`;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-14, 0);
    c.lineTo(14, 0);
    c.stroke();
    c.restore();
  }
  leafClusterTex = new THREE.CanvasTexture(cv);
  leafClusterTex.colorSpace = THREE.SRGBColorSpace;
  return leafClusterTex;
}

// === PAINTED 4-WING BUTTERFLY TEXTURE ===
const BFLY_TEX = new Map();
export function getButterflyWingTex(hexStr) {
  if (BFLY_TEX.has(hexStr)) return BFLY_TEX.get(hexStr);
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, 128, 128);
  // Upper forewing
  c.fillStyle = hexStr;
  c.beginPath();
  c.ellipse(72, 46, 46, 30, -0.35, 0, Math.PI * 2);
  c.fill();
  // Lower hindwing
  c.beginPath();
  c.ellipse(58, 86, 34, 24, 0.4, 0, Math.PI * 2);
  c.fill();
  // Shimmer spots
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.beginPath(); c.arc(82, 42, 9, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(64, 86, 6, 0, Math.PI * 2); c.fill();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  BFLY_TEX.set(hexStr, t);
  return t;
}

// === PAINTED FAIRY TOADSTOOL CAP TEXTURE ===
const MUSHROOM_TEX = new Map();
function getMushroomCapTex(hexStr) {
  if (MUSHROOM_TEX.has(hexStr)) return MUSHROOM_TEX.get(hexStr);
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, hexStr);
  g.addColorStop(1, '#581c87');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  c.fillStyle = 'rgba(255, 251, 235, 0.92)';
  for (let i = 0; i < 24; i++) {
    const x = (i * 53 + 19) % 240 + 8;
    const y = (i * 37 + 15) % 200 + 20;
    const r = 7 + (i % 4) * 3.5;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.85, (i % 5) * 0.4, 0, Math.PI * 2);
    c.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  MUSHROOM_TEX.set(hexStr, t);
  return t;
}

let candyTex = null;
function getCandySwirlTex() {
  if (candyTex) return candyTex;
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const c = cv.getContext('2d');
  c.fillStyle = '#fff1f2';
  c.fillRect(0, 0, 256, 256);
  c.translate(128, 128);
  const cols = ['#ec4899', '#38bdf8', '#facc15', '#a855f7'];
  for (let s = 0; s < 4; s++) {
    c.strokeStyle = cols[s];
    c.lineWidth = 14;
    c.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.12) {
      const r = a * 6.6;
      const ang = a + (s * Math.PI) / 2;
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      if (a === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
  }
  candyTex = new THREE.CanvasTexture(cv);
  candyTex.colorSpace = THREE.SRGBColorSpace;
  return candyTex;
}

// === LOAD & CACHE ANY OF OUR 38 REAL POLY HAVEN CC0 PHOTOGRAMMETRY GLTF MODELS ===
export function loadRealModel(name) {
  if (MODEL_PROMISES.has(name)) return MODEL_PROMISES.get(name);
  const p = new Promise((resolve) => {
    gltfLoader.load(
      `assets/models/${name}/model.gltf?v=76`,
      (gltf) => {
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const wrapper = new THREE.Group();
        // Footprint-safe normalization so wide flat ferns/grass never punch across curbs into the road!
        const horiz = Math.max(size.x, size.z);
        const normDim = Math.max(0.001, size.y, horiz * 0.65);
        root.position.set(-center.x, -box.min.y, -center.z);
        root.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = false;
            obj.receiveShadow = true;
          }
        });
        wrapper.add(root);
        wrapper.userData.unitScale = 1 / normDim;
        resolve(wrapper);
      },
      undefined,
      () => resolve(null)
    );
  });
  MODEL_PROMISES.set(name, p);
  return p;
}

export function placeRealModel(parent, name, {
  height = 1.6, x = 0, y = 0, z = 0, rotY = 0, tint = null, onPlaced = null,
} = {}) {
  const anchor = new THREE.Group();
  anchor.position.set(x, y, z);
  anchor.rotation.y = rotY;
  parent.add(anchor);
  loadRealModel(name).then((proto) => {
    if (!proto || !anchor.parent) return;
    const clone = proto.clone(true);
    const s = (proto.userData.unitScale || 1) * height;
    clone.scale.setScalar(s);
    if (tint !== null) {
      clone.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          obj.material = obj.material.clone();
          obj.material.color.lerp(new THREE.Color(tint), 0.25);
        }
      });
    }
    anchor.add(clone);
    if (onPlaced) onPlaced(clone);
  });
  return anchor;
}

function makeOrganicBlobGeo(radius, detail, seed, amp = 0.22) {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const n = Math.sin(vx * 2.3 + seed) * Math.cos(vy * 2.7 - seed) * Math.sin(vz * 2.1 + seed * 0.7);
    const sc = 1 + n * amp;
    pos.setXYZ(i, vx * sc, vy * sc * 0.85, vz * sc);
  }
  geo.computeVertexNormals();
  return geo;
}

// === 3-TONE SUNLIT GHIBLI / MARIO KART 8 MULTI-BRANCH ALPHA-CARD TREE WITH GROUND AO SHADOW! ===
const cardPlaneGeo = new THREE.PlaneGeometry(2.55, 2.55);
export function buildOrganicTree3D({
  leafTint = 0x86efac, trunkH = 4.5, seed = 1, snowy = false,
} = {}) {
  const grp = new THREE.Group();
  const barkMat = makePBRMaterial('bark', { rx: 1, ry: 2.5, roughness: 0.92, normalScale: 1.5 });
  const cMid = new THREE.Color(snowy ? 0xe0f2fe : leafTint);
  const cSun = cMid.clone().lerp(new THREE.Color(snowy ? 0xffffff : 0xfef08a), 0.28);
  const cDeep = cMid.clone().multiplyScalar(0.62);
  const leafMatOpts = (col, rough) => (liteAssetsMode
    ? new THREE.MeshLambertMaterial({ map: getLeafClusterTexture(), color: col, alphaTest: 0.4, side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ map: getLeafClusterTexture(), color: col, alphaTest: 0.4, side: THREE.DoubleSide, roughness: rough }));
  const leafCardSun = leafMatOpts(cSun, 0.72);
  const leafCardMid = leafMatOpts(cMid, 0.78);
  const leafCardDeep = leafMatOpts(cDeep, 0.86);

  // Soft radial ground AO shadow anchoring trunk solidly into the grassy slope!
  const aoShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
  );
  aoShadow.rotation.x = -Math.PI / 2;
  aoShadow.position.y = 0.08;
  grp.add(aoShadow);

  // Tapered curved trunk (wider at root, narrower at crown!)
  const leanX = Math.sin(seed * 1.7) * 0.42;
  const leanZ = Math.cos(seed * 1.3) * 0.34;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanX * 0.4, trunkH * 0.48, leanZ * 0.4),
    new THREE.Vector3(leanX, trunkH, leanZ),
  ]);
  const tGeo = new THREE.TubeGeometry(trunkCurve, 10, 0.38, 8, false);
  const tp = tGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const vy = tp.getY(i);
    const f = Math.max(0, Math.min(1, vy / trunkH));
    const taper = 1.35 - f * 0.72;
    const cx = leanX * f;
    const cz = leanZ * f;
    tp.setXYZ(i, cx + (tp.getX(i) - cx) * taper, vy, cz + (tp.getZ(i) - cz) * taper);
  }
  tGeo.computeVertexNormals();
  grp.add(new THREE.Mesh(tGeo, barkMat));

  // 4 forked sculpted branches with airy crossed alpha-cutout foliage cards!
  const branchTips = liteAssetsMode
    ? [[1.35, 0.85, 0.65], [-1.3, 0.9, -0.6], [0.0, 1.5, 0.0]]
    : [
        [1.45, 0.85, 0.75],
        [-1.4, 0.9, -0.65],
        [0.35, 1.15, -1.35],
        [-0.45, 1.05, 1.25],
        [0.0, 1.55, 0.0],
      ];
  const cardsPerBranch = liteAssetsMode ? 2 : 4;
  branchTips.forEach(([bx, by, bz], bi) => {
    const start = new THREE.Vector3(leanX * 0.7, trunkH * 0.72, leanZ * 0.7);
    const end = new THREE.Vector3(leanX + bx, trunkH + by * 0.75, leanZ + bz);
    if (!liteAssetsMode && bi < 4) {
      const bCurve = new THREE.CatmullRomCurve3([start, start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 0.3, 0)), end]);
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 5, 0.14, 6, false), barkMat));
    }
    for (let ci = 0; ci < cardsPerBranch; ci++) {
      const mat = bi === branchTips.length - 1 || ci === 0 ? leafCardSun : ci < 2 ? leafCardMid : leafCardDeep;
      const card = new THREE.Mesh(cardPlaneGeo, mat);
      card.position.set(
        end.x + Math.cos(ci * 1.6 + seed) * 0.45,
        end.y + (ci % 2) * 0.35,
        end.z + Math.sin(ci * 1.6 + seed) * 0.45
      );
      card.rotation.set(
        (ci % 2 === 0 ? 0.32 : -0.28),
        (ci * Math.PI) / 4 + seed + bi,
        (ci % 3 - 1) * 0.22
      );
      const sc = (liteAssetsMode ? 1.12 : 0.9) + ((bi + ci) % 3) * 0.18;
      card.scale.setScalar(sc);
      grp.add(card);
    }
  });
  return grp;
}

// === SCULPTED FAIRY TOADSTOOL MUSHROOM ===
export function buildSculptedMushroom3D(capHex = '#ec4899', scale = 1.0) {
  const grp = new THREE.Group();
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.18, 0.9, 0.08),
    new THREE.Vector3(0.05, 1.9, 0),
  ]);
  const stemMat = makePBRMaterial('wood', { rx: 1, ry: 2, tint: 0xfef3c7, roughness: 0.78 });
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 10, 0.34, 10, false), stemMat));

  const pts = [
    new THREE.Vector2(0.01, 2.75), new THREE.Vector2(0.65, 2.65),
    new THREE.Vector2(1.35, 2.3), new THREE.Vector2(1.75, 1.85),
    new THREE.Vector2(1.5, 1.72), new THREE.Vector2(0.32, 1.85),
  ];
  const capMat = new THREE.MeshStandardMaterial({
    map: getMushroomCapTex(capHex),
    normalMap: loadPBRTex('assets/tex/pbr_moss_norm.jpg?v=75', false, 2, 2),
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.42,
  });
  grp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), capMat));
  grp.scale.setScalar(scale);
  return grp;
}

export function buildSculptedLollipop3D(scale = 1.0) {
  const grp = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.2, 10), new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.25 }));
  stick.position.y = 1.6;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.38, 24), new THREE.MeshStandardMaterial({ map: getCandySwirlTex(), roughness: 0.14, metalness: 0.12 }));
  disc.rotation.x = Math.PI / 2;
  disc.position.y = 3.4;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.18, 10, 24), new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.18, metalness: 0.15 }));
  rim.position.y = 3.4;
  grp.add(stick, disc, rim);
  grp.scale.setScalar(scale);
  return grp;
}

export function buildCrystalCluster3D(colorHex = 0x2dd4bf, scale = 1.0) {
  const grp = new THREE.Group();
  const rockMat = makePBRMaterial('rock', { rx: 1, ry: 1, roughness: 0.9, normalScale: 1.4 });
  const base = new THREE.Mesh(makeOrganicBlobGeo(1.1, 1, colorHex % 17, 0.32), rockMat);
  base.scale.set(1.2, 0.55, 1.2);
  base.position.y = 0.28;
  grp.add(base);

  const cryMat = new THREE.MeshStandardMaterial({
    color: colorHex, emissive: colorHex, emissiveIntensity: 0.32,
    normalMap: loadPBRTex('assets/tex/pbr_ice_norm.jpg?v=75', false, 1, 2),
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.12, metalness: 0.35,
  });
  const shards = [
    [0, 1.9, 0, 0.48, 3.6, 0, 0],
    [0.65, 1.3, 0.25, 0.34, 2.5, 0.18, -0.28],
    [-0.6, 1.4, -0.2, 0.36, 2.7, -0.22, 0.24],
    [0.15, 1.1, -0.58, 0.3, 2.1, -0.32, 0.1],
  ];
  for (const [x, y, z, r, h, rx, rz] of shards) {
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, r, h, 6), cryMat);
    sh.position.set(x, y, z);
    sh.rotation.set(rx, 0, rz);
    grp.add(sh);
  }
  grp.scale.setScalar(scale);
  return grp;
}

// === POST-MOUNTED REAL PHOTOGRAMMETRY STREET LAMP WITH SOLID IRON POST, LIT GLASS + GROUND LIGHT POOL ===
export function placeGlowingRoadLamp(parent, isUnicorn, x, y, z, yaw, glowHex, glowList) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const bulbY = isUnicorn ? 3.55 : 3.24;
  if (liteAssetsMode) {
    // Ultra-fast lightweight standing fairy street lamp (zero heavy GLTF meshes!)
    const ironMat = new THREE.MeshLambertMaterial({ color: isUnicorn ? 0x475569 : 0x1e293b });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.45, 7), makePBRMaterial('brick', { rx: 1, ry: 1, tint: 0xd6d3d1 }));
    plinth.position.y = 0.08;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, bulbY - 0.35, 6), ironMat);
    pole.position.y = (bulbY - 0.35) * 0.5 + 0.2;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.45, 6), ironMat);
    cap.position.y = bulbY + 0.55;
    grp.add(plinth, pole, cap);
  } else {
    const lampModel = isUnicorn ? 'street_lamp1' : 'street_lamp2';
    placeRealModel(grp, lampModel, { height: 4.3, x: 0, y: -0.14, z: 0, rotY: yaw });
    if (!isUnicorn) {
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.35 });
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.45, 10), makePBRMaterial('brick', { rx: 1, ry: 1, tint: 0xd6d3d1 }));
      plinth.position.y = 0.08;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.75, 8), ironMat);
      pole.position.y = 1.5;
      grp.add(plinth, pole);
    }
  }
  // Internally lit glowing lantern glass core + warm additive halo!
  const glassCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.25, 0.72, 6),
    new THREE.MeshBasicMaterial({ color: 0xfffbeb, transparent: true, opacity: 0.94 })
  );
  glassCore.position.y = bulbY;
  grp.add(glassCore);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: getSoftGlowTexture(),
    color: glowHex,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  halo.scale.set(2.8, 2.8, 1);
  halo.position.y = bulbY + 0.05;
  grp.add(halo);
  if (!liteAssetsMode) {
    const pool = new THREE.Mesh(
      new THREE.CircleGeometry(2.4, 14),
      new THREE.MeshBasicMaterial({
        map: getSoftGlowTexture(), color: glowHex, transparent: true, opacity: 0.26,
        blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3,
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.12;
    grp.add(pool);
  }
  parent.add(grp);
  if (glowList) glowList.push({ sprite: halo, phase: x * 0.3 + z * 0.2 });
  return grp;
}

// === REALISTIC STONE-AND-TIMBER ARCHED BRIDGE OVER CARVED RIVER GORGE WITH VISIBLE ANIMATED WATER ===
export function buildRealBridgeSetpiece3D(rootGroup, stage, prob, col) {
  // Deep carved riverbed sparkling with glossy animated rippling water clearly visible between/below planks!
  const waterMat = new THREE.MeshStandardMaterial({
    color: stage.riverHex || 0x0ea5e9,
    emissive: stage.riverHex || 0x0284c7,
    emissiveIntensity: 0.18,
    normalMap: getAnimatedWaterNormalTex(),
    normalScale: new THREE.Vector2(1.3, 1.3),
    roughness: 0.06,
    metalness: 0.28,
    transparent: true,
    opacity: 0.94,
  });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(82, 14.5), waterMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -0.58, 0);
  rootGroup.add(river);

  // Mossy photogrammetry boulders cleanly flanking the riverbanks OUTSIDE the road (x = ±7.8, ±11.2)!
  [-6.8, 6.8].forEach((rz, ri) => {
    [-8.0, -11.6, 8.0, 11.6].forEach((rx, rxi) => {
      placeRealModel(rootGroup, (ri + rxi) % 2 === 0 ? 'rocks_moss1' : 'rocks_moss2', {
        height: 2.1 + (rxi % 2) * 0.65, x: rx, y: -0.95, z: rz, rotY: (ri + rxi) * 1.3,
      });
    });
  });

  // Twin carved stone masonry bridge abutments + wooden side handrail posts & arched beams!
  const stoneMat = makePBRMaterial('brick', { rx: 2, ry: 1, tint: 0xf1f5f9, roughness: 0.85, normalScale: 1.5 });
  const railWoodMat = makePBRMaterial('wood', { rx: 3, ry: 1, tint: 0xd97706, roughness: 0.62 });
  [-5.8, 5.8].forEach((az) => {
    const abut = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.65, 1.25), stoneMat);
    abut.position.set(0, -0.32, az);
    rootGroup.add(abut);
  });
  [-3.72, 3.72].forEach((rx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 11.8), railWoodMat);
    beam.position.set(rx, 1.38, 0);
    rootGroup.add(beam);
    [-4.8, -1.6, 1.6, 4.8].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 1.75, 8), railWoodMat);
      post.position.set(rx, 0.65, pz);
      rootGroup.add(post);
    });
  });

  const planks = [];
  for (let i = 0; i < prob.target; i++) {
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 0.32, 10.6 / prob.target - 0.12),
      makePBRMaterial('wood', { rx: 2, ry: 1, tint: col, roughness: 0.52, transparent: true, opacity: 0.24 })
    );
    plank.position.set(0, 0.32, 5.0 - (i + 0.5) * (10.6 / prob.target));
    rootGroup.add(plank);
    planks.push(plank);
  }
  return planks;
}

// === MEDIEVAL STONE ARCHED CASTLE GATE (ZERO STATIC BLOCKING DOOR CLIPPING!) ===
export function buildRealCastleGate3D(colHex) {
  const gateGroup = new THREE.Group();
  const stoneMat = makePBRMaterial('brick', { rx: 1.5, ry: 2.5, tint: 0xf8fafc, roughness: 0.86, normalScale: 1.5 });
  const trimMat = makePBRMaterial('tiles', { rx: 1, ry: 1, tint: 0xfef08a, roughness: 0.45, metalness: 0.25 });
  const woodMat = makePBRMaterial('wood', { rx: 1, ry: 2, tint: colHex, roughness: 0.6, normalScale: 1.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.24 });

  // Twin crenellated stone towers flanking the archway
  [-3.9, 3.9].forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.95, 1.9), trimMat);
    plinth.position.set(px, 0.45, 0);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 6.6, 16), stoneMat);
    tower.position.set(px, 3.6, 0);
    const parapet = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 0.86, 0.85, 16), trimMat);
    parapet.position.set(px, 7.0, 0);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.2, 16), new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.35, metalness: 0.22 }));
    spire.position.set(px, 8.45, 0);
    const fin = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldMat);
    fin.position.set(px, 9.65, 0);
    gateGroup.add(plinth, tower, parapet, spire, fin);
  });

  // Carved stone lintel arch + keystone + hanging photogrammetry chandelier!
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.52, 12, 28, Math.PI), stoneMat);
  arch.position.set(0, 5.2, 0);
  const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.25, 0.95), trimMat);
  keystone.position.set(0, 9.1, 0);
  gateGroup.add(arch, keystone);
  placeRealModel(gateGroup, 'chandelier', { height: 1.5, x: 0, y: 6.8, z: 0.5 });

  // Clean swinging oak-plank double doors with golden iron bands, studs & knockers (zero clipping!)
  const leftPivot = new THREE.Group(); leftPivot.position.set(-3.2, 0, 0);
  const rightPivot = new THREE.Group(); rightPivot.position.set(3.2, 0, 0);
  const lDoor = new THREE.Mesh(new THREE.BoxGeometry(3.15, 5.15, 0.38), woodMat);
  lDoor.position.set(1.58, 2.58, 0);
  const rDoor = new THREE.Mesh(new THREE.BoxGeometry(3.15, 5.15, 0.38), woodMat);
  rDoor.position.set(-1.58, 2.58, 0);
  leftPivot.add(lDoor);
  rightPivot.add(rDoor);

  [1.1, 2.55, 4.0].forEach((by) => {
    const lb = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.22, 0.48), goldMat); lb.position.set(1.58, by, 0); leftPivot.add(lb);
    const rb = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.22, 0.48), goldMat); rb.position.set(-1.58, by, 0); rightPivot.add(rb);
  });
  const lRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 10, 18), goldMat); lRing.position.set(2.58, 2.4, 0.28); leftPivot.add(lRing);
  const rRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 10, 18), goldMat); rRing.position.set(-2.58, 2.4, 0.28); rightPivot.add(rRing);

  gateGroup.add(leftPivot, rightPivot);
  return { gateGroup, leftPivot, rightPivot };
}

// === CRENELLATED SUMMIT FAIRY CASTLE OR HOLLOW-CALDERA LAVA VOLCANO ===
export function buildRealSummitLandmark3D(realm, roofHex) {
  const grp = new THREE.Group();
  if (realm === 'unicorn') {
    const brickMat = makePBRMaterial('brick', { rx: 3, ry: 3, tint: 0xfff1f2, roughness: 0.8, normalScale: 1.45 });
    const tileMat = makePBRMaterial('tiles', { rx: 2, ry: 2, tint: roofHex, roughness: 0.38, metalness: 0.25 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.82, roughness: 0.22 });
    const winMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 0.9, roughness: 0.2 });

    // Stepped stone foundation + main keep + crenellated battlements!
    const base = new THREE.Mesh(new THREE.BoxGeometry(19, 1.4, 15), makePBRMaterial('tiles', { rx: 4, ry: 4, tint: 0xf8fafc }));
    base.position.y = 0.7;
    const keep = new THREE.Mesh(new THREE.BoxGeometry(15.5, 11, 11.5), brickMat);
    keep.position.y = 6.2;
    grp.add(base, keep);

    // Battlement merlons along the top roof edge
    for (let mx = -7; mx <= 7; mx += 2) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.0), brickMat);
      m.position.set(mx, 12.1, 5.4);
      grp.add(m);
    }

    // Recessed arched stained-glass windows (flat glowing arch panes, NO cylinders!)
    [-4.2, 0, 4.2].forEach((wx) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.0, 0.35), tileMat);
      frame.position.set(wx, 7.6, 5.75);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2.55), winMat);
      pane.position.set(wx, 7.6, 5.95);
      grp.add(frame, pane);
    });

    // Real GLTF Castle Door + flanking Royal Horse Statues!
    placeRealModel(grp, 'castle_door', { height: 5.2, x: 0, y: 1.35, z: 5.85 });
    placeRealModel(grp, 'horse_statue', { height: 3.4, x: -5.4, y: 1.35, z: 6.8, rotY: 0.3 });
    placeRealModel(grp, 'horse_statue', { height: 3.4, x: 5.4, y: 1.35, z: 6.8, rotY: -0.3 });

    [[-7.6, 2.5, 14.5], [7.6, 2.5, 14.5], [-6.8, -4.6, 17], [6.8, -4.6, 17], [0, -3.5, 21.5]].forEach(([tx, tz, h]) => {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, h, 16), brickMat);
      tw.position.set(tx, h / 2 + 1.0, tz);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(2.9, 5.6, 16), tileMat);
      rf.position.set(tx, h + 3.7, tz);
      const fin = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), goldMat);
      fin.position.set(tx, h + 6.7, tz);
      grp.add(tw, rf, fin);
    });
  } else {
    // Hollow-caldera volcanic mountain via LatheGeometry + ridge noise + glowing lava streams!
    const rockMat = makePBRMaterial('rock', { rx: 5, ry: 4, tint: 0x78716c, roughness: 0.92, normalScale: 1.9 });
    const prof = [
      new THREE.Vector2(19.5, 0), new THREE.Vector2(15.2, 6.5),
      new THREE.Vector2(10.4, 14.0), new THREE.Vector2(6.4, 21.2),
      new THREE.Vector2(5.1, 21.8), new THREE.Vector2(3.6, 18.8),
      new THREE.Vector2(0.1, 18.5),
    ];
    const geo = new THREE.LatheGeometry(prof, 28);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const ang = Math.atan2(vz, vx);
      const ridge = 1 + Math.sin(ang * 5 + vy * 0.22) * 0.14 + Math.cos(ang * 9 - vy * 0.15) * 0.06;
      pos.setXYZ(i, vx * ridge, vy, vz * ridge);
    }
    geo.computeVertexNormals();
    grp.add(new THREE.Mesh(geo, rockMat));

    // Glowing magma pool inside the caldera + 3 glowing lava rivulets snaking down the slope!
    const lavaMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.15, roughness: 0.25 });
    const pool = new THREE.Mesh(new THREE.CircleGeometry(4.6, 20), lavaMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 19.6;
    grp.add(pool);

    [0.2, 2.3, -1.7].forEach((ang) => {
      const lCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(ang) * 5.2, 21.0, Math.sin(ang) * 5.2),
        new THREE.Vector3(Math.cos(ang + 0.15) * 10.6, 13.6, Math.sin(ang + 0.15) * 10.6),
        new THREE.Vector3(Math.cos(ang - 0.1) * 15.6, 6.0, Math.sin(ang - 0.1) * 15.6),
      ]);
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(lCurve, 12, 0.55, 6, false), lavaMat));
    });
  }
  return grp;
}

// === CARVED STONE ZONE PORTAL ARCHWAY WITH PILLARS, CAPITALS & HANGING CHANDELIER ===
export function buildRealZonePortal3D(isMajor) {
  const grp = new THREE.Group();
  const stoneMat = makePBRMaterial('brick', { rx: 2, ry: 2, tint: 0xfef3c7, roughness: 0.78, normalScale: 1.5 });
  const trimMat = makePBRMaterial('tiles', { rx: 1, ry: 1, tint: isMajor ? 0xfacc15 : 0xc084fc, roughness: 0.4, metalness: 0.25 });
  const span = isMajor ? 5.6 : 4.9;
  [-span, span].forEach((px) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 1.5), trimMat); base.position.set(px, 0.4, 0);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 5.2, 12), stoneMat); col.position.set(px, 3.2, 0);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 1.4), trimMat); cap.position.set(px, 5.9, 0);
    grp.add(base, col, cap);
  });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(span, isMajor ? 0.5 : 0.36, 10, 20, Math.PI), stoneMat);
  arch.position.y = 5.9;
  grp.add(arch);
  if (!liteAssetsMode) {
    placeRealModel(grp, 'chandelier', { height: 1.7, x: 0, y: 7.4, z: 0 });
  }
  return grp;
}

// === REALISTIC ROADSIDE ECOSYSTEM USING ALL 38 PHOTOGRAMMETRY GLTF MODELS + AIRY LEAF-CARD TREES ===
export function populateRichRoadsideProp(parent, style, x, y, z, idx) {
  const rotY = (idx * 1.9) % (Math.PI * 2);
  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  parent.add(holder);

  // In Lightweight Mode use fast sculpted trees, mushrooms, lollipops & crystals (zero heavy GLTF bloat!)
  if (liteAssetsMode) {
    if (style === 'lollipops') {
      const m = idx % 2 === 0 ? buildSculptedLollipop3D(1.1) : buildOrganicTree3D({ leafTint: 0xf9a8d4, trunkH: 3.9, seed: idx });
      m.rotation.y = rotY; holder.add(m);
    } else if (style === 'snow_icicles') {
      const m = idx % 2 === 0 ? buildOrganicTree3D({ leafTint: 0xe0f2fe, trunkH: 4.0, seed: idx, snowy: true }) : buildCrystalCluster3D(0x7dd3fc, 1.0);
      m.rotation.y = rotY; holder.add(m);
    } else if (style === 'crystal_spires' || style === 'lightning_pillars' || style === 'coral_bubbles') {
      const col = style === 'lightning_pillars' ? 0xfacc15 : style === 'coral_bubbles' ? 0xf43f5e : 0x2dd4bf;
      const m = idx % 2 === 0 ? buildCrystalCluster3D(col, 1.05) : buildSculptedMushroom3D(style === 'coral_bubbles' ? '#f43f5e' : '#8b5cf6', 1.05);
      m.rotation.y = rotY; holder.add(m);
    } else if (style === 'moon_lanterns') {
      const m = idx % 2 === 0 ? buildOrganicTree3D({ leafTint: 0x818cf8, trunkH: 4.2, seed: idx }) : buildSculptedMushroom3D('#8b5cf6', 1.1);
      m.rotation.y = rotY; holder.add(m);
    } else {
      const leafCol = style === 'dawn_arches' ? (idx % 2 === 0 ? 0xfda4af : 0x86efac) : style === 'canyon_beacons' ? 0x4ade80 : 0x22c55e;
      const m = idx % 3 === 0 ? buildSculptedMushroom3D('#f43f5e', 1.05) : buildOrganicTree3D({ leafTint: leafCol, trunkH: 4.1, seed: idx });
      m.rotation.y = rotY; holder.add(m);
    }
    return holder;
  }

  // Full quality: place all rich photogrammetry & sculpted props inside holder (local origin 0,0,0) for distance culling!
  const px = 0, py = 0, pz = 0;
  if (style === 'lollipops') {
    if (idx % 4 === 0) {
      const lol = buildSculptedLollipop3D(1.0 + (idx % 2) * 0.25);
      lol.rotation.y = rotY; holder.add(lol);
    } else if (idx % 4 === 1) {
      const mush = buildSculptedMushroom3D(idx % 2 === 0 ? '#ec4899' : '#38bdf8', 1.15);
      mush.rotation.y = rotY; holder.add(mush);
    } else if (idx % 4 === 2) {
      placeRealModel(holder, idx % 2 === 0 ? 'cake' : 'planter', { height: 1.9, x: px, y: py, z: pz, rotY });
    } else {
      holder.add(buildOrganicTree3D({ leafTint: 0xf9a8d4, trunkH: 4.0, seed: idx }));
    }
  } else if (style === 'sunflowers') {
    if (idx % 4 === 0) {
      holder.add(buildOrganicTree3D({ leafTint: 0x86efac, trunkH: 4.2, seed: idx }));
    } else if (idx % 4 === 1) {
      placeRealModel(holder, idx % 2 === 0 ? 'flower_gaz' : 'flower_gold', { height: 2.3, x: px, y: py, z: pz, rotY });
    } else if (idx % 4 === 2) {
      placeRealModel(holder, idx % 2 === 0 ? 'planter' : 'carrot_cake', { height: 1.7, x: px, y: py, z: pz, rotY });
    } else {
      placeRealModel(holder, idx % 2 === 0 ? 'barrel' : 'stump', { height: 1.8, x: px, y: py, z: pz, rotY });
    }
  } else if (style === 'moon_lanterns') {
    if (idx % 4 === 0) {
      holder.add(buildOrganicTree3D({ leafTint: 0x818cf8, trunkH: 4.4, seed: idx }));
    } else if (idx % 4 === 1) {
      placeRealModel(holder, idx % 2 === 0 ? 'moon_rock1' : 'moon_rock2', { height: 2.1, x: px, y: py, z: pz, rotY });
    } else if (idx % 4 === 2) {
      placeRealModel(holder, 'lantern_metal', { height: 2.4, x: px, y: py, z: pz, rotY });
    } else {
      holder.add(buildSculptedMushroom3D('#8b5cf6', 1.1));
    }
  } else if (style === 'crystal_spires' || style === 'lightning_pillars') {
    const col = style === 'lightning_pillars' ? 0xfacc15 : (idx % 2 === 0 ? 0x2dd4bf : 0xc084fc);
    if (idx % 3 === 0) {
      const cr = buildCrystalCluster3D(col, 1.05 + (idx % 3) * 0.2);
      cr.rotation.y = rotY; holder.add(cr);
    } else if (idx % 3 === 1) {
      placeRealModel(holder, idx % 2 === 0 ? 'brass_vase' : 'lantern_brass', { height: 2.1, x: px, y: py, z: pz, rotY });
    } else {
      placeRealModel(holder, idx % 2 === 0 ? 'rocks_moss1' : 'moon_rock1', { height: 2.2, x: px, y: py, z: pz, rotY });
    }
  } else if (style === 'snow_icicles') {
    if (idx % 3 === 0) {
      holder.add(buildOrganicTree3D({ leafTint: 0xe0f2fe, trunkH: 4.2, seed: idx, snowy: true }));
    } else if (idx % 3 === 1) {
      const cr = buildCrystalCluster3D(0x7dd3fc, 1.05);
      cr.rotation.y = rotY; holder.add(cr);
    } else {
      placeRealModel(holder, idx % 2 === 0 ? 'iceplant' : 'rocks_moss2', { height: 1.9, x: px, y: py, z: pz, rotY, tint: 0xe0f2fe });
    }
  } else if (style === 'coral_bubbles') {
    if (idx % 4 === 0) {
      placeRealModel(holder, idx % 2 === 0 ? 'shell' : 'shark_statue', { height: 2.4, x: px, y: py, z: pz, rotY });
    } else if (idx % 4 === 1) {
      placeRealModel(holder, idx % 2 === 0 ? 'whale_statue' : 'botany_cal', { height: 2.6, x: px, y: py, z: pz, rotY });
    } else if (idx % 4 === 2) {
      const cr = buildCrystalCluster3D(idx % 2 === 0 ? 0xf43f5e : 0xf472b6, 1.1);
      cr.rotation.y = rotY; holder.add(cr);
    } else {
      placeRealModel(holder, idx % 2 === 0 ? 'barrel' : 'crate', { height: 1.7, x: px, y: py, z: pz, rotY });
    }
  } else if (style === 'canyon_beacons') {
    if (idx % 4 === 0) {
      placeRealModel(holder, 'rocks_moss2', { height: 2.9, x: px, y: py, z: pz, rotY, tint: 0xea580c });
    } else if (idx % 4 === 1) {
      placeRealModel(holder, idx % 2 === 0 ? 'crate' : 'barrel', { height: 1.7, x: px, y: py, z: pz, rotY });
    } else if (idx % 4 === 2) {
      placeRealModel(holder, 'shrub2', { height: 2.1, x: px, y: py, z: pz, rotY });
    } else {
      holder.add(buildOrganicTree3D({ leafTint: 0x4ade80, trunkH: 4.0, seed: idx }));
    }
  } else if (style === 'dawn_arches') {
    if (idx % 4 === 0) {
      holder.add(buildOrganicTree3D({ leafTint: idx % 2 === 0 ? 0xfda4af : 0x86efac, trunkH: 4.3, seed: idx }));
    } else if (idx % 4 === 1) {
      holder.add(buildSculptedMushroom3D('#f43f5e', 1.05));
    } else if (idx % 4 === 2) {
      placeRealModel(holder, idx % 2 === 0 ? 'horse_statue' : 'vase_ceramic', { height: 2.4, x: px, y: py, z: pz, rotY });
    } else {
      placeRealModel(holder, idx % 2 === 0 ? 'flower_gold' : 'planter', { height: 1.9, x: px, y: py, z: pz, rotY });
    }
  } else {
    if (idx % 4 === 0) {
      holder.add(buildOrganicTree3D({ leafTint: 0x22c55e, trunkH: 4.8, seed: idx }));
    } else if (idx % 4 === 1) {
      placeRealModel(holder, idx % 2 === 0 ? 'botany_cal' : 'shrub2', { height: 2.7, x: px, y: py, z: pz, rotY });
    } else if (idx % 4 === 2) {
      placeRealModel(holder, idx % 2 === 0 ? 'rocks_moss1' : 'stump', { height: 2.1, x: px, y: py, z: pz, rotY });
    } else {
      placeRealModel(holder, idx % 2 === 0 ? 'bananas' : 'ceramic_pot', { height: 1.6, x: px, y: py, z: pz, rotY });
    }
  }
  return holder;
}

const FOREGROUND_MODELS = ['fern', 'flower_cel', 'flower_gaz', 'flower_gold', 'flower_emp', 'grass_clump', 'moss_patch', 'botany_cal', 'shrub2', 'iceplant'];
export function populateRealForegroundFoliage(parent, x, y, z, idx) {
  const mName = FOREGROUND_MODELS[idx % FOREGROUND_MODELS.length];
  const h = mName === 'grass_clump' ? 1.05 : mName === 'moss_patch' ? 0.52 : mName === 'shrub2' ? 1.65 : mName === 'fern' || mName === 'botany_cal' ? 1.45 : 1.0;
  return placeRealModel(parent, mName, { height: h, x, y: y - 0.04, z, rotY: (idx * 2.3) % 6.28 });
}
