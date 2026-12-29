// v55 TRUE PLAYABLE 60fps SIDE-SCROLLING ADVENTURE QUEST!
// Heroes physically walk & hop across lush Nano Banana worlds, encounter real visual obstacles
// (Broken Bridge, Sleeping Dragon / Giant Boulder, Magic Locked Gate, Treasure Chest / Hatching Egg),
// and solve tactile in-world math puzzles (NO white quiz boxes!) to clear the path and advance!

import { THEMES } from './config.js';
import { playSfx, speak, stopSpeaking, playAnimalSound } from './audio.js';

const QUEST_DATA = {
  unicorn: {
    id: 'unicorn',
    icon: '👑',
    heroIdle: 'assets/img/unicorn_mascot.png',
    heroHappy: 'assets/img/unicorn_happy.png',
    heroEat: 'assets/img/unicorn_eat.png',
    petImg: 'assets/img/family_dog_tsocha.png',
    guestImg: 'assets/img/mascot_dragon.png',
    allyImgs: ['assets/img/family_mom.png', 'assets/img/family_dad.png', 'assets/img/family_helen.png'],
    allyCheers: ['fam_mom', 'fam_dad', 'fam_helen'],
    animals: ['dog1', 'dog2', 'dog3'],
    heroAnimal: 'unicorn',
    bgs: [
      'assets/img/quest_uni_1.jpg',
      'assets/img/quest_uni_2.jpg',
      'assets/img/quest_uni_3.jpg',
      'assets/img/quest_uni_4.jpg',
    ],
    narrations: ['quest_uni_1', 'quest_uni_2', 'quest_uni_3', 'quest_uni_4'],
    stoneEmoji: '💎',
    treatEmoji: '🧁',
    finaleEmoji: '🎁',
    finaleOpenEmoji: '👑',
  },
  dino: {
    id: 'dino',
    icon: '🥚',
    heroIdle: 'assets/img/trex_mascot.png',
    heroHappy: 'assets/img/trex_happy.png',
    heroEat: 'assets/img/trex_eat.png',
    petImg: 'assets/img/family_chaser.png',
    guestImg: 'assets/img/trice_mascot.png',
    allyImgs: ['assets/img/family_dad.png', 'assets/img/family_mom.png', 'assets/img/family_sasha1.png'],
    allyCheers: ['fam_dad', 'fam_mom', 'fam_sasha1'],
    animals: ['dog1', 'dino_rumble', 'dog2'],
    heroAnimal: 'dino',
    bgs: [
      'assets/img/quest_dino_1.jpg',
      'assets/img/quest_dino_2.jpg',
      'assets/img/quest_dino_3.jpg',
      'assets/img/quest_dino_4.jpg',
    ],
    narrations: ['quest_dino_1', 'quest_dino_2', 'quest_dino_3', 'quest_dino_4'],
    stoneEmoji: '🪨',
    treatEmoji: '🍓',
    finaleEmoji: '🥚',
    finaleOpenEmoji: '🦖',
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
  let chapter = 0; // 0: Bridge, 1: Blocker Feast, 2: Magic Gate Key, 3: Finale Chest/Egg
  let phase = 'walk_in'; // 'walk_in' | 'puzzle' | 'clearing' | 'walk_out' | 'finale_tap' | 'finale_party'
  let destroyed = false;
  let rafId = null;
  let timers = [];

  const clearTimers = () => {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  };

  root.innerHTML = `
    <canvas id="quest-canvas" class="full-toy-canvas"></canvas>
    <header class="topbar toy-topbar">
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="q-back" aria-label="Home">🏠</button>
        <div class="star-badge toy-star" id="q-stars">⭐ ${profile.stars}</div>
      </div>
      <div class="quest-trail-bar" id="q-trail"></div>
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="q-switch" aria-label="Switch Quest">${qid === 'unicorn' ? '🦖' : '🦄'}</button>
        <button class="pill-btn toy-pill" id="q-hear" aria-label="Hear Again">🔊</button>
      </div>
    </header>
  `;

  const canvas = root.querySelector('#quest-canvas');
  const ctx = canvas.getContext('2d');
  const trailEl = root.querySelector('#q-trail');
  const starsEl = root.querySelector('#q-stars');
  const switchBtn = root.querySelector('#q-switch');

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

  // Preload quest images
  let imgs = {};
  function preloadQuest() {
    const q = QUEST_DATA[qid];
    imgs = {
      bgs: q.bgs.map(loadImg),
      heroIdle: loadImg(q.heroIdle),
      heroHappy: loadImg(q.heroHappy),
      pet: loadImg(q.petImg),
      guest: loadImg(q.guestImg),
      allies: q.allyImgs.map(loadImg),
      partyDogs: [
        loadImg('assets/img/family_tsocha_jump.png'),
        loadImg('assets/img/family_billi_party.png'),
        loadImg('assets/img/family_chaser_jump.png'),
        loadImg('assets/img/family_lusi_party.png'),
      ],
    };
  }

  // World & Animation state
  let heroX = -100;
  let heroY = 0;
  let heroHopPhase = 0;
  let heroHappyUntil = 0;
  let screenShake = 0;
  let clearProgress = 0; // 0..1 obstacle clearing animation (dragon flies up / boulder rolls / gate opens)
  let finaleTaps = 0;

  // Puzzle state
  let pA = 2, pB = 3, pTarget = 5, pOp = '+', pSpoken = '';
  let placedCount = 0;
  let tokens = []; // interactive stones / treats / keys floating in the world
  let flying = []; // stones/treats flying in parabolic arc to bridge/dragon
  let sparks = [];
  let dust = [];

  function updateTrail() {
    const q = QUEST_DATA[qid];
    trailEl.innerHTML = [0, 1, 2, 3]
      .map((i) => {
        const cls = i < chapter ? 'done' : i === chapter ? 'active' : '';
        return `<span class="quest-step ${cls}">${i === 3 ? q.icon : i + 1}</span>`;
      })
      .join('<span class="quest-line"></span>');
  }

  function spawnSparks(x, y, count = 20, colors = ['#fbbf24', '#f472b6', '#38bdf8', '#4ade80', '#ffffff']) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2.5 + Math.random() * 7;
      sparks.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.5,
        r: 4 + Math.random() * 6,
        color: colors[i % colors.length],
        alpha: 1,
      });
    }
  }

  function spawnDust(x, y) {
    dust.push({
      x: x + (Math.random() - 0.5) * 20,
      y,
      vx: -1.2 - Math.random() * 1.5,
      vy: -0.6 - Math.random() * 1.2,
      r: 8 + Math.random() * 10,
      alpha: 0.55,
    });
  }

  function setupChapter() {
    clearTimers();
    const q = QUEST_DATA[qid];
    const level = (profile.skills.addition && profile.skills.addition.level) || 1;
    updateTrail();

    heroX = -80;
    clearProgress = 0;
    placedCount = 0;
    finaleTaps = 0;
    flying = [];
    tokens = [];

    if (chapter === 3) {
      phase = 'walk_in';
      playSfx('levelup', state.settings.soundEnabled, { themeId: qid });
      speak('', { enabled: state.settings.speechEnabled, clipId: q.narrations[3] });
      return;
    }

    phase = 'walk_in';
    const cap = level <= 1 ? 8 : level === 2 ? 10 : 12;

    if (chapter === 0 || chapter === 1) {
      // Tactile additive building (Bridge Stones or Dragon/Dino Treats)
      pOp = '+';
      pA = 1 + Math.floor(Math.random() * Math.max(2, Math.floor(cap / 2)));
      pB = 1 + Math.floor(Math.random() * Math.max(2, Math.min(4, cap - pA)));
      pTarget = pA + pB;
      pSpoken = `What is ${pA} plus ${pB}?`;

      // Spawn clickable/tappable stones or treats scattered nicely in the lower-right & sky meadow
      const count = Math.min(pTarget + 2, 12);
      const emoji = chapter === 0 ? q.stoneEmoji : q.treatEmoji;
      for (let i = 0; i < count; i++) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        tokens.push({
          id: i,
          kind: 'count',
          emoji,
          x: W * 0.14 + col * Math.min(96, W * 0.19) + (row % 2) * 28,
          y: H * 0.8 + row * 68 - (count > 8 ? 55 : 0),
          baseY: H * 0.8 + row * 68 - (count > 8 ? 55 : 0),
          r: Math.min(W, H) < 600 ? 32 : 38,
          phase: Math.random() * Math.PI * 2,
          used: false,
        });
      }
    } else if (chapter === 2) {
      // Magic Locked Gate: pick the matching golden key (a - b = ?)
      pOp = '−';
      pA = 4 + Math.floor(Math.random() * Math.max(4, cap - 3));
      pB = 1 + Math.floor(Math.random() * (pA - 2));
      pTarget = pA - pB;
      pSpoken = `If you have ${pA} and take away ${pB}, how many are left?`;

      const set = new Set([pTarget]);
      while (set.size < 4) {
        const d = Math.floor(Math.random() * 5) - 2;
        set.add(Math.max(0, Math.min(20, pTarget + (d === 0 ? 2 : d))));
      }
      const list = Array.from(set).sort(() => Math.random() - 0.5);
      list.forEach((val, idx) => {
        tokens.push({
          id: idx,
          kind: 'key',
          val,
          emoji: '🔑',
          x: W * (0.2 + idx * 0.2),
          y: H * 0.84,
          baseY: H * 0.84,
          r: Math.min(W, H) < 600 ? 40 : 48,
          phase: idx * 1.1,
          wrong: false,
        });
      });
    }

    playSfx('hop', state.settings.soundEnabled, { themeId: qid });
    speak('', { enabled: state.settings.speechEnabled, clipId: q.narrations[chapter] });
    timers.push(
      setTimeout(() => {
        if (!destroyed && phase === 'puzzle') {
          speak(pSpoken, { enabled: state.settings.speechEnabled, character: qid });
        }
      }, 5000)
    );
  }

  function completeChapterPuzzle() {
    const q = QUEST_DATA[qid];
    phase = 'clearing';
    clearProgress = 0;
    heroHappyUntil = performance.now() + 2600;
    screenShake = chapter === 1 ? 14 : 7;
    profile.stars += 1;
    profile.totalSolved += 1;
    onSave();
    starsEl.textContent = `⭐ ${profile.stars}`;

    spawnSparks(W * 0.62, H * 0.56, 44);
    playSfx('correct', state.settings.soundEnabled, { themeId: qid });
    playAnimalSound(q.animals[chapter], state.settings.soundEnabled);
    if (onCelebrate) onCelebrate(qid);

    timers.push(
      setTimeout(() => {
        if (!destroyed) speak('', { enabled: state.settings.speechEnabled, clipId: q.allyCheers[chapter] });
      }, 350)
    );
  }

  // Handle tap on tokens, finale chest/egg, or hero!
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const q = QUEST_DATA[qid];

    if (phase === 'finale_tap') {
      const cx = W * 0.58;
      const cy = H * 0.58;
      if (Math.hypot(x - cx, y - cy) < 120) {
        finaleTaps += 1;
        screenShake = 12;
        spawnSparks(cx, cy, 24);
        playSfx('crack', state.settings.soundEnabled, { step: finaleTaps, themeId: qid });
        if (finaleTaps >= 3) {
          phase = 'finale_party';
          heroHappyUntil = performance.now() + 10000;
          profile.stars += 5;
          profile.totalSolved += 1;
          onSave();
          starsEl.textContent = `⭐ ${profile.stars}`;
          spawnSparks(cx, cy - 30, 80);
          playSfx('levelup', state.settings.soundEnabled, { themeId: qid });
          playAnimalSound(q.heroAnimal, state.settings.soundEnabled);
          if (onCelebrate) onCelebrate(qid);
          timers.push(
            setTimeout(() => {
              if (!destroyed) playAnimalSound('dog1', state.settings.soundEnabled);
            }, 900)
          );
        }
      }
      return;
    }

    if (phase === 'finale_party') {
      // Tap anywhere on finale party to launch extra fireworks or tap replay/home pills
      const btnY = H * 0.85;
      if (Math.hypot(x - W * 0.36, y - btnY) < 52) {
        chapter = 0;
        setupChapter();
        return;
      }
      if (Math.hypot(x - W * 0.5, y - btnY) < 52) {
        qid = qid === 'unicorn' ? 'dino' : 'unicorn';
        switchBtn.textContent = qid === 'unicorn' ? '🦖' : '🦄';
        preloadQuest();
        chapter = 0;
        setupChapter();
        return;
      }
      if (Math.hypot(x - W * 0.64, y - btnY) < 52) {
        destroyed = true;
        clearTimers();
        stopSpeaking();
        cancelAnimationFrame(rafId);
        onBack();
        return;
      }
      spawnSparks(x, y, 26);
      playSfx('pop', state.settings.soundEnabled, { themeId: qid });
      return;
    }

    if (phase !== 'puzzle') return;

    // Tap a floating stone / treat / golden key!
    for (let i = tokens.length - 1; i >= 0; i--) {
      const tk = tokens[i];
      if (tk.used || tk.wrong) continue;
      if (Math.hypot(x - tk.x, y - tk.y) <= tk.r + 18) {
        if (tk.kind === 'count') {
          tk.used = true;
          const slotIdx = placedCount;
          placedCount += 1;
          // Target spot: bridge slot (Ch 0) or dragon/dino mouth (Ch 1)
          const tx =
            chapter === 0
              ? W * 0.44 + (slotIdx / Math.max(1, pTarget - 1)) * (W * 0.3)
              : W * 0.66;
          const ty = chapter === 0 ? H * 0.66 : H * 0.54;
          flying.push({
            emoji: tk.emoji,
            sx: tk.x, sy: tk.y,
            tx, ty,
            t: 0,
            onLand: () => {
              spawnSparks(tx, ty, 14);
              playSfx(chapter === 1 ? 'chomp' : 'count', state.settings.soundEnabled, {
                step: slotIdx,
                themeId: qid,
              });
              speak(String(slotIdx + 1), {
                enabled: state.settings.speechEnabled,
                character: qid,
                isCount: true,
              });
              if (slotIdx + 1 === pTarget) {
                completeChapterPuzzle();
              }
            },
          });
        } else if (tk.kind === 'key') {
          if (tk.val === pTarget) {
            tk.used = true;
            flying.push({
              emoji: '🔑',
              sx: tk.x, sy: tk.y,
              tx: W * 0.68, ty: H * 0.54,
              t: 0,
              onLand: () => completeChapterPuzzle(),
            });
          } else {
            tk.wrong = true;
            screenShake = 6;
            playSfx('tryagain', state.settings.soundEnabled, { themeId: qid });
            speak(String(tk.val), { enabled: state.settings.speechEnabled, character: qid });
          }
        }
        break;
      }
    }
  });

  function drawCoverBg(img) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = W / H;
    let dw, dh, dx, dy;
    if (cr > ir) {
      dw = W; dh = W / ir; dx = 0; dy = (H - dh) / 2;
    } else {
      dh = H; dw = H * ir; dx = (W - dw) / 2; dy = 0;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function drawRoundCompanion(img, cx, cy, r) {
    if (!img || !img.complete || !img.naturalWidth) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.clip();
    ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
  }

  function drawThoughtBubble(x, y, now) {
    const bob = Math.sin(now / 360) * 5;
    const bw = Math.min(260, W * 0.44);
    const bh = 82;
    const bx = Math.max(14, Math.min(W - bw - 14, x - bw / 2));
    const by = Math.max(92, y - bh - 26 + bob);

    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 26);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = QUEST_DATA[qid].id === 'unicorn' ? '#ec4899' : '#10b981';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Equation
    ctx.font = '900 32px "Nunito","Fredoka",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = QUEST_DATA[qid].id === 'unicorn' ? '#be185d' : '#047857';
    const eqStr = chapter < 2 ? `${pA} + ${pB} = ${placedCount > 0 ? placedCount : '?'}` : `${pA} − ${pB} = ?`;
    ctx.fillText(eqStr, bx + bw / 2, by + 30);

    // Visual dots for 5-year-old non-readers
    const dots =
      chapter < 2
        ? `${'●'.repeat(Math.min(pA, 8))} + ${'●'.repeat(Math.min(pB, 8))}`
        : `${'●'.repeat(Math.min(pA, 10))} − ${'○'.repeat(Math.min(pB, 8))}`;
    ctx.font = '700 15px sans-serif';
    ctx.fillStyle = '#7c3aed';
    ctx.fillText(dots, bx + bw / 2, by + 62);
    ctx.restore();
  }

  function loop(now) {
    if (destroyed) return;
    const q = QUEST_DATA[qid];

    ctx.save();
    if (screenShake > 0.4) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
      screenShake *= 0.86;
    }

    // 1. Full-screen lush Nano Banana chapter world!
    drawCoverBg(imgs.bgs[chapter]);

    // Ground/path height
    const groundY = H * 0.64;
    const heroSize = Math.min(W * 0.24, H * 0.26, 175);
    const stopX = chapter === 3 ? W * 0.3 : W * 0.22;

    // 2. Hero walking physics!
    let isWalking = false;
    if (phase === 'walk_in') {
      isWalking = true;
      heroX += Math.max(4.5, W * 0.006);
      if (heroX >= stopX) {
        heroX = stopX;
        phase = chapter === 3 ? 'finale_tap' : 'puzzle';
      }
    } else if (phase === 'clearing') {
      clearProgress = Math.min(1, clearProgress + 0.022);
      if (clearProgress >= 1) {
        phase = 'walk_out';
      }
    } else if (phase === 'walk_out') {
      isWalking = true;
      heroX += Math.max(6.5, W * 0.009);
      if (heroX > W + 110) {
        chapter += 1;
        setupChapter();
        ctx.restore();
        rafId = requestAnimationFrame(loop);
        return;
      }
    }

    if (isWalking) {
      heroHopPhase += 0.28;
      if (Math.random() < 0.35) spawnDust(heroX - 24, groundY + heroSize * 0.34);
    } else {
      heroHopPhase += 0.06;
    }
    const hopOffset = isWalking ? Math.abs(Math.sin(heroHopPhase)) * 22 : Math.sin(heroHopPhase) * 5;
    heroY = groundY - hopOffset;

    // 3. Draw IN-WORLD PHYSICAL OBSTACLE (right on the road!)
    if (chapter === 0) {
      // BROKEN BRIDGE GAP with physical glowing slots!
      const bridgeStart = W * 0.4;
      const bridgeW = W * 0.36;
      const bridgeY = groundY + heroSize * 0.14;
      // Glowing canyon chasm rim
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath();
      ctx.roundRect(bridgeStart - 10, bridgeY - 12, bridgeW + 20, 44, 22);
      ctx.fill();
      for (let s = 0; s < pTarget; s++) {
        const sx = bridgeStart + ((s + 0.5) / pTarget) * bridgeW;
        const filled = s < placedCount;
        ctx.beginPath();
        ctx.arc(sx, bridgeY + 10, 22, 0, Math.PI * 2);
        ctx.fillStyle = filled
          ? qid === 'unicorn'
            ? '#f472b6'
            : '#34d399'
          : 'rgba(255,255,255,0.4)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = filled ? '#ffffff' : 'rgba(255,255,255,0.8)';
        ctx.setLineDash(filled ? [] : [6, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (filled) {
          ctx.font = '24px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(q.stoneEmoji, sx, bridgeY + 11);
        }
      }
      ctx.restore();
    } else if (chapter === 1) {
      // SLEEPING BABY DRAGON (Unicorn) OR GIANT BOULDER + TRIXIE (Dino) blocking the path!
      const bx = W * 0.68 + (qid === 'dino' ? clearProgress * W * 0.45 : 0);
      const by = groundY - (qid === 'unicorn' ? clearProgress * H * 0.65 : 0);
      const guestSize = Math.min(W * 0.26, H * 0.28, 195);

      if (qid === 'dino') {
        // Big round boulder rolling away as clearProgress increases!
        ctx.save();
        ctx.translate(bx + 70, groundY + 10);
        ctx.rotate(clearProgress * Math.PI * 3);
        ctx.fillStyle = '#78716c';
        ctx.strokeStyle = '#44403c';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (imgs.guest && imgs.guest.complete && imgs.guest.naturalWidth) {
        ctx.save();
        const wobble = Math.sin(now / 260) * 6;
        ctx.translate(bx, by + wobble);
        ctx.drawImage(imgs.guest, -guestSize / 2, -guestSize / 2, guestSize, guestSize);
        ctx.restore();
      }
    } else if (chapter === 2) {
      // GIANT GOLDEN MAGIC GATE swinging open!
      const gx = W * 0.68;
      const gy = groundY - 30;
      const openDx = clearProgress * 95;
      ctx.save();
      // Golden light beam when opening!
      if (clearProgress > 0.05) {
        const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, 140 * clearProgress);
        g.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
        g.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, 140 * clearProgress, 0, Math.PI * 2);
        ctx.fill();
      }
      // Left & right ornate gate doors
      ctx.fillStyle = qid === 'unicorn' ? '#ec4899' : '#059669';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(gx - 78 - openDx, gy - 82, 74, 155, 16);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(gx + 4 + openDx, gy - 82, 74, 155, 16);
      ctx.fill();
      ctx.stroke();

      // Glowing padlock in the middle until unlocked
      if (clearProgress < 0.25) {
        ctx.font = '56px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔒', gx, gy);
      }
      ctx.restore();
    } else if (chapter === 3) {
      // FINALE: GIANT TREASURE CHEST / GOLDEN DINO EGG!
      const cx = W * 0.58;
      const cy = H * 0.56;
      const pulse = 1 + Math.sin(now / 180) * 0.08;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);
      // Radiant aura
      const aura = ctx.createRadialGradient(0, 0, 15, 0, 0, 125);
      aura.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      aura.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 125, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '112px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(phase === 'finale_party' ? q.finaleOpenEmoji : q.finaleEmoji, 0, 0);
      ctx.restore();

      // Tap indicator on chest/egg
      if (phase === 'finale_tap') {
        ctx.save();
        ctx.font = '46px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('👆', cx + 48, cy + 56 + Math.sin(now / 180) * 10);
        ctx.restore();
      }
    }

    // 4. Draw Walking Dust Puffs
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.x += d.vx; d.y += d.vy; d.r += 0.3; d.alpha -= 0.025;
      if (d.alpha <= 0.01) { dust.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = d.alpha;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Draw HERO + COMPANION FAMILY MEMBER + DOG walking together!
    const allyR = Math.min(44, W * 0.065);
    const petR = Math.min(38, W * 0.055);
    if (chapter < 3) {
      drawRoundCompanion(imgs.allies[chapter], heroX - heroSize * 0.52, heroY + 12, allyR);
      drawRoundCompanion(imgs.pet, heroX - heroSize * 0.94, heroY + 26, petR);
    } else if (phase === 'finale_party') {
      // Whole family & dogs dancing around the finale!
      const partyAll = [...imgs.allies, ...imgs.partyDogs];
      partyAll.forEach((im, idx) => {
        const px = W * (0.12 + idx * 0.125);
        const py = H * 0.67 - Math.abs(Math.sin(now / 260 + idx)) * 28;
        drawRoundCompanion(im, px, py, Math.min(42, W * 0.055));
      });
    }

    const heroImg = now < heroHappyUntil ? imgs.heroHappy : imgs.heroIdle;
    if (heroImg && heroImg.complete && heroImg.naturalWidth) {
      ctx.save();
      ctx.translate(heroX, heroY);
      ctx.drawImage(heroImg, -heroSize / 2, -heroSize / 2, heroSize, heroSize);
      ctx.restore();
    }

    // 6. Floating thought-bubble math prompt above Hero during puzzle!
    if (phase === 'puzzle') {
      drawThoughtBubble(heroX + 35, heroY - heroSize * 0.45, now);

      // Draw interactive floating stones / treats / golden keys!
      for (const tk of tokens) {
        if (tk.used) continue;
        tk.y = tk.baseY + Math.sin(now / 380 + tk.phase) * 7;
        ctx.save();
        ctx.globalAlpha = tk.wrong ? 0.35 : 1;
        ctx.translate(tk.x, tk.y);

        ctx.fillStyle = tk.kind === 'key' ? 'rgba(254, 243, 199, 0.96)' : 'rgba(255, 255, 255, 0.92)';
        ctx.shadowColor = 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(0, 0, tk.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.lineWidth = 4;
        ctx.strokeStyle = tk.kind === 'key' ? '#f59e0b' : qid === 'unicorn' ? '#ec4899' : '#10b981';
        ctx.stroke();

        if (tk.kind === 'key') {
          ctx.font = '24px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🔑', 0, -14);
          ctx.font = '900 32px "Nunito","Fredoka",sans-serif';
          ctx.fillStyle = '#92400e';
          ctx.fillText(String(tk.val), 0, 16);
        } else {
          ctx.font = `${Math.round(tk.r * 1.25)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tk.emoji, 0, 3);
        }
        ctx.restore();
      }
    }

    // 7. Finale action buttons directly on Canvas (🔁 / 🦖 / 🏠)
    if (phase === 'finale_party') {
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

    // 8. Flying stones/treats/keys in smooth parabolic arc!
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i];
      f.t += 0.065;
      const t = Math.min(1, f.t);
      const x = f.sx + (f.tx - f.sx) * t;
      const y = f.sy + (f.ty - f.sy) * t - Math.sin(t * Math.PI) * 110;
      ctx.save();
      ctx.font = '44px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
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

    // 9. Celebration sparkles!
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.22; s.alpha -= 0.022;
      if (s.alpha <= 0.01) { sparks.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    rafId = requestAnimationFrame(loop);
  }

  root.querySelector('#q-back').addEventListener('click', () => {
    destroyed = true;
    clearTimers();
    stopSpeaking();
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    playSfx('tap', state.settings.soundEnabled);
    onBack();
  });

  switchBtn.addEventListener('click', () => {
    clearTimers();
    stopSpeaking();
    playSfx('tap', state.settings.soundEnabled);
    qid = qid === 'unicorn' ? 'dino' : 'unicorn';
    switchBtn.textContent = qid === 'unicorn' ? '🦖' : '🦄';
    preloadQuest();
    chapter = 0;
    setupChapter();
  });

  root.querySelector('#q-hear').addEventListener('click', () => {
    const q = QUEST_DATA[qid];
    if (chapter === 3) {
      speak('', { enabled: state.settings.speechEnabled, clipId: q.narrations[3] });
    } else {
      speak(pSpoken, { enabled: state.settings.speechEnabled, character: qid });
    }
  });

  preloadQuest();
  setupChapter();
  rafId = requestAnimationFrame(loop);
}
