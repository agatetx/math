// v54 Interactive Picture-Book Story Quests!
// Zero reading required: full-screen Nano Banana painted chapters, animated family & pets,
// narrated voiceovers, real animal sounds, and adaptive math challenges woven into the quest!

import { THEMES } from './config.js';
import { playSfx, speak, stopSpeaking, playAnimalSound } from './audio.js';

const QUESTS = {
  unicorn: {
    id: 'unicorn',
    icon: '👑',
    accent: '#ec4899',
    mascotIdle: 'assets/img/unicorn_mascot.png',
    mascotHappy: 'assets/img/unicorn_happy.png',
    mascotAnimal: 'unicorn',
    chapters: [
      {
        bg: 'assets/img/quest_uni_1.jpg',
        narration: 'quest_uni_1',
        op: 'add',
        token: '💎',
        cast: [
          { img: 'assets/img/unicorn_mascot.png', happyImg: 'assets/img/unicorn_happy.png', role: 'hero' },
          { img: 'assets/img/family_mom.png', happyImg: 'assets/img/family_mom_cheer.png', role: 'ally' },
          { img: 'assets/img/family_dog_tsocha.png', happyImg: 'assets/img/family_tsocha_jump.png', role: 'pet' },
        ],
        cheerClip: 'fam_mom',
        animal: 'dog1',
      },
      {
        bg: 'assets/img/quest_uni_2.jpg',
        narration: 'quest_uni_2',
        op: 'add',
        token: '🧁',
        cast: [
          { img: 'assets/img/unicorn_mascot.png', happyImg: 'assets/img/unicorn_happy.png', role: 'hero' },
          { img: 'assets/img/family_dad.png', happyImg: 'assets/img/family_dad_cheer.png', role: 'ally' },
          { img: 'assets/img/family_billi.png', happyImg: 'assets/img/family_billi_party.png', role: 'pet' },
          { img: 'assets/img/mascot_dragon.png', happyImg: 'assets/img/mascot_dragon.png', role: 'guest' },
        ],
        cheerClip: 'fam_dad',
        animal: 'dog2',
      },
      {
        bg: 'assets/img/quest_uni_3.jpg',
        narration: 'quest_uni_3',
        op: 'sub',
        token: '⭐',
        cast: [
          { img: 'assets/img/unicorn_mascot.png', happyImg: 'assets/img/unicorn_happy.png', role: 'hero' },
          { img: 'assets/img/family_helen.png', happyImg: 'assets/img/family_helen_clap.png', role: 'ally' },
          { img: 'assets/img/family_lusi.png', happyImg: 'assets/img/family_lusi_party.png', role: 'pet' },
        ],
        cheerClip: 'fam_helen',
        animal: 'dog3',
      },
      {
        bg: 'assets/img/quest_uni_4.jpg',
        narration: 'quest_uni_4',
        finale: true,
        cast: [
          { img: 'assets/img/unicorn_happy.png', role: 'hero' },
          { img: 'assets/img/family_mom_cheer.png', role: 'ally' },
          { img: 'assets/img/family_dad_cheer.png', role: 'ally' },
          { img: 'assets/img/family_helen_clap.png', role: 'ally' },
          { img: 'assets/img/family_tsocha_jump.png', role: 'pet' },
          { img: 'assets/img/family_billi_party.png', role: 'pet' },
          { img: 'assets/img/family_lusi_party.png', role: 'pet' },
        ],
        animal: 'unicorn',
      },
    ],
  },
  dino: {
    id: 'dino',
    icon: '🥚',
    accent: '#10b981',
    mascotIdle: 'assets/img/trex_mascot.png',
    mascotHappy: 'assets/img/trex_happy.png',
    mascotAnimal: 'dino',
    chapters: [
      {
        bg: 'assets/img/quest_dino_1.jpg',
        narration: 'quest_dino_1',
        op: 'add',
        token: '🪨',
        cast: [
          { img: 'assets/img/trex_mascot.png', happyImg: 'assets/img/trex_happy.png', role: 'hero' },
          { img: 'assets/img/family_dad.png', happyImg: 'assets/img/family_dad_cheer.png', role: 'ally' },
          { img: 'assets/img/family_chaser.png', happyImg: 'assets/img/family_chaser_jump.png', role: 'pet' },
        ],
        cheerClip: 'fam_dad',
        animal: 'dog1',
      },
      {
        bg: 'assets/img/quest_dino_2.jpg',
        narration: 'quest_dino_2',
        op: 'add',
        token: '🍓',
        cast: [
          { img: 'assets/img/trex_mascot.png', happyImg: 'assets/img/trex_happy.png', role: 'hero' },
          { img: 'assets/img/trice_mascot.png', happyImg: 'assets/img/trice_mascot.png', role: 'guest' },
          { img: 'assets/img/family_mom.png', happyImg: 'assets/img/family_mom_cheer.png', role: 'ally' },
          { img: 'assets/img/family_lusi.png', happyImg: 'assets/img/family_lusi_party.png', role: 'pet' },
        ],
        cheerClip: 'fam_mom',
        animal: 'dino_rumble',
      },
      {
        bg: 'assets/img/quest_dino_3.jpg',
        narration: 'quest_dino_3',
        op: 'sub',
        token: '💎',
        cast: [
          { img: 'assets/img/trex_mascot.png', happyImg: 'assets/img/trex_happy.png', role: 'hero' },
          { img: 'assets/img/family_sasha1.png', happyImg: 'assets/img/family_sasha1_cheer.png', role: 'ally' },
          { img: 'assets/img/family_billi.png', happyImg: 'assets/img/family_billi_party.png', role: 'pet' },
        ],
        cheerClip: 'fam_sasha1',
        animal: 'dog2',
      },
      {
        bg: 'assets/img/quest_dino_4.jpg',
        narration: 'quest_dino_4',
        finale: true,
        cast: [
          { img: 'assets/img/trex_happy.png', role: 'hero' },
          { img: 'assets/img/trice_mascot.png', role: 'guest' },
          { img: 'assets/img/family_mom_cheer.png', role: 'ally' },
          { img: 'assets/img/family_dad_cheer.png', role: 'ally' },
          { img: 'assets/img/family_sasha1_cheer.png', role: 'ally' },
          { img: 'assets/img/family_chaser_jump.png', role: 'pet' },
          { img: 'assets/img/family_billi_party.png', role: 'pet' },
          { img: 'assets/img/family_lusi_party.png', role: 'pet' },
        ],
        animal: 'dino',
      },
    ],
  },
};

function makeQuestProblem(op, level) {
  const cap = level <= 1 ? 10 : level === 2 ? 14 : 18;
  let a, b, answer, spoken;
  if (op === 'sub') {
    a = 4 + Math.floor(Math.random() * Math.max(4, cap - 4));
    b = 1 + Math.floor(Math.random() * (a - 2));
    answer = a - b;
    spoken = `If you have ${a} and take away ${b}, how many are left?`;
  } else {
    a = 1 + Math.floor(Math.random() * Math.max(3, Math.floor(cap / 2)));
    b = 1 + Math.floor(Math.random() * Math.max(3, cap - a));
    answer = a + b;
    spoken = `What is ${a} plus ${b}?`;
  }
  const choices = new Set([answer]);
  while (choices.size < 4) {
    const d = Math.floor(Math.random() * 5) - 2;
    const c = Math.max(0, Math.min(25, answer + (d === 0 ? 2 : d)));
    choices.add(c);
  }
  return {
    a,
    b,
    op: op === 'sub' ? '−' : '+',
    answer,
    spoken,
    choices: Array.from(choices).sort(() => Math.random() - 0.5),
  };
}

export function renderStoryQuest(root, state, profile, { onBack, onSave, onCelebrate }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  let activeQuestId = theme.id === 'dino' ? 'dino' : 'unicorn';
  let chapterIdx = 0;
  let solved = false;
  let timers = [];

  const clearTimers = () => {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  };

  function renderChapter() {
    clearTimers();
    solved = false;
    const quest = QUESTS[activeQuestId];
    const ch = quest.chapters[chapterIdx];
    const level = (profile.skills.addition && profile.skills.addition.level) || 1;
    const prob = ch.finale ? null : makeQuestProblem(ch.op, level);

    const progressDots = quest.chapters
      .map((c, idx) => {
        const cls = idx < chapterIdx ? 'done' : idx === chapterIdx ? 'active' : '';
        return `<span class="quest-step ${cls}">${c.finale ? quest.icon : idx + 1}</span>`;
      })
      .join('<span class="quest-line"></span>');

    const castHtml = ch.cast
      .map(
        (m, idx) => `
          <img
            class="quest-actor quest-role-${m.role} ${ch.finale ? 'quest-party-dance' : 'quest-walk-in'}"
            style="animation-delay:${idx * 0.12}s;"
            src="${m.img}"
            data-happy="${m.happyImg || m.img}"
            alt=""
          />
        `
      )
      .join('');

    const visualDots = prob
      ? prob.op === '+'
        ? `${ch.token.repeat(Math.min(prob.a, 10))} <span class="quest-plus">+</span> ${ch.token.repeat(Math.min(prob.b, 10))}`
        : `${ch.token.repeat(Math.min(prob.a, 12))}`
      : '';

    root.innerHTML = `
      <div class="scene-bg quest-bg-fade" style="background-image:url('${ch.bg}');"></div>
      <div class="scene-scrim" style="background:linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.02) 45%, rgba(0,0,0,0.34) 100%);"></div>

      <header class="topbar toy-topbar">
        <div class="topbar-group">
          <button class="pill-btn toy-pill" id="q-back" aria-label="Home">🏠</button>
          <div class="star-badge toy-star" id="q-stars">⭐ ${profile.stars}</div>
        </div>
        <div class="quest-trail-bar">${progressDots}</div>
        <div class="topbar-group">
          <button class="pill-btn toy-pill" id="q-switch" aria-label="Switch Quest" title="Switch Quest">${activeQuestId === 'unicorn' ? '🦖' : '🦄'}</button>
          <button class="pill-btn toy-pill" id="q-hear" aria-label="Hear Story">🔊</button>
        </div>
      </header>

      <main class="quest-stage">
        <div class="quest-actors-row" id="q-actors">${castHtml}</div>

        ${
          ch.finale
            ? `
          <div class="quest-finale-dock">
            <div class="quest-finale-badge">${quest.icon} +5 ⭐</div>
            <div class="quest-finale-btns">
              <button type="button" class="giant-play-btn" id="q-replay" style="width:92px;height:92px;font-size:2.6rem;" aria-label="Play Again">🔁</button>
              <button type="button" class="toy-card-btn toy-bubble-btn" id="q-other" style="width:92px;height:92px;border-radius:50%;" aria-label="Other Quest">
                <span class="toy-card-emoji" style="font-size:2.6rem;">${activeQuestId === 'unicorn' ? '🦖' : '🦄'}</span>
              </button>
              <button type="button" class="toy-card-btn toy-feast-btn" id="q-done" style="width:92px;height:92px;border-radius:50%;" aria-label="Home">
                <span class="toy-card-emoji" style="font-size:2.6rem;">🏠</span>
              </button>
            </div>
          </div>
        `
            : `
          <div class="quest-puzzle-dock" id="q-dock">
            <div class="quest-eq-pill">
              <span class="quest-eq-num">${prob.a} ${prob.op} ${prob.b} = ?</span>
              <span class="quest-eq-tokens" aria-hidden="true">${visualDots}</span>
            </div>
            <div class="quest-choices">
              ${prob.choices
                .map(
                  (c) => `
                <button type="button" class="quest-choice-btn" data-val="${c}">${c}</button>
              `
                )
                .join('')}
            </div>
          </div>
        `
        }
      </main>
    `;

    // Play chapter narration + ambient animal sound!
    if (ch.finale) {
      profile.stars += 5;
      profile.totalSolved += 1;
      onSave();
      root.querySelector('#q-stars').textContent = `⭐ ${profile.stars}`;
      playSfx('levelup', state.settings.soundEnabled, { themeId: activeQuestId });
      playAnimalSound(ch.animal, state.settings.soundEnabled);
      if (onCelebrate) onCelebrate(activeQuestId);
      timers.push(
        setTimeout(() => {
          speak('', { enabled: state.settings.speechEnabled, clipId: ch.narration });
        }, 450)
      );
      root.querySelector('#q-replay').addEventListener('click', () => {
        playSfx('tap', state.settings.soundEnabled);
        chapterIdx = 0;
        renderChapter();
      });
      root.querySelector('#q-other').addEventListener('click', () => {
        playSfx('tap', state.settings.soundEnabled);
        activeQuestId = activeQuestId === 'unicorn' ? 'dino' : 'unicorn';
        chapterIdx = 0;
        renderChapter();
      });
      root.querySelector('#q-done').addEventListener('click', () => {
        clearTimers();
        stopSpeaking();
        onBack();
      });
    } else {
      playSfx('hop', state.settings.soundEnabled, { themeId: activeQuestId });
      speak('', { enabled: state.settings.speechEnabled, clipId: ch.narration });

      // After story intro finishes (~4.8s), gently read the math question aloud!
      timers.push(
        setTimeout(() => {
          if (!solved) {
            speak(prob.spoken, { enabled: state.settings.speechEnabled, character: activeQuestId });
          }
        }, 5200)
      );

      root.querySelectorAll('.quest-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (solved) return;
          const val = Number(btn.getAttribute('data-val'));
          if (val === prob.answer) {
            solved = true;
            btn.classList.add('quest-choice-right');
            profile.stars += 1;
            profile.totalSolved += 1;
            onSave();
            root.querySelector('#q-stars').textContent = `⭐ ${profile.stars}`;

            // Swap cast sprites to happy/cheering poses & leap!
            root.querySelectorAll('.quest-actor').forEach((img) => {
              const happy = img.getAttribute('data-happy');
              if (happy) img.src = happy;
              img.classList.add('quest-actor-cheer');
            });

            playSfx('correct', state.settings.soundEnabled, { themeId: activeQuestId });
            playAnimalSound(ch.animal, state.settings.soundEnabled);
            if (onCelebrate) onCelebrate(activeQuestId);

            // Family member cheers in their OWN voice!
            timers.push(
              setTimeout(() => {
                speak('', { enabled: state.settings.speechEnabled, clipId: ch.cheerClip });
              }, 320)
            );

            // Advance smoothly to next chapter!
            timers.push(
              setTimeout(() => {
                chapterIdx += 1;
                renderChapter();
              }, 2900)
            );
          } else {
            btn.classList.remove('quest-choice-shake');
            void btn.offsetWidth;
            btn.classList.add('quest-choice-shake');
            btn.disabled = true;
            playSfx('tryagain', state.settings.soundEnabled, { themeId: activeQuestId });
            speak(String(val), { enabled: state.settings.speechEnabled, character: activeQuestId });
          }
        });
      });
    }

    // Tap any actor in the scene for a fun jump + sound!
    root.querySelectorAll('.quest-actor').forEach((img) => {
      img.addEventListener('click', () => {
        img.classList.remove('quest-actor-cheer');
        void img.offsetWidth;
        img.classList.add('quest-actor-cheer');
        playAnimalSound(ch.animal || quest.mascotAnimal, state.settings.soundEnabled);
      });
    });

    root.querySelector('#q-back').addEventListener('click', () => {
      clearTimers();
      stopSpeaking();
      playSfx('tap', state.settings.soundEnabled);
      onBack();
    });

    root.querySelector('#q-switch').addEventListener('click', () => {
      clearTimers();
      stopSpeaking();
      playSfx('tap', state.settings.soundEnabled);
      activeQuestId = activeQuestId === 'unicorn' ? 'dino' : 'unicorn';
      chapterIdx = 0;
      renderChapter();
    });

    root.querySelector('#q-hear').addEventListener('click', () => {
      if (ch.finale) {
        speak('', { enabled: state.settings.speechEnabled, clipId: ch.narration });
      } else {
        speak(prob.spoken, { enabled: state.settings.speechEnabled, character: activeQuestId });
      }
    });
  }

  renderChapter();
}
