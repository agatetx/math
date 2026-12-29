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

let speakingCallback = null;
export function setSpeakingListener(fn) {
  speakingCallback = fn;
}

function emitSpeaking(isSpeaking) {
  if (typeof speakingCallback === 'function') speakingCallback(isSpeaking);
}

let lastCountSpeechAt = 0;

export function speak(text, { enabled = true, character = 'unicorn', clipId = null, interrupt = true, isCount = false } = {}) {
  if (!enabled || !text) return;

  // Debounce rapid counting taps so Web Speech never sounds choppy
  if (isCount) {
    const now = performance.now();
    if (now - lastCountSpeechAt < 260) return;
    lastCountSpeechAt = now;
  }

  if (clipId && CLIP_CACHE.get(clipId) === true) {
    const audio = new Audio(`assets/audio/${clipId}.mp3`);
    emitSpeaking(true);
    audio.onended = () => emitSpeaking(false);
    audio.play().catch(() => speakViaWebSpeech(text, character, interrupt));
    return;
  }

  speakViaWebSpeech(text, character, interrupt);
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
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
