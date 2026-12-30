import { SKILLS, FAMILY_CAST_DEFAULTS } from './config.js';

const STORAGE_KEY = 'magic_math_friends_state_v1';

function makeDefaultSkills() {
  const skills = {};
  for (const s of SKILLS) {
    skills[s.id] = {
      level: 1,
      streak: 0,
      wrongStreak: 0,
      correctTotal: 0,
      attemptedTotal: 0,
      mastered: false,
    };
  }
  return skills;
}

function makeDefaultProfile({ id, name, theme, avatar }) {
  return {
    id,
    name,
    theme,
    avatar,
    stars: 6, // Start with a few welcome stars so they can place a family sticker quickly!
    totalSolved: 0,
    bestStreak: 0,
    currentStreak: 0,
    gardenDays: [],
    customStickers: [],
    skills: makeDefaultSkills(),
    unlockedStickers:
      theme === 'unicorn'
        ? ['mascot_unicorn', 'emoji_star', 'deco_rainbow']
        : ['mascot_trex', 'emoji_star', 'deco_egg'],
    placedStickers:
      theme === 'unicorn'
        ? [
            { uid: 'init-1', stickerId: 'mascot_unicorn', x: 26, y: 68, scale: 1.15 },
            { uid: 'init-2', stickerId: 'deco_rainbow', x: 74, y: 26, scale: 1.0 },
          ]
        : [
            { uid: 'init-1', stickerId: 'mascot_trex', x: 28, y: 68, scale: 1.15 },
            { uid: 'init-2', stickerId: 'deco_egg', x: 72, y: 72, scale: 0.95 },
          ],
    lastPlayedAt: null,
  };
}

export function getDefaultState() {
  return {
    version: 1,
    activeProfileId: 'naomi',
    settings: {
      speechEnabled: true,
      soundEnabled: true,
      lightweightMode: false,
      familyNames: {
        dad: FAMILY_CAST_DEFAULTS.dad.name,
        mom: FAMILY_CAST_DEFAULTS.mom.name,
        dog1: FAMILY_CAST_DEFAULTS.dog1.name,
        dog2: FAMILY_CAST_DEFAULTS.dog2.name,
      },
      // Hook for optional push-to-talk voice input in v2
      voiceInputEnabled: false,
    },
    profiles: [
      makeDefaultProfile({
        id: 'naomi',
        name: 'Naomi',
        theme: 'unicorn',
        avatar: 'assets/img/unicorn_mascot.png',
      }),
      makeDefaultProfile({
        id: 'nina',
        name: 'Nina',
        theme: 'dino',
        avatar: 'assets/img/trex_mascot.png',
      }),
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      return getDefaultState();
    }
    const defaults = getDefaultState();
    parsed.settings = {
      ...defaults.settings,
      ...(parsed.settings || {}),
      familyNames: {
        ...defaults.settings.familyNames,
        ...((parsed.settings && parsed.settings.familyNames) || {}),
      },
    };
    for (const p of parsed.profiles) {
      p.skills = { ...makeDefaultSkills(), ...(p.skills || {}) };
      p.unlockedStickers = Array.isArray(p.unlockedStickers) ? p.unlockedStickers : ['emoji_star'];
      p.placedStickers = Array.isArray(p.placedStickers) ? p.placedStickers : [];
      p.gardenDays = Array.isArray(p.gardenDays) ? p.gardenDays : [];
      p.customStickers = Array.isArray(p.customStickers) ? p.customStickers : [];
    }
    return parsed;
  } catch {
    return getDefaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.warn('Could not save state (storage may be full):', err);
    if (typeof window !== 'undefined' && err && err.name === 'QuotaExceededError') {
      window.dispatchEvent(new CustomEvent('mmf-storage-full'));
    }
    return false;
  }
}

export function getActiveProfile(state) {
  return state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0];
}

export function addProfile(state, { name, theme }) {
  const cleanName = (name || 'Friend').trim().slice(0, 20) || 'Friend';
  const id = 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const profile = makeDefaultProfile({
    id,
    name: cleanName,
    theme: theme === 'dino' ? 'dino' : 'unicorn',
    avatar: theme === 'dino' ? 'assets/img/trex_mascot.png' : 'assets/img/unicorn_mascot.png',
  });
  state.profiles.push(profile);
  saveState(state);
  return profile;
}

export function resetProfile(state, profileId) {
  const idx = state.profiles.findIndex((p) => p.id === profileId);
  if (idx === -1) return;
  const old = state.profiles[idx];
  state.profiles[idx] = makeDefaultProfile({
    id: old.id,
    name: old.name,
    theme: old.theme,
    avatar: old.avatar,
  });
  saveState(state);
}

export function exportBackup(state) {
  return JSON.stringify(state, null, 2);
}

export function importBackup(jsonStr) {
  const parsed = JSON.parse(jsonStr);
  if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
    throw new Error('Invalid backup file.');
  }
  saveState(parsed);
  return loadState();
}
