// v65 FULL 3D WEBGL ADVENTURE QUEST POWERED BY THREE.JS!
// True 3D perspective world with smooth 3D chase camera, real-time sunlight & shadows,
// 3D trees, mushrooms, palms, volcano, rainbow arch, towering 3D Unicorn Castle, flowing 3D river with Baby Shark,
// 3D bridge building, 3D hinged castle gate, 3D Super Jump star arcs, and full-body standing characters!

import * as THREE from './lib/three.module.min.js';
import { THEMES } from './config.js';
import { playSfx, speak, stopSpeaking, playAnimalSound } from './audio.js';

const QUEST_3D = {
  unicorn: {
    id: 'unicorn',
    icon: '👑',
    skyHex: 0xcbe8ff,
    fogHex: 0xe6dcff,
    grassHex: 0x6ee7b7,
    hillHex: 0x86efac,
    roadHex: 0xfce7f3,
    curbHex: 0xf472b6,
    heroIdle: 'assets/img/unicorn_mascot.png',
    heroHappy: 'assets/img/unicorn_happy.png',
    guestImg: 'assets/img/mascot_dragon.png',
    skyPano: 'assets/img/world_pano_unicorn.jpg',
    groundTex: 'assets/img/tex_meadow_uni.jpg',
    heroAnimal: 'unicorn',
    stoneEmoji: '💎',
    treatEmoji: '🧁',
    lockEmoji: '🔒',
    openLockEmoji: '🔓',
    introClip: 'narr_uni_intro',
    finaleClip: 'narr_uni_finale',
    afterClips: ['narr_uni_after_1', 'narr_uni_after_2', 'narr_uni_after_3'],
    npcs: [
      { z: -15, x: 2.3, img: 'assets/img/mascot_pikachu.png', clip: 'story_clue_uni', animal: 'unicorn', h: 2.1, joins: false },
      { z: -25, x: -2.4, img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog1', h: 2.1, joins: true },
      { z: -34, x: -2.5, img: 'assets/img/fullbody_mom.png', clip: 'story_uni_ch1_talk', animal: 'dog1', h: 3.6, joins: false },
      { z: -66, x: -2.4, img: 'assets/img/mascot_chase.png', clip: 'story_mid_uni', animal: 'dog2', h: 2.2, joins: true },
      { z: -76, x: 2.5, img: 'assets/img/fullbody_dad.png', clip: 'story_uni_ch2_talk', animal: 'dog2', h: 3.8, joins: false },
      { z: -114, x: -2.5, img: 'assets/img/fullbody_helen.png', clip: 'story_uni_ch3_talk', animal: 'dog3', h: 3.5, joins: false },
    ],
    rescues: [
      { img: 'assets/img/cutout_family_dog_tsocha.png', clip: 'greet_dog', animal: 'dog1', item: '💎', h: 1.9 },
      { img: 'assets/img/cutout_family_billi.png', clip: 'fam_dad', animal: 'dog2', item: '🪄', h: 1.9 },
      { img: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'dog3', item: '🔑', h: 3.5 },
    ],
  },
  dino: {
    id: 'dino',
    icon: '🥚',
    skyHex: 0x9be7ff,
    fogHex: 0xd8f8e1,
    grassHex: 0x4ade80,
    hillHex: 0x22c55e,
    roadHex: 0xfef3c7,
    curbHex: 0xd97706,
    heroIdle: 'assets/img/trex_mascot.png',
    heroHappy: 'assets/img/trex_happy.png',
    guestImg: 'assets/img/trice_mascot.png',
    skyPano: 'assets/img/world_pano_dino.jpg',
    groundTex: 'assets/img/tex_meadow_dino.jpg',
    heroAnimal: 'dino',
    stoneEmoji: '🪨',
    treatEmoji: '🍓',
    lockEmoji: '💎',
    openLockEmoji: '💨',
    introClip: 'narr_dino_intro',
    finaleClip: 'narr_dino_finale',
    afterClips: ['narr_dino_after_1', 'narr_dino_after_2', 'narr_dino_after_3'],
    npcs: [
      { z: -15, x: 2.3, img: 'assets/img/mascot_pikachu.png', clip: 'story_clue_dino', animal: 'dino', h: 2.1, joins: false },
      { z: -25, x: -2.4, img: 'assets/img/mascot_chase.png', clip: 'fam_chase', animal: 'dog1', h: 2.2, joins: true },
      { z: -34, x: -2.5, img: 'assets/img/fullbody_dad.png', clip: 'story_dino_ch1_talk', animal: 'dog1', h: 3.8, joins: false },
      { z: -66, x: -2.4, img: 'assets/img/mascot_skye.png', clip: 'story_mid_dino', animal: 'dog2', h: 2.1, joins: true },
      { z: -76, x: 2.5, img: 'assets/img/fullbody_mom.png', clip: 'story_dino_ch2_talk', animal: 'dino_rumble', h: 3.6, joins: false },
      { z: -114, x: -2.5, img: 'assets/img/fullbody_sasha1.png', clip: 'story_dino_ch3_talk', animal: 'dog2', h: 3.7, joins: false },
    ],
    rescues: [
      { img: 'assets/img/cutout_family_chaser.png', clip: 'greet_dog', animal: 'dog1', item: '🪨', h: 1.9 },
      { img: 'assets/img/cutout_family_lusi.png', clip: 'fam_mom', animal: 'dino_rumble', item: '⚡', h: 1.9 },
      { img: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'dog2', item: '🔑', h: 3.7 },
    ],
  },
};

// 10 Enchanting Fairytale Stories (5 Unicorn Castle + 5 Dino Valley)
// Each story has its own warm Narrator intro, story-linked math questions, chapter transitions, finale & themed visuals!
const FAIRYTALE_STORIES = {
  unicorn: [
    { key: 'uni', icon: '👑', stone: '💎', treat: '🧁', lock: '🔒', openLock: '🔓' },
    { key: 'u2',  icon: '🌈', stone: '🌟', treat: '🍭', lock: '☁️', openLock: '✨' },
    { key: 'u3',  icon: '🎂', stone: '🌸', treat: '🦴', lock: '🎀', openLock: '🎉' },
    { key: 'u4',  icon: '🌙', stone: '💫', treat: '🍪', lock: '🔮', openLock: '✨' },
    { key: 'u5',  icon: '🎵', stone: '💎', treat: '🍓', lock: '🔔', openLock: '🎶' },
  ],
  dino: [
    { key: 'dino', icon: '🥚', stone: '🪨', treat: '🍓', lock: '💎', openLock: '💨' },
    { key: 'd2',   icon: '🍦', stone: '🪵', treat: '🍌', lock: '🧊', openLock: '💧' },
    { key: 'd3',   icon: '🗺️', stone: '🐚', treat: '🍉', lock: '⚓', openLock: '✨' },
    { key: 'd4',   icon: '⚡', stone: '🪨', treat: '🍎', lock: '⚡', openLock: '✨' },
    { key: 'd5',   icon: '🐾', stone: '🪵', treat: '🥕', lock: '🏅', openLock: '🌟' },
  ],
};

export function renderStoryQuest3D(root, state, profile, { onBack, onSave, onCelebrate }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  let qid = theme.id === 'dino' ? 'dino' : 'unicorn';
  let storyIdx = { unicorn: (profile.questsCompleted || 0) % 5, dino: (profile.questsCompleted || 0) % 5 };
  let destroyed = false;
  let rafId = null;
  let renderer = null;

  function activeStory() {
    const list = FAIRYTALE_STORIES[qid];
    return list[storyIdx[qid] % list.length];
  }

  root.innerHTML = `
    <div id="quest-3d-mount" class="full-toy-canvas" style="background:#bae6fd;"></div>
    <header class="topbar toy-topbar">
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="q3-back" aria-label="Home">🏠</button>
        <div class="star-badge toy-star" id="q3-stars">⭐ ${profile.stars}</div>
      </div>
      <div class="quest-hud-center">
        <div class="quest-bag-pill" id="q3-bag"></div>
        <div class="quest-minimap-pill" id="q3-minimap"></div>
      </div>
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="q3-story-next" aria-label="Next Fairytale">📖</button>
        <button class="pill-btn toy-pill" id="q3-switch" aria-label="Switch Quest">${qid === 'unicorn' ? '🦖' : '🦄'}</button>
        <button class="pill-btn toy-pill" id="q3-hear" aria-label="Hear Again">🔊</button>
      </div>
    </header>
    <div id="q3-speaker" class="q3-speaker-badge" style="display:none;">
      <img id="q3-speaker-img" src="" alt="" />
      <span class="q3-speaker-wave">🔊</span>
    </div>
    <div id="q3-puzzle-hud" class="q3-puzzle-hud" style="display:none;"></div>
    <div class="q3-controls">
      <button type="button" class="q3-fab q3-jump-fab" id="q3-jump" aria-label="Super Jump">⚡</button>
    </div>
  `;

  const mount = root.querySelector('#quest-3d-mount');
  const starsEl = root.querySelector('#q3-stars');
  const bagEl = root.querySelector('#q3-bag');
  const minimapEl = root.querySelector('#q3-minimap');
  const switchBtn = root.querySelector('#q3-switch');
  const puzzleHud = root.querySelector('#q3-puzzle-hud');
  const speakerBadge = root.querySelector('#q3-speaker');
  const speakerImg = root.querySelector('#q3-speaker-img');
  let speakerTimer = null;

  function showSpeaker(imgSrc, durationMs = 4200) {
    if (!speakerBadge || !speakerImg) return;
    speakerImg.src = imgSrc;
    speakerBadge.style.display = 'flex';
    clearTimeout(speakerTimer);
    speakerTimer = setTimeout(() => {
      if (speakerBadge) speakerBadge.style.display = 'none';
    }, durationMs);
  }

  // === THREE.JS RENDERER SETUP ===
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  mount.appendChild(renderer.domElement);

  const texLoader = new THREE.TextureLoader();
  function loadTex(url) {
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // Helper: standing upright character sprite with grounded shadow disc in 3D space!
  function makeCharacter3D(imgUrl, height = 3.0) {
    const group = new THREE.Group();
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(height * 0.34, 24),
      new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.28, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.04;
    group.add(shadow);

    const tex = loadTex(imgUrl);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.08 });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(height * 0.85, height, 1);
    sprite.position.y = height / 2 + 0.05;

    // Auto-fix exact aspect ratio when texture loads so characters never look squished!
    const img = new Image();
    img.onload = () => {
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      sprite.scale.set(height * aspect, height, 1);
    };
    img.src = imgUrl;

    group.add(sprite);
    group.userData = { sprite, shadow, height, mat };
    return group;
  }

  function getObstacleQuestionClips(ob) {
    const p = ob.prob;
    const sk = activeStory().key;
    if (ob.bonus) {
      return ['q_bonus_gate_pre', `n_${p.a}`, 'q_bonus_gate_mid', `n_${p.b}`, 'q_bonus_gate_post'];
    }
    if (ob.kind === 'bridge') {
      return [`q_${sk}_bridge_pre`, `n_${p.a}`, 'n_and', `n_${p.b}`, `q_${sk}_bridge_post`];
    }
    if (ob.kind === 'blocker') {
      return [`q_${sk}_blocker_pre`, `n_${p.a}`, 'n_and', `n_${p.b}`, `q_${sk}_blocker_post`];
    }
    return [`q_${sk}_gate_pre`, `n_${p.a}`, `q_${sk}_gate_mid`, `n_${p.b}`, `q_${sk}_gate_post`];
  }

  function makeProblem(op) {
    const level = (profile.skills.addition && profile.skills.addition.level) || 1;
    const cap = level <= 1 ? 8 : level === 2 ? 10 : 12;
    if (op === 'sub') {
      const a = 4 + Math.floor(Math.random() * Math.max(4, cap - 3));
      const b = 1 + Math.floor(Math.random() * (a - 2));
      const ans = a - b;
      const set = new Set([ans]);
      while (set.size < 4) {
        const d = Math.floor(Math.random() * 5) - 2;
        set.add(Math.max(0, Math.min(20, ans + (d === 0 ? 2 : d))));
      }
      return {
        a, b, op: '−', target: ans,
        spoken: `If you have ${a} and take away ${b}, how many are left?`,
        keys: Array.from(set).sort(() => Math.random() - 0.5),
      };
    }
    const a = 1 + Math.floor(Math.random() * Math.max(2, Math.floor(cap / 2)));
    const b = 1 + Math.floor(Math.random() * Math.max(2, Math.min(4, cap - a)));
    return { a, b, op: '+', target: a + b, spoken: `What is ${a} plus ${b}?` };
  }

  // World state variables (rebuilt when switching Unicorn <-> Dino 3D world)
  let scene, camera;
  let heroGroup, heroTexIdle, heroTexHappy;
  let heroX = 0, heroZ = 0, targetX = 0, targetZ = 0;
  let heroJumpY = 0, heroJumpVy = 0, heroHappyUntil = 0;
  let walkPhase = 0;
  let storyPhase = 'intro'; // 'intro' | 'walking' | 'dialogue' | 'puzzle' | 'finale_wait' | 'finale_party'
  let worldBuildGen = 0;

  let groundMesh;
  let clouds3D = [];
  let starCoins3D = [];
  let npcGroups = [];
  let npcSpoken = new Set();
  let babyShark3D = null;
  let sharkJumpUntil = 0;
  let obstacles = [];
  let activeObstacle = null;
  let squad = [];
  let bagItems = [];
  let confetti3D = [];
  let finaleMesh = null;
  let finaleTaps = 0;
  let finaleOpened = false;
  let partyGroups = [];
  let tapRing = null;
  let lastSpoken = '';
  let introActor = null;
  let introProp = null;
  let introT = 0;
  let finaleOrbitT = 0;

  function updateBag() {
    const q = QUEST_3D[qid];
    bagEl.innerHTML = q.rescues
      .map((_, i) => `<span class="bag-slot ${bagItems[i] ? 'filled' : ''}">${bagItems[i] || '❔'}</span>`)
      .join('');
  }

  let finaleZ = -152;

  function updateMinimap() {
    const pct = Math.max(4, Math.min(96, (-heroZ / Math.abs(finaleZ + 4)) * 100));
    const st = activeStory();
    minimapEl.innerHTML = `
      <div class="mini-track">
        <div class="mini-fill" style="width:${pct}%;"></div>
        <span class="mini-hero" style="left:${pct}%;">${qid === 'unicorn' ? '🦄' : '🦖'}</span>
        <span class="mini-goal">${st.icon}</span>
      </div>
    `;
  }

  function spawn3DConfetti(x, y, z, count = 42) {
    const palette = [0xf472b6, 0xfbbf24, 0x38bdf8, 0x4ade80, 0xc084fc, 0xffffff];
    const geo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: palette[i % palette.length], roughness: 0.3 })
      );
      m.position.set(x, y, z);
      scene.add(m);
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.08 + Math.random() * 0.22;
      confetti3D.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 0.18 + Math.random() * 0.25,
        vz: Math.sin(ang) * spd,
        rx: (Math.random() - 0.5) * 0.25,
        ry: (Math.random() - 0.5) * 0.25,
        life: 1.0,
      });
    }
  }

  function build3DWorld() {
    const q = QUEST_3D[qid];
    const extraStages = Math.min(2, profile.questsCompleted || 0);
    finaleZ = -152 - extraStages * 36;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(q.skyHex);
    scene.fog = new THREE.FogExp2(q.fogHex, 0.0095);

    camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 260);
    camera.position.set(0, 6.2, 10.5);

    // Warm Storybook Sunlight + Sky Hemisphere Light
    const hemi = new THREE.HemisphereLight(0xffffff, q.grassHex, 1.05);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.35);
    sun.position.set(18, 34, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    // Nano Banana Painted Sky Panorama Dome wrapping the 3D horizon!
    const skyTex = loadTex(q.skyPano);
    const skyCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(125, 125, 78, 36, 1, true),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    skyCyl.position.set(0, 26, -78);
    scene.add(skyCyl);

    // Endless 3D Nano Banana Painted Meadow Terrain Plane!
    const gTex = loadTex(q.groundTex);
    gTex.wrapS = THREE.RepeatWrapping;
    gTex.wrapT = THREE.RepeatWrapping;
    gTex.repeat.set(26, 42);
    groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 280),
      new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.92 })
    );
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.set(0, 0, -90);
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Raised 3D Cobblestone Adventure Road (with gap for the 3D River at z = -44..-55!)
    const roadMat = new THREE.MeshStandardMaterial({ color: q.roadHex, roughness: 0.75 });
    const curbMat = new THREE.MeshStandardMaterial({ color: q.curbHex, roughness: 0.5 });
    const addRoadSegment = (zStart, zEnd) => {
      const len = Math.abs(zEnd - zStart);
      const midZ = (zStart + zEnd) / 2;
      const road = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, len), roadMat);
      road.position.set(0, 0.06, midZ);
      road.receiveShadow = true;
      scene.add(road);
      [-3.5, 3.5].forEach((cx) => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, len), curbMat);
        curb.position.set(cx, 0.12, midZ);
        scene.add(curb);
      });
    };
    addRoadSegment(8, -43);
    addRoadSegment(-55, finaleZ - 16);

    // 3D Sparkling Blue River cutting across the world at z = -49!
    const river = new THREE.Mesh(
      new THREE.BoxGeometry(140, 0.14, 12.2),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.18, metalness: 0.25 })
    );
    river.position.set(0, 0.04, -49);
    scene.add(river);

    // Baby Shark swimming in the 3D River!
    babyShark3D = makeCharacter3D('assets/img/mascot_babyshark.png', 2.4);
    babyShark3D.position.set(3.5, 0.2, -49);
    scene.add(babyShark3D);

    // Rolling 3D Hills safely outside the road corridor (zero road occlusion!)
    const hillMat = new THREE.MeshStandardMaterial({ color: q.hillHex, roughness: 0.85 });
    for (let i = 0; i < 26; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const r = 6 + (i % 4) * 2.5;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), hillMat);
      hill.scale.set(1.3, 0.55, 1.3);
      hill.position.set(side * (16 + r * 1.35 + (i % 3) * 4), -0.6, -i * 7.2 + 8);
      scene.add(hill);
    }

    // 3D Cobblestone Stepping Stones & Glowing Fairy/Jungle Curb Lanterns along the road!
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    const glowMat = new THREE.MeshBasicMaterial({ color: qid === 'unicorn' ? 0xfef08a : 0x38bdf8 });
    for (let z = 4; z > -162; z -= 3.2) {
      if (z < -42.5 && z > -55.5) continue;
      const st = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.08, 12), stoneMat);
      st.position.set((Math.round(z) % 2 === 0 ? -0.9 : 0.9), 0.14, z);
      scene.add(st);
      if (Math.abs(Math.round(z)) % 6 === 0) {
        [-4.1, 4.1].forEach((lx) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0x92400e }));
          post.position.set(lx, 0.55, z);
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), glowMat);
          orb.position.set(lx, 1.2, z);
          scene.add(post, orb);
        });
      }
    }

    // Floating 3D Fairy Dust / Fireflies sparkling across the sunlit 3D world!
    const dustCount = 180;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 34;
      dustPos[i * 3 + 1] = 0.8 + Math.random() * 8.5;
      dustPos[i * 3 + 2] = -Math.random() * 165;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustPts = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0xfef08a, size: 0.35, transparent: true, opacity: 0.85 })
    );
    scene.add(dustPts);

    // 3D Trees, Mushrooms, & Palm Trees lining the adventure road!
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 });
    for (let i = 0; i < 36; i++) {
      const z = -i * 4.6 + 2;
      if (z < -41 && z > -57) continue; // keep river clear
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (6.2 + (i % 3) * 3.2);
      const tree = new THREE.Group();
      if (qid === 'unicorn' && i % 3 === 0) {
        // Cute 3D Spotted Mushroom!
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.48, 1.5, 12), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
        stem.position.y = 0.75;
        const cap = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf472b6 }));
        cap.position.y = 1.4;
        tree.add(stem, cap);
      } else {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.4, 2.8, 10), trunkMat);
        trunk.position.y = 1.4;
        const col = qid === 'unicorn' ? (i % 2 === 0 ? 0xf9a8d4 : 0xc4b5fd) : (i % 2 === 0 ? 0x15803d : 0x16a34a);
        const crown = new THREE.Mesh(
          qid === 'unicorn' ? new THREE.DodecahedronGeometry(1.75, 1) : new THREE.ConeGeometry(1.8, 3.2, 8),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 })
        );
        crown.position.y = 3.5;
        tree.add(trunk, crown);
      }
      tree.position.set(x, 0, z);
      scene.add(tree);
    }

    // 3D Giant Rainbow Arch (Unicorn) or Smoking Friendly 3D Volcano (Dino) on the horizon!
    if (qid === 'unicorn') {
      const rbColors = [0xf472b6, 0xfb923c, 0xfacc15, 0x4ade80, 0x38bdf8, 0xc084fc];
      rbColors.forEach((col, i) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(28 - i * 0.9, 0.42, 10, 48, Math.PI),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75 })
        );
        arc.position.set(0, 0, -68);
        scene.add(arc);
      });

      // Towering 3D Fairytale Unicorn Castle at the Finale (z = -164)!
      const castle = new THREE.Group();
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xfdf2f8, roughness: 0.5 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.4 });
      const keep = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 8), wallMat);
      keep.position.y = 5;
      castle.add(keep);
      [[-5.5, 0], [5.5, 0], [0, -2]].forEach(([tx, tz], idx) => {
        const h = idx === 2 ? 14 : 11;
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, h, 16), wallMat);
        tower.position.set(tx, h / 2, tz);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(2.5, 4.5, 16), roofMat);
        roof.position.set(tx, h + 2.2, tz);
        castle.add(tower, roof);
      });
      castle.position.set(0, 0, finaleZ - 13);
      scene.add(castle);
    } else {
      // Towering 3D Friendly Dino Volcano at z = -105!
      const volc = new THREE.Mesh(
        new THREE.ConeGeometry(16, 26, 16),
        new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.9 })
      );
      volc.position.set(-22, 12, -98);
      scene.add(volc);
      const lava = new THREE.Mesh(
        new THREE.CylinderGeometry(3.4, 4.2, 2, 12),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      lava.position.set(-22, 24.5, -98);
      scene.add(lava);
    }

    // 3D Volumetric Drifting Clouds
    clouds3D = [];
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    for (let i = 0; i < 16; i++) {
      const cl = new THREE.Group();
      [[-1.3, 0, 1.2], [0, 0.45, 1.6], [1.4, 0, 1.15]].forEach(([cx, cy, cr]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 12, 10), cloudMat);
        puff.position.set(cx, cy, 0);
        cl.add(puff);
      });
      cl.position.set((i % 2 === 0 ? -1 : 1) * (8 + (i % 4) * 6), 13 + (i % 3) * 3, -i * 11 + 5);
      scene.add(cl);
      clouds3D.push(cl);
    }

    // 3D Spinning Golden Star Coins hovering in arcs along the 3D road!
    starCoins3D = [];
    const starMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.25 });
    [-22, -64, -104, -138].forEach((cz) => {
      for (let k = -2; k <= 2; k++) {
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), starMat);
        star.position.set(0, 2.3 + (2 - Math.abs(k)) * 0.65, cz + k * 2.2);
        scene.add(star);
        starCoins3D.push({ mesh: star, got: false });
      }
    });

    // 3D Standing Family & Pikachu NPCs along the road!
    npcGroups = [];
    npcSpoken = new Set();
    q.npcs.forEach((n, idx) => {
      const g = makeCharacter3D(n.img, n.h);
      g.position.set(n.x, 0, n.z);
      g.userData.npcIdx = idx;
      g.userData.greetUntil = 0;
      scene.add(g);
      npcGroups.push(g);
    });

    // === 3 PHYSICAL 3D OBSTACLES ===
    const p0 = makeProblem('add');
    const p1 = makeProblem('add');
    const p2 = makeProblem('sub');

    // Obstacle 0: 3D Broken Bridge over the 3D River (z = -43..-55)
    const bridgePlanks = [];
    for (let i = 0; i < p0.target; i++) {
      const pz = -44.2 - (i / Math.max(1, p0.target - 1)) * 9.6;
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.35, 1.3),
        new THREE.MeshStandardMaterial({
          color: qid === 'unicorn' ? 0xf472b6 : 0x34d399,
          transparent: true,
          opacity: 0.22,
          roughness: 0.3,
        })
      );
      plank.position.set(0, 0.14, pz);
      scene.add(plank);
      bridgePlanks.push(plank);
    }

    // Obstacle 1: 3D Baby Dragon / Giant 3D Rolling Boulder + Trixie at z = -88
    const blockerGroup = new THREE.Group();
    const guestSprite = makeCharacter3D(q.guestImg, 3.8);
    blockerGroup.add(guestSprite);
    if (qid === 'dino') {
      const boulder = new THREE.Mesh(
        new THREE.DodecahedronGeometry(2.1, 1),
        new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.95 })
      );
      boulder.position.set(0, 2.0, 1.2);
      blockerGroup.add(boulder);
    }
    blockerGroup.position.set(0, 0, -88);
    scene.add(blockerGroup);

    // Obstacle 2: Giant 3D Hinged Double Castle Gate at z = -124!
    const gateGroup = new THREE.Group();
    const doorMat = new THREE.MeshStandardMaterial({ color: qid === 'unicorn' ? 0xec4899 : 0x059669, roughness: 0.35 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.5, roughness: 0.3 });
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-3.4, 0, 0);
    const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(3.3, 5.2, 0.4), doorMat);
    leftDoor.position.set(1.65, 2.6, 0);
    leftPivot.add(leftDoor);
    const rightPivot = new THREE.Group();
    rightPivot.position.set(3.4, 0, 0);
    const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(3.3, 5.2, 0.4), doorMat);
    rightDoor.position.set(-1.65, 2.6, 0);
    rightPivot.add(rightDoor);
    [-3.7, 3.7].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 6.2, 12), trimMat);
      pillar.position.set(px, 3.1, 0);
      gateGroup.add(pillar);
    });
    gateGroup.add(leftPivot, rightPivot);
    gateGroup.position.set(0, 0, -124);
    scene.add(gateGroup);

    // Rescuable Friends standing just past each 3D obstacle!
    const rescueMeshes = q.rescues.map((r, i) => {
      const g = makeCharacter3D(r.img, r.h);
      const rz = i === 0 ? -58 : i === 1 ? -94 : -130;
      g.position.set(1.8, 0, rz);
      scene.add(g);
      return g;
    });

    const sk = activeStory().key;
    obstacles = [
      { idx: 0, kind: 'bridge', stopZ: -40.5, z: -49, prob: p0, placed: 0, cleared: false, clearAnim: 0, planks: bridgePlanks, rescueMesh: rescueMeshes[0], afterClip: `narr_${sk}_after_1` },
      { idx: 1, kind: 'blocker', stopZ: -81.5, z: -88, prob: p1, placed: 0, cleared: false, clearAnim: 0, mesh: blockerGroup, rescueMesh: rescueMeshes[1], afterClip: `narr_${sk}_after_2` },
      { idx: 2, kind: 'gate', stopZ: -117.5, z: -124, prob: p2, placed: 0, cleared: false, clearAnim: 0, leftPivot, rightPivot, rescueMesh: rescueMeshes[2], afterClip: `narr_${sk}_after_3` },
    ];

    // Gradually longer quests: add bonus 3D gates & star arcs as Naomi & Nina complete more quests!
    for (let ex = 0; ex < extraStages; ex++) {
      const gz = -158 - ex * 36;
      const pEx = makeProblem('sub');
      const gGrp = new THREE.Group();
      const lPiv = new THREE.Group(); lPiv.position.set(-3.4, 0, 0);
      const lD = new THREE.Mesh(new THREE.BoxGeometry(3.3, 5.2, 0.4), doorMat); lD.position.set(1.65, 2.6, 0); lPiv.add(lD);
      const rPiv = new THREE.Group(); rPiv.position.set(3.4, 0, 0);
      const rD = new THREE.Mesh(new THREE.BoxGeometry(3.3, 5.2, 0.4), doorMat); rD.position.set(-1.65, 2.6, 0); rPiv.add(rD);
      [-3.7, 3.7].forEach((px) => {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 6.2, 12), trimMat);
        pil.position.set(px, 3.1, 0); gGrp.add(pil);
      });
      gGrp.add(lPiv, rPiv);
      gGrp.position.set(0, 0, gz);
      scene.add(gGrp);
      const bonusFriend = makeCharacter3D(ex === 0 ? 'assets/img/mascot_pikachu.png' : 'assets/img/mascot_skye.png', 2.1);
      bonusFriend.position.set(1.8, 0, gz - 6);
      scene.add(bonusFriend);
      obstacles.push({
        idx: 2, kind: 'gate', bonus: true, stopZ: gz + 6.5, z: gz, prob: pEx, placed: 0, cleared: false, clearAnim: 0,
        leftPivot: lPiv, rightPivot: rPiv, rescueMesh: bonusFriend, afterClip: `narr_${sk}_after_3`,
      });
    }

    // 3D Finale Giant Rotating Golden Chest / Golden Dino Egg at finaleZ!
    finaleMesh = new THREE.Mesh(
      qid === 'unicorn' ? new THREE.BoxGeometry(2.8, 2.2, 2.2) : new THREE.SphereGeometry(1.8, 20, 16),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.3, metalness: 0.5, roughness: 0.25 })
    );
    if (qid === 'dino') finaleMesh.scale.set(1, 1.35, 1);
    finaleMesh.position.set(0, 1.8, finaleZ);
    scene.add(finaleMesh);

    // 3D Tap Ring on ground
    tapRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.72, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0 })
    );
    tapRing.rotation.x = -Math.PI / 2;
    tapRing.position.y = 0.17;
    scene.add(tapRing);

    // 3D Player Hero!
    heroTexIdle = loadTex(q.heroIdle);
    heroTexHappy = loadTex(q.heroHappy);
    heroGroup = makeCharacter3D(q.heroIdle, 3.1);
    heroGroup.position.set(0, 0, 0);
    scene.add(heroGroup);

    // Reset state
    worldBuildGen += 1;
    const myGen = worldBuildGen;
    storyPhase = 'intro';
    heroX = 0; heroZ = 0; targetX = 0; targetZ = 0;
    heroJumpY = 0; heroJumpVy = 0;
    squad = [];
    bagItems = [];
    confetti3D = [];
    partyGroups = [];
    activeObstacle = null;
    finaleTaps = 0;
    finaleOpened = false;
    puzzleHud.style.display = 'none';

    // 3D Animated Intro Cutscene Actors (Dragon stealing 3D Crown / 3D Golden Egg rolling away!)
    introT = 0;
    finaleOrbitT = 0;
    if (qid === 'unicorn') {
      introActor = makeCharacter3D('assets/img/mascot_dragon.png', 2.8);
      introActor.position.set(-10, 6, -2);
      scene.add(introActor);
      introProp = new THREE.Mesh(
        new THREE.TorusGeometry(0.55, 0.16, 10, 20),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.4, metalness: 0.6, roughness: 0.2 })
      );
      introProp.rotation.x = Math.PI / 2;
      introProp.position.set(0, 3.3, 0);
      scene.add(introProp);
    } else {
      introActor = null;
      introProp = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 16, 14),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.25 })
      );
      introProp.scale.set(1, 1.35, 1);
      introProp.position.set(0.9, 1.2, -3.5);
      scene.add(introProp);
    }

    updateBag();
    updateMinimap();
    const introClip = `narr_${sk}_intro`;
    lastSpoken = introClip;
    showSpeaker(q.heroIdle, 18000);
    playSfx('hop', state.settings.soundEnabled, { themeId: qid });
    speak('', {
      enabled: state.settings.speechEnabled,
      clipId: introClip,
      onEnd: () => {
        if (!destroyed && myGen === worldBuildGen && storyPhase === 'intro') {
          setTimeout(() => {
            if (!destroyed && myGen === worldBuildGen && storyPhase === 'intro') {
              storyPhase = 'walking';
            }
          }, 350);
        }
      },
    });
  }

  function getMinAllowedZ() {
    for (const ob of obstacles) {
      if (!ob.cleared) return ob.stopZ;
    }
    return finaleZ + 4;
  }

  function doSuperJump() {
    if (heroJumpY > 0.15) return;
    heroJumpVy = 0.42;
    heroHappyUntil = performance.now() + 750;
    spawn3DConfetti(heroX, 0.6, heroZ, 12);
    playSfx('hop', state.settings.soundEnabled, { themeId: qid });
    if (storyPhase === 'walking') {
      targetZ = Math.max(getMinAllowedZ(), Math.min(targetZ, heroZ - 6));
    }
  }

  function renderPuzzleHud(ob) {
    if (!ob || ob.cleared) {
      puzzleHud.style.display = 'none';
      return;
    }
    const q = QUEST_3D[qid];
    puzzleHud.style.display = 'flex';
    const eq = ob.kind === 'gate'
      ? `${ob.prob.a} − ${ob.prob.b} = ?`
      : `${ob.prob.a} + ${ob.prob.b} = ${ob.placed > 0 ? ob.placed : '?'}`;
    const st = activeStory();
    const itemIcon = ob.kind === 'bridge' ? st.stone : ob.kind === 'blocker' ? st.treat : (ob.bonus ? '⭐' : st.lock);
    const subIcon = ob.bonus ? '✨' : st.openLock;
    const dots = ob.kind === 'gate'
      ? `${itemIcon.repeat(Math.min(ob.prob.a, 10))} − ${subIcon.repeat(Math.min(ob.prob.b, 8))}`
      : `${itemIcon.repeat(Math.min(ob.prob.a, 8))} + ${itemIcon.repeat(Math.min(ob.prob.b, 8))}`;

    const btnsHtml = ob.kind === 'gate'
      ? ob.prob.keys
          .map((v) => `<button type="button" class="q3-tok-btn q3-key-btn" data-val="${v}">🔑 ${v}</button>`)
          .join('')
      : `<button type="button" class="q3-tok-btn q3-add-btn" id="q3-place-one">${ob.kind === 'bridge' ? st.stone : st.treat} +1</button>`;

    puzzleHud.innerHTML = `
      <div class="q3-eq-row">
        <span class="q3-eq">${eq}</span>
        <span class="q3-dots">${dots}</span>
      </div>
      <div class="q3-btn-row">${btnsHtml}</div>
    `;

    if (ob.kind === 'gate') {
      puzzleHud.querySelectorAll('.q3-key-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const val = Number(btn.getAttribute('data-val'));
          if (val === ob.prob.target) {
            clearObstacle3D(ob);
          } else {
            btn.disabled = true;
            btn.style.opacity = '0.35';
            playSfx('tryagain', state.settings.soundEnabled, { themeId: qid });
            speak(String(val), { enabled: state.settings.speechEnabled, character: qid });
          }
        });
      });
    } else {
      puzzleHud.querySelector('#q3-place-one').addEventListener('click', (e) => {
        e.stopPropagation();
        if (ob.cleared) return;
        const idx = ob.placed;
        ob.placed += 1;
        if (ob.kind === 'bridge' && ob.planks[idx]) {
          ob.planks[idx].material.opacity = 1.0;
          ob.planks[idx].scale.set(1.08, 1.4, 1.08);
        }
        spawn3DConfetti(0, 1.2, ob.z, 14);
        playSfx(ob.kind === 'blocker' ? 'chomp' : 'count', state.settings.soundEnabled, { step: idx, themeId: qid });
        speak(String(idx + 1), { enabled: state.settings.speechEnabled, character: qid, isCount: true });
        if (ob.placed >= ob.prob.target) {
          clearObstacle3D(ob);
        } else {
          renderPuzzleHud(ob);
        }
      });
    }
  }

  function clearObstacle3D(ob) {
    const q = QUEST_3D[qid];
    ob.cleared = true;
    activeObstacle = null;
    puzzleHud.style.display = 'none';
    heroHappyUntil = performance.now() + 2600;
    profile.stars += 2;
    profile.totalSolved += 1;
    onSave();
    starsEl.textContent = `⭐ ${profile.stars}`;

    const r = q.rescues[ob.idx];
    bagItems[ob.idx] = r.item;
    updateBag();
    squad.push(ob.rescueMesh);

    spawn3DConfetti(0, 2.2, ob.z, 55);
    playSfx('correct', state.settings.soundEnabled, { themeId: qid });
    playAnimalSound(r.animal, state.settings.soundEnabled);
    if (onCelebrate) onCelebrate(qid);

    const myGen = worldBuildGen;
    storyPhase = 'dialogue';
    setTimeout(() => {
      if (!destroyed && myGen === worldBuildGen) {
        const nextStory = ob.afterClip || r.clip;
        lastSpoken = nextStory;
        showSpeaker(r.img, 14000);
        speak('', {
          enabled: state.settings.speechEnabled,
          clipId: nextStory,
          onEnd: () => {
            if (!destroyed && myGen === worldBuildGen && storyPhase === 'dialogue') {
              setTimeout(() => {
                if (!destroyed && myGen === worldBuildGen && storyPhase === 'dialogue') {
                  storyPhase = 'walking';
                }
              }, 400);
            }
          },
        });
      }
    }, 450);

    // Triumphantly march across the newly opened 3D path while the narrator tells the next beat!
    setTimeout(() => {
      if (!destroyed && myGen === worldBuildGen) targetZ = Math.max(getMinAllowedZ(), ob.z - 6);
    }, 650);
  }

  function openFinale3D() {
    const q = QUEST_3D[qid];
    finaleOpened = true;
    storyPhase = 'finale_party';
    heroHappyUntil = performance.now() + 12000;
    profile.stars += 5;
    profile.totalSolved += 1;
    profile.questsCompleted = (profile.questsCompleted || 0) + 1;
    onSave();
    starsEl.textContent = `⭐ ${profile.stars}`;
    spawn3DConfetti(0, 3.0, finaleZ, 90);
    playSfx('levelup', state.settings.soundEnabled, { themeId: qid });
    playAnimalSound(q.heroAnimal, state.settings.soundEnabled);
    const finClip = `narr_${activeStory().key}_finale`;
    lastSpoken = finClip;
    showSpeaker(q.heroHappy, 9000);
    speak('', { enabled: state.settings.speechEnabled, clipId: finClip });
    if (onCelebrate) onCelebrate(qid);

    // Spawn full family & Pikachu dancing in a 3D celebration semicircle!
    const cast = [
      { img: 'assets/img/fullbody_mom.png', h: 3.4 },
      { img: 'assets/img/fullbody_dad.png', h: 3.6 },
      { img: 'assets/img/fullbody_helen.png', h: 3.3 },
      { img: 'assets/img/mascot_pikachu.png', h: 2.1 },
      { img: 'assets/img/mascot_skye.png', h: 2.0 },
      { img: 'assets/img/mascot_chase.png', h: 2.1 },
      { img: 'assets/img/cutout_family_tsocha_jump.png', h: 1.9 },
      { img: 'assets/img/cutout_family_billi_party.png', h: 1.9 },
    ];
    cast.forEach((c, idx) => {
      const ang = -Math.PI * 0.78 + (idx / (cast.length - 1)) * Math.PI * 0.56;
      const g = makeCharacter3D(c.img, c.h);
      g.position.set(Math.cos(ang) * 5.2, 0, finaleZ + Math.sin(ang) * 4.0);
      scene.add(g);
      partyGroups.push(g);
    });

    puzzleHud.style.display = 'flex';
    puzzleHud.innerHTML = `
      <div class="q3-btn-row">
        <button type="button" class="q3-tok-btn" id="q3-replay">🔁</button>
        <button type="button" class="q3-tok-btn" id="q3-other">${qid === 'unicorn' ? '🦖' : '🦄'}</button>
        <button type="button" class="q3-tok-btn" id="q3-home">🏠</button>
      </div>
    `;
    puzzleHud.querySelector('#q3-replay').addEventListener('click', () => {
      storyIdx[qid] = (storyIdx[qid] + 1) % FAIRYTALE_STORIES[qid].length;
      build3DWorld();
    });
    puzzleHud.querySelector('#q3-other').addEventListener('click', () => {
      qid = qid === 'unicorn' ? 'dino' : 'unicorn';
      switchBtn.textContent = qid === 'unicorn' ? '🦖' : '🦄';
      build3DWorld();
    });
    puzzleHud.querySelector('#q3-home').addEventListener('click', () => cleanupAndBack());
  }

  // === 3D RAYCASTING TAP-TO-WALK & INTERACT ===
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  renderer.domElement.addEventListener('pointerdown', (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    // 1. Check Baby Shark tap in 3D river!
    if (babyShark3D && raycaster.intersectObject(babyShark3D, true).length > 0) {
      sharkJumpUntil = performance.now() + 1400;
      spawn3DConfetti(babyShark3D.position.x, 1.5, -49, 20);
      playSfx('pop', state.settings.soundEnabled, { themeId: qid });
      speak('', { enabled: state.settings.speechEnabled, clipId: 'fam_babyshark' });
      return;
    }

    // 2. Check Finale 3D Chest / Dino Egg tap!
    if (!finaleOpened && finaleMesh && raycaster.intersectObject(finaleMesh, false).length > 0) {
      if (Math.abs(heroZ - (finaleZ + 4)) > 10) {
        targetZ = Math.max(getMinAllowedZ(), finaleZ + 6);
        return;
      }
      finaleTaps += 1;
      spawn3DConfetti(0, 2.2, finaleZ, 24);
      playSfx('crack', state.settings.soundEnabled, { step: finaleTaps, themeId: qid });
      if (finaleTaps >= 3) openFinale3D();
      return;
    }

    // 3. Check 3D Family & Pikachu NPC taps!
    const q = QUEST_3D[qid];
    for (let i = 0; i < npcGroups.length; i++) {
      if (raycaster.intersectObject(npcGroups[i], true).length > 0) {
        const n = q.npcs[i];
        npcGroups[i].userData.greetUntil = performance.now() + 2400;
        npcSpoken.add(i);
        lastSpoken = n.clip;
        playAnimalSound(n.animal, state.settings.soundEnabled);
        speak('', { enabled: state.settings.speechEnabled, clipId: n.clip });
        spawn3DConfetti(n.x, 2.4, n.z, 18);
        return;
      }
    }

    // 4. Raycast onto 3D ground -> playful left/right steer + sparkle ring (story still evolves itself!)
    const hits = raycaster.intersectObject(groundMesh, false);
    if (hits.length > 0) {
      const pt = hits[0].point;
      targetX = Math.max(-2.6, Math.min(2.6, pt.x));
      tapRing.position.set(targetX, 0.18, Math.min(2, Math.max(getMinAllowedZ(), pt.z)));
      tapRing.material.opacity = 0.95;
      tapRing.scale.set(0.6, 0.6, 0.6);
      playSfx('tap', state.settings.soundEnabled, { themeId: qid });
    }
  });

  root.querySelector('#q3-jump').addEventListener('click', (e) => {
    e.stopPropagation();
    doSuperJump();
  });

  const onResize = () => {
    if (!renderer || !camera) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  function cleanupAndBack() {
    destroyed = true;
    stopSpeaking();
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', onResize);
    if (renderer) renderer.dispose();
    playSfx('tap', state.settings.soundEnabled);
    onBack();
  }

  root.querySelector('#q3-back').addEventListener('click', cleanupAndBack);
  root.querySelector('#q3-story-next').addEventListener('click', () => {
    stopSpeaking();
    playSfx('tap', state.settings.soundEnabled);
    storyIdx[qid] = (storyIdx[qid] + 1) % FAIRYTALE_STORIES[qid].length;
    build3DWorld();
  });
  switchBtn.addEventListener('click', () => {
    stopSpeaking();
    playSfx('tap', state.settings.soundEnabled);
    qid = qid === 'unicorn' ? 'dino' : 'unicorn';
    switchBtn.textContent = qid === 'unicorn' ? '🦖' : '🦄';
    build3DWorld();
  });
  root.querySelector('#q3-hear').addEventListener('click', () => {
    const q = QUEST_3D[qid];
    if (activeObstacle !== null) {
      showSpeaker(q.heroIdle, 6500);
      speak('', { enabled: state.settings.speechEnabled, clipIds: getObstacleQuestionClips(obstacles[activeObstacle]) });
    } else if (lastSpoken) {
      showSpeaker(q.heroIdle, 6000);
      speak('', { enabled: state.settings.speechEnabled, clipId: lastSpoken });
    }
  });

  let lastMiniAt = 0;

  function animate(now) {
    if (destroyed) return;
    const q = QUEST_3D[qid];

    // Auto-evolving fairytale journey: hero trots forward automatically until a story beat or math question!
    if (storyPhase === 'walking') {
      const minZ = getMinAllowedZ();
      targetZ = Math.max(minZ, heroZ - 5);
      targetX += (0 - targetX) * 0.02;
      if (Math.abs(heroZ - (finaleZ + 4)) < 1.5 && obstacles.every((o) => o.cleared)) {
        storyPhase = 'finale_wait';
        heroHappyUntil = now + 4000;
      }
    }

    // Hero 3D movement + Super Jump gravity
    const dx = targetX - heroX;
    const dz = targetZ - heroZ;
    const dist = Math.hypot(dx, dz);
    let moving = false;
    if (dist > 0.18) {
      moving = true;
      const spd = Math.min(dist, storyPhase === 'walking' ? 0.17 : 0.22);
      heroX += (dx / dist) * spd;
      heroZ += (dz / dist) * spd;
      walkPhase += 0.26;
    } else {
      walkPhase += 0.05;
    }

    heroJumpY += heroJumpVy;
    heroJumpVy -= 0.026;
    if (heroJumpY < 0) { heroJumpY = 0; heroJumpVy = 0; }

    const stepHop = moving && heroJumpY < 0.05 ? Math.abs(Math.sin(walkPhase)) * 0.45 : 0;
    heroGroup.position.set(heroX, stepHop + heroJumpY, heroZ);
    const wantHappy = now < heroHappyUntil || heroJumpY > 0.35;
    if (heroGroup.userData.mat.map !== (wantHappy ? heroTexHappy : heroTexIdle)) {
      heroGroup.userData.mat.map = wantHappy ? heroTexHappy : heroTexIdle;
      heroGroup.userData.mat.needsUpdate = true;
    }
    heroGroup.userData.shadow.position.y = 0.04 - (stepHop + heroJumpY);

    // Smooth 3D Chase Camera (or Orbiting Cinematic Camera during Finale Party!)
    if (finaleOpened) {
      finaleOrbitT += 0.012;
      camera.position.x += (Math.sin(finaleOrbitT) * 11 - camera.position.x) * 0.05;
      camera.position.y += (5.8 - camera.position.y) * 0.05;
      camera.position.z += (finaleZ + Math.cos(finaleOrbitT) * 11 - camera.position.z) * 0.05;
      camera.lookAt(0, 2.1, finaleZ);
    } else {
      const desiredCamX = heroX * 0.55;
      const desiredCamY = 5.6 + heroJumpY * 0.35;
      const desiredCamZ = heroZ + 10.2;
      camera.position.x += (desiredCamX - camera.position.x) * 0.08;
      camera.position.y += (desiredCamY - camera.position.y) * 0.08;
      camera.position.z += (desiredCamZ - camera.position.z) * 0.09;
      camera.lookAt(heroX * 0.4, 1.9, heroZ - 8);
    }

    // Animate 3D Opening Story Cutscene (Dragon swoops in & grabs 3D Crown / 3D Egg rolls down road!)
    if (introT < 1 && introProp) {
      introT += 0.0055;
      if (qid === 'unicorn' && introActor) {
        if (introT < 0.35) {
          const p = introT / 0.35;
          introActor.position.set(-10 + p * 10, 6 - p * 2.2, -2 + p * 2);
        } else {
          const p = (introT - 0.35) / 0.65;
          introActor.position.set(Math.sin(p * Math.PI * 2) * 2.2, 3.8 + p * 4.5, -p * 52);
          introProp.position.set(introActor.position.x, introActor.position.y - 0.5, introActor.position.z);
          introProp.rotation.z += 0.1;
          if (Math.random() < 0.25) spawn3DConfetti(introProp.position.x, introProp.position.y, introProp.position.z, 2);
        }
        if (introT >= 1) { introActor.visible = false; introProp.visible = false; }
      } else {
        const p = Math.max(0, (introT - 0.15) / 0.85);
        introProp.position.set(Math.sin(p * Math.PI * 3) * 1.1, 1.2 + Math.abs(Math.sin(p * Math.PI * 8)) * 1.3, -3.5 - p * 44);
        introProp.rotation.x -= 0.18;
        if (introT >= 1) introProp.visible = false;
      }
    }

    // Growing 3D Rescue Squad following Hero in 3D!
    squad.forEach((m, idx) => {
      const wx = heroX + (idx % 2 === 0 ? -1.8 : 1.8);
      const wz = heroZ + 3.0 + idx * 2.2;
      m.position.x += (wx - m.position.x) * 0.08;
      m.position.z += (wz - m.position.z) * 0.08;
      m.position.y = moving ? Math.abs(Math.sin(walkPhase - idx)) * 0.35 : 0;
    });

    // Spin & collect 3D Golden Star Coins!
    for (const c of starCoins3D) {
      if (c.got) continue;
      c.mesh.rotation.y += 0.045;
      if (Math.hypot(heroX - c.mesh.position.x, heroZ - c.mesh.position.z) < 2.0 && Math.abs((heroJumpY + 1.5) - c.mesh.position.y) < 2.4) {
        c.got = true;
        c.mesh.visible = false;
        profile.stars += 1;
        onSave();
        starsEl.textContent = `⭐ ${profile.stars}`;
        spawn3DConfetti(c.mesh.position.x, c.mesh.position.y, c.mesh.position.z, 14);
        playSfx('count', state.settings.soundEnabled, { step: profile.stars % 10, themeId: qid });
      }
    }

    // Drift 3D clouds
    clouds3D.forEach((cl, i) => {
      cl.position.x += (i % 2 === 0 ? 0.015 : -0.012);
      if (cl.position.x > 45) cl.position.x = -45;
      if (cl.position.x < -45) cl.position.x = 45;
    });

    // Animate Baby Shark swimming in the 3D river!
    if (babyShark3D) {
      const jumping = now < sharkJumpUntil;
      babyShark3D.position.x = Math.sin(now / 900) * 6.5;
      babyShark3D.position.y = 0.2 + Math.sin(now / 260) * 0.18 + (jumping ? Math.abs(Math.sin(now / 140)) * 2.6 : 0);
    }

    // Auto-greet nearby 3D NPCs: brief story pause while they speak, then automatically keep journeying!
    q.npcs.forEach((n, idx) => {
      const g = npcGroups[idx];
      if (storyPhase === 'walking' && !npcSpoken.has(idx) && Math.abs(heroZ - n.z) < 4.6) {
        npcSpoken.add(idx);
        storyPhase = 'dialogue';
        targetZ = heroZ;
        const myGen = worldBuildGen;
        g.userData.greetUntil = now + 3200;
        lastSpoken = n.clip;
        showSpeaker(n.img, 8000);
        playAnimalSound(n.animal, state.settings.soundEnabled);
        speak('', {
          enabled: state.settings.speechEnabled,
          clipId: n.clip,
          onEnd: () => {
            if (!destroyed && myGen === worldBuildGen && storyPhase === 'dialogue') {
              setTimeout(() => {
                if (!destroyed && myGen === worldBuildGen && storyPhase === 'dialogue') {
                  storyPhase = 'walking';
                }
              }, 350);
            }
          },
        });
        spawn3DConfetti(n.x, 2.4, n.z, 18);
        if (n.joins && !squad.includes(g)) {
          squad.push(g);
        }
      }
      if (!squad.includes(g)) {
        g.position.y = now < g.userData.greetUntil ? Math.abs(Math.sin(now / 140)) * 0.85 : 0;
      }
    });

    // Check active 3D Obstacle proximity — the ONLY place the quest waits for the player to solve a question!
    let foundOb = null;
    for (const ob of obstacles) {
      if (!ob.cleared && Math.abs(heroZ - ob.stopZ) < 2.2) {
        foundOb = ob.idx;
        if (activeObstacle !== ob.idx) {
          activeObstacle = ob.idx;
          storyPhase = 'puzzle';
          targetZ = ob.stopZ;
          const qClips = getObstacleQuestionClips(ob);
          renderPuzzleHud(ob);
          setTimeout(() => {
            if (!destroyed && activeObstacle === ob.idx && !ob.cleared) {
              showSpeaker(q.heroIdle, 10000);
              speak('', { enabled: state.settings.speechEnabled, clipIds: qClips });
            }
          }, 350);
        }
        break;
      }
    }
    if (foundOb === null && activeObstacle !== null) {
      activeObstacle = null;
      puzzleHud.style.display = 'none';
    }

    // Animate 3D Obstacle Clearing (Dragon flies up / Boulder rolls away / 3D Hinged Doors swing open!)
    for (const ob of obstacles) {
      if (ob.cleared && ob.clearAnim < 1) {
        ob.clearAnim = Math.min(1, ob.clearAnim + 0.025);
        if (ob.kind === 'blocker') {
          if (qid === 'unicorn') ob.mesh.position.y = ob.clearAnim * 18;
          else { ob.mesh.position.x = ob.clearAnim * 18; ob.mesh.rotation.z = -ob.clearAnim * Math.PI * 2; }
        } else if (ob.kind === 'gate') {
          ob.leftPivot.rotation.y = -ob.clearAnim * (Math.PI * 0.62);
          ob.rightPivot.rotation.y = ob.clearAnim * (Math.PI * 0.62);
        }
      }
    }

    // Finale 3D Chest / Egg spin + Party dance
    if (finaleMesh) {
      finaleMesh.rotation.y += finaleOpened ? 0.08 : 0.025;
      finaleMesh.position.y = 1.8 + Math.sin(now / 260) * 0.25;
    }
    partyGroups.forEach((pg, i) => {
      pg.position.y = Math.abs(Math.sin(now / 220 + i)) * 0.9;
    });

    // Tap ring fade
    if (tapRing && tapRing.material.opacity > 0.01) {
      tapRing.material.opacity -= 0.03;
      tapRing.scale.multiplyScalar(1.03);
    }

    // 3D Confetti physics
    for (let i = confetti3D.length - 1; i >= 0; i--) {
      const c = confetti3D[i];
      c.mesh.position.x += c.vx;
      c.mesh.position.y += c.vy;
      c.mesh.position.z += c.vz;
      c.vy -= 0.012;
      c.mesh.rotation.x += c.rx;
      c.mesh.rotation.y += c.ry;
      c.life -= 0.016;
      if (c.life <= 0 || c.mesh.position.y < -1) {
        scene.remove(c.mesh);
        confetti3D.splice(i, 1);
      }
    }

    if (now - lastMiniAt > 120) { lastMiniAt = now; updateMinimap(); }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  build3DWorld();
  rafId = requestAnimationFrame(animate);
}
