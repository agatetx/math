import { STICKER_CATALOG, THEMES } from './config.js';
import { playSfx, speak } from './audio.js';

export function renderStickerWorld(root, state, profile, { onBack, onSave }) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  let selectedUid = null;

  const getCatalog = () => [...STICKER_CATALOG, ...(profile.customStickers || [])];

  const getLabel = (sticker) => {
    if (sticker.id === 'fam_mom') return state.settings.familyNames.mom || 'Mom';
    if (sticker.id === 'fam_dad') return state.settings.familyNames.dad || 'Dad';
    if (sticker.id === 'fam_dog1') return state.settings.familyNames.dog1 || 'Tsocha';
    if (sticker.id === 'fam_dog2') return state.settings.familyNames.dog2 || 'Puppy';
    return sticker.name;
  };

  root.innerHTML = `
    <div class="scene-bg" style="background-image:url('${theme.bgImage}')"></div>
    <div class="scene-scrim"></div>
    <header class="topbar">
      <div class="topbar-group">
        <button class="pill-btn" id="world-back">← Home</button>
        <div class="star-badge">⭐ <span id="world-stars">${profile.stars}</span></div>
        <button class="pill-btn" id="world-save" title="Save Postcard">📸 Save</button>
      </div>
      <div class="topbar-group" id="sticker-tools" style="display:none;">
        <button class="icon-btn" id="tool-smaller" title="Smaller">➖</button>
        <button class="icon-btn" id="tool-bigger" title="Bigger">➕</button>
        <button class="icon-btn" id="tool-flip" title="Flip">↔️</button>
        <button class="icon-btn" id="tool-cheer" title="Dance!">💃</button>
        <button class="icon-btn" id="world-remove" title="Remove">🗑️</button>
      </div>
    </header>
    <main class="screen">
      <div class="hero-card" style="padding:12px 20px;">
        <div>
          <h2 style="margin:0;font-size:1.45rem;">${theme.name} — Sticker World</h2>
          <div style="color:#4b5563;font-weight:600;font-size:0.95rem;">Tap a sticker to unlock or place it • Drag to move • Select to resize, flip &amp; dance!</div>
        </div>
      </div>
      <div class="world-stage" id="world-stage" style="background-image:url('${theme.bgImage}')"></div>
      <div class="sticker-tabs" id="mood-tabs">
        <button class="tab-pill active" data-mood="day">☀️ Day</button>
        <button class="tab-pill" data-mood="sunset">🌅 Sunset</button>
        <button class="tab-pill" data-mood="night">🌙 Night</button>
      </div>
      <div class="sticker-tabs" id="sticker-tabs">
        <button class="tab-pill active" data-cat="all">✨ All</button>
        <button class="tab-pill" data-cat="family">👨‍👩‍👧‍👧 Family</button>
        <button class="tab-pill" data-cat="friends">🦄 Friends</button>
        <button class="tab-pill" data-cat="magic">🌈 Magic</button>
      </div>
      <div class="sticker-drawer" id="sticker-drawer"></div>
    </main>
  `;

  const stage = root.querySelector('#world-stage');
  const drawer = root.querySelector('#sticker-drawer');
  const starsEl = root.querySelector('#world-stars');
  const tools = root.querySelector('#sticker-tools');

  const getSelected = () => profile.placedStickers.find((s) => s.uid === selectedUid) || null;
  const updateTools = () => {
    tools.style.display = getSelected() ? 'flex' : 'none';
  };

  root.querySelector('#world-back').addEventListener('click', () => {
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    onBack();
  });

  // Save Postcard PNG compositing background + all placed stickers!
  root.querySelector('#world-save').addEventListener('click', async () => {
    playSfx('sticker', state.settings.soundEnabled, { themeId: theme.id });
    const cvs = document.createElement('canvas');
    cvs.width = 1280;
    cvs.height = 720;
    const ctx = cvs.getContext('2d');
    const loadImg = (src) =>
      new Promise((resolve) => {
        const i = new Image();
        i.crossOrigin = 'anonymous';
        i.onload = () => resolve(i);
        i.onerror = () => resolve(null);
        i.src = src;
      });
    const bg = await loadImg(theme.bgImage);
    if (bg) ctx.drawImage(bg, 0, 0, cvs.width, cvs.height);
    if (stage.classList.contains('mood-sunset')) {
      ctx.fillStyle = 'rgba(251,146,60,0.25)';
      ctx.fillRect(0, 0, cvs.width, cvs.height);
    } else if (stage.classList.contains('mood-night')) {
      ctx.fillStyle = 'rgba(30,27,75,0.42)';
      ctx.fillRect(0, 0, cvs.width, cvs.height);
    }
    for (const item of profile.placedStickers) {
      const def = getCatalog().find((c) => c.id === item.stickerId);
      if (!def) continue;
      const x = (item.x / 100) * cvs.width;
      const y = (item.y / 100) * cvs.height;
      const sc = item.scale || 1;
      ctx.save();
      ctx.translate(x, y);
      if (item.flip) ctx.scale(-1, 1);
      if (def.image) {
        const im = await loadImg(def.image);
        if (im) {
          const sz = 140 * sc;
          ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
        }
      } else {
        ctx.font = `${Math.round(74 * sc)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(def.emoji, 0, 0);
      }
      ctx.restore();
    }
    const a = document.createElement('a');
    a.href = cvs.toDataURL('image/png');
    a.download = `${profile.name.toLowerCase()}-${theme.id}-postcard.png`;
    a.click();
  });

  root.querySelector('#tool-smaller').addEventListener('click', () => {
    const item = getSelected();
    if (!item) return;
    item.scale = Math.max(0.55, Math.round(((item.scale || 1) - 0.18) * 100) / 100);
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    onSave();
    renderPlaced();
  });

  root.querySelector('#tool-bigger').addEventListener('click', () => {
    const item = getSelected();
    if (!item) return;
    item.scale = Math.min(2.1, Math.round(((item.scale || 1) + 0.18) * 100) / 100);
    playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    onSave();
    renderPlaced();
  });

  root.querySelector('#tool-flip').addEventListener('click', () => {
    const item = getSelected();
    if (!item) return;
    item.flip = !item.flip;
    playSfx('hop', state.settings.soundEnabled, { themeId: theme.id });
    onSave();
    renderPlaced();
  });

  root.querySelector('#tool-cheer').addEventListener('click', () => {
    const item = getSelected();
    if (!item) return;
    const def = getCatalog().find((c) => c.id === item.stickerId);
    const el = stage.querySelector(`[data-uid="${item.uid}"]`);
    if (el) {
      el.classList.remove('sticker-dance');
      void el.offsetWidth;
      el.classList.add('sticker-dance');
    }
    playSfx('correct', state.settings.soundEnabled, { themeId: theme.id });
    if (def) {
      speak(`Hi ${profile.name}! Yay from ${getLabel(def)}!`, {
        enabled: state.settings.speechEnabled,
        character: theme.id === 'unicorn' ? 'unicorn' : 'dino',
      });
    }
  });

  root.querySelector('#world-remove').addEventListener('click', () => {
    if (!selectedUid) return;
    profile.placedStickers = profile.placedStickers.filter((s) => s.uid !== selectedUid);
    selectedUid = null;
    updateTools();
    onSave();
    renderPlaced();
  });

  const transparentIds = new Set(['mascot_unicorn', 'mascot_trex', 'mascot_princess', 'mascot_trice', 'mascot_fairy', 'mascot_dragon']);
  let activeCat = 'all';

  root.querySelectorAll('#mood-tabs .tab-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mood = btn.getAttribute('data-mood');
      stage.classList.remove('mood-sunset', 'mood-night');
      if (mood === 'sunset') stage.classList.add('mood-sunset');
      if (mood === 'night') stage.classList.add('mood-night');
      root.querySelectorAll('#mood-tabs .tab-pill').forEach((b) => b.classList.toggle('active', b === btn));
      playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
    });
  });

  root.querySelectorAll('#sticker-tabs .tab-pill').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCat = tab.getAttribute('data-cat');
      root.querySelectorAll('#sticker-tabs .tab-pill').forEach((t) => t.classList.toggle('active', t === tab));
      playSfx('tap', state.settings.soundEnabled, { themeId: theme.id });
      renderDrawer();
    });
  });

  const renderPlaced = () => {
    stage.innerHTML = '';
    for (const item of profile.placedStickers) {
      const def = getCatalog().find((c) => c.id === item.stickerId);
      if (!def) continue;
      const el = document.createElement('div');
      el.className = 'placed-sticker' + (selectedUid === item.uid ? ' selected' : '');
      el.setAttribute('data-uid', item.uid);
      el.style.left = `${item.x}%`;
      el.style.top = `${item.y}%`;
      const sx = (item.flip ? -1 : 1) * (item.scale || 1);
      const sy = item.scale || 1;
      el.style.transform = `translate(-50%, -50%) scale(${sx}, ${sy})`;

      if (def.image) {
        const cls = transparentIds.has(def.id) ? 'class="transparent-cutout"' : '';
        el.innerHTML = `<img src="${def.image}" ${cls} alt="${getLabel(def)}" draggable="false" />`;
      } else {
        el.innerHTML = `<span class="emoji-art">${def.emoji}</span>`;
      }

      let dragging = false;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        selectedUid = item.uid;
        updateTools();
        dragging = true;
        el.setPointerCapture(e.pointerId);
        renderSelection();
      });
      el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const rect = stage.getBoundingClientRect();
        const x = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
        const y = Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100));
        item.x = Math.round(x * 10) / 10;
        item.y = Math.round(y * 10) / 10;
        el.style.left = `${item.x}%`;
        el.style.top = `${item.y}%`;
      });
      const stopDrag = () => {
        if (!dragging) return;
        dragging = false;
        onSave();
      };
      el.addEventListener('pointerup', stopDrag);
      el.addEventListener('pointercancel', stopDrag);

      stage.appendChild(el);
    }
  };

  const renderSelection = () => {
    Array.from(stage.children).forEach((child) => {
      child.classList.toggle('selected', child.getAttribute('data-uid') === selectedUid);
    });
  };

  stage.addEventListener('pointerdown', (e) => {
    if (e.target === stage) {
      selectedUid = null;
      updateTools();
      renderSelection();
    }
  });

  const renderDrawer = () => {
    drawer.innerHTML = '';
    const available = getCatalog().filter(
      (s) => (s.world === 'both' || s.world === profile.theme) && (activeCat === 'all' || s.category === activeCat)
    );
    for (const st of available) {
      const unlocked = profile.unlockedStickers.includes(st.id) || st.cost === 0;
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'sticker-tile' + (unlocked ? ' unlocked' : '');
      const art = st.image
        ? `<img src="${st.image}" alt="${getLabel(st)}" />`
        : `<div class="tile-emoji">${st.emoji}</div>`;
      tile.innerHTML = `
        ${art}
        <span>${getLabel(st)}</span>
        ${unlocked ? '<span style="font-size:0.75rem;color:#059669;">Tap to place</span>' : `<span class="cost-chip">⭐ ${st.cost}</span>`}
      `;
      tile.addEventListener('click', () => {
        if (!unlocked) {
          if (profile.stars < st.cost) {
            playSfx('tryagain', state.settings.soundEnabled, { themeId: theme.id });
            speak(`You need ${st.cost - profile.stars} more stars to unlock ${getLabel(st)}!`, {
              enabled: state.settings.speechEnabled,
              character: theme.id === 'unicorn' ? 'unicorn' : 'dino',
            });
            return;
          }
          profile.stars -= st.cost;
          profile.unlockedStickers.push(st.id);
          starsEl.textContent = String(profile.stars);
          playSfx('levelup', state.settings.soundEnabled, { themeId: theme.id });
          speak(`Yay! You unlocked ${getLabel(st)}!`, {
            enabled: state.settings.speechEnabled,
            character: theme.id === 'unicorn' ? 'unicorn' : 'dino',
          });
        } else {
          playSfx('sticker', state.settings.soundEnabled, { themeId: theme.id });
        }

        const uid = 'stk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
        profile.placedStickers.push({
          uid,
          stickerId: st.id,
          x: 35 + Math.random() * 30,
          y: 35 + Math.random() * 30,
          scale: 1,
          flip: false,
        });
        selectedUid = uid;
        updateTools();
        onSave();
        renderPlaced();
        renderDrawer();
      });
      drawer.appendChild(tile);
    }
  };

  renderPlaced();
  renderDrawer();
}
