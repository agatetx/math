// v56 TRUE INTERACTIVE STORY & ADVENTURE QUEST!
// Act 0 Animated Opening Cutscene (Dragon snatches Rainbow Crown / Golden Dino Egg rolls away!)
// -> Animated Dotted-Trail Treasure Map between chapters
// -> Character-Acted Story Beats (Mom, Dad, Grandma Helen, Grandpa Sasha in their OWN voices!)
// -> Tactile In-World Math Obstacles (Bridge, Dragon/Boulder, Locked Gate, Finale Chest/Egg)
// -> Grand Family Celebration Party!

import { THEMES } from './config.js';
import { playSfx, speak, stopSpeaking, playAnimalSound } from './audio.js';

const QUEST_DATA = {
  unicorn: {
    id: 'unicorn',
    icon: '👑',
    introBg: 'assets/img/unicorn_bg.png',
    heroIdle: 'assets/img/unicorn_mascot.png',
    heroHappy: 'assets/img/unicorn_happy.png',
    petImg: 'assets/img/family_dog_tsocha.png',
    guestImg: 'assets/img/mascot_dragon.png',
    allyImgs: ['assets/img/family_mom.png', 'assets/img/family_dad.png', 'assets/img/family_helen.png'],
    allyCheers: ['fam_mom', 'fam_dad', 'fam_helen'],
    storyTalks: ['story_uni_ch1_talk', 'story_uni_ch2_talk', 'story_uni_ch3_talk'],
    introTalks: ['story_uni_intro_1', 'story_uni_intro_2'],
    finaleTalk: 'story_uni_finale',
    animals: ['dog1', 'dog2', 'dog3'],
    heroAnimal: 'unicorn',
    bgs: [
      'assets/img/quest_uni_1.jpg',
      'assets/img/quest_uni_2.jpg',
      'assets/img/quest_uni_3.jpg',
      'assets/img/quest_uni_4.jpg',
    ],
    mapStops: [
      { icon: '🏰', x: 0.14, y: 0.62 },
      { icon: '🌈', x: 0.34, y: 0.42 },
      { icon: '🧁', x: 0.54, y: 0.64 },
      { icon: '🚪', x: 0.72, y: 0.40 },
      { icon: '👑', x: 0.88, y: 0.54 },
    ],
    stoneEmoji: '💎',
    treatEmoji: '🧁',
    finaleEmoji: '🎁',
    finaleOpenEmoji: '👑',
  },
  dino: {
    id: 'dino',
    icon: '🥚',
    introBg: 'assets/img/dino_bg.png',
    heroIdle: 'assets/img/trex_mascot.png',
    heroHappy: 'assets/img/trex_happy.png',
    petImg: 'assets/img/family_chaser.png',
    guestImg: 'assets/img/trice_mascot.png',
    allyImgs: ['assets/img/family_dad.png', 'assets/img/family_mom.png', 'assets/img/family_sasha1.png'],
    allyCheers: ['fam_dad', 'fam_mom', 'fam_sasha1'],
    storyTalks: ['story_dino_ch1_talk', 'story_dino_ch2_talk', 'story_dino_ch3_talk'],
    introTalks: ['story_dino_intro_1', 'story_dino_intro_2'],
    finaleTalk: 'story_dino_finale',
    animals: ['dog1', 'dino_rumble', 'dog2'],
    heroAnimal: 'dino',
    bgs: [
      'assets/img/quest_dino_1.jpg',
      'assets/img/quest_dino_2.jpg',
      'assets/img/quest_dino_3.jpg',
      'assets/img/quest_dino_4.jpg',
    ],
    mapStops: [
      { icon: '🌴', x: 0.14, y: 0.62 },
      { icon: '🌊', x: 0.34, y: 0.42 },
      { icon: '🌋', x: 0.54, y: 0.64 },
      { icon: '💎', x: 0.72, y: 0.40 },
      { icon: '🥚', x: 0.88, y: 0.54 },
    ],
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
  let chapter = 0; // 0: Bridge, 1: Blocker, 2: Gate, 3: Finale
  // Phases: 'intro' -> 'map' -> 'walk_in' -> 'story_beat' -> 'puzzle' -> 'clearing' -> 'walk_out' -> 'map' ... -> 'finale_tap' -> 'finale_party'
  let phase = 'intro';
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

  let imgs = {};
  function preloadQuest() {
    const q = QUEST_DATA[qid];
    imgs = {
      introBg: loadImg(q.introBg),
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

  // Story & Animation state
  let introT = 0; // 0..1 cutscene progress
  let introReady = false;
  let mapFrom = 0;
  let mapTo = 1;
  let mapT = 0;
  let speakingAlly = false;

  let heroX = -100;
  let heroY = 0;
  let heroHopPhase = 0;
  let heroHappyUntil = 0;
  let screenShake = 0;
  let clearProgress = 0;
  let finaleTaps = 0;

  let pA = 2, pB = 3, pTarget = 5, pOp = '+', pSpoken = '';
  let placedCount = 0;
  let tokens = [];
  let flying = [];
  let sparks = [];
  let dust = [];

  function updateTrail() {
    const q = QUEST_DATA[qid];
    trailEl.innerHTML = [0, 1, 2, 3]
      .map((i) => {
        const cls = phase === 'intro' ? '' : i < chapter ? 'done' : i === chapter ? 'active' : '';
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

  // ACT 0: Animated Opening Cutscene!
  function startIntro() {
    clearTimers();
    const q = QUEST_DATA[qid];
    chapter = 0;
    phase = 'intro';
    introT = 0;
    introReady = false;
    speakingAlly = false;
    updateTrail();

    playSfx('hop', state.settings.soundEnabled, { themeId: qid });
    speak('', { enabled: state.settings.speechEnabled, clipId: q.introTalks[0] });

    // Second dialogue beat: Mom or Dad steps up in their OWN voice!
    timers.push(
      setTimeout(() => {
        if (destroyed || phase !== 'intro') return;
        speakingAlly = true;
        playAnimalSound(q.animals[0], state.settings.soundEnabled);
        speak('', { enabled: state.settings.speechEnabled, clipId: q.introTalks[1] });
        introReady = true;
      }, 4200)
    );
  }

  // Animated Treasure Map Interlude between chapters!
  function startMapTransition(fromStop, toStop) {
    clearTimers();
    phase = 'map';
    mapFrom = fromStop;
    mapTo = toStop;
    mapT = 0;
    speakingAlly = false;
    playSfx('hop', state.settings.soundEnabled, { themeId: qid });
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
    speakingAlly = false;

    if (chapter === 3) {
      phase = 'walk_in';
      playSfx('levelup', state.settings.soundEnabled, { themeId: qid });
      speak('', { enabled: state.settings.speechEnabled, clipId: q.finaleTalk });
      return;
    }

    phase = 'walk_in';
    const cap = level <= 1 ? 8 : level === 2 ? 10 : 12;

    if (chapter === 0 || chapter === 1) {
      pOp = '+';
      pA = 1 + Math.floor(Math.random() * Math.max(2, Math.floor(cap / 2)));
      pB = 1 + Math.floor(Math.random() * Math.max(2, Math.min(4, cap - pA)));
      pTarget = pA + pB;
      pSpoken = `What is ${pA} plus ${pB}?`;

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
  }

  function beginStoryBeat() {
    const q = QUEST_DATA[qid];
    phase = 'story_beat';
    speakingAlly = true;
    speak('', { enabled: state.settings.speechEnabled, clipId: q.storyTalks[chapter] });

    // After the family member explains the story moment (~3.8s), reveal the interactive math obstacle!
    timers.push(
      setTimeout(() => {
        if (destroyed || phase !== 'story_beat') return;
        revealPuzzle();
      }, 3900)
    );
  }

  function revealPuzzle() {
    speakingAlly = false;
    phase = 'puzzle';
    playSfx('sticker', state.settings.soundEnabled, { themeId: qid });
    spawnSparks(W * 0.5, H * 0.72, 18);
    timers.push(
      setTimeout(() => {
        if (!destroyed && phase === 'puzzle') {
          speak(pSpoken, { enabled: state.settings.speechEnabled, character: qid });
        }
      }, 450)
    );
  }

  function completeChapterPuzzle() {
    const q = QUEST_DATA[qid];
    phase = 'clearing';
    clearProgress = 0;
    heroHappyUntil = performance.now() + 2800;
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

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const q = QUEST_DATA[qid];

    // Tap during Intro Cutscene -> launch the Treasure Map!
    if (phase === 'intro') {
      if (introReady || introT > 0.35) {
        stopSpeaking();
        startMapTransition(0, 1);
      }
      return;
    }

    // Tap during story beat -> jump straight into solving the obstacle if impatient
    if (phase === 'story_beat') {
      clearTimers();
      revealPuzzle();
      return;
    }

    if (phase === 'finale_tap') {
      const cx = W * 0.58;
      const cy = H * 0.56;
      if (Math.hypot(x - cx, y - cy) < 130) {
        finaleTaps += 1;
        screenShake = 12;
        spawnSparks(cx, cy, 24);
        playSfx('crack', state.settings.soundEnabled, { step: finaleTaps, themeId: qid });
        if (finaleTaps >= 3) {
          phase = 'finale_party';
          heroHappyUntil = performance.now() + 12000;
          profile.stars += 5;
          profile.totalSolved += 1;
          onSave();
          starsEl.textContent = `⭐ ${profile.stars}`;
          spawnSparks(cx, cy - 30, 85);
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
      const btnY = H * 0.85;
      if (Math.hypot(x - W * 0.36, y - btnY) < 52) {
        startIntro();
        return;
      }
      if (Math.hypot(x - W * 0.5, y - btnY) < 52) {
        qid = qid === 'unicorn' ? 'dino' : 'unicorn';
        switchBtn.textContent = qid === 'unicorn' ? '🦖' : '🦄';
        preloadQuest();
        startIntro();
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

    for (let i = tokens.length - 1; i >= 0; i--) {
      const tk = tokens[i];
      if (tk.used || tk.wrong) continue;
      if (Math.hypot(x - tk.x, y - tk.y) <= tk.r + 18) {
        if (tk.kind === 'count') {
          tk.used = true;
          const slotIdx = placedCount;
          placedCount += 1;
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

  function drawRoundCompanion(img, cx, cy, r, glowing = false) {
    if (!img || !img.complete || !img.naturalWidth) return;
    ctx.save();
    if (glowing) {
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 28;
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.fill();
    ctx.lineWidth = glowing ? 6 : 4;
    ctx.strokeStyle = glowing ? '#fbbf24' : '#ffffff';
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
    ctx.strokeStyle = qid === 'unicorn' ? '#ec4899' : '#10b981';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = '900 32px "Nunito","Fredoka",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = qid === 'unicorn' ? '#be185d' : '#047857';
    const eqStr = chapter < 2 ? `${pA} + ${pB} = ${placedCount > 0 ? placedCount : '?'}` : `${pA} − ${pB} = ?`;
    ctx.fillText(eqStr, bx + bw / 2, by + 30);

    const dots =
      chapter < 2
        ? `${'●'.repeat(Math.min(pA, 8))} + ${'●'.repeat(Math.min(pB, 8))}`
        : `${'●'.repeat(Math.min(pA, 10))} − ${'○'.repeat(Math.min(pB, 8))}`;
    ctx.font = '700 15px sans-serif';
    ctx.fillStyle = '#7c3aed';
    ctx.fillText(dots, bx + bw / 2, by + 62);
    ctx.restore();
  }

  function drawIntroCutscene(now) {
    const q = QUEST_DATA[qid];
    drawCoverBg(imgs.introBg);
    introT = Math.min(1, introT + 0.0045);

    const groundY = H * 0.65;
    const heroSize = Math.min(W * 0.28, H * 0.3, 210);
    const hx = W * 0.34;
    const hy = groundY - Math.sin(now / 320) * 6;

    // Companion Mom/Dad & Dog
    const allyR = Math.min(54, W * 0.08);
    const allyBounce = speakingAlly ? Math.abs(Math.sin(now / 150)) * 14 : 0;
    drawRoundCompanion(imgs.allies[0], hx - heroSize * 0.64, hy + 10 - allyBounce, allyR, speakingAlly);
    drawRoundCompanion(imgs.pet, hx - heroSize * 1.08, hy + 32, allyR * 0.82, false);

    // Hero
    if (imgs.heroIdle && imgs.heroIdle.complete && imgs.heroIdle.naturalWidth) {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.drawImage(imgs.heroIdle, -heroSize / 2, -heroSize / 2, heroSize, heroSize);
      ctx.restore();
    }

    if (qid === 'unicorn') {
      // INCITING INCIDENT: Baby Dragon swoops down, snatches the Rainbow Crown, and flies off right!
      const swoopX = -80 + introT * (W + 240);
      const swoopY = H * 0.26 + Math.sin(introT * Math.PI) * (H * 0.26);
      const hasCrown = swoopX > hx - 20;

      // Crown sits on Sparkle's head until Dragon snatches it!
      const crownX = hasCrown ? swoopX : hx;
      const crownY = hasCrown ? swoopY + 42 : hy - heroSize * 0.48;
      ctx.save();
      ctx.font = '56px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👑', crownX, crownY);
      ctx.restore();

      if (imgs.guest && imgs.guest.complete && imgs.guest.naturalWidth) {
        const ds = Math.min(W * 0.24, 170);
        ctx.save();
        ctx.translate(swoopX, swoopY);
        ctx.rotate(Math.sin(now / 140) * 0.12);
        ctx.drawImage(imgs.guest, -ds / 2, -ds / 2, ds, ds);
        ctx.restore();
      }
      if (hasCrown && Math.random() < 0.4) spawnSparks(swoopX, swoopY + 30, 2);
    } else {
      // INCITING INCIDENT: Golden Dino Egg wobbles in nest, tips over, and ROLLS off right!
      const rollPhase = Math.max(0, (introT - 0.18) / 0.82);
      const eggX = W * 0.56 + rollPhase * (W * 0.65);
      const eggY = groundY + 20 - Math.abs(Math.sin(rollPhase * Math.PI * 5)) * 42;
      const eggRot = rollPhase === 0 ? Math.sin(now / 90) * 0.25 : rollPhase * Math.PI * 6;
      ctx.save();
      ctx.translate(eggX, eggY);
      ctx.rotate(eggRot);
      ctx.font = '76px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🥚', 0, 0);
      ctx.restore();
      if (rollPhase > 0 && Math.random() < 0.35) spawnDust(eggX - 24, groundY + 45);
    }

    // Pulsing giant Play Adventure button (▶️) once Mom/Dad speaks (or after 35% of cutscene)
    if (introReady || introT > 0.38) {
      const bx = W * 0.5;
      const by = H * 0.84;
      const pulse = 1 + Math.sin(now / 220) * 0.08;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = qid === 'unicorn' ? '#ec4899' : '#10b981';
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.font = '50px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('▶️', 4, 2);
      ctx.restore();
    }
  }

  function drawTreasureMap(now) {
    const q = QUEST_DATA[qid];
    mapT = Math.min(1, mapT + 0.012);

    // Warm golden parchment map backdrop
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#fef3c7');
    grad.addColorStop(0.5, '#fde68a');
    grad.addColorStop(1, '#fcd34d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Soft ornamental map border
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
    ctx.lineWidth = 8;
    ctx.setLineDash([18, 12]);
    ctx.strokeRect(26, 86, W - 52, H - 114);
    ctx.restore();

    const stops = q.mapStops;

    // Dotted red adventure path connecting all 5 stops!
    ctx.save();
    ctx.beginPath();
    stops.forEach((s, i) => {
      const sx = s.x * W;
      const sy = s.y * H;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 7;
    ctx.setLineDash([14, 14]);
    ctx.stroke();
    ctx.restore();

    // Draw landmark medallions
    stops.forEach((s, i) => {
      const sx = s.x * W;
      const sy = s.y * H;
      const visited = i <= mapFrom;
      const target = i === mapTo;
      const r = target ? 46 + Math.sin(now / 180) * 4 : 38;
      ctx.save();
      ctx.fillStyle = visited ? '#4ade80' : target ? '#ffffff' : 'rgba(255,255,255,0.75)';
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 5;
      ctx.strokeStyle = target ? '#ec4899' : '#b45309';
      ctx.stroke();
      ctx.font = '38px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.icon, sx, sy + 2);
      ctx.restore();
    });

    // Hero physically hopping along the dotted map trail from mapFrom -> mapTo!
    const f = stops[mapFrom];
    const t = stops[mapTo];
    const hx = (f.x + (t.x - f.x) * mapT) * W;
    const hy = (f.y + (t.y - f.y) * mapT) * H - Math.abs(Math.sin(mapT * Math.PI * 4)) * 34 - 36;
    if (imgs.heroIdle && imgs.heroIdle.complete && imgs.heroIdle.naturalWidth) {
      ctx.save();
      ctx.drawImage(imgs.heroIdle, hx - 54, hy - 54, 108, 108);
      ctx.restore();
    }

    if (mapT >= 1) {
      setupChapter();
    }
  }

  function loop(now) {
    if (destroyed) return;
    const q = QUEST_DATA[qid];

    ctx.save();
    if (screenShake > 0.4) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
      screenShake *= 0.86;
    }

    if (phase === 'intro') {
      drawIntroCutscene(now);
    } else if (phase === 'map') {
      drawTreasureMap(now);
    } else {
      drawCoverBg(imgs.bgs[chapter]);

      const groundY = H * 0.64;
      const heroSize = Math.min(W * 0.24, H * 0.26, 175);
      const stopX = chapter === 3 ? W * 0.3 : W * 0.22;

      let isWalking = false;
      if (phase === 'walk_in') {
        isWalking = true;
        heroX += Math.max(4.8, W * 0.0065);
        if (heroX >= stopX) {
          heroX = stopX;
          if (chapter === 3) {
            phase = 'finale_tap';
          } else {
            beginStoryBeat();
          }
        }
      } else if (phase === 'clearing') {
        clearProgress = Math.min(1, clearProgress + 0.022);
        if (clearProgress >= 1) phase = 'walk_out';
      } else if (phase === 'walk_out') {
        isWalking = true;
        heroX += Math.max(6.8, W * 0.0095);
        if (heroX > W + 110) {
          const prevStop = chapter + 1;
          chapter += 1;
          startMapTransition(prevStop, chapter + 1);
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

      // In-world physical obstacle
      if (chapter === 0) {
        const bridgeStart = W * 0.4;
        const bridgeW = W * 0.36;
        const bridgeY = groundY + heroSize * 0.14;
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
          ctx.fillStyle = filled ? (qid === 'unicorn' ? '#f472b6' : '#34d399') : 'rgba(255,255,255,0.4)';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = filled ? '#ffffff' : 'rgba(255,255,255,0.85)';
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
        const bx = W * 0.68 + (qid === 'dino' ? clearProgress * W * 0.45 : 0);
        const by = groundY - (qid === 'unicorn' ? clearProgress * H * 0.65 : 0);
        const guestSize = Math.min(W * 0.26, H * 0.28, 195);
        if (qid === 'dino') {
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
          ctx.translate(bx, by + Math.sin(now / 260) * 6);
          ctx.drawImage(imgs.guest, -guestSize / 2, -guestSize / 2, guestSize, guestSize);
          ctx.restore();
        }
      } else if (chapter === 2) {
        const gx = W * 0.68;
        const gy = groundY - 30;
        const openDx = clearProgress * 95;
        ctx.save();
        if (clearProgress > 0.05) {
          const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, 140 * clearProgress);
          g.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
          g.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(gx, gy, 140 * clearProgress, 0, Math.PI * 2);
          ctx.fill();
        }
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
        if (clearProgress < 0.25) {
          ctx.font = '56px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🔒', gx, gy);
        }
        ctx.restore();
      } else if (chapter === 3) {
        const cx = W * 0.58;
        const cy = H * 0.56;
        const pulse = 1 + Math.sin(now / 180) * 0.08;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(pulse, pulse);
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
        if (phase === 'finale_tap') {
          ctx.save();
          ctx.font = '46px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('👆', cx + 48, cy + 56 + Math.sin(now / 180) * 10);
          ctx.restore();
        }
      }

      // Hero + Companion Family Member + Dog
      const allyR = Math.min(46, W * 0.068);
      const petR = Math.min(38, W * 0.055);
      if (chapter < 3) {
        const talkBounce = speakingAlly ? Math.abs(Math.sin(now / 140)) * 16 : 0;
        drawRoundCompanion(imgs.allies[chapter], heroX - heroSize * 0.52, heroY + 10 - talkBounce, allyR, speakingAlly);
        drawRoundCompanion(imgs.pet, heroX - heroSize * 0.94, heroY + 26, petR, false);
      } else if (phase === 'finale_party') {
        const partyAll = [...imgs.allies, ...imgs.partyDogs];
        partyAll.forEach((im, idx) => {
          const px = W * (0.12 + idx * 0.125);
          const py = H * 0.67 - Math.abs(Math.sin(now / 260 + idx)) * 28;
          drawRoundCompanion(im, px, py, Math.min(42, W * 0.055), false);
        });
      }

      const heroImg = now < heroHappyUntil ? imgs.heroHappy : imgs.heroIdle;
      if (heroImg && heroImg.complete && heroImg.naturalWidth) {
        ctx.save();
        ctx.translate(heroX, heroY);
        ctx.drawImage(heroImg, -heroSize / 2, -heroSize / 2, heroSize, heroSize);
        ctx.restore();
      }

      // Story Beat speaking bubble icon (🔊) while Mom/Dad/Grandma/Grandpa talks!
      if (phase === 'story_beat') {
        ctx.save();
        ctx.font = '44px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💬', heroX - heroSize * 0.52, heroY - allyR - 22 + Math.sin(now / 180) * 6);
        ctx.restore();
      }

      // Puzzle tokens & thought bubble ONLY during 'puzzle' phase!
      if (phase === 'puzzle') {
        drawThoughtBubble(heroX + 35, heroY - heroSize * 0.45, now);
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
    }

    // Dust, Flying Arcs, and Sparkles across all phases!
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
    startIntro();
  });

  root.querySelector('#q-hear').addEventListener('click', () => {
    const q = QUEST_DATA[qid];
    if (phase === 'intro') {
      speak('', { enabled: state.settings.speechEnabled, clipId: q.introTalks[0] });
    } else if (phase === 'story_beat') {
      speak('', { enabled: state.settings.speechEnabled, clipId: q.storyTalks[chapter] });
    } else if (chapter === 3) {
      speak('', { enabled: state.settings.speechEnabled, clipId: q.finaleTalk });
    } else {
      speak(pSpoken, { enabled: state.settings.speechEnabled, character: qid });
    }
  });

  preloadQuest();
  startIntro();
  rafId = requestAnimationFrame(loop);
}
