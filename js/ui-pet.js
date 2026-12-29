import { THEMES } from './config.js';
import { playSfx, speak, playAnimalSound } from './audio.js';

const OUTFITS = [
  { id: 'none', label: 'None', emoji: '✨', cost: 0, style: '' },
  { id: 'crown', label: 'Crown', emoji: '👑', cost: 3, style: 'top:-18px;left:50%;transform:translateX(-50%) rotate(-6deg);font-size:3rem;' },
  { id: 'bow', label: 'Bow', emoji: '🎀', cost: 2, style: 'top:2px;left:64%;transform:translateX(-50%) rotate(18deg);font-size:2.4rem;' },
  { id: 'shades', label: 'Shades', emoji: '😎', cost: 3, style: 'top:34px;left:50%;transform:translateX(-50%);font-size:2.3rem;' },
  { id: 'hat', label: 'Party Hat', emoji: '🥳', cost: 2, style: 'top:-20px;left:46%;transform:translateX(-50%) rotate(-10deg);font-size:3rem;' },
  { id: 'flower', label: 'Flower', emoji: '🌸', cost: 1, style: 'top:4px;left:34%;transform:translateX(-50%) rotate(-14deg);font-size:2.2rem;' },
];

export function renderPetRoom(root, state, profile, { onBack, onSave }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const isUni = theme.id === 'unicorn';
  profile.pet = profile.pet || { happiness: 60, fullness: 60, outfit: 'none', unlockedOutfits: ['none', 'flower'] };
  const pet = profile.pet;

  const render = () => {
    const activeOutfit = OUTFITS.find((o) => o.id === pet.outfit) || OUTFITS[0];
    root.innerHTML = `
      <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
      <div class="scene-scrim"></div>
      <header class="topbar">
        <div class="topbar-group">
          <button class="icon-btn" id="pet-back" aria-label="Home">🏠</button>
          <div class="star-badge">⭐ <span id="pet-stars">${profile.stars}</span></div>
        </div>
      </header>
      <main class="screen screen-enter" style="align-items:center;">
        <div class="game-card" style="max-width:640px;width:100%;">
          <div class="pet-meters">
            <div class="pet-meter"><span style="font-size:1.5rem;">🍎</span><div class="meter-bar"><div class="meter-fill" id="meter-full" style="width:${pet.fullness}%;background:#22c55e;"></div></div></div>
            <div class="pet-meter"><span style="font-size:1.5rem;">💖</span><div class="meter-bar"><div class="meter-fill" id="meter-happy" style="width:${pet.happiness}%;background:#ec4899;"></div></div></div>
          </div>

          <div class="pet-stage" id="pet-stage">
            ${activeOutfit.id !== 'none' ? `<span class="pet-hat" style="${activeOutfit.style}">${activeOutfit.emoji}</span>` : ''}
            <img id="pet-img" src="${theme.mascotImage}" alt="${theme.mascotName}" />
          </div>

          <div class="pet-actions">
            <button class="world-cta" id="pet-feed" style="min-height:58px;padding:0 20px;font-size:1.35rem;" aria-label="Feed">${isUni ? '🧁 1⭐' : '🍎 1⭐'}</button>
            <button class="icon-btn" id="pet-brush" aria-label="Brush" style="width:58px;height:58px;font-size:1.7rem;">🪥</button>
            <button class="icon-btn" id="pet-hug" aria-label="Hug" style="width:58px;height:58px;font-size:1.7rem;">🤗</button>
            <button class="icon-btn" id="pet-nap" aria-label="Nap" style="width:58px;height:58px;font-size:1.7rem;">😴</button>
          </div>

          <div style="width:100%;text-align:center;margin-top:6px;">
            <div class="outfit-row">
              ${OUTFITS.map((o) => {
                const owned = pet.unlockedOutfits.includes(o.id) || o.cost === 0;
                const active = pet.outfit === o.id;
                return `
                  <button class="sticker-tile ${owned ? 'unlocked' : ''}" data-oid="${o.id}" aria-label="${o.label}" style="${active ? 'outline:4px solid var(--accent);' : ''}width:74px;height:74px;justify-content:center;">
                    <div class="tile-emoji" style="line-height:42px;font-size:2.1rem;">${o.emoji}</div>
                    ${owned ? '' : `<span class="cost-chip">⭐${o.cost}</span>`}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </main>
    `;

    const bounce = () => {
      const img = root.querySelector('#pet-img');
      img.classList.remove('pet-bounce');
      void img.offsetWidth;
      img.classList.add('pet-bounce');
    };

    // Smooth in-place meter & star updates so CSS width transitions actually animate!
    const syncMeters = () => {
      const mf = root.querySelector('#meter-full');
      const mh = root.querySelector('#meter-happy');
      const st = root.querySelector('#pet-stars');
      if (mf) mf.style.width = `${pet.fullness}%`;
      if (mh) mh.style.width = `${pet.happiness}%`;
      if (st) st.textContent = String(profile.stars);
      bounce();
    };

    root.querySelector('#pet-back').addEventListener('click', () => {
      playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
      onBack();
    });

    root.querySelector('#pet-feed').addEventListener('click', () => {
      if (profile.stars < 1) {
        playSfx('tryagain', state.settings.soundEnabled, { themeId: theme.id });
        speak(`Play a math game to earn stars for treats!`, { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' });
        return;
      }
      profile.stars -= 1;
      pet.fullness = Math.min(100, pet.fullness + 22);
      pet.happiness = Math.min(100, pet.happiness + 10);
      onSave();
      playSfx('chomp', state.settings.soundEnabled, { step: 4, themeId: theme.id });
      speak(`Yum! Thank you ${profile.name}!`, { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' });
      syncMeters();
    });

    root.querySelector('#pet-brush').addEventListener('click', () => {
      pet.happiness = Math.min(100, pet.happiness + 14);
      onSave();
      playSfx('correct', state.settings.soundEnabled, { themeId: theme.id });
      speak(`Ooh, so sparkly and clean!`, { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' });
      syncMeters();
    });

    root.querySelector('#pet-hug').addEventListener('click', () => {
      pet.happiness = Math.min(100, pet.happiness + 16);
      onSave();
      playAnimalSound(isUni ? 'unicorn' : 'dino', state.settings.soundEnabled);
      speak(`I love you, ${profile.name}! Best math buddy ever!`, { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' });
      syncMeters();
    });

    root.querySelector('#pet-nap').addEventListener('click', () => {
      pet.fullness = Math.max(40, pet.fullness - 5);
      pet.happiness = Math.min(100, pet.happiness + 10);
      onSave();
      playSfx('hop', state.settings.soundEnabled, { themeId: theme.id });
      speak(`Sweet dreams, ${theme.mascotName}!`, { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' });
      syncMeters();
    });

    root.querySelectorAll('.outfit-row button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oid = btn.getAttribute('data-oid');
        const o = OUTFITS.find((x) => x.id === oid);
        if (!o) return;
        const owned = pet.unlockedOutfits.includes(oid) || o.cost === 0;
        if (!owned) {
          if (profile.stars < o.cost) {
            playSfx('tryagain', state.settings.soundEnabled, { themeId: theme.id });
            speak(`You need ${o.cost - profile.stars} more stars for ${o.label}!`, { enabled: state.settings.speechEnabled, character: isUni ? 'unicorn' : 'dino' });
            return;
          }
          profile.stars -= o.cost;
          pet.unlockedOutfits.push(oid);
          playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
        } else {
          playSfx('sticker', state.settings.soundEnabled, { themeId: theme.id });
        }
        pet.outfit = oid;
        onSave();
        render();
        bounce();
      });
    });
  };

  render();
}
