// v70 — 10 COMPLETELY SEPARATE 3D FAIRYTALE QUESTS POWERED BY THREE.JS!
// Each quest has its own distinct 3D world atmosphere, lighting, road, custom 3D scenery props,
// unique 3-stage interactive setpiece sequence (from 6 modular 3D mechanics), custom 3D finale prop,
// starring cast, fairytale Narrator story, and visual 10-Quest Storybook Picker!

import * as THREE from './lib/three.module.min.js';
import { THEMES } from './config.js';
import { playSfx, speak, stopSpeaking, playAnimalSound } from './audio.js';
import {
  setAssetQualityMode, makePBRMaterial, buildSkyEnvironmentMap, getAnimatedWaterNormalTex,
  getSunbeamTexture, getBiomeParticleTexture, buildHorizonMistCylinder,
  buildChunkyBoulder3D, getStarSparkleTexture,
  getSoftGlowTexture, getSoftShadowTexture, buildSculptedStarCoin3D,
  getSoftCloudTexture, getButterflyWingTex, placeRealModel,
  placeGlowingRoadLamp, buildRealBridgeSetpiece3D, buildRealCastleGate3D,
  buildRealSummitLandmark3D, buildRealZonePortal3D,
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
    skyPano: 'assets/img/world_pano_candy.jpg?v=78', groundTex: 'assets/img/tex_meadow_uni.jpg',
    skyTint: 0xffffff, fogHex: 0xfce7f3, sunHex: 0xfff7ed,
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
    skyPano: 'assets/img/world_pano_night.jpg?v=78', groundTex: 'assets/img/tex_meadow_uni.jpg',
    skyTint: 0xffffff, fogHex: 0x312e81, sunHex: 0xd8b4fe,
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
    starImg: 'assets/img/fullbody_helen.png?v=78',
    heroIdle: 'assets/img/unicorn_mascot.png', heroHappy: 'assets/img/unicorn_happy.png', heroAnimal: 'unicorn',
    skyPano: 'assets/img/world_pano_night.jpg?v=78', groundTex: 'assets/img/tex_meadow_uni.jpg',
    skyTint: 0xe0e7ff, fogHex: 0x4c1d95, sunHex: 0x99f6e4,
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
    skyPano: 'assets/img/world_pano_snow.jpg?v=78', groundTex: 'assets/img/tex_meadow_dino.jpg',
    skyTint: 0xffffff, fogHex: 0xdbeafe, sunHex: 0xfff1f2,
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
    skyPano: 'assets/img/world_pano_ocean.jpg?v=78', groundTex: 'assets/img/tex_meadow_dino.jpg',
    skyTint: 0xffffff, fogHex: 0x22d3ee, sunHex: 0xfff1d6,
    grassTint: 0x38bdf8, hillHex: 0x67e8f9, roadHex: 0xfde68a, curbHex: 0xf43f5e, lanternHex: 0x67e8f9,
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
    skyPano: 'assets/img/world_pano_thunder.jpg?v=78', groundTex: 'assets/img/tex_meadow_dino.jpg',
    skyTint: 0xffffff, fogHex: 0x7e22ce, sunHex: 0xfef08a,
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
    skyPano: 'assets/img/world_pano_canyon.jpg?v=78', groundTex: 'assets/img/tex_meadow_dino.jpg',
    skyTint: 0xffffff, fogHex: 0xfed7aa, sunHex: 0xfffbeb,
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

export function renderStoryQuest3D(root, state, profile, { onBack, onSave, onCelebrate, initialQuestIndex = null }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  if (!Array.isArray(profile.completedQuests)) profile.completedQuests = [];
  let currentQuestIndex = theme.id === 'dino' ? 5 : 0;
  if (Number.isInteger(initialQuestIndex) && initialQuestIndex >= 0 && initialQuestIndex < QUESTS_10.length) {
    currentQuestIndex = initialQuestIndex;
  } else {
    // Auto-start on the next uncompleted quest in the player's preferred realm!
    const realmStart = theme.id === 'dino' ? 5 : 0;
    for (let i = 0; i < 5; i++) {
      if (!profile.completedQuests.includes(QUESTS_10[realmStart + i].id)) {
        currentQuestIndex = realmStart + i;
        break;
      }
    }
  }

  function syncQuestUrl() {
    try {
      const u = new URL(window.location.href);
      u.searchParams.set('quest', String((currentQuestIndex % QUESTS_10.length) + 1));
      window.history.replaceState(null, '', u.pathname + '?' + u.searchParams.toString());
    } catch (_) {}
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
        <button class="pill-btn toy-pill" id="q3-perf-toggle" aria-label="Lightweight Graphics Mode" title="Lightweight Mode (Auto-Adapts FPS)">✨</button>
        <button class="pill-btn toy-pill" id="q3-open-picker" aria-label="10 Fairytale Quests">📖</button>
        <button class="pill-btn toy-pill" id="q3-hear" aria-label="Hear Again">🔊</button>
      </div>
    </header>
    <div id="q3-chapter-banner" class="q3-chapter-banner" style="display:none;"></div>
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
  const chapterBanner = root.querySelector('#q3-chapter-banner');
  const pickerEl = root.querySelector('#q3-picker');
  const pickerGrid = root.querySelector('#q3-picker-grid');
  const perfToggleBtn = root.querySelector('#q3-perf-toggle');
  let speakerTimer = null;
  let chapterTimer = null;

  function showChapterBanner(imgSrc, badgeHtml, durationMs = 3400) {
    if (!chapterBanner) return;
    chapterBanner.innerHTML = `<img src="${imgSrc}" alt="" /><span>${badgeHtml}</span>`;
    chapterBanner.style.display = 'flex';
    clearTimeout(chapterTimer);
    chapterTimer = setTimeout(() => {
      if (chapterBanner) chapterBanner.style.display = 'none';
    }, durationMs);
  }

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
      // Show 3 mini circular cast portraits so non-readers recognize each fairytale immediately!
      const castImgs = Array.from(new Set([q.npcs[0]?.img, q.npcs[1]?.img, q.rescues[0]?.img].filter(Boolean))).slice(0, 3);
      const castHtml = castImgs.map((src) => `<img class="q3-mini-cast" src="${src}" alt="" />`).join('');
      return `
        <button type="button" class="q3-quest-tile ${isCur ? 'active' : ''}" data-qidx="${idx}" style="background:${q.cardBg};">
          <span class="q3-tile-num">${idx + 1}</span>
          ${done ? '<span class="q3-tile-done">⭐</span>' : ''}
          <img class="q3-tile-img" src="${q.starImg}" alt="" />
          <span class="q3-tile-icon">${q.icon}</span>
          <span class="q3-tile-cast">${castHtml}</span>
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

  // === ADAPTIVE GRAPHICS & LIGHTWEIGHT MODE ENGINE (Auto-Detects 4GB Tablets & Adapts to Live FPS!) ===
  const isTouchMobile = /Android|iPad|iPhone|Silk|KF[A-Z]{2}|Tablet|Mobile/i.test(navigator.userAgent || '')
    || (navigator.maxTouchPoints > 1 && window.innerWidth <= 1366);
  const startPreferLite = !!state.settings.lightweightMode || isTouchMobile;

  renderer = new THREE.WebGLRenderer({
    antialias: !startPreferLite,
    powerPreference: startPreferLite ? 'default' : 'high-performance',
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  // All characters & trees use soft radial contact shadow decals, so disabling Three.js shadowMap saves huge mobile GPU cost!
  renderer.shadowMap.enabled = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = startPreferLite ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  mount.appendChild(renderer.domElement);

  function detectInitialTier() {
    if (state.settings.lightweightMode) return 0; // Forced Lightweight Mode
    const mem = navigator.deviceMemory || 8;
    const cores = navigator.hardwareConcurrency || 8;
    let gpuName = '';
    try {
      const gl = renderer.getContext();
      const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) gpuName = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    } catch (_) {}
    const isBudgetMobileGpu = /Mali-4|Mali-T|Mali-G3|Mali-G5|Adreno\s*\(TM\)\s*[345]|Adreno\s*\(TM\)\s*61|PowerVR|IMG|VideoCore/i.test(gpuName);
    // 4GB RAM tablets (deviceMemory <= 4) boot directly into Ultra-Lightweight Mode so RAM/VRAM never spikes or freezes!
    if (isTouchMobile && (mem <= 4 || cores <= 4 || isBudgetMobileGpu)) return 0;
    if (isTouchMobile) return 1; // Smooth Balanced HD on 6GB-8GB+ tablets!
    return 2; // Full Pixar quality on desktop!
  }

  // activeTier: 2 = High (Full Pixar), 1 = Balanced (Smooth Tablet), 0 = Lightweight (Ultra-Fast / Low-RAM)
  let activeTier = detectInitialTier();
  let worldBuiltLite = false;
  let sceneEnvMap = null;
  let rimLight = null;
  let cullables = [];
  let cullFrameCounter = 0;
  let lastFrameAt = 0;
  let worldBuiltAt = 0;
  let fpsWinStart = 0;
  let fpsWinFrames = 0;
  let lowFpsStreak = 0;
  let highFpsStreak = 0;
  let lastDowngradeAt = 0;
  let measuredFps = 60;

  function updatePerfButtonUI() {
    if (!perfToggleBtn) return;
    const isManualLite = !!state.settings.lightweightMode;
    const isLiteNow = activeTier === 0;
    perfToggleBtn.textContent = isLiteNow ? '🪶' : '✨';
    perfToggleBtn.classList.toggle('q3-perf-lite', isManualLite);
    perfToggleBtn.classList.toggle('q3-perf-auto', !isManualLite && isLiteNow);
    perfToggleBtn.title = isManualLite
      ? 'Lightweight Mode ON (Tap for Auto/Full HD)'
      : isLiteNow
        ? 'Auto-Adapted to Lightweight Mode for smooth FPS & low RAM (Tap to Lock Lite)'
        : activeTier === 1
          ? 'Auto-Balanced Tablet Mode (Tap for Ultra-Lightweight Mode)'
          : 'Full HD Mode with Auto-FPS Adaptation (Tap for Lightweight Mode)';
  }

  function applyQualityTier(tier) {
    activeTier = Math.max(0, Math.min(2, tier));
    const dpr = window.devicePixelRatio || 1;
    const maxDpr = activeTier === 2 ? 1.75 : activeTier === 1 ? 1.15 : 0.85;
    renderer.setPixelRatio(Math.min(dpr, maxDpr));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = activeTier === 0 ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
    if (scene) {
      scene.environment = activeTier === 2 ? sceneEnvMap : null;
    }
    if (rimLight) rimLight.visible = activeTier >= 1;
    if (mistCylinder) mistCylinder.visible = activeTier >= 1;
    sunbeams3D.forEach((sb) => { sb.mesh.visible = activeTier === 2; });
    floatingIslands.forEach((fi) => { fi.mesh.visible = activeTier === 2; });
    clouds3D.forEach((cl, i) => { cl.visible = activeTier === 2 || (activeTier === 1 && i % 2 === 0); });
    const maxWeather = activeTier === 2 ? 76 : activeTier === 1 ? 26 : 12;
    ambientParticles.forEach((ap, i) => { ap.mesh.visible = i < maxWeather; });
    const maxFlyers = activeTier === 2 ? 14 : activeTier === 1 ? 8 : 4;
    skyFlyers.forEach((sf, i) => { sf.mesh.visible = i < maxFlyers; });
    if (activeTier < 2) {
      heroPuffs.forEach((pf) => { pf.life = 0; pf.sprite.material.opacity = 0; });
    }
    updateCullables(true);
    updatePerfButtonUI();
    window.__quest3dPerf = {
      tier: activeTier,
      manualLite: !!state.settings.lightweightMode,
      worldBuiltLite,
      fps: Math.round(measuredFps),
      pixelRatio: Number(renderer.getPixelRatio().toFixed(2)),
    };
  }

  function updateCullables(force = false) {
    if (!cullables.length) return;
    cullFrameCounter = (cullFrameCounter + 1) % 6;
    if (!force && cullFrameCounter !== 0) return;
    const rad = activeTier === 2 ? 230 : activeTier === 1 ? 130 : 92;
    const radSq = rad * rad;
    const hx = heroPos.x, hz = heroPos.z;
    for (let i = 0; i < cullables.length; i++) {
      const c = cullables[i];
      if (activeTier === 0 && c.heavy) {
        c.obj.visible = false;
        continue;
      }
      const dx = c.x - hx;
      const dz = c.z - hz;
      c.obj.visible = (dx * dx + dz * dz) <= radSq;
    }
  }

  function updateAdaptivePerformance(now, rawDtMs) {
    if (state.settings.lightweightMode) return; // Manual Lite lock
    if (now - worldBuiltAt < 2200) {
      fpsWinStart = now;
      fpsWinFrames = 0;
      return;
    }
    if (rawDtMs > 300) {
      // Ignore background-tab / dialog pauses
      fpsWinStart = now;
      fpsWinFrames = 0;
      return;
    }
    if (!fpsWinStart) fpsWinStart = now;
    fpsWinFrames += 1;
    const elapsed = now - fpsWinStart;
    if (elapsed < 1200) return;
    measuredFps = (fpsWinFrames * 1000) / elapsed;
    fpsWinStart = now;
    fpsWinFrames = 0;

    if (window.__quest3dPerf) window.__quest3dPerf.fps = Math.round(measuredFps);

    if (activeTier === 2) {
      if (measuredFps < 18) {
        lastDowngradeAt = now;
        lowFpsStreak = 0;
        applyQualityTier(1);
      } else if (measuredFps < 33) {
        lowFpsStreak += 1;
        if (lowFpsStreak >= 2) {
          lastDowngradeAt = now;
          lowFpsStreak = 0;
          applyQualityTier(1);
        }
      } else {
        lowFpsStreak = 0;
      }
    } else if (activeTier === 1) {
      if (measuredFps < 15) {
        lastDowngradeAt = now;
        lowFpsStreak = 0;
        applyQualityTier(0);
      } else if (measuredFps < 25) {
        lowFpsStreak += 1;
        highFpsStreak = 0;
        if (lowFpsStreak >= 2) {
          lastDowngradeAt = now;
          lowFpsStreak = 0;
          applyQualityTier(0);
        }
      } else if (measuredFps >= 52 && !worldBuiltLite && now - lastDowngradeAt > 15000) {
        lowFpsStreak = 0;
        highFpsStreak += 1;
        if (highFpsStreak >= 6) {
          highFpsStreak = 0;
          applyQualityTier(2);
        }
      } else {
        lowFpsStreak = 0;
        highFpsStreak = 0;
      }
    }
  }

  function disposeScene(disposeSprites = false) {
    if (scene) {
      scene.traverse((obj) => {
        if (obj.userData && obj.userData.ownedGeo && obj.geometry && typeof obj.geometry.dispose === 'function') {
          obj.geometry.dispose();
        }
      });
      scene.clear();
    }
    if (sceneEnvMap && typeof sceneEnvMap.dispose === 'function') {
      sceneEnvMap.dispose();
      sceneEnvMap = null;
    }
    if (disposeSprites) {
      spriteTexCache.forEach((t) => { if (t && typeof t.dispose === 'function') t.dispose(); });
      spriteTexCache.clear();
    }
    if (renderer && renderer.renderLists) renderer.renderLists.dispose();
    cullables = [];
  }

  // Pre-allocated scratch math objects (zero per-frame GC stutters on mobile!)
  const _tmpSky = new THREE.Color();
  const _tmpFog = new THREE.Color();
  const _tmpWhite = new THREE.Color(0xffffff);
  const _tmpNormal = new THREE.Vector3();
  const _tmpDesiredCam = new THREE.Vector3();
  const _tmpLookTarget = new THREE.Vector3();

  updatePerfButtonUI();

  const texLoader = new THREE.TextureLoader();
  const spriteTexCache = new Map();
  function loadTex(url) {
    if (spriteTexCache.has(url)) return spriteTexCache.get(url);
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    if (activeTier === 0) {
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
    }
    spriteTexCache.set(url, t);
    return t;
  }

  function makeCharacter3D(imgUrl, height = 3.0) {
    const group = new THREE.Group();
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(height * 0.92, height * 0.92),
      new THREE.MeshBasicMaterial({
        map: getSoftShadowTexture(), transparent: true, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -4,
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.14;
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

  // Build 6 evenly-spaced zero-duplicate NPCs along all 3 Acts (t = 0.04, 0.18, 0.36, 0.56, 0.72, 0.85)!
  const LATE_NPCS = {
    q1: [
      { img: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'unicorn', h: 2.1, joins: true },
      { img: 'assets/img/fullbody_helen.png', clip: 'fam_helen', animal: 'unicorn', h: 3.4, joins: false },
      { img: 'assets/img/mascot_chase.png', clip: 'fam_chase', animal: 'dog2', h: 2.2, joins: true },
    ],
    q2: [
      { img: 'assets/img/mascot_chase.png', clip: 'fam_chase', animal: 'dog2', h: 2.2, joins: true },
      { img: 'assets/img/fullbody_sasha1.png', clip: 'fam_sasha1', animal: 'unicorn', h: 3.6, joins: false },
      { img: 'assets/img/cutout_family_lusi.png', clip: 'greet_dog', animal: 'dog2', h: 1.9, joins: true },
    ],
    q3: [
      { img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog1', h: 2.1, joins: true },
      { img: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'unicorn', h: 3.7, joins: false },
      { img: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'unicorn', h: 2.1, joins: true },
    ],
    q4: [
      { img: 'assets/img/mascot_chase.png', clip: 'fam_chase', animal: 'dog2', h: 2.2, joins: true },
      { img: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'unicorn', h: 3.7, joins: false },
      { img: 'assets/img/cutout_family_lusi.png', clip: 'greet_dog', animal: 'dog2', h: 1.9, joins: true },
    ],
    q5: [
      { img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog1', h: 2.1, joins: true },
      { img: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'unicorn', h: 3.7, joins: false },
      { img: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'unicorn', h: 2.1, joins: true },
    ],
    q6: [
      { img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog1', h: 2.1, joins: true },
      { img: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'dino', h: 3.5, joins: false },
      { img: 'assets/img/cutout_family_billi.png', clip: 'greet_dog', animal: 'dog2', h: 1.9, joins: true },
    ],
    q7: [
      { img: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'dino', h: 2.1, joins: true },
      { img: 'assets/img/fullbody_sasha1.png', clip: 'fam_sasha1', animal: 'dino', h: 3.6, joins: false },
      { img: 'assets/img/cutout_family_dog_tsocha.png', clip: 'greet_dog', animal: 'dog1', h: 1.9, joins: true },
    ],
    q8: [
      { img: 'assets/img/mascot_chase.png', clip: 'fam_chase', animal: 'dog2', h: 2.2, joins: true },
      { img: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'dino', h: 3.7, joins: false },
      { img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog1', h: 2.1, joins: true },
    ],
    q9: [
      { img: 'assets/img/mascot_skye.png', clip: 'fam_skye', animal: 'dog1', h: 2.1, joins: true },
      { img: 'assets/img/fullbody_mom.png', clip: 'fam_mom', animal: 'dino', h: 3.5, joins: false },
      { img: 'assets/img/cutout_family_dog_tsocha.png', clip: 'greet_dog', animal: 'dog1', h: 1.9, joins: true },
    ],
    q10: [
      { img: 'assets/img/mascot_pikachu.png', clip: 'fam_pikachu', animal: 'dino', h: 2.1, joins: true },
      { img: 'assets/img/fullbody_dad.png', clip: 'fam_dad', animal: 'dino', h: 3.7, joins: false },
      { img: 'assets/img/mascot_babyshark.png', clip: 'fam_babyshark', animal: 'dino', h: 2.2, joins: true },
    ],
  };

  function getQuestNpcs(q) {
    return [...q.npcs, ...(LATE_NPCS[q.id] || [])];
  }

  function getObstacleQuestionClips(ob) {
    const p = ob.prob;
    const q = activeQ();
    // 3-Act Movie Pacing: Signature Setpiece #1 at Q1, #2 at Q5 (Midpoint), #3 at Final Question!
    if (ob.sigNum) {
      const sn = `s${ob.sigNum}`;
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
  let scene, camera, hemiLight, sunLight, skyDomeMesh, mistCylinder;
  let sunbeams3D = [];
  let heroPuffs = [];
  let lastFootStepSign = 1;
  let wasAirborne = false;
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
  let lampGlows = [];
  let starCoins3D = [];
  let npcGroups = [];
  let npcSpoken = new Set();
  let actTriggered = new Set();
  let babyShark3D = null;
  let sharkJumpUntil = 0;
  let obstacles = [];
  let activeObstacle = null;
  let squad = [];
  let squadCheerUntil = 0;
  let firstTryStreak = 0;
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

  // Build a true 3D winding & climbing road ribbon mesh that leaves CLEAN OPEN RIVER GAPS at bridge positions!
  function buildRibbonMesh(curve, halfWidth, yOffset, segments, material, bridgeTs = []) {
    const positions = [];
    const uvs = [];
    const indices = [];
    const vRepeat = Math.max(12, Math.round(routeLength / (halfWidth * 2.2)));
    const gapHalfT = 5.4 / routeLength;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tan, UP).normalize();
      positions.push(
        p.x - right.x * halfWidth, p.y + yOffset, p.z - right.z * halfWidth,
        p.x + right.x * halfWidth, p.y + yOffset, p.z + right.z * halfWidth
      );
      uvs.push(0, t * vRepeat, 1, t * vRepeat);
      if (i < segments) {
        const midT = (i + 0.5) / segments;
        const inBridgeGap = bridgeTs.some((bt) => Math.abs(midT - bt) < gapHalfT);
        if (!inBridgeGap) {
          const a = i * 2;
          indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  }

  // 6-Vertex Sculpted Terrain Berm & Grassy Verge that CARVES REAL RIVER GORGES under every bridge!
  function buildTerrainBermMesh(curve, segments, material, bridgeTs = []) {
    const profile = [
      [-40, -1, 0.0],
      [-12, -0.16, 0.25],
      [-3.6, -0.04, 0.42],
      [3.6, -0.04, 0.58],
      [12, -0.16, 0.75],
      [40, -1, 1.0],
    ];
    const positions = [];
    const uvs = [];
    const indices = [];
    const cols = profile.length;
    const vRep = Math.max(16, Math.round(routeLength / 10));
    const gorgeHalfT = 8.4 / routeLength;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tan, UP).normalize();
      // Smoothly carve a 2.6m deep riverbed gorge underneath every bridge!
      let gorgeDip = 0;
      for (const bt of bridgeTs) {
        const d = Math.abs(t - bt);
        if (d < gorgeHalfT) {
          const f = 1 - d / gorgeHalfT;
          gorgeDip = Math.max(gorgeDip, f * f * (3 - 2 * f) * 2.6);
        }
      }
      for (let j = 0; j < cols; j++) {
        const [offX, offY, u] = profile[j];
        const vy = offY === -1 ? (-2.2 + Math.sin(i * 0.45 + j * 2.1) * 0.8) : (p.y + offY - gorgeDip);
        positions.push(p.x + right.x * offX, vy, p.z + right.z * offX);
        uvs.push(u * 6, t * vRep);
      }
      if (i < segments) {
        for (let j = 0; j < cols - 1; j++) {
          const a = i * cols + j;
          const b = a + 1;
          const c = a + cols;
          const d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  }

  // 4-Vertex Solid Extruded 3D Stone Curb Ribbon (skips bridge gaps cleanly!)
  function buildCurbRibbon(curve, side, offsetDist, segments, material, bridgeTs = []) {
    const cross = [
      [-0.28, -0.18, 0.0],
      [-0.24,  0.22, 0.3],
      [ 0.24,  0.22, 0.7],
      [ 0.28, -0.22, 1.0],
    ];
    const positions = [];
    const uvs = [];
    const indices = [];
    const cols = cross.length;
    const vRep = Math.max(40, Math.round(routeLength / 2.2));
    const gapHalfT = 5.4 / routeLength;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tan, UP).normalize();
      const cx = p.x + right.x * (side * offsetDist);
      const cz = p.z + right.z * (side * offsetDist);
      for (let j = 0; j < cols; j++) {
        const [ox, oy, u] = cross[j];
        positions.push(cx + right.x * ox, p.y + oy, cz + right.z * ox);
        uvs.push(u, t * vRep);
      }
      if (i < segments) {
        const midT = (i + 0.5) / segments;
        const inBridgeGap = bridgeTs.some((bt) => Math.abs(midT - bt) < gapHalfT);
        if (!inBridgeGap) {
          for (let j = 0; j < cols - 1; j++) {
            const a = i * cols + j;
            const b = a + 1;
            const c = a + cols;
            const d = c + 1;
            indices.push(a, b, c, b, d, c);
          }
        }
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
    const g2 = heroT >= 0.34 ? '🌟' : '💎';
    const g3 = heroT >= 0.68 ? '🌟' : '💎';
    minimapEl.innerHTML = `
      <div class="mini-track">
        <div class="mini-fill" style="width:${pct}%;"></div>
        <span class="mini-portal" style="left:34%;">${g2}</span>
        <span class="mini-portal" style="left:68%;">${g3}</span>
        <span class="mini-hero" style="left:${pct}%;">${q.realm === 'unicorn' ? '🦄' : '🦖'}</span>
        <span class="mini-goal">${q.icon}</span>
      </div>
    `;
  }

  function spawn3DConfetti(x, y, z, count = 42) {
    const palette = [0xf472b6, 0xfbbf24, 0x38bdf8, 0x4ade80, 0xc084fc, 0xfef08a];
    const starTex = getStarSparkleTexture();
    const petalTex = getBiomeParticleTexture('petal');
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: i % 3 === 0 ? petalTex : starTex,
        color: palette[i % palette.length],
        transparent: true,
        opacity: 1,
        depthWrite: false,
      });
      const m = new THREE.Sprite(mat);
      const sc = 0.55 + (i % 3) * 0.16;
      m.scale.set(sc, sc, 1);
      m.position.set(x, y, z);
      scene.add(m);
      confetti3D.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 0.32,
        vy: 0.16 + Math.random() * 0.28,
        vz: (Math.random() - 0.5) * 0.32,
        rx: (Math.random() - 0.5) * 0.18,
        ry: 0,
        life: 1.0,
      });
    }
  }

  // Build custom PBR & Photogrammetry 3D Finale Prop with golden glow halo unique to each quest!
  function buildFinaleProp3D(kind) {
    const grp = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.28, metalness: 0.85, roughness: 0.18 });
    // Soft golden magical glow halo behind every finale treasure!
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: getSoftGlowTexture(), color: 0xfef08a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    halo.scale.set(5.4, 5.4, 1);
    halo.position.y = 1.2;
    grp.add(halo);

    if (kind === 'cake') {
      placeRealModel(grp, 'cake', { height: 2.8, x: 0, y: -0.4, z: 0 });
    } else if (kind === 'bone') {
      placeRealModel(grp, 'carrot_cake', { height: 2.4, x: 0, y: -0.4, z: 0 });
    } else if (kind === 'clam') {
      placeRealModel(grp, 'shell', { height: 2.9, x: 0, y: -0.4, z: 0 });
    } else if (kind === 'crown') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.32, 16, 28), goldMat);
      ring.rotation.x = Math.PI / 2;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.5, metalness: 0.3, roughness: 0.12 }));
      gem.position.y = 0.95;
      grp.add(ring, gem);
    } else if (kind === 'moon') {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(1.75, 24, 20), makePBRMaterial('snow', { rx: 2, ry: 2, tint: 0xfef08a, roughness: 0.4 }));
      grp.add(orb);
    } else if (kind === 'crystal' || kind === 'lightning') {
      const cry = buildCrystalCluster3D(kind === 'crystal' ? 0x2dd4bf : 0xfacc15, 1.15);
      cry.position.y = -0.8;
      grp.add(cry);
    } else if (kind === 'snow_crown') {
      const cry = buildCrystalCluster3D(0x7dd3fc, 1.05);
      cry.position.y = -0.6;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.28, 14, 24), new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.4, metalness: 0.7, roughness: 0.2 }));
      ring.rotation.x = Math.PI / 2;
      grp.add(cry, ring);
    } else if (kind === 'paw_badge') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.45, 28), goldMat);
      disc.rotation.x = Math.PI / 2;
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.52, 24), new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.65, roughness: 0.22 }));
      inner.rotation.x = Math.PI / 2;
      grp.add(disc, inner);
    } else {
      // Gleaming Metallic PBR Golden Dino Egg!
      const egg = new THREE.Mesh(new THREE.SphereGeometry(1.65, 24, 20), goldMat);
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
      ob.planks = buildRealBridgeSetpiece3D(rootGroup, stage, prob, col);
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
          // Chunky grounded pyramid rockslide (sculpted pbr_rock boulders nested tightly onto y = 0!)
          const isTop = i >= 5;
          const r = isTop ? 0.72 : (0.85 + (i % 3) * 0.14);
          const rx = isTop ? ((i - 6) * 1.45) : ((i - 2) * 1.32);
          const ry = isTop ? 1.25 : (r * 0.72);
          const rz = isTop ? 0.05 : ((i % 2 === 0 ? -0.45 : 0.45));
          const b = buildChunkyBoulder3D(r, i * 3.1 + idx, col);
          b.position.set(rx, ry, rz);
          b.rotation.set(i * 0.4, i * 1.1, 0);
          grp.add(b);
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
      // REALISTIC MEDIEVAL STONE ARCHED CASTLE GATE (zero clipping, hanging chandelier, swinging oak+gold doors!)
      const { gateGroup, leftPivot, rightPivot } = buildRealCastleGate3D(col);
      rootGroup.add(gateGroup);
      ob.leftPivot = leftPivot;
      ob.rightPivot = rightPivot;
    }
    return ob;
  }

  function build3DWorld() {
    disposeScene();
    syncQuestUrl();
    const q = activeQ();
    if (state.settings.lightweightMode) activeTier = 0;
    const buildLite = activeTier === 0;
    worldBuiltLite = buildLite;
    setAssetQualityMode(buildLite);
    worldBuiltAt = performance.now();
    fpsWinStart = 0;
    fpsWinFrames = 0;
    lowFpsStreak = 0;
    highFpsStreak = 0;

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

    // 3D Sky Panorama Dome rotated so the hero's starting view faces the center of each bespoke Nano Banana panorama!
    const skyTex = loadTex(q.skyPano);
    skyTex.wrapS = THREE.RepeatWrapping;
    skyDomeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(420, buildLite ? 20 : 32, buildLite ? 12 : 20),
      new THREE.MeshBasicMaterial({ map: skyTex, color: q.skyTint, side: THREE.BackSide, fog: false })
    );
    skyDomeMesh.rotation.y = Math.PI * 0.5;
    scene.add(skyDomeMesh);

    // Atmospheric Horizon Mist Cylinder blending the valley floor invisibly into every 360 skybox!
    mistCylinder = buildLite ? null : buildHorizonMistCylinder(q.fogHex);
    if (mistCylinder) scene.add(mistCylinder);

    // Procedural Sky + Sun PMREM Environment Map (built only on non-lite worlds to save mobile RAM & GPU!)
    sceneEnvMap = buildLite ? null : buildSkyEnvironmentMap(renderer, q.skyTint, q.sunHex, q.grassTint);
    scene.environment = activeTier === 2 ? sceneEnvMap : null;

    hemiLight = new THREE.HemisphereLight(q.sunHex, q.grassTint, buildLite ? 1.18 : 1.05);
    scene.add(hemiLight);
    sunLight = new THREE.DirectionalLight(q.sunHex, buildLite ? 1.2 : 1.35);
    sunLight.position.set(24, 48, 22);
    scene.add(sunLight);
    rimLight = new THREE.DirectionalLight(q.lanternHex, 0.55);
    rimLight.position.set(-28, 24, -36);
    rimLight.visible = !buildLite;
    scene.add(rimLight);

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
    groundMesh.position.set(0, -2.8, -210);
    scene.add(groundMesh);

    // Precompute bridge & obstacle spline positions (3-Act Movie Order: Q1=s1, Q5=s2, Final=s3!)
    const allStageTs = [];
    const bridgeTs = [];
    const stagePlan = [];
    const midIdx = Math.floor(totalQuestStages / 2) - 1; // Q5 (idx=4) is Midpoint Showstopper!
    for (let idx = 0; idx < totalQuestStages; idx++) {
      let st, sigNum = 0;
      if (idx === 0) { st = q.stages[0]; sigNum = 1; }
      else if (idx === midIdx) { st = q.stages[1]; sigNum = 2; }
      else if (idx === totalQuestStages - 1) { st = q.stages[2]; sigNum = 3; }
      else { st = q.stages[(idx + 1) % q.stages.length]; }
      const stT = 0.095 + (idx / totalQuestStages) * 0.82;
      allStageTs.push(stT);
      if (st.kind === 'bridge') bridgeTs.push(stT);
      stagePlan.push({ st, stT, sigNum });
    }

    // 6-Vertex Sculpted Terrain Berm & Grassy Verge with CARVED RIVER GORGES under every bridge!
    const bankSlot = q.propStyle === 'snow_icicles' ? 'snow' : q.propStyle === 'coral_bubbles' ? 'sand' : 'moss';
    const segBerm = buildLite ? 110 : 240;
    const segRoad = buildLite ? 120 : 260;
    const bankMesh = buildTerrainBermMesh(
      routeCurve, segBerm,
      makePBRMaterial(bankSlot, { rx: 1, ry: 1, tint: 0xe6faec, roughness: 0.92, normalScale: 1.45, side: THREE.DoubleSide }),
      bridgeTs
    );
    bankMesh.userData.ownedGeo = true;
    scene.add(bankMesh);

    // Winding 3D PHOTOGRAPHIC COBBLESTONE / TIMBER BOARDWALK / STONE TILE ROAD + SOLID EXTRUDED 3D CURBS!
    const roadSlot = q.propStyle === 'snow_icicles' ? 'ice'
      : q.propStyle === 'coral_bubbles' ? 'wood'
      : q.propStyle === 'crystal_spires' || q.propStyle === 'dawn_arches' ? 'tiles'
      : 'cobble';
    const roadRibbon = buildRibbonMesh(
      routeCurve, 3.6, 0.08, segRoad,
      makePBRMaterial(roadSlot, { rx: 1, ry: 1, tint: q.roadHex, roughness: 0.7, normalScale: 1.65, side: THREE.DoubleSide }),
      bridgeTs
    );
    roadRibbon.userData.ownedGeo = true;
    scene.add(roadRibbon);

    const curbMat = makePBRMaterial('brick', { rx: 1, ry: 1, tint: q.curbHex, roughness: 0.65, normalScale: 1.5, side: THREE.DoubleSide });
    const curbL = buildCurbRibbon(routeCurve, -1, 3.82, segBerm, curbMat, bridgeTs); curbL.userData.ownedGeo = true;
    const curbR = buildCurbRibbon(routeCurve, 1, 3.82, segBerm, curbMat, bridgeTs); curbR.userData.ownedGeo = true;
    scene.add(curbL, curbR);

    // Street Lamps with Lit Bulb Cores & Warm Additive Glow Halos (distance-culled & scaled for Lite mode!)
    lampGlows = [];
    const lampCount = buildLite ? 15 : 32;
    for (let i = 1; i < lampCount; i++) {
      const lt = i / lampCount;
      if (allStageTs.some((st) => Math.abs(lt - st) < 0.022)) continue;
      const fr = getRouteFrame(lt);
      const sideX = i % 2 === 0 ? -4.55 : 4.55;
      const lx = fr.pos.x + fr.right.x * sideX;
      const lz = fr.pos.z + fr.right.z * sideX;
      const lampGrp = placeGlowingRoadLamp(scene, q.realm === 'unicorn', lx, fr.pos.y, lz, fr.yaw, q.lanternHex, lampGlows);
      cullables.push({ obj: lampGrp, x: lx, z: lz, heavy: !buildLite && (i % 2 === 1) });
    }

    // Photorealistic Sunlit Rolling Hills pushed comfortably back from the verge!
    const hillSlot = q.propStyle === 'snow_icicles' ? 'snow' : q.propStyle === 'canyon_beacons' ? 'rock' : 'grass';
    const hillMat = makePBRMaterial(hillSlot, { rx: 4, ry: 4, tint: q.hillHex, roughness: 0.9, normalScale: 0.95 });
    const hillCount = buildLite ? 14 : 30;
    const hillDetail = buildLite ? 1 : 2;
    for (let i = 0; i < hillCount; i++) {
      const ht = (i + 0.5) / hillCount;
      if (bridgeTs.some((bt) => Math.abs(ht - bt) < 0.032)) continue;
      const fr = getRouteFrame(ht);
      const side = i % 2 === 0 ? -1 : 1;
      const r = 12 + (i % 4) * 3;
      const dist = 25 + r * 1.25;
      const hGeo = new THREE.IcosahedronGeometry(r, hillDetail);
      const hp = hGeo.attributes.position;
      for (let vi = 0; vi < hp.count; vi++) {
        const vx = hp.getX(vi), vy = hp.getY(vi), vz = hp.getZ(vi);
        const bump = 1 + Math.sin(vx * 0.22 + i) * Math.cos(vz * 0.22 - i) * 0.14;
        hp.setXYZ(vi, vx * bump, vy * bump, vz * bump);
      }
      hGeo.computeVertexNormals();
      const hill = new THREE.Mesh(hGeo, hillMat);
      hill.scale.set(1.4, 0.48, 1.25);
      const hx = fr.pos.x + fr.right.x * side * dist;
      const hz = fr.pos.z + fr.right.z * side * dist;
      hill.position.set(hx, fr.pos.y - 4.2, hz);
      scene.add(hill);
      cullables.push({ obj: hill, x: hx, z: hz, heavy: false });
    }

    // Evolving 3D Scenery Props across Zones 1, 2, and 3 (distance-culled & streamlined in Lite mode!)
    const zone2Style = q.realm === 'unicorn' ? 'crystal_spires' : 'moon_lanterns';
    const zone3Style = q.realm === 'unicorn' ? 'dawn_arches' : 'lightning_pillars';
    const propCount = buildLite ? 26 : 66;
    for (let i = 0; i < propCount; i++) {
      const t = (i + 1) / (propCount + 2);
      if (allStageTs.some((st) => Math.abs(t - st) < 0.025)) continue;
      const fr = getRouteFrame(t);
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 7.4 + (i % 3) * 2.5;
      const style = t < 0.34 ? q.propStyle : t < 0.68 ? zone2Style : zone3Style;
      const px = fr.pos.x + fr.right.x * side * dist;
      const pz = fr.pos.z + fr.right.z * side * dist;
      const holder = populateRichRoadsideProp(scene, style, px, fr.pos.y - 0.16, pz, i);
      cullables.push({ obj: holder, x: px, z: pz, heavy: !buildLite && (i % 2 === 1) });
    }

    // Carved Stone Portal Archways with Pillars, Capitals & Hanging Chandeliers spanning Zone transitions!
    (buildLite ? [0.34, 0.68] : [0.2, 0.34, 0.52, 0.68, 0.84]).forEach((zt) => {
      const fr = getRouteFrame(zt);
      const isMajor = zt === 0.34 || zt === 0.68;
      const portal = buildRealZonePortal3D(isMajor);
      portal.position.copy(fr.pos);
      portal.rotation.y = fr.yaw;
      scene.add(portal);
      cullables.push({ obj: portal, x: fr.pos.x, z: fr.pos.z, heavy: !isMajor });
    });

    // Real Poly Haven Photogrammetry Ferns, Flowers, Grass Clumps & Moss (skipped in Lite mode to slash RAM & GPU load!)
    if (!buildLite) {
      const structuralStageTs = stagePlan.filter((sp) => sp.st.kind === 'bridge' || sp.st.kind === 'gate').map((sp) => sp.stT);
      for (let i = 0; i < 80; i++) {
        const ft = (i + 0.5) / 82;
        const nearStructural = structuralStageTs.some((st) => Math.abs(ft - st) < 0.024);
        if (nearStructural) continue;
        const nearAnyStage = allStageTs.some((st) => Math.abs(ft - st) < 0.022);
        const fr = getRouteFrame(ft);
        const side = i % 2 === 0 ? -1 : 1;
        if (!nearAnyStage) {
          const dist = 6.2 + (i % 3) * 1.35;
          const fx = fr.pos.x + fr.right.x * side * dist;
          const fz = fr.pos.z + fr.right.z * side * dist;
          const anchor = populateRealForegroundFoliage(scene, fx, fr.pos.y - 0.15, fz, i);
          if (anchor) cullables.push({ obj: anchor, x: fx, z: fz, heavy: true });
        }
        if (i % 2 === 0 || nearAnyStage) {
          const mDist = 5.0 + (i % 3) * 0.35;
          const mName = i % 4 === 0 ? 'flower_emp' : 'flower_cel';
          const mx = fr.pos.x + fr.right.x * (-side) * mDist;
          const mz = fr.pos.z + fr.right.z * (-side) * mDist;
          const anchor = placeRealModel(scene, mName, {
            height: 0.65, x: mx, y: fr.pos.y - 0.16, z: mz, rotY: i * 1.7,
          });
          if (anchor) cullables.push({ obj: anchor, x: mx, z: mz, heavy: true });
        }
      }
    }

    // Floating Rocky PBR Sky Islands (full mode only!)
    floatingIslands = [];
    if (!buildLite) {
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
        const ix = fr.pos.x + fr.right.x * side * (25 + (i % 3) * 6);
        const iy = fr.pos.y + 17 + (i % 3) * 4;
        const iz = fr.pos.z + fr.right.z * side * (25 + (i % 3) * 6);
        isl.position.set(ix, iy, iz);
        scene.add(isl);
        floatingIslands.push({ mesh: isl, baseY: iy, phase: i * 0.9 });
      }
    }

    // Towering PBR Summit Landmark (Multi-Tower Castle with real GLTF Castle Door OR Jagged Rock Volcano!)
    const summitFr = getRouteFrame(finaleT);
    const landmark = buildRealSummitLandmark3D(q.realm, q.curbHex);
    landmark.position.copy(summitFr.pos).addScaledVector(summitFr.tangent, 18);
    landmark.position.y -= 1.0;
    landmark.rotation.y = summitFr.yaw;
    scene.add(landmark);

    // Animated 3D Soaring 4-Wing Painted Butterflies!
    const bflyHex = ['#f472b6', '#facc15', '#38bdf8', '#c084fc', '#4ade80', '#fb7185'];
    skyFlyers = [];
    const flyerCount = buildLite ? 4 : 14;
    for (let i = 0; i < flyerCount; i++) {
      const fr = getRouteFrame((i + 0.5) / flyerCount);
      const wingMat = new THREE.MeshBasicMaterial({ map: getButterflyWingTex(bflyHex[i % bflyHex.length]), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide });
      const fg = new THREE.Group();
      const lw = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), wingMat); lw.position.x = -0.35; lw.scale.x = -1;
      const rw = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), wingMat); rw.position.x = 0.35;
      fg.add(lw, rw);
      fg.position.set(fr.pos.x, fr.pos.y + 4.5 + (i % 3) * 1.5, fr.pos.z);
      scene.add(fg);
      skyFlyers.push({ mesh: fg, lw, rw, center: fr.pos.clone(), radius: 4 + (i % 4) * 2, speed: 0.001 + (i % 3) * 0.0004, phase: i * 1.3 });
    }

    // Soft Painted High-Altitude Cumulus Clouds (skipped in Lite mode!)
    clouds3D = [];
    ambientParticles = [];
    if (!buildLite) {
      const cloudSpriteMat = new THREE.SpriteMaterial({ map: getSoftCloudTexture(), transparent: true, opacity: 0.82, depthWrite: false });
      for (let i = 0; i < 18; i++) {
        const fr = getRouteFrame(i / 18);
        const side = i % 2 === 0 ? -1 : 1;
        const cl = new THREE.Sprite(cloudSpriteMat);
        const sc = 10 + (i % 3) * 3;
        cl.scale.set(sc * 1.7, sc, 1);
        cl.position.set(
          fr.pos.x + fr.right.x * side * (24 + (i % 3) * 12),
          fr.pos.y + 24 + (i % 4) * 4,
          fr.pos.z + fr.right.z * side * (24 + (i % 3) * 12)
        );
        scene.add(cl);
        clouds3D.push(cl);
      }
    }

    // Volumetric Pixar Sunbeams / God-Rays (full mode only!)
    sunbeams3D = [];
    if (!buildLite) {
      const sbTex = getSunbeamTexture();
      const sbPlane = new THREE.PlaneGeometry(16, 40);
      for (let i = 0; i < 8; i++) {
        const fr = getRouteFrame(0.08 + i * 0.11);
        const mat = new THREE.MeshBasicMaterial({
          map: sbTex, color: q.sunHex, transparent: true, opacity: 0.18,
          blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
        });
        const sb = new THREE.Mesh(sbPlane, mat);
        sb.position.set(fr.pos.x + fr.right.x * (i % 2 === 0 ? -4 : 4), fr.pos.y + 18, fr.pos.z);
        sb.rotation.set(0, fr.yaw + 0.35, -0.22);
        scene.add(sb);
        sunbeams3D.push({ mesh: sb, mat, phase: i * 1.1 });
      }
    }

    // Living Biome-Specific Textured Weather Particles (12 in Lite mode, up to 76 in Full mode!)
    const weatherKind = q.propStyle === 'coral_bubbles' ? 'bubble'
      : q.propStyle === 'snow_icicles' ? 'snow'
      : (q.propStyle === 'moon_lanterns' || q.propStyle === 'crystal_spires' || q.propStyle === 'lightning_pillars') ? 'firefly'
      : 'petal';
    const wSpriteMat = new THREE.SpriteMaterial({
      map: getBiomeParticleTexture(weatherKind),
      transparent: true,
      opacity: weatherKind === 'firefly' ? 0.92 : 0.84,
      blending: weatherKind === 'firefly' ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: false,
    });
    const weatherCount = buildLite ? 12 : 76;
    for (let i = 0; i < weatherCount; i++) {
      const fr = getRouteFrame(Math.random());
      const pt = new THREE.Sprite(wSpriteMat);
      const sc = weatherKind === 'bubble' ? (0.45 + Math.random() * 0.55) : weatherKind === 'snow' ? (0.4 + Math.random() * 0.45) : (0.38 + Math.random() * 0.42);
      pt.scale.set(sc, sc, 1);
      pt.position.set(fr.pos.x + (Math.random() - 0.5) * 24, fr.pos.y + 1 + Math.random() * 9, fr.pos.z + (Math.random() - 0.5) * 18);
      scene.add(pt);
      ambientParticles.push({
        mesh: pt, baseY: fr.pos.y,
        vy: weatherKind === 'snow' ? -0.036 : weatherKind === 'petal' ? -0.018 : 0.028,
        phase: Math.random() * 6.28,
      });
    }

    // Pooled Delicate Hero Footstep Dust/Sparkle Cluster (full mode only!)
    heroPuffs = [];
    if (!buildLite) {
      const puffTex = getBiomeParticleTexture(weatherKind === 'bubble' ? 'bubble' : 'firefly');
      for (let i = 0; i < 32; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: puffTex, color: 0xfef3c7, transparent: true, opacity: 0,
          blending: THREE.AdditiveBlending, depthWrite: false,
        }));
        sp.scale.set(0.32, 0.32, 1);
        scene.add(sp);
        heroPuffs.push({ sprite: sp, vx: 0, vy: 0, vz: 0, life: 0 });
      }
    }

    // Sculpted Beveled 5-Pointed 3D Gold Star Coins (Mario Kart collectible!)
    starCoins3D = [];
    for (let i = 1; i <= 26; i++) {
      const ct = (i / 28) * 0.94;
      if (allStageTs.some((st) => Math.abs(ct - st) < 0.015)) continue;
      const fr = getRouteFrame(ct);
      const coin = buildSculptedStarCoin3D();
      coin.position.set(fr.pos.x, fr.pos.y + (i % 3 === 1 ? 3.1 : 1.65), fr.pos.z);
      scene.add(coin);
      starCoins3D.push({ mesh: coin, got: false });
    }

    // 6 Story NPCs evenly spaced across all 3 Acts (framed cleanly above the bottom-left speaker pill!)
    npcGroups = [];
    npcSpoken = new Set();
    actTriggered = new Set();
    const npcTs = [0.048, 0.18, 0.36, 0.56, 0.72, 0.85];
    const fullNpcs = getQuestNpcs(q);
    fullNpcs.forEach((n, idx) => {
      const nt = npcTs[idx] || (0.04 + idx * 0.14);
      const fr = getRouteFrame(nt);
      const side = idx % 2 === 0 ? 1 : -1;
      const g = makeCharacter3D(n.img, n.h);
      g.position.set(fr.pos.x + fr.right.x * side * 2.5, fr.pos.y, fr.pos.z + fr.right.z * side * 2.5);
      g.userData.greetUntil = 0;
      g.userData.t = nt;
      g.userData.baseY = fr.pos.y;
      g.userData.npcDef = n;
      scene.add(g);
      npcGroups.push(g);
    });

    // Build all 10+ Escalating Fairytale Chapters in True 3-Act Movie Order!
    babyShark3D = null;
    obstacles = [];
    stagePlan.forEach(({ st, stT, sigNum }, idx) => {
      const rDef = sigNum ? q.rescues[sigNum - 1] : q.rescues[idx % q.rescues.length];
      let rMesh = null;
      if (sigNum) {
        const rFr = getRouteFrame(Math.min(0.95, stT + 0.018));
        rMesh = makeCharacter3D(rDef.img, rDef.h);
        rMesh.position.set(rFr.pos.x + rFr.right.x * 1.9, rFr.pos.y, rFr.pos.z + rFr.right.z * 1.9);
        scene.add(rMesh);
      }
      const prob = makeProblem(st.op, idx);
      const ob = buildStageSetpiece3D(st, stT, prob, idx, rMesh);
      ob.sigNum = sigNum;
      if (sigNum === 1) ob.afterClip = `fq_${q.id}_after_1`;
      else if (sigNum === 2) ob.afterClip = `fq_${q.id}_after_2`;
      else if (sigNum === 3) ob.afterClip = `fq_${q.id}_after_3`;
      else ob.afterClip = `fq_mid_after_${((idx - 1) % 6) + 1}`;
      obstacles.push(ob);
    });

    // Custom PBR Stone Finale Summit Plateau & Finale Prop at t = finaleT!
    const finFr = getRouteFrame(finaleT);
    finalePos.copy(finFr.pos);
    const summitPad = new THREE.Mesh(
      new THREE.CylinderGeometry(8.8, 10.5, 1.3, 28),
      makePBRMaterial('tiles', { rx: 4, ry: 4, tint: q.roadHex, roughness: 0.55 })
    );
    summitPad.position.set(finalePos.x, finalePos.y - 0.55, finalePos.z);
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
    squadCheerUntil = 0;
    firstTryStreak = 0;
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
    applyQualityTier(activeTier);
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
          ob.hadWrong = true;
          firstTryStreak = 0;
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

    // First-try streak celebration + full-squad synchronized victory hop!
    if (!ob.hadWrong) {
      firstTryStreak += 1;
      squadCheerUntil = performance.now() + 1800;
      if (firstTryStreak >= 3 && firstTryStreak % 3 === 0) {
        profile.stars += 1;
        starsEl.textContent = `⭐ ${profile.stars}`;
        spawn3DConfetti(heroPos.x, heroPos.y + 3.2, heroPos.z, 45);
        showChapterBanner(q.heroHappy, `🔥 ${firstTryStreak} ⭐ +1`);
      }
    }

    // Fixed sigNum rescue mapping so Q10 Grand Climax always uses q.rescues[2]!
    const r = ob.sigNum ? q.rescues[ob.sigNum - 1] : q.rescues[ob.idx % q.rescues.length];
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

    // Living Pixar Toybox: Tap ANY rescued Squad Buddy, Butterfly, or Finale Party Friend to make them cheer!
    for (const s of squad) {
      if (raycaster.intersectObject(s, true).length > 0) {
        s.userData.cheerUntil = performance.now() + 1400;
        spawn3DConfetti(s.position.x, s.position.y + 2.0, s.position.z, 18);
        playSfx('hop', state.settings.soundEnabled, { themeId: q.realm });
        return;
      }
    }
    for (const sf of skyFlyers) {
      if (raycaster.intersectObject(sf.mesh, true).length > 0) {
        sf.swoopUntil = performance.now() + 1200;
        spawn3DConfetti(sf.mesh.position.x, sf.mesh.position.y, sf.mesh.position.z, 14);
        playSfx('count', state.settings.soundEnabled, { step: 7, themeId: q.realm });
        return;
      }
    }
    for (const pg of partyGroups) {
      if (raycaster.intersectObject(pg, true).length > 0) {
        pg.userData.cheerUntil = performance.now() + 1500;
        spawn3DConfetti(pg.position.x, pg.position.y + 2.2, pg.position.z, 22);
        playSfx('hop', state.settings.soundEnabled, { themeId: q.realm });
        return;
      }
    }

    for (let i = 0; i < npcGroups.length; i++) {
      if (raycaster.intersectObject(npcGroups[i], true).length > 0) {
        const n = npcGroups[i].userData.npcDef;
        npcGroups[i].userData.greetUntil = performance.now() + 2400;
        if (n) playAnimalSound(n.animal, state.settings.soundEnabled);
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

  root.querySelector('#q3-perf-toggle').addEventListener('click', (e) => {
    e.stopPropagation();
    state.settings.lightweightMode = !state.settings.lightweightMode;
    onSave();
    playSfx('tap', state.settings.soundEnabled);
    if (state.settings.lightweightMode) {
      // Instant in-place switch to Ultra-Lightweight Mode (ZERO quest reset!)
      applyQualityTier(0);
    } else {
      activeTier = isTouchMobile ? 1 : 2;
      lowFpsStreak = 0;
      highFpsStreak = 0;
      if (worldBuiltLite) {
        stopSpeaking();
        build3DWorld();
      } else {
        applyQualityTier(activeTier);
      }
    }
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
    disposeScene(true);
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
    const rawDtMs = lastFrameAt ? (now - lastFrameAt) : 16.67;
    lastFrameAt = now;
    // Frame-rate independent time scaling so even 20-30fps tablets move at full speed and NEVER get stuck!
    const dtScale = Math.max(0.4, Math.min(3.0, rawDtMs / 16.667));
    const lerpF = (k) => 1 - Math.pow(1 - k, dtScale);
    updateAdaptivePerformance(now, rawDtMs);

    const q = activeQ();

    const maxT = getMaxAllowedT();
    if (storyPhase === 'walking') {
      targetT = Math.min(maxT, heroT + 0.015 * dtScale);
      targetOffsetX += (0 - targetOffsetX) * lerpF(0.025);
      if (heroT >= finaleT - 0.02 && obstacles.every((o) => o.cleared)) {
        storyPhase = 'finale_wait';
        heroHappyUntil = now + 4000;
      }
    }

    const dt = targetT - heroT;
    let moving = false;
    if (Math.abs(dt) > 0.00025) {
      moving = true;
      const stepT = Math.min(Math.abs(dt), ((storyPhase === 'walking' ? 0.19 : 0.24) * dtScale) / routeLength);
      heroT += Math.sign(dt) * stepT;
      walkPhase += 0.26 * dtScale;
    } else {
      walkPhase += 0.05 * dtScale;
    }
    heroOffsetX += (targetOffsetX - heroOffsetX) * lerpF(0.08);

    const hFr = getRouteFrame(heroT);
    heroPos.copy(hFr.pos).addScaledVector(hFr.right, heroOffsetX);
    updateCullables(false);

    // Smoothly evolve the 3D Scene Atmosphere (Sky, Fog, Lighting) across Zones 1 -> 2 -> 3!
    if (zoneColors.length === 3) {
      if (heroT < 0.5) {
        const f = Math.min(1, heroT / 0.5);
        _tmpSky.copy(zoneColors[0].sky).lerp(zoneColors[1].sky, f);
        _tmpFog.copy(zoneColors[0].fog).lerp(zoneColors[1].fog, f);
      } else {
        const f = Math.min(1, (heroT - 0.5) / 0.5);
        _tmpSky.copy(zoneColors[1].sky).lerp(zoneColors[2].sky, f);
        _tmpFog.copy(zoneColors[1].fog).lerp(zoneColors[2].fog, f);
      }
      scene.background.copy(_tmpSky);
      scene.fog.color.copy(_tmpFog);
      if (skyDomeMesh) {
        skyDomeMesh.position.set(heroPos.x, heroPos.y + 10, heroPos.z);
        skyDomeMesh.material.color.copy(_tmpSky).lerp(_tmpWhite, 0.72);
      }
      if (mistCylinder && mistCylinder.visible) {
        mistCylinder.position.set(heroPos.x, heroPos.y + 8, heroPos.z);
      }
    }

    heroJumpY += heroJumpVy * dtScale;
    heroJumpVy -= 0.026 * dtScale;
    if (heroJumpY < 0) {
      heroJumpY = 0; heroJumpVy = 0;
      if (wasAirborne) {
        wasAirborne = false;
        spawn3DConfetti(heroPos.x, heroPos.y + 0.35, heroPos.z, activeTier === 0 ? 5 : 10);
      }
    } else if (heroJumpY > 0.3) {
      wasAirborne = true;
    }

    // Emit delicate cluster of 3 tiny warm dust/sparkle footstep puffs (Full HD mode only!)
    if (activeTier === 2 && moving && heroJumpY < 0.05 && heroPuffs.length) {
      const sgn = Math.sin(walkPhase) >= 0 ? 1 : -1;
      if (sgn !== lastFootStepSign) {
        lastFootStepSign = sgn;
        let spawned = 0;
        for (const pf of heroPuffs) {
          if (pf.life <= 0) {
            pf.life = 1.0;
            pf.sprite.position.set(
              heroPos.x + (Math.random() - 0.5) * 1.05,
              heroPos.y + 0.18 + Math.random() * 0.16,
              heroPos.z + (Math.random() - 0.5) * 1.05
            );
            pf.vx = (Math.random() - 0.5) * 0.032;
            pf.vy = 0.018 + Math.random() * 0.022;
            pf.vz = (Math.random() - 0.5) * 0.032;
            spawned++;
            if (spawned >= 3) break;
          }
        }
      }
    }
    if (activeTier === 2 && heroPuffs.length) {
      for (const pf of heroPuffs) {
        if (pf.life > 0) {
          pf.life -= 0.042 * dtScale;
          pf.sprite.position.x += pf.vx * dtScale;
          pf.sprite.position.y += pf.vy * dtScale;
          pf.sprite.position.z += pf.vz * dtScale;
          pf.sprite.material.opacity = Math.max(0, pf.life * 0.65);
          const sc = 0.22 + (1 - pf.life) * 0.26;
          pf.sprite.scale.set(sc, sc, 1);
        }
      }
    }
    if (activeTier === 2) {
      sunbeams3D.forEach((sb) => {
        sb.mat.opacity = 0.13 + Math.sin(now / 1400 + sb.phase) * 0.05;
      });
    }

    const stepHop = moving && heroJumpY < 0.05 ? Math.abs(Math.sin(walkPhase)) * 0.45 : 0;
    heroGroup.position.set(heroPos.x, heroPos.y + 0.09 + stepHop + heroJumpY, heroPos.z);
    const wantHappy = now < heroHappyUntil || heroJumpY > 0.35;
    if (heroGroup.userData.mat.map !== (wantHappy ? heroTexHappy : heroTexIdle)) {
      heroGroup.userData.mat.map = wantHappy ? heroTexHappy : heroTexIdle;
      heroGroup.userData.mat.needsUpdate = true;
    }
    // Tilt soft radial shadow plane to hug the exact uphill/downhill road slope!
    _tmpNormal.crossVectors(hFr.right, hFr.tangent).normalize();
    heroGroup.userData.shadow.position.y = 0.08 - (stepHop + heroJumpY);
    heroGroup.userData.shadow.quaternion.setFromUnitVectors(UP, _tmpNormal);
    heroGroup.userData.shadow.rotateX(-Math.PI / 2);

    // Dynamic 3D Perspective-Changing Chase Camera (frame-rate independent lerp!)
    const camLerp = lerpF(0.075);
    if (finaleOpened) {
      finaleOrbitT += 0.012 * dtScale;
      const finLerp = lerpF(0.05);
      camera.position.x += (finalePos.x + Math.sin(finaleOrbitT) * 12 - camera.position.x) * finLerp;
      camera.position.y += (finalePos.y + 6.4 - camera.position.y) * finLerp;
      camera.position.z += (finalePos.z + Math.cos(finaleOrbitT) * 12 - camera.position.z) * finLerp;
      camera.lookAt(finalePos.x, finalePos.y + 2.2, finalePos.z);
    } else {
      const scenicSway = Math.sin(heroT * Math.PI * 6) * 2.2;
      const climbBoost = Math.max(0, hFr.tangent.y * 5.0);
      _tmpDesiredCam.copy(heroPos)
        .addScaledVector(hFr.tangent, -10.8)
        .addScaledVector(hFr.right, scenicSway);
      _tmpDesiredCam.y += 5.2 + climbBoost + heroJumpY * 0.35;
      camera.position.lerp(_tmpDesiredCam, camLerp);
      _tmpLookTarget.copy(heroPos).addScaledVector(hFr.tangent, 11.0);
      _tmpLookTarget.y += 1.9 + hFr.tangent.y * 3.0;
      camera.lookAt(_tmpLookTarget);
    }

    // Opening 3D cutscene prop floating along the first winding curve!
    if (introT < 1 && introProp) {
      introT += 0.0055 * dtScale;
      const p = Math.max(0, (introT - 0.1) / 0.9);
      const iFr = getRouteFrame(0.01 + p * 0.14);
      introProp.position.set(
        iFr.pos.x + iFr.right.x * Math.sin(p * Math.PI * 3) * 1.1,
        iFr.pos.y + 1.8 + Math.abs(Math.sin(p * Math.PI * 8)) * 1.4,
        iFr.pos.z + iFr.right.z * Math.sin(p * Math.PI * 3) * 1.1
      );
      introProp.rotation.y += 0.12 * dtScale;
      if (introT >= 1) introProp.visible = false;
    }

    // Growing 3D Rescue Squad following along the exact same winding, climbing 3D spline!
    const sqLerp = lerpF(0.1);
    squad.forEach((m, idx) => {
      const sT = Math.max(0.001, heroT - (0.0085 + idx * 0.006));
      const sFr = getRouteFrame(sT);
      const sideX = idx % 2 === 0 ? -1.8 : 1.8;
      const wx = sFr.pos.x + sFr.right.x * sideX;
      const wz = sFr.pos.z + sFr.right.z * sideX;
      m.position.x += (wx - m.position.x) * sqLerp;
      m.position.z += (wz - m.position.z) * sqLerp;
      const cheering = now < squadCheerUntil || now < (m.userData.cheerUntil || 0);
      const hop = cheering ? Math.abs(Math.sin(now / 120 + idx)) * 1.15 : (moving ? Math.abs(Math.sin(walkPhase - idx)) * 0.35 : 0);
      m.position.y = sFr.pos.y + hop;
    });

    for (const c of starCoins3D) {
      if (c.got) continue;
      c.mesh.rotation.y += 0.045 * dtScale;
      if (heroPos.distanceTo(c.mesh.position) < 3.1) {
        c.got = true;
        c.mesh.visible = false;
        profile.stars += 1;
        onSave();
        starsEl.textContent = `⭐ ${profile.stars}`;
        spawn3DConfetti(c.mesh.position.x, c.mesh.position.y, c.mesh.position.z, activeTier === 0 ? 7 : 14);
        playSfx('count', state.settings.soundEnabled, { step: profile.stars % 10, themeId: q.realm });
      }
    }

    if (activeTier >= 1) {
      clouds3D.forEach((cl, i) => {
        if (cl.visible) cl.position.x += (i % 2 === 0 ? 0.015 : -0.012) * dtScale;
      });
    }

    ambientParticles.forEach((ap) => {
      if (!ap.mesh.visible) return;
      ap.mesh.position.y += ap.vy * dtScale;
      ap.mesh.position.x += Math.sin(now / 700 + ap.phase) * 0.012 * dtScale;
      if (ap.mesh.position.y > ap.baseY + 10) ap.mesh.position.y = ap.baseY + 0.8;
      if (ap.mesh.position.y < ap.baseY + 0.5) ap.mesh.position.y = ap.baseY + 9.5;
    });

    // Animate water ripples & warm lantern glow halos!
    if (activeTier >= 1) {
      const wTex = getAnimatedWaterNormalTex();
      wTex.offset.x = (wTex.offset.x + 0.0022 * dtScale) % 1;
      wTex.offset.y = (wTex.offset.y + 0.0011 * dtScale) % 1;
      lampGlows.forEach((lg) => {
        const pulse = 2.6 + Math.sin(now / 380 + lg.phase) * 0.32;
        lg.sprite.scale.set(pulse, pulse, 1);
      });
    }

    if (activeTier === 2) {
      floatingIslands.forEach((fi) => {
        fi.mesh.position.y = fi.baseY + Math.sin(now / 950 + fi.phase) * 0.85;
        fi.mesh.rotation.y += 0.003 * dtScale;
      });
    }

    skyFlyers.forEach((sf) => {
      if (!sf.mesh.visible) return;
      const ang = now * sf.speed + sf.phase;
      const swoop = now < (sf.swoopUntil || 0) ? 2.4 : 0;
      sf.mesh.position.set(
        sf.center.x + Math.cos(ang) * sf.radius,
        sf.center.y + 4.2 + swoop + Math.sin(ang * 2.1) * 1.1,
        sf.center.z + Math.sin(ang) * sf.radius
      );
      const flap = Math.sin(now / 75 + sf.phase) * 0.85;
      sf.lw.rotation.y = flap;
      sf.rw.rotation.y = -flap;
    });

    // Trigger Act II (t=0.34) & Act III (t=0.68) Fairytale Portal Story Twists + Visual Chapter Milestone Banner!
    if (storyPhase === 'walking') {
      [[0.34, 'act2', `✨ 2 ${q.icon} ✨`], [0.68, 'act3', `🏔️ 3 ${q.icon} 👑`]].forEach(([pt, key, bannerTxt]) => {
        if (!actTriggered.has(key) && heroT >= pt) {
          actTriggered.add(key);
          storyPhase = 'dialogue';
          targetT = heroT;
          const myGen = worldBuildGen;
          const clip = `fq_${q.id}_${key}`;
          lastSpoken = clip;
          showSpeaker(q.starImg, 12000);
          showChapterBanner(q.starImg, bannerTxt, 3600);
          spawn3DConfetti(heroPos.x, heroPos.y + 3.2, heroPos.z, 48);
          playSfx('levelup', state.settings.soundEnabled, { themeId: q.realm });
          speak('', {
            enabled: state.settings.speechEnabled,
            clipId: clip,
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
        }
      });
    }

    npcGroups.forEach((g, idx) => {
      const n = g.userData.npcDef;
      if (!n) return;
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
        ob.clearAnim = Math.min(1, ob.clearAnim + 0.025 * dtScale);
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
      finaleMesh.rotation.y += (finaleOpened ? 0.08 : 0.025) * dtScale;
      finaleMesh.position.y = finalePos.y + 2.0 + Math.sin(now / 260) * 0.25;
    }
    partyGroups.forEach((pg, i) => {
      const extra = now < (pg.userData.cheerUntil || 0) ? 1.4 : 0;
      pg.position.y = pg.userData.baseY + Math.abs(Math.sin(now / 220 + i)) * (0.9 + extra);
    });

    if (tapRing && tapRing.material.opacity > 0.01) {
      tapRing.material.opacity -= 0.03 * dtScale;
      tapRing.scale.multiplyScalar(1 + 0.03 * dtScale);
    }

    for (let i = confetti3D.length - 1; i >= 0; i--) {
      const c = confetti3D[i];
      c.mesh.position.x += c.vx * dtScale;
      c.mesh.position.y += c.vy * dtScale;
      c.mesh.position.z += c.vz * dtScale;
      c.vy -= 0.012 * dtScale;
      if (c.mesh.material) {
        c.mesh.material.rotation = (c.mesh.material.rotation || 0) + c.rx * dtScale;
        c.mesh.material.opacity = Math.max(0, Math.min(1, c.life * 1.4));
      }
      c.life -= 0.016 * dtScale;
      if (c.life <= 0 || c.mesh.position.y < -1) {
        scene.remove(c.mesh);
        if (c.mesh.material) c.mesh.material.dispose();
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
