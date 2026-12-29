// Upgraded Hybrid Audio Engine:
// 1. Expressive synthesized Web Audio SFX (marimba counting scale, bubble pop, chomp, egg crack, sparkle harp!)
// 2. Hook for optional pre-generated studio character voice clips in assets/audio/<clipId>.mp3
// 3. Smarter Web Speech API narration (prefers natural/neural voices, gentle cadence, speaking indicator callback)

let audioCtx = null;

function getCtx() {
  if (!audioCtx && typeof window !== 'undefined') {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// Unlock Web Audio on the very first tap/touch on Android & iOS tablets
if (typeof window !== 'undefined') {
  const unlock = () => {
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    try {
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      /* ignore */
    }
    if (ctx.state === 'running') {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
      window.removeEventListener('click', unlock, true);
    }
  };
  window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  window.addEventListener('touchstart', unlock, { capture: true, passive: true });
  window.addEventListener('click', unlock, { capture: true, passive: true });
}

const SCALE_HZ = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51, 1396.91, 1567.98];

export function playSfx(type, enabled = true, { step = 0, themeId = 'unicorn' } = {}) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  const tone = (freq, start, dur, wave = 'sine', gainVal = 0.14) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + start);
    g.gain.setValueAtTime(0.001, now + start);
    g.gain.linearRampToValueAtTime(gainVal, now + start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.02);
  };

  if (type === 'tap') {
    tone(themeId === 'dino' ? 390 : 620, 0, 0.075, 'triangle', 0.11);
  } else if (type === 'pop') {
    // Glossy bubble pop pitch sweep!
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.06);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'count') {
    // Ascending marimba scale so counting feels musical!
    const idx = Math.max(0, Math.min(SCALE_HZ.length - 1, step));
    tone(SCALE_HZ[idx], 0, 0.18, 'triangle', 0.15);
    tone(SCALE_HZ[idx] * 2, 0.02, 0.09, 'sine', 0.06);
  } else if (type === 'chomp') {
    // Cute bite/chomp double blip + ascending ding
    tone(260, 0, 0.06, 'square', 0.06);
    tone(180, 0.055, 0.07, 'square', 0.05);
    const idx = Math.max(0, Math.min(SCALE_HZ.length - 1, step));
    tone(SCALE_HZ[idx], 0.08, 0.16, 'triangle', 0.13);
  } else if (type === 'hop') {
    tone(420, 0, 0.08, 'triangle', 0.12);
    tone(660, 0.055, 0.11, 'triangle', 0.11);
  } else if (type === 'crack') {
    // Exciting box/egg shake crack!
    tone(320 + step * 110, 0, 0.09, 'triangle', 0.14);
    tone(480 + step * 130, 0.05, 0.12, 'sine', 0.12);
  } else if (type === 'correct') {
    if (themeId === 'unicorn') {
      // Sparkling unicorn harp arpeggio
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((n, i) =>
        tone(n, i * 0.065, 0.34, 'sine', 0.13)
      );
    } else {
      // Joyful Dino Valley bouncy fanfare
      tone(293.66, 0, 0.12, 'triangle', 0.16);
      tone(392.0, 0.09, 0.14, 'triangle', 0.16);
      tone(523.25, 0.19, 0.24, 'triangle', 0.17);
      tone(659.25, 0.29, 0.36, 'sine', 0.15);
    }
  } else if (type === 'levelup') {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, i) => tone(n, i * 0.075, 0.42, 'triangle', 0.14));
  } else if (type === 'tryagain') {
    // Gentle friendly boop — never harsh!
    tone(340, 0, 0.14, 'sine', 0.1);
    tone(295, 0.12, 0.2, 'sine', 0.09);
  } else if (type === 'sticker') {
    tone(698.46, 0, 0.1, 'sine', 0.12);
    tone(987.77, 0.07, 0.22, 'triangle', 0.13);
  }
}

let cachedVoices = [];
function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  cachedVoices = window.speechSynthesis.getVoices() || [];
  return cachedVoices;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function pickVoice(character = 'unicorn') {
  const voices = cachedVoices.length ? cachedVoices : loadVoices();
  const en = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
  if (!en.length) return null;

  const natural = en.filter((v) =>
    /natural|neural|premium|enhanced|samantha|ava|allison|aria|jenny|zira|karen|moira|tessa|google us english|google uk english/i.test(
      v.name
    )
  );
  const pool = natural.length ? natural : en.filter((v) => !/espeak|festival|flite/i.test(v.name));
  const best = pool.length ? pool : en;

  if (character === 'dad') {
    return best.find((v) => /daniel|andrew|guy|david|alex|male|google uk english male/i.test(v.name)) || best[0];
  }
  return best.find((v) => /aria|jenny|ava|samantha|karen|moira|tessa|google us english/i.test(v.name)) || best[0];
}

const CLIP_CACHE = new Map();
export function registerAudioClips(clipIds = []) {
  for (const id of clipIds) CLIP_CACHE.set(id, true);
}

const ANIMAL_FILES = {
  dog1: 'sfx_dog_1',
  dog2: 'sfx_dog_2',
  dog3: 'sfx_dog_3',
  unicorn: 'sfx_unicorn',
  dino: 'sfx_dino',
  dino_rumble: 'sfx_dino_rumble',
};

const BUFFER_CACHE = new Map();
const PENDING_LOADS = new Map();

async function loadAudioBuffer(clipName) {
  if (BUFFER_CACHE.has(clipName)) return BUFFER_CACHE.get(clipName);
  if (PENDING_LOADS.has(clipName)) return PENDING_LOADS.get(clipName);

  const ctx = getCtx();
  if (!ctx) return null;

  const p = fetch(`assets/audio/${clipName}.mp3`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((arr) => ctx.decodeAudioData(arr))
    .then((decoded) => {
      BUFFER_CACHE.set(clipName, decoded);
      PENDING_LOADS.delete(clipName);
      return decoded;
    })
    .catch((err) => {
      PENDING_LOADS.delete(clipName);
      throw err;
    });

  PENDING_LOADS.set(clipName, p);
  return p;
}

let activeAnimalSource = null;
export function playAnimalSound(kind, enabled = true) {
  if (!enabled) return;
  const file = ANIMAL_FILES[kind];
  if (!file) return;
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  loadAudioBuffer(file)
    .then((buffer) => {
      if (!buffer) return;
      if (activeAnimalSource) {
        try { activeAnimalSource.stop(); } catch { /* ignore */ }
      }
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = buffer;
      gain.gain.value = 0.85;
      src.connect(gain);
      gain.connect(ctx.destination);
      activeAnimalSource = src;
      src.onended = () => {
        if (activeAnimalSource === src) activeAnimalSource = null;
      };
      src.start(0);
    })
    .catch(() => {});
}

let speakingCallback = null;
export function setSpeakingListener(fn) {
  speakingCallback = fn;
}

function emitSpeaking(isSpeaking) {
  if (typeof speakingCallback === 'function') speakingCallback(isSpeaking);
}

// Smart matcher: maps EVERY app speech line to our 125 studio neural TTS MP3s (single clip or seamless sequence).
// NEVER falls back to robotic browser speechSynthesis!
function numClip(n) {
  const v = Number(n);
  return Number.isInteger(v) && v >= 0 && v <= 30 ? `num_${v}` : null;
}

function matchNeuralSequence(text, character = 'unicorn') {
  if (!text) return null;
  const raw = String(text).trim();
  const low = raw.toLowerCase().replace(/[!?.,'"]/g, '').replace(/\s+/g, ' ').trim();

  // 1. Standalone number 0..30 (e.g. "7", "Number 7!", "7!")
  const numMatch = low.match(/^(?:number )?(\d{1,2})$/);
  if (numMatch && numClip(numMatch[1])) return [numClip(numMatch[1])];

  // 2. Dynamic Math Equations (chained neural clips!)
  // "What is 4 plus 3?"
  let m = low.match(/^what is (\d{1,2}) plus (\d{1,2})$/);
  if (m && numClip(m[1]) && numClip(m[2])) return ['q_what_is', numClip(m[1]), 'word_plus', numClip(m[2])];

  // "If you have 8 and take away 3, how many are left?"
  m = low.match(/have (\d{1,2}) and take away (\d{1,2})/);
  if (m && numClip(m[1]) && numClip(m[2])) return [numClip(m[1]), 'word_take_away', numClip(m[2]), 'q_how_many_left'];

  // "4 plus what number makes 10?" / "4 plus how many more makes 10?"
  m = low.match(/^(\d{1,2}) plus (?:what number|how many more) makes (\d{1,2})$/);
  if (m && numClip(m[1]) && numClip(m[2])) return [numClip(m[1]), 'word_plus', 'q_what_makes', numClip(m[2])];

  // "What number plus 3 makes 9?"
  m = low.match(/^what number plus (\d{1,2}) makes (\d{1,2})$/);
  if (m && numClip(m[1]) && numClip(m[2])) return ['q_what_plus', numClip(m[1]), 'word_makes', numClip(m[2])];

  // "Which side is bigger, 5, or 8?"
  m = low.match(/which side is bigger (\d{1,2}) or (\d{1,2})/);
  if (m && numClip(m[1]) && numClip(m[2])) return ['q_which_bigger', numClip(m[1]), 'word_or', numClip(m[2])];

  // "To build a bridge of 10, we have 4..."
  m = low.match(/bridge of (\d{1,2}) we have (\d{1,2})/);
  if (m && numClip(m[1]) && numClip(m[2])) return ['prompt_bridge', numClip(m[2]), 'word_plus', 'q_what_makes', numClip(m[1])];

  // "Count by 2s! 2, 4, 6 — what number comes next?"
  m = low.match(/count by \d+s (\d{1,2}) (\d{1,2}) (\d{1,2})/);
  if (m && numClip(m[1]) && numClip(m[2]) && numClip(m[3])) {
    return ['q_count_by', numClip(m[1]), numClip(m[2]), numClip(m[3]), 'q_what_next'];
  }

  // "Balanced! 3 plus 4 equals 7!"
  m = low.match(/balanced (\d{1,2}) plus (\d{1,2}) equals (\d{1,2})/);
  if (m && numClip(m[1]) && numClip(m[2]) && numClip(m[3])) {
    return ['scale_balanced', numClip(m[1]), 'word_plus', numClip(m[2]), 'word_equals', numClip(m[3])];
  }

  // "Match! 3 + 4 equals 7!"
  m = raw.toLowerCase().match(/match!\s*(\d{1,2})\s*\+\s*(\d{1,2})\s*equals\s*(\d{1,2})/);
  if (m && numClip(m[1]) && numClip(m[2]) && numClip(m[3])) {
    return ['match_yay', numClip(m[1]), 'word_plus', numClip(m[2]), 'word_equals', numClip(m[3])];
  }

  // "Pop the falling stars that add up to 7!"
  m = low.match(/add up to (\d{1,2})/);
  if (m && numClip(m[1])) return ['q_pop_make', numClip(m[1])];

  // "Let's trace the number 5!"
  m = low.match(/trace the number (\d{1,2})/);
  if (m && numClip(m[1])) return ['prompt_trace', numClip(m[1])];

  // 3. Greetings & Welcomes
  if (low.includes('unicorn castle') && low.includes('naomi')) return ['greet_naomi'];
  if (low.includes('dino valley') && low.includes('nina')) return ['greet_nina'];
  if (low.includes('mom loves you')) return ['greet_mom'];
  if (low.includes('dad is cheering')) return ['greet_dad'];
  if (low.includes('woof') || low.includes('arf') || low.includes('bark')) return ['greet_dog'];

  // 4. World Hotspots & Flyers
  if (low.includes('rainbow shower') || low.includes('make a wish')) return ['hotspot_uni'];
  if (low.includes('sunny skies')) return ['hotspot_dino'];
  if (low.includes('sparkle') || low.includes('glitter') || low.includes('flutter') || low.includes('twinkle')) {
    return [Math.random() < 0.5 ? 'flyer_uni_1' : 'flyer_uni_2'];
  }
  if (low.includes('roar') || low.includes('stomp') || low.includes('dino') || low.includes('soar')) {
    return [Math.random() < 0.5 ? 'flyer_dino_1' : 'flyer_dino_2'];
  }

  // 5. Praise & Encouragements
  if (low.includes('yay you did it')) return ['praise_0'];
  if (low.includes('super smart')) return ['praise_1'];
  if (low.includes('woohoo amazing math')) return ['praise_2'];
  if (low.includes('math superstar')) return ['praise_3'];
  if (low.includes('knew you could do it')) return ['praise_4'];
  if (low.includes('big cheer')) return ['praise_5'];
  if (low.includes('almost') && low.includes('count together')) return ['enc_0'];
  if (low.includes('good try') && low.includes('hint')) return ['enc_1'];
  if (low.includes('so close')) return ['enc_2'];
  if (low.includes('mistakes help')) return ['enc_3'];

  // 6. Level-ups & Mini-games
  if (low.includes('level') && low.includes('naomi')) return ['levelup_naomi'];
  if (low.includes('level') && low.includes('nina')) return ['levelup_nina'];
  if (low.includes('won the race') && low.includes('naomi')) return ['race_win_naomi'];
  if (low.includes('won the race') && low.includes('nina')) return ['race_win_nina'];
  if (low.includes('matched every single pair') && low.includes('naomi')) return ['match_all_naomi'];
  if (low.includes('matched every single pair') && low.includes('nina')) return ['match_all_nina'];
  if (low.startsWith('match')) return ['match_yay'];
  if (low.includes('zoom go go go')) return ['race_zoom'];
  if (low.includes('too heavy')) return ['scale_heavy'];
  if (low.includes('too light')) return ['scale_light'];
  if (low.includes('balanced')) return ['scale_balanced'];
  if (low.includes('you unlocked')) return ['q_unlocked'];
  if (low.includes('more stars')) return ['q_need_more_stars'];

  // 7. Pet Room
  if (low.includes('earn stars for treats')) return ['pet_need_stars'];
  if (low.includes('yum thank you naomi')) return ['pet_yum_naomi'];
  if (low.includes('yum thank you nina')) return ['pet_yum_nina'];
  if (low.includes('sparkly and clean')) return ['pet_clean'];
  if (low.includes('best math buddy') && low.includes('naomi')) return ['pet_love_naomi'];
  if (low.includes('best math buddy') && low.includes('nina')) return ['pet_love_nina'];
  if (low.includes('sweet dreams sparkle')) return ['pet_sleep_sparkle'];
  if (low.includes('sweet dreams rexy')) return ['pet_sleep_rexy'];

  // 8. Shapes & Even/Odd
  for (const sh of ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'rectangle', 'oval', 'pentagon', 'hexagon']) {
    if (low === sh) return [`shape_${sh}`];
  }
  if (low === 'even') return ['word_even'];
  if (low === 'odd') return ['word_odd'];

  // 9. Family Cheers
  if (low.includes('proud of you') || low.includes('big hug')) return ['cheer_mom'];
  if (low.includes('math genius') || low.includes('high five')) return ['cheer_dad'];
  if (low.includes('grandma') || low.includes('bravo') || low.includes('big love')) return ['cheer_grandma'];
  if (low.includes('grandpa') || low.includes('clap clap')) return ['cheer_grandpa'];
  if (low.includes('new jersey') || low.includes('you rock') || low.includes('awesome math') || low.includes('yay from')) return ['cheer_family'];

  // 10. Game Prompts & Hints
  if (low.includes('what is its name')) return ['q_shape_name'];
  if (low.includes('straight sides') || low.includes('how many sides')) return ['q_shape_sides'];
  if (low.includes('half-past') || low.includes('half past')) return ['q_hint_clock_half'];
  if (low.includes('o-clock') || low.includes('oclock')) return ['q_hint_clock_oclock'];
  if (low.includes('two rows') || low.includes('one extra means odd')) return ['q_hint_oddeven'];
  if (low.includes('rhythm')) return ['q_hint_pattern'];
  if (low.includes('clock') || low.includes('what time')) return ['prompt_clock'];
  if (low.includes('pattern') || low.includes('comes next')) return ['prompt_pattern'];
  if (low.includes('buddies') || low.includes('partner') || low.includes('even or odd')) return ['prompt_oddeven'];
  if (low.includes('ten frame') || low.includes('make 10') || low.includes('make ten') || low.includes('how many') && low.includes('flash')) return ['prompt_ten'];
  if (low.includes('which side') || low.includes('which') && (low.includes('bigger') || low.includes('more'))) return ['prompt_bigger'];
  if (low.includes('bridge')) return ['prompt_bridge'];
  if (low.includes('skip count') || low.includes('count by')) return ['prompt_skip'];
  if (low.includes('mystery') || low.includes('missing number')) return ['prompt_mystery'];
  if (low.includes('take away') || low.includes('how many are left')) return ['prompt_sub'];
  if (low.includes('how many altogether') || low.includes('put') && low.includes('together')) return ['prompt_add'];
  if (low.includes('count') || low.includes('hop back') || low.includes('start at')) return ['q_hint_count'];
  if (low.includes('you traced')) return [low.includes('naomi') ? 'yay_naomi' : 'yay_nina'];
  if (low.includes('naomi') && (low.includes('yay') || low.includes('woohoo') || low.includes('hooray'))) return ['yay_naomi'];
  if (low.includes('nina') && (low.includes('yay') || low.includes('woohoo') || low.includes('hooray'))) return ['yay_nina'];

  // Story problems / other prompts -> friendly neural cue instead of robot voice
  if (raw.length > 35 && /\d/.test(raw)) return ['q_story_listen'];
  if (character === 'dad') return ['cheer_dad'];
  if (character === 'mom') return ['cheer_mom'];
  return null;
}

let activeVoiceSource = null;
let voiceSeq = 0;
let lastCountSpeechAt = 0;

async function playClipSequence(clipIds, mySeq, interrupt) {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  emitSpeaking(true);
  try {
    // Pre-fetch all clips in sequence in parallel so transitions are gapless!
    const buffers = await Promise.all(clipIds.map((id) => loadAudioBuffer(id).catch(() => null)));
    for (const buf of buffers) {
      if (interrupt && mySeq !== voiceSeq) return;
      if (!buf) continue;
      if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
      await new Promise((resolve) => {
        if (interrupt && mySeq !== voiceSeq) { resolve(); return; }
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = buf;
        gain.gain.value = 1.0;
        src.connect(gain);
        gain.connect(ctx.destination);
        activeVoiceSource = src;
        src.onended = () => {
          if (activeVoiceSource === src) activeVoiceSource = null;
          resolve();
        };
        src.start(0);
      });
    }
  } finally {
    if (mySeq === voiceSeq) emitSpeaking(false);
  }
}

export function speak(text, { enabled = true, character = 'unicorn', clipId = null, interrupt = true, isCount = false } = {}) {
  if (!enabled || !text) return;

  // Debounce rapid counting taps so audio never sounds choppy
  if (isCount) {
    const now = performance.now();
    if (now - lastCountSpeechAt < 220) return;
    lastCountSpeechAt = now;
  }

  const seq = (clipId && CLIP_CACHE.get(clipId) === true) ? [clipId] : matchNeuralSequence(text, character);
  if (seq && seq.length) {
    const mySeq = ++voiceSeq;
    if (interrupt && activeVoiceSource) {
      try { activeVoiceSource.stop(); } catch { /* ignore */ }
      activeVoiceSource = null;
    }
    playClipSequence(seq, mySeq, interrupt);
    return;
  }

  // Never play ugly robotic browser speechSynthesis — play a cute melodic chirp instead!
  playCharacterChirp(character, true);
}

export function stopSpeaking() {
  voiceSeq += 1;
  if (activeVoiceSource) {
    try { activeVoiceSource.stop(); } catch { /* ignore */ }
    activeVoiceSource = null;
  }
  emitSpeaking(false);
}

function speakViaWebSpeech(text, character = 'unicorn', interrupt = true) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (interrupt) window.speechSynthesis.cancel();

  const utter = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(character);
  if (voice) utter.voice = voice;

  if (character === 'unicorn' || character === 'princess') {
    utter.pitch = 1.1;
    utter.rate = 0.98;
  } else if (character === 'dino') {
    utter.pitch = 1.0;
    utter.rate = 0.96;
  } else if (character === 'dad') {
    utter.pitch = 0.94;
    utter.rate = 0.98;
  } else {
    utter.pitch = 1.04;
    utter.rate = 0.98;
  }

  utter.volume = 1;
  utter.onstart = () => emitSpeaking(true);
  utter.onend = () => emitSpeaking(false);
  utter.onerror = () => emitSpeaking(false);
  window.speechSynthesis.speak(utter);
}

export function isVoiceInputSupported() {
  return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
}

// Animal Crossing / Duolingo style expressive melodic character chirps (0 KB, zero robot feel!)
export function playCharacterChirp(character = 'unicorn', enabled = true) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const base = character === 'dino' ? 280 : character === 'dad' ? 220 : 540;
  const notes = [0, 2, 4, 7, 5].map((s) => base * Math.pow(2, s / 12));
  const now = ctx.currentTime;
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = character === 'dino' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.055);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + i * 0.055 + 0.045);
    g.gain.setValueAtTime(0.001, now + i * 0.055);
    g.gain.linearRampToValueAtTime(0.09, now + i * 0.055 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.065);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + i * 0.055);
    osc.stop(now + i * 0.055 + 0.07);
  });
}

// Warm Polyphonic Storybook Music Box (melody + gentle harmony pad — zero KB, 100% offline!)
let musicTimer = null;
let musicStep = 0;
const CHORDS_UNI = [
  [523.25, 329.63],
  [659.25, 392.0],
  [783.99, 440.0],
  [1046.5, 523.25],
  [783.99, 440.0],
  [659.25, 392.0],
  [587.33, 349.23],
  [783.99, 392.0],
];
const CHORDS_DINO = [
  [392.0, 246.94],
  [493.88, 293.66],
  [587.33, 329.63],
  [783.99, 392.0],
  [659.25, 329.63],
  [587.33, 293.66],
  [493.88, 246.94],
  [523.25, 261.63],
];

export function setMusicPlaying(on, themeId = 'unicorn') {
  clearInterval(musicTimer);
  musicTimer = null;
  if (!on) return;
  const chords = themeId === 'dino' ? CHORDS_DINO : CHORDS_UNI;
  musicTimer = setInterval(() => {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const [lead, pad] = chords[musicStep % chords.length];
    musicStep += 1;

    // Gentle music-box bell lead
    const o1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(lead, now);
    g1.gain.setValueAtTime(0.0005, now);
    g1.gain.linearRampToValueAtTime(0.022, now + 0.03);
    g1.gain.exponentialRampToValueAtTime(0.0005, now + 0.78);
    o1.connect(g1);
    g1.connect(ctx.destination);
    o1.start(now);
    o1.stop(now + 0.82);

    // Warm soft sine harmony pad
    const o2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(pad, now);
    g2.gain.setValueAtTime(0.0004, now);
    g2.gain.linearRampToValueAtTime(0.015, now + 0.08);
    g2.gain.exponentialRampToValueAtTime(0.0004, now + 0.9);
    o2.connect(g2);
    g2.connect(ctx.destination);
    o2.start(now);
    o2.stop(now + 0.95);
  }, 600);
}
