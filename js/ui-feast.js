// Cycle 2: Hungry Feast — Full-Screen 60fps Canvas Physics Math Toy!
// Drag, toss, and feed bouncy cupcakes & fruits directly into Sparkle's or Rexy's animated mouth!

import { THEMES } from './config.js';
import { playSfx, speak, playAnimalSound } from './audio.js';

export function renderFeastGame(root, state, profile, { onBack, onSave, onCelebrate }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const isUni = theme.id === 'unicorn';
  const addLevel = (profile.skills.addition && profile.skills.addition.level) || 1;

  // Load multi-frame mascot sprites (idle, open-mouth eat, joyful jump!)
  const sprites = {
    idle: new Image(),
    eat: new Image(),
    happy: new Image(),
  };
  sprites.idle.src = isUni ? 'assets/img/unicorn_mascot.png' : 'assets/img/trex_mascot.png';
  sprites.eat.src = isUni ? 'assets/img/unicorn_eat.png' : 'assets/img/trex_eat.png';
  sprites.happy.src = isUni ? 'assets/img/unicorn_happy.png' : 'assets/img/trex_happy.png';

  const treatsList = isUni ? ['🧁', '🍓', '🍩', '🍪', '🍰', '⭐'] : ['🍎', '🍉', '🍇', '🍌', '🍓', '🍍'];

  let targetA = 0;
  let targetB = 0;
  let targetTotal = 5;
  let eaten = 0;
  let roundsDone = 0;
  let celebrating = false;
  let celebrateUntil = 0;
  let mascotSquash = 0;
  let mascotJumpY = 0;
  let mascotJumpVy = 0;

  let items = [];
  let crumbs = [];
  let floatingNums = [];
  let dragItem = null;
  let dragOffX = 0;
  let dragOffY = 0;
  let lastPtrX = 0;
  let lastPtrY = 0;
  let ptrVx = 0;
  let ptrVy = 0;
  let rafId = null;
  let destroyed = false;

  root.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <canvas id="feast-canvas" class="full-toy-canvas"></canvas>
    <header class="topbar toy-topbar">
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="feast-back" aria-label="Home">🏠</button>
        <div class="star-badge toy-star" id="feast-stars">⭐ ${profile.stars}</div>
      </div>
      <div class="feast-goal-pill" id="feast-goal" aria-live="polite"></div>
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="feast-hear" aria-label="Hear again">🔊</button>
      </div>
    </header>
  `;

  const canvas = root.querySelector('#feast-canvas');
  const ctx = canvas.getContext('2d');
  const goalEl = root.querySelector('#feast-goal');
  const starsEl = root.querySelector('#feast-stars');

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

  function getMascotBox() {
    const size = Math.min(W * 0.34, H * 0.44, 290);
    const cx = W * 0.27;
    const cy = H * 0.62;
    return { cx, cy, size, mouthX: cx + size * 0.14, mouthY: cy - size * 0.08, radius: size * 0.44 };
  }

  function startRound() {
    celebrating = false;
    eaten = 0;
    const maxSum = addLevel <= 1 ? 8 : addLevel === 2 ? 11 : 14;
    targetA = 1 + Math.floor(Math.random() * Math.max(2, Math.floor(maxSum / 2)));
    targetB = 1 + Math.floor(Math.random() * Math.max(2, maxSum - targetA));
    targetTotal = targetA + targetB;

    // Spawn targetTotal + 3 bouncy treats on the right meadow so they can count & stop at the exact number!
    items = [];
    const spawnCount = Math.min(targetTotal + 3, 15);
    const emoji = treatsList[Math.floor(Math.random() * treatsList.length)];
    for (let i = 0; i < spawnCount; i++) {
      const r = Math.min(W, H) < 600 ? 32 : 38;
      items.push({
        id: i,
        emoji: i % 4 === 0 ? treatsList[(i + 1) % treatsList.length] : emoji,
        x: W * 0.52 + Math.random() * (W * 0.4),
        y: -40 - i * 45,
        vx: (Math.random() - 0.5) * 3,
        vy: 1 + Math.random() * 2,
        r,
        rot: (Math.random() - 0.5) * 0.4,
        vrot: (Math.random() - 0.5) * 0.04,
        scaleX: 1,
        scaleY: 1,
      });
    }

    updateGoalBanner();
    speak(`What is ${targetA} plus ${targetB}?`, {
      enabled: state.settings.speechEnabled,
      character: isUni ? 'unicorn' : 'dino',
    });
  }

  function updateGoalBanner() {
    const dotsA = '●'.repeat(targetA);
    const dotsB = '●'.repeat(targetB);
    goalEl.innerHTML = `
      <span class="feast-eq">${targetA} + ${targetB}</span>
      <span class="feast-eaten">🍽️ ${eaten}</span>
      <span class="feast-dots" aria-hidden="true">${dotsA} + ${dotsB}</span>
    `;
  }

  function spawnCrumbs(x, y, count = 16) {
    const cols = isUni
      ? ['#f472b6', '#fbbf24', '#c084fc', '#38bdf8', '#ffffff']
      : ['#34d399', '#fbbf24', '#fb923c', '#a3e635', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2.5 + Math.random() * 6.5;
      crumbs.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.5,
        size: 5 + Math.random() * 7,
        color: cols[i % cols.length],
        alpha: 1,
      });
    }
  }

  function eatItem(item) {
    const m = getMascotBox();
    items = items.filter((it) => it !== item);
    eaten += 1;
    mascotSquash = 0.28;
    mascotJumpVy = -9;
    spawnCrumbs(m.mouthX, m.mouthY, 18);
    floatingNums.push({
      text: String(eaten),
      x: m.cx,
      y: m.cy - m.size * 0.45,
      vy: -2.2,
      alpha: 1,
      scale: 1.4,
    });
    playSfx('chomp', state.settings.soundEnabled, { step: eaten - 1, themeId: theme.id });
    speak(String(eaten), {
      enabled: state.settings.speechEnabled,
      character: isUni ? 'unicorn' : 'dino',
      isCount: true,
    });
    updateGoalBanner();

    if (eaten === targetTotal) {
      celebrating = true;
      celebrateUntil = performance.now() + 2400;
      mascotJumpVy = -18;
      roundsDone += 1;
      profile.stars += 2;
      profile.totalSolved += 1;
      onSave();
      starsEl.textContent = `⭐ ${profile.stars}`;
      spawnCrumbs(m.cx, m.cy - 20, 42);
      playSfx('correct', state.settings.soundEnabled, { themeId: theme.id });
      playAnimalSound(isUni ? 'unicorn' : 'dino', state.settings.soundEnabled);
      setTimeout(() => {
        if (!destroyed) {
          speak(`Yay ${profile.name}! You did it!`, {
            enabled: state.settings.speechEnabled,
            character: isUni ? 'unicorn' : 'dino',
          });
        }
      }, 350);
      if (onCelebrate) onCelebrate();
      setTimeout(() => {
        if (!destroyed) startRound();
      }, 2450);
    }
  }

  // Pointer / Touch drag-and-toss physics
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (celebrating) return;
    const { x, y } = getPos(e);
    // Check if tapping mascot directly for fun reaction!
    const m = getMascotBox();
    if (Math.hypot(x - m.cx, y - m.cy) < m.radius * 0.85) {
      mascotSquash = 0.22;
      mascotJumpVy = -11;
      playAnimalSound(isUni ? 'unicorn' : 'dino', state.settings.soundEnabled);
      spawnCrumbs(m.cx, m.cy - 30, 12);
      return;
    }
    // Grab topmost treat under finger
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (Math.hypot(x - it.x, y - it.y) <= it.r + 18) {
        dragItem = it;
        dragOffX = it.x - x;
        dragOffY = it.y - y;
        lastPtrX = x;
        lastPtrY = y;
        ptrVx = 0;
        ptrVy = 0;
        it.scaleX = 1.22;
        it.scaleY = 1.22;
        playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
        canvas.setPointerCapture(e.pointerId);
        break;
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragItem) return;
    const { x, y } = getPos(e);
    ptrVx = (x - lastPtrX) * 0.65;
    ptrVy = (y - lastPtrY) * 0.65;
    lastPtrX = x;
    lastPtrY = y;
    dragItem.x = x + dragOffX;
    dragItem.y = y + dragOffY;
    dragItem.vx = 0;
    dragItem.vy = 0;

    // Instant chomp if dragged right into mouth!
    const m = getMascotBox();
    if (Math.hypot(dragItem.x - m.mouthX, dragItem.y - m.mouthY) < m.radius * 0.88) {
      const fed = dragItem;
      dragItem = null;
      eatItem(fed);
    }
  });

  const releaseDrag = () => {
    if (!dragItem) return;
    const m = getMascotBox();
    // Generous magnetic snap if released near mascot
    if (Math.hypot(dragItem.x - m.mouthX, dragItem.y - m.mouthY) < m.radius * 1.15) {
      const fed = dragItem;
      dragItem = null;
      eatItem(fed);
      return;
    }
    dragItem.vx = Math.max(-18, Math.min(18, ptrVx));
    dragItem.vy = Math.max(-18, Math.min(18, ptrVy));
    dragItem = null;
  };
  canvas.addEventListener('pointerup', releaseDrag);
  canvas.addEventListener('pointercancel', releaseDrag);

  function loop(now) {
    if (destroyed) return;
    ctx.clearRect(0, 0, W, H);

    const floorY = H - 34;
    const m = getMascotBox();

    // Soft sunlit meadow glow under mascot
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(m.cx, m.cy + m.size * 0.44, m.size * 0.36, m.size * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Check if any treat is near the mascot (triggers open-mouth anticipation!)
    let nearMouth = false;
    if (dragItem && Math.hypot(dragItem.x - m.mouthX, dragItem.y - m.mouthY) < m.radius * 1.85) {
      nearMouth = true;
    }

    // Glowing magnetic halo around mouth when dragging a treat close
    if (nearMouth && !celebrating) {
      const pulse = 1 + Math.sin(now / 120) * 0.09;
      ctx.save();
      ctx.strokeStyle = isUni ? 'rgba(244,114,182,0.85)' : 'rgba(52,211,153,0.85)';
      ctx.fillStyle = isUni ? 'rgba(252,231,243,0.32)' : 'rgba(209,250,229,0.32)';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(m.mouthX, m.mouthY, m.radius * 0.72 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Mascot spring physics (breathing + chomp squash + happy jump)
    mascotSquash *= 0.84;
    mascotJumpY += mascotJumpVy;
    mascotJumpVy += 1.1;
    if (mascotJumpY > 0) {
      mascotJumpY = 0;
      mascotJumpVy = 0;
    }
    const breathe = Math.sin(now / 380) * 0.03;
    const sx = 1 + mascotSquash - breathe;
    const sy = 1 - mascotSquash + breathe;
    const activeSprite = celebrating
      ? sprites.happy
      : nearMouth
      ? sprites.eat
      : sprites.idle;

    if (activeSprite.complete && activeSprite.naturalWidth > 0) {
      ctx.save();
      ctx.translate(m.cx, m.cy + mascotJumpY);
      ctx.scale(sx, sy);
      ctx.drawImage(activeSprite, -m.size / 2, -m.size / 2, m.size, m.size);
      ctx.restore();
    }

    // Update & draw bouncy treats with gravity + floor bounce + gentle item-to-item collision
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it !== dragItem) {
        it.vy += 0.55; // gravity
        it.x += it.vx;
        it.y += it.vy;
        it.rot += it.vrot;
        it.vx *= 0.99;

        // Floor bounce with squash!
        if (it.y + it.r > floorY) {
          it.y = floorY - it.r;
          if (Math.abs(it.vy) > 2.2) {
            it.vy = -it.vy * 0.58;
            it.scaleX = 1.24;
            it.scaleY = 0.78;
          } else {
            it.vy = 0;
            it.vx *= 0.86;
            it.vrot *= 0.8;
          }
        }
        // Walls
        if (it.x - it.r < 12) { it.x = 12 + it.r; it.vx = Math.abs(it.vx) * 0.7; }
        if (it.x + it.r > W - 12) { it.x = W - 12 - it.r; it.vx = -Math.abs(it.vx) * 0.7; }

        // If tossed into mascot's mouth!
        if (!celebrating && Math.hypot(it.x - m.mouthX, it.y - m.mouthY) < m.radius * 0.85) {
          eatItem(it);
          continue;
        }
      }

      // Soft item-item separation
      for (let j = i + 1; j < items.length; j++) {
        const o = items[j];
        const dx = o.x - it.x;
        const dy = o.y - it.y;
        const dist = Math.hypot(dx, dy) || 1;
        const minD = it.r + o.r + 4;
        if (dist < minD) {
          const push = (minD - dist) * 0.35;
          const nx = dx / dist;
          const ny = dy / dist;
          if (it !== dragItem) { it.x -= nx * push; it.y -= ny * push; }
          if (o !== dragItem) { o.x += nx * push; o.y += ny * push; }
        }
      }

      it.scaleX += (1 - it.scaleX) * 0.18;
      it.scaleY += (1 - it.scaleY) * 0.18;

      // Draw glossy bubble-backed treat so it pops vividly against the painted world
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      ctx.scale(it.scaleX, it.scaleY);

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.shadowColor = 'rgba(0,0,0,0.18)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 5;
      ctx.beginPath();
      ctx.arc(0, 0, it.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = isUni ? '#f472b6' : '#34d399';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.font = `${Math.round(it.r * 1.25)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.emoji, 0, 3);
      ctx.restore();
    }

    // Crumbs & celebration sparkles
    for (let i = crumbs.length - 1; i >= 0; i--) {
      const c = crumbs[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.25;
      c.alpha -= 0.025;
      if (c.alpha <= 0.01) { crumbs.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating count numbers
    for (let i = floatingNums.length - 1; i >= 0; i--) {
      const f = floatingNums[i];
      f.y += f.vy;
      f.alpha -= 0.022;
      if (f.alpha <= 0.01) { floatingNums.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = f.alpha;
      ctx.font = '900 54px "Nunito","Fredoka",sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = theme.accentDark;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    rafId = requestAnimationFrame(loop);
  }

  root.querySelector('#feast-back').addEventListener('click', () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    onBack();
  });

  root.querySelector('#feast-hear').addEventListener('click', () => {
    speak(`What is ${targetA} plus ${targetB}?`, {
      enabled: state.settings.speechEnabled,
      character: isUni ? 'unicorn' : 'dino',
    });
  });

  startRound();
  rafId = requestAnimationFrame(loop);
}
