// v70 — 10 COMPLETELY SEPARATE 3D FAIRYTALE QUESTS POWERED BY THREE.JS!
// Each quest has its own distinct 3D world atmosphere, lighting, road, custom 3D scenery props,
// unique 3-stage interactive setpiece sequence (from 6 modular 3D mechanics), custom 3D finale prop,
// starring cast, fairytale Narrator story, and visual 10-Quest Storybook Picker!

import * as THREE from './lib/three.module.min.js';
import { THEMES } from './config.js';
import { playSfx, speak, stopSpeaking, playAnimalSound } from './audio.js';
import {
  makePBRMaterial, getSoftCloudTexture, placeRealModel,
  buildRealCastleGate3D, buildRealSummitLandmark3D,
  populateRichRoadsideProp, populateRealForegroundFoliage,
  buildCrystalCluster3D,
} from './world-assets-3d.js';

const QUESTS_10 = [
  // ==================== UNICORN CASTLE REALM (q1..q5) ====================
  {
    id: 'q1', realm: 'unicorn', icon: '👑',
    cardBg: 'linear-gradient(135deg, #fda4af, #fbbf24)',
    starImg: 'assets/img/unicorn_mascot.png',
    heroIdle: 'assets/img/unicorn_mascot.png', heroHappy: 'assets/img/unicorn_happy.png', heroAnimal: 'unicorn',
    skyPano: 'assets/img/world_pano_unicorn.jpg', groundTex: 'assets/img/tex_meadow_uni.jpg',
    skyTint: 0xffe4e6, fogHex: 0xfde2e4, sunHex: 0xfff1c9,
    grassTint: 0xbef264, hillHex: 0x86efac, roadHex: 0xf5e1ff, curbHex: 0xf59e0b, lanternHex: 0xfef08a,
    propStyle: 'dawn_arches', finaleKind: 'crown',
    stages: [
      { kind: 'bridge', op: 'add', icon: '🌟', subIcon: '✨', colorHex: 0xfbbf24, riverHex: 0x38bdf8 },
      { kind: 'gate', op: 'sub', icon: '🔒', subIcon: '☀️', colorHex: 0xec4899 },
      { kind: 'tower_stairs', op: 'add', icon: '⭐', subIcon: '✨', colorHex: 0xfacc15 },
    ],
    npcs: [
      { z: -15, x: 2.3, img: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'unicorn', h: 3.5, joins: false },
      { z: -26, x: -2.4, img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog1', h: 2.1, joins: true },
      { z: -66, x: 2.4, img: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'unicorn', h: 3.7, joins: false },
    ],
    rescues: [
      { img: 'assets/img/cutout_family_dog_tsocha.png', clip: 'greet_dog', animal: 'dog1', item: '🌟', h: 1.9 },
      { img: 'assets/img/cutout_family_billi.png', clip: 'greet_dog', animal: 'dog2', item: '🔑', h: 1.9 },
      { img: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'unicorn', item: '👑', h: 3.5 },
    ],
  },
  {
    id: 'q2', realm: 'unicorn', icon: '🍭',
    cardBg: 'linear-gradient(135deg, #38bdf8, #f472b6)',
    starImg: 'assets/img/mascot_skye.png',
    heroIdle: 'assets/img/unicorn_mascot.png', heroHappy: 'assets/img/unicorn_happy.png', heroAnimal: 'unicorn',
    skyPano: 'assets/img/world_pano_unicorn.jpg', groundTex: 'assets/img/tex_meadow_uni.jpg',
    skyTint: 0xe0f2fe, fogHex: 0xfce7f3, sunHex: 0xffffff,
    grassTint: 0xf9a8d4, hillHex: 0x93c5fd, roadHex: 0xfff1f2, curbHex: 0xec4899, lanternHex: 0xf472b6,
    propStyle: 'lollipops', finaleKind: 'cake',
    stages: [
      { kind: 'magic_cauldron', op: 'add', icon: '🌈', subIcon: '✨', colorHex: 0x38bdf8 },
      { kind: 'clear_blocker', op: 'sub', icon: '🍡', subIcon: '💨', colorHex: 0xf9a8d4, blockerShape: 'marshmallow' },
      { kind: 'bridge', op: 'add', icon: '☁️', subIcon: '✨', colorHex: 0xf472b6, riverHex: 0xa5f3fc },
    ],
    npcs: [
      { z: -15, x: -2.3, img: 'assets/img/cutout_family_dog_tsocha.png', clip: 'greet_dog', animal: 'dog1', h: 1.9, joins: true },
      { z: -28, x: 2.4, img: 'assets/img/fullbody_helen.png', clip: 'fam_helen', animal: 'unicorn', h: 3.4, joins: false },
      { z: -66, x: -2.3, img: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'unicorn', h: 2.1, joins: true },
    ],
    rescues: [
      { img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog1', item: '🌈', h: 2.1 },
      { img: 'assets/img/cutout_family_billi.png', clip: 'greet_dog', animal: 'dog2', item: '🍭', h: 1.9 },
      { img: 'assets/img/fullbody_helen.png', clip: 'fam_helen', animal: 'unicorn', item: '🎂', h: 3.4 },
    ],
  },
  {
    id: 'q3', realm: 'unicorn', icon: '🦴',
    cardBg: 'linear-gradient(135deg, #fde047, #4ade80)',
    starImg: 'assets/img/cutout_family_dog_tsocha.png',
    heroIdle: 'assets/img/unicorn_mascot.png', heroHappy: 'assets/img/unicorn_happy.png', heroAnimal: 'dog1',
    skyPano: 'assets/img/world_pano_unicorn.jpg', groundTex: 'assets/img/tex_meadow_uni.jpg',
    skyTint: 0xfef9c3, fogHex: 0xecfccb, sunHex: 0xfef08a,
    grassTint: 0x86efac, hillHex: 0x4ade80, roadHex: 0xfde68a, curbHex: 0xb45309, lanternHex: 0xfacc15,
    propStyle: 'sunflowers', finaleKind: 'bone',
    stages: [
      { kind: 'feed_friend', op: 'add', icon: '🦴', subIcon: '❤️', colorHex: 0xf59e0b, friendImg: 'assets/img/cutout_family_dog_tsocha.png' },
      { kind: 'clear_blocker', op: 'sub', icon: '🐿️', subIcon: '💨', colorHex: 0xd97706, blockerShape: 'sprite' },
      { kind: 'magic_cauldron', op: 'add', icon: '🥕', subIcon: '❤️', colorHex: 0xf97316 },
    ],
    npcs: [
      { z: -15, x: 2.3, img: 'assets/img/cutout_family_chaser.png', clip: 'greet_dog', animal: 'dog1', h: 1.9, joins: true },
      { z: -28, x: -2.3, img: 'assets/img/cutout_family_lusi.png', clip: 'greet_dog', animal: 'dog2', h: 1.9, joins: true },
      { z: -66, x: 2.4, img: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'unicorn', h: 3.5, joins: false },
    ],
    rescues: [
      { img: 'assets/img/cutout_family_tsocha_jump.png', clip: 'greet_dog', animal: 'dog1', item: '🦴', h: 1.9 },
      { img: 'assets/img/cutout_family_billi.png', clip: 'greet_dog', animal: 'dog2', item: '🍓', h: 1.9 },
      { img: 'assets/img/cutout_family_billi_party.png', clip: 'greet_dog', animal: 'dog3', item: '🎁', h: 1.9 },
    ],
  },
  {
    id: 'q4', realm: 'unicorn', icon: '🌙',
    cardBg: 'linear-gradient(135deg, #312e81, #7c3aed)',
    starImg: 'assets/img/fullbody_sasha1.png',
    heroIdle: 'assets/img/unicorn_mascot.png', heroHappy: 'assets/img/unicorn_happy.png', heroAnimal: 'unicorn',
    skyPano: 'assets/img/world_pano_unicorn.jpg', groundTex: 'assets/img/tex_meadow_uni.jpg',
    skyTint: 0x312e81, fogHex: 0x1e1b4b, sunHex: 0xc4b5fd,
    grassTint: 0x4c1d95, hillHex: 0x3730a3, roadHex: 0xe0e7ff, curbHex: 0x818cf8, lanternHex: 0xfef08a,
    propStyle: 'moon_lanterns', finaleKind: 'moon',
    stages: [
      { kind: 'tower_stairs', op: 'add', icon: '💫', subIcon: '✨', colorHex: 0xfde047 },
      { kind: 'feed_friend', op: 'add', icon: '🫐', subIcon: '✨', colorHex: 0x818cf8, friendImg: 'assets/img/mascot_dragon.png' },
      { kind: 'clear_blocker', op: 'sub', icon: '☁️', subIcon: '✨', colorHex: 0xc4b5fd, blockerShape: 'cloud' },
    ],
    npcs: [
      { z: -15, x: -2.4, img: 'assets/img/fullbody_sasha1.png', clip: 'fam_sasha1', animal: 'unicorn', h: 3.6, joins: false },
      { z: -28, x: 2.3, img: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'unicorn', h: 2.1, joins: true },
      { z: -66, x: -2.3, img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog1', h: 2.1, joins: true },
    ],
    rescues: [
      { img: 'assets/img/cutout_family_dog_tsocha.png', clip: 'greet_dog', animal: 'dog1', item: '💫', h: 1.9 },
      { img: 'assets/img/cutout_family_billi.png', clip: 'fam_sasha1', animal: 'dog2', item: '🫐', h: 1.9 },
      { img: 'assets/img/fullbody_sasha1.png', clip: 'fam_sasha1', animal: 'unicorn', item: '🌙', h: 3.6 },
    ],
  },
  {
    id: 'q5', realm: 'unicorn', icon: '🎵',
    cardBg: 'linear-gradient(135deg, #6d28d9, #14b8a6)',
    starImg: 'assets/img/fullbody_helen.png',
    heroIdle: 'assets/img/unicorn_mascot.png', heroHappy: 'assets/img/unicorn_happy.png', heroAnimal: 'unicorn',
    skyPano: 'assets/img/world_pano_unicorn.jpg', groundTex: 'assets/img/tex_meadow_uni.jpg',
    skyTint: 0x5b21b6, fogHex: 0x4c1d95, sunHex: 0x5eead4,
    grassTint: 0x2dd4bf, hillHex: 0x7c3aed, roadHex: 0xccfbf1, curbHex: 0x14b8a6, lanternHex: 0x5eead4,
    propStyle: 'crystal_spires', finaleKind: 'crystal',
    stages: [
      { kind: 'magic_cauldron', op: 'add', icon: '💎', subIcon: '🎶', colorHex: 0x2dd4bf },
      { kind: 'bridge', op: 'add', icon: '🎵', subIcon: '🎶', colorHex: 0xc084fc, riverHex: 0x2dd4bf },
      { kind: 'gate', op: 'sub', icon: '🔔', subIcon: '🎶', colorHex: 0xa855f7 },
    ],
    npcs: [
      { z: -15, x: 2.3, img: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'unicorn', h: 3.5, joins: false },
      { z: -28, x: -2.4, img: 'assets/img/fullbody_helen.png', clip: 'fam_helen', animal: 'unicorn', h: 3.4, joins: false },
      { z: -66, x: 2.3, img: 'assets/img/mascot_chase.png', clip: 'fam_chase', animal: 'dog2', h: 2.2, joins: true },
    ],
    rescues: [
      { img: 'assets/img/cutout_family_dog_tsocha.png', clip: 'greet_dog', animal: 'dog1', item: '💎', h: 1.9 },
      { img: 'assets/img/cutout_family_billi.png', clip: 'greet_dog', animal: 'dog2', item: '🎵', h: 1.9 },
      { img: 'assets/img/fullbody_helen.png', clip: 'fam_helen', animal: 'unicorn', item: '🔮', h: 3.4 },
    ],
  },

  // ==================== DINO VALLEY REALM (q6..q10) ====================
  {
    id: 'q6', realm: 'dino', icon: '🥚',
    cardBg: 'linear-gradient(135deg, #22c55e, #eab308)',
    starImg: 'assets/img/trex_mascot.png',
    heroIdle: 'assets/img/trex_mascot.png', heroHappy: 'assets/img/trex_happy.png', heroAnimal: 'dino',
    skyPano: 'assets/img/world_pano_dino.jpg', groundTex: 'assets/img/tex_meadow_dino.jpg',
    skyTint: 0xd9f99d, fogHex: 0xdcfce7, sunHex: 0xfef3c7,
    grassTint: 0x86efac, hillHex: 0x16a34a, roadHex: 0xfef3c7, curbHex: 0xd97706, lanternHex: 0xfde047,
    propStyle: 'jungle_ferns', finaleKind: 'egg',
    stages: [
      { kind: 'clear_blocker', op: 'sub', icon: '🌿', subIcon: '💨', colorHex: 0x16a34a, blockerShape: 'vine' },
      { kind: 'bridge', op: 'add', icon: '🪵', subIcon: '✨', colorHex: 0xd97706, riverHex: 0xf59e0b },
      { kind: 'feed_friend', op: 'add', icon: '🍍', subIcon: '❤️', colorHex: 0xeab308, friendImg: 'assets/img/trice_mascot.png' },
    ],
    npcs: [
      { z: -15, x: 2.4, img: 'assets/img/fullbody_sasha1.png', clip: 'fam_sasha1', animal: 'dino', h: 3.6, joins: false },
      { z: -28, x: -2.3, img: 'assets/img/mascot_chase.png', clip: 'fam_chase', animal: 'dog1', h: 2.2, joins: true },
      { z: -66, x: 2.3, img: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'dino', h: 2.1, joins: true },
    ],
    rescues: [
      { img: 'assets/img/cutout_family_chaser.png', clip: 'greet_dog', animal: 'dog1', item: '🌿', h: 1.9 },
      { img: 'assets/img/cutout_family_lusi.png', clip: 'greet_dog', animal: 'dog2', item: '🪵', h: 1.9 },
      { img: 'assets/img/fullbody_sasha1.png', clip: 'fam_sasha1', animal: 'dino', item: '🥚', h: 3.6 },
    ],
  },
  {
    id: 'q7', realm: 'dino', icon: '❄️',
    cardBg: 'linear-gradient(135deg, #0ea5e9, #a5f3fc)',
    starImg: 'assets/img/fullbody_dad.png',
    heroIdle: 'assets/img/trex_mascot.png', heroHappy: 'assets/img/trex_happy.png', heroAnimal: 'dino',
    skyPano: 'assets/img/world_pano_dino.jpg', groundTex: 'assets/img/tex_meadow_dino.jpg',
    skyTint: 0xbae6fd, fogHex: 0xe0f2fe, sunHex: 0xe0f2fe,
    grassTint: 0xe0f2fe, hillHex: 0x7dd3fc, roadHex: 0xf0f9ff, curbHex: 0xf472b6, lanternHex: 0xf472b6,
    propStyle: 'snow_icicles', finaleKind: 'snow_crown',
    stages: [
      { kind: 'clear_blocker', op: 'sub', icon: '🧊', subIcon: '💧', colorHex: 0x38bdf8, blockerShape: 'icicle' },
      { kind: 'magic_cauldron', op: 'add', icon: '☕', subIcon: '✨', colorHex: 0xf472b6 },
      { kind: 'tower_stairs', op: 'add', icon: '❄️', subIcon: '✨', colorHex: 0x7dd3fc },
    ],
    npcs: [
      { z: -15, x: -2.4, img: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'dino', h: 3.7, joins: false },
      { z: -28, x: 2.3, img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog1', h: 2.1, joins: true },
      { z: -66, x: -2.3, img: 'assets/img/cutout_family_lusi.png', clip: 'greet_dog', animal: 'dog2', h: 1.9, joins: true },
    ],
    rescues: [
      { img: 'assets/img/cutout_family_chaser.png', clip: 'greet_dog', animal: 'dog1', item: '🧊', h: 1.9 },
      { img: 'assets/img/cutout_family_billi.png', clip: 'greet_dog', animal: 'dog2', item: '☕', h: 1.9 },
      { img: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'dino', item: '❄️', h: 3.7 },
    ],
  },
  {
    id: 'q8', realm: 'dino', icon: '🐚',
    cardBg: 'linear-gradient(135deg, #06b6d4, #2563eb)',
    starImg: 'assets/img/mascot_babyshark.png',
    heroIdle: 'assets/img/trex_mascot.png', heroHappy: 'assets/img/trex_happy.png', heroAnimal: 'dino',
    skyPano: 'assets/img/world_pano_dino.jpg', groundTex: 'assets/img/tex_meadow_dino.jpg',
    skyTint: 0x22d3ee, fogHex: 0x0891b2, sunHex: 0xa5f3fc,
    grassTint: 0x06b6d4, hillHex: 0x0e7490, roadHex: 0xfef08a, curbHex: 0xf43f5e, lanternHex: 0x67e8f9,
    propStyle: 'coral_bubbles', finaleKind: 'clam',
    stages: [
      { kind: 'bridge', op: 'add', icon: '🐚', subIcon: '🫧', colorHex: 0xf472b6, riverHex: 0x0284c7 },
      { kind: 'clear_blocker', op: 'sub', icon: '🦀', subIcon: '🫧', colorHex: 0xf43f5e, blockerShape: 'sprite' },
      { kind: 'gate', op: 'sub', icon: '⚓', subIcon: '🫧', colorHex: 0x0284c7 },
    ],
    npcs: [
      { z: -15, x: 2.3, img: 'assets/img/mascot_babyshark.png', clip: 'fam_babyshark', animal: 'dino', h: 2.3, joins: true },
      { z: -28, x: -2.4, img: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'dino', h: 3.5, joins: false },
      { z: -66, x: 2.3, img: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'dino', h: 2.1, joins: true },
    ],
    rescues: [
      { img: 'assets/img/cutout_family_chaser.png', clip: 'greet_dog', animal: 'dog1', item: '🐚', h: 1.9 },
      { img: 'assets/img/cutout_family_lusi.png', clip: 'fam_babyshark', animal: 'dog2', item: '🗺️', h: 1.9 },
      { img: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'dino', item: '🦪', h: 3.5 },
    ],
  },
  {
    id: 'q9', realm: 'dino', icon: '⚡',
    cardBg: 'linear-gradient(135deg, #facc15, #7e22ce)',
    starImg: 'assets/img/mascot_pikachu.png',
    heroIdle: 'assets/img/trex_mascot.png', heroHappy: 'assets/img/trex_happy.png', heroAnimal: 'dino',
    skyPano: 'assets/img/world_pano_dino.jpg', groundTex: 'assets/img/tex_meadow_dino.jpg',
    skyTint: 0x7e22ce, fogHex: 0x581c87, sunHex: 0xfde047,
    grassTint: 0x84cc16, hillHex: 0x6b21a8, roadHex: 0xfef9c3, curbHex: 0xfacc15, lanternHex: 0xfef08a,
    propStyle: 'lightning_pillars', finaleKind: 'lightning',
    stages: [
      { kind: 'magic_cauldron', op: 'add', icon: '⚡', subIcon: '✨', colorHex: 0xfacc15 },
      { kind: 'tower_stairs', op: 'add', icon: '🔋', subIcon: '⚡', colorHex: 0xfde047 },
      { kind: 'clear_blocker', op: 'sub', icon: '⛈️', subIcon: '⚡', colorHex: 0xa855f7, blockerShape: 'cloud' },
    ],
    npcs: [
      { z: -15, x: 2.3, img: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'dino', h: 2.2, joins: true },
      { z: -28, x: -2.3, img: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'dino', h: 3.6, joins: false },
      { z: -66, x: 2.3, img: 'assets/img/cutout_family_billi.png', clip: 'greet_dog', animal: 'dog2', h: 1.9, joins: true },
    ],
    rescues: [
      { img: 'assets/img/cutout_family_chaser.png', clip: 'greet_dog', animal: 'dog1', item: '⚡', h: 1.9 },
      { img: 'assets/img/cutout_family_lusi.png', clip: 'greet_dog', animal: 'dog2', item: '🔋', h: 1.9 },
      { img: 'assets/img/cutout_family_dog_tsocha.png', clip: 'greet_dog', animal: 'dog1', item: '🌟', h: 1.9 },
    ],
  },
  {
    id: 'q10', realm: 'dino', icon: '🐾',
    cardBg: 'linear-gradient(135deg, #2563eb, #ef4444)',
    starImg: 'assets/img/mascot_chase.png',
    heroIdle: 'assets/img/trex_mascot.png', heroHappy: 'assets/img/trex_happy.png', heroAnimal: 'dino',
    skyPano: 'assets/img/world_pano_dino.jpg', groundTex: 'assets/img/tex_meadow_dino.jpg',
    skyTint: 0x60a5fa, fogHex: 0xfed7aa, sunHex: 0xffffff,
    grassTint: 0xfb923c, hillHex: 0xea580c, roadHex: 0xe2e8f0, curbHex: 0x2563eb, lanternHex: 0xef4444,
    propStyle: 'canyon_beacons', finaleKind: 'paw_badge',
    stages: [
      { kind: 'clear_blocker', op: 'sub', icon: '🪨', subIcon: '💨', colorHex: 0x78716c, blockerShape: 'boulder' },
      { kind: 'bridge', op: 'add', icon: '🚧', subIcon: '✨', colorHex: 0x2563eb, riverHex: 0x0ea5e9 },
      { kind: 'tower_stairs', op: 'add', icon: '🚁', subIcon: '🌟', colorHex: 0xec4899 },
    ],
    npcs: [
      { z: -15, x: -2.3, img: 'assets/img/mascot_chase.png', clip: 'fam_chase', animal: 'dog1', h: 2.2, joins: true },
      { z: -28, x: 2.3, img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog2', h: 2.1, joins: true },
      { z: -66, x: -2.3, img: 'assets/img/cutout_family_chaser.png', clip: 'greet_dog', animal: 'dog1', h: 1.9, joins: true },
    ],
    rescues: [
      { img: 'assets/img/unicorn_mascot.png', clip: 'greet_naomi', animal: 'unicorn', item: '🐾', h: 2.4 },
      { img: 'assets/img/cutout_family_dog_tsocha.png', clip: 'greet_dog', animal: 'dog2', item: '🚧', h: 1.9 },
      { img: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'dino', item: '🏅', h: 3.5 },
    ],
  },
];

export function renderStoryQuest3D(root, state, profile, { onBack, onSave, onCelebrate }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  if (!Array.isArray(profile.completedQuests)) profile.completedQuests = [];
  let currentQuestIndex = theme.id === 'dino' ? 5 : 0;
  // Auto-start on the next uncompleted quest in the player's preferred realm!
  const realmStart = theme.id === 'dino' ? 5 : 0;
  for (let i = 0; i < 5; i++) {
    if (!profile.completedQuests.includes(QUESTS_10[realmStart + i].id)) {
      currentQuestIndex = realmStart + i;
      break;
    }
  }

  let destroyed = false;
  let rafId = null;
  let renderer = null;

  function activeQ() {
    return QUESTS_10[currentQuestIndex % QUESTS_10.length];
  }

  root.innerHTML = `
    <div id="quest-3d-mount" class="full-toy-canvas" style="background:#bae6fd;"></div>
    <header class="topbar toy-topbar">
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="q3-back" aria-label="Home">🏠</button>
        <div class="star-badge toy-star" id="q3-stars">⭐ ${profile.stars}</div>
      </div>
      <div class="quest-hud-center">
        <div class="quest-bag-pill" id="q3-bag"></div>
        <div class="quest-minimap-pill" id="q3-minimap"></div>
      </div>
      <div class="topbar-group">
        <button class="pill-btn toy-pill" id="q3-open-picker" aria-label="10 Fairytale Quests">📖</button>
        <button class="pill-btn toy-pill" id="q3-hear" aria-label="Hear Again">🔊</button>
      </div>
    </header>
    <div id="q3-speaker" class="q3-speaker-badge" style="display:none;">
      <img id="q3-speaker-img" src="" alt="" />
      <span class="q3-speaker-wave">🔊</span>
    </div>
    <div id="q3-puzzle-hud" class="q3-puzzle-hud" style="display:none;"></div>
    <div class="q3-controls">
      <button type="button" class="q3-fab q3-jump-fab" id="q3-jump" aria-label="Super Jump">⚡</button>
    </div>
    <div id="q3-picker" class="q3-picker-overlay" style="display:none;">
      <div class="q3-picker-card">
        <div class="q3-picker-top">
          <span class="q3-picker-badge">📖 ✨ 10</span>
          <button type="button" class="pill-btn toy-pill" id="q3-picker-close" aria-label="Close">✖️</button>
        </div>
        <div class="q3-picker-grid" id="q3-picker-grid"></div>
      </div>
    </div>
  `;

  const mount = root.querySelector('#quest-3d-mount');
  const starsEl = root.querySelector('#q3-stars');
  const bagEl = root.querySelector('#q3-bag');
  const minimapEl = root.querySelector('#q3-minimap');
  const puzzleHud = root.querySelector('#q3-puzzle-hud');
  const speakerBadge = root.querySelector('#q3-speaker');
  const speakerImg = root.querySelector('#q3-speaker-img');
  const pickerEl = root.querySelector('#q3-picker');
  const pickerGrid = root.querySelector('#q3-picker-grid');
  let speakerTimer = null;

  function showSpeaker(imgSrc, durationMs = 6000) {
    if (!speakerBadge || !speakerImg) return;
    speakerImg.src = imgSrc;
    speakerBadge.style.display = 'flex';
    clearTimeout(speakerTimer);
    speakerTimer = setTimeout(() => {
      if (speakerBadge) speakerBadge.style.display = 'none';
    }, durationMs);
  }

  function renderQuestPicker() {
    pickerGrid.innerHTML = QUESTS_10.map((q, idx) => {
      const done = profile.completedQuests.includes(q.id);
      const isCur = idx === currentQuestIndex;
      return `
        <button type="button" class="q3-quest-tile ${isCur ? 'active' : ''}" data-qidx="${idx}" style="background:${q.cardBg};">
          <span class="q3-tile-num">${idx + 1}</span>
          ${done ? '<span class="q3-tile-done">⭐</span>' : ''}
          <img class="q3-tile-img" src="${q.starImg}" alt="" />
          <span class="q3-tile-icon">${q.icon}</span>
        </button>
      `;
    }).join('');
    pickerGrid.querySelectorAll('.q3-quest-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-qidx'));
        pickerEl.style.display = 'none';
        stopSpeaking();
        playSfx('tap', state.settings.soundEnabled);
        currentQuestIndex = idx;
        build3DWorld();
      });
    });
  }

  // === THREE.JS RENDERER (Cinema ACES Filmic Tone Mapping + PBR Realism!) ===
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  mount.appendChild(renderer.domElement);

  const texLoader = new THREE.TextureLoader();
  function loadTex(url) {
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeCharacter3D(imgUrl, height = 3.0) {
    const group = new THREE.Group();
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(height * 0.34, 24),
      new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.28, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.04;
    group.add(shadow);

    const tex = loadTex(imgUrl);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.08 });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(height * 0.85, height, 1);
    sprite.position.y = height / 2 + 0.05;

    const img = new Image();
    img.onload = () => {
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      sprite.scale.set(height * aspect, height, 1);
    };
    img.src = imgUrl;

    group.add(sprite);
    group.userData = { sprite, shadow, height, mat };
    return group;
  }

  function getObstacleQuestionClips(ob) {
    const p = ob.prob;
    const q = activeQ();
    if (ob.idx < 3) {
      const sn = `s${ob.idx + 1}`;
      if (ob.stage.op === 'sub') {
        return [`fq_${q.id}_${sn}_pre`, `n_${p.a}`, `fq_${q.id}_${sn}_mid`, `n_${p.b}`, `fq_${q.id}_${sn}_post`];
      }
      return [`fq_${q.id}_${sn}_pre`, `n_${p.a}`, 'n_and', `n_${p.b}`, `fq_${q.id}_${sn}_post`];
    }
    const kindKey = ob.kind === 'magic_cauldron' ? 'cauldron'
      : ob.kind === 'tower_stairs' ? 'stairs'
      : ob.kind === 'feed_friend' ? 'feed'
      : ob.kind === 'clear_blocker' ? 'blocker'
      : ob.kind === 'gate' ? 'gate' : 'bridge';
    if (ob.stage.op === 'sub') {
      return [`fq_cont_${kindKey}_pre`, `n_${p.a}`, `fq_cont_${kindKey}_mid`, `n_${p.b}`, `fq_cont_${kindKey}_post`];
    }
    return [`fq_cont_${kindKey}_pre`, `n_${p.a}`, 'n_and', `n_${p.b}`, `fq_cont_${kindKey}_post`];
  }

  // Smoothly escalating 10-step math difficulty curve as each fairytale evolves (Q1..Q10+)!
  function makeProblem(op, stageIdx = 0) {
    const tier = Math.min(4, Math.floor(stageIdx / 2)); // 0 (Q1-2), 1 (Q3-4), 2 (Q5-6), 3 (Q7-8), 4 (Q9-10+)
    if (op === 'sub') {
      const minA = [6, 8, 10, 11, 12][tier];
      const maxA = [8, 10, 12, 14, 15][tier];
      const minB = [2, 2, 3, 3, 4][tier];
      const a = minA + Math.floor(Math.random() * (maxA - minA + 1));
      const maxB = Math.max(minB, Math.min(a - 2, minB + 3 + tier));
      const b = minB + Math.floor(Math.random() * (maxB - minB + 1));
      const ans = a - b;
      const set = new Set([ans]);
      while (set.size < 4) {
        const d = Math.floor(Math.random() * 5) - 2;
        set.add(Math.max(1, Math.min(15, ans + (d === 0 ? 2 : d))));
      }
      return {
        a, b, op: '−', target: ans,
        keys: Array.from(set).sort(() => Math.random() - 0.5),
      };
    }
    // Addition: Q1-2 starts at 2+3..4+4 (sum 5..8) and ramps smoothly up to 6+6..8+7 (sum 12..15)!
    const minSum = [5, 7, 9, 11, 12][tier];
    const maxSum = [8, 10, 12, 14, 15][tier];
    const sum = minSum + Math.floor(Math.random() * (maxSum - minSum + 1));
    const minA = Math.max(2, sum - 8);
    const maxA = Math.min(8, sum - 2);
    let a = minA + Math.floor(Math.random() * Math.max(1, maxA - minA + 1));
    let b = sum - a;
    if (a === 2 && b === 2) { b = 3; } // never 2+2
    const ans = a + b;
    const set = new Set([ans]);
    while (set.size < 4) {
      const d = Math.floor(Math.random() * 5) - 2;
      set.add(Math.max(3, Math.min(18, ans + (d === 0 ? 2 : d))));
    }
    return {
      a, b, op: '+', target: ans,
      keys: Array.from(set).sort(() => Math.random() - 0.5),
    };
  }

  // World state (True 3D Winding & Climbing Spline Route!)
  const UP = new THREE.Vector3(0, 1, 0);
  let scene, camera, hemiLight, sunLight, skyDomeMesh;
  let routeCurve = null;
  let routeLength = 420;
  let zoneColors = [];
  let heroGroup, heroTexIdle, heroTexHappy;
  let heroT = 0.005, targetT = 0.005, heroOffsetX = 0, targetOffsetX = 0;
  let heroPos = new THREE.Vector3();
  let heroJumpY = 0, heroJumpVy = 0, heroHappyUntil = 0;
  let walkPhase = 0;
  let storyPhase = 'intro';
  let worldBuildGen = 0;

  let groundMesh;
  let clouds3D = [];
  let ambientParticles = [];
  let floatingIslands = [];
  let skyFlyers = [];
  let starCoins3D = [];
  let npcGroups = [];
  let npcSpoken = new Set();
  let babyShark3D = null;
  let sharkJumpUntil = 0;
  let obstacles = [];
  let activeObstacle = null;
  let squad = [];
  let bagItems = [];
  let confetti3D = [];
  let finaleMesh = null;
  let finalePos = new THREE.Vector3();
  let finaleTaps = 0;
  let finaleOpened = false;
  let partyGroups = [];
  let tapRing = null;
  let lastSpoken = '';
  let introActor = null;
  let introProp = null;
  let introT = 0;
  let finaleOrbitT = 0;
  let finaleT = 0.965;

  let totalQuestStages = 10;

  function getRouteFrame(t) {
    const tc = Math.max(0.0001, Math.min(0.9999, t));
    const pos = routeCurve.getPointAt(tc);
    const tangent = routeCurve.getTangentAt(tc).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, UP).normalize();
    const yaw = Math.atan2(-tangent.x, -tangent.z);
    return { pos, tangent, right, yaw };
  }

  // Build a true 3D winding & climbing ribbon mesh along routeCurve!
  function buildRibbonMesh(curve, halfWidth, yOffset, edgeDrop, segments, material) {
    const positions = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tan, UP).normalize();
      const lx = p.x - right.x * halfWidth;
      const ly = p.y + yOffset - edgeDrop;
      const lz = p.z - right.z * halfWidth;
      const rx = p.x + right.x * halfWidth;
      const ry = p.y + yOffset - edgeDrop;
      const rz = p.z + right.z * halfWidth;
      positions.push(lx, ly, lz, rx, ry, rz);
      uvs.push(0, t * 48, 1, t * 48);
      if (i < segments) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  }

  // Build a raised 3D curb ribbon with proper UVs for photographic stone masonry PBR!
  function buildCurbRibbon(curve, side, offsetDist, segments, material) {
    const positions = [];
    const uvs = [];
    const indices = [];
    const hw = 0.28;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tan, UP).normalize();
      const cx = p.x + right.x * (side * offsetDist);
      const cz = p.z + right.z * (side * offsetDist);
      const y = p.y + 0.16;
      positions.push(
        cx - right.x * hw, y, cz - right.z * hw,
        cx + right.x * hw, y, cz + right.z * hw
      );
      uvs.push(0, t * 80, 1, t * 80);
      if (i < segments) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  }

  function updateBag() {
    const q = activeQ();
    const solved = bagItems.filter(Boolean).length;
    bagEl.innerHTML = `<span class="bag-slot filled" style="width:auto;padding:0 12px;font-size:1.1rem;font-weight:900;">${q.icon} ${solved} / ${totalQuestStages}</span>`;
  }

  function updateMinimap() {
    const pct = Math.max(4, Math.min(96, (heroT / finaleT) * 100));
    const q = activeQ();
    minimapEl.innerHTML = `
      <div class="mini-track">
        <div class="mini-fill" style="width:${pct}%;"></div>
        <span class="mini-hero" style="left:${pct}%;">${q.realm === 'unicorn' ? '🦄' : '🦖'}</span>
        <span class="mini-goal">${q.icon}</span>
      </div>
    `;
  }

  function spawn3DConfetti(x, y, z, count = 42) {
    const palette = [0xf472b6, 0xfbbf24, 0x38bdf8, 0x4ade80, 0xc084fc, 0xffffff];
    const geo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: palette[i % palette.length], roughness: 0.3 })
      );
      m.position.set(x, y, z);
      scene.add(m);
      confetti3D.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 0.32,
        vy: 0.16 + Math.random() * 0.28,
        vz: (Math.random() - 0.5) * 0.32,
        rx: (Math.random() - 0.5) * 0.25,
        ry: (Math.random() - 0.5) * 0.25,
        life: 1.0,
      });
    }
  }

  // Build themed side-of-road 3D scenery props unique to each of the 10 quests!
  function buildQuestSceneryProp(style, side, i) {
    const grp = new THREE.Group();
    if (style === 'lollipops') {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.4, 8), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      stick.position.y = 1.7;
      const colors = [0xf472b6, 0x38bdf8, 0xfbbf24, 0xa855f7];
      const candy = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.36, 16), new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.3 }));
      candy.rotation.x = Math.PI / 2;
      candy.position.y = 3.5;
      grp.add(stick, candy);
    } else if (style === 'sunflowers') {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.0, 8), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
      stem.position.y = 1.5;
      const petals = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.34, 8, 14), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
      petals.position.y = 3.2;
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      center.position.y = 3.2;
      grp.add(stem, petals, center);
    } else if (style === 'moon_lanterns') {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.0, 8), new THREE.MeshStandardMaterial({ color: 0x4338ca }));
      post.position.y = 2.0;
      const moon = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 12), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.85 }));
      moon.position.y = 4.2;
      grp.add(post, moon);
    } else if (style === 'crystal_spires') {
      const col = i % 2 === 0 ? 0x2dd4bf : 0xc084fc;
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(1.25, 0), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45, roughness: 0.2 }));
      spire.scale.set(0.8, 2.5, 0.8);
      spire.position.y = 2.2;
      grp.add(spire);
    } else if (style === 'snow_icicles') {
      const base = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
      base.position.y = 1.0;
      const mid = new THREE.Mesh(new THREE.SphereGeometry(0.78, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
      mid.position.y = 2.3;
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.0, 10), new THREE.MeshStandardMaterial({ color: 0xf472b6 }));
      hat.position.y = 3.3;
      grp.add(base, mid, hat);
    } else if (style === 'coral_bubbles') {
      const col = i % 2 === 0 ? 0xf43f5e : 0xf472b6;
      const coral = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 2.8, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 }));
      coral.position.y = 1.4;
      const branch = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 }));
      branch.position.y = 2.9;
      grp.add(coral, branch);
    } else if (style === 'lightning_pillars') {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 3.8, 8), new THREE.MeshStandardMaterial({ color: 0x3b0764 }));
      pil.position.y = 1.9;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.9 }));
      orb.position.y = 4.3;
      grp.add(pil, orb);
    } else if (style === 'canyon_beacons') {
      const rock = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.6, 6), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.85 }));
      rock.position.y = 1.8;
      const flag = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.65, 0.12), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x2563eb : 0xef4444 }));
      flag.position.set(0.5, 3.9, 0);
      grp.add(rock, flag);
    } else if (style === 'dawn_arches') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0x92400e }));
      trunk.position.y = 1.2;
      const bush = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 10), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xfda4af : 0xfbbf24 }));
      bush.position.y = 2.8;
      grp.add(trunk, bush);
    } else {
      // jungle_ferns
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      trunk.position.y = 1.3;
      const top = new THREE.Mesh(new THREE.ConeGeometry(1.8, 3.4, 7), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x16a34a : 0x22c55e }));
      top.position.y = 3.6;
      grp.add(trunk, top);
    }
    return grp;
  }

  // Build custom 3D Finale Prop unique to each of the 10 quests!
  function buildFinaleProp3D(kind) {
    const grp = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.55, roughness: 0.2 });
    if (kind === 'crown') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.35, 12, 24), goldMat);
      ring.rotation.x = Math.PI / 2;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.6 }));
      gem.position.y = 0.9;
      grp.add(ring, gem);
    } else if (kind === 'cake') {
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 1.0, 20), new THREE.MeshStandardMaterial({ color: 0xf472b6 }));
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.9, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
      t2.position.y = 0.95;
      const t3 = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.8, 20), new THREE.MeshStandardMaterial({ color: 0xfde047 }));
      t3.position.y = 1.8;
      grp.add(t1, t2, t3);
    } else if (kind === 'bone') {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 3.0, 12), goldMat);
      bar.rotation.z = Math.PI / 2;
      [-1.5, 1.5].forEach((bx) => {
        [-0.4, 0.4].forEach((by) => {
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), goldMat);
          knob.position.set(bx, by, 0);
          grp.add(knob);
        });
      });
      grp.add(bar);
    } else if (kind === 'moon') {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(1.75, 20, 16), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.65, roughness: 0.25 }));
      grp.add(orb);
    } else if (kind === 'crystal' || kind === 'lightning') {
      const col = kind === 'crystal' ? 0x2dd4bf : 0xfacc15;
      const cry = new THREE.Mesh(new THREE.OctahedronGeometry(1.7, 0), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.15 }));
      cry.scale.set(0.9, 1.6, 0.9);
      grp.add(cry);
    } else if (kind === 'snow_crown') {
      const snow = new THREE.Mesh(new THREE.SphereGeometry(1.65, 18, 14), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.35 }));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.28, 10, 20), new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.5 }));
      ring.rotation.x = Math.PI / 2;
      grp.add(snow, ring);
    } else if (kind === 'clam') {
      const shell = new THREE.Mesh(new THREE.SphereGeometry(1.7, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0xf472b6 }));
      shell.rotation.x = Math.PI;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xa5f3fc, emissiveIntensity: 0.55 }));
      pearl.position.y = 0.55;
      grp.add(shell, pearl);
    } else if (kind === 'paw_badge') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.45, 24), goldMat);
      disc.rotation.x = Math.PI / 2;
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.52, 20), new THREE.MeshStandardMaterial({ color: 0x2563eb }));
      inner.rotation.x = Math.PI / 2;
      grp.add(disc, inner);
    } else {
      // Golden Dino Egg
      const egg = new THREE.Mesh(new THREE.SphereGeometry(1.65, 20, 16), goldMat);
      egg.scale.set(1, 1.35, 1);
      grp.add(egg);
    }
    return grp;
  }

  // Build one of our 6 modular interactive 3D setpieces oriented cleanly along the winding 3D spline at t!
  function buildStageSetpiece3D(stage, tPos, prob, idx, rescueMesh) {
    const fr = getRouteFrame(tPos);
    const rootGroup = new THREE.Group();
    rootGroup.position.copy(fr.pos);
    rootGroup.rotation.y = fr.yaw;
    scene.add(rootGroup);

    const ob = {
      idx, stage, kind: stage.kind, t: tPos, stopT: Math.max(0.02, tPos - 8.5 / routeLength),
      pos: fr.pos.clone(), prob, placed: 0, cleared: false, clearAnim: 0, rescueMesh, rootGroup,
    };
    const col = stage.colorHex || 0xfbbf24;

    if (stage.kind === 'bridge') {
      const river = new THREE.Mesh(
        new THREE.PlaneGeometry(80, 12),
        makePBRMaterial('ice', { rx: 10, ry: 2, tint: stage.riverHex || 0x38bdf8, roughness: 0.16, metalness: 0.3, normalScale: 0.9 })
      );
      river.rotation.x = -Math.PI / 2;
      river.position.set(0, 0.12, 0);
      rootGroup.add(river);

      const planks = [];
      for (let i = 0; i < prob.target; i++) {
        const plank = new THREE.Mesh(
          new THREE.BoxGeometry(6.8, 0.34, 10.6 / prob.target - 0.12),
          makePBRMaterial('wood', { rx: 2, ry: 1, tint: col, roughness: 0.55, transparent: true, opacity: 0.28 })
        );
        plank.position.set(0, 0.24, 5.0 - (i + 0.5) * (10.6 / prob.target));
        rootGroup.add(plank);
        planks.push(plank);
      }
      ob.planks = planks;
    } else if (stage.kind === 'magic_cauldron') {
      const grp = new THREE.Group();
      // Real Poly Haven photogrammetry metallic brass cauldron!
      placeRealModel(grp, idx % 2 === 0 ? 'cauldron_1' : 'cauldron_2', { height: 2.8, x: 0, y: 0, z: 0 });
      const liquid = new THREE.Mesh(
        new THREE.CircleGeometry(1.45, 24),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.85, roughness: 0.18 })
      );
      liquid.rotation.x = -Math.PI / 2;
      liquid.position.y = 2.35;
      grp.add(liquid);
      const orbs = [];
      for (let i = 0; i < prob.target; i++) {
        const ang = (i / prob.target) * Math.PI * 2;
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.42, 1),
          new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.85, transparent: true, opacity: 0.24, roughness: 0.15 })
        );
        orb.position.set(Math.cos(ang) * 1.55, 3.1 + (i % 2) * 0.45, Math.sin(ang) * 1.55);
        grp.add(orb);
        orbs.push(orb);
      }
      rootGroup.add(grp);
      ob.mesh = grp;
      ob.planks = orbs;
    } else if (stage.kind === 'tower_stairs') {
      const grp = new THREE.Group();
      const steps = [];
      for (let i = 0; i < prob.target; i++) {
        const step = new THREE.Mesh(
          new THREE.BoxGeometry(5.2 - i * 0.14, 0.42, 1.25),
          makePBRMaterial('tiles', { rx: 2, ry: 1, tint: col, roughness: 0.42, transparent: true, opacity: 0.3 })
        );
        step.position.set(0, 0.4 + i * 0.48, 3.0 - i * 0.9);
        grp.add(step);
        steps.push(step);
      }
      rootGroup.add(grp);
      ob.mesh = grp;
      ob.planks = steps;
    } else if (stage.kind === 'feed_friend') {
      const grp = makeCharacter3D(stage.friendImg || 'assets/img/mascot_dragon.png', 3.9);
      rootGroup.add(grp);
      ob.mesh = grp;
    } else if (stage.kind === 'clear_blocker') {
      const grp = new THREE.Group();
      const count = Math.min(prob.a, 8);
      const shape = stage.blockerShape || 'boulder';
      let emojiTex = null;
      if (shape === 'sprite') {
        const cv = document.createElement('canvas');
        cv.width = 160; cv.height = 160;
        const c2 = cv.getContext('2d');
        c2.font = '120px sans-serif';
        c2.textAlign = 'center';
        c2.textBaseline = 'middle';
        c2.fillText(stage.icon, 80, 90);
        emojiTex = new THREE.CanvasTexture(cv);
        emojiTex.colorSpace = THREE.SRGBColorSpace;
      }
      for (let i = 0; i < count; i++) {
        const bx = ((i % 4) - 1.5) * 1.65;
        const by = 1.15 + Math.floor(i / 4) * 1.65;
        if (shape === 'boulder') {
          placeRealModel(grp, i % 2 === 0 ? 'rocks_moss1' : 'rocks_moss2', { height: 1.75, x: bx, y: Math.floor(i / 4) * 1.35, z: (i % 2) * 0.5, rotY: i * 1.4 });
        } else if (shape === 'vine') {
          placeRealModel(grp, i % 2 === 0 ? 'fern' : 'botany_cal', { height: 2.3, x: bx, y: 0, z: (i % 2) * 0.55, rotY: i * 1.1 });
        } else if (shape === 'icicle') {
          const ic = buildCrystalCluster3D(col, 0.72);
          ic.position.set(bx, 0, (i % 2) * 0.5);
          grp.add(ic);
        } else if (shape === 'cloud') {
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: getSoftCloudTexture(), color: col, transparent: true, opacity: 0.94 }));
          sp.scale.set(2.5, 1.6, 1);
          sp.position.set(bx, by + 0.2, (i % 2) * 0.5);
          grp.add(sp);
        } else if (shape === 'sprite' && emojiTex) {
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex, transparent: true }));
          sp.scale.set(1.65, 1.65, 1);
          sp.position.set(bx, by, (i % 2) * 0.55);
          grp.add(sp);
        } else {
          // Marshmallow with soft realistic texture
          const b = new THREE.Mesh(
            new THREE.CylinderGeometry(0.62, 0.62, 1.25, 18),
            makePBRMaterial('snow', { rx: 1, ry: 1, tint: col, roughness: 0.55 })
          );
          b.position.set(bx, by, (i % 2) * 0.55);
          grp.add(b);
        }
      }
      rootGroup.add(grp);
      ob.mesh = grp;
    } else {
      // REALISTIC MEDIEVAL STONE ARCHED CASTLE GATE (PBR castle_brick + real GLTF castle_door/iron_gate!)
      const { gateGroup, leftPivot, rightPivot } = buildRealCastleGate3D(col, idx % 2 === 1);
      rootGroup.add(gateGroup);
      ob.leftPivot = leftPivot;
      ob.rightPivot = rightPivot;
    }
    return ob;
  }

  function build3DWorld() {
    const q = activeQ();
    scene = new THREE.Scene();
    scene.background = new THREE.Color(q.skyTint);
    scene.fog = new THREE.FogExp2(q.fogHex, 0.0046);

    camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 680);

    // 3 Evolving Scene Zones along the winding 3D route!
    const z1Sky = new THREE.Color(q.skyTint);
    const z1Fog = new THREE.Color(q.fogHex);
    const z2Sky = new THREE.Color(q.realm === 'unicorn' ? 0x6d28d9 : 0x0e7490).lerp(z1Sky, 0.35);
    const z2Fog = new THREE.Color(q.realm === 'unicorn' ? 0x4c1d95 : 0x155e75).lerp(z1Fog, 0.35);
    const z3Sky = new THREE.Color(q.realm === 'unicorn' ? 0xfda4af : 0xf59e0b).lerp(new THREE.Color(0xfef08a), 0.4);
    const z3Fog = new THREE.Color(q.realm === 'unicorn' ? 0xfde68a : 0xfed7aa);
    zoneColors = [
      { sky: z1Sky, fog: z1Fog },
      { sky: z2Sky, fog: z2Fog },
      { sky: z3Sky, fog: z3Fog },
    ];

    // 3D Sky Panorama Dome (follows hero smoothly so vistas always look rich & panoramic!)
    const skyTex = loadTex(q.skyPano);
    skyTex.wrapS = THREE.RepeatWrapping;
    skyDomeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(420, 32, 20),
      new THREE.MeshBasicMaterial({ map: skyTex, color: q.skyTint, side: THREE.BackSide, fog: false })
    );
    scene.add(skyDomeMesh);

    hemiLight = new THREE.HemisphereLight(q.sunHex, q.grassTint, 1.15);
    scene.add(hemiLight);
    sunLight = new THREE.DirectionalLight(q.sunHex, 1.25);
    sunLight.position.set(24, 48, 22);
    scene.add(sunLight);

    // Minimum 10 questions per fairytale story (growing up to 12 on later quests)!
    const extraStages = Math.min(2, Math.floor((profile.questsCompleted || 0) / 3));
    totalQuestStages = 10 + extraStages;

    // Build TRUE 3D WINDING & CLIMBING SPLINE ROUTE (sweeping curves, hill climbs, valley dips, summit peak!)
    const dir = currentQuestIndex % 2 === 0 ? 1 : -1;
    const ctrlPts = [];
    const numCtrl = 18;
    for (let i = 0; i <= numCtrl; i++) {
      const f = i / numCtrl;
      const z = -f * 410;
      const curveX = Math.sin(f * Math.PI * 4.2) * 32 * dir + Math.cos(f * Math.PI * 2.1) * 14 * dir * (f > 0.08 ? 1 : 0);
      // Climb hills, dip into valleys, and ascend to a dramatic high summit!
      const elevY = i === 0 ? 0 : Math.max(0, Math.sin(f * Math.PI * 3.5) * 5.2 + f * 16.5);
      ctrlPts.push(new THREE.Vector3(i === 0 ? 0 : curveX, elevY, z));
    }
    routeCurve = new THREE.CatmullRomCurve3(ctrlPts, false, 'catmullrom', 0.5);
    routeLength = routeCurve.getLength();
    finaleT = 0.965;

    // Wide Photorealistic PBR Valley Floor below the winding hills
    const floorSlot = q.propStyle === 'snow_icicles' ? 'snow' : q.propStyle === 'coral_bubbles' ? 'sand' : 'grass';
    groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 720),
      makePBRMaterial(floorSlot, { rx: 36, ry: 48, tint: q.grassTint, roughness: 0.94, normalScale: 1.4 })
    );
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.set(0, -1.2, -210);
    scene.add(groundMesh);

    // Sculpted 3D Photographic Grass/Snow/Sand Embankment Ribbon under the climbing road!
    const bankSlot = q.propStyle === 'snow_icicles' ? 'snow' : q.propStyle === 'coral_bubbles' ? 'sand' : 'moss';
    const bankMesh = buildRibbonMesh(
      routeCurve, 13.5, -0.35, 2.2, 220,
      makePBRMaterial(bankSlot, { rx: 3, ry: 1.8, tint: 0xe2f8e8, roughness: 0.92, normalScale: 1.4, side: THREE.DoubleSide })
    );
    scene.add(bankMesh);

    // Winding 3D PHOTOGRAPHIC COBBLESTONE / STONE TILE ROAD + CASTLE BRICK CURBS!
    const roadSlot = q.propStyle === 'snow_icicles' ? 'ice'
      : q.propStyle === 'coral_bubbles' ? 'sand'
      : q.propStyle === 'crystal_spires' || q.propStyle === 'dawn_arches' ? 'tiles'
      : 'cobble';
    const roadRibbon = buildRibbonMesh(
      routeCurve, 3.6, 0.08, 0, 240,
      makePBRMaterial(roadSlot, { rx: 2, ry: 2.2, tint: q.roadHex, roughness: 0.72, normalScale: 1.65, side: THREE.DoubleSide })
    );
    scene.add(roadRibbon);

    const curbMat = makePBRMaterial('brick', { rx: 1, ry: 2.2, tint: q.curbHex, roughness: 0.65, normalScale: 1.5, side: THREE.DoubleSide });
    scene.add(buildCurbRibbon(routeCurve, -1, 3.78, 220, curbMat));
    scene.add(buildCurbRibbon(routeCurve, 1, 3.78, 220, curbMat));

    // Real Poly Haven Photogrammetry 3D Lanterns lining both curbs of the winding road!
    const lanternModel = q.realm === 'unicorn' ? 'lantern_wood' : (q.propStyle === 'lightning_pillars' ? 'lantern_brass' : 'lantern_metal');
    for (let i = 1; i < 36; i++) {
      const fr = getRouteFrame(i / 36);
      [-4.25, 4.25].forEach((sideX, si) => {
        if ((i + si) % 2 !== 0) return;
        const lx = fr.pos.x + fr.right.x * sideX;
        const lz = fr.pos.z + fr.right.z * sideX;
        placeRealModel(scene, lanternModel, { height: 1.85, x: lx, y: fr.pos.y, z: lz, rotY: fr.yaw });
      });
    }

    // Photorealistic PBR Textured Rolling Hills flanking the winding route (organic rocky/grassy mounds!)
    const hillSlot = q.propStyle === 'snow_icicles' ? 'snow' : q.propStyle === 'canyon_beacons' ? 'rock' : 'grass';
    const hillMat = makePBRMaterial(hillSlot, { rx: 4, ry: 4, tint: q.hillHex, roughness: 0.92, normalScale: 1.6 });
    for (let i = 0; i < 34; i++) {
      const fr = getRouteFrame((i + 0.5) / 34);
      const side = i % 2 === 0 ? -1 : 1;
      const r = 11 + (i % 4) * 3;
      const dist = 17 + r * 1.15;
      const hGeo = new THREE.IcosahedronGeometry(r, 2);
      const hp = hGeo.attributes.position;
      for (let vi = 0; vi < hp.count; vi++) {
        const vx = hp.getX(vi), vy = hp.getY(vi), vz = hp.getZ(vi);
        const bump = 1 + Math.sin(vx * 0.22 + i) * Math.cos(vz * 0.22 - i) * 0.14;
        hp.setXYZ(vi, vx * bump, vy * bump, vz * bump);
      }
      hGeo.computeVertexNormals();
      const hill = new THREE.Mesh(hGeo, hillMat);
      hill.scale.set(1.3, 0.54, 1.15);
      hill.position.set(fr.pos.x + fr.right.x * side * dist, fr.pos.y - 3.6, fr.pos.z + fr.right.z * side * dist);
      scene.add(hill);
    }

    // Evolving Photorealistic 3D Scenery Props across Zones 1, 2, and 3 (ZERO simple primitives!)
    const zone2Style = q.realm === 'unicorn' ? 'crystal_spires' : 'moon_lanterns';
    const zone3Style = q.realm === 'unicorn' ? 'dawn_arches' : 'lightning_pillars';
    for (let i = 0; i < 66; i++) {
      const t = (i + 1) / 68;
      const fr = getRouteFrame(t);
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 6.9 + (i % 3) * 2.5;
      const style = t < 0.34 ? q.propStyle : t < 0.68 ? zone2Style : zone3Style;
      populateRichRoadsideProp(
        scene, style,
        fr.pos.x + fr.right.x * side * dist,
        fr.pos.y - 0.65,
        fr.pos.z + fr.right.z * side * dist,
        i
      );
    }

    // Carved Stone Portal Archways spanning Zone transitions (PBR castle_brick + hanging glowing crystals!)
    const archStoneMat = makePBRMaterial('brick', { rx: 4, ry: 1, tint: 0xfef3c7, roughness: 0.72, normalScale: 1.5 });
    [0.2, 0.34, 0.52, 0.68, 0.84].forEach((zt, zi) => {
      const fr = getRouteFrame(zt);
      const isMajor = zt === 0.34 || zt === 0.68;
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(isMajor ? 5.9 : 5.2, isMajor ? 0.52 : 0.32, 12, 28, Math.PI),
        archStoneMat
      );
      arch.position.copy(fr.pos);
      arch.rotation.y = fr.yaw;
      scene.add(arch);
    });

    // Real Poly Haven Photogrammetry Ferns, Flowers, Grass Clumps & Moss lining BOTH curbs (cleanly outside road!)
    for (let i = 0; i < 84; i++) {
      const fr = getRouteFrame((i + 0.5) / 86);
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 5.65 + (i % 3) * 1.15;
      populateRealForegroundFoliage(
        scene,
        fr.pos.x + fr.right.x * side * dist,
        fr.pos.y - 0.45,
        fr.pos.z + fr.right.z * side * dist,
        i
      );
    }

    // Floating Rocky PBR Sky Islands with Crystal Clusters hovering above the valleys!
    floatingIslands = [];
    const islRockMat = makePBRMaterial('rock', { rx: 2, ry: 2, roughness: 0.92, normalScale: 1.6 });
    const islGrassMat = makePBRMaterial('moss', { rx: 2, ry: 2, tint: q.hillHex, roughness: 0.88 });
    for (let i = 0; i < 8; i++) {
      const fr = getRouteFrame(0.08 + i * 0.11);
      const side = i % 2 === 0 ? -1 : 1;
      const isl = new THREE.Group();
      const base = new THREE.Mesh(new THREE.ConeGeometry(4.4, 5.6, 10), islRockMat);
      base.rotation.x = Math.PI;
      base.position.y = -2.6;
      const topGrass = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.2, 0.85, 12), islGrassMat);
      const cry = buildCrystalCluster3D(q.lanternHex, 0.9);
      cry.position.y = 0.4;
      isl.add(base, topGrass, cry);
      const ix = fr.pos.x + fr.right.x * side * (23 + (i % 3) * 6);
      const iy = fr.pos.y + 13 + (i % 3) * 4;
      const iz = fr.pos.z + fr.right.z * side * (23 + (i % 3) * 6);
      isl.position.set(ix, iy, iz);
      scene.add(isl);
      floatingIslands.push({ mesh: isl, baseY: iy, phase: i * 0.9 });
    }

    // Towering PBR Summit Landmark (Multi-Tower Castle with real GLTF Castle Door OR Jagged Rock Volcano!)
    const summitFr = getRouteFrame(finaleT);
    const landmark = buildRealSummitLandmark3D(q.realm, q.curbHex);
    landmark.position.copy(summitFr.pos).addScaledVector(summitFr.tangent, 18);
    landmark.position.y -= 1.0;
    landmark.rotation.y = summitFr.yaw;
    scene.add(landmark);

    // Animated 3D Soaring Butterflies!
    const flowerPalette = [0xf472b6, 0xfacc15, 0x38bdf8, 0xc084fc, 0x4ade80, 0xfb7185];
    skyFlyers = [];
    for (let i = 0; i < 14; i++) {
      const fr = getRouteFrame((i + 0.5) / 14);
      const wingMat = new THREE.MeshBasicMaterial({ color: flowerPalette[i % flowerPalette.length], side: THREE.DoubleSide });
      const fg = new THREE.Group();
      const lw = new THREE.Mesh(new THREE.CircleGeometry(0.42, 8), wingMat); lw.position.x = -0.32;
      const rw = new THREE.Mesh(new THREE.CircleGeometry(0.42, 8), wingMat); rw.position.x = 0.32;
      fg.add(lw, rw);
      fg.position.set(fr.pos.x, fr.pos.y + 4.5 + (i % 3) * 1.5, fr.pos.z);
      scene.add(fg);
      skyFlyers.push({ mesh: fg, lw, rw, center: fr.pos.clone(), radius: 4 + (i % 4) * 2, speed: 0.001 + (i % 3) * 0.0004, phase: i * 1.3 });
    }

    // Soft Painted Translucent Wispy Clouds (NO opaque sphere balls!)
    clouds3D = [];
    ambientParticles = [];
    const cloudSpriteMat = new THREE.SpriteMaterial({ map: getSoftCloudTexture(), transparent: true, opacity: 0.78, depthWrite: false });
    for (let i = 0; i < 20; i++) {
      const fr = getRouteFrame(i / 20);
      const cl = new THREE.Sprite(cloudSpriteMat);
      const sc = 8 + (i % 4) * 3;
      cl.scale.set(sc * 1.6, sc, 1);
      cl.position.set(fr.pos.x + (Math.random() - 0.5) * 56, fr.pos.y + 15 + Math.random() * 8, fr.pos.z + (Math.random() - 0.5) * 22);
      scene.add(cl);
      clouds3D.push(cl);
    }

    const pGeo = new THREE.SphereGeometry(0.2, 6, 6);
    const pMat = new THREE.MeshBasicMaterial({ color: q.lanternHex, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 80; i++) {
      const fr = getRouteFrame(Math.random());
      const pt = new THREE.Mesh(pGeo, pMat);
      pt.position.set(fr.pos.x + (Math.random() - 0.5) * 22, fr.pos.y + 1 + Math.random() * 8, fr.pos.z + (Math.random() - 0.5) * 16);
      scene.add(pt);
      ambientParticles.push({ mesh: pt, baseY: fr.pos.y, vy: q.propStyle === 'snow_icicles' ? -0.04 : 0.025, phase: Math.random() * 6.28 });
    }

    // Spinning 3D Golden Star Coins following the winding hills!
    starCoins3D = [];
    const starGeo = new THREE.OctahedronGeometry(0.62, 0);
    const starMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.2 });
    for (let i = 1; i <= 26; i++) {
      const fr = getRouteFrame((i / 28) * 0.94);
      const coin = new THREE.Mesh(starGeo, starMat);
      coin.position.set(fr.pos.x, fr.pos.y + (i % 3 === 1 ? 3.1 : 1.5), fr.pos.z);
      scene.add(coin);
      starCoins3D.push({ mesh: coin, got: false });
    }

    // Story NPCs positioned cleanly along the winding road
    npcGroups = [];
    npcSpoken = new Set();
    const npcTs = [0.032, 0.062, 0.175];
    q.npcs.forEach((n, idx) => {
      const nt = npcTs[idx] || (0.04 + idx * 0.05);
      const fr = getRouteFrame(nt);
      const side = idx % 2 === 0 ? 1 : -1;
      const g = makeCharacter3D(n.img, n.h);
      g.position.set(fr.pos.x + fr.right.x * side * 2.5, fr.pos.y, fr.pos.z + fr.right.z * side * 2.5);
      g.userData.greetUntil = 0;
      g.userData.t = nt;
      g.userData.baseY = fr.pos.y;
      scene.add(g);
      npcGroups.push(g);
    });

    // Build all 10+ Escalating Fairytale Chapters along the winding & climbing 3D spline!
    babyShark3D = null;
    obstacles = [];
    for (let idx = 0; idx < totalQuestStages; idx++) {
      const st = q.stages[idx % q.stages.length];
      const stT = 0.095 + (idx / totalQuestStages) * 0.82;
      const rDef = q.rescues[idx % q.rescues.length];
      let rMesh = null;
      if (idx < 3) {
        const rFr = getRouteFrame(Math.min(0.95, stT + 0.018));
        rMesh = makeCharacter3D(rDef.img, rDef.h);
        rMesh.position.set(rFr.pos.x + rFr.right.x * 1.9, rFr.pos.y, rFr.pos.z + rFr.right.z * 1.9);
        scene.add(rMesh);
      }
      const prob = makeProblem(st.op, idx);
      const ob = buildStageSetpiece3D(st, stT, prob, idx, rMesh);
      if (idx === 0) ob.afterClip = `fq_${q.id}_after_1`;
      else if (idx === 1) ob.afterClip = `fq_${q.id}_after_2`;
      else if (idx === totalQuestStages - 1) ob.afterClip = `fq_${q.id}_after_3`;
      else ob.afterClip = `fq_mid_after_${((idx - 2) % 6) + 1}`;
      obstacles.push(ob);
    }

    // Custom 3D Finale Summit Plateau & Finale Prop at t = finaleT!
    const finFr = getRouteFrame(finaleT);
    finalePos.copy(finFr.pos);
    const summitPad = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 10.5, 1.2, 24),
      new THREE.MeshStandardMaterial({ color: q.roadHex, roughness: 0.6 })
    );
    summitPad.position.set(finalePos.x, finalePos.y - 0.5, finalePos.z);
    scene.add(summitPad);

    finaleMesh = buildFinaleProp3D(q.finaleKind);
    finaleMesh.position.set(finalePos.x, finalePos.y + 2.0, finalePos.z);
    scene.add(finaleMesh);

    // 3D Tap Ring
    tapRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.72, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0 })
    );
    tapRing.rotation.x = -Math.PI / 2;
    scene.add(tapRing);

    // 3D Player Hero at start of spline
    const startFr = getRouteFrame(0.005);
    heroTexIdle = loadTex(q.heroIdle);
    heroTexHappy = loadTex(q.heroHappy);
    heroGroup = makeCharacter3D(q.heroIdle, 3.1);
    heroGroup.position.copy(startFr.pos);
    scene.add(heroGroup);

    // Snap initial camera smoothly behind Hero looking along the first curve!
    camera.position.copy(startFr.pos).addScaledVector(startFr.tangent, -10.5).add(new THREE.Vector3(0, 5.4, 0));
    camera.lookAt(startFr.pos.clone().addScaledVector(startFr.tangent, 10).add(new THREE.Vector3(0, 1.9, 0)));

    // Reset state
    worldBuildGen += 1;
    const myGen = worldBuildGen;
    storyPhase = 'intro';
    heroT = 0.005; targetT = 0.005; heroOffsetX = 0; targetOffsetX = 0;
    heroPos.copy(startFr.pos);
    heroJumpY = 0; heroJumpVy = 0;
    squad = [];
    bagItems = [];
    confetti3D = [];
    partyGroups = [];
    activeObstacle = null;
    finaleTaps = 0;
    finaleOpened = false;
    puzzleHud.style.display = 'none';

    // Opening 3D cutscene prop floating/bouncing down the curving road!
    introT = 0;
    finaleOrbitT = 0;
    introActor = null;
    introProp = buildFinaleProp3D(q.finaleKind);
    introProp.scale.set(0.55, 0.55, 0.55);
    introProp.position.copy(startFr.pos).add(new THREE.Vector3(0, 3.2, 0));
    scene.add(introProp);

    updateBag();
    updateMinimap();
    const introClip = `fq_${q.id}_intro`;
    lastSpoken = introClip;
    showSpeaker(q.starImg, 18000);
    playSfx('hop', state.settings.soundEnabled, { themeId: q.realm });
    speak('', {
      enabled: state.settings.speechEnabled,
      clipId: introClip,
      onEnd: () => {
        if (!destroyed && myGen === worldBuildGen && storyPhase === 'intro') {
          setTimeout(() => {
            if (!destroyed && myGen === worldBuildGen && storyPhase === 'intro') {
              storyPhase = 'walking';
            }
          }, 350);
        }
      },
    });
  }

  function getMaxAllowedT() {
    for (const ob of obstacles) {
      if (!ob.cleared) return ob.stopT;
    }
    return finaleT - 0.015;
  }

  function doSuperJump() {
    if (heroJumpY > 0.15) return;
    const q = activeQ();
    heroJumpVy = 0.42;
    heroHappyUntil = performance.now() + 750;
    spawn3DConfetti(heroPos.x, heroPos.y + 0.8, heroPos.z, 12);
    playSfx('hop', state.settings.soundEnabled, { themeId: q.realm });
  }

  function renderPuzzleHud(ob) {
    if (!ob || ob.cleared) {
      puzzleHud.style.display = 'none';
      return;
    }
    const q = activeQ();
    puzzleHud.style.display = 'flex';
    const isSub = ob.stage.op === 'sub';
    const eq = isSub
      ? `${ob.prob.a} − ${ob.prob.b} = ?`
      : `${ob.prob.a} + ${ob.prob.b} = ?`;
    const itemIcon = ob.stage.icon;
    const subIcon = ob.stage.subIcon || '✨';
    const dots = isSub
      ? `${itemIcon.repeat(Math.min(ob.prob.a, 10))} − ${subIcon.repeat(Math.min(ob.prob.b, 8))}`
      : `${itemIcon.repeat(Math.min(ob.prob.a, 8))} + ${itemIcon.repeat(Math.min(ob.prob.b, 8))}`;

    const btnIcon = ob.kind === 'gate' ? '🔑' : itemIcon;
    const btnsHtml = ob.prob.keys
      .map((v) => `<button type="button" class="q3-tok-btn q3-key-btn" data-val="${v}">${btnIcon} ${v}</button>`)
      .join('');

    puzzleHud.innerHTML = `
      <div class="q3-eq-row">
        <span class="q3-eq">${eq}</span>
        <span class="q3-dots">${dots}</span>
      </div>
      <div class="q3-btn-row">${btnsHtml}</div>
    `;

    puzzleHud.querySelectorAll('.q3-key-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (ob.cleared) return;
        const val = Number(btn.getAttribute('data-val'));
        if (val === ob.prob.target) {
          // Cascade all 3D planks/orbs/steps into place with celebratory chimes!
          if (ob.planks && ob.planks.length) {
            ob.planks.forEach((pl, i) => {
              setTimeout(() => {
                if (destroyed) return;
                pl.material.opacity = 1.0;
                pl.scale.set(1.12, 1.35, 1.12);
                spawn3DConfetti(ob.pos.x, ob.pos.y + 1.6, ob.pos.z, 8);
                playSfx('count', state.settings.soundEnabled, { step: i, themeId: q.realm });
              }, i * 90);
            });
          }
          clearObstacle3D(ob);
        } else {
          btn.disabled = true;
          btn.style.opacity = '0.35';
          playSfx('tryagain', state.settings.soundEnabled, { themeId: q.realm });
          speak(String(val), { enabled: state.settings.speechEnabled, character: q.realm });
        }
      });
    });
  }

  function clearObstacle3D(ob) {
    const q = activeQ();
    ob.cleared = true;
    activeObstacle = null;
    puzzleHud.style.display = 'none';
    heroHappyUntil = performance.now() + 2600;
    profile.stars += 2;
    profile.totalSolved += 1;
    onSave();
    starsEl.textContent = `⭐ ${profile.stars}`;

    const r = q.rescues[ob.idx % q.rescues.length];
    bagItems[ob.idx] = r.item;
    updateBag();
    if (ob.rescueMesh && !squad.includes(ob.rescueMesh)) squad.push(ob.rescueMesh);

    spawn3DConfetti(ob.pos.x, ob.pos.y + 2.2, ob.pos.z, 55);
    playSfx('correct', state.settings.soundEnabled, { themeId: q.realm });
    playAnimalSound(r.animal, state.settings.soundEnabled);
    if (onCelebrate) onCelebrate(q.realm);

    const myGen = worldBuildGen;
    storyPhase = 'dialogue';
    setTimeout(() => {
      if (!destroyed && myGen === worldBuildGen) {
        const nextStory = ob.afterClip || r.clip;
        lastSpoken = nextStory;
        showSpeaker(r.img, 14000);
        speak('', {
          enabled: state.settings.speechEnabled,
          clipId: nextStory,
          onEnd: () => {
            if (!destroyed && myGen === worldBuildGen && storyPhase === 'dialogue') {
              setTimeout(() => {
                if (!destroyed && myGen === worldBuildGen && storyPhase === 'dialogue') {
                  storyPhase = 'walking';
                }
              }, 400);
            }
          },
        });
      }
    }, 450);

    setTimeout(() => {
      if (!destroyed && myGen === worldBuildGen) targetT = Math.min(getMaxAllowedT(), ob.t + 0.015);
    }, 650);
  }

  function openFinale3D() {
    const q = activeQ();
    finaleOpened = true;
    storyPhase = 'finale_party';
    heroHappyUntil = performance.now() + 12000;
    profile.stars += 5;
    profile.totalSolved += 1;
    profile.questsCompleted = (profile.questsCompleted || 0) + 1;
    if (!profile.completedQuests.includes(q.id)) profile.completedQuests.push(q.id);
    onSave();
    starsEl.textContent = `⭐ ${profile.stars}`;
    spawn3DConfetti(finalePos.x, finalePos.y + 3.0, finalePos.z, 95);
    playSfx('levelup', state.settings.soundEnabled, { themeId: q.realm });
    playAnimalSound(q.heroAnimal, state.settings.soundEnabled);
    const finClip = `fq_${q.id}_finale`;
    lastSpoken = finClip;
    showSpeaker(q.heroHappy, 12000);
    speak('', { enabled: state.settings.speechEnabled, clipId: finClip });
    if (onCelebrate) onCelebrate(q.realm);

    const cast = [
      { img: 'assets/img/fullbody_mom.png', h: 3.4 },
      { img: 'assets/img/fullbody_dad.png', h: 3.6 },
      { img: 'assets/img/fullbody_helen.png', h: 3.3 },
      { img: 'assets/img/fullbody_sasha1.png', h: 3.5 },
      { img: q.realm === 'dino' ? 'assets/img/unicorn_mascot.png' : 'assets/img/trex_mascot.png', h: 2.5 },
      { img: 'assets/img/mascot_pikachu.png', h: 2.1 },
      { img: 'assets/img/mascot_babyshark.png', h: 2.2 },
      { img: 'assets/img/mascot_skye.png', h: 2.0 },
      { img: 'assets/img/mascot_chase.png', h: 2.1 },
      { img: 'assets/img/cutout_family_tsocha_jump.png', h: 1.9 },
      { img: 'assets/img/cutout_family_billi_party.png', h: 1.9 },
      { img: 'assets/img/cutout_family_chaser.png', h: 1.9 },
      { img: 'assets/img/cutout_family_lusi.png', h: 1.9 },
    ];
    cast.forEach((c, idx) => {
      const ang = -Math.PI * 0.92 + (idx / (cast.length - 1)) * Math.PI * 0.84;
      const g = makeCharacter3D(c.img, c.h);
      g.position.set(finalePos.x + Math.cos(ang) * 6.4, finalePos.y, finalePos.z + Math.sin(ang) * 4.8);
      g.userData.baseY = finalePos.y;
      scene.add(g);
      partyGroups.push(g);
    });

    puzzleHud.style.display = 'flex';
    puzzleHud.innerHTML = `
      <div class="q3-btn-row">
        <button type="button" class="q3-tok-btn" id="q3-next-quest">➡️ 📖</button>
        <button type="button" class="q3-tok-btn" id="q3-pick-any">📚</button>
        <button type="button" class="q3-tok-btn" id="q3-home">🏠</button>
      </div>
    `;
    puzzleHud.querySelector('#q3-next-quest').addEventListener('click', () => {
      currentQuestIndex = (currentQuestIndex + 1) % QUESTS_10.length;
      build3DWorld();
    });
    puzzleHud.querySelector('#q3-pick-any').addEventListener('click', () => {
      renderQuestPicker();
      pickerEl.style.display = 'flex';
    });
    puzzleHud.querySelector('#q3-home').addEventListener('click', () => cleanupAndBack());
  }

  // === 3D INTERACTION ===
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  renderer.domElement.addEventListener('pointerdown', (e) => {
    const q = activeQ();
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    if (babyShark3D && raycaster.intersectObject(babyShark3D, true).length > 0) {
      sharkJumpUntil = performance.now() + 1400;
      spawn3DConfetti(babyShark3D.position.x, 1.5, babyShark3D.position.z, 20);
      playSfx('pop', state.settings.soundEnabled, { themeId: q.realm });
      speak('', { enabled: state.settings.speechEnabled, clipId: 'fam_babyshark' });
      return;
    }

    if (!finaleOpened && finaleMesh && raycaster.intersectObject(finaleMesh, true).length > 0) {
      if (heroPos.distanceTo(finalePos) > 14) return;
      finaleTaps += 1;
      spawn3DConfetti(finalePos.x, finalePos.y + 2.2, finalePos.z, 26);
      playSfx('crack', state.settings.soundEnabled, { step: finaleTaps, themeId: q.realm });
      finaleMesh.scale.multiplyScalar(1.12);
      if (finaleTaps >= 3) openFinale3D();
      return;
    }

    for (let i = 0; i < npcGroups.length; i++) {
      if (raycaster.intersectObject(npcGroups[i], true).length > 0) {
        const n = q.npcs[i];
        npcGroups[i].userData.greetUntil = performance.now() + 2400;
        playAnimalSound(n.animal, state.settings.soundEnabled);
        spawn3DConfetti(npcGroups[i].position.x, npcGroups[i].position.y + 2.4, npcGroups[i].position.z, 18);
        return;
      }
    }

    const hits = raycaster.intersectObject(groundMesh, false);
    if (hits.length > 0) {
      const pt = hits[0].point;
      targetOffsetX = Math.max(-2.2, Math.min(2.2, (e.clientX / window.innerWidth - 0.5) * 4.4));
      tapRing.position.set(pt.x, heroPos.y + 0.22, pt.z);
      tapRing.material.opacity = 0.95;
      tapRing.scale.set(0.6, 0.6, 0.6);
      playSfx('tap', state.settings.soundEnabled, { themeId: q.realm });
    }
  });

  root.querySelector('#q3-jump').addEventListener('click', (e) => {
    e.stopPropagation();
    doSuperJump();
  });

  root.querySelector('#q3-open-picker').addEventListener('click', () => {
    renderQuestPicker();
    pickerEl.style.display = 'flex';
    playSfx('tap', state.settings.soundEnabled);
  });
  root.querySelector('#q3-picker-close').addEventListener('click', () => {
    pickerEl.style.display = 'none';
    playSfx('tap', state.settings.soundEnabled);
  });

  const onResize = () => {
    if (!renderer || !camera) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  function cleanupAndBack() {
    destroyed = true;
    stopSpeaking();
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', onResize);
    if (renderer) renderer.dispose();
    playSfx('tap', state.settings.soundEnabled);
    onBack();
  }

  root.querySelector('#q3-back').addEventListener('click', cleanupAndBack);
  root.querySelector('#q3-hear').addEventListener('click', () => {
    const q = activeQ();
    if (activeObstacle !== null) {
      showSpeaker(q.starImg, 8000);
      speak('', { enabled: state.settings.speechEnabled, clipIds: getObstacleQuestionClips(obstacles[activeObstacle]) });
    } else if (lastSpoken) {
      showSpeaker(q.starImg, 8000);
      speak('', { enabled: state.settings.speechEnabled, clipId: lastSpoken });
    }
  });

  let lastMiniAt = 0;

  function animate(now) {
    if (destroyed) return;
    const q = activeQ();

    const maxT = getMaxAllowedT();
    if (storyPhase === 'walking') {
      targetT = Math.min(maxT, heroT + 0.015);
      targetOffsetX += (0 - targetOffsetX) * 0.025;
      if (heroT >= finaleT - 0.02 && obstacles.every((o) => o.cleared)) {
        storyPhase = 'finale_wait';
        heroHappyUntil = now + 4000;
      }
    }

    const dt = targetT - heroT;
    let moving = false;
    if (Math.abs(dt) > 0.00025) {
      moving = true;
      const stepT = Math.min(Math.abs(dt), (storyPhase === 'walking' ? 0.19 : 0.24) / routeLength);
      heroT += Math.sign(dt) * stepT;
      walkPhase += 0.26;
    } else {
      walkPhase += 0.05;
    }
    heroOffsetX += (targetOffsetX - heroOffsetX) * 0.08;

    const hFr = getRouteFrame(heroT);
    heroPos.copy(hFr.pos).addScaledVector(hFr.right, heroOffsetX);

    // Smoothly evolve the 3D Scene Atmosphere (Sky, Fog, Lighting) across Zones 1 -> 2 -> 3!
    if (zoneColors.length === 3) {
      const curSky = new THREE.Color();
      const curFog = new THREE.Color();
      if (heroT < 0.5) {
        const f = Math.min(1, heroT / 0.5);
        curSky.copy(zoneColors[0].sky).lerp(zoneColors[1].sky, f);
        curFog.copy(zoneColors[0].fog).lerp(zoneColors[1].fog, f);
      } else {
        const f = Math.min(1, (heroT - 0.5) / 0.5);
        curSky.copy(zoneColors[1].sky).lerp(zoneColors[2].sky, f);
        curFog.copy(zoneColors[1].fog).lerp(zoneColors[2].fog, f);
      }
      scene.background.copy(curSky);
      scene.fog.color.copy(curFog);
      if (skyDomeMesh) {
        skyDomeMesh.position.set(heroPos.x, heroPos.y + 10, heroPos.z);
        skyDomeMesh.material.color.copy(curSky);
      }
    }

    heroJumpY += heroJumpVy;
    heroJumpVy -= 0.026;
    if (heroJumpY < 0) { heroJumpY = 0; heroJumpVy = 0; }

    const stepHop = moving && heroJumpY < 0.05 ? Math.abs(Math.sin(walkPhase)) * 0.45 : 0;
    heroGroup.position.set(heroPos.x, heroPos.y + stepHop + heroJumpY, heroPos.z);
    const wantHappy = now < heroHappyUntil || heroJumpY > 0.35;
    if (heroGroup.userData.mat.map !== (wantHappy ? heroTexHappy : heroTexIdle)) {
      heroGroup.userData.mat.map = wantHappy ? heroTexHappy : heroTexIdle;
      heroGroup.userData.mat.needsUpdate = true;
    }
    heroGroup.userData.shadow.position.y = 0.08 - (stepHop + heroJumpY);

    // Dynamic 3D Perspective-Changing Chase Camera (turns with curves, tilts up on climbs, sweeps scenic angles!)
    if (finaleOpened) {
      finaleOrbitT += 0.012;
      camera.position.x += (finalePos.x + Math.sin(finaleOrbitT) * 12 - camera.position.x) * 0.05;
      camera.position.y += (finalePos.y + 6.4 - camera.position.y) * 0.05;
      camera.position.z += (finalePos.z + Math.cos(finaleOrbitT) * 12 - camera.position.z) * 0.05;
      camera.lookAt(finalePos.x, finalePos.y + 2.2, finalePos.z);
    } else {
      const scenicSway = Math.sin(heroT * Math.PI * 6) * 2.2;
      const climbBoost = Math.max(0, hFr.tangent.y * 5.0);
      const desiredCam = heroPos.clone()
        .addScaledVector(hFr.tangent, -10.8)
        .addScaledVector(hFr.right, scenicSway)
        .add(new THREE.Vector3(0, 5.2 + climbBoost + heroJumpY * 0.35, 0));
      camera.position.lerp(desiredCam, 0.075);
      const lookTarget = heroPos.clone()
        .addScaledVector(hFr.tangent, 11.0)
        .add(new THREE.Vector3(0, 1.9 + hFr.tangent.y * 3.0, 0));
      camera.lookAt(lookTarget);
    }

    // Opening 3D cutscene prop floating along the first winding curve!
    if (introT < 1 && introProp) {
      introT += 0.0055;
      const p = Math.max(0, (introT - 0.1) / 0.9);
      const iFr = getRouteFrame(0.01 + p * 0.14);
      introProp.position.set(
        iFr.pos.x + iFr.right.x * Math.sin(p * Math.PI * 3) * 1.1,
        iFr.pos.y + 1.8 + Math.abs(Math.sin(p * Math.PI * 8)) * 1.4,
        iFr.pos.z + iFr.right.z * Math.sin(p * Math.PI * 3) * 1.1
      );
      introProp.rotation.y += 0.12;
      if (introT >= 1) introProp.visible = false;
    }

    // Growing 3D Rescue Squad following along the exact same winding, climbing 3D spline!
    squad.forEach((m, idx) => {
      const sT = Math.max(0.001, heroT - (0.0085 + idx * 0.006));
      const sFr = getRouteFrame(sT);
      const sideX = idx % 2 === 0 ? -1.8 : 1.8;
      const wx = sFr.pos.x + sFr.right.x * sideX;
      const wz = sFr.pos.z + sFr.right.z * sideX;
      m.position.x += (wx - m.position.x) * 0.1;
      m.position.z += (wz - m.position.z) * 0.1;
      m.position.y = sFr.pos.y + (moving ? Math.abs(Math.sin(walkPhase - idx)) * 0.35 : 0);
    });

    for (const c of starCoins3D) {
      if (c.got) continue;
      c.mesh.rotation.y += 0.045;
      if (heroPos.distanceTo(c.mesh.position) < 3.1) {
        c.got = true;
        c.mesh.visible = false;
        profile.stars += 1;
        onSave();
        starsEl.textContent = `⭐ ${profile.stars}`;
        spawn3DConfetti(c.mesh.position.x, c.mesh.position.y, c.mesh.position.z, 14);
        playSfx('count', state.settings.soundEnabled, { step: profile.stars % 10, themeId: q.realm });
      }
    }

    clouds3D.forEach((cl, i) => {
      cl.position.x += (i % 2 === 0 ? 0.015 : -0.012);
    });

    ambientParticles.forEach((ap) => {
      ap.mesh.position.y += ap.vy;
      ap.mesh.position.x += Math.sin(now / 700 + ap.phase) * 0.012;
      if (ap.mesh.position.y > ap.baseY + 10) ap.mesh.position.y = ap.baseY + 0.8;
      if (ap.mesh.position.y < ap.baseY + 0.5) ap.mesh.position.y = ap.baseY + 9.5;
    });

    floatingIslands.forEach((fi) => {
      fi.mesh.position.y = fi.baseY + Math.sin(now / 950 + fi.phase) * 0.85;
      fi.mesh.rotation.y += 0.003;
    });

    skyFlyers.forEach((sf) => {
      const ang = now * sf.speed + sf.phase;
      sf.mesh.position.set(
        sf.center.x + Math.cos(ang) * sf.radius,
        sf.center.y + 4.2 + Math.sin(ang * 2.1) * 1.1,
        sf.center.z + Math.sin(ang) * sf.radius
      );
      const flap = Math.sin(now / 75 + sf.phase) * 0.85;
      sf.lw.rotation.y = flap;
      sf.rw.rotation.y = -flap;
    });

    q.npcs.forEach((n, idx) => {
      const g = npcGroups[idx];
      if (storyPhase === 'walking' && !npcSpoken.has(idx) && Math.abs(heroT - g.userData.t) < 0.011) {
        npcSpoken.add(idx);
        storyPhase = 'dialogue';
        targetT = heroT;
        const myGen = worldBuildGen;
        g.userData.greetUntil = now + 3200;
        lastSpoken = n.clip;
        showSpeaker(n.img, 8000);
        playAnimalSound(n.animal, state.settings.soundEnabled);
        speak('', {
          enabled: state.settings.speechEnabled,
          clipId: n.clip,
          onEnd: () => {
            if (!destroyed && myGen === worldBuildGen && storyPhase === 'dialogue') {
              setTimeout(() => {
                if (!destroyed && myGen === worldBuildGen && storyPhase === 'dialogue') {
                  storyPhase = 'walking';
                }
              }, 350);
            }
          },
        });
        spawn3DConfetti(g.position.x, g.position.y + 2.4, g.position.z, 18);
        if (n.joins && !squad.includes(g)) squad.push(g);
      }
      if (!squad.includes(g)) {
        g.position.y = g.userData.baseY + (now < g.userData.greetUntil ? Math.abs(Math.sin(now / 140)) * 0.85 : 0);
      }
    });

    let foundOb = null;
    for (const ob of obstacles) {
      if (!ob.cleared && Math.abs(heroT - ob.stopT) < 0.006) {
        foundOb = ob.idx;
        if (activeObstacle !== ob.idx) {
          activeObstacle = ob.idx;
          storyPhase = 'puzzle';
          targetT = ob.stopT;
          const qClips = getObstacleQuestionClips(ob);
          renderPuzzleHud(ob);
          setTimeout(() => {
            if (!destroyed && activeObstacle === ob.idx && !ob.cleared) {
              showSpeaker(q.starImg, 12000);
              speak('', { enabled: state.settings.speechEnabled, clipIds: qClips });
            }
          }, 350);
        }
        break;
      }
    }
    if (foundOb === null && activeObstacle !== null) {
      activeObstacle = null;
      puzzleHud.style.display = 'none';
    }

    // Animate 3D Setpiece Clearing across all 6 mechanics!
    for (const ob of obstacles) {
      if (ob.cleared && ob.clearAnim < 1) {
        ob.clearAnim = Math.min(1, ob.clearAnim + 0.025);
        if (ob.kind === 'gate') {
          ob.leftPivot.rotation.y = -ob.clearAnim * (Math.PI * 0.62);
          ob.rightPivot.rotation.y = ob.clearAnim * (Math.PI * 0.62);
        } else if (ob.kind === 'feed_friend') {
          ob.mesh.position.x = ob.clearAnim * 4.6;
          ob.mesh.position.y = Math.sin(ob.clearAnim * Math.PI) * 1.4;
        } else if (ob.kind === 'clear_blocker') {
          ob.mesh.position.y = ob.clearAnim * 18;
          ob.mesh.rotation.y = ob.clearAnim * Math.PI * 2;
        } else if (ob.kind === 'magic_cauldron' || ob.kind === 'tower_stairs') {
          ob.mesh.position.x = ob.clearAnim * 5.2;
        }
      }
    }

    if (finaleMesh) {
      finaleMesh.rotation.y += finaleOpened ? 0.08 : 0.025;
      finaleMesh.position.y = finalePos.y + 2.0 + Math.sin(now / 260) * 0.25;
    }
    partyGroups.forEach((pg, i) => {
      pg.position.y = pg.userData.baseY + Math.abs(Math.sin(now / 220 + i)) * 0.9;
    });

    if (tapRing && tapRing.material.opacity > 0.01) {
      tapRing.material.opacity -= 0.03;
      tapRing.scale.multiplyScalar(1.03);
    }

    for (let i = confetti3D.length - 1; i >= 0; i--) {
      const c = confetti3D[i];
      c.mesh.position.x += c.vx;
      c.mesh.position.y += c.vy;
      c.mesh.position.z += c.vz;
      c.vy -= 0.012;
      c.mesh.rotation.x += c.rx;
      c.mesh.rotation.y += c.ry;
      c.life -= 0.016;
      if (c.life <= 0 || c.mesh.position.y < -1) {
        scene.remove(c.mesh);
        confetti3D.splice(i, 1);
      }
    }

    if (now - lastMiniAt > 120) { lastMiniAt = now; updateMinimap(); }
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  build3DWorld();
  rafId = requestAnimationFrame(animate);
}
