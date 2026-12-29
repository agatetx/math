import { THEMES } from './config.js';
import { playSfx, speak } from './audio.js';

export function getTrophies(profile) {
  const solved = profile.totalSolved || 0;
  const stars = profile.stars || 0;
  const stickers = (profile.unlockedStickers || []).length;
  const garden = (profile.gardenDays || []).length;
  const traced = (profile.tracedNumbers || []).length;
  const bestStreak = profile.bestStreak || 0;
  const petHappy = profile.pet ? profile.pet.happiness || 0 : 0;

  return [
    { id: 'first', emoji: '🌟', title: 'First Spark!', desc: 'Solve 1 math question', unlocked: solved >= 1 },
    { id: 'five', emoji: '✨', title: 'Rising Star', desc: 'Solve 5 questions', unlocked: solved >= 5 },
    { id: 'ten', emoji: '🥉', title: 'Bronze Explorer', desc: 'Solve 10 questions', unlocked: solved >= 10 },
    { id: 'twentyfive', emoji: '🥈', title: 'Silver Solver', desc: 'Solve 25 questions', unlocked: solved >= 25 },
    { id: 'fifty', emoji: '🥇', title: 'Gold Math Hero', desc: 'Solve 50 questions', unlocked: solved >= 50 },
    { id: 'streak3', emoji: '⚡', title: 'Quick Trio', desc: '3 right in a row', unlocked: bestStreak >= 3 },
    { id: 'streak', emoji: '🔥', title: 'Super Streak', desc: '5 right in a row', unlocked: bestStreak >= 5 },
    { id: 'streak10', emoji: '🚀', title: 'Unstoppable!', desc: '10 right in a row', unlocked: bestStreak >= 10 },
    { id: 'stars', emoji: '💎', title: 'Star Collector', desc: 'Hold 15+ stars', unlocked: stars >= 15 },
    { id: 'stars30', emoji: '👑', title: 'Crown Wealth', desc: 'Hold 30+ stars', unlocked: stars >= 30 },
    { id: 'stickers', emoji: '🎨', title: 'Sticker Artist', desc: 'Unlock 6 stickers', unlocked: stickers >= 6 },
    { id: 'stickers15', emoji: '🖼️', title: 'Gallery Maker', desc: 'Unlock 15 stickers', unlocked: stickers >= 15 },
    { id: 'pet', emoji: '🐾', title: 'Best Buddy', desc: 'Pet happiness 80%+', unlocked: petHappy >= 80 },
    { id: 'trace', emoji: '✍️', title: 'Number Writer', desc: 'Trace 3 numbers', unlocked: traced >= 3 },
    { id: 'trace10', emoji: '📜', title: 'Trace Master', desc: 'Trace all 10 (0–9)', unlocked: traced >= 10 },
    { id: 'garden', emoji: '🌸', title: 'Sunny Garden', desc: 'Play 2 days', unlocked: garden >= 2 },
  ];
}

export function renderTrophyCase(root, state, profile, { onBack }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const list = getTrophies(profile);
  const count = list.filter((t) => t.unlocked).length;

  root.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <div class="scene-scrim"></div>
    <header class="topbar">
      <div class="topbar-group">
        <button class="pill-btn" id="trp-back">← Home</button>
      </div>
      <div class="topbar-group">
        <div class="star-badge">🏆 ${count}/${list.length}</div>
      </div>
    </header>
    <main class="screen screen-enter" style="align-items:center;">
      <div class="game-card" style="width:100%;max-width:820px;">
        <h2 style="margin:0;color:${theme.accentDark};">🏆 ${profile.name}'s Trophy Shelf!</h2>
        <div class="count-readout">${count} of ${list.length} trophies earned — keep playing to shine them all!</div>
        <div class="trophy-grid">
          ${list
            .map(
              (t) => `
            <button type="button" class="trophy-card ${t.unlocked ? 'earned' : 'locked'}" data-title="${t.title}" data-desc="${t.desc}" data-earned="${t.unlocked}">
              <div class="trophy-em">${t.unlocked ? t.emoji : '🔒'}</div>
              <div class="trophy-title">${t.title}</div>
              <div class="trophy-desc">${t.desc}</div>
            </button>`
            )
            .join('')}
        </div>
      </div>
    </main>
  `;

  root.querySelector('#trp-back').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    onBack();
  });

  root.querySelectorAll('.trophy-card').forEach((card) => {
    card.addEventListener('click', () => {
      const earned = card.getAttribute('data-earned') === 'true';
      const title = card.getAttribute('data-title');
      const desc = card.getAttribute('data-desc');
      playSfx(earned ? 'correct' : 'tap', state.settings.soundEnabled, { themeId: theme.id });
      speak(earned ? `You earned ${title}! ${desc}!` : `To unlock ${title}, ${desc}!`, {
        enabled: state.settings.speechEnabled,
        character: theme.id === 'unicorn' ? 'unicorn' : 'dino',
      });
    });
  });
}
