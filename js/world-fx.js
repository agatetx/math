// Global 60fps Magical Touch Ripples & Stardust Trail Canvas
// Makes every single touch and finger drag on a tablet feel alive like Sago Mini / Khan Academy Kids!

let canvas = null;
let ctx = null;
let particles = [];
let rings = [];
let rafId = null;
let themeMode = 'unicorn';
let isDown = false;
let lastTrailAt = 0;

const UNI_COLORS = ['#f472b6', '#c084fc', '#fbbf24', '#38bdf8', '#fb7185', '#ffffff'];
const DINO_COLORS = ['#34d399', '#fbbf24', '#a3e635', '#38bdf8', '#fb923c', '#ffffff'];

export function setTouchFxTheme(themeId) {
  themeMode = themeId === 'dino' ? 'dino' : 'unicorn';
}

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement('canvas');
  canvas.id = 'touch-fx-canvas';
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:95;';
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);
}

function spawnTouchBurst(x, y, count = 8, withRing = true) {
  const palette = themeMode === 'dino' ? DINO_COLORS : UNI_COLORS;
  if (withRing) {
    rings.push({
      x,
      y,
      r: 8,
      maxR: 46,
      alpha: 0.75,
      color: palette[Math.floor(Math.random() * (palette.length - 1))],
    });
  }
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const speed = 1.2 + Math.random() * 2.8;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.6,
      size: 3 + Math.random() * 5,
      alpha: 1,
      decay: 0.025 + Math.random() * 0.02,
      color: palette[Math.floor(Math.random() * palette.length)],
      star: Math.random() < 0.65,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.16,
    });
  }
  startLoop();
}

function drawStar(c, x, y, r, rot) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    c.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.35), Math.sin(a + Math.PI / 4) * (r * 0.35));
  }
  c.closePath();
  c.fill();
  c.restore();
}

function tick() {
  if (!ctx) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (let i = rings.length - 1; i >= 0; i--) {
    const rg = rings[i];
    rg.r += (rg.maxR - rg.r) * 0.16 + 0.8;
    rg.alpha -= 0.045;
    if (rg.alpha <= 0.01) {
      rings.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = rg.alpha;
    ctx.strokeStyle = rg.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05;
    p.vx *= 0.97;
    p.rot += p.vrot;
    p.alpha -= p.decay;
    if (p.alpha <= 0.01) {
      particles.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    if (p.star) {
      drawStar(ctx, p.x, p.y, p.size, p.rot);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (particles.length > 0 || rings.length > 0) {
    rafId = requestAnimationFrame(tick);
  } else {
    rafId = null;
  }
}

function startLoop() {
  if (!rafId) rafId = requestAnimationFrame(tick);
}

export function initTouchFx() {
  if (typeof window === 'undefined') return;
  ensureCanvas();

  window.addEventListener(
    'pointerdown',
    (e) => {
      isDown = true;
      spawnTouchBurst(e.clientX, e.clientY, 10, true);
    },
    { passive: true }
  );

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!isDown) return;
      const now = performance.now();
      if (now - lastTrailAt < 38) return;
      lastTrailAt = now;
      spawnTouchBurst(e.clientX, e.clientY, 3, false);
    },
    { passive: true }
  );

  window.addEventListener('pointerup', () => { isDown = false; }, { passive: true });
  window.addEventListener('pointercancel', () => { isDown = false; }, { passive: true });
}
