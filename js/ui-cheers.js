import { THEMES } from './config.js';
import { playSfx, speak, playAnimalSound } from './audio.js';

export function renderFamilyCheers(root, state, profile, { onBack }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const fn = state.settings.familyNames;

  const cast = [
    { name: fn.mom || 'Mom', img: 'assets/img/family_mom_cheer.png', line: (n) => `I am so proud of you, ${n}! Big hug!`, voice: 'mom', clipId: 'fam_mom' },
    { name: fn.dad || 'Dad', img: 'assets/img/family_dad_cheer.png', line: (n) => `High five ${n}! You are a math genius!`, voice: 'dad', clipId: 'fam_dad' },
    { name: fn.dog1 || 'Tsocha', img: 'assets/img/family_tsocha_jump.png', line: () => 'Woof woof! Good job!', voice: 'unicorn', animal: 'dog1', clipId: 'greet_dog' },
    { name: 'Billi', img: 'assets/img/family_billi_party.png', line: () => 'Arf arf! Tail wag cheer!', voice: 'dino', animal: 'dog2', clipId: 'greet_dog' },
    { name: 'Chaser', img: 'assets/img/family_chaser_jump.png', line: () => 'Bark bark! Yay!', voice: 'dino', animal: 'dog1', clipId: 'greet_dog' },
    { name: 'Lusi', img: 'assets/img/family_lusi_party.png', line: () => 'Woof! Party time!', voice: 'unicorn', animal: 'dog3', clipId: 'greet_dog' },
    { name: 'Grandma Helen', img: 'assets/img/family_helen_clap.png', line: (n) => `Bravo ${n}! So smart!`, voice: 'mom', clipId: 'fam_helen' },
    { name: 'Grandma Rita', img: 'assets/img/family_rita_heart.png', line: (n) => `Sending big love to ${n}!`, voice: 'mom', clipId: 'fam_rita' },
    { name: 'Grandpa Sasha', img: 'assets/img/family_sasha1_cheer.png', line: (n) => `Way to go, superstar ${n}!`, voice: 'dad', clipId: 'fam_sasha1' },
    { name: 'Saba Sasha', img: 'assets/img/family_sasha2_clap.png', line: (n) => `Clap clap clap for ${n}!`, voice: 'dad', clipId: 'fam_sasha2' },
    { name: 'Aunt Anat', img: 'assets/img/family_anat_cheer.png', line: (n) => `You rock, ${n}!`, voice: 'mom', clipId: 'fam_anat' },
    { name: 'Aunt Masha', img: 'assets/img/family_masha_cheer.png', line: (n) => `Big cheers from New Jersey, ${n}!`, voice: 'mom', clipId: 'fam_masha' },
    { name: 'Uncle Avi', img: 'assets/img/family_avi_cheer.png', line: (n) => `Boom! Awesome math, ${n}!`, voice: 'dad', clipId: 'fam_avi' },
    { name: 'Lian', img: 'assets/img/family_lian_cheer.png', line: (n) => `Yay ${n}! Let us play!`, voice: 'unicorn', clipId: 'fam_lian' },
    { name: 'Danik', img: 'assets/img/family_danik_cheer.png', line: (n) => `Go ${n}! You got this!`, voice: 'dino', clipId: 'fam_danik' },
    { name: 'Pikachu', img: 'assets/img/mascot_pikachu.png', line: () => 'Pika! Pika! Chuuu!', voice: 'unicorn', clipId: 'fam_pikachu' },
    { name: 'Baby Shark', img: 'assets/img/mascot_babyshark.png', line: () => 'Baby Shark, doo doo doo!', voice: 'unicorn', clipId: 'fam_babyshark' },
    { name: 'Skye', img: 'assets/img/mascot_skye.png', line: () => "This pup's gotta fly!", voice: 'unicorn', animal: 'dog1', clipId: 'fam_skye' },
    { name: 'Chase', img: 'assets/img/mascot_chase.png', line: () => 'Chase is on the case!', voice: 'dino', animal: 'dog2', clipId: 'fam_chase' },
  ];

  root.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <div class="scene-scrim"></div>
    <header class="topbar">
      <div class="topbar-group">
        <button class="icon-btn" id="ch-back" aria-label="Home">🏠</button>
      </div>
    </header>
    <main class="screen screen-enter" style="align-items:center;">
      <div class="game-card" style="width:100%;max-width:860px;">
        <div class="cheer-grid">
          ${cast
            .map(
              (c, i) => `
            <button type="button" class="cheer-card" data-idx="${i}" aria-label="${c.name}">
              <img src="${c.img}" alt="${c.name}" />
            </button>`
            )
            .join('')}
        </div>
      </div>
    </main>
  `;

  root.querySelector('#ch-back').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    onBack();
  });

  root.querySelectorAll('.cheer-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-idx'));
      const c = cast[idx];
      const msg = c.line(profile.name);
      btn.classList.remove('cheer-bounce');
      void btn.offsetWidth;
      btn.classList.add('cheer-bounce');
      if (c.animal) {
        playAnimalSound(c.animal, state.settings.soundEnabled);
      } else {
        playSfx('correct', state.settings.soundEnabled, { themeId: theme.id });
      }
      speak(msg, { enabled: state.settings.speechEnabled, character: c.voice, clipId: c.clipId });
    });
  });
}
