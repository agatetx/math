import { THEMES } from './config.js';
import { playSfx } from './audio.js';

export function renderDrawPad(root, state, profile, { onBack }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const isUni = theme.id === 'unicorn';
  const colors = isUni
    ? ['#ec4899', '#a855f7', '#3b82f6', '#f59e0b', '#10b981', '#1f2937']
    : ['#10b981', '#059669', '#f59e0b', '#3b82f6', '#ef4444', '#1f2937'];
  const stamps = isUni ? ['🦄', '💖', '🌈', '⭐', '🌸', '👑'] : ['🦖', '🦕', '🥚', '🌋', '🌿', '⭐'];

  let tool = 'rainbow';
  let color = colors[0];
  let stamp = stamps[0];
  let hue = 0;

  root.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <div class="scene-scrim"></div>
    <header class="topbar">
      <div class="topbar-group">
        <button class="pill-btn" id="dr-back">← Home</button>
      </div>
      <div class="topbar-group">
        <button class="pill-btn" id="dr-undo">↩️ Undo</button>
        <button class="pill-btn" id="dr-save">💾 Save</button>
        <button class="pill-btn" id="dr-clear">🧹 Clear</button>
      </div>
    </header>
    <main class="screen screen-enter" style="align-items:center;">
      <div class="game-card" style="width:100%;max-width:820px;padding:16px;">
        <h2 style="margin:0;color:${theme.accentDark};">✏️ ${profile.name}'s Magic Canvas!</h2>
        <div class="draw-tools">
          <button class="tab-pill active" data-tool="rainbow">🌈 Rainbow</button>
          <button class="tab-pill" data-tool="eraser">🧽 Eraser</button>
          ${colors.map((c) => `<button class="color-dot" data-color="${c}" style="background:${c};" aria-label="Color"></button>`).join('')}
          ${stamps.map((s) => `<button class="tab-pill stamp-btn" data-stamp="${s}">${s}</button>`).join('')}
        </div>
        <canvas id="draw-canvas" width="760" height="380" class="draw-canvas"></canvas>
      </div>
    </main>
  `;

  const canvas = root.querySelector('#draw-canvas');
  const ctx = canvas.getContext('2d');
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const history = [];
  const snapshot = () => {
    try {
      if (history.length > 15) history.shift();
      history.push(canvas.toDataURL('image/png'));
    } catch {}
  };

  root.querySelector('#dr-back').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    onBack();
  });

  root.querySelector('#dr-undo').addEventListener('click', () => {
    if (!history.length) return;
    const prev = history.pop();
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = prev;
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
  });

  root.querySelector('#dr-save').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${profile.name.toLowerCase()}-magic-drawing.png`;
    a.click();
    playSfx('sticker', state.settings.soundEnabled, { themeId: theme.id });
  });

  root.querySelector('#dr-clear').addEventListener('click', () => {
    snapshot();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    playSfx('hop', state.settings.soundEnabled, { themeId: theme.id });
  });

  root.querySelector('[data-tool="rainbow"]').addEventListener('click', (e) => {
    tool = 'rainbow';
    root.querySelectorAll('.draw-tools .tab-pill').forEach((b) => b.classList.remove('active'));
    e.currentTarget.classList.add('active');
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
  });

  root.querySelector('[data-tool="eraser"]').addEventListener('click', (e) => {
    tool = 'eraser';
    root.querySelectorAll('.draw-tools .tab-pill').forEach((b) => b.classList.remove('active'));
    e.currentTarget.classList.add('active');
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
  });

  root.querySelectorAll('.color-dot').forEach((btn) => {
    btn.addEventListener('click', () => {
      tool = 'brush';
      color = btn.getAttribute('data-color');
      root.querySelectorAll('.draw-tools .tab-pill').forEach((b) => b.classList.remove('active'));
      playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    });
  });

  root.querySelectorAll('.stamp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      tool = 'stamp';
      stamp = btn.getAttribute('data-stamp');
      root.querySelectorAll('.draw-tools .tab-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      playSfx('sticker', state.settings.soundEnabled, { themeId: theme.id });
    });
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

  canvas.addEventListener('pointerdown', (e) => {
    const p = getPos(e);
    snapshot();
    if (tool === 'stamp') {
      ctx.font = '52px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stamp, p.x, p.y);
      playSfx('sticker', state.settings.soundEnabled, { themeId: theme.id });
      return;
    }
    drawing = true;
    last = p;
    // Draw a visible dot even on a single tap!
    ctx.beginPath();
    ctx.arc(p.x, p.y, tool === 'eraser' ? 14 : 6, 0, Math.PI * 2);
    ctx.fillStyle = tool === 'eraser' ? '#ffffff' : tool === 'rainbow' ? `hsl(${hue}, 90%, 60%)` : color;
    ctx.fill();
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || tool === 'stamp') return;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.lineWidth = tool === 'eraser' ? 28 : tool === 'rainbow' ? 14 : 10;
    if (tool === 'eraser') {
      ctx.strokeStyle = '#ffffff';
    } else if (tool === 'rainbow') {
      hue = (hue + 8) % 360;
      ctx.strokeStyle = `hsl(${hue}, 90%, 60%)`;
    } else {
      ctx.strokeStyle = color;
    }
    ctx.stroke();
    last = p;
  });

  const stop = () => {
    drawing = false;
    last = null;
  };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
}
