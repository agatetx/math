import { APP_VERSION, THEMES, SKILLS, STICKER_CATALOG, PRAISE_PHRASES, ENCOURAGE_PHRASES } from './config.js';
import { loadState, saveState, getActiveProfile } from './storage.js';
import { playSfx, speak, stopSpeaking, setSpeakingListener, setMusicPlaying, playCharacterChirp, playAnimalSound } from './audio.js';
import { burstParticles } from './particles.js';
import { generateQuestion, recordAttempt } from './math-engine.js';
import { renderQuestionBody } from './ui-games.js';
import { renderStickerWorld } from './ui-world.js';
import { renderPetRoom } from './ui-pet.js';
import { renderStarCatcher } from './ui-arcade.js';
import { renderRaceGame } from './ui-race.js';
import { renderFamilyCheers } from './ui-cheers.js';
import { renderDrawPad } from './ui-draw.js';
import { renderMemoryMatch } from './ui-match.js';
import { renderNumberTrace } from './ui-trace.js';
import { renderTrophyCase, getTrophies } from './ui-trophies.js';
import { renderBalanceScale } from './ui-scale.js';
import { renderFeastGame } from './ui-feast.js';
import { renderBubbleMeadow } from './ui-bubbles.js';
import { renderStoryQuest3D } from './ui-quest-3d.js';
import { initTouchFx, setTouchFxTheme } from './world-fx.js';
import { openParentGate } from './ui-parent.js';
import {
  createFlyingUnicornSVG,
  createGroundUnicornSVG,
  createFlyingDinoSVG,
  createGroundDinoSVG,
} from './animated-creatures.js';

const SESSION_LENGTH = 5;

const appEl = document.getElementById('app');
const confettiEl = document.getElementById('confetti-layer');
const cameoEl = document.getElementById('cameo-layer');
const modalRoot = document.getElementById('modal-root');

let state = loadState();
let view = 'welcome'; // 'welcome' | 'home' | 'allgames' | 'play' | 'world' | ...
let session = null;
let pendingQuestIndex = null;
let pendingPlaySkill = null;

const SHAREABLE_GAMES = {
  quest: '3D Fairytale Quest',
  play: 'Math Adventure',
  feast: 'Hungry Feast',
  bubbles: 'Bubble Pop Meadow',
  match: 'Memory Match',
  trace: 'Number Trace',
  scale: 'Balance Scale',
  race: 'Unicorn & Dino Race',
  arcade: 'Star Catcher',
  draw: 'Magic Draw Pad',
  world: 'Sticker World',
  pet: 'Pet Room',
  cheers: 'Family Cheers',
  trophies: 'Trophy Case',
  allgames: 'All Math Games',
};

const PUBLIC_APP_BASE = 'https://agatetx.github.io/math/';

function clearDeepLinkParams() {
  try {
    const u = new URL(window.location.href);
    ['quest', 'view', 'game', 'skill'].forEach((k) => u.searchParams.delete(k));
    window.history.replaceState(null, '', u.pathname + (u.searchParams.toString() ? `?${u.searchParams.toString()}` : ''));
  } catch (_) {}
}

function getSharePayload() {
  const base = window.location.hostname.includes('github.io')
    ? `${window.location.origin}${window.location.pathname}`
    : PUBLIC_APP_BASE;
  const u = new URL(base);
  const profile = getActiveProfile(state);
  const childId = profile ? profile.id : state.activeProfileId || 'naomi';

  if (view === 'quest') {
    const curParams = new URLSearchParams(window.location.search);
    const qNum = curParams.get('quest') || '1';
    u.searchParams.set('quest', qNum);
    return {
      title: `Magic Math Friends — 3D Quest #${qNum}`,
      text: `Come play 3D Fairytale Math Quest #${qNum} in Magic Math Friends! 🦄🦖✨`,
      url: u.toString(),
    };
  }
  if (view in SHAREABLE_GAMES) {
    u.searchParams.set('game', view);
    if (view === 'play' && session && session.skillId) {
      u.searchParams.set('skill', session.skillId);
    }
    u.searchParams.set('child', childId);
    const label = SHAREABLE_GAMES[view];
    return {
      title: `Magic Math Friends — ${label}`,
      text: `Come play ${label} in Magic Math Friends! 🦄🦖⭐`,
      url: u.toString(),
    };
  }
  return {
    title: 'Magic Math Friends — Unicorn Castle & Dino Valley',
    text: 'Come play Magic Math Friends — fun 3D fairytale math quests & mini-games! 🦄🦖⭐',
    url: u.toString(),
  };
}

let shareToastTimer = null;
function showShareToast(msg, urlText = '') {
  let toast = document.getElementById('share-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'share-toast';
    toast.className = 'share-toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span class="share-toast-title">${msg}</span>${urlText ? `<span class="share-toast-url">${urlText}</span>` : ''}`;
  toast.classList.add('visible');
  clearTimeout(shareToastTimer);
  shareToastTimer = setTimeout(() => {
    toast.classList.remove('visible');
  }, 2800);
}

async function triggerShareGame() {
  playSfx('tap', state.settings.soundEnabled);
  const payload = getSharePayload();
  // Use native Android/iOS/Browser Share sheet when available!
  if (navigator.share) {
    try {
      await navigator.share(payload);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  // Instant clipboard fallback with visual confirmation toast
  let copied = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(payload.url);
      copied = true;
    }
  } catch (_) {}
  if (!copied) {
    try {
      const ta = document.createElement('textarea');
      ta.value = payload.url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      copied = document.execCommand('copy');
      ta.remove();
    } catch (_) {}
  }
  showShareToast(copied ? '✅ Link Copied!' : '🔗 Share Link:', payload.url);
}

const SHARE_ICON_SVG = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>`;

function ensureShareButton() {
  if (view === 'welcome') return;
  const topbar = appEl.querySelector('header.topbar');
  if (!topbar || topbar.querySelector('#app-share-btn')) return;

  const isToyBar = topbar.classList.contains('toy-topbar');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'app-share-btn';
  btn.className = isToyBar ? 'pill-btn toy-pill share-btn' : 'icon-btn share-btn';
  btn.setAttribute('aria-label', 'Share this game');
  btn.title = 'Share this game';
  btn.innerHTML = SHARE_ICON_SVG;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerShareGame();
  });

  const groups = Array.from(topbar.querySelectorAll(':scope > .topbar-group'));
  const visibleGroups = groups.filter((g) => g.style.display !== 'none');
  if (visibleGroups.length >= 2) {
    visibleGroups[visibleGroups.length - 1].appendChild(btn);
  } else {
    const rightGroup = document.createElement('div');
    rightGroup.className = 'topbar-group share-topbar-group';
    rightGroup.appendChild(btn);
    topbar.appendChild(rightGroup);
  }
}

// Support direct shareable links: ?quest=1..10, ?game=<name>, optional &skill=..., &child=naomi|nina, &lite=1
(function parseDeepLink() {
  try {
    const params = new URLSearchParams(window.location.search);
    const childParam = (params.get('child') || '').toLowerCase();
    if (childParam === 'naomi' || childParam === 'nina') {
      state.activeProfileId = childParam;
    }
    if (params.get('lite') === '1' || params.get('lite') === 'true') {
      state.settings.lightweightMode = true;
    }
    if (params.has('quest') || params.get('view') === 'quest' || params.get('game') === 'quest') {
      const rawQ = (params.get('quest') || '').trim().toLowerCase().replace(/^q/, '');
      const num = parseInt(rawQ, 10);
      if (num >= 1 && num <= 10) {
        pendingQuestIndex = num - 1;
        if (!childParam) {
          state.activeProfileId = num <= 5 ? 'naomi' : 'nina';
        }
      }
      view = 'quest';
      return;
    }
    const gameParam = (params.get('game') || params.get('view') || '').trim().toLowerCase();
    if (gameParam && gameParam in SHAREABLE_GAMES) {
      if (gameParam === 'play') {
        pendingPlaySkill = (params.get('skill') || 'addition').trim().toLowerCase();
      } else {
        view = gameParam;
      }
    }
  } catch (_) {}
})();

function applyThemeVars(theme) {
  const root = document.documentElement.style;
  root.setProperty('--accent', theme.accent);
  root.setProperty('--accent-dark', theme.accentDark);
  root.setProperty('--accent-soft', theme.accentSoft);
  root.setProperty('--secondary', theme.secondary);
  root.setProperty('--gradient', theme.gradient);
  root.setProperty('--bg', theme.worldBgColor);
}

function triggerConfetti(emojis = ['⭐', '💖', '🎉', '✨', '🌈']) {
  confettiEl.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.textContent = emojis[i % emojis.length];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDuration = `${1.4 + Math.random() * 1.1}s`;
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    confettiEl.appendChild(piece);
  }
  setTimeout(() => {
    confettiEl.innerHTML = '';
  }, 2600);
}

let familyVisitorTimer = null;
let familyVisitorTimers = new Set();
let familyVisitorDeck = [];

function stopFamilyVisitors() {
  clearTimeout(familyVisitorTimer);
  familyVisitorTimer = null;
  familyVisitorTimers.forEach((t) => clearTimeout(t));
  familyVisitorTimers.clear();
}

function getFamilyVisitorCast() {
  const fn = state.settings.familyNames || {};
  return [
    // Full-body cutouts (peek & wave from corners)
    { id: 'mom', kind: 'cutout', name: fn.mom || 'Mom', img: 'assets/img/fullbody_mom.png', cheerImg: 'assets/img/cutout_family_mom_cheer.png', clip: 'fam_mom', badge: '💖' },
    { id: 'dad', kind: 'cutout', name: fn.dad || 'Dad', img: 'assets/img/fullbody_dad.png', cheerImg: 'assets/img/cutout_family_dad_cheer.png', clip: 'fam_dad', badge: '⭐' },
    { id: 'helen', kind: 'cutout', name: 'Grandma Helen', img: 'assets/img/fullbody_helen.png?v=78', cheerImg: 'assets/img/cutout_family_helen_clap.png?v=78', clip: 'fam_helen', badge: '💐' },
    { id: 'sasha1', kind: 'cutout', name: 'Grandpa Sasha', img: 'assets/img/fullbody_sasha1.png', cheerImg: 'assets/img/cutout_family_sasha1_cheer.png', clip: 'fam_sasha1', badge: '🌟' },
    // All 4 family dogs (trot playfully across the bottom meadow!)
    { id: 'tsocha', kind: 'dog', name: fn.dog1 || 'Tsocha', img: 'assets/img/cutout_family_dog_tsocha.png', cheerImg: 'assets/img/cutout_family_tsocha_jump.png', clip: 'greet_dog', animal: 'dog1', badge: '🐾' },
    { id: 'billi', kind: 'dog', name: 'Billi', img: 'assets/img/cutout_family_billi.png', cheerImg: 'assets/img/cutout_family_billi_party.png', clip: 'greet_dog', animal: 'dog2', badge: '🐾' },
    { id: 'chaser', kind: 'dog', name: 'Chaser', img: 'assets/img/cutout_family_chaser.png', cheerImg: 'assets/img/cutout_family_chaser_jump.png', clip: 'greet_dog', animal: 'dog1', badge: '🐾' },
    { id: 'lusi', kind: 'dog', name: 'Lusi', img: 'assets/img/cutout_family_lusi.png', cheerImg: 'assets/img/cutout_family_lusi_party.png', clip: 'greet_dog', animal: 'dog3', badge: '🐾' },
    // Extended family storybook medallions (peek & wave from corners)
    { id: 'rita', kind: 'medallion', name: 'Grandma Rita', img: 'assets/img/family_rita.png', cheerImg: 'assets/img/family_rita_heart.png', clip: 'fam_rita', badge: '💗' },
    { id: 'sasha2', kind: 'medallion', name: 'Saba Sasha', img: 'assets/img/family_sasha2.png', cheerImg: 'assets/img/family_sasha2_clap.png', clip: 'fam_sasha2', badge: '👏' },
    { id: 'anat', kind: 'medallion', name: 'Aunt Anat', img: 'assets/img/family_anat.png', cheerImg: 'assets/img/family_anat_cheer.png', clip: 'fam_anat', badge: '✨' },
    { id: 'masha', kind: 'medallion', name: 'Aunt Masha', img: 'assets/img/family_masha.png', cheerImg: 'assets/img/family_masha_cheer.png', clip: 'fam_masha', badge: '🌸' },
    { id: 'avi', kind: 'medallion', name: 'Uncle Avi', img: 'assets/img/family_avi.png', cheerImg: 'assets/img/family_avi_cheer.png', clip: 'fam_avi', badge: '🎉' },
    { id: 'lian', kind: 'medallion', name: 'Lian', img: 'assets/img/family_lian.png', cheerImg: 'assets/img/family_lian_cheer.png', clip: 'fam_lian', badge: '🌈' },
    { id: 'danik', kind: 'medallion', name: 'Danik', img: 'assets/img/family_danik.png', cheerImg: 'assets/img/family_danik_cheer.png', clip: 'fam_danik', badge: '⭐' },
  ];
}

function nextFamilyVisitor() {
  if (!familyVisitorDeck.length) {
    familyVisitorDeck = getFamilyVisitorCast().sort(() => Math.random() - 0.5);
  }
  return familyVisitorDeck.pop();
}

function startFamilyVisitors(expectedView) {
  stopFamilyVisitors();
  const stage = appEl.querySelector('#family-visitor-stage');
  if (!stage) return;

  const scheduleTimer = (fn, ms) => {
    const id = setTimeout(() => {
      familyVisitorTimers.delete(id);
      fn();
    }, ms);
    familyVisitorTimers.add(id);
    return id;
  };

  const spawnOne = () => {
    if (view !== expectedView || !document.body.contains(stage)) return;
    // Allow up to 2 lively visitors overlapping (e.g., family member waving + dog trotting, or left & right corners!)
    const activeNodes = Array.from(stage.querySelectorAll('.family-visitor:not(.visitor-leaving)'));
    if (activeNodes.length < 2) {
      const v = nextFamilyVisitor();
      const leftTaken = activeNodes.some((n) => n.classList.contains('peek-left'));
      const rightTaken = activeNodes.some((n) => n.classList.contains('peek-right'));
      const fromLeft = v.kind === 'dog'
        ? Math.random() < 0.5
        : leftTaken && !rightTaken
          ? false
          : rightTaken && !leftTaken
            ? true
            : Math.random() < 0.5;

      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', v.name);
      el.title = v.name;

      if (v.kind === 'dog') {
        el.className = `family-visitor visitor-dog ${fromLeft ? 'trot-ltr' : 'trot-rtl'}`;
        el.innerHTML = `
          <span class="visitor-sparkle">${v.badge}</span>
          <img class="visitor-dog-img" src="${v.img}" alt="${v.name}" draggable="false" />
        `;
      } else if (v.kind === 'cutout') {
        el.className = `family-visitor visitor-cutout ${fromLeft ? 'peek-left' : 'peek-right'}`;
        el.innerHTML = `
          <span class="visitor-sparkle">${v.badge}</span>
          <img class="visitor-cutout-img" src="${v.img}" alt="${v.name}" draggable="false" />
        `;
      } else {
        el.className = `family-visitor visitor-medallion ${fromLeft ? 'peek-left' : 'peek-right'}`;
        el.innerHTML = `
          <span class="visitor-sparkle">${v.badge}</span>
          <img class="visitor-medallion-img" src="${v.img}" alt="${v.name}" draggable="false" />
        `;
      }

      const stayMs = v.kind === 'dog' ? 7400 : 4800;
      let cheered = false;
      let leaveTimer = null;

      const finishVisitor = () => {
        if (!el.parentNode) return;
        if (v.kind !== 'dog') {
          el.classList.add('visitor-leaving');
          scheduleTimer(() => { if (el.parentNode) el.remove(); }, 500);
        } else {
          el.remove();
        }
      };

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const imgEl = el.querySelector('img');
        if (imgEl && v.cheerImg) imgEl.src = v.cheerImg;
        el.classList.remove('visitor-cheering');
        void el.offsetWidth;
        el.classList.add('visitor-cheering');
        if (v.animal) {
          playAnimalSound(v.animal, state.settings.soundEnabled);
          triggerConfetti(['🐾', '💖', '⭐', '✨']);
        } else {
          playSfx('sticker', state.settings.soundEnabled);
          triggerConfetti(['💖', '⭐', '✨', '🌈']);
        }
        speak('', { enabled: state.settings.speechEnabled, clipId: v.clip });
        if (!cheered && v.kind !== 'dog') {
          cheered = true;
          clearTimeout(leaveTimer);
          familyVisitorTimers.delete(leaveTimer);
          leaveTimer = scheduleTimer(finishVisitor, 2400);
        }
      });

      stage.appendChild(el);
      leaveTimer = scheduleTimer(finishVisitor, stayMs);
    }

    // Frequent, lively family & dog cadence: new visitor every 2.2–3.5 seconds!
    const nextDelay = 2200 + Math.floor(Math.random() * 1300);
    familyVisitorTimer = setTimeout(spawnOne, nextDelay);
  };

  // First family/dog visitor arrives almost immediately (0.55s) so the screen feels alive right away!
  familyVisitorTimer = setTimeout(spawnOne, 550);
}

let cameoTimer = null;
function showFamilyCameo(text) {
  const fn = state.settings.familyNames;
  const cameos = [
    { img: 'assets/img/family_mom.png', name: fn.mom || 'Mom' },
    { img: 'assets/img/family_mom_cheer.png', name: fn.mom || 'Mom' },
    { img: 'assets/img/family_dad.png', name: fn.dad || 'Dad' },
    { img: 'assets/img/family_dad_cheer.png', name: fn.dad || 'Dad' },
    { img: 'assets/img/family_dog_tsocha.png', name: fn.dog1 || 'Tsocha' },
    { img: 'assets/img/family_tsocha_jump.png', name: fn.dog1 || 'Tsocha' },
    { img: 'assets/img/family_billi.png', name: 'Billi' },
    { img: 'assets/img/family_billi_party.png', name: 'Billi' },
    { img: 'assets/img/family_chaser.png', name: 'Chaser' },
    { img: 'assets/img/family_chaser_jump.png', name: 'Chaser' },
    { img: 'assets/img/family_lusi.png', name: 'Lusi' },
    { img: 'assets/img/family_lusi_party.png', name: 'Lusi' },
    { img: 'assets/img/family_helen.png', name: 'Grandma Helen' },
    { img: 'assets/img/family_helen_clap.png', name: 'Grandma Helen' },
    { img: 'assets/img/family_rita.png', name: 'Grandma Rita' },
    { img: 'assets/img/family_rita_heart.png', name: 'Grandma Rita' },
    { img: 'assets/img/family_sasha1.png', name: 'Grandpa Sasha' },
    { img: 'assets/img/family_sasha1_cheer.png', name: 'Grandpa Sasha' },
    { img: 'assets/img/family_sasha2.png', name: 'Saba Sasha' },
    { img: 'assets/img/family_sasha2_clap.png', name: 'Saba Sasha' },
    { img: 'assets/img/family_anat.png', name: 'Aunt Anat' },
    { img: 'assets/img/family_anat_cheer.png', name: 'Aunt Anat' },
    { img: 'assets/img/family_masha.png', name: 'Aunt Masha' },
    { img: 'assets/img/family_masha_cheer.png', name: 'Aunt Masha' },
    { img: 'assets/img/family_avi.png', name: 'Uncle Avi' },
    { img: 'assets/img/family_avi_cheer.png', name: 'Uncle Avi' },
    { img: 'assets/img/family_lian.png', name: 'Lian' },
    { img: 'assets/img/family_lian_cheer.png', name: 'Lian' },
    { img: 'assets/img/family_danik.png', name: 'Danik' },
    { img: 'assets/img/family_danik_cheer.png', name: 'Danik' },
  ];
  const pick = cameos[Math.floor(Math.random() * cameos.length)];
  cameoEl.innerHTML = `
    <div class="cameo-toast">
      <img src="${pick.img}" alt="${pick.name}" />
      <span>${pick.name}: ${text}</span>
    </div>
  `;
  clearTimeout(cameoTimer);
  cameoTimer = setTimeout(() => {
    cameoEl.innerHTML = '';
  }, 2600);
}

function wireParentHoldButton(btn) {
  if (!btn) return;
  const fill = btn.querySelector('.parent-hold-fill');
  let timer = null;
  let raf = null;
  let start = 0;
  const holdMs = 1400;

  const cancel = () => {
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    if (fill) fill.style.transform = 'scaleX(0)';
  };

  btn.addEventListener('pointerdown', () => {
    start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / holdMs);
      if (fill) fill.style.transform = `scaleX(${p})`;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timer = setTimeout(() => {
      cancel();
      openParentGate(modalRoot, state, {
        onStateChange: (next) => {
          state = next;
          saveState(state);
          render();
        },
      });
    }, holdMs);
  });

  btn.addEventListener('pointerup', cancel);
  btn.addEventListener('pointerleave', cancel);
  btn.addEventListener('pointercancel', cancel);
}

function renderWelcome() {
  stopSpeaking();
  const fn = state.settings.familyNames;
  appEl.innerHTML = `
    <div class="scene-bg welcome-bg"></div>
    ${renderAmbient(THEMES.unicorn)}
    <div class="sky-layer" aria-hidden="true">
      <div class="sky-flyer fly-ltr" style="top:14%;width:168px;height:168px;animation-duration:15s;animation-delay:-3s;">
        <div class="flyer-spin flyer-aura"><img class="painted-flyer" src="assets/img/flying_unicorn.png" alt="Flying Unicorn" /></div>
      </div>
      <div class="sky-flyer fly-rtl" style="top:22%;width:168px;height:168px;animation-duration:17s;animation-delay:-8s;">
        <div class="flyer-spin flyer-aura"><img class="painted-flyer" src="assets/img/flying_dino.png" alt="Flying Dino" /></div>
      </div>
    </div>
    <header class="topbar">
      <div class="topbar-group">
        <div class="pill-btn" style="pointer-events:none;opacity:0.85;font-size:0.9rem;padding:6px 14px;" id="app-version">${APP_VERSION}</div>
      </div>
      <div class="topbar-group">
        <button class="pill-btn parent-hold-btn" id="parent-btn" title="Hold for Grown-Ups" aria-label="Grown-Ups">
          <span class="parent-hold-fill"></span>
          🔒
        </button>
      </div>
    </header>
    <main class="screen" style="justify-content:center;">
      <div class="profile-grid">
        ${state.profiles
          .map((p) => {
            const t = THEMES[p.theme] || THEMES.unicorn;
            return `
              <button class="profile-card ${p.theme}" data-pid="${p.id}" type="button" aria-label="${p.name}">
                <div class="profile-avatar-wrap">
                  <img src="${t.mascotImage}" alt="${p.name}" />
                </div>
                <div class="profile-name">${p.name}</div>
                <div class="profile-world-tag" style="background:${t.accentSoft};color:${t.accentDark};">
                  ⭐ ${p.stars}
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
      <div class="family-strip family-strip-notext">
        <div class="family-chip family-photo-only" data-clip="fam_mom" data-greet="Hi! Mom loves you!" title="${fn.mom}"><img src="assets/img/family_mom.png" alt="${fn.mom}" /></div>
        <div class="family-chip family-photo-only" data-clip="fam_dad" data-greet="Hey! Dad is cheering for you!" title="${fn.dad}"><img src="assets/img/family_dad.png" alt="${fn.dad}" /></div>
        <div class="family-chip family-photo-only" data-clip="greet_dog" data-animal="dog1" data-greet="Woof woof from Tsocha!" title="${fn.dog1}"><img src="assets/img/family_dog_tsocha.png" alt="${fn.dog1}" /></div>
        <div class="family-chip family-photo-only" data-clip="greet_dog" data-animal="dog2" data-greet="Arf arf from Billi!" title="Billi"><img src="assets/img/family_billi.png" alt="Billi" /></div>
        <div class="family-chip family-photo-only" data-clip="greet_dog" data-animal="dog1" data-greet="Bark bark from Chaser!" title="Chaser"><img src="assets/img/family_chaser.png" alt="Chaser" /></div>
        <div class="family-chip family-photo-only" data-clip="greet_dog" data-animal="dog3" data-greet="Woof! Fluffy Lusi is ready!" title="Lusi"><img src="assets/img/family_lusi.png" alt="Lusi" /></div>
      </div>
    </main>
    <div id="family-visitor-stage" class="family-visitor-stage" aria-live="off"></div>
  `;

  appEl.querySelectorAll('.profile-card').forEach((card) => {
    card.addEventListener('click', () => {
      const pid = card.getAttribute('data-pid');
      state.activeProfileId = pid;
      saveState(state);
      const profile = getActiveProfile(state);
      const theme = THEMES[profile.theme] || THEMES.unicorn;
      playSfx('correct', state.settings.soundEnabled);
      speak(theme.greeting(profile.name), {
        enabled: state.settings.speechEnabled,
        character: theme.id === 'unicorn' ? 'unicorn' : 'dino',
      });
      view = 'home';
      render();
    });
  });

  appEl.querySelectorAll('.family-chip[data-greet]').forEach((chip) => {
    chip.style.cursor = 'pointer';
    chip.addEventListener('click', () => {
      const animal = chip.getAttribute('data-animal');
      if (animal) {
        playAnimalSound(animal, state.settings.soundEnabled);
      } else {
        playSfx('sticker', state.settings.soundEnabled);
      }
      triggerConfetti(['💖', '⭐', '✨']);
      const clipId = chip.getAttribute('data-clip');
      if (clipId) {
        speak('', { enabled: state.settings.speechEnabled, clipId });
      } else {
        speak(chip.getAttribute('data-greet'), { enabled: state.settings.speechEnabled, character: 'unicorn' });
      }
    });
  });

  wireParentHoldButton(appEl.querySelector('#parent-btn'));
  startFamilyVisitors('welcome');
}

function renderSkyFlyers(theme) {
  const isUni = theme.id === 'unicorn';
  const flyers = isUni
    ? [
        { img: 'assets/img/flying_unicorn.png', top: '20%', dir: 'fly-ltr', dur: '15s', delay: '-2s', size: 162, label: 'Sparkle Wings' },
        { img: 'assets/img/mascot_fairy.png', top: '36%', dir: 'fly-rtl', dur: '18s', delay: '-7s', size: 138, label: 'Garden Fairy' },
        { img: 'assets/img/mascot_dragon.png', top: '52%', dir: 'fly-ltr', dur: '21s', delay: '-12s', size: 146, label: 'Baby Dragon' },
      ]
    : [
        { img: 'assets/img/flying_dino.png', top: '18%', dir: 'fly-ltr', dur: '13s', delay: '-1s', size: 166, label: 'Baby Pterodactyl' },
        { img: 'assets/img/mascot_dragon.png', top: '36%', dir: 'fly-rtl', dur: '17s', delay: '-6s', size: 148, label: 'Baby Dragon' },
        { img: 'assets/img/flying_dino.png', top: '52%', dir: 'fly-ltr', dur: '19s', delay: '-11s', size: 144, label: 'Sunny Flyer' },
      ];

  const groundImg = isUni ? 'assets/img/unicorn_mascot.png' : 'assets/img/trex_mascot.png';
  const groundLabel = isUni ? 'Sparkle' : 'Rexy';

  return `
    <div class="sky-layer" id="sky-layer">
      ${flyers
        .map(
          (f) => `
        <div class="sky-flyer ${f.dir}" data-label="${f.label}" style="top:${f.top};width:${f.size}px;height:${f.size}px;animation-duration:${f.dur};animation-delay:${f.delay};" title="Tap me!">
          <div class="flyer-spin flyer-aura"><img class="painted-flyer" src="${f.img}" alt="${f.label}" draggable="false" /></div>
        </div>`
        )
        .join('')}
      <div class="ground-walker sky-flyer" data-label="${groundLabel}" style="width:154px;height:154px;" title="Tap me!">
        <div class="flyer-spin"><img class="painted-walker" src="${groundImg}" alt="${groundLabel}" draggable="false" /></div>
      </div>
      <div class="world-hotspot" id="world-hotspot" title="Tap the magic sky!">${isUni ? '🌈' : '☀️'}</div>
    </div>
  `;
}

function ensureDailyQuests(profile) {
  const today = new Date().toISOString().slice(0, 10);
  profile.gardenDays = Array.isArray(profile.gardenDays) ? profile.gardenDays : [];
  if (!profile.gardenDays.includes(today)) {
    profile.gardenDays.push(today);
    if (profile.gardenDays.length > 7) profile.gardenDays = profile.gardenDays.slice(-7);
  }
  if (!profile.daily || profile.daily.date !== today) {
    profile.daily = { date: today, solved: 0, tappedFlyer: false, visitedWorld: false, bonusGiven: false };
  }
  return profile.daily;
}

function maybeAwardDailyBonus(profile, theme) {
  const d = ensureDailyQuests(profile);
  if (!d.bonusGiven && d.solved >= 5 && d.tappedFlyer && d.visitedWorld) {
    d.bonusGiven = true;
    profile.stars += 5;
    saveState(state);
    playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
    triggerConfetti(['👑', '⭐', '🎉', '💖', '✨']);
    showFamilyCameo(`All 3 quests done! +5 bonus stars!`);
  }
}

function wireSkyFlyers(theme) {
  const uniLines = [
    'Wheee! Sparkle flies through the rainbow!',
    'Rainbow sparkle boost!',
    'Yay! You found a flying unicorn!',
    'Magic wings ready for math!',
  ];
  const dinoLines = [
    'Whoosh! Fly high in Dino Valley!',
    'Roar! Stomp stomp hooray!',
    'Zoom! Faster than a comet!',
    'Rawr! You are a dino math star!',
  ];
  appEl.querySelectorAll('.sky-flyer').forEach((el) => {
    el.addEventListener('click', () => {
      const inner = el.querySelector('.flyer-spin') || el;
      inner.classList.remove('fly-flip');
      void inner.offsetWidth;
      inner.classList.add('fly-flip');
      const isUni = theme.id === 'unicorn';
      const lines = isUni ? uniLines : dinoLines;
      const line = lines[Math.floor(Math.random() * lines.length)];
      const activeProf = getActiveProfile(state);
      if (activeProf) {
        ensureDailyQuests(activeProf).tappedFlyer = true;
        maybeAwardDailyBonus(activeProf, theme);
        saveState(state);
        const flyerChip = document.querySelector('[data-quest="flyer"]');
        if (flyerChip) {
          flyerChip.classList.add('done');
          flyerChip.textContent = '✅ Tap a flyer';
        }
      }
      playSfx('hop', state.settings.soundEnabled, { themeId: theme.id });
      playAnimalSound(isUni ? 'unicorn' : (Math.random() < 0.5 ? 'dino' : 'dino_rumble'), state.settings.soundEnabled);
      triggerConfetti(isUni ? ['💖', '🦄', '✨', '🌈'] : ['🦖', '⭐', '🌿', '✨']);
      speak(line, {
        enabled: state.settings.speechEnabled,
        character: isUni ? 'unicorn' : 'dino',
      });
      setTimeout(() => inner.classList.remove('fly-flip'), 700);
    });
  });

  const hs = appEl.querySelector('#world-hotspot');
  if (hs) {
    hs.addEventListener('click', () => {
      const isUni = theme.id === 'unicorn';
      playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
      triggerConfetti(isUni ? ['🌈', '💖', '✨', '🌸', '⭐'] : ['☀️', '🌿', '⭐', '🦖', '✨']);
      speak(
        isUni ? 'Rainbow shower! Make a wish!' : 'Sunny skies over Dino Valley!',
        { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' }
      );
    });
  }
}

function renderAmbient(theme) {
  const emojis =
    theme.id === 'unicorn'
      ? ['✨', '🦋', '💖', '🌸', '⭐', '🫧']
      : ['✨', '🍃', '⭐', '🫧', '🦕', '💛'];
  const items = Array.from({ length: 14 }, (_, i) => {
    const left = (i * 7.3 + 4) % 96;
    const dur = 11 + (i % 5) * 3.2;
    const delay = -(i * 2.1);
    const size = 1.2 + (i % 3) * 0.45;
    return `<span class="ambient-particle" style="left:${left}%;font-size:${size}rem;animation-duration:${dur}s;animation-delay:${delay}s;">${emojis[i % emojis.length]}</span>`;
  }).join('');
  return `<div class="ambient-layer" aria-hidden="true">${items}</div>`;
}

function renderHome() {
  const profile = getActiveProfile(state);
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  applyThemeVars(theme);

  appEl.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <div class="scene-scrim" style="background:linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.28) 100%);"></div>
    ${renderAmbient(theme)}
    ${renderSkyFlyers(theme)}
    <header class="topbar">
      <div class="topbar-group">
        <button class="icon-btn" id="switch-btn" aria-label="Switch">👥</button>
        <div class="star-badge">⭐ ${profile.stars}</div>
      </div>
      <div class="topbar-group">
        <button class="icon-btn ${state.settings.lightweightMode ? 'perf-lite-active' : ''}" id="perf-toggle" title="Lightweight Graphics Mode">${state.settings.lightweightMode ? '🪶' : '✨'}</button>
        <button class="icon-btn" id="music-toggle" title="Toggle music">${state.settings.musicEnabled ? '🎵' : '🎶'}</button>
        <button class="icon-btn" id="sound-toggle" title="Toggle voice">${state.settings.speechEnabled ? '🔊' : '🔇'}</button>
        <button class="pill-btn parent-hold-btn" id="parent-btn" title="Hold for Parent Corner">
          <span class="parent-hold-fill"></span>
          🔒
        </button>
      </div>
    </header>
    <main class="screen map-stage screen-enter">
      <div class="living-stage">
        <div class="living-mascot-wrap">
          <img
            id="mascot-tap"
            class="living-mascot-img"
            src="${theme.mascotImage}"
            data-idle="${theme.mascotImage}"
            data-happy="${theme.id === 'unicorn' ? 'assets/img/unicorn_happy.png' : 'assets/img/trex_happy.png'}"
            alt="${theme.mascotName}"
            title="Tap me!"
          />
          <div class="living-name-pill">
            <span>${profile.name}</span>
            <span class="living-garden">${'🌸'.repeat(Math.min(5, (profile.gardenDays || []).length || 1))}</span>
          </div>
        </div>

        <div class="toy-hero-row">
          <button type="button" class="toy-card-btn toy-quest-btn" id="open-quest" aria-label="Story Quest">
            <span class="toy-card-emoji">🗺️</span>
          </button>

          <button type="button" class="giant-play-btn" id="giant-play" aria-label="Play Adventure!">▶️</button>

          <button type="button" class="toy-card-btn toy-feast-btn" id="open-feast" aria-label="Hungry Feast">
            <span class="toy-card-emoji">${theme.id === 'unicorn' ? '🧁' : '🍎'}</span>
          </button>

          <button type="button" class="toy-card-btn toy-bubble-btn" id="open-bubbles" aria-label="Bubble Pop">
            <span class="toy-card-emoji">🫧</span>
          </button>
        </div>

        <div class="big-portals">
          <button type="button" class="portal-btn portal-icon-only" id="open-world" aria-label="Sticker World">
            <span class="portal-icon">🎨</span>
          </button>
          <button type="button" class="portal-btn portal-icon-only" id="open-pet" aria-label="Pet Room">
            <span class="portal-icon">🐾</span>
          </button>
          <button type="button" class="portal-btn portal-icon-only" id="open-cheers" aria-label="Family Cheers">
            <span class="portal-icon">👨‍👩‍👧‍👧</span>
          </button>
          <button type="button" class="portal-btn portal-icon-only" id="open-draw" aria-label="Magic Draw">
            <span class="portal-icon">✏️</span>
          </button>
          <button type="button" class="portal-btn portal-icon-only" id="open-allgames" aria-label="All Games">
            <span class="portal-icon">🎮</span>
          </button>
        </div>
      </div>
    </main>
    <div id="family-visitor-stage" class="family-visitor-stage" aria-live="off"></div>
  `;

  setTouchFxTheme(theme.id);
  startFamilyVisitors('home');

  const mascotImg = appEl.querySelector('#mascot-tap');
  mascotImg.addEventListener('click', () => {
    mascotImg.src = mascotImg.getAttribute('data-happy');
    mascotImg.classList.remove('mascot-joy-jump');
    void mascotImg.offsetWidth;
    mascotImg.classList.add('mascot-joy-jump');
    setTimeout(() => {
      if (mascotImg) mascotImg.src = mascotImg.getAttribute('data-idle');
    }, 1100);
    playSfx('correct', state.settings.soundEnabled, { themeId: theme.id });
    playAnimalSound(theme.id === 'unicorn' ? 'unicorn' : 'dino', state.settings.soundEnabled);
    triggerConfetti(theme.id === 'unicorn' ? ['💖', '🦄', '✨', '🌈'] : ['🦖', '🌿', '⭐', '✨']);
    speak(
      theme.id === 'unicorn'
        ? `Hi ${profile.name}! Tap the big play button to start our unicorn adventure!`
        : `Roar ${profile.name}! Tap the big play button to start our dino adventure!`,
      {
        enabled: state.settings.speechEnabled,
        character: theme.id === 'unicorn' ? 'unicorn' : 'dino',
      }
    );
  });

  appEl.querySelector('#open-quest').addEventListener('click', () => {
    playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
    view = 'quest';
    render();
  });

  appEl.querySelector('#open-feast').addEventListener('click', () => {
    playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
    view = 'feast';
    render();
  });

  appEl.querySelector('#open-bubbles').addEventListener('click', () => {
    playSfx('pop', state.settings.soundEnabled, { themeId: theme.id });
    view = 'bubbles';
    render();
  });

  appEl.querySelector('#giant-play').addEventListener('click', () => {
    playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
    const curated = ['addition', 'ten_frame', 'patterns', 'bond_bridge', 'subtraction', 'compare', 'odd_even', 'word_problems'];
    const pickSkill = curated[Math.floor(Math.random() * curated.length)];
    startSession(pickSkill);
  });

  appEl.querySelector('#switch-btn').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    view = 'welcome';
    render();
  });

  appEl.querySelector('#perf-toggle').addEventListener('click', () => {
    state.settings.lightweightMode = !state.settings.lightweightMode;
    saveState(state);
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    renderHome();
  });

  appEl.querySelector('#music-toggle').addEventListener('click', () => {
    state.settings.musicEnabled = !state.settings.musicEnabled;
    saveState(state);
    setMusicPlaying(state.settings.musicEnabled, theme.id);
    renderHome();
  });

  appEl.querySelector('#sound-toggle').addEventListener('click', () => {
    state.settings.speechEnabled = !state.settings.speechEnabled;
    saveState(state);
    renderHome();
  });

  const speakNav = (line) =>
    speak(line, {
      enabled: state.settings.speechEnabled,
      character: theme.id === 'unicorn' ? 'unicorn' : 'dino',
    });

  appEl.querySelector('#open-draw').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    speakNav('Time to draw with rainbow magic!');
    view = 'draw';
    render();
  });

  appEl.querySelector('#open-cheers').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    speakNav('Tap anyone in your family for a big cheer!');
    view = 'cheers';
    render();
  });

  appEl.querySelector('#open-pet').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    speakNav(`Welcome to ${theme.mascotName}'s cozy room!`);
    view = 'pet';
    render();
  });

  appEl.querySelector('#open-world').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    ensureDailyQuests(profile).visitedWorld = true;
    maybeAwardDailyBonus(profile, theme);
    saveState(state);
    view = 'world';
    render();
  });

  appEl.querySelector('#open-allgames').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    speakNav('Pick any math game you like!');
    view = 'allgames';
    render();
  });

  wireParentHoldButton(appEl.querySelector('#parent-btn'));
  wireSkyFlyers(theme);
}

function renderAllGames() {
  const profile = getActiveProfile(state);
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  applyThemeVars(theme);
  const trpCount = getTrophies(profile).filter((t) => t.unlocked).length;

  appEl.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <div class="scene-scrim"></div>
    <header class="topbar">
      <div class="topbar-group">
        <button class="icon-btn" id="ag-back" aria-label="Home">🏠</button>
        <div class="star-badge">⭐ ${profile.stars}</div>
      </div>
    </header>
    <main class="screen screen-enter" style="gap:16px;">
      <nav class="playroom-dock" aria-label="Arcade games">
        <button class="dock-btn dock-icon-only" id="open-race" aria-label="Race">🏁</button>
        <button class="dock-btn dock-icon-only" id="open-scale" aria-label="Balance Scale">⚖️</button>
        <button class="dock-btn dock-icon-only" id="open-arcade" aria-label="Star Catcher">⭐</button>
        <button class="dock-btn dock-icon-only" id="open-match" aria-label="Memory Match">🃏</button>
        <button class="dock-btn dock-icon-only" id="open-trace" aria-label="Trace Numbers">✍️</button>
        <button class="dock-btn dock-icon-only" id="open-trophies" aria-label="Trophies">🏆 ${trpCount}</button>
      </nav>
      <section class="map-islands" style="margin-top:0;">
        ${SKILLS.map((sk) => {
          const st = profile.skills[sk.id] || { level: 1 };
          const dots = Array.from({ length: sk.maxLevel }, (_, i) =>
            `<span class="skill-dot ${i < st.level ? 'filled' : ''}"></span>`
          ).join('');
          return `
            <button class="island-btn island-icon-only" data-skill="${sk.id}" type="button" aria-label="${sk.label}">
              <div class="skill-emoji" style="font-size:3rem;">${sk.emoji}</div>
              <div class="skill-dots">${dots}</div>
            </button>
          `;
        }).join('')}
      </section>
    </main>
  `;

  appEl.querySelector('#ag-back').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    view = 'home';
    render();
  });

  const navMap = [
    ['#open-race', 'race', 'On your mark, get set, race!'],
    ['#open-scale', 'scale', 'Balance the magic scale with dominoes!'],
    ['#open-arcade', 'arcade', 'Catch the falling sums!'],
    ['#open-match', 'match', 'Let us play Memory Match!'],
    ['#open-trace', 'trace', 'Trace the glowing numbers with your finger!'],
    ['#open-trophies', 'trophies', 'Look at all your shiny trophies!'],
  ];
  for (const [sel, targetView, line] of navMap) {
    appEl.querySelector(sel).addEventListener('click', () => {
      playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
      speak(line, { enabled: state.settings.speechEnabled, character: theme.id === 'unicorn' ? 'unicorn' : 'dino' });
      view = targetView;
      render();
    });
  }

  appEl.querySelectorAll('.island-btn').forEach((card) => {
    card.addEventListener('click', () => {
      const skillId = card.getAttribute('data-skill');
      playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
      startSession(skillId);
    });
  });
}

function startSession(skillId) {
  const profile = getActiveProfile(state);
  session = {
    skillId,
    index: 0,
    earnedStars: 0,
    leveledUp: false,
    wrongOnCurrent: 0,
    disabledChoices: new Set(),
    question: generateQuestion(skillId, profile, state.settings.familyNames),
    complete: false,
  };
  view = 'play';
  render();
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  speak(session.question.spokenPrompt, {
    enabled: state.settings.speechEnabled,
    character: session.question.storySpeaker || (theme.id === 'unicorn' ? 'unicorn' : 'dino'),
  });
}

function renderPlay() {
  const profile = getActiveProfile(state);
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const skill = SKILLS.find((s) => s.id === session.skillId) || SKILLS[0];
  applyThemeVars(theme);

  if (session.complete) {
    const isUni = theme.id === 'unicorn';
    const stages = isUni ? ['🎁', '🎀', '✨', '🎉'] : ['🥚', '🥚', '🐣', '🦖'];
    let taps = 0;

    // Pick a surprise locked sticker to unlock FREE as a reward!
    const locked = STICKER_CATALOG.filter(
      (s) => (s.world === 'both' || s.world === profile.theme) && s.cost > 0 && !profile.unlockedStickers.includes(s.id)
    );
    const surprise = locked.length ? locked[Math.floor(Math.random() * locked.length)] : null;

    appEl.innerHTML = `
      <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
      <div class="scene-scrim"></div>
      ${renderAmbient(theme)}
      <main class="screen" style="justify-content:center;">
        <div class="game-card session-complete celebrate">
          <div id="chest-btn" class="chest-wrap" role="button" aria-label="Open treasure" title="Tap 3 times!">${stages[0]}</div>
          <h1 id="done-title" style="margin:0;font-size:2.2rem;color:${theme.accentDark};">
            ${isUni ? 'Tap the Gift Box 3 Times!' : 'Hatch the Dino Egg! (3 Taps)'}
          </h1>
          <p id="done-sub" style="font-size:1.3rem;font-weight:700;margin:0;color:#4b5563;">
            You finished 5 math adventures, ${profile.name}!
          </p>
          <div id="surprise-slot" style="margin-top:6px;"></div>
          <div id="done-actions" style="display:none;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:12px;">
            <button class="pill-btn" id="done-home">🏠 Home</button>
            <button class="world-cta" id="done-world">🎨 Sticker World</button>
            <button class="pill-btn" id="done-more" style="background:${theme.accentSoft};color:${theme.accentDark};">▶️ Play More</button>
          </div>
        </div>
      </main>
    `;

    const chest = appEl.querySelector('#chest-btn');
    chest.addEventListener('click', () => {
      if (taps >= 3) return;
      taps += 1;
      chest.textContent = stages[taps];
      chest.classList.remove('opened');
      void chest.offsetWidth;
      chest.classList.add('opened');

      if (taps < 3) {
        playSfx('crack', state.settings.soundEnabled, { step: taps, themeId: theme.id });
        appEl.querySelector('#done-title').textContent = `${3 - taps} more tap${3 - taps === 1 ? '' : 's'}!`;
        return;
      }

      // 3rd tap: OPEN!
      if (surprise) {
        profile.unlockedStickers.push(surprise.id);
        saveState(state);
      }
      playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
      triggerConfetti(
        isUni ? ['🦄', '💎', '💖', '⭐', '🌈', '👑'] : ['🦖', '🥚', '⭐', '🎉', '🌿', '🔥']
      );
      showFamilyCameo(`Way to go, ${profile.name}!`);
      appEl.querySelector('#done-title').textContent = session.leveledUp ? '🎉 LEVEL UP!' : '🌟 Amazing Job!';
      appEl.querySelector('#done-sub').innerHTML = `${profile.name} earned <strong>+${session.earnedStars} stars</strong>!`;

      if (surprise) {
        const slot = appEl.querySelector('#surprise-slot');
        const art = surprise.image
          ? `<img src="${surprise.image}" alt="${surprise.name}" style="width:92px;height:92px;border-radius:50%;border:4px solid #facc15;object-fit:cover;background:#fff;" />`
          : `<span style="font-size:3.5rem;">${surprise.emoji}</span>`;
        slot.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;">${art}<strong style="color:${theme.accentDark};">New Sticker Unlocked: ${surprise.name}!</strong></div>`;
      }

      appEl.querySelector('#done-actions').style.display = 'flex';
      speak(
        surprise
          ? `Yay ${profile.name}! You earned ${session.earnedStars} stars and unlocked ${surprise.name}!`
          : `Yay ${profile.name}! You earned ${session.earnedStars} stars!`,
        {
          enabled: state.settings.speechEnabled,
          character: isUni ? 'unicorn' : 'dino',
        }
      );
    });
    appEl.querySelector('#done-home').addEventListener('click', () => {
      view = 'home';
      render();
    });
    appEl.querySelector('#done-world').addEventListener('click', () => {
      view = 'world';
      render();
    });
    appEl.querySelector('#done-more').addEventListener('click', () => {
      startSession(session.skillId);
    });
    return;
  }

  const pct = Math.min(92, Math.max(6, (session.index / SESSION_LENGTH) * 90 + 6));

  appEl.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <div class="scene-scrim"></div>
    ${renderAmbient(theme)}
    ${renderSkyFlyers(theme)}
    <header class="topbar">
      <div class="topbar-group">
        <button class="icon-btn" id="play-back" aria-label="Home">🏠</button>
        <div class="star-badge">⭐ <span id="play-stars">${profile.stars}</span></div>
      </div>
      <div class="topbar-group">
        <span class="pill-btn" style="cursor:default;font-size:1.3rem;">${skill.emoji}</span>
      </div>
    </header>
    <main class="screen">
      <div class="game-card" id="game-card">
        <div class="progress-row">
          <div class="adventure-trail">
            <div class="adventure-fill" style="width:${pct}%;"></div>
            <span class="trail-walker" style="left:${pct}%;">${theme.hopEmoji}</span>
            <span class="trail-goal">🎁</span>
          </div>
          <button class="icon-btn" id="hint-btn" aria-label="Hint" style="width:48px;height:48px;font-size:1.5rem;">💡</button>
        </div>
        <div id="question-body" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:14px;"></div>
      </div>
    </main>
  `;
  wireSkyFlyers(theme);

  appEl.querySelector('#play-back').addEventListener('click', () => {
    stopSpeaking();
    view = 'home';
    render();
  });

  const body = appEl.querySelector('#question-body');
  const gameCard = appEl.querySelector('#game-card');

  const drawBody = (showHint) => {
    renderQuestionBody(body, session.question, profile, state.settings, {
      showHint,
      disabledChoices: session.disabledChoices,
      onAnswer: (choice, btn) => handleAnswer(choice, btn, gameCard),
    });
  };

  appEl.querySelector('#hint-btn').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled);
    speak(session.question.hintText, {
      enabled: state.settings.speechEnabled,
      character: theme.id === 'unicorn' ? 'unicorn' : 'dino',
    });
    drawBody(true);
  });

  drawBody(session.wrongOnCurrent > 0);
}

function playPraiseOrSpeech(text, { character, customKeys = [] }) {
  if (!state.settings.speechEnabled) return;
  const audioMap = state.settings.customAudio || {};
  const available = customKeys.filter((k) => Boolean(audioMap[k]));
  if (available.length) {
    const key = available[Math.floor(Math.random() * available.length)];
    const audio = new Audio(audioMap[key]);
    audio.play().catch(() =>
      speak(text, { enabled: state.settings.speechEnabled, character })
    );
    return;
  }
  speak(text, { enabled: state.settings.speechEnabled, character });
}

function handleAnswer(choice, btn, gameCard) {
  const profile = getActiveProfile(state);
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const isCorrect = choice === session.question.answer;

  if (isCorrect) {
    // Immediately lock all answer buttons to prevent double-tap star/index duplication!
    gameCard.querySelectorAll('.magic-bubble').forEach((b) => {
      b.disabled = true;
    });
    btn.classList.add('correct');
    gameCard.classList.add('celebrate');
    const prevStars = profile.stars;
    const isFirstTry = session.wrongOnCurrent === 0;
    const { leveledUp } = recordAttempt(profile, session.skillId, true, isFirstTry);
    ensureDailyQuests(profile).solved += 1;
    maybeAwardDailyBonus(profile, theme);
    session.earnedStars += profile.stars - prevStars;
    if (leveledUp) session.leveledUp = true;
    saveState(state);

    const praise = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
    playSfx(leveledUp ? 'levelup' : 'correct', state.settings.soundEnabled, { themeId: theme.id });
    playCharacterChirp(theme.id === 'unicorn' ? 'unicorn' : 'dino', state.settings.soundEnabled);
    const br = btn.getBoundingClientRect();
    burstParticles(br.left + br.width / 2, br.top + br.height / 2, { count: 34, themeId: theme.id });
    triggerConfetti(
      theme.id === 'unicorn' ? ['🦄', '⭐', '💖', '✨', '🌈'] : ['🦖', '⭐', '🥚', '🎉', '✨']
    );
    showFamilyCameo(leveledUp ? 'Level Up! So proud!' : praise);
    playPraiseOrSpeech(leveledUp ? `Woohoo! Level up, ${profile.name}!` : praise, {
      character: theme.id === 'unicorn' ? 'unicorn' : 'dino',
      customKeys: leveledUp ? ['levelup', 'praise_1'] : ['praise_1', 'praise_2', 'praise_3'],
    });

    const targetSession = session;
    setTimeout(() => {
      // Guard against user navigating away to Home during celebration!
      if (view !== 'play' || session !== targetSession) return;
      session.index += 1;
      session.wrongOnCurrent = 0;
      session.disabledChoices = new Set();
      if (session.index >= SESSION_LENGTH) {
        session.complete = true;
        triggerConfetti();
        render();
      } else {
        session.question = generateQuestion(session.skillId, profile, state.settings.familyNames);
        render();
        speak(session.question.spokenPrompt, {
          enabled: state.settings.speechEnabled,
          character: session.question.storySpeaker || (theme.id === 'unicorn' ? 'unicorn' : 'dino'),
        });
      }
    }, 1750);
  } else {
    btn.classList.add('wrong');
    btn.disabled = true;
    session.disabledChoices.add(choice);
    gameCard.classList.remove('shake');
    void gameCard.offsetWidth;
    gameCard.classList.add('shake');
    const isFirstTry = session.wrongOnCurrent === 0;
    recordAttempt(profile, session.skillId, false, isFirstTry);
    saveState(state);
    session.wrongOnCurrent += 1;

    const enc = ENCOURAGE_PHRASES[Math.floor(Math.random() * ENCOURAGE_PHRASES.length)];
    playSfx('tryagain', state.settings.soundEnabled, { themeId: theme.id });
    playPraiseOrSpeech(enc, {
      character: theme.id === 'unicorn' ? 'unicorn' : 'dino',
      customKeys: ['enc_1'],
    });

    if (session.wrongOnCurrent === 1) {
      setTimeout(() => {
        const body = appEl.querySelector('#question-body');
        if (body && view === 'play' && !session.complete) {
          renderQuestionBody(body, session.question, profile, state.settings, {
            showHint: true,
            disabledChoices: session.disabledChoices,
            onAnswer: (c, b) => handleAnswer(c, b, gameCard),
          });
        }
      }, 650);
    }
  }
}

function render() {
  stopFamilyVisitors();
  if (view === 'welcome' || view === 'home') {
    clearDeepLinkParams();
  }
  if (view === 'welcome') {
    renderWelcome();
  } else if (view === 'home') {
    renderHome();
  } else if (view === 'allgames') {
    renderAllGames();
  } else if (view === 'play') {
    renderPlay();
  } else if (view === 'match') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    renderMemoryMatch(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
      onSave: () => saveState(state),
    });
  } else if (view === 'trace') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    renderNumberTrace(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
      onSave: () => saveState(state),
    });
  } else if (view === 'trophies') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    renderTrophyCase(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
    });
  } else if (view === 'draw') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    renderDrawPad(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
    });
  } else if (view === 'scale') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    renderBalanceScale(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
      onSave: () => saveState(state),
    });
  } else if (view === 'race') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    renderRaceGame(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
      onSave: () => saveState(state),
    });
  } else if (view === 'cheers') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    renderFamilyCheers(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
    });
  } else if (view === 'arcade') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    renderStarCatcher(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
      onSave: () => saveState(state),
    });
  } else if (view === 'pet') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    renderPetRoom(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
      onSave: () => saveState(state),
    });
  } else if (view === 'quest') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    setTouchFxTheme(theme.id);
    const startIdx = pendingQuestIndex;
    pendingQuestIndex = null;
    renderStoryQuest3D(appEl, state, profile, {
      initialQuestIndex: startIdx,
      onBack: () => {
        clearDeepLinkParams();
        view = 'home';
        render();
      },
      onSave: () => saveState(state),
      onCelebrate: (qid) => {
        triggerConfetti(qid === 'dino' ? ['🦖', '🥚', '⭐', '🌿', '🎉'] : ['🦄', '👑', '🌈', '💖', '⭐']);
      },
    });
  } else if (view === 'feast') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    setTouchFxTheme(theme.id);
    renderFeastGame(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
      onSave: () => saveState(state),
      onCelebrate: () => {
        triggerConfetti(theme.id === 'unicorn' ? ['💖', '🦄', '⭐', '🌈', '🧁'] : ['🦖', '⭐', '🍎', '🎉', '✨']);
        showFamilyCameo(`Yay ${profile.name}! +2 ⭐!`);
      },
    });
  } else if (view === 'bubbles') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    setTouchFxTheme(theme.id);
    renderBubbleMeadow(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
      onSave: () => saveState(state),
      onCelebrate: () => {
        triggerConfetti(theme.id === 'unicorn' ? ['🫧', '💖', '🦄', '⭐'] : ['🫧', '🦖', '⭐', '🌿']);
        showFamilyCameo(`Pop-tastic, ${profile.name}!`);
      },
    });
  } else if (view === 'world') {
    const profile = getActiveProfile(state);
    const theme = THEMES[profile.theme] || THEMES.unicorn;
    applyThemeVars(theme);
    renderStickerWorld(appEl, state, profile, {
      onBack: () => {
        view = 'home';
        render();
      },
      onSave: () => saveState(state),
    });
  }
  ensureShareButton();
}

// Keep the Share button present even when mini-games re-render their own inner topbar!
new MutationObserver(() => ensureShareButton()).observe(appEl, { childList: true });

setSpeakingListener((isTalking) => {
  const avatar = document.getElementById('speech-avatar');
  if (avatar) avatar.classList.toggle('is-talking', isTalking);
});

initTouchFx();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

if (pendingPlaySkill) {
  const sk = pendingPlaySkill;
  pendingPlaySkill = null;
  startSession(sk);
} else {
  render();
}
