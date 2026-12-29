// v61 CONTINUOUS PARALLAX SCROLLING WORLD + FULL-BODY ANIMATED CHARACTERS!
// ONE continuous 4200px living world with 4-layer parallax depth (drifting clouds, rolling hills,
// distant castle/volcanoes, scrolling trees/mushrooms/palms, flowing river, cobblestone road — ZERO fading slides!).
// Every character (Sparkle, Rexy, Pikachu, full-body Mom/Dad/Grandma/Grandpa, and all 4 dogs)
// stands head-to-toe on the floor with squash-and-stretch walk cycles, leaning strides, idle wiggles,
// and face-to-face interactions!

import { THEMES } from './config.js';
import { playSfx, speak, stopSpeaking, playAnimalSound } from './audio.js';

const WORLD_W = 4200;

const QUEST_DATA = {
  unicorn: {
    id: 'unicorn',
    icon: '👑',
    heroIdle: 'assets/img/unicorn_mascot.png',
    heroHappy: 'assets/img/unicorn_happy.png',
    guestImg: 'assets/img/mascot_dragon.png',
    heroAnimal: 'unicorn',
    rescues: [
      { img: 'assets/img/cutout_family_dog_tsocha.png', happyImg: 'assets/img/cutout_family_tsocha_jump.png', clip: 'greet_dog', animal: 'dog1', item: '💎', h: 105 },
      { img: 'assets/img/cutout_family_billi.png', happyImg: 'assets/img/cutout_family_billi_party.png', clip: 'fam_dad', animal: 'dog2', item: '🪄', h: 102 },
      { img: 'assets/img/fullbody_mom.png', happyImg: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'dog3', item: '🔑', h: 195 },
    ],
    npcs: [
      { x: 440, img: 'assets/img/mascot_pikachu.png', happyImg: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'unicorn', h: 112 },
      { x: 1020, img: 'assets/img/fullbody_mom.png', happyImg: 'assets/img/fullbody_mom.png', clip: 'story_uni_ch1_talk', animal: 'dog1', h: 195 },
      { x: 1920, img: 'assets/img/fullbody_dad.png', happyImg: 'assets/img/fullbody_dad.png', clip: 'story_uni_ch2_talk', animal: 'dog2', h: 205 },
      { x: 2820, img: 'assets/img/fullbody_helen.png', happyImg: 'assets/img/fullbody_helen.png', clip: 'story_uni_ch3_talk', animal: 'dog3', h: 190 },
    ],
    introClip: 'story_uni_intro_1',
    finaleClip: 'story_uni_finale',
    stoneEmoji: '💎',
    treatEmoji: '🧁',
    bushEmojis: ['🌸', '🍄', '🌷', '🌺', '🌼'],
    critters: ['🐰', '🦋', '🐥', '🐸', '🐿️'],
    finaleClosed: '🎁',
    finaleOpen: '👑',
    beamColor: '#f472b6',
    skyTop: '#bae6fd',
    skyMid: '#fbcfe8',
    skyBot: '#fef3c7',
    hillFar: '#c4b5fd',
    hillMid: '#86efac',
    hillNear: '#4ade80',
    roadFill: '#fce7f3',
    roadBorder: '#f472b6',
    waterColor: '#38bdf8',
  },
  dino: {
    id: 'dino',
    icon: '🥚',
    heroIdle: 'assets/img/trex_mascot.png',
    heroHappy: 'assets/img/trex_happy.png',
    guestImg: 'assets/img/trice_mascot.png',
    heroAnimal: 'dino',
    rescues: [
      { img: 'assets/img/cutout_family_chaser.png', happyImg: 'assets/img/cutout_family_chaser_jump.png', clip: 'greet_dog', animal: 'dog1', item: '🪨', h: 106 },
      { img: 'assets/img/cutout_family_lusi.png', happyImg: 'assets/img/cutout_family_lusi_party.png', clip: 'fam_mom', animal: 'dino_rumble', item: '⚡', h: 100 },
      { img: 'assets/img/fullbody_dad.png', happyImg: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'dog2', item: '🔑', h: 205 },
    ],
    npcs: [
      { x: 440, img: 'assets/img/mascot_pikachu.png', happyImg: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'dino', h: 112 },
      { x: 1020, img: 'assets/img/fullbody_dad.png', happyImg: 'assets/img/fullbody_dad.png', clip: 'story_dino_ch1_talk', animal: 'dog1', h: 205 },
      { x: 1920, img: 'assets/img/fullbody_mom.png', happyImg: 'assets/img/fullbody_mom.png', clip: 'story_dino_ch2_talk', animal: 'dino_rumble', h: 195 },
      { x: 2820, img: 'assets/img/fullbody_sasha1.png', happyImg: 'assets/img/fullbody_sasha1.png', clip: 'story_dino_ch3_talk', animal: 'dog2', h: 200 },
    ],
    introClip: 'story_dino_intro_1',
    finaleClip: 'story_dino_finale',
    stoneEmoji: '🪨',
    treatEmoji: '🍓',
    bushEmojis: ['🌿', '🌺', '🌴', '🍄', '🌻'],
    critters: ['🐸', '🦎', '🦋', '🐢', '🦜'],
    finaleClosed: '🥚',
    finaleOpen: '🦖',
    beamColor: '#34d399',
    skyTop: '#7dd3fc',
    skyMid: '#bae6fd',
    skyBot: '#fef9c3',
    hillFar: '#6ee7b7',
    hillMid: '#34d399',
    hillNear: '#16a34a',
    roadFill: '#fef3c7',
    roadBorder: '#d97706',
    waterColor: '#06b6d4',
  },
};

function loadImg(src) {
  const im = new Image();
  im.src = src;
  return im;
}

export function renderStoryQuest(root, state, profile, { onBack, onSave, onCelebrate }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  let qid = theme.id === 'dino' ? 'dino' : 'unicorn';
  let destroyed = false;
  let rafId = null;

  root.innerHTML = `
    <canvas id="quest-canvas" class="full-toy-canvas"></canvas>
    <header class="topbar toy-topbar">
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="q-back" aria-label="Home">🏠</button>
        <div class="star-badge toy-star" id="q-stars">⭐ ${profile.stars}</div>
      </div>
      <div class="quest-hud-center">
        <div class="quest-bag-pill" id="q-bag"></div>
        <div class="quest-minimap-pill" id="q-minimap"></div>
      </div>
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="q-switch" aria-label="Switch Quest">${qid === 'unicorn' ? '🦖' : '🦄'}</button>
        <button class="pill-btn toy-pill" id="q-hear" aria-label="Hear Again">🔊</button>
      </div>
    </header>
    <button type="button" class="quest-jump-fab" id="q-jump" aria-label="Super Jump">⚡</button>
  `;

  const canvas = root.querySelector('#quest-canvas');
  const ctx = canvas.getContext('2d');
  const starsEl = root.querySelector('#q-stars');
  const switchBtn = root.querySelector('#q-switch');
  const minimapEl = root.querySelector('#q-minimap');
  const bagEl = root.querySelector('#q-bag');

  let W = window.innerWidth;
  let H = window.innerHeight;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  let imgs = {};
  let heroX = 220;
  let heroJumpY = 0;
  let heroJumpVy = 0;
  let targetX = 220;
  let facing = 1;
  let camX = 0;
  let walkPhase = 0;
  let heroHappyUntil = 0;
  let screenShake = 0;
  let tapMarker = null;
  let npcGreetUntil = [];
  let npcSpoken = new Set();
  let introAnimT = 0;

  let squad = [];
  let bagItems = [];
  let beamAnim = null;
  let floatingEmotes = [];

  let coins = [];
  let bushes = [];
  let critters = [];
  let obstacles = [];
  let activeObstacle = null;
  let finaleTaps = 0;
  let finaleOpened = false;

  let flying = [];
  let sparks = [];
  let dust = [];
  let lastSpokenPrompt = '';

  // Continuous parallax world props (generated deterministically across 4200px)
  const clouds = Array.from({ length: 14 }, (_, i) => ({
    x: i * 320 + (i % 3) * 60,
    y: 78 + (i % 4) * 42,
    s: 0.75 + (i % 3) * 0.3,
  }));
  const trees = Array.from({ length: 28 }, (_, i) => ({
    x: i * 165 + (i % 2) * 48,
    kind: i % 3,
    scale: 0.8 + (i % 3) * 0.22,
  }));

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

  function updateBag() {
    const q = QUEST_DATA[qid];
    bagEl.innerHTML = q.rescues
      .map((r, i) => `<span class="bag-slot ${bagItems[i] ? 'filled' : ''}">${bagItems[i] || '❔'}</span>`)
      .join('');
  }

  function spawnEmotes(wx, wy, icons = ['💖', '🙌', '✨']) {
    icons.forEach((em, idx) => {
      floatingEmotes.push({
        emoji: em, wx: wx + (idx - 1) * 28, wy: wy - 20, vy: -1.8 - Math.random() * 0.8, alpha: 1,
      });
    });
  }

  let sharkJumpUntil = 0;

  function triggerNpcInteraction(idx) {
    const q = QUEST_DATA[qid];
    const n = q.npcs[idx];
    npcSpoken.add(idx);
    npcGreetUntil[idx] = performance.now() + 2600;
    heroHappyUntil = performance.now() + 1200;
    lastSpokenPrompt = n.clip;
    playAnimalSound(n.animal, state.settings.soundEnabled);
    speak('', { enabled: state.settings.speechEnabled, clipId: n.clip });
    spawnEmotes((heroX + n.x) / 2, H * 0.78 - 150, ['💖', '🙌', '⭐']);
    spawnSparks(n.x, H * 0.78 - 80, 14);
  }

  function initWorld() {
    const q = QUEST_DATA[qid];
    imgs = {
      heroIdle: loadImg(q.heroIdle),
      heroHappy: loadImg(q.heroHappy),
      guest: loadImg(q.guestImg),
      babyShark: loadImg('assets/img/mascot_babyshark.png'),
      npcs: q.npcs.map((n) => ({ idle: loadImg(n.img), happy: loadImg(n.happyImg) })),
      rescues: q.rescues.map((r) => ({ idle: loadImg(r.img), happy: loadImg(r.happyImg) })),
      party: [
        { img: loadImg('assets/img/fullbody_mom.png'), h: 185 },
        { img: loadImg('assets/img/fullbody_dad.png'), h: 195 },
        { img: loadImg('assets/img/fullbody_helen.png'), h: 180 },
        { img: loadImg('assets/img/cutout_family_tsocha_jump.png'), h: 98 },
        { img: loadImg('assets/img/cutout_family_billi_party.png'), h: 95 },
        { img: loadImg('assets/img/cutout_family_chaser_jump.png'), h: 98 },
        { img: loadImg('assets/img/cutout_family_lusi_party.png'), h: 94 },
        { img: loadImg('assets/img/mascot_pikachu.png'), h: 108 },
      ],
    };

    heroX = 220;
    heroJumpY = 0;
    heroJumpVy = 0;
    targetX = 220;
    camX = 0;
    facing = 1;
    introAnimT = 0;
    squad = [];
    bagItems = [];
    beamAnim = null;
    activeObstacle = null;
    finaleTaps = 0;
    finaleOpened = false;
    npcSpoken = new Set();
    npcGreetUntil = q.npcs.map(() => 0);
    flying = [];
    sparks = [];
    dust = [];
    critters = [];
    floatingEmotes = [];

    coins = [];
    const arcCenters = [680, 1660, 2600, 3440];
    arcCenters.forEach((cx) => {
      for (let k = -2; k <= 2; k++) {
        coins.push({ x: cx + k * 54, yOff: -135 - (2 - Math.abs(k)) * 34, got: false, phase: k * 0.6 });
      }
    });

    const bushXs = [580, 860, 1620, 2540, 3400];
    bushes = bushXs.map((bx, i) => ({
      x: bx, emoji: q.bushEmojis[i % q.bushEmojis.length], critter: q.critters[i % q.critters.length], found: false, shake: 0,
    }));

    const p0 = makeProblem('add');
    const p1 = makeProblem('add');
    const p2 = makeProblem('sub');

    obstacles = [
      {
        idx: 0, kind: 'bridge', x: 1260, stopX: 1140, prob: p0, placed: 0, cleared: false, clearAnim: 0,
        tokens: Array.from({ length: Math.min(p0.target + 2, 10) }, (_, i) => ({
          id: i, emoji: q.stoneEmoji, ox: (i % 5) * 76 - 150, oy: Math.floor(i / 5) * 62, used: false, phase: i * 0.7,
        })),
      },
      {
        idx: 1, kind: 'blocker', x: 2240, stopX: 2040, prob: p1, placed: 0, cleared: false, clearAnim: 0,
        tokens: Array.from({ length: Math.min(p1.target + 2, 10) }, (_, i) => ({
          id: i, emoji: q.treatEmoji, ox: (i % 5) * 76 - 150, oy: Math.floor(i / 5) * 62, used: false, phase: i * 0.9,
        })),
      },
      {
        idx: 2, kind: 'gate', x: 3120, stopX: 2940, prob: p2, placed: 0, cleared: false, clearAnim: 0,
        tokens: p2.keys.map((val, i) => ({
          id: i, val, emoji: '🔑', ox: (i - 1.5) * 102, oy: 0, used: false, wrong: false, phase: i * 1.1,
        })),
      },
    ];

    updateBag();
    lastSpokenPrompt = q.introClip;
    playSfx('hop', state.settings.soundEnabled, { themeId: qid });
    speak('', { enabled: state.settings.speechEnabled, clipId: q.introClip });
  }

  function doSuperJump() {
    if (heroJumpY < -10) return;
    heroJumpVy = -21;
    heroHappyUntil = performance.now() + 750;
    spawnSparks(heroX, H * 0.78 - 20, 16);
    playSfx('hop', state.settings.soundEnabled, { themeId: qid });
    targetX = Math.min(getMaxWalkX(), Math.max(targetX, heroX + facing * 170));
  }

  function spawnSparks(wx, wy, count = 20) {
    const cols = ['#fbbf24', '#f472b6', '#38bdf8', '#4ade80', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2.5 + Math.random() * 6.5;
      sparks.push({
        wx, wy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5,
        r: 4 + Math.random() * 6, color: cols[i % cols.length], alpha: 1,
      });
    }
  }

  function spawnDust(wx, wy) {
    dust.push({
      wx: wx + (Math.random() - 0.5) * 14, wy,
      vx: -facing * (1 + Math.random() * 1.4), vy: -0.6 - Math.random() * 0.9,
      r: 6 + Math.random() * 8, alpha: 0.55,
    });
  }

  function getMaxWalkX() {
    for (const ob of obstacles) {
      if (!ob.cleared) return ob.stopX;
    }
    return WORLD_W - 220;
  }

  function clearObstacle(ob) {
    const q = QUEST_DATA[qid];
    ob.cleared = true;
    activeObstacle = null;
    heroHappyUntil = performance.now() + 2600;
    screenShake = 14;
    profile.stars += 2;
    profile.totalSolved += 1;
    onSave();
    starsEl.textContent = `⭐ ${profile.stars}`;

    beamAnim = {
      sx: heroX, sy: H * 0.78 - 75,
      tx: ob.x + 60, ty: H * 0.78 - 75,
      alpha: 1, color: q.beamColor,
    };

    const r = q.rescues[ob.idx];
    bagItems[ob.idx] = r.item;
    updateBag();
    squad.push({
      idle: imgs.rescues[ob.idx].idle,
      happy: imgs.rescues[ob.idx].happy,
      x: ob.x + 150,
      h: r.h,
      facing: 1,
    });

    spawnEmotes(ob.x + 120, H * 0.78 - 130, ['💖', '🎉', r.item]);
    spawnSparks(ob.x, H * 0.78 - 60, 52);
    playSfx('correct', state.settings.soundEnabled, { themeId: qid });
    playAnimalSound(r.animal, state.settings.soundEnabled);
    if (onCelebrate) onCelebrate(qid);

    setTimeout(() => {
      if (!destroyed) speak('', { enabled: state.settings.speechEnabled, clipId: r.clip });
    }, 350);

    setTimeout(() => {
      if (!destroyed) targetX = Math.min(getMaxWalkX(), ob.x + 280);
    }, 800);
  }

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const wx = sx + camX;
    const q = QUEST_DATA[qid];
    const floorY = H * 0.78;

    if (finaleOpened) {
      const btnY = H * 0.89;
      if (Math.hypot(sx - W * 0.36, sy - btnY) < 48) { initWorld(); return; }
      if (Math.hypot(sx - W * 0.5, sy - btnY) < 48) {
        qid = qid === 'unicorn' ? 'dino' : 'unicorn';
        switchBtn.textContent = qid === 'unicorn' ? '🦖' : '🦄';
        initWorld();
        return;
      }
      if (Math.hypot(sx - W * 0.64, sy - btnY) < 48) {
        destroyed = true;
        stopSpeaking();
        cancelAnimationFrame(rafId);
        onBack();
        return;
      }
    }

    if (activeObstacle !== null) {
      const ob = obstacles[activeObstacle];
      if (!ob.cleared) {
        const baseY = H * 0.88;
        const baseX = W * 0.5;
        for (const tk of ob.tokens) {
          if (tk.used || tk.wrong) continue;
          const tx = baseX + tk.ox;
          const ty = baseY + tk.oy - (ob.tokens.length > 5 ? 30 : 0);
          if (Math.hypot(sx - tx, sy - ty) <= 44) {
            if (ob.kind === 'gate') {
              if (tk.val === ob.prob.target) {
                tk.used = true;
                flying.push({
                  emoji: '🔑', sx: tx, sy: ty, tx: ob.x - camX, ty: floorY - 75, t: 0,
                  onLand: () => clearObstacle(ob),
                });
              } else {
                tk.wrong = true;
                screenShake = 6;
                playSfx('tryagain', state.settings.soundEnabled, { themeId: qid });
                speak(String(tk.val), { enabled: state.settings.speechEnabled, character: qid });
              }
            } else {
              tk.used = true;
              const slotIdx = ob.placed;
              ob.placed += 1;
              const destX = ob.kind === 'bridge'
                ? ob.x - camX + 20 + (slotIdx / Math.max(1, ob.prob.target - 1)) * 220
                : ob.x - camX + 40;
              const destY = ob.kind === 'bridge' ? floorY - 8 : floorY - 70;
              flying.push({
                emoji: tk.emoji, sx: tx, sy: ty, tx: destX, ty: destY, t: 0,
                onLand: () => {
                  spawnSparks(destX + camX, destY, 14);
                  playSfx(ob.kind === 'blocker' ? 'chomp' : 'count', state.settings.soundEnabled, {
                    step: slotIdx, themeId: qid,
                  });
                  speak(String(slotIdx + 1), {
                    enabled: state.settings.speechEnabled, character: qid, isCount: true,
                  });
                  if (slotIdx + 1 === ob.prob.target) clearObstacle(ob);
                },
              });
            }
            return;
          }
        }
      }
    }

    if (!finaleOpened && Math.hypot(wx - 3760, sy - (floorY - 56)) < 110) {
      if (Math.abs(heroX - 3620) > 180) {
        targetX = Math.min(getMaxWalkX(), 3600);
        return;
      }
      finaleTaps += 1;
      screenShake = 12;
      spawnSparks(3760, floorY - 56, 26);
      playSfx('crack', state.settings.soundEnabled, { step: finaleTaps, themeId: qid });
      if (finaleTaps >= 3) {
        finaleOpened = true;
        heroHappyUntil = performance.now() + 12000;
        profile.stars += 5;
        profile.totalSolved += 1;
        onSave();
        starsEl.textContent = `⭐ ${profile.stars}`;
        spawnSparks(3760, floorY - 70, 85);
        playSfx('levelup', state.settings.soundEnabled, { themeId: qid });
        playAnimalSound(q.heroAnimal, state.settings.soundEnabled);
        speak('', { enabled: state.settings.speechEnabled, clipId: q.finaleClip });
        if (onCelebrate) onCelebrate(qid);
      }
      return;
    }

    // Tap Baby Shark swimming in the river (x = 1385)!
    if (Math.hypot(wx - 1385, sy - (floorY + 62)) < 75) {
      sharkJumpUntil = performance.now() + 1400;
      spawnSparks(1385, floorY + 25, 22);
      spawnEmotes(1385, floorY - 10, ['🦈', '🎵', '💦']);
      playSfx('pop', state.settings.soundEnabled, { themeId: qid });
      speak('', { enabled: state.settings.speechEnabled, clipId: 'fam_babyshark' });
      return;
    }

    for (const b of bushes) {
      if (Math.hypot(wx - b.x, sy - (floorY - 18)) < 54) {
        b.shake = 1;
        spawnSparks(b.x, floorY - 24, 18);
        critters.push({
          emoji: b.critter, wx: b.x, wy: floorY - 10,
          vx: (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 2.5), vy: -10 - Math.random() * 4, alpha: 1,
        });
        if (!b.found) {
          b.found = true;
          profile.stars += 1;
          onSave();
          starsEl.textContent = `⭐ ${profile.stars}`;
          playSfx('sticker', state.settings.soundEnabled, { themeId: qid });
        } else {
          playSfx('pop', state.settings.soundEnabled, { themeId: qid });
        }
        return;
      }
    }

    if (Math.hypot(wx - heroX, sy - (floorY - 75 + heroJumpY)) < 85) {
      doSuperJump();
      return;
    }

    for (let i = 0; i < q.npcs.length; i++) {
      const n = q.npcs[i];
      if (Math.hypot(wx - n.x, sy - (floorY - n.h / 2)) < 75) {
        if (Math.abs(heroX - n.x) > 160) {
          targetX = Math.max(100, Math.min(getMaxWalkX(), n.x - 110));
        }
        triggerNpcInteraction(i);
        return;
      }
    }

    if (sy < floorY - 220) {
      targetX = Math.max(100, Math.min(getMaxWalkX(), wx));
      facing = targetX >= heroX ? 1 : -1;
      doSuperJump();
      return;
    }

    const clamped = Math.max(100, Math.min(getMaxWalkX(), wx));
    targetX = clamped;
    tapMarker = { wx: clamped, wy: floorY, alpha: 1 };
    playSfx('tap', state.settings.soundEnabled, { themeId: qid });
  });

  // === CONTINUOUS 4-LAYER PARALLAX LIVING WORLD (ZERO FADING SLIDES!) ===
  function drawContinuousWorld(floorY, now) {
    const q = QUEST_DATA[qid];

    // Layer 1: Continuous Sky Gradient + Sun + Rainbow
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, q.skyTop);
    sky.addColorStop(0.55, q.skyMid);
    sky.addColorStop(1, q.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Radiant Sun (slow parallax 0.05x)
    const sunX = W * 0.8 - camX * 0.05;
    const sunY = H * 0.17;
    const sunG = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 120);
    sunG.addColorStop(0, '#fef08a');
    sunG.addColorStop(0.45, 'rgba(254, 240, 138, 0.5)');
    sunG.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sunG;
    ctx.beginPath(); ctx.arc(sunX, sunY, 120, 0, Math.PI * 2); ctx.fill();

    // Giant Rainbow arching over Unicorn World (0.1x parallax)
    if (qid === 'unicorn') {
      const rx = W * 0.52 - camX * 0.12 + 120;
      const ry = floorY - 40;
      const bands = ['#f472b6', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#c084fc'];
      ctx.save();
      ctx.globalAlpha = 0.28;
      bands.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(rx, ry, Math.min(W, H) * 0.55 - i * 14, Math.PI, 0);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Fluffy Drifting Clouds (0.15x parallax + gentle wind drift)
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    for (const c of clouds) {
      const cx = ((c.x - camX * 0.15 + now * 0.008) % (W + 300)) - 150;
      const cy = c.y;
      const s = c.s;
      ctx.beginPath();
      ctx.arc(cx, cy, 28 * s, 0, Math.PI * 2);
      ctx.arc(cx + 26 * s, cy - 10 * s, 34 * s, 0, Math.PI * 2);
      ctx.arc(cx + 58 * s, cy, 26 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Layer 2: Far Rolling Hills + Distant Castle / Friendly Volcanoes (0.3x parallax)
    const drawHills = (color, baseY, amp, freq, speed) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + 40; x += 36) {
        const wx = x + camX * speed;
        const y = baseY - Math.sin(wx * freq) * amp - Math.cos(wx * freq * 0.45) * (amp * 0.55);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawHills(q.hillFar, floorY - 140, 58, 0.0022, 0.25);

    // Distant landmark silhouettes that grow closer as you travel!
    const castleScreenX = 3760 * 0.35 - camX * 0.35 + W * 0.35;
    if (qid === 'unicorn') {
      // Fairytale Castle Spires ahead on the horizon!
      ctx.save();
      ctx.fillStyle = '#f9a8d4';
      ctx.fillRect(castleScreenX - 42, floorY - 250, 84, 120);
      ctx.fillRect(castleScreenX - 72, floorY - 210, 32, 90);
      ctx.fillRect(castleScreenX + 40, floorY - 210, 32, 90);
      ctx.fillStyle = '#a855f7';
      [[-56, -210, 22], [0, -250, 34], [56, -210, 22]].forEach(([ox, oy, rw]) => {
        ctx.beginPath();
        ctx.moveTo(castleScreenX + ox - rw, floorY + oy);
        ctx.lineTo(castleScreenX + ox, floorY + oy - rw * 1.5);
        ctx.lineTo(castleScreenX + ox + rw, floorY + oy);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    } else {
      // Friendly Dino Volcano silhouette with cute puffing clouds!
      const vx = 2300 * 0.35 - camX * 0.35 + W * 0.25;
      ctx.save();
      ctx.fillStyle = '#047857';
      ctx.beginPath();
      ctx.moveTo(vx - 110, floorY - 90);
      ctx.lineTo(vx - 26, floorY - 260);
      ctx.lineTo(vx + 26, floorY - 260);
      ctx.lineTo(vx + 110, floorY - 90);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(vx + Math.sin(now / 500) * 12, floorY - 285, 22, 0, Math.PI * 2);
      ctx.arc(vx + 20 + Math.cos(now / 600) * 14, floorY - 315, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawHills(q.hillMid, floorY - 78, 36, 0.0036, 0.5);

    // Layer 3: Midground Scrolling Trees / Palms / Candy Mushrooms (0.72x parallax)
    for (const t of trees) {
      const tx = t.x - camX * 0.72;
      if (tx < -100 || tx > W + 100) continue;
      const ty = floorY - 36;
      const sc = t.scale;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(sc, sc);
      if (qid === 'unicorn') {
        // Pastel fairytale tree or giant spotted mushroom
        if (t.kind === 2) {
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(-10, -48, 20, 48);
          ctx.fillStyle = '#f472b6';
          ctx.beginPath(); ctx.arc(0, -48, 32, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(-12, -62, 6, 0, Math.PI * 2); ctx.arc(10, -58, 5, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#a16207';
          ctx.fillRect(-9, -74, 18, 74);
          ctx.fillStyle = t.kind === 0 ? '#f9a8d4' : '#c4b5fd';
          ctx.beginPath(); ctx.arc(0, -86, 36, 0, Math.PI * 2); ctx.arc(-24, -70, 26, 0, Math.PI * 2); ctx.arc(24, -70, 26, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // Lush prehistoric palm & fern trees
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-8, -86, 16, 86);
        ctx.fillStyle = t.kind === 0 ? '#15803d' : '#16a34a';
        for (let a = -2; a <= 2; a++) {
          ctx.beginPath();
          ctx.ellipse(a * 16, -90 + Math.abs(a) * 6, 26, 11, a * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Layer 4: Foreground Continuous Grass Meadow + Cobblestone Adventure Road (1.0x)
    ctx.fillStyle = q.hillNear;
    ctx.fillRect(0, floorY - 34, W, H - (floorY - 34));

    // Continuous sunlit road band
    ctx.fillStyle = q.roadFill;
    ctx.fillRect(0, floorY - 14, W, 46);
    ctx.fillStyle = q.roadBorder;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(0, floorY - 16, W, 4);
    ctx.fillRect(0, floorY + 30, W, 4);
    ctx.globalAlpha = 1;

    // Scrolling cobblestone stepping stones
    const stepGap = 96;
    const firstStone = Math.floor(camX / stepGap) * stepGap;
    for (let wx = firstStone - stepGap; wx < camX + W + stepGap; wx += stepGap) {
      const sx = wx - camX;
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath(); ctx.ellipse(sx, floorY + 8, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Sparkling Flowing River / Canyon right under the Broken Bridge (x = 1260..1510)!
    const rx = 1250 - camX;
    if (rx > -320 && rx < W + 100) {
      ctx.save();
      ctx.fillStyle = q.waterColor;
      ctx.fillRect(rx, floorY - 18, 270, H - (floorY - 18));
      // Animated shimmering water ripples
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 3;
      for (let r = 0; r < 5; r++) {
        const wy = floorY + 8 + r * 24;
        const ox = Math.sin(now / 320 + r) * 14;
        ctx.beginPath();
        ctx.moveTo(rx + 24 + ox, wy);
        ctx.lineTo(rx + 105 + ox, wy);
        ctx.moveTo(rx + 145 - ox, wy + 8);
        ctx.lineTo(rx + 235 - ox, wy + 8);
        ctx.stroke();
      }
      // Baby Shark swimming & splashing right in the river!
      if (imgs.babyShark && imgs.babyShark.complete && imgs.babyShark.naturalWidth) {
        const swimX = rx + 135 + Math.sin(now / 620) * 58;
        const jumping = now < sharkJumpUntil;
        const swimY = floorY + 64 + Math.sin(now / 260) * 8 - (jumping ? Math.abs(Math.sin(now / 140)) * 58 : 0);
        const swimDir = Math.cos(now / 620) >= 0 ? 1 : -1;
        const shH = 92;
        const shW = shH * (imgs.babyShark.naturalWidth / imgs.babyShark.naturalHeight);
        ctx.save();
        ctx.translate(swimX, swimY);
        ctx.scale(swimDir, 1);
        ctx.rotate(Math.sin(now / 220) * 0.08);
        ctx.drawImage(imgs.babyShark, -shW / 2, -shH / 2, shW, shH);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // GROUNDED ANIMATED FULL-BODY CHARACTER RENDERER (squash-and-stretch + walk stride + idle wiggle!)
  function drawStandingCharacter(img, sx, floorY, targetH, { dir = 1, isMoving = false, stride = 0, jumpY = 0, now = 0, seed = 0 } = {}) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    const h = targetH;
    const w = h * aspect;

    // Ground contact shadow anchored at floorY
    const airFactor = Math.max(0.35, 1 + jumpY / 260);
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.ellipse(sx, floorY + 4, (w * 0.36) * airFactor, 9 * airFactor, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Lively animation: bouncy running stride when walking, gentle breathing + periodic cute wiggle when idle!
    const stepBounce = isMoving && jumpY >= -2 ? Math.abs(Math.sin(stride)) * 14 : 0;
    const stepTilt = isMoving && jumpY >= -2
      ? dir * 0.05 + Math.sin(stride) * 0.09
      : Math.sin(now / 520 + seed) * 0.03;
    const stretch = isMoving && jumpY >= -2
      ? Math.sin(stride * 2) * 0.05
      : Math.sin(now / 360 + seed) * 0.028;

    ctx.save();
    ctx.translate(sx, floorY + 2 - stepBounce + jumpY);
    ctx.rotate(stepTilt);
    ctx.scale(dir * (1 - stretch), 1 + stretch);
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
  }

  function updateMinimap() {
    const pct = Math.max(4, Math.min(96, (heroX / (WORLD_W - 200)) * 100));
    const q = QUEST_DATA[qid];
    minimapEl.innerHTML = `
      <div class="mini-track">
        <div class="mini-fill" style="width:${pct}%;"></div>
        <span class="mini-hero" style="left:${pct}%;">${qid === 'unicorn' ? '🦄' : '🦖'}</span>
        <span class="mini-goal">${q.icon}</span>
      </div>
    `;
  }

  let lastMiniAt = 0;

  function loop(now) {
    if (destroyed) return;
    const q = QUEST_DATA[qid];
    const floorY = H * 0.78;
    const heroH = Math.min(W * 0.22, H * 0.24, 168);

    const dx = targetX - heroX;
    let isWalking = false;
    if (Math.abs(dx) > 6) {
      isWalking = true;
      facing = dx > 0 ? 1 : -1;
      heroX += facing * Math.min(Math.abs(dx), 7.8);
      walkPhase += 0.32;
      if (heroJumpY >= -2 && Math.random() < 0.35) spawnDust(heroX - facing * 24, floorY);
    } else {
      walkPhase += 0.05;
    }

    heroJumpY += heroJumpVy;
    heroJumpVy += 1.05;
    if (heroJumpY > 0) { heroJumpY = 0; heroJumpVy = 0; }

    const heroMidY = floorY - heroH * 0.55 + heroJumpY;
    for (const c of coins) {
      if (c.got) continue;
      if (Math.hypot(heroX - c.x, heroMidY - (floorY + c.yOff)) < 82) {
        c.got = true;
        profile.stars += 1;
        onSave();
        starsEl.textContent = `⭐ ${profile.stars}`;
        spawnSparks(c.x, floorY + c.yOff, 14);
        playSfx('count', state.settings.soundEnabled, { step: profile.stars % 10, themeId: qid });
      }
    }

    squad.forEach((m, i) => {
      const wantX = heroX - facing * (102 + i * 82);
      const sdx = wantX - m.x;
      m.moving = Math.abs(sdx) > 4;
      if (m.moving) m.facing = sdx > 0 ? 1 : -1;
      m.x += sdx * 0.1;
    });

    const desiredCamX = Math.max(0, Math.min(WORLD_W - W, heroX - W * 0.32));
    camX += (desiredCamX - camX) * 0.1;

    for (let i = 0; i < q.npcs.length; i++) {
      const n = q.npcs[i];
      if (!npcSpoken.has(i) && Math.abs(heroX - n.x) < 125) {
        triggerNpcInteraction(i);
      }
    }

    let foundOb = null;
    for (const ob of obstacles) {
      if (!ob.cleared && Math.abs(heroX - ob.stopX) < 95) {
        foundOb = ob.idx;
        if (activeObstacle !== ob.idx) {
          activeObstacle = ob.idx;
          lastSpokenPrompt = ob.prob.spoken;
          setTimeout(() => {
            if (!destroyed && activeObstacle === ob.idx && !ob.cleared) {
              speak(ob.prob.spoken, { enabled: state.settings.speechEnabled, character: qid });
            }
          }, 900);
        }
        break;
      }
    }
    if (foundOb === null && activeObstacle !== null) activeObstacle = null;

    for (const ob of obstacles) {
      if (ob.cleared && ob.clearAnim < 1) ob.clearAnim = Math.min(1, ob.clearAnim + 0.03);
    }

    if (now - lastMiniAt > 120) { lastMiniAt = now; updateMinimap(); }

    ctx.save();
    if (screenShake > 0.4) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
      screenShake *= 0.86;
    }

    // Continuous 4-layer parallax living world!
    drawContinuousWorld(floorY, now);

    // Opening swoosh
    if (introAnimT < 1) {
      introAnimT += 0.006;
      const sx = heroX - camX + 60 + introAnimT * (W * 1.15);
      if (qid === 'unicorn') {
        const sy = H * 0.34 - Math.sin(introAnimT * Math.PI) * 60;
        if (imgs.guest && imgs.guest.complete) ctx.drawImage(imgs.guest, sx - 65, sy - 65, 130, 130);
        ctx.font = '46px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.fillText('👑', sx - 20, sy + 50);
      } else {
        const sy = floorY - 22 - Math.abs(Math.sin(introAnimT * Math.PI * 6)) * 36;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(introAnimT * Math.PI * 8);
        ctx.font = '62px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🥚', 0, 0); ctx.restore();
      }
    }

    // Floating star arcs
    for (const c of coins) {
      if (c.got) continue;
      const sx = c.x - camX;
      if (sx < -40 || sx > W + 40) continue;
      const cy = floorY + c.yOff + Math.sin(now / 260 + c.phase) * 7;
      ctx.font = '34px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⭐', sx, cy);
    }

    // Interactive critter bushes
    // Tap Baby Shark swimming in the river (x = 1385)!
    if (Math.hypot(wx - 1385, sy - (floorY + 62)) < 75) {
      sharkJumpUntil = performance.now() + 1400;
      spawnSparks(1385, floorY + 25, 22);
      spawnEmotes(1385, floorY - 10, ['🦈', '🎵', '💦']);
      playSfx('pop', state.settings.soundEnabled, { themeId: qid });
      speak('', { enabled: state.settings.speechEnabled, clipId: 'fam_babyshark' });
      return;
    }

    for (const b of bushes) {
      const sx = b.x - camX;
      if (sx < -80 || sx > W + 80) continue;
      b.shake *= 0.85;
      ctx.save();
      ctx.translate(sx + Math.sin(now / 40) * b.shake * 10, floorY - 14);
      ctx.font = '52px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.emoji, 0, 0);
      if (!b.found) {
        ctx.font = '24px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.fillText('✨', 22, -24 + Math.sin(now / 240) * 5);
      }
      ctx.restore();
    }

    // Hopping critters
    for (let i = critters.length - 1; i >= 0; i--) {
      const cr = critters[i];
      cr.wx += cr.vx; cr.wy += cr.vy; cr.vy += 0.55;
      if (cr.wy > floorY - 12) { cr.wy = floorY - 12; cr.vy = -8.5; }
      cr.alpha -= 0.008;
      if (cr.alpha <= 0.02) { critters.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = cr.alpha;
      ctx.font = '42px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(cr.emoji, cr.wx - camX, cr.wy);
      ctx.restore();
    }

    // FULL-BODY STANDING FAMILY & PIKACHU NPCs!
    q.npcs.forEach((n, idx) => {
      const sx = n.x - camX;
      if (sx < -120 || sx > W + 120) return;
      const interacting = now < (npcGreetUntil[idx] || 0);
      const npcDir = heroX < n.x ? -1 : 1;
      const npcJump = interacting ? -Math.abs(Math.sin(now / 150)) * 22 : 0;
      const sprite = interacting ? imgs.npcs[idx].happy : imgs.npcs[idx].idle;
      drawStandingCharacter(sprite, sx, floorY, n.h, { dir: npcDir, jumpY: npcJump, now, seed: idx * 2.1 });

      ctx.font = '28px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(interacting ? '💖' : '💬', sx, floorY - n.h - 14 + npcJump);
    });

    // Physical Obstacles + Full-Body Rescuable Friends!
    for (const ob of obstacles) {
      const sx = ob.x - camX;
      if (sx < -320 || sx > W + 320) continue;

      if (!ob.cleared) {
        const r = q.rescues[ob.idx];
        const rx = sx + (ob.kind === 'bridge' ? 295 : 160);
        const rJump = -Math.abs(Math.sin(now / 200)) * 14;
        drawStandingCharacter(imgs.rescues[ob.idx].idle, rx, floorY, r.h, { dir: -1, jumpY: rJump, now, seed: ob.idx + 5 });
        ctx.font = '28px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(r.item, rx, floorY - r.h - 16 + rJump);
      }

      if (ob.kind === 'bridge') {
        const bw = 250;
        ctx.save();
        for (let s = 0; s < ob.prob.target; s++) {
          const px = sx + ((s + 0.5) / ob.prob.target) * bw;
          const filled = ob.cleared || s < ob.placed;
          ctx.beginPath(); ctx.arc(px, floorY + 2, 21, 0, Math.PI * 2);
          ctx.fillStyle = filled ? (qid === 'unicorn' ? '#f472b6' : '#34d399') : 'rgba(255,255,255,0.45)';
          ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff';
          ctx.setLineDash(filled ? [] : [5, 5]); ctx.stroke(); ctx.setLineDash([]);
          if (filled) {
            ctx.font = '22px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q.stoneEmoji, px, floorY + 3);
          }
        }
        ctx.restore();
      } else if (ob.kind === 'blocker') {
        const bx = sx + 40 + (qid === 'dino' ? ob.clearAnim * 380 : 0);
        const by = qid === 'unicorn' ? -ob.clearAnim * 420 : 0;
        if (qid === 'dino') {
          ctx.save();
          ctx.translate(bx + 70, floorY - 46);
          ctx.rotate(ob.clearAnim * Math.PI * 3);
          ctx.fillStyle = '#78716c'; ctx.strokeStyle = '#44403c'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        drawStandingCharacter(imgs.guest, bx, floorY, 165, { dir: -1, jumpY: by, now, seed: 3 });
      } else if (ob.kind === 'gate') {
        const openDx = ob.clearAnim * 95;
        ctx.save();
        if (ob.clearAnim > 0.05) {
          const g = ctx.createRadialGradient(sx, floorY - 75, 10, sx, floorY - 75, 135 * ob.clearAnim);
          g.addColorStop(0, 'rgba(253,224,71,0.92)'); g.addColorStop(1, 'rgba(253,224,71,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, floorY - 75, 135 * ob.clearAnim, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = qid === 'unicorn' ? '#ec4899' : '#059669';
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(sx - 74 - openDx, floorY - 156, 70, 156, 16); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(sx + 4 + openDx, floorY - 156, 70, 156, 16); ctx.fill(); ctx.stroke();
        if (!ob.cleared) {
          ctx.font = '50px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🔒', sx, floorY - 78);
        }
        ctx.restore();
      }
    }

    if (beamAnim && beamAnim.alpha > 0.02) {
      beamAnim.alpha -= 0.035;
      ctx.save(); ctx.globalAlpha = beamAnim.alpha;
      ctx.strokeStyle = beamAnim.color; ctx.lineWidth = 22 * beamAnim.alpha; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(beamAnim.sx - camX, beamAnim.sy); ctx.lineTo(beamAnim.tx - camX, beamAnim.ty); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8 * beamAnim.alpha; ctx.stroke();
      ctx.restore();
    }

    // Finale Chest / Golden Egg
    const fx = 3760 - camX;
    if (fx > -160 && fx < W + 160) {
      const pulse = 1 + Math.sin(now / 180) * 0.08;
      ctx.save(); ctx.translate(fx, floorY - 52); ctx.scale(pulse, pulse);
      const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 115);
      aura.addColorStop(0, 'rgba(254,240,138,0.9)'); aura.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, 115, 0, Math.PI * 2); ctx.fill();
      ctx.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(finaleOpened ? q.finaleOpen : q.finaleClosed, 0, 0);
      ctx.restore();
      if (!finaleOpened && Math.abs(heroX - 3620) < 220) {
        ctx.font = '42px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.fillText('👆', fx + 40, floorY - 4 + Math.sin(now / 180) * 8);
      }
      if (finaleOpened) {
        imgs.party.forEach((p, idx) => {
          const px = fx - 270 + idx * 78;
          const pJump = -Math.abs(Math.sin(now / 220 + idx)) * 26;
          drawStandingCharacter(p.img, px, floorY, p.h, { dir: idx < 4 ? 1 : -1, jumpY: pJump, now, seed: idx });
        });
      }
    }

    if (tapMarker && tapMarker.alpha > 0.02) {
      tapMarker.alpha -= 0.028;
      ctx.save(); ctx.globalAlpha = tapMarker.alpha; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(tapMarker.wx - camX, tapMarker.wy + 4, 28 * (1.4 - tapMarker.alpha), 10 * (1.4 - tapMarker.alpha), 0, 0, Math.PI * 2);
      ctx.stroke(); ctx.restore();
    }

    // FULL-BODY RESCUE SQUAD walking behind Hero!
    squad.forEach((m, i) => {
      const sprite = now < heroHappyUntil ? m.happy : m.idle;
      drawStandingCharacter(sprite, m.x - camX, floorY, m.h, {
        dir: m.facing, isMoving: m.moving, stride: walkPhase - (i + 1) * 0.7, now, seed: i + 10,
      });
    });

    // HERO walking solidly on floorY!
    const heroImg = (now < heroHappyUntil || heroJumpY < -15) ? imgs.heroHappy : imgs.heroIdle;
    drawStandingCharacter(heroImg, heroX - camX, floorY, heroH, {
      dir: facing, isMoving: isWalking, stride: walkPhase, jumpY: heroJumpY, now, seed: 0,
    });

    for (let i = floatingEmotes.length - 1; i >= 0; i--) {
      const fe = floatingEmotes[i];
      fe.wy += fe.vy; fe.alpha -= 0.018;
      if (fe.alpha <= 0.02) { floatingEmotes.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = fe.alpha;
      ctx.font = '36px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(fe.emoji, fe.wx - camX, fe.wy);
      ctx.restore();
    }

    if (activeObstacle === null && !finaleOpened && !isWalking && heroX < 3550) {
      ctx.font = '46px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👉', W - 54 + Math.sin(now / 220) * 10, floorY - 40);
    }

    if (activeObstacle !== null) {
      const ob = obstacles[activeObstacle];
      if (!ob.cleared) {
        const bw = Math.min(250, W * 0.44);
        const bh = 78;
        const bx = Math.max(14, Math.min(W - bw - 14, heroX - camX - bw / 2 + 20));
        const by = Math.max(92, floorY - heroH - bh - 18 + Math.sin(now / 320) * 4);
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 24); ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = qid === 'unicorn' ? '#ec4899' : '#10b981'; ctx.lineWidth = 4; ctx.stroke();

        ctx.font = '900 30px "Nunito","Fredoka",sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = qid === 'unicorn' ? '#be185d' : '#047857';
        const eq = ob.kind === 'gate'
          ? `${ob.prob.a} − ${ob.prob.b} = ?`
          : `${ob.prob.a} + ${ob.prob.b} = ${ob.placed > 0 ? ob.placed : '?'}`;
        ctx.fillText(eq, bx + bw / 2, by + 28);

        const dots = ob.kind === 'gate'
          ? `${'●'.repeat(Math.min(ob.prob.a, 10))} − ${'○'.repeat(Math.min(ob.prob.b, 8))}`
          : `${'●'.repeat(Math.min(ob.prob.a, 8))} + ${'●'.repeat(Math.min(ob.prob.b, 8))}`;
        ctx.font = '700 15px sans-serif'; ctx.fillStyle = '#7c3aed';
        ctx.fillText(dots, bx + bw / 2, by + 58);
        ctx.restore();

        const baseY = H * 0.88;
        const baseX = W * 0.5;
        for (const tk of ob.tokens) {
          if (tk.used) continue;
          const tx = baseX + tk.ox;
          const ty = baseY + tk.oy - (ob.tokens.length > 5 ? 30 : 0) + Math.sin(now / 360 + tk.phase) * 5;
          const r = ob.kind === 'gate' ? 40 : 32;
          ctx.save();
          ctx.globalAlpha = tk.wrong ? 0.35 : 1;
          ctx.translate(tx, ty);
          ctx.fillStyle = ob.kind === 'gate' ? 'rgba(254,243,199,0.96)' : 'rgba(255,255,255,0.94)';
          ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
          ctx.shadowColor = 'transparent';
          ctx.lineWidth = 4;
          ctx.strokeStyle = ob.kind === 'gate' ? '#f59e0b' : qid === 'unicorn' ? '#ec4899' : '#10b981';
          ctx.stroke();

          if (ob.kind === 'gate') {
            ctx.font = '20px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🔑', 0, -12);
            ctx.font = '900 26px "Nunito","Fredoka",sans-serif'; ctx.fillStyle = '#92400e';
            ctx.fillText(String(tk.val), 0, 14);
          } else {
            ctx.font = '34px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tk.emoji, 0, 2);
          }
          ctx.restore();
        }
      }
    }

    if (finaleOpened) {
      const btnY = H * 0.89;
      const btns = [
        { x: W * 0.36, icon: '🔁', col: '#10b981' },
        { x: W * 0.5, icon: qid === 'unicorn' ? '🦖' : '🦄', col: '#6366f1' },
        { x: W * 0.64, icon: '🏠', col: '#ec4899' },
      ];
      for (const b of btns) {
        ctx.save();
        ctx.fillStyle = b.col; ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.arc(b.x, btnY, 40, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = 'transparent'; ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
        ctx.font = '36px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.icon, b.x, btnY + 3);
        ctx.restore();
      }
    }

    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.wx += d.vx; d.wy += d.vy; d.r += 0.3; d.alpha -= 0.025;
      if (d.alpha <= 0.01) { dust.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = d.alpha; ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(d.wx - camX, d.wy, d.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i];
      f.t += 0.065;
      const t = Math.min(1, f.t);
      const x = f.sx + (f.tx - f.sx) * t;
      const y = f.sy + (f.ty - f.sy) * t - Math.sin(t * Math.PI) * 110;
      ctx.font = '42px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.emoji, x, y);
      if (f.t >= 1) { const cb = f.onLand; flying.splice(i, 1); if (cb) cb(); }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.wx += s.vx; s.wy += s.vy; s.vy += 0.22; s.alpha -= 0.022;
      if (s.alpha <= 0.01) { sparks.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = s.alpha; ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.wx - camX, s.wy, s.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    ctx.restore();
    rafId = requestAnimationFrame(loop);
  }

  root.querySelector('#q-jump').addEventListener('click', (e) => {
    e.stopPropagation();
    doSuperJump();
  });

  root.querySelector('#q-back').addEventListener('click', () => {
    destroyed = true;
    stopSpeaking();
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    playSfx('tap', state.settings.soundEnabled);
    onBack();
  });

  switchBtn.addEventListener('click', () => {
    stopSpeaking();
    playSfx('tap', state.settings.soundEnabled);
    qid = qid === 'unicorn' ? 'dino' : 'unicorn';
    switchBtn.textContent = qid === 'unicorn' ? '🦖' : '🦄';
    initWorld();
  });

  root.querySelector('#q-hear').addEventListener('click', () => {
    if (activeObstacle !== null) {
      speak(obstacles[activeObstacle].prob.spoken, { enabled: state.settings.speechEnabled, character: qid });
    } else if (lastSpokenPrompt) {
      speak('', { enabled: state.settings.speechEnabled, clipId: lastSpokenPrompt });
    }
  });

  initWorld();
  rafId = requestAnimationFrame(loop);
}
