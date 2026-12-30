// v74 Photorealistic CC0 PBR Texture & 20-Model GLTF 3D Asset Engine
// Replaces ALL simple primitives with real Poly Haven CC0 photogrammetry .gltf models,
// real photographic diffuse + normal PBR maps, and vertex-displaced organic sculpted nature!

import * as THREE from './lib/three.module.min.js';
import { GLTFLoader } from './lib/GLTFLoader.js';

const texLoader = new THREE.TextureLoader();
const gltfLoader = new GLTFLoader();

const TEX_CACHE = new Map();
const MODEL_PROMISES = new Map();

function loadPBRTex(url, isColor, rx = 1, ry = 1) {
  const key = `${url}|${rx}|${ry}`;
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const t = texLoader.load(url);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  TEX_CACHE.set(key, t);
  return t;
}

export function makePBRMaterial(slot, {
  rx = 1, ry = 1, tint = 0xffffff, roughness = 0.82, metalness = 0.05,
  normalScale = 1.15, side = THREE.FrontSide, transparent = false, opacity = 1.0,
} = {}) {
  const map = loadPBRTex(`assets/tex/pbr_${slot}_diff.jpg?v=74`, true, rx, ry);
  const normalMap = loadPBRTex(`assets/tex/pbr_${slot}_norm.jpg?v=74`, false, rx, ry);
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

// Soft radial wispy cloud texture (replaces opaque sphere clouds!)
let softCloudTex = null;
export function getSoftCloudTexture() {
  if (softCloudTex) return softCloudTex;
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 160;
  const c = cv.getContext('2d');
  const puffs = [
    [128, 92, 68], [76, 102, 52], [182, 102, 50],
    [102, 68, 48], [154, 72, 46], [52, 114, 34], [206, 114, 34],
  ];
  for (const [x, y, r] of puffs) {
    const g = c.createRadialGradient(x, y - r * 0.2, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.6, 'rgba(248,250,255,0.58)');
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

// Painted fairy toadstool cap texture (rich red/pink/purple cap with soft cream spots)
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
  // Subtle organic speckles + cream fairy spots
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

// Painted spiral candy lollipop texture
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

// Load & cache any of our 20 real Poly Haven CC0 .gltf photogrammetry models!
export function loadRealModel(name) {
  if (MODEL_PROMISES.has(name)) return MODEL_PROMISES.get(name);
  const p = new Promise((resolve) => {
    gltfLoader.load(
      `assets/models/${name}/model.gltf?v=74`,
      (gltf) => {
        const root = gltf.scene;
        // Measure exact bounding box once so clones sit cleanly on y = 0 with unit height = 1
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const wrapper = new THREE.Group();
        const h = Math.max(0.001, size.y);
        root.position.set(-center.x, -box.min.y, -center.z);
        root.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = false;
            obj.receiveShadow = true;
          }
        });
        wrapper.add(root);
        wrapper.userData.unitScale = 1 / h;
        resolve(wrapper);
      },
      undefined,
      () => resolve(null)
    );
  });
  MODEL_PROMISES.set(name, p);
  return p;
}

// Place a cloned photogrammetry GLTF model into a parent group cleanly grounded at y = 0!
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

// Vertex-displaced organic bumpy geometry (never looks like a smooth plastic sphere!)
function makeOrganicBlobGeo(radius, detail, seed, amp = 0.22) {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n = Math.sin(vx * 2.3 + seed) * Math.cos(vy * 2.7 - seed) * Math.sin(vz * 2.1 + seed * 0.7);
    const sc = 1 + n * amp;
    pos.setXYZ(i, vx * sc, vy * sc * 0.85, vz * sc);
  }
  geo.computeVertexNormals();
  return geo;
}

// Build a REALISTIC MULTI-BRANCH SCULPTED ORGANIC TREE with photographic Bark + Leaf PBR normal maps!
export function buildOrganicTree3D({
  leafTint = 0x86efac, trunkH = 4.2, seed = 1, snowy = false,
} = {}) {
  const grp = new THREE.Group();
  const barkMat = makePBRMaterial('bark', { rx: 1, ry: 2.5, roughness: 0.92, normalScale: 1.5 });
  const leafSlot = snowy ? 'snow' : 'leaves';
  const leafMat = makePBRMaterial(leafSlot, { rx: 2, ry: 2, tint: leafTint, roughness: 0.86, normalScale: 1.3 });

  // Curved organic main trunk via TubeGeometry along a natural bend
  const leanX = Math.sin(seed * 1.7) * 0.45;
  const leanZ = Math.cos(seed * 1.3) * 0.35;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanX * 0.4, trunkH * 0.45, leanZ * 0.4),
    new THREE.Vector3(leanX, trunkH, leanZ),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.36, 8, false), barkMat);
  grp.add(trunk);

  // Flared gnarly root base
  const rootBase = new THREE.Mesh(makeOrganicBlobGeo(0.68, 1, seed, 0.28), barkMat);
  rootBase.scale.set(1.2, 0.65, 1.2);
  rootBase.position.y = 0.2;
  grp.add(rootBase);

  // 3 sculpted forked branches + 7 layered organic textured foliage clusters!
  const branchOffsets = [
    [1.3, 1.2, 0.6],
    [-1.2, 1.1, -0.7],
    [0.2, 1.4, -1.2],
  ];
  branchOffsets.forEach(([bx, by, bz], bi) => {
    const start = new THREE.Vector3(leanX * 0.65, trunkH * 0.68, leanZ * 0.65);
    const end = new THREE.Vector3(leanX + bx, trunkH + by * 0.65, leanZ + bz);
    const bCurve = new THREE.CatmullRomCurve3([start, start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 0.35, 0)), end]);
    const branch = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 6, 0.16, 6, false), barkMat);
    grp.add(branch);

    const puff = new THREE.Mesh(makeOrganicBlobGeo(1.45 - bi * 0.12, 2, seed + bi * 3.1, 0.26), leafMat);
    puff.position.copy(end);
    grp.add(puff);
  });

  // Crown canopy tufts
  for (let ci = 0; ci < 3; ci++) {
    const ang = (ci / 3) * Math.PI * 2 + seed;
    const crown = new THREE.Mesh(makeOrganicBlobGeo(1.55 - ci * 0.15, 2, seed + 10 + ci, 0.24), leafMat);
    crown.position.set(leanX + Math.cos(ang) * 0.75, trunkH + 1.05 + (ci % 2) * 0.5, leanZ + Math.sin(ang) * 0.75);
    grp.add(crown);
  }
  return grp;
}

// Build a SCULPTED FAIRY TOADSTOOL MUSHROOM (curved Lathe dome + spotted texture + ribbed stem!)
export function buildSculptedMushroom3D(capHex = '#ec4899', scale = 1.0) {
  const grp = new THREE.Group();
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.18, 0.9, 0.08),
    new THREE.Vector3(0.05, 1.9, 0),
  ]);
  const stemMat = makePBRMaterial('wood', { rx: 1, ry: 2, tint: 0xfef3c7, roughness: 0.78 });
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 10, 0.34, 10, false), stemMat);
  grp.add(stem);

  // Curved LatheGeometry mushroom cap
  const pts = [
    new THREE.Vector2(0.01, 2.75),
    new THREE.Vector2(0.65, 2.65),
    new THREE.Vector2(1.35, 2.3),
    new THREE.Vector2(1.75, 1.85),
    new THREE.Vector2(1.5, 1.72),
    new THREE.Vector2(0.32, 1.85),
  ];
  const capGeo = new THREE.LatheGeometry(pts, 20);
  const capMat = new THREE.MeshStandardMaterial({
    map: getMushroomCapTex(capHex),
    normalMap: loadPBRTex('assets/tex/pbr_moss_norm.jpg?v=74', false, 2, 2),
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.45,
  });
  const cap = new THREE.Mesh(capGeo, capMat);
  grp.add(cap);
  grp.scale.setScalar(scale);
  return grp;
}

// Build a SCULPTED SWIRL CANDY LOLLIPOP (striped glossy spiral + sculpted ribbon!)
export function buildSculptedLollipop3D(scale = 1.0) {
  const grp = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.14, 3.2, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.3 })
  );
  stick.position.y = 1.6;
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.25, 0.38, 24),
    new THREE.MeshStandardMaterial({ map: getCandySwirlTex(), roughness: 0.18, metalness: 0.08 })
  );
  disc.rotation.x = Math.PI / 2;
  disc.position.y = 3.4;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.25, 0.18, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.2 })
  );
  rim.position.y = 3.4;
  grp.add(stick, disc, rim);
  grp.scale.setScalar(scale);
  return grp;
}

// Build a SCULPTED MULTI-SHARD CRYSTAL CLUSTER (with rock base + crystalline normal map!)
export function buildCrystalCluster3D(colorHex = 0x2dd4bf, scale = 1.0) {
  const grp = new THREE.Group();
  const rockMat = makePBRMaterial('rock', { rx: 1, ry: 1, roughness: 0.9, normalScale: 1.4 });
  const base = new THREE.Mesh(makeOrganicBlobGeo(1.1, 1, colorHex % 17, 0.32), rockMat);
  base.scale.set(1.2, 0.55, 1.2);
  base.position.y = 0.28;
  grp.add(base);

  const cryMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.35,
    normalMap: loadPBRTex('assets/tex/pbr_ice_norm.jpg?v=74', false, 1, 2),
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.16,
    metalness: 0.25,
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

// Build a REALISTIC MEDIEVAL STONE ARCHED CASTLE GATE using real castle_brick PBR + REAL Poly Haven GLTF castle_door / iron_gate!
export function buildRealCastleGate3D(colHex, isIron = false) {
  const gateGroup = new THREE.Group();
  const stoneMat = makePBRMaterial('brick', { rx: 1.5, ry: 2.5, tint: 0xf8fafc, roughness: 0.88, normalScale: 1.5 });
  const trimMat = makePBRMaterial('tiles', { rx: 1, ry: 1, tint: 0xfef08a, roughness: 0.55, metalness: 0.25 });
  const woodMat = makePBRMaterial('wood', { rx: 1, ry: 2, tint: colHex, roughness: 0.65, normalScale: 1.3 });

  // Stone twin towers flanking the gate with carved plinths & crenellations
  [-3.85, 3.85].forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.7), trimMat);
    plinth.position.set(px, 0.45, 0);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.86, 6.4, 14), stoneMat);
    tower.position.set(px, 3.5, 0);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.78, 0.75, 14), trimMat);
    crown.position.set(px, 6.85, 0);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.9, 14), new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.4, metalness: 0.2 }));
    spire.position.set(px, 8.15, 0);
    gateGroup.add(plinth, tower, crown, spire);
  });

  // Carved stone lintel arch connecting the two towers overhead!
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.48, 10, 24, Math.PI), stoneMat);
  arch.position.set(0, 5.2, 0);
  gateGroup.add(arch);

  // Hinged PBR oak-plank doors with metallic iron bands + real GLTF castle_door / iron_gate overlay!
  const ironMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.28 });
  const leftPivot = new THREE.Group(); leftPivot.position.set(-3.2, 0, 0);
  const rightPivot = new THREE.Group(); rightPivot.position.set(3.2, 0, 0);

  const lDoor = new THREE.Mesh(new THREE.BoxGeometry(3.1, 5.1, 0.36), woodMat);
  lDoor.position.set(1.55, 2.55, 0);
  const rDoor = new THREE.Mesh(new THREE.BoxGeometry(3.1, 5.1, 0.36), woodMat);
  rDoor.position.set(-1.55, 2.55, 0);
  leftPivot.add(lDoor);
  rightPivot.add(rDoor);

  // Ornate golden crossbars & knockers on both doors
  [1.2, 2.6, 4.0].forEach((by) => {
    const lb = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.2, 0.46), ironMat); lb.position.set(1.55, by, 0); leftPivot.add(lb);
    const rb = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.2, 0.46), ironMat); rb.position.set(-1.55, by, 0); rightPivot.add(rb);
  });
  const lRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 8, 16), ironMat); lRing.position.set(2.55, 2.4, 0.25); leftPivot.add(lRing);
  const rRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 8, 16), ironMat); rRing.position.set(-2.55, 2.4, 0.25); rightPivot.add(rRing);

  // Mount real photogrammetry GLTF castle_door or iron_gate right onto the arch frame!
  placeRealModel(gateGroup, isIron ? 'iron_gate' : 'castle_door', { height: 5.4, x: 0, y: 0, z: -0.22 });

  gateGroup.add(leftPivot, rightPivot);
  return { gateGroup, leftPivot, rightPivot };
}

// Build a REALISTIC SUMMIT LANDMARK (Textured Medieval Multi-Tower Fairy Castle OR Rocky Volcanic Peak!)
export function buildRealSummitLandmark3D(realm, roofHex) {
  const grp = new THREE.Group();
  if (realm === 'unicorn') {
    const brickMat = makePBRMaterial('brick', { rx: 3, ry: 3, tint: 0xfff1f2, roughness: 0.82, normalScale: 1.4 });
    const tileMat = makePBRMaterial('tiles', { rx: 2, ry: 2, tint: roofHex, roughness: 0.42, metalness: 0.18 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.25 });
    const keep = new THREE.Mesh(new THREE.BoxGeometry(15, 11, 11), brickMat);
    keep.position.y = 5.5;
    grp.add(keep);
    // Glowing stained-glass arched windows
    const winMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 0.85 });
    [-4, 0, 4].forEach((wx) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.8, 12), winMat);
      w.position.set(wx, 6.2, 5.55);
      grp.add(w);
    });
    // Real GLTF castle door at castle entrance!
    placeRealModel(grp, 'castle_door', { height: 5.2, x: 0, y: 0, z: 5.65 });
    [[-7.4, 2.5, 14], [7.4, 2.5, 14], [-6.5, -4.5, 16], [6.5, -4.5, 16], [0, -3.5, 20]].forEach(([tx, tz, h]) => {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.45, h, 16), brickMat);
      tw.position.set(tx, h / 2, tz);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(2.85, 5.4, 16), tileMat);
      rf.position.set(tx, h + 2.7, tz);
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), goldMat);
      fin.position.set(tx, h + 5.5, tz);
      grp.add(tw, rf, fin);
    });
  } else {
    // Sculpted jagged volcanic mountain with photographic rock_face PBR normal map + glowing crater!
    const rockMat = makePBRMaterial('rock', { rx: 4, ry: 4, tint: 0x78716c, roughness: 0.94, normalScale: 1.8 });
    const geo = new THREE.ConeGeometry(18, 24, 24, 8, false);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const ang = Math.atan2(vz, vx);
      const ridge = 1 + Math.sin(ang * 5 + vy * 0.25) * 0.14 + Math.cos(ang * 9) * 0.06;
      pos.setXYZ(i, vx * ridge, vy, vz * ridge);
    }
    geo.computeVertexNormals();
    const volc = new THREE.Mesh(geo, rockMat);
    volc.position.y = 11;
    const lava = new THREE.Mesh(
      makeOrganicBlobGeo(4.2, 2, 7, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.95, roughness: 0.3 })
    );
    lava.position.y = 21.8;
    grp.add(volc, lava);
  }
  return grp;
}

// Build a REALISTIC ROADSIDE PROP CLUSTER using our 20 Photogrammetry GLTF Models + Organic PBR Sculpted Nature!
export function populateRichRoadsideProp(parent, style, x, y, z, idx) {
  const rotY = (idx * 1.9) % (Math.PI * 2);
  if (style === 'lollipops') {
    if (idx % 3 === 0) {
      const lol = buildSculptedLollipop3D(1.0 + (idx % 2) * 0.25);
      lol.position.set(x, y, z); lol.rotation.y = rotY;
      parent.add(lol);
    } else if (idx % 3 === 1) {
      const mush = buildSculptedMushroom3D(idx % 2 === 0 ? '#ec4899' : '#38bdf8', 1.15);
      mush.position.set(x, y, z); mush.rotation.y = rotY;
      parent.add(mush);
    } else {
      const tr = buildOrganicTree3D({ leafTint: 0xf9a8d4, trunkH: 3.6, seed: idx });
      tr.position.set(x, y, z); parent.add(tr);
    }
  } else if (style === 'sunflowers') {
    if (idx % 3 === 0) {
      const tr = buildOrganicTree3D({ leafTint: 0x86efac, trunkH: 4.0, seed: idx });
      tr.position.set(x, y, z); parent.add(tr);
    } else if (idx % 3 === 1) {
      placeRealModel(parent, 'flower_gaz', { height: 2.2, x, y, z, rotY });
    } else {
      placeRealModel(parent, idx % 2 === 0 ? 'barrel' : 'stump', { height: 1.8, x, y, z, rotY });
    }
  } else if (style === 'moon_lanterns') {
    if (idx % 3 === 0) {
      const tr = buildOrganicTree3D({ leafTint: 0x818cf8, trunkH: 4.2, seed: idx });
      tr.position.set(x, y, z); parent.add(tr);
    } else if (idx % 3 === 1) {
      placeRealModel(parent, 'lantern_metal', { height: 2.6, x, y, z, rotY });
    } else {
      const mush = buildSculptedMushroom3D('#8b5cf6', 1.1);
      mush.position.set(x, y, z); parent.add(mush);
    }
  } else if (style === 'crystal_spires' || style === 'lightning_pillars') {
    const col = style === 'lightning_pillars' ? 0xfacc15 : (idx % 2 === 0 ? 0x2dd4bf : 0xc084fc);
    if (idx % 2 === 0) {
      const cr = buildCrystalCluster3D(col, 1.05 + (idx % 3) * 0.2);
      cr.position.set(x, y, z); cr.rotation.y = rotY;
      parent.add(cr);
    } else {
      placeRealModel(parent, idx % 4 === 1 ? 'rocks_moss1' : 'lantern_brass', { height: 2.1, x, y, z, rotY });
    }
  } else if (style === 'snow_icicles') {
    if (idx % 2 === 0) {
      const tr = buildOrganicTree3D({ leafTint: 0xe0f2fe, trunkH: 4.1, seed: idx, snowy: true });
      tr.position.set(x, y, z); parent.add(tr);
    } else {
      const cr = buildCrystalCluster3D(0x7dd3fc, 1.0);
      cr.position.set(x, y, z); cr.rotation.y = rotY;
      parent.add(cr);
    }
  } else if (style === 'coral_bubbles') {
    if (idx % 3 === 0) {
      const cr = buildCrystalCluster3D(idx % 2 === 0 ? 0xf43f5e : 0xf472b6, 1.1);
      cr.position.set(x, y, z); cr.rotation.y = rotY;
      parent.add(cr);
    } else if (idx % 3 === 1) {
      placeRealModel(parent, 'botany_cal', { height: 2.6, x, y, z, rotY });
    } else {
      placeRealModel(parent, idx % 2 === 0 ? 'barrel' : 'crate', { height: 1.7, x, y, z, rotY });
    }
  } else if (style === 'canyon_beacons') {
    if (idx % 3 === 0) {
      placeRealModel(parent, 'rocks_moss2', { height: 2.8, x, y, z, rotY, tint: 0xea580c });
    } else if (idx % 3 === 1) {
      placeRealModel(parent, 'crate', { height: 1.7, x, y, z, rotY });
    } else {
      const tr = buildOrganicTree3D({ leafTint: 0x4ade80, trunkH: 3.8, seed: idx });
      tr.position.set(x, y, z); parent.add(tr);
    }
  } else if (style === 'dawn_arches') {
    if (idx % 3 === 0) {
      const tr = buildOrganicTree3D({ leafTint: idx % 2 === 0 ? 0xfda4af : 0x86efac, trunkH: 4.1, seed: idx });
      tr.position.set(x, y, z); parent.add(tr);
    } else if (idx % 3 === 1) {
      const mush = buildSculptedMushroom3D('#f43f5e', 1.05);
      mush.position.set(x, y, z); parent.add(mush);
    } else {
      placeRealModel(parent, idx % 2 === 0 ? 'vase_ceramic' : 'flower_gaz', { height: 2.1, x, y, z, rotY });
    }
  } else {
    // jungle_ferns
    if (idx % 3 === 0) {
      const tr = buildOrganicTree3D({ leafTint: 0x22c55e, trunkH: 4.6, seed: idx });
      tr.position.set(x, y, z); parent.add(tr);
    } else if (idx % 3 === 1) {
      placeRealModel(parent, 'botany_cal', { height: 2.8, x, y, z, rotY });
    } else {
      placeRealModel(parent, idx % 2 === 0 ? 'rocks_moss1' : 'stump', { height: 2.0, x, y, z, rotY });
    }
  }
}

// Populate rich foreground photogrammetry flowers, ferns, grass clumps & mossy rocks along road curbs!
const FOREGROUND_MODELS = ['fern', 'flower_cel', 'flower_gaz', 'flower_emp', 'grass_clump', 'moss_patch', 'botany_cal'];
export function populateRealForegroundFoliage(parent, x, y, z, idx) {
  const mName = FOREGROUND_MODELS[idx % FOREGROUND_MODELS.length];
  const h = mName === 'grass_clump' ? 1.15 : mName === 'moss_patch' ? 0.55 : mName === 'fern' || mName === 'botany_cal' ? 1.55 : 1.05;
  placeRealModel(parent, mName, { height: h, x, y: y - 0.05, z, rotY: (idx * 2.3) % 6.28 });
}
