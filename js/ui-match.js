import { THEMES } from './config.js';
import { playSfx, speak } from './audio.js';
import { recordAttempt } from './math-engine.js';

function buildDeck(level) {
  const maxSum = level >= 2 ? 12 : 9;
  const usedAnswers = new Set();
  const pairs = [];
  let guard = 0;

  while (pairs.length < 4 && guard < 80) {
    guard++;
    const a = 1 + Math.floor(Math.random() * Math.min(6, maxSum - 1));
    const b = 1 + Math.floor(Math.random() * Math.min(6, maxSum - a));
    const sum = a + b;
    if (sum < 2 || sum > maxSum || usedAnswers.has(sum)) continue;
    usedAnswers.add(sum);
    pairs.push({ id: pairs.length, eq: `${a} + ${b}`, num: String(sum), sum });
  }

  const cards = [];
  for (const p of pairs) {
    cards.push({ uid: `eq_${p.id}`, pairId: p.id, label: p.eq, kind: 'eq', value: p.sum });
    cards.push({ uid: `num_${p.id}`, pairId: p.id, label: p.num, kind: 'num', value: p.sum });
  }
  return cards.sort(() => Math.random() - 0.5);
}

export function renderMemoryMatch(root, state, profile, { onBack, onSave }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const isUni = theme.id === 'unicorn';
  const backEmoji = isUni ? '🦄' : '🦖';
  let level = profile.skills.addition && profile.skills.addition.level >= 2 ? 2 : 1;
  let cards = buildDeck(level);
  let flipped = [];
  let matched = new Set();
  let moves = 0;
  let locked = false;

  // Build static grid once so CSS 3D card flip transitions actually run smoothly!
  const renderBoard = () => {
    root.innerHTML = `
      <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
      <div class="scene-scrim"></div>
      <header class="topbar">
        <div class="topbar-group">
          <button class="pill-btn" id="mm-back">← Home</button>
          <div class="star-badge">⭐ <span id="mm-stars">${profile.stars}</span></div>
        </div>
        <div class="topbar-group">
          <span class="pill-btn" id="mm-pairs" style="cursor:default;">Pairs: 0/4</span>
        </div>
      </header>
      <main class="screen screen-enter" style="align-items:center;">
        <div class="game-card" style="width:100%;max-width:740px;">
          <h2 style="margin:0;color:${theme.accentDark};">🃏 Match the Sum!</h2>
          <div class="count-readout" id="mm-status">Tap two cards to match a math problem with its answer!</div>
          <div id="mm-body" class="match-grid">
            ${cards
              .map(
                (c) => `
              <button type="button" class="match-card ${c.kind}" data-uid="${c.uid}">
                <div class="match-inner">
                  <span class="match-face match-back">${backEmoji}</span>
                  <span class="match-face match-front">${c.label}</span>
                </div>
              </button>`
              )
              .join('')}
          </div>
        </div>
      </main>
    `;

    const status = root.querySelector('#mm-status');
    const starsEl = root.querySelector('#mm-stars');
    const pairsEl = root.querySelector('#mm-pairs');
    const bodyEl = root.querySelector('#mm-body');

    root.querySelector('#mm-back').addEventListener('click', () => {
      playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
      onBack();
    });

    const getBtn = (uid) => bodyEl.querySelector(`[data-uid="${uid}"]`);

    bodyEl.querySelectorAll('.match-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const uid = btn.getAttribute('data-uid');
        if (flipped.includes(uid)) return;
        const card = cards.find((c) => c.uid === uid);
        if (!card || matched.has(card.pairId)) return;

        flipped.push(uid);
        btn.classList.add('flipped');
        playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });

        if (flipped.length === 2) {
          moves += 1;
          locked = true;
          const [c1, c2] = flipped.map((id) => cards.find((x) => x.uid === id));
          const b1 = getBtn(c1.uid);
          const b2 = getBtn(c2.uid);
          if (c1.pairId === c2.pairId) {
            setTimeout(() => {
              matched.add(c1.pairId);
              b1.classList.add('matched');
              b2.classList.add('matched');
              b1.disabled = true;
              b2.disabled = true;
              flipped = [];
              locked = false;
              recordAttempt(profile, 'addition', true, true);
              starsEl.textContent = String(profile.stars);
              pairsEl.textContent = `Pairs: ${matched.size}/4`;
              playSfx('correct', state.settings.soundEnabled, { themeId: theme.id });
              if (matched.size === 4) {
                profile.stars += 4;
                starsEl.textContent = String(profile.stars);
                status.textContent = `Woohoo! All 4 pairs matched in ${moves} tries!`;
                playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
                speak(`Yay ${profile.name}! You matched every single pair!`, {
                  enabled: state.settings.speechEnabled,
                  character: isUni ? 'unicorn' : 'dino',
                });
                bodyEl.className = '';
                bodyEl.innerHTML = `
                  <div style="text-align:center;padding:18px;">
                    <div style="font-size:4.2rem;">🎉</div>
                    <h2 style="margin:6px 0;color:${theme.accentDark};">Super Memory, ${profile.name}!</h2>
                    <p style="font-weight:700;font-size:1.15rem;">+4 Bonus Stars!</p>
                    <button class="world-cta" id="mm-again">🃏 Play Again!</button>
                  </div>
                `;
                bodyEl.querySelector('#mm-again').addEventListener('click', () => {
                  cards = buildDeck(level);
                  flipped = [];
                  matched = new Set();
                  moves = 0;
                  locked = false;
                  renderBoard();
                });
              } else {
                const eqCard = c1.kind === 'eq' ? c1 : c2;
                status.textContent = `Match! ${eqCard.label} = ${eqCard.value}!`;
                speak(`Match! ${eqCard.label} equals ${eqCard.value}!`, {
                  enabled: state.settings.speechEnabled,
                  character: isUni ? 'unicorn' : 'dino',
                });
              }
              onSave();
            }, 480);
          } else {
            setTimeout(() => {
              b1.classList.remove('flipped');
              b2.classList.remove('flipped');
              flipped = [];
              locked = false;
              playSfx('tryagain', state.settings.soundEnabled, { themeId: theme.id });
            }, 850);
          }
        }
      });
    });
  };

  renderBoard();
}
