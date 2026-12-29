import { THEMES } from './config.js';
import { playSfx, speak } from './audio.js';

const NUM_PATHS = {
  0: 'M200 75 C135 75, 110 135, 110 190 C110 245, 135 305, 200 305 C265 305, 290 245, 290 190 C290 135, 265 75, 200 75 Z',
  1: 'M158 118 L208 75 L208 305 M155 305 L260 305',
  2: 'M128 135 C128 75, 268 75, 268 138 C268 188, 128 242, 122 305 L278 305',
  3: 'M130 112 C145 70, 262 70, 262 128 C262 168, 222 186, 178 188 C230 190, 272 214, 272 256 C272 308, 145 318, 126 266',
  4: 'M236 305 L236 75 L118 228 L286 228',
  5: 'M262 78 L142 78 L132 182 C162 158, 270 162, 270 234 C270 302, 158 318, 126 268',
  6: 'M252 92 C192 68, 118 128, 118 220 C118 286, 162 308, 206 308 C258 308, 282 268, 282 232 C282 188, 242 166, 198 166 C158 166, 130 192, 120 220',
  7: 'M120 82 L280 82 L168 305',
  8: 'M200 182 C148 182, 130 152, 130 126 C130 92, 160 72, 200 72 C240 72, 270 92, 270 126 C270 152, 252 182, 200 182 Z M200 182 C142 182, 118 214, 118 248 C118 288, 154 310, 200 310 C246 310, 282 288, 282 248 C282 214, 258 182, 200 182 Z',
  9: 'M278 160 C268 188, 240 210, 198 210 C152 210, 122 184, 122 142 C122 98, 156 72, 202 72 C254 72, 284 112, 284 186 C284 268, 232 316, 148 294',
};

export function renderNumberTrace(root, state, profile, { onBack, onSave }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const isUni = theme.id === 'unicorn';
  profile.tracedNumbers = Array.isArray(profile.tracedNumbers) ? profile.tracedNumbers : [];
  let current = 1;
  let inkLength = 0;
  let celebrated = false;
  let hue = 0;

  const render = () => {
    inkLength = 0;
    celebrated = false;

    root.innerHTML = `
      <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
      <div class="scene-scrim"></div>
      <header class="topbar">
        <div class="topbar-group">
          <button class="pill-btn" id="tr-back">← Home</button>
          <div class="star-badge">⭐ <span id="tr-stars">${profile.stars}</span></div>
        </div>
        <div class="topbar-group">
          <button class="pill-btn" id="tr-clear">🧹 Clear</button>
        </div>
      </header>
      <main class="screen screen-enter" style="align-items:center;">
        <div class="game-card" style="width:100%;max-width:680px;">
          <h2 style="margin:0;color:${theme.accentDark};">✍️ Trace Number ${current}!</h2>
          <div class="trace-picker">
            ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
              .map(
                (n) => `
              <button type="button" class="num-pill ${n === current ? 'active' : ''} ${profile.tracedNumbers.includes(n) ? 'done' : ''}" data-n="${n}">
                ${n}${profile.tracedNumbers.includes(n) ? '⭐' : ''}
              </button>`
              )
              .join('')}
          </div>
          <div class="trace-stage">
            <svg viewBox="0 0 400 380" class="trace-guide" aria-hidden="true">
              <path id="trace-path" d="${NUM_PATHS[current]}" fill="none" stroke="#cbd5e1" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="14 22"/>
              <path d="${NUM_PATHS[current]}" fill="none" stroke="${theme.accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.35"/>
              <circle id="trace-start-dot" cx="200" cy="75" r="14" fill="#22c55e" stroke="white" stroke-width="4"/>
            </svg>
            <canvas id="trace-canvas" width="400" height="380" class="trace-canvas"></canvas>
          </div>
          <div class="count-readout" id="tr-status">Trace the glowing number ${current} with your finger!</div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
            <button class="world-cta" id="tr-done" style="min-height:54px;padding:0 24px;font-size:1.05rem;">✨ I Traced ${current}!</button>
            <button class="pill-btn" id="tr-next">Next # →</button>
          </div>
        </div>
      </main>
    `;

    const canvas = root.querySelector('#trace-canvas');
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const status = root.querySelector('#tr-status');
    const starsEl = root.querySelector('#tr-stars');

    // Sample 24 checkpoints along the real SVG numeral path!
    const svgPath = root.querySelector('#trace-path');
    const checkpoints = [];
    if (svgPath && typeof svgPath.getTotalLength === 'function') {
      const totalLen = svgPath.getTotalLength();
      const count = 24;
      for (let i = 0; i < count; i++) {
        const pt = svgPath.getPointAtLength((i / (count - 1)) * totalLen);
        checkpoints.push({ x: pt.x, y: pt.y, hit: false });
      }
      const startDot = root.querySelector('#trace-start-dot');
      if (startDot && checkpoints.length) {
        startDot.setAttribute('cx', checkpoints[0].x.toFixed(1));
        startDot.setAttribute('cy', checkpoints[0].y.toFixed(1));
      }
    }

    root.querySelector('#tr-back').addEventListener('click', () => {
      playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
      onBack();
    });

    root.querySelector('#tr-clear').addEventListener('click', () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      inkLength = 0;
      checkpoints.forEach((cp) => (cp.hit = false));
      celebrated = false;
      status.textContent = `Trace the glowing number ${current} starting at the green dot!`;
      playSfx('hop', state.settings.soundEnabled, { themeId: theme.id });
    });

    root.querySelectorAll('.num-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        current = Number(btn.getAttribute('data-n'));
        playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
        speak(`Let's trace the number ${current}!`, {
          enabled: state.settings.speechEnabled,
          character: isUni ? 'unicorn' : 'dino',
        });
        render();
      });
    });

    const celebrateTrace = () => {
      if (celebrated) return;
      celebrated = true;
      const isNew = !profile.tracedNumbers.includes(current);
      if (isNew) {
        profile.tracedNumbers.push(current);
        profile.stars += 2;
      } else {
        profile.stars += 1;
      }
      starsEl.textContent = String(profile.stars);
      onSave();
      playSfx('correct', state.settings.soundEnabled, { themeId: theme.id });
      status.textContent = `🌟 Beautiful ${current}, ${profile.name}! +${isNew ? 2 : 1} Stars!`;
      speak(`Yay ${profile.name}! You traced the number ${current}!`, {
        enabled: state.settings.speechEnabled,
        character: isUni ? 'unicorn' : 'dino',
      });
      const activePill = root.querySelector(`.num-pill[data-n="${current}"]`);
      if (activePill && !activePill.classList.contains('done')) {
        activePill.classList.add('done');
        activePill.textContent = `${current}⭐`;
      }
    };

    root.querySelector('#tr-done').addEventListener('click', celebrateTrace);

    root.querySelector('#tr-next').addEventListener('click', () => {
      current = (current + 1) % 10;
      playSfx('hop', state.settings.soundEnabled, { themeId: theme.id });
      speak(`Number ${current}!`, {
        enabled: state.settings.speechEnabled,
        character: isUni ? 'unicorn' : 'dino',
      });
      render();
    });

    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * canvas.width,
        y: ((e.clientY - r.top) / r.height) * canvas.height,
      };
    };

    let drawing = false;
    let last = null;

    // Sequential checkpoint cursor prevents random off-path scribbling from passing!
    let nextCp = 0;

    canvas.addEventListener('pointerdown', (e) => {
      drawing = true;
      last = getPos(e);
      ctx.beginPath();
      ctx.arc(last.x, last.y, 13, 0, Math.PI * 2);
      ctx.fillStyle = isUni ? `hsl(${(hue % 90) + 280}, 92%, 64%)` : `hsl(${(hue % 100) + 95}, 82%, 48%)`;
      ctx.fill();
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = getPos(e);
      hue = (hue + 9) % 360;
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.lineWidth = 28;
      ctx.strokeStyle = isUni ? `hsl(${(hue % 90) + 280}, 92%, 64%)` : `hsl(${(hue % 100) + 95}, 82%, 48%)`;
      ctx.stroke();
      last = p;

      // Advance sequential checkpoint window (nextCp .. nextCp + 3) so child follows the numeral path!
      for (let i = nextCp; i < Math.min(checkpoints.length, nextCp + 4); i++) {
        if (!checkpoints[i].hit && Math.hypot(p.x - checkpoints[i].x, p.y - checkpoints[i].y) < 42) {
          checkpoints[i].hit = true;
          if (i >= nextCp) nextCp = i + 1;
        }
      }
      const startDot = root.querySelector('#trace-start-dot');
      if (startDot && nextCp < checkpoints.length) {
        startDot.setAttribute('cx', checkpoints[nextCp].x.toFixed(1));
        startDot.setAttribute('cy', checkpoints[nextCp].y.toFixed(1));
      }
      const hitCount = checkpoints.filter((c) => c.hit).length;
      const pct = checkpoints.length ? Math.round((hitCount / checkpoints.length) * 100) : 0;
      if (!celebrated && pct > 0) {
        status.textContent = `Follow the green dot! ${Math.min(100, Math.round((pct / 70) * 100))}% done`;
      }
      if (!celebrated && checkpoints.length && hitCount / checkpoints.length >= 0.7) {
        celebrateTrace();
      }
    });

    const stop = () => {
      drawing = false;
      last = null;
    };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
  };

  render();
}
