// v57 TRUE EXPLORABLE SIDE-SCROLLING RPG ADVENTURE QUEST!
// Continuous 4200px scrolling world with smooth camera follow!
// Tap ANYWHERE on the ground to walk/hop Sparkle or Rexy (with your dog following behind!).
// Explore, tap hidden star bushes & family NPCs along the road, encounter physical obstacles
// (Broken Bridge, Sleeping Dragon / Boulder, Locked Golden Gate), solve in-world math to clear them,
// and walk all the way to the Rainbow Crown / Golden Dino Egg Finale!

import { THEMES } from './config.js';
import { playSfx, speak, stopSpeaking, playAnimalSound } from './audio.js';

const WORLD_W = 4200;

const QUEST_DATA = {
  unicorn: {
    id: 'unicorn',
    icon: '👑',
    heroIdle: 'assets/img/unicorn_mascot.png',
    heroHappy: 'assets/img/unicorn_happy.png',
    petImg: 'assets/img/family_dog_tsocha.png',
    guestImg: 'assets/img/mascot_dragon.png',
    heroAnimal: 'unicorn',
    bgs: [
      'assets/img/unicorn_bg.png',
      'assets/img/quest_uni_1.jpg',
      'assets/img/quest_uni_2.jpg',
      'assets/img/quest_uni_3.jpg',
      'assets/img/quest_uni_4.jpg',
    ],
    npcs: [
      { x: 420, img: 'assets/img/family_mom.png', clip: 'story_uni_intro_2', animal: 'dog1' },
      { x: 1020, img: 'assets/img/family_mom.png', clip: 'story_uni_ch1_talk', animal: 'dog1' },
      { x: 1920, img: 'assets/img/family_dad.png', clip: 'story_uni_ch2_talk', animal: 'dog2' },
      { x: 2820, img: 'assets/img/family_helen.png', clip: 'story_uni_ch3_talk', animal: 'dog3' },
    ],
    cheers: ['fam_mom', 'fam_dad', 'fam_helen'],
    animals: ['dog1', 'dog2', 'dog3'],
    introClip: 'story_uni_intro_1',
    finaleClip: 'story_uni_finale',
    stoneEmoji: '💎',
    treatEmoji: '🧁',
    bushEmojis: ['🌸', '🍄', '🌷', '🌺', '🌼'],
    finaleClosed: '🎁',
    finaleOpen: '👑',
  },
  dino: {
    id: 'dino',
    icon: '🥚',
    heroIdle: 'assets/img/trex_mascot.png',
    heroHappy: 'assets/img/trex_happy.png',
    petImg: 'assets/img/family_chaser.png',
    guestImg: 'assets/img/trice_mascot.png',
    heroAnimal: 'dino',
    bgs: [
      'assets/img/dino_bg.png',
      'assets/img/quest_dino_1.jpg',
      'assets/img/quest_dino_2.jpg',
      'assets/img/quest_dino_3.jpg',
      'assets/img/quest_dino_4.jpg',
    ],
    npcs: [
      { x: 420, img: 'assets/img/family_dad.png', clip: 'story_dino_intro_2', animal: 'dog1' },
      { x: 1020, img: 'assets/img/family_dad.png', clip: 'story_dino_ch1_talk', animal: 'dog1' },
      { x: 1920, img: 'assets/img/family_mom.png', clip: 'story_dino_ch2_talk', animal: 'dino_rumble' },
      { x: 2820, img: 'assets/img/family_sasha1.png', clip: 'story_dino_ch3_talk', animal: 'dog2' },
    ],
    cheers: ['fam_dad', 'fam_mom', 'fam_sasha1'],
    animals: ['dog1', 'dino_rumble', 'dog2'],
    introClip: 'story_dino_intro_1',
    finaleClip: 'story_dino_finale',
    stoneEmoji: '🪨',
    treatEmoji: '🍓',
    bushEmojis: ['🌿', '🌺', '🌴', '🍄', '🌻'],
    finaleClosed: '🥚',
    finaleOpen: '🦖',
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
      <div class="quest-minimap-pill" id="q-minimap"></div>
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="q-switch" aria-label="Switch Quest">${qid === 'unicorn' ? '🦖' : '🦄'}</button>
        <button class="pill-btn toy-pill" id="q-hear" aria-label="Hear Again">🔊</button>
      </div>
    </header>
  `;

  const canvas = root.querySelector('#quest-canvas');
  const ctx = canvas.getContext('2d');
  const starsEl = root.querySelector('#q-stars');
  const switchBtn = root.querySelector('#q-switch');
  const minimapEl = root.querySelector('#q-minimap');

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
  let targetX = 220;
  let facing = 1; // 1 = right, -1 = left
  let petX = 120;
  let camX = 0;
  let walkPhase = 0;
  let heroHappyUntil = 0;
  let screenShake = 0;
  let tapMarker = null; // { wx, wy, alpha }
  let activeNpcIdx = -1;
  let npcSpoken = new Set();

  // Intro swoosh animation (Dragon stealing crown / Egg rolling ahead!)
  let introAnimT = 0;

  // Interactive Bushes along the world (tap for hidden sparkles + star!)
  let bushes = [];

  // 3 Physical Obstacles placed along the continuous 4200px road!
  // Obstacle 0: x = 1280 (Broken Bridge)
  // Obstacle 1: x = 2240 (Sleeping Dragon / Giant Boulder)
  // Obstacle 2: x = 3120 (Locked Golden Gate)
  // Finale Chest/Egg: x = 3760
  let obstacles = [];
  let activeObstacle = null; // index 0, 1, or 2 when player is standing right in front of it
  let finaleTaps = 0;
  let finaleOpened = false;

  let flying = [];
  let sparks = [];
  let dust = [];
  let lastSpokenPrompt = '';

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
    return {
      a, b, op: '+', target: a + b,
      spoken: `What is ${a} plus ${b}?`,
    };
  }

  function initWorld() {
    const q = QUEST_DATA[qid];
    imgs = {
      bgs: q.bgs.map(loadImg),
      heroIdle: loadImg(q.heroIdle),
      heroHappy: loadImg(q.heroHappy),
      pet: loadImg(q.petImg),
      guest: loadImg(q.guestImg),
      npcs: q.npcs.map((n) => loadImg(n.img)),
      party: [
        loadImg('assets/img/family_mom_cheer.png'),
        loadImg('assets/img/family_dad_cheer.png'),
        loadImg('assets/img/family_helen_clap.png'),
        loadImg('assets/img/family_tsocha_jump.png'),
        loadImg('assets/img/family_billi_party.png'),
        loadImg('assets/img/family_chaser_jump.png'),
        loadImg('assets/img/family_lusi_party.png'),
      ],
    };

    heroX = 220;
    targetX = 220;
    petX = 120;
    camX = 0;
    facing = 1;
    introAnimT = 0;
    activeObstacle = null;
    finaleTaps = 0;
    finaleOpened = false;
    npcSpoken = new Set();
    activeNpcIdx = -1;
    flying = [];
    sparks = [];
    dust = [];

    // Tappable mystery bushes scattered across the world!
    const bushXs = [580, 820, 1680, 2580, 3440];
    bushes = bushXs.map((bx, i) => ({
      x: bx,
      emoji: q.bushEmojis[i % q.bushEmojis.length],
      found: false,
      shake: 0,
    }));

    const p0 = makeProblem('add');
    const p1 = makeProblem('add');
    const p2 = makeProblem('sub');

    obstacles = [
      {
        idx: 0,
        kind: 'bridge',
        x: 1260,
        stopX: 1140,
        prob: p0,
        placed: 0,
        cleared: false,
        clearAnim: 0,
        tokens: Array.from({ length: Math.min(p0.target + 2, 10) }, (_, i) => ({
          id: i,
          emoji: q.stoneEmoji,
          ox: (i % 5) * 76 - 150,
          oy: Math.floor(i / 5) * 66,
          used: false,
          phase: i * 0.7,
        })),
      },
      {
        idx: 1,
        kind: 'blocker',
        x: 2240,
        stopX: 2040,
        prob: p1,
        placed: 0,
        cleared: false,
        clearAnim: 0,
        tokens: Array.from({ length: Math.min(p1.target + 2, 10) }, (_, i) => ({
          id: i,
          emoji: q.treatEmoji,
          ox: (i % 5) * 76 - 150,
          oy: Math.floor(i / 5) * 66,
          used: false,
          phase: i * 0.9,
        })),
      },
      {
        idx: 2,
        kind: 'gate',
        x: 3120,
        stopX: 2940,
        prob: p2,
        placed: 0,
        cleared: false,
        clearAnim: 0,
        tokens: p2.keys.map((val, i) => ({
          id: i,
          val,
          emoji: '🔑',
          ox: (i - 1.5) * 102,
          oy: 0,
          used: false,
          wrong: false,
          phase: i * 1.1,
        })),
      },
    ];

    lastSpokenPrompt = q.introClip;
    playSfx('hop', state.settings.soundEnabled, { themeId: qid });
    speak('', { enabled: state.settings.speechEnabled, clipId: q.introClip });
  }

  function spawnSparks(wx, wy, count = 20) {
    const cols = ['#fbbf24', '#f472b6', '#38bdf8', '#4ade80', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2.5 + Math.random() * 6.5;
      sparks.push({
        wx, wy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.5,
        r: 4 + Math.random() * 6,
        color: cols[i % cols.length],
        alpha: 1,
      });
    }
  }

  function spawnDust(wx, wy) {
    dust.push({
      wx: wx + (Math.random() - 0.5) * 16,
      wy,
      vx: -facing * (1 + Math.random() * 1.4),
      vy: -0.6 - Math.random() * 1.0,
      r: 7 + Math.random() * 9,
      alpha: 0.55,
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
    heroHappyUntil = performance.now() + 2400;
    screenShake = ob.kind === 'blocker' ? 14 : 7;
    profile.stars += 2;
    profile.totalSolved += 1;
    onSave();
    starsEl.textContent = `⭐ ${profile.stars}`;

    spawnSparks(ob.x, H * 0.58, 42);
    playSfx('correct', state.settings.soundEnabled, { themeId: qid });
    playAnimalSound(q.animals[ob.idx], state.settings.soundEnabled);
    if (onCelebrate) onCelebrate(qid);

    setTimeout(() => {
      if (!destroyed) speak('', { enabled: state.settings.speechEnabled, clipId: q.cheers[ob.idx] });
    }, 350);

    // Auto-walk hero triumphantly across the newly cleared bridge/path!
    setTimeout(() => {
      if (!destroyed) {
        targetX = Math.min(getMaxWalkX(), ob.x + 260);
      }
    }, 750);
  }

  // TOUCH / CLICK TO EXPLORE THE WORLD!
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const wx = sx + camX;
    const q = QUEST_DATA[qid];
    const groundY = H * 0.66;

    // 1. Check Finale Party buttons if already opened
    if (finaleOpened) {
      const btnY = H * 0.85;
      if (Math.hypot(sx - W * 0.36, sy - btnY) < 52) { initWorld(); return; }
      if (Math.hypot(sx - W * 0.5, sy - btnY) < 52) {
        qid = qid === 'unicorn' ? 'dino' : 'unicorn';
        switchBtn.textContent = qid === 'unicorn' ? '🦖' : '🦄';
        initWorld();
        return;
      }
      if (Math.hypot(sx - W * 0.64, sy - btnY) < 52) {
        destroyed = true;
        stopSpeaking();
        cancelAnimationFrame(rafId);
        onBack();
        return;
      }
    }

    // 2. Check active obstacle interactive tokens (stones / treats / keys)!
    if (activeObstacle !== null) {
      const ob = obstacles[activeObstacle];
      if (!ob.cleared) {
        const baseY = H * 0.83;
        const baseX = W * 0.5;
        for (const tk of ob.tokens) {
          if (tk.used || tk.wrong) continue;
          const tx = baseX + tk.ox;
          const ty = baseY + tk.oy;
          if (Math.hypot(sx - tx, sy - ty) <= 44) {
            if (ob.kind === 'gate') {
              if (tk.val === ob.prob.target) {
                tk.used = true;
                flying.push({
                  emoji: '🔑',
                  sx: tx, sy: ty,
                  tx: ob.x - camX, ty: groundY - 40,
                  t: 0,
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
              const destX =
                ob.kind === 'bridge'
                  ? ob.x - camX + 20 + (slotIdx / Math.max(1, ob.prob.target - 1)) * 220
                  : ob.x - camX + 40;
              const destY = ob.kind === 'bridge' ? groundY + 24 : groundY - 24;
              flying.push({
                emoji: tk.emoji,
                sx: tx, sy: ty,
                tx: destX, ty: destY,
                t: 0,
                onLand: () => {
                  spawnSparks(destX + camX, destY, 14);
                  playSfx(ob.kind === 'blocker' ? 'chomp' : 'count', state.settings.soundEnabled, {
                    step: slotIdx,
                    themeId: qid,
                  });
                  speak(String(slotIdx + 1), {
                    enabled: state.settings.speechEnabled,
                    character: qid,
                    isCount: true,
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

    // 3. Check Finale Treasure Chest / Golden Egg tap (at wx = 3760)
    if (!finaleOpened && Math.hypot(wx - 3760, sy - (groundY - 20)) < 110) {
      if (Math.abs(heroX - 3620) > 180) {
        targetX = Math.min(getMaxWalkX(), 3600);
        return;
      }
      finaleTaps += 1;
      screenShake = 12;
      spawnSparks(3760, groundY - 20, 26);
      playSfx('crack', state.settings.soundEnabled, { step: finaleTaps, themeId: qid });
      if (finaleTaps >= 3) {
        finaleOpened = true;
        heroHappyUntil = performance.now() + 12000;
        profile.stars += 5;
        profile.totalSolved += 1;
        onSave();
        starsEl.textContent = `⭐ ${profile.stars}`;
        spawnSparks(3760, groundY - 40, 80);
        playSfx('levelup', state.settings.soundEnabled, { themeId: qid });
        playAnimalSound(q.heroAnimal, state.settings.soundEnabled);
        speak('', { enabled: state.settings.speechEnabled, clipId: q.finaleClip });
        if (onCelebrate) onCelebrate(qid);
      }
      return;
    }

    // 4. Check Tappable Mystery Bushes along the road (+1 bonus star!)
    for (const b of bushes) {
      if (Math.hypot(wx - b.x, sy - (groundY + 12)) < 54) {
        b.shake = 1;
        spawnSparks(b.x, groundY, 16);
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

    // 5. Check Tappable Family NPCs standing along the world!
    for (let i = 0; i < q.npcs.length; i++) {
      const n = q.npcs[i];
      if (Math.hypot(wx - n.x, sy - (groundY - 12)) < 64) {
        activeNpcIdx = i;
        npcSpoken.add(i);
        lastSpokenPrompt = n.clip;
        playAnimalSound(n.animal, state.settings.soundEnabled);
        speak('', { enabled: state.settings.speechEnabled, clipId: n.clip });
        spawnSparks(n.x, groundY - 20, 14);
        return;
      }
    }

    // 6. OTHERWISE: WALK HERO TO WHERE THE CHILD TAPPED!!
    const clamped = Math.max(100, Math.min(getMaxWalkX(), wx));
    targetX = clamped;
    tapMarker = { wx: clamped, wy: groundY + 34, alpha: 1 };
    playSfx('tap', state.settings.soundEnabled, { themeId: qid });
  });

  function drawZoneBackgrounds() {
    // Seamlessly crossfade between the 5 painted Nano Banana world zones as camX scrolls!
    const zoneSpan = WORLD_W / 4.2;
    const rawZone = Math.max(0, Math.min(4, camX / zoneSpan));
    const z0 = Math.floor(rawZone);
    const z1 = Math.min(4, z0 + 1);
    const blend = rawZone - z0;

    const drawCover = (img, alpha) => {
      if (!img || !img.complete || !img.naturalWidth || alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = W / H;
      let dw, dh, dx, dy;
      if (cr > ir) { dw = W; dh = W / ir; dx = 0; dy = (H - dh) / 2; }
      else { dh = H; dw = H * ir; dx = (W - dw) / 2; dy = 0; }
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    };

    drawCover(imgs.bgs[z0], 1);
    if (z1 !== z0) drawCover(imgs.bgs[z1], blend);
  }

  function drawCircleSprite(img, sx, sy, r, glowing = false) {
    if (!img || !img.complete || !img.naturalWidth) return;
    ctx.save();
    ctx.shadowColor = glowing ? '#fbbf24' : 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = glowing ? 26 : 12;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fill();
    ctx.lineWidth = glowing ? 5 : 4;
    ctx.strokeStyle = glowing ? '#fbbf24' : '#ffffff';
    ctx.stroke();
    ctx.clip();
    ctx.drawImage(img, sx - r, sy - r, r * 2, r * 2);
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
    const groundY = H * 0.66;
    const heroSize = Math.min(W * 0.22, H * 0.24, 165);

    // 1. Hero movement toward tapped targetX!
    const dx = targetX - heroX;
    let isWalking = false;
    if (Math.abs(dx) > 6) {
      isWalking = true;
      facing = dx > 0 ? 1 : -1;
      const speed = Math.min(Math.abs(dx), 7.2);
      heroX += facing * speed;
      walkPhase += 0.28;
      if (Math.random() < 0.3) spawnDust(heroX - facing * 24, groundY + heroSize * 0.34);
    } else {
      walkPhase += 0.05;
    }

    // Dog RPG party follower trots smoothly behind Hero!
    const desiredPetX = heroX - facing * 96;
    petX += (desiredPetX - petX) * 0.09;

    // Smooth camera follow!
    const desiredCamX = Math.max(0, Math.min(WORLD_W - W, heroX - W * 0.32));
    camX += (desiredCamX - camX) * 0.1;

    // Auto-greet nearby NPC the first time Hero walks past them!
    for (let i = 0; i < q.npcs.length; i++) {
      const n = q.npcs[i];
      if (!npcSpoken.has(i) && Math.abs(heroX - n.x) < 120) {
        npcSpoken.add(i);
        activeNpcIdx = i;
        lastSpokenPrompt = n.clip;
        playAnimalSound(n.animal, state.settings.soundEnabled);
        speak('', { enabled: state.settings.speechEnabled, clipId: n.clip });
      }
    }

    // Detect if Hero walked up to an uncleared obstacle!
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

    // Advance obstacle clear animations
    for (const ob of obstacles) {
      if (ob.cleared && ob.clearAnim < 1) ob.clearAnim = Math.min(1, ob.clearAnim + 0.03);
    }

    if (now - lastMiniAt > 120) {
      lastMiniAt = now;
      updateMinimap();
    }

    ctx.save();
    if (screenShake > 0.4) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
      screenShake *= 0.86;
    }

    // 2. Seamless scrolling painted world!
    drawZoneBackgrounds();

    // Soft winding adventure trail along the ground
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 8;
    ctx.setLineDash([20, 18]);
    ctx.beginPath();
    ctx.moveTo(0 - (camX % 38), groundY + heroSize * 0.36);
    ctx.lineTo(W + 40, groundY + heroSize * 0.36);
    ctx.stroke();
    ctx.restore();

    // Intro opening animation: Dragon swoops off right with Crown / Egg rolls ahead!
    if (introAnimT < 1) {
      introAnimT += 0.006;
      const sx = heroX - camX + 60 + introAnimT * (W * 1.15);
      if (qid === 'unicorn') {
        const sy = H * 0.32 - Math.sin(introAnimT * Math.PI) * 60;
        if (imgs.guest && imgs.guest.complete) ctx.drawImage(imgs.guest, sx - 65, sy - 65, 130, 130);
        ctx.font = '46px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.fillText('👑', sx - 20, sy + 50);
      } else {
        const sy = groundY + 10 - Math.abs(Math.sin(introAnimT * Math.PI * 6)) * 36;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(introAnimT * Math.PI * 8);
        ctx.font = '62px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🥚', 0, 0);
        ctx.restore();
      }
    }

    // 3. Draw Tappable Mystery Bushes
    for (const b of bushes) {
      const sx = b.x - camX;
      if (sx < -80 || sx > W + 80) continue;
      b.shake *= 0.85;
      ctx.save();
      ctx.translate(sx + Math.sin(now / 40) * b.shake * 10, groundY + 18);
      ctx.font = '54px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.emoji, 0, 0);
      if (!b.found) {
        ctx.font = '24px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.fillText('✨', 22, -22 + Math.sin(now / 240) * 5);
      }
      ctx.restore();
    }

    // 4. Draw Family NPCs standing along the adventure!
    q.npcs.forEach((n, idx) => {
      const sx = n.x - camX;
      if (sx < -90 || sx > W + 90) return;
      const isActive = activeNpcIdx === idx;
      const bob = isActive ? Math.abs(Math.sin(now / 170)) * 10 : Math.sin(now / 420 + idx) * 3;
      drawCircleSprite(imgs.npcs[idx], sx, groundY - 8 - bob, 44, isActive);
      ctx.save();
      ctx.font = '28px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💬', sx, groundY - 64 - bob);
      ctx.restore();
    });

    // 5. Draw 3 Physical Obstacles in world coordinates!
    for (const ob of obstacles) {
      const sx = ob.x - camX;
      if (sx < -320 || sx > W + 320) continue;

      if (ob.kind === 'bridge') {
        const bw = 250;
        const by = groundY + 26;
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
        ctx.beginPath();
        ctx.roundRect(sx - 10, by - 16, bw + 20, 44, 22);
        ctx.fill();
        for (let s = 0; s < ob.prob.target; s++) {
          const px = sx + ((s + 0.5) / ob.prob.target) * bw;
          const filled = ob.cleared || s < ob.placed;
          ctx.beginPath();
          ctx.arc(px, by + 6, 20, 0, Math.PI * 2);
          ctx.fillStyle = filled ? (qid === 'unicorn' ? '#f472b6' : '#34d399') : 'rgba(255,255,255,0.4)';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#ffffff';
          ctx.setLineDash(filled ? [] : [5, 5]);
          ctx.stroke();
          ctx.setLineDash([]);
          if (filled) {
            ctx.font = '22px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(q.stoneEmoji, px, by + 7);
          }
        }
        ctx.restore();
      } else if (ob.kind === 'blocker') {
        const bx = sx + 40 + (qid === 'dino' ? ob.clearAnim * 380 : 0);
        const by = groundY - 22 - (qid === 'unicorn' ? ob.clearAnim * 420 : 0);
        if (qid === 'dino') {
          ctx.save();
          ctx.translate(bx + 70, groundY + 6);
          ctx.rotate(ob.clearAnim * Math.PI * 3);
          ctx.fillStyle = '#78716c';
          ctx.strokeStyle = '#44403c';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(0, 0, 52, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        if (imgs.guest && imgs.guest.complete) {
          ctx.save();
          ctx.drawImage(imgs.guest, bx - 85, by - 85 + Math.sin(now / 260) * 6, 170, 170);
          ctx.restore();
        }
      } else if (ob.kind === 'gate') {
        const openDx = ob.clearAnim * 95;
        ctx.save();
        if (ob.clearAnim > 0.05) {
          const g = ctx.createRadialGradient(sx, groundY - 24, 10, sx, groundY - 24, 130 * ob.clearAnim);
          g.addColorStop(0, 'rgba(253, 224, 71, 0.92)');
          g.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, groundY - 24, 130 * ob.clearAnim, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = qid === 'unicorn' ? '#ec4899' : '#059669';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(sx - 74 - openDx, groundY - 102, 70, 150, 16);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(sx + 4 + openDx, groundY - 102, 70, 150, 16);
        ctx.fill(); ctx.stroke();
        if (!ob.cleared) {
          ctx.font = '50px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🔒', sx, groundY - 24);
        }
        ctx.restore();
      }
    }

    // 6. Finale Treasure Chest / Golden Dino Egg at x = 3760!
    const fx = 3760 - camX;
    if (fx > -160 && fx < W + 160) {
      const pulse = 1 + Math.sin(now / 180) * 0.08;
      ctx.save();
      ctx.translate(fx, groundY - 20);
      ctx.scale(pulse, pulse);
      const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 115);
      aura.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
      aura.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 115, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '104px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(finaleOpened ? q.finaleOpen : q.finaleClosed, 0, 0);
      ctx.restore();
      if (!finaleOpened && Math.abs(heroX - 3620) < 220) {
        ctx.font = '42px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.fillText('👆', fx + 40, groundY + 38 + Math.sin(now / 180) * 8);
      }
      if (finaleOpened) {
        imgs.party.forEach((im, idx) => {
          const px = fx - 240 + idx * 78;
          const py = groundY + 20 - Math.abs(Math.sin(now / 240 + idx)) * 26;
          drawCircleSprite(im, px, py, 34, false);
        });
      }
    }

    // 7. Tap-to-walk glowing ground target ring
    if (tapMarker && tapMarker.alpha > 0.02) {
      tapMarker.alpha -= 0.028;
      ctx.save();
      ctx.globalAlpha = tapMarker.alpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(tapMarker.wx - camX, tapMarker.wy, 28 * (1.4 - tapMarker.alpha), 10 * (1.4 - tapMarker.alpha), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 8. Draw Dog Companion + Player Hero!
    const hopY = isWalking ? Math.abs(Math.sin(walkPhase)) * 22 : Math.sin(walkPhase) * 5;
    drawCircleSprite(imgs.pet, petX - camX, groundY + 20 - Math.abs(Math.sin(walkPhase - 0.8)) * 12, 36, false);

    const heroImg = now < heroHappyUntil ? imgs.heroHappy : imgs.heroIdle;
    if (heroImg && heroImg.complete && heroImg.naturalWidth) {
      ctx.save();
      ctx.translate(heroX - camX, groundY - hopY);
      ctx.scale(facing, 1);
      ctx.drawImage(heroImg, -heroSize / 2, -heroSize / 2, heroSize, heroSize);
      ctx.restore();
    }

    // Gentle pulsing "walk ahead 👉" hint on right edge when no obstacle is active & not at finale
    if (activeObstacle === null && !finaleOpened && !isWalking && heroX < 3550) {
      ctx.save();
      ctx.font = '46px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👉', W - 54 + Math.sin(now / 220) * 10, groundY + 8);
      ctx.restore();
    }

    // 9. Active Obstacle Thought Bubble & Interactive Floating Stones/Treats/Keys!
    if (activeObstacle !== null) {
      const ob = obstacles[activeObstacle];
      if (!ob.cleared) {
        const bw = Math.min(250, W * 0.44);
        const bh = 78;
        const bx = Math.max(14, Math.min(W - bw - 14, heroX - camX - bw / 2 + 20));
        const by = Math.max(92, groundY - heroSize * 0.6 - bh + Math.sin(now / 320) * 4);
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.shadowColor = 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 24);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = qid === 'unicorn' ? '#ec4899' : '#10b981';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.font = '900 30px "Nunito","Fredoka",sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = qid === 'unicorn' ? '#be185d' : '#047857';
        const eq = ob.kind === 'gate'
          ? `${ob.prob.a} − ${ob.prob.b} = ?`
          : `${ob.prob.a} + ${ob.prob.b} = ${ob.placed > 0 ? ob.placed : '?'}`;
        ctx.fillText(eq, bx + bw / 2, by + 28);

        const dots = ob.kind === 'gate'
          ? `${'●'.repeat(Math.min(ob.prob.a, 10))} − ${'○'.repeat(Math.min(ob.prob.b, 8))}`
          : `${'●'.repeat(Math.min(ob.prob.a, 8))} + ${'●'.repeat(Math.min(ob.prob.b, 8))}`;
        ctx.font = '700 15px sans-serif';
        ctx.fillStyle = '#7c3aed';
        ctx.fillText(dots, bx + bw / 2, by + 58);
        ctx.restore();

        // Draw floating stones / treats / keys at bottom center
        const baseY = H * 0.83;
        const baseX = W * 0.5;
        for (const tk of ob.tokens) {
          if (tk.used) continue;
          const tx = baseX + tk.ox;
          const ty = baseY + tk.oy + Math.sin(now / 360 + tk.phase) * 6;
          const r = ob.kind === 'gate' ? 42 : 34;
          ctx.save();
          ctx.globalAlpha = tk.wrong ? 0.35 : 1;
          ctx.translate(tx, ty);
          ctx.fillStyle = ob.kind === 'gate' ? 'rgba(254,243,199,0.96)' : 'rgba(255,255,255,0.92)';
          ctx.shadowColor = 'rgba(0,0,0,0.22)';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowColor = 'transparent';
          ctx.lineWidth = 4;
          ctx.strokeStyle = ob.kind === 'gate' ? '#f59e0b' : qid === 'unicorn' ? '#ec4899' : '#10b981';
          ctx.stroke();

          if (ob.kind === 'gate') {
            ctx.font = '22px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🔑', 0, -13);
            ctx.font = '900 28px "Nunito","Fredoka",sans-serif';
            ctx.fillStyle = '#92400e';
            ctx.fillText(String(tk.val), 0, 14);
          } else {
            ctx.font = '38px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(tk.emoji, 0, 2);
          }
          ctx.restore();
        }
      }
    }

    // 10. Finale replay/switch/home buttons
    if (finaleOpened) {
      const btnY = H * 0.85;
      const btns = [
        { x: W * 0.36, icon: '🔁', col: '#10b981' },
        { x: W * 0.5, icon: qid === 'unicorn' ? '🦖' : '🦄', col: '#6366f1' },
        { x: W * 0.64, icon: '🏠', col: '#ec4899' },
      ];
      for (const b of btns) {
        ctx.save();
        ctx.fillStyle = b.col;
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(b.x, btnY, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.font = '40px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.icon, b.x, btnY + 3);
        ctx.restore();
      }
    }

    // Dust, Flying Arcs, and Sparkles
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.wx += d.vx; d.wy += d.vy; d.r += 0.3; d.alpha -= 0.025;
      if (d.alpha <= 0.01) { dust.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = d.alpha;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(d.wx - camX, d.wy, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i];
      f.t += 0.065;
      const t = Math.min(1, f.t);
      const x = f.sx + (f.tx - f.sx) * t;
      const y = f.sy + (f.ty - f.sy) * t - Math.sin(t * Math.PI) * 110;
      ctx.save();
      ctx.font = '42px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(f.emoji, x, y);
      ctx.restore();
      if (f.t >= 1) {
        const cb = f.onLand;
        flying.splice(i, 1);
        if (cb) cb();
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.wx += s.vx; s.wy += s.vy; s.vy += 0.22; s.alpha -= 0.022;
      if (s.alpha <= 0.01) { sparks.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.wx - camX, s.wy, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    rafId = requestAnimationFrame(loop);
  }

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
