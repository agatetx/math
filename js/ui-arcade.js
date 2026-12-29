import { THEMES } from './config.js';
import { playSfx, speak } from './audio.js';

export function renderStarCatcher(root, state, profile, { onBack, onSave }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const isUni = theme.id === 'unicorn';
  const target = 5 + Math.floor(Math.random() * 6); // 5..10
  let caught = 0;
  const goal = 4;
  let timer = null;
  let stopped = false;

  root.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <div class="scene-scrim"></div>
    <header class="topbar">
      <div class="topbar-group">
        <button class="pill-btn" id="arc-back">← Home</button>
        <div class="star-badge">⭐ <span id="arc-stars">${profile.stars}</span></div>
      </div>
      <div class="topbar-group">
        <span class="pill-btn" style="cursor:default;background:#fef08a;color:#713f12;">
          Pop sums = <strong>${target}</strong> (${caught}/${goal})
        </span>
      </div>
    </header>
    <main class="screen screen-enter" style="align-items:center;">
      <div class="game-card" style="width:100%;max-width:780px;padding:16px 20px;">
        <div class="catcher-hud">
          <div style="font-size:1.35rem;font-weight:800;color:${theme.accentDark};">
            ${isUni ? '⭐ Pop falling stars that make' : '🥚 Pop falling eggs that make'} <span class="target-pill">${target}</span>!
          </div>
          <div class="count-readout" id="arc-prog">Caught: ${caught} / ${goal}</div>
        </div>
        <div class="catcher-sky" id="catcher-sky"></div>
      </div>
    </main>
  `;

  const sky = root.querySelector('#catcher-sky');
  const prog = root.querySelector('#arc-prog');
  const starsEl = root.querySelector('#arc-stars');

  const cleanup = () => {
    stopped = true;
    clearInterval(timer);
  };

  root.querySelector('#arc-back').addEventListener('click', () => {
    cleanup();
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    onBack();
  });

  speak(`Pop the falling ${isUni ? 'stars' : 'eggs'} that add up to ${target}!`, {
    enabled: state.settings.speechEnabled,
    character: isUni ? 'unicorn' : 'dino',
  });

  const spawn = () => {
    if (stopped || !document.body.contains(sky)) {
      cleanup();
      return;
    }
    const isMatch = Math.random() < 0.55;
    let a, b;
    if (isMatch) {
      a = 1 + Math.floor(Math.random() * (target - 1));
      b = target - a;
    } else {
      a = 1 + Math.floor(Math.random() * 6);
      b = 1 + Math.floor(Math.random() * 6);
      if (a + b === target) b += 1;
    }

    const orb = document.createElement('button');
    orb.type = 'button';
    orb.className = 'catcher-orb';
    orb.style.left = `${8 + Math.random() * 76}%`;
    orb.style.animationDuration = `${6.2 + Math.random() * 2.2}s`;
    orb.innerHTML = `<span class="orb-em">${isUni ? '⭐' : '🥚'}</span><span class="orb-eq">${a}+${b}</span>`;

    orb.addEventListener('click', () => {
      if (orb.classList.contains('popped')) return;
      orb.classList.add('popped');
      if (a + b === target) {
        caught += 1;
        profile.stars += 1;
        starsEl.textContent = String(profile.stars);
        prog.textContent = `Caught: ${caught} / ${goal}`;
        onSave();
        playSfx('pop', state.settings.soundEnabled, { themeId: theme.id });
        playSfx('count', state.settings.soundEnabled, { step: caught + 1, themeId: theme.id });
        if (caught >= goal) {
          cleanup();
          profile.stars += 3;
          onSave();
          playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
          speak(`Woohoo ${profile.name}! You popped all ${goal}! Plus 3 bonus stars!`, {
            enabled: state.settings.speechEnabled,
            character: isUni ? 'unicorn' : 'dino',
          });
          sky.innerHTML = `
            <div style="text-align:center;padding:60px 16px;">
              <div style="font-size:4.2rem;">🎉</div>
              <h2 style="margin:8px 0;color:${theme.accentDark};">Super Catcher, ${profile.name}!</h2>
              <p style="font-weight:700;font-size:1.15rem;">+${goal + 3} Stars Earned!</p>
              <button class="world-cta" id="arc-again">▶️ Play Again</button>
            </div>
          `;
          sky.querySelector('#arc-again').addEventListener('click', () => {
            renderStarCatcher(root, state, profile, { onBack, onSave });
          });
        }
      } else {
        playSfx('tryagain', state.settings.soundEnabled, { themeId: theme.id });
      }
      setTimeout(() => orb.remove(), 220);
    });

    orb.addEventListener('animationend', () => orb.remove());
    sky.appendChild(orb);
  };

  spawn();
  spawn();
  timer = setInterval(spawn, 1550);
}
