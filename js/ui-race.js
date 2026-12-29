import { THEMES } from './config.js';
import { playSfx, speak } from './audio.js';
import { createGroundUnicornSVG, createGroundDinoSVG, createFlyingDinoSVG } from './animated-creatures.js';
import { recordAttempt } from './math-engine.js';

export function renderRaceGame(root, state, profile, { onBack, onSave }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const isUni = theme.id === 'unicorn';
  const finish = 5;
  let playerPos = 0;
  let rivalPos = 0;
  let question = makeSum();

  function makeSum() {
    const addLvl = (profile.skills.addition && profile.skills.addition.level) || 1;
    const useSub = addLvl >= 2 && Math.random() < 0.35;
    let a, b, ans, op;
    if (useSub) {
      a = 3 + Math.floor(Math.random() * (addLvl >= 3 ? 12 : 8));
      b = 1 + Math.floor(Math.random() * Math.min(a - 1, 6));
      ans = a - b;
      op = '−';
    } else {
      a = 1 + Math.floor(Math.random() * (addLvl >= 3 ? 10 : 6));
      b = 1 + Math.floor(Math.random() * (addLvl >= 2 ? 8 : 5));
      ans = a + b;
      op = '+';
    }
    const set = new Set([ans]);
    while (set.size < 4) {
      const c = Math.max(1, ans + (Math.floor(Math.random() * 7) - 3));
      set.add(c);
    }
    return { a, b, op, ans, choices: Array.from(set).sort(() => Math.random() - 0.5) };
  }

  // Build static shell ONCE so CSS racer transitions glide smoothly!
  root.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <div class="scene-scrim"></div>
    <header class="topbar">
      <div class="topbar-group">
        <button class="pill-btn" id="race-back">← Home</button>
        <div class="star-badge">⭐ <span id="race-stars">${profile.stars}</span></div>
      </div>
    </header>
    <main class="screen screen-enter" style="align-items:center;">
      <div class="game-card" style="width:100%;max-width:760px;">
        <h2 style="margin:0;color:${theme.accentDark};">${isUni ? '🏁 Unicorn Rainbow Race!' : '🏁 Dino Valley Race!'}</h2>
        <div class="race-tracks">
          <div class="race-lane lane-player">
            <span class="racer racer-svg" id="racer-player" style="left:8%;"><img class="painted-walker" src="${isUni ? 'assets/img/unicorn_mascot.png' : 'assets/img/trex_mascot.png'}" alt="Player" /></span>
            <span class="finish-flag">🏆</span>
          </div>
          <div class="race-lane lane-rival">
            <span class="racer racer-svg" id="racer-rival" style="left:8%;"><img class="painted-flyer" src="${isUni ? 'assets/img/mascot_dragon.png' : 'assets/img/trice_mascot.png'}" alt="Rival" /></span>
            <span class="finish-flag">🏁</span>
          </div>
        </div>
        <div id="race-stage" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;"></div>
      </div>
    </main>
  `;

  root.querySelector('#race-back').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    onBack();
  });

  const stage = root.querySelector('#race-stage');
  const starsEl = root.querySelector('#race-stars');
  const pEl = root.querySelector('#racer-player');
  const rEl = root.querySelector('#racer-rival');

  const updatePositions = () => {
    pEl.style.left = `${Math.min(92, 6 + (playerPos / finish) * 86)}%`;
    rEl.style.left = `${Math.min(92, 6 + (rivalPos / finish) * 86)}%`;
    starsEl.textContent = String(profile.stars);
  };

  const renderStage = () => {
    updatePositions();
    const won = playerPos >= finish;
    const rivalWon = rivalPos >= finish && !won;

    if (won || rivalWon) {
      stage.innerHTML = won
        ? `<div style="text-align:center;padding:12px;">
            <div style="font-size:4rem;">🏆</div>
            <h2 style="margin:6px 0;color:${theme.accentDark};">YOU WON, ${profile.name}!</h2>
            <p style="font-weight:700;font-size:1.15rem;">+5 Bonus Stars!</p>
            <button class="world-cta" id="race-again">🏁 Race Again!</button>
          </div>`
        : `<div style="text-align:center;padding:12px;">
            <div style="font-size:3.5rem;">🎉</div>
            <h2 style="margin:6px 0;">So close! Ready for a rematch?</h2>
            <button class="world-cta" id="race-again">🏁 Race Again!</button>
          </div>`;
      stage.querySelector('#race-again').addEventListener('click', () => {
        playerPos = 0;
        rivalPos = 0;
        question = makeSum();
        playSfx('hop', state.settings.soundEnabled, { themeId: theme.id });
        renderStage();
      });
      return;
    }

    stage.innerHTML = `
      <div class="equation-display" style="margin:4px 0;">${question.a} ${question.op || '+'} ${question.b} = ?</div>
      <div class="bubble-arena" style="min-height:110px;">
        ${question.choices
          .map((c) => `<button type="button" class="magic-bubble" data-c="${c}">${c}</button>`)
          .join('')}
      </div>
    `;

    stage.querySelectorAll('.magic-bubble').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.getAttribute('data-c'));
        if (val === question.ans) {
          playerPos += 1;
          if (playerPos < finish && Math.random() < 0.65) rivalPos += 1;
          recordAttempt(profile, question.op === '−' ? 'subtraction' : 'addition', true, true);
          playSfx('hop', state.settings.soundEnabled, { themeId: theme.id });
          if (playerPos >= finish) {
            profile.stars += 5;
            playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
            speak(`Hooray ${profile.name}! You won the race!`, {
              enabled: state.settings.speechEnabled,
              character: isUni ? 'unicorn' : 'dino',
            });
          } else {
            speak('Zoom! Go go go!', { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' });
          }
          onSave();
          question = makeSum();
          renderStage();
        } else {
          btn.classList.add('wrong');
          btn.disabled = true;
          playSfx('tryagain', state.settings.soundEnabled, { themeId: theme.id });
        }
      });
    });
  };

  renderStage();
}
