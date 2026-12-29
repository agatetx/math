import { THEMES } from './config.js';
import { playSfx, speak } from './audio.js';
import { renderTokenIcon } from './icons-svg.js';

export function renderQuestionBody(
  container,
  question,
  profile,
  settings,
  { onAnswer, showHint, disabledChoices = new Set() }
) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const charVoice = question.storySpeaker || (theme.id === 'unicorn' ? 'unicorn' : 'dino');
  container.innerHTML = '';

  const speakerAvatar = question.storyAvatar || theme.mascotImage;
  const isWord = question.skillId === 'word_problems';
  const isCompare = question.mode === 'compare';

  // Speech banner: tapping the avatar OR the speaker replays the question aloud!
  const banner = document.createElement('div');
  banner.className = 'speech-banner';
  banner.style.cursor = 'pointer';
  banner.innerHTML = `
    <img class="speech-avatar" id="speech-avatar" src="${speakerAvatar}" alt="Tap to hear again" />
    <div class="speech-text">${isWord ? question.prompt : question.spokenPrompt}</div>
    <button class="icon-btn" type="button" aria-label="Read aloud" title="Hear again">🔊</button>
  `;
  const replay = () => {
    playSfx('tap', settings.soundEnabled, { themeId: theme.id });
    speak(question.spokenPrompt, {
      enabled: true,
      character: charVoice,
    });
  };
  banner.addEventListener('click', replay);
  container.appendChild(banner);

  // Equation or Story Equation Bridge for early readers
  if (!isCompare) {
    const eq = document.createElement('div');
    eq.className = isWord ? 'equation-bridge' : 'equation-display';
    eq.textContent = isWord ? question.equationBridge || '' : question.prompt;
    if (eq.textContent) container.appendChild(eq);
  }

  // Interactive visual helper area
  if (isCompare) {
    renderCompareArena(container, question);
  } else if (question.mode === 'shapes') {
    renderShapeArena(container, question);
  } else if (question.mode === 'clock') {
    renderClockArena(container, question, theme);
  } else if (question.mode === 'skip_count') {
    renderSkipArena(container, question, theme);
  } else if (question.mode === 'patterns') {
    renderPatternTrain(container, question);
  } else if (question.mode === 'odd_even') {
    renderOddEvenArena(container, question, showHint);
  } else if (question.mode === 'bond_bridge') {
    renderBondBridge(container, question, theme);
  } else if (question.mode === 'ten_frame') {
    renderTenFrame(container, question, theme, settings, charVoice);
  } else if (
    question.mode === 'manipulatives' ||
    (showHint &&
      question.op !== 'missing_a' &&
      question.op !== 'missing_b' &&
      question.a <= 12 &&
      question.b <= 12)
  ) {
    renderManipulatives(container, question, theme, settings, charVoice);
  } else if (question.mode === 'number_line' && question.a <= 16 && question.answer <= 20) {
    renderNumberLine(container, question, theme, settings);
  } else if (showHint && (question.op === 'missing_a' || question.op === 'missing_b') && question.total <= 15) {
    renderMissingHint(container, question, theme, settings, charVoice);
  }

  if (showHint) {
    const hint = document.createElement('div');
    hint.className = 'hint-banner';
    hint.textContent = `💡 ${question.hintText}`;
    container.appendChild(hint);
  }

  // Floating glossy magic answer bubbles!
  const choicesGrid = document.createElement('div');
  const hasWideText = question.choices.some((c) => String(c).length >= 4);
  choicesGrid.className =
    'bubble-arena' + (isCompare ? ' compare-choices' : hasWideText ? ' wide-choices' : '');

  for (const choice of question.choices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'magic-bubble' + (isCompare ? ' compare-bubble' : '');
    if (disabledChoices.has(choice)) {
      btn.classList.add('wrong');
      btn.disabled = true;
    }

    if (isCompare) {
      const label =
        choice === '>'
          ? `${theme.id === 'unicorn' ? '🦄' : '🦖'} ◀`
          : choice === '<'
          ? `▶ ${theme.id === 'unicorn' ? '🦄' : '🦖'}`
          : '● = ●';
      btn.innerHTML = `<span class="cmp-sym">${choice}</span><span class="cmp-lbl">${label}</span>`;
    } else if (question.mode === 'odd_even') {
      const visual = choice === 'Even' ? '●●  ●●' : '●●  ●';
      btn.innerHTML = `<span class="cmp-sym" style="font-size:1.65rem;">${choice === 'Even' ? '👯 Even' : '☝️ Odd'}</span><span class="cmp-lbl" style="letter-spacing:2px;">${visual}</span>`;
      btn.classList.add('compare-bubble');
      btn.style.width = '185px';
      btn.style.height = '112px';
    } else if (question.mode === 'patterns') {
      btn.innerHTML = renderTokenIcon(choice);
    } else {
      btn.textContent = String(choice);
    }

    // In Bridge! mode, answer bubbles can ALSO be dragged right onto the ? bridge slot!
    if (question.mode === 'bond_bridge') {
      let ds = null;
      let gh = null;
      let mv = false;
      btn.style.touchAction = 'none';
      btn.addEventListener('pointerdown', (e) => {
        if (btn.disabled) return;
        ds = { x: e.clientX, y: e.clientY };
        mv = false;
        btn.setPointerCapture(e.pointerId);
      });
      btn.addEventListener('pointermove', (e) => {
        if (!ds) return;
        if (Math.hypot(e.clientX - ds.x, e.clientY - ds.y) > 8) {
          mv = true;
          if (!gh) {
            gh = document.createElement('div');
            gh.className = 'drag-rod-ghost';
            gh.textContent = String(choice);
            document.body.appendChild(gh);
          }
          gh.style.left = `${e.clientX}px`;
          gh.style.top = `${e.clientY}px`;
          const slot = container.querySelector('.rod-mystery, .bond-mystery');
          if (slot) {
            const sr = slot.getBoundingClientRect();
            const over = e.clientX >= sr.left - 35 && e.clientX <= sr.right + 35 && e.clientY >= sr.top - 35 && e.clientY <= sr.bottom + 35;
            slot.classList.toggle('slot-glow', over);
          }
        }
      });
      const finish = (e) => {
        if (!ds) return;
        ds = null;
        const slot = container.querySelector('.rod-mystery, .bond-mystery');
        if (slot) slot.classList.remove('slot-glow');
        if (gh) { gh.remove(); gh = null; }
        if (!mv) {
          playSfx('pop', settings.soundEnabled, { themeId: theme.id });
          onAnswer(choice, btn);
        } else if (slot) {
          const sr = slot.getBoundingClientRect();
          const over = e.clientX >= sr.left - 45 && e.clientX <= sr.right + 45 && e.clientY >= sr.top - 45 && e.clientY <= sr.bottom + 45;
          if (over) {
            playSfx('pop', settings.soundEnabled, { themeId: theme.id });
            onAnswer(choice, btn);
          }
        }
      };
      btn.addEventListener('pointerup', finish);
      btn.addEventListener('pointercancel', finish);
    } else {
      btn.addEventListener('click', () => {
        playSfx('pop', settings.soundEnabled, { themeId: theme.id });
        onAnswer(choice, btn);
      });
    }
    choicesGrid.appendChild(btn);
  }
  // Pre-reader touch-friendly audio button for Shapes Level 1 word choices!
  if (question.mode === 'shapes' && question.level === 1) {
    choicesGrid.querySelectorAll('.magic-bubble').forEach((b) => {
      const word = b.textContent.trim();
      b.style.position = 'relative';
      b.addEventListener('pointerenter', () => {
        speak(word, { enabled: settings.speechEnabled, character: charVoice, isCount: true });
      });
      const spk = document.createElement('span');
      spk.textContent = '🔊';
      spk.title = `Hear "${word}"`;
      spk.style.cssText = 'font-size:0.95rem;margin-left:8px;opacity:0.8;cursor:pointer;';
      spk.addEventListener('click', (e) => {
        e.stopPropagation();
        speak(word, { enabled: settings.speechEnabled, character: charVoice });
      });
      b.appendChild(spk);
    });
  }
  container.appendChild(choicesGrid);
}

function flyTreatToMouth(sourceEl, targetEl, emoji) {
  const s = sourceEl.getBoundingClientRect();
  const t = targetEl.getBoundingClientRect();
  const ghost = document.createElement('span');
  ghost.className = 'flying-treat';
  ghost.textContent = emoji;
  ghost.style.left = `${s.left + s.width / 2}px`;
  ghost.style.top = `${s.top + s.height / 2}px`;
  document.body.appendChild(ghost);

  requestAnimationFrame(() => {
    ghost.style.transform = `translate(${t.left + t.width / 2 - (s.left + s.width / 2)}px, ${
      t.top + t.height / 2 - (s.top + s.height / 2)
    }px) scale(0.35) rotate(24deg)`;
    ghost.style.opacity = '0.2';
  });

  setTimeout(() => ghost.remove(), 460);
}

function renderCompareArena(container, question) {
  const arena = document.createElement('div');
  arena.className = 'compare-arena';

  const makeDots = (n) => {
    if (n > 15) return `<span style="font-size:1rem;color:#6b7280;">(${n})</span>`;
    return Array.from({ length: n }, () => renderTokenIcon(question.emoji)).join('');
  };

  arena.innerHTML = `
    <div class="compare-side">
      <div class="compare-num">${question.leftLabel}</div>
      <div class="compare-dots">${makeDots(question.leftVal)}</div>
    </div>
    <div class="compare-vs">VS</div>
    <div class="compare-side">
      <div class="compare-num">${question.rightLabel}</div>
      <div class="compare-dots">${makeDots(question.rightVal)}</div>
    </div>
  `;
  container.appendChild(arena);
}

function renderManipulatives(container, question, theme, settings, charVoice) {
  const area = document.createElement('div');
  area.className = 'manip-area';

  let count = 0;
  const mouthAvatar = question.storyAvatar || theme.mascotImage;

  if (question.op === '+') {
    const feedBar = document.createElement('div');
    feedBar.className = 'feed-bar';
    feedBar.innerHTML = `
      <img class="feed-mouth" id="feed-mouth" src="${mouthAvatar}" alt="Hungry friend" />
      <div class="count-readout" style="margin:0;">Tap ${question.emoji} to feed ${theme.mascotName}! (0 fed)</div>
    `;
    const mouth = feedBar.querySelector('#feed-mouth');
    const feedReadout = feedBar.querySelector('.count-readout');
    area.appendChild(feedBar);

    const makeTray = (label, qty) => {
      const tray = document.createElement('div');
      tray.className = 'token-tray';
      const lbl = document.createElement('div');
      lbl.className = 'token-group-label';
      lbl.textContent = label;
      tray.appendChild(lbl);
      for (let i = 0; i < qty; i++) {
        const tok = document.createElement('button');
        tok.type = 'button';
        tok.className = 'token-btn draggable-treat';
        tok.innerHTML = renderTokenIcon(question.emoji);

        const feedIt = () => {
          if (tok.classList.contains('counted')) return;
          count += 1;
          tok.classList.add('counted');
          tok.setAttribute('data-count', String(count));
          flyTreatToMouth(tok, mouth, question.emoji);
          setTimeout(() => {
            mouth.classList.remove('chomp', 'drop-ready');
            void mouth.offsetWidth;
            mouth.classList.add('chomp');
            playSfx('chomp', settings.soundEnabled, { step: count - 1, themeId: theme.id });
          }, 160);
          feedReadout.textContent = `Yum! ${count} fed!`;
          speak(String(count), {
            enabled: settings.speechEnabled,
            character: charVoice,
            isCount: true,
          });
        };

        // Supports BOTH real touch Drag-and-Drop onto the mouth AND quick tap!
        let dragStart = null;
        let ghost = null;
        let moved = false;

        tok.addEventListener('pointerdown', (e) => {
          if (tok.classList.contains('counted')) return;
          dragStart = { x: e.clientX, y: e.clientY };
          moved = false;
          tok.setPointerCapture(e.pointerId);
        });

        tok.addEventListener('pointermove', (e) => {
          if (!dragStart) return;
          const dist = Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y);
          if (dist > 8) {
            moved = true;
            if (!ghost) {
              ghost = document.createElement('span');
              ghost.className = 'drag-ghost';
              ghost.textContent = question.emoji;
              document.body.appendChild(ghost);
            }
            ghost.style.left = `${e.clientX}px`;
            ghost.style.top = `${e.clientY}px`;
            const mr = mouth.getBoundingClientRect();
            const near = Math.hypot(e.clientX - (mr.left + mr.width / 2), e.clientY - (mr.top + mr.height / 2)) < 95;
            mouth.classList.toggle('drop-ready', near);
          }
        });

        const endDrag = (e) => {
          if (!dragStart) return;
          dragStart = null;
          mouth.classList.remove('drop-ready');
          if (ghost) {
            ghost.remove();
            ghost = null;
          }
          if (!moved) {
            feedIt();
          } else {
            const mr = mouth.getBoundingClientRect();
            const near = Math.hypot(e.clientX - (mr.left + mr.width / 2), e.clientY - (mr.top + mr.height / 2)) < 110;
            if (near) feedIt();
          }
        };

        tok.addEventListener('pointerup', endDrag);
        tok.addEventListener('pointercancel', endDrag);
        tray.appendChild(tok);
      }
      return tray;
    };
    area.appendChild(makeTray(`${question.a}`, question.a));
    area.appendChild(makeTray(`+ ${question.b}`, question.b));
    container.appendChild(area);
    return;
  }

  // Subtraction: tap OR drag items away into the Magic Vanish Basket!
  let taken = 0;
  const subBar = document.createElement('div');
  subBar.className = 'feed-bar';
  subBar.innerHTML = `
    <div id="sub-basket" class="sub-basket" title="Drag treats here to take away!">${theme.basketEmoji}</div>
    <div class="count-readout" style="margin:0;">Tap or drag ${question.b} into the basket! (${question.a} left)</div>
  `;
  const basket = subBar.querySelector('#sub-basket');
  const readout = subBar.querySelector('.count-readout');
  area.appendChild(subBar);

  const tray = document.createElement('div');
  tray.className = 'token-tray';
  const lbl = document.createElement('div');
  lbl.className = 'token-group-label';
  lbl.textContent = `Start with ${question.a} — take away ${question.b}`;
  tray.appendChild(lbl);
  for (let i = 0; i < question.a; i++) {
    const tok = document.createElement('button');
    tok.type = 'button';
    tok.className = 'token-btn draggable-treat';
    tok.innerHTML = renderTokenIcon(question.emoji);

    const toggleTake = () => {
      if (tok.classList.contains('taken')) {
        tok.classList.remove('taken');
        taken -= 1;
      } else {
        tok.classList.add('taken');
        taken += 1;
        basket.classList.remove('chomp');
        void basket.offsetWidth;
        basket.classList.add('chomp');
      }
      const left = question.a - taken;
      readout.textContent = `Taken: ${taken} • Left: ${left}`;
      playSfx('count', settings.soundEnabled, { step: left, themeId: theme.id });
    };

    let ds = null;
    let gh = null;
    let mv = false;
    tok.addEventListener('pointerdown', (e) => {
      ds = { x: e.clientX, y: e.clientY };
      mv = false;
      tok.setPointerCapture(e.pointerId);
    });
    tok.addEventListener('pointermove', (e) => {
      if (!ds) return;
      if (Math.hypot(e.clientX - ds.x, e.clientY - ds.y) > 8) {
        mv = true;
        if (!gh) {
          gh = document.createElement('div');
          gh.className = 'drag-ghost';
          gh.innerHTML = renderTokenIcon(question.emoji);
          document.body.appendChild(gh);
        }
        gh.style.left = `${e.clientX}px`;
        gh.style.top = `${e.clientY}px`;
        const br = basket.getBoundingClientRect();
        const near = Math.hypot(e.clientX - (br.left + br.width / 2), e.clientY - (br.top + br.height / 2)) < 90;
        basket.classList.toggle('drop-ready', near);
      }
    });
    const endSubDrag = (e) => {
      if (!ds) return;
      ds = null;
      basket.classList.remove('drop-ready');
      if (gh) { gh.remove(); gh = null; }
      if (!mv) {
        toggleTake();
      } else {
        const br = basket.getBoundingClientRect();
        const near = Math.hypot(e.clientX - (br.left + br.width / 2), e.clientY - (br.top + br.height / 2)) < 105;
        if (near && !tok.classList.contains('taken')) toggleTake();
      }
    };
    tok.addEventListener('pointerup', endSubDrag);
    tok.addEventListener('pointercancel', endSubDrag);
    tray.appendChild(tok);
  }
  area.appendChild(tray);
  container.appendChild(area);
}

function renderNumberLine(container, question, theme, settings) {
  const wrap = document.createElement('div');
  wrap.className = 'numberline-wrap';
  const track = document.createElement('div');
  track.className = 'numberline-track';

  const maxStone = Math.min(20, Math.max(10, question.a + (question.op === '+' ? question.b : 1) + 1));
  let currentPos = question.a;

  const status = document.createElement('div');
  status.className = 'count-readout';
  status.style.marginTop = '8px';
  const dir = question.op === '+' ? 'forward' : 'back';
  status.textContent = `${theme.hopEmoji} starts at ${question.a}. Tap to hop ${question.b} ${dir}!`;

  const stones = [];
  const updateVisual = () => {
    stones.forEach((st, idx) => {
      st.classList.remove('active', 'visited');
      const existing = st.querySelector('.hopper');
      if (existing) existing.remove();
      if (idx === currentPos) {
        st.classList.add('active');
        const h = document.createElement('span');
        h.className = 'hopper';
        h.textContent = theme.hopEmoji;
        st.appendChild(h);
      } else if (
        (question.op === '+' && idx > question.a && idx < currentPos) ||
        (question.op === '-' && idx < question.a && idx > currentPos)
      ) {
        st.classList.add('visited');
      }
    });
  };

  for (let i = 0; i <= maxStone; i++) {
    const st = document.createElement('button');
    st.type = 'button';
    st.className = 'stone' + (i === question.a ? ' start' : '');
    st.textContent = String(i);
    st.addEventListener('click', () => {
      currentPos = i;
      updateVisual();
      playSfx('hop', settings.soundEnabled, { themeId: theme.id });
      const diff = Math.abs(i - question.a);
      status.textContent = `At ${i} (${diff} hop${diff === 1 ? '' : 's'} from ${question.a})`;
    });
    stones.push(st);
    track.appendChild(st);
  }

  updateVisual();
  wrap.appendChild(track);
  container.appendChild(wrap);
  container.appendChild(status);
}

function renderShapeArena(container, question) {
  const wrap = document.createElement('div');
  wrap.className = 'shape-arena';
  wrap.innerHTML = `<svg viewBox="0 0 120 120" class="shape-svg" aria-label="Shape">${question.shapeSvg}</svg>`;
  container.appendChild(wrap);
}

function renderClockArena(container, question, theme) {
  const hAngle = ((question.hour % 12) + (question.half ? 0.5 : 0)) * 30;
  const mAngle = question.half ? 180 : 0;
  const nums = Array.from({ length: 12 }, (_, i) => {
    const n = i + 1;
    const rad = ((n * 30 - 90) * Math.PI) / 180;
    const x = 100 + Math.cos(rad) * 72;
    const y = 100 + Math.sin(rad) * 72 + 5;
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="16" font-weight="800" fill="#1f2937">${n}</text>`;
  }).join('');

  const wrap = document.createElement('div');
  wrap.className = 'clock-arena';
  wrap.innerHTML = `
    <svg viewBox="0 0 200 200" class="clock-svg" aria-label="Analog clock">
      <circle cx="100" cy="100" r="92" fill="#fffdf7" stroke="${theme.accent}" stroke-width="8"/>
      ${nums}
      <line x1="100" y1="100" x2="100" y2="54" stroke="#1f2937" stroke-width="9" stroke-linecap="round" transform="rotate(${hAngle} 100 100)"/>
      <line x1="100" y1="100" x2="100" y2="30" stroke="${theme.accentDark}" stroke-width="6" stroke-linecap="round" transform="rotate(${mAngle} 100 100)"/>
      <circle cx="100" cy="100" r="8" fill="#facc15" stroke="#713f12" stroke-width="3"/>
    </svg>
  `;
  container.appendChild(wrap);
}

function renderSkipArena(container, question, theme) {
  const wrap = document.createElement('div');
  wrap.className = 'pattern-train';
  wrap.innerHTML = `
    <div class="train-engine">${theme.hopEmoji}</div>
    ${question.seq.map((n) => `<div class="train-car" style="font-size:1.8rem;font-weight:800;color:${theme.accentDark};">${n}</div>`).join('<span class="train-link">→</span>')}
    <span class="train-link">→</span>
    <div class="train-car mystery-car">?</div>
  `;
  const note = document.createElement('div');
  note.className = 'count-readout';
  note.textContent = `Jump by +${question.step} each time!`;
  container.appendChild(wrap);
  container.appendChild(note);
}

function renderPatternTrain(container, question) {
  const train = document.createElement('div');
  train.className = 'pattern-train';
  const cars = question.pattern
    .map((em) => `<div class="train-car">${renderTokenIcon(em)}</div>`)
    .join('<span class="train-link">•</span>');
  train.innerHTML = `
    <div class="train-engine">🚂</div>
    <span class="train-link">•</span>
    ${cars}
    <span class="train-link">•</span>
    <div class="train-car mystery-car">?</div>
  `;
  container.appendChild(train);
}

function renderOddEvenArena(container, question, showHint = false) {
  const cols = Math.ceil(question.total / 2);
  const grid = document.createElement('div');
  grid.className = 'buddy-grid';
  grid.style.maxWidth = '100%';
  grid.style.gridTemplateColumns = `repeat(${cols}, minmax(34px, 56px))`;
  for (let i = 0; i < question.total; i++) {
    const isLonely = showHint && !question.isEven && i === question.total - 1;
    const cell = document.createElement('div');
    cell.className = 'buddy-cell' + (isLonely ? ' lonely' : '');
    cell.style.width = '100%';
    cell.style.height = 'auto';
    cell.style.aspectRatio = '1 / 1';
    cell.innerHTML = renderTokenIcon(question.emoji);
    grid.appendChild(cell);
  }
  const note = document.createElement('div');
  note.className = 'count-readout';
  note.textContent = showHint
    ? question.isEven
      ? `Every ${question.emoji} has a buddy!`
      : `One ${question.emoji} is missing a buddy!`
    : `Count the pairs! Are there ${question.total} buddies?`;
  container.appendChild(grid);
  container.appendChild(note);
}

function renderBondBridge(container, question, theme) {
  const leftPct = Math.round((question.leftPart / question.whole) * 100);
  const rightPct = 100 - leftPct;
  const wrap = document.createElement('div');
  wrap.className = 'bond-bridge';
  wrap.innerHTML = `
    <div class="rod-wrap" aria-label="Number block rod comparison">
      <div class="rod-whole">Whole: ${question.whole}</div>
      <div class="rod-parts">
        <div class="rod-part" style="width:${leftPct}%;">${question.leftPart}</div>
        <div class="rod-mystery" style="width:${rightPct}%;">?</div>
      </div>
    </div>
    <div class="bond-parts" style="margin-top:8px;">
      <div class="bond-node bond-part">
        <span class="bond-tag">Part</span>
        <strong>${question.leftPart}</strong>
      </div>
      <div class="bond-plus">+</div>
      <div class="bond-node bond-mystery">
        <span class="bond-tag">Bridge</span>
        <strong>?</strong>
      </div>
      <div class="bond-plus">=</div>
      <div class="bond-node bond-whole">
        <span class="bond-tag">Whole</span>
        <strong>${question.whole}</strong>
      </div>
    </div>
  `;
  container.appendChild(wrap);
}

function renderTenFrame(container, question, theme, settings, charVoice) {
  const area = document.createElement('div');
  area.className = 'manip-area';

  const frame = document.createElement('div');
  frame.className = 'ten-frame';

  let added = 0;
  const readout = document.createElement('div');
  readout.className = 'count-readout';
  readout.textContent =
    question.level >= 3
      ? 'Quick peek! Remember how many lit up!'
      : question.startFilled === 0
      ? `Tap empty boxes to fill ${question.targetTotal}!`
      : `${question.startFilled} full • Tap empty boxes to make 10!`;

  for (let i = 0; i < 10; i++) {
    const cell = document.createElement('button');
    cell.type = 'button';
    if (i < question.startFilled) {
      cell.className = 'tf-cell preset';
      cell.innerHTML = renderTokenIcon(question.emoji);
      cell.disabled = true;
    } else {
      cell.className = 'tf-cell';
      cell.addEventListener('click', () => {
        if (cell.classList.contains('filled')) {
          cell.classList.remove('filled');
          cell.innerHTML = '';
          added -= 1;
        } else {
          cell.classList.add('filled');
          cell.innerHTML = renderTokenIcon(question.emoji);
          added += 1;
          playSfx('count', settings.soundEnabled, { step: question.startFilled + added - 1, themeId: theme.id });
          speak(String(added), { enabled: settings.speechEnabled, character: charVoice, isCount: true });
        }
        readout.textContent = `Added: ${added} • Total in frame: ${question.startFilled + added}`;
      });
    }
    frame.appendChild(cell);
  }

  // Draggable token dispenser so kids can drag glossy SVG tokens right into empty Ten-Frame boxes!
  const dispenser = document.createElement('div');
  dispenser.className = 'tf-dispenser';
  dispenser.innerHTML = `<span class="tf-drag-source" title="Drag into a box!">${renderTokenIcon(question.emoji)}</span><span style="font-weight:800;font-size:0.9rem;color:#4b5563;">Drag or tap boxes!</span>`;
  const dragSrc = dispenser.querySelector('.tf-drag-source');
  let dg = null;
  dragSrc.addEventListener('pointerdown', (e) => {
    dragSrc.setPointerCapture(e.pointerId);
    dg = document.createElement('div');
    dg.className = 'drag-ghost';
    dg.innerHTML = renderTokenIcon(question.emoji);
    dg.style.left = `${e.clientX}px`;
    dg.style.top = `${e.clientY}px`;
    document.body.appendChild(dg);
  });
  dragSrc.addEventListener('pointermove', (e) => {
    if (!dg) return;
    dg.style.left = `${e.clientX}px`;
    dg.style.top = `${e.clientY}px`;
  });
  const finishTfDrag = (e) => {
    if (!dg) return;
    dg.remove();
    dg = null;
    const emptyCells = Array.from(frame.querySelectorAll('.tf-cell:not(.preset):not(.filled)'));
    let best = null;
    let bestDist = 72;
    for (const c of emptyCells) {
      const r = c.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (d < bestDist) { bestDist = d; best = c; }
    }
    if (best) best.click();
  };
  dragSrc.addEventListener('pointerup', finishTfDrag);
  dragSrc.addEventListener('pointercancel', finishTfDrag);
  area.appendChild(dispenser);

  // Real Subitize Flash at Level 3 with a Flash Again replay button!
  if (question.level >= 3) {
    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'pill-btn';
    replayBtn.style.cssText = 'min-height:42px;padding:0 16px;font-size:0.95rem;';
    replayBtn.textContent = '👀 Flash Again';
    replayBtn.style.display = 'none';

    const runFlash = () => {
      replayBtn.style.display = 'none';
      frame.querySelectorAll('.tf-cell.preset').forEach((c) => {
        c.textContent = question.emoji;
      });
      readout.textContent = 'Quick peek! Remember how many lit up!';
      setTimeout(() => {
        if (!document.body.contains(frame)) return;
        frame.querySelectorAll('.tf-cell.preset').forEach((c) => {
          c.textContent = '❓';
        });
        readout.textContent = 'How many more to make 10?';
        replayBtn.style.display = 'inline-flex';
      }, 1800);
    };

    replayBtn.addEventListener('click', () => {
      playSfx('tap', settings.soundEnabled, { themeId: theme.id });
      runFlash();
    });

    area.appendChild(frame);
    area.appendChild(readout);
    area.appendChild(replayBtn);
    container.appendChild(area);
    runFlash();
    return;
  }

  area.appendChild(frame);
  area.appendChild(readout);
  container.appendChild(area);
}

function renderMissingHint(container, question, theme, settings, charVoice) {
  const known = question.op === 'missing_b' ? question.a : question.b;
  let mysteryCount = 0;
  const area = document.createElement('div');
  area.className = 'manip-area';

  const readout = document.createElement('div');
  readout.className = 'count-readout';
  readout.textContent = `Tap each ❓ to count how many more reach ${question.total}!`;

  const tray = document.createElement('div');
  tray.className = 'token-tray';
  for (let i = 0; i < question.total; i++) {
    if (i < known) {
      const tok = document.createElement('div');
      tok.className = 'token-btn counted';
      tok.textContent = question.emoji;
      tok.setAttribute('data-count', String(i + 1));
      tray.appendChild(tok);
    } else {
      const tok = document.createElement('button');
      tok.type = 'button';
      tok.className = 'token-btn';
      tok.textContent = '❓';
      tok.addEventListener('click', () => {
        if (tok.classList.contains('counted')) return;
        mysteryCount += 1;
        tok.classList.add('counted');
        tok.textContent = question.emoji;
        tok.setAttribute('data-count', String(mysteryCount));
        playSfx('count', settings.soundEnabled, { step: mysteryCount - 1, themeId: theme.id });
        readout.textContent = `Counted ${mysteryCount} mystery ${question.emoji}!`;
        speak(String(mysteryCount), {
          enabled: settings.speechEnabled,
          character: charVoice,
          isCount: true,
        });
      });
      tray.appendChild(tok);
    }
  }
  area.appendChild(tray);
  area.appendChild(readout);
  container.appendChild(area);
}
