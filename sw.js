const CACHE_NAME = 'magic-math-friends-v66';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/config.js',
  './js/storage.js',
  './js/media-db.js',
  './js/audio.js',
  './js/math-engine.js',
  './js/ui-games.js',
  './js/ui-world.js',
  './js/ui-pet.js',
  './js/ui-arcade.js',
  './js/ui-race.js',
  './js/ui-cheers.js',
  './js/ui-draw.js',
  './js/ui-match.js',
  './js/ui-trace.js',
  './js/ui-trophies.js',
  './js/ui-scale.js',
  './js/ui-feast.js',
  './js/ui-bubbles.js',
  './js/ui-quest.js',
  './js/ui-quest-3d.js',
  './js/lib/three.module.min.js',
  './js/world-fx.js',
  './js/particles.js',
  './js/ui-voice-studio.js',
  './js/ui-parent.js',
  './js/animated-creatures.js',
  './js/icons-svg.js',
  './js/app.js',
  './assets/img/unicorn_bg.png',
  './assets/img/dino_bg.png',
  './assets/img/unicorn_mascot.png',
  './assets/img/unicorn_happy.png',
  './assets/img/unicorn_eat.png',
  './assets/img/princess_mascot.png',
  './assets/img/flying_unicorn.png',
  './assets/img/trex_mascot.png',
  './assets/img/trex_happy.png',
  './assets/img/trex_eat.png',
  './assets/img/trice_mascot.png',
  './assets/img/flying_dino.png',
  './assets/img/family_dad.png',
  './assets/img/family_dad_cheer.png',
  './assets/img/family_mom.png',
  './assets/img/family_mom_cheer.png',
  './assets/img/family_dog_tsocha.png',
  './assets/img/family_dog_2.png',
  './assets/img/family_tsocha_jump.png',
  './assets/img/family_billi.png',
  './assets/img/family_billi_party.png',
  './assets/img/family_chaser.png',
  './assets/img/family_chaser_jump.png',
  './assets/img/family_lusi.png',
  './assets/img/family_lusi_party.png',
  './assets/img/family_helen.png',
  './assets/img/family_helen_clap.png',
  './assets/img/family_rita.png',
  './assets/img/family_rita_heart.png',
  './assets/img/family_sasha1.png',
  './assets/img/family_sasha1_cheer.png',
  './assets/img/family_sasha2.png',
  './assets/img/family_sasha2_clap.png',
  './assets/img/family_anat.png',
  './assets/img/family_anat_cheer.png',
  './assets/img/family_masha.png',
  './assets/img/family_masha_cheer.png',
  './assets/img/family_avi.png',
  './assets/img/family_avi_cheer.png',
  './assets/img/family_lian.png',
  './assets/img/family_lian_cheer.png',
  './assets/img/family_danik.png',
  './assets/img/family_danik_cheer.png',
  './assets/img/mascot_fairy.png',
  './assets/img/mascot_dragon.png',
  './assets/img/mascot_pikachu.png',
  './assets/img/mascot_babyshark.png',
  './assets/img/mascot_skye.png',
  './assets/img/mascot_chase.png',
  './assets/audio/sfx_dog_1.mp3',
  './assets/audio/sfx_dog_2.mp3',
  './assets/audio/sfx_dog_3.mp3',
  './assets/audio/sfx_unicorn.mp3',
  './assets/audio/sfx_dino.mp3',
  './assets/audio/sfx_dino_rumble.mp3',
  './assets/audio/greet_naomi.mp3',
  './assets/audio/greet_nina.mp3',
  './assets/audio/praise_0.mp3',
  './assets/audio/praise_1.mp3',
  './assets/audio/praise_2.mp3',
  './assets/audio/praise_3.mp3',
  './assets/audio/praise_4.mp3',
  './assets/audio/praise_5.mp3',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(url).catch(() => {
            /* ignore optional/missing assets during install */
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.headers.has('range')) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
