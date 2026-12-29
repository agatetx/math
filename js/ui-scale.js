import { THEMES } from './config.js';
import { playSfx, speak, playCharacterChirp } from './audio.js';
import { burstParticles } from './particles.js';
import { recordAttempt } from './math-engine.js';

function dominoSVG(a, b) {
  const pipCoords = {
    1: [[25, 25]],
    2: [[14, 14], [36, 36]],
    3: [[14, 14], [25, 25], [36, 36]],
    4: [[14, 14], [36, 14], [14, 36], [36, 36]],
    5: [[14, 14], [36, 14], [25, 25], [14, 36], [36, 36]],
    6: [[14, 12], [36, 12], [14, 25], [36, 25], [14, 38], [36, 38]],
  };
  const drawHalf = (n, xOff, fill) =>
    (pipCoords[n] || []).map(([x, y]) => `<circle cx="${x + xOff}" cy="${y}" r="4.8" fill="${fill}"/>`).join('');

  return `
    <svg viewBox="0 0 104 50" class="domino-svg" aria-label="${a} and ${b}">
      <rect x="2" y="2" width="100" height="46" rx="12" fill="#fffdf7" stroke="#7c3aed" stroke-width="3.5"/>
      <line x1="52" y1="7" x2="52" y2="43" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
      ${drawHalf(a, 1, '#ec4899')}
      ${drawHalf(b, 53, '#0ea5e9')}
    </svg>
  `;
}

export function renderBalanceScale(root, state, profile, { onBack, onSave }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const isUni = theme.id === 'unicorn';

  let solvedInRow = 0;
  const makePuzzle = () => {
    const target = 4 + Math.floor(Math.random() * 7); // 4..10
    const a = 1 + Math.floor(Math.random() * Math.min(5, target - 1));
    const b = target - a;
    if (b > 6) return makePuzzle();
    const set = new Map([[`${a}+${b}`, { a, b, sum: target }]]);
    let guard = 0;
    while (set.size < 4 && guard < 60) {
      guard++;
      const da = 1 + Math.floor(Math.random() * 5);
      const db = 1 + Math.floor(Math.random() * 5);
      if (da + db !== target) set.set(`${da}+${db}`, { a: da, b: db, sum: da + db });
    }
    return { target, dominoes: Array.from(set.values()).sort(() => Math.random() - 0.5) };
  };

  let puzzle = makePuzzle();
  let tilt = -18; // starts tilted left because left pan has target weight!
  let rightDomino = null;
  let balanced = false;

  const render = () => {
    root.innerHTML = `
      <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
      <div class="scene-scrim"></div>
      <header class="topbar">
        <div class="topbar-group">
          <button class="pill-btn" id="sc-back">← Home</button>
          <div class="star-badge">⭐ <span id="sc-stars">${profile.stars}</span></div>
        </div>
        <div class="topbar-group">
          <span class="pill-btn" style="cursor:default;">⚖️ Balanced: ${solvedInRow}</span>
        </div>
      </header>
      <main class="screen screen-enter" style="align-items:center;">
        <div class="game-card" style="width:100%;max-width:760px;">
          <h2 style="margin:0;color:${theme.accentDark};">⚖️ Balance the Magic Scale!</h2>
          <div class="count-readout" id="sc-status">
            ${balanced ? `✨ Balanced! ${rightDomino.a} + ${rightDomino.b} = ${puzzle.target}!` : `Pick a domino that makes ${puzzle.target} to balance the scale!`}
          </div>

          <div class="scale-arena">
            <div class="scale-beam ${balanced ? 'is-balanced' : ''}" id="scale-beam" style="transform: rotate(${tilt}deg);">
              <div class="scale-pan pan-left">
                <div class="pan-weight">${puzzle.target}</div>
                <div class="pan-dish"></div>
              </div>
              <div class="scale-pan pan-right">
                <div class="pan-weight" id="right-pan-content">
                  ${rightDomino ? dominoSVG(rightDomino.a, rightDomino.b) : '<span style="font-size:1.8rem;opacity:0.45;">?</span>'}
                </div>
                <div class="pan-dish"></div>
              </div>
            </div>
            <div class="scale-base">▲</div>
          </div>

          <div class="domino-tray" id="domino-tray">
            ${puzzle.dominoes
              .map(
                (d, i) => `
              <button type="button" class="domino-btn" data-idx="${i}">
                ${dominoSVG(d.a, d.b)}
              </button>`
              )
              .join('')}
          </div>
        </div>
      </main>
    `;

    root.querySelector('#sc-back').addEventListener('click', () => {
      playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
      onBack();
    });

    const beam = root.querySelector('#scale-beam');
    const rightContent = root.querySelector('#right-pan-content');
    const status = root.querySelector('#sc-status');
    const starsEl = root.querySelector('#sc-stars');

    root.querySelectorAll('.domino-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (balanced) return;
        const d = puzzle.dominoes[Number(btn.getAttribute('data-idx'))];
        rightDomino = d;
        rightContent.innerHTML = dominoSVG(d.a, d.b);

        if (d.sum === puzzle.target) {
          balanced = true;
          tilt = 0;
          beam.style.transform = 'rotate(0deg)';
          beam.classList.add('is-balanced');
          solvedInRow += 1;
          recordAttempt(profile, 'addition', true, true);
          starsEl.textContent = String(profile.stars);
          onSave();
          status.textContent = `✨ Balanced! ${d.a} + ${d.b} = ${puzzle.target}!`;
          playSfx('correct', state.settings.soundEnabled, { themeId: theme.id });
          playCharacterChirp(isUni ? 'unicorn' : 'dino', state.settings.soundEnabled);
          burstParticles(e.clientX || window.innerWidth / 2, e.clientY || 320, { count: 36, themeId: theme.id });
          speak(`Balanced! ${d.a} plus ${d.b} equals ${puzzle.target}!`, {
            enabled: state.settings.speechEnabled,
            character: isUni ? 'unicorn' : 'dino',
          });
          setTimeout(() => {
            puzzle = makePuzzle();
            rightDomino = null;
            balanced = false;
            tilt = -18;
            render();
          }, 1600);
        } else {
          // Real physical tilt: heavier right tilts down (+18deg), lighter stays left (-12deg)!
          tilt = d.sum > puzzle.target ? 18 : -12;
          beam.style.transform = `rotate(${tilt}deg)`;
          btn.classList.add('wrong');
          btn.disabled = true;
          status.textContent = d.sum > puzzle.target ? 'Whoa! Too heavy — try a smaller domino!' : 'Almost! A bit too light — try a bigger domino!';
          playSfx('tryagain', state.settings.soundEnabled, { themeId: theme.id });
          speak(d.sum > puzzle.target ? 'Too heavy! Try a smaller one!' : 'Too light! Try a bigger one!', {
            enabled: state.settings.speechEnabled,
            character: isUni ? 'unicorn' : 'dino',
          });
        }
      });
    });
  };

  render();
}
