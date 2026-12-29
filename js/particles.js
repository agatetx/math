// 60fps Full-Screen HTML5 Canvas Physics Particle System
// Explosions of golden stars, hearts, glowing sparks, and ribbons with gravity!

let canvas = null;
let ctx = null;
let particles = [];
let rafId = null;

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement('canvas');
  canvas.id = 'fx-canvas';
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:180;';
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

function drawStar(c, x, y, r, rot) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  for (let i = 0; i < 5; i++) {
    const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const a2 = a1 + Math.PI / 5;
    c.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
    c.lineTo(Math.cos(a2) * (r * 0.45), Math.sin(a2) * (r * 0.45));
  }
  c.closePath();
  c.fill();
  c.restore();
}

function tick() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= 0.985;
    p.rot += p.vrot;
    p.alpha -= p.decay;
    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    if (p.shape === 'star') {
      drawStar(ctx, p.x, p.y, p.size, p.rot);
    } else if (p.shape === 'ribbon') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-p.size, -p.size * 0.4, p.size * 2, p.size * 0.8);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (particles.length > 0) {
    rafId = requestAnimationFrame(tick);
  } else {
    rafId = null;
  }
}

export function burstParticles(x, y, { count = 28, themeId = 'unicorn' } = {}) {
  ensureCanvas();
  const palette =
    themeId === 'dino'
      ? ['#22c55e', '#facc15', '#34d399', '#f59e0b', '#38bdf8', '#fb7185']
      : ['#ec4899', '#a855f7', '#facc15', '#f472b6', '#60a5fa', '#fb7185'];
  const shapes = ['star', 'star', 'ribbon', 'dot'];

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 8.5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3.5,
      gravity: 0.24,
      size: 6 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.24,
      alpha: 1,
      decay: 0.016 + Math.random() * 0.014,
      color: palette[i % palette.length],
      shape: shapes[i % shapes.length],
    });
  }

  if (!rafId) rafId = requestAnimationFrame(tick);
}
