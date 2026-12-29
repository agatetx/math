// Cycle 2: Magic Bubble Meadow — Full-Screen 60fps Soap Bubble Physics Toy!
// Glossy, iridescent numbered bubbles float, wobble, and collide with real 2D elastic physics!

import { THEMES } from './config.js';
import { playSfx, speak, playAnimalSound } from './audio.js';

export function renderBubbleMeadow(root, state, profile, { onBack, onSave, onCelebrate }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const isUni = theme.id === 'unicorn';
  const level = (profile.skills.addition && profile.skills.addition.level) || 1;

  let qA = 2;
  let qB = 3;
  let qOp = '+';
  let answer = 5;
  let bubbles = [];
  let pops = [];
  let locked = false;
  let rafId = null;
  let destroyed = false;

  root.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <canvas id="bubble-canvas" class="full-toy-canvas"></canvas>
    <header class="topbar toy-topbar">
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="bub-back" aria-label="Home">🏠</button>
        <div class="star-badge toy-star" id="bub-stars">⭐ ${profile.stars}</div>
      </div>
      <div class="feast-goal-pill" id="bub-goal" aria-live="polite"></div>
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="bub-hear" aria-label="Hear again">🔊</button>
      </div>
    </header>
  `;

  const canvas = root.querySelector('#bubble-canvas');
  const ctx = canvas.getContext('2d');
  const goalEl = root.querySelector('#bub-goal');
  const starsEl = root.querySelector('#bub-stars');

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

  const BUB_HUES = isUni
    ? ['rgba(244,114,182,0.52)', 'rgba(192,132,252,0.52)', 'rgba(56,189,248,0.52)', 'rgba(251,191,36,0.52)']
    : ['rgba(52,211,153,0.52)', 'rgba(56,189,248,0.52)', 'rgba(251,191,36,0.52)', 'rgba(163,230,53,0.52)'];

  function newRound() {
    locked = false;
    const isSub = Math.random() < 0.35;
    const cap = level <= 1 ? 10 : level === 2 ? 15 : 20;
    if (isSub) {
      qOp = '−';
      qA = 3 + Math.floor(Math.random() * Math.max(4, cap - 2));
      qB = 1 + Math.floor(Math.random() * (qA - 1));
      answer = qA - qB;
    } else {
      qOp = '+';
      qA = 1 + Math.floor(Math.random() * Math.max(3, Math.floor(cap / 2)));
      qB = 1 + Math.floor(Math.random() * Math.max(3, cap - qA));
      answer = qA + qB;
    }

    const choices = new Set([answer]);
    while (choices.size < 5) {
      const delta = Math.floor(Math.random() * 7) - 3;
      const cand = Math.max(0, Math.min(30, answer + (delta === 0 ? 2 : delta)));
      choices.add(cand);
    }

    const r = Math.min(W, H) < 600 ? 48 : 58;
    const list = Array.from(choices).sort(() => Math.random() - 0.5);
    bubbles = list.map((val, idx) => ({
      val,
      x: W * (0.16 + idx * 0.17) + (Math.random() - 0.5) * 30,
      y: H * (0.35 + Math.random() * 0.42),
      vx: (Math.random() - 0.5) * 2.4,
      vy: (Math.random() - 0.5) * 2.2,
      r,
      hue: BUB_HUES[idx % BUB_HUES.length],
      phase: Math.random() * Math.PI * 2,
      wobble: 0,
    }));

    const dotsA = qA <= 10 ? '●'.repeat(qA) : '';
    const dotsB = qB <= 10 ? '●'.repeat(qB) : '';
    goalEl.innerHTML = `
      <span class="feast-eq">${qA} ${qOp} ${qB} = ?</span>
      ${dotsA && dotsB ? `<span class="feast-dots" aria-hidden="true">${dotsA} ${qOp} ${dotsB}</span>` : ''}
    `;

    speak(
      qOp === '+'
        ? `What is ${qA} plus ${qB}?`
        : `If you have ${qA} and take away ${qB}, how many are left?`,
      { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' }
    );
  }

  function spawnPop(x, y, hue, big = false) {
    const count = big ? 36 : 16;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const sp = (big ? 3 : 2) + Math.random() * (big ? 8 : 4);
      pops.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: (big ? 6 : 4) + Math.random() * 7,
        hue: i % 3 === 0 ? '#ffffff' : hue,
        alpha: 1,
      });
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (locked) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (Math.hypot(x - b.x, y - b.y) <= b.r + 14) {
        if (b.val === answer) {
          locked = true;
          bubbles.splice(i, 1);
          spawnPop(b.x, b.y, b.hue, true);
          playSfx('pop', state.settings.soundEnabled, { themeId: theme.id });
          playSfx('correct', state.settings.soundEnabled, { themeId: theme.id });
          profile.stars += 1;
          profile.totalSolved += 1;
          onSave();
          starsEl.textContent = `⭐ ${profile.stars}`;
          speak(String(answer), { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' });
          setTimeout(() => {
            if (!destroyed) {
              playAnimalSound(isUni ? 'unicorn' : 'dino', state.settings.soundEnabled);
              speak(`Yay ${profile.name}! You did it!`, {
                enabled: state.settings.speechEnabled,
                character: isUni ? 'unicorn' : 'dino',
              });
            }
          }, 550);
          if (onCelebrate) onCelebrate();
          setTimeout(() => { if (!destroyed) newRound(); }, 2100);
        } else {
          // Bouncy funny boing — never harsh!
          b.wobble = 1;
          b.vx = (b.x - x) * 0.25 + (Math.random() - 0.5) * 4;
          b.vy = -5.5;
          playSfx('tryagain', state.settings.soundEnabled, { themeId: theme.id });
          speak(String(b.val), { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' });
        }
        break;
      }
    }
  });

  function loop(now) {
    if (destroyed) return;
    ctx.clearRect(0, 0, W, H);

    const topBound = 104;
    const bottomBound = H - 24;

    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      b.x += b.vx;
      b.y += b.vy + Math.sin(now / 650 + b.phase) * 0.45;
      b.wobble *= 0.9;

      // Gentle speed clamp
      b.vx *= 0.996;
      b.vy *= 0.996;
      if (Math.hypot(b.vx, b.vy) < 0.7) {
        b.vx += (Math.random() - 0.5) * 0.4;
        b.vy += (Math.random() - 0.5) * 0.4;
      }

      // Elastic wall bounces
      if (b.x - b.r < 12) { b.x = 12 + b.r; b.vx = Math.abs(b.vx); b.wobble = 0.35; }
      if (b.x + b.r > W - 12) { b.x = W - 12 - b.r; b.vx = -Math.abs(b.vx); b.wobble = 0.35; }
      if (b.y - b.r < topBound) { b.y = topBound + b.r; b.vy = Math.abs(b.vy); b.wobble = 0.35; }
      if (b.y + b.r > bottomBound) { b.y = bottomBound - b.r; b.vy = -Math.abs(b.vy); b.wobble = 0.35; }

      // Elastic bubble-to-bubble collisions
      for (let j = i + 1; j < bubbles.length; j++) {
        const o = bubbles[j];
        const dx = o.x - b.x;
        const dy = o.y - b.y;
        const dist = Math.hypot(dx, dy) || 1;
        const minD = b.r + o.r + 6;
        if (dist < minD) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minD - dist) * 0.5;
          b.x -= nx * overlap;
          b.y -= ny * overlap;
          o.x += nx * overlap;
          o.y += ny * overlap;
          const tmpVx = b.vx; const tmpVy = b.vy;
          b.vx = o.vx; b.vy = o.vy;
          o.vx = tmpVx; o.vy = tmpVy;
          b.wobble = 0.3;
          o.wobble = 0.3;
        }
      }

      // Draw iridescent soap bubble!
      const sx = 1 + Math.sin(now / 200 + b.phase) * 0.03 + b.wobble * 0.14;
      const sy = 1 - Math.sin(now / 200 + b.phase) * 0.03 - b.wobble * 0.12;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(sx, sy);

      const grad = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.35, b.r * 0.1, 0, 0, b.r);
      grad.addColorStop(0, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.45, b.hue);
      grad.addColorStop(0.88, 'rgba(255,255,255,0.68)');
      grad.addColorStop(1, 'rgba(255,255,255,0.95)');

      ctx.fillStyle = grad;
      ctx.shadowColor = 'rgba(0,0,0,0.16)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fill();

      // Glossy specular crescent
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(-b.r * 0.32, -b.r * 0.34, b.r * 0.24, b.r * 0.13, -0.6, 0, Math.PI * 2);
      ctx.fill();

      // Big crisp number
      ctx.font = `900 ${Math.round(b.r * 0.92)}px "Nunito","Fredoka",sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.strokeText(String(b.val), 0, 3);
      ctx.fillStyle = '#3b0764';
      ctx.fillText(String(b.val), 0, 3);
      ctx.restore();
    }

    // Pop droplets
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.alpha -= 0.028;
      if (p.alpha <= 0.01) { pops.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.hue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    rafId = requestAnimationFrame(loop);
  }

  root.querySelector('#bub-back').addEventListener('click', () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    onBack();
  });

  root.querySelector('#bub-hear').addEventListener('click', () => {
    speak(
      qOp === '+'
        ? `What is ${qA} plus ${qB}?`
        : `If you have ${qA} and take away ${qB}, how many are left?`,
      { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' }
    );
  });

  newRound();
  rafId = requestAnimationFrame(loop);
}
