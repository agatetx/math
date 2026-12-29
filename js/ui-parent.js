import { SKILLS } from './config.js';
import { addProfile, exportBackup, importBackup, resetProfile } from './storage.js';
import { renderVoiceStudioHTML, wireVoiceStudio } from './ui-voice-studio.js';

export function openParentGate(modalRoot, state, { onStateChange }) {
  // Kid-proof grown-up check (simple multiplication)
  const a = 4 + Math.floor(Math.random() * 5);
  const b = 3 + Math.floor(Math.random() * 4);
  const ans = a * b;

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="pg-backdrop">
      <div class="modal-panel" style="max-width:420px;text-align:center;">
        <h2 style="margin-top:0;">🔒 Parent Corner</h2>
        <p style="color:#4b5563;font-weight:600;">Grown-up check: What is <strong>${a} × ${b}</strong>?</p>
        <input id="pg-ans" class="input-field" type="number" inputmode="numeric" style="width:140px;text-align:center;font-size:1.3rem;" placeholder="?" />
        <div id="pg-err" style="color:#b91c1c;font-weight:700;margin-top:8px;min-height:20px;"></div>
        <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;">
          <button class="btn-secondary" id="pg-cancel">Cancel</button>
          <button class="btn-primary" id="pg-submit">Open</button>
        </div>
      </div>
    </div>
  `;

  const close = () => (modalRoot.innerHTML = '');
  modalRoot.querySelector('#pg-cancel').addEventListener('click', close);
  modalRoot.querySelector('#pg-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'pg-backdrop') close();
  });

  const submit = () => {
    const val = Number(modalRoot.querySelector('#pg-ans').value);
    if (val === ans) {
      openParentDashboard(modalRoot, state, { onStateChange });
    } else {
      modalRoot.querySelector('#pg-err').textContent = 'Not quite — try again!';
    }
  };
  modalRoot.querySelector('#pg-submit').addEventListener('click', submit);
  modalRoot.querySelector('#pg-ans').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submit();
  });
}

function openParentDashboard(modalRoot, state, { onStateChange }) {
  const render = () => {
    const profilesHtml = state.profiles
      .map(
        (p) => `
      <div class="parent-section" data-pid="${p.id}">
        <div class="parent-row">
          <div style="display:flex;align-items:center;gap:10px;">
            <input class="input-field p-name" value="${p.name}" style="width:140px;" />
            <select class="p-theme">
              <option value="unicorn" ${p.theme === 'unicorn' ? 'selected' : ''}>🦄 Unicorn Castle</option>
              <option value="dino" ${p.theme === 'dino' ? 'selected' : ''}>🦖 Dino Valley</option>
            </select>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-weight:700;">⭐ ${p.stars} • Solved: ${p.totalSolved}</span>
            <button class="btn-danger p-reset" type="button">Reset</button>
          </div>
        </div>
        ${SKILLS.map((sk) => {
          const st = p.skills[sk.id] || { level: 1, correctTotal: 0, attemptedTotal: 0 };
          return `
            <div class="parent-row">
              <span><strong>${sk.emoji} ${sk.label}</strong> <small style="color:#6b7280;">(${st.correctTotal}/${st.attemptedTotal} correct)</small></span>
              <select class="p-skill" data-skill="${sk.id}">
                ${Array.from({ length: sk.maxLevel }, (_, i) => i + 1)
                  .map(
                    (lvl) =>
                      `<option value="${lvl}" ${st.level === lvl ? 'selected' : ''}>Level ${lvl}: ${sk.levelLabels[lvl - 1] || ''}</option>`
                  )
                  .join('')}
              </select>
            </div>
          `;
        }).join('')}
      </div>
    `
      )
      .join('');

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="pd-backdrop">
        <div class="modal-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <h2 style="margin:0;">👨‍👩‍👧‍👧 Parent Corner</h2>
            <button class="btn-secondary" id="pd-close">Done</button>
          </div>

          <div class="parent-section">
            <h3 style="margin:0 0 8px;">Audio &amp; Family Names</h3>
            <div class="parent-row">
              <label style="font-weight:700;"><input type="checkbox" id="pd-speech" ${state.settings.speechEnabled ? 'checked' : ''} /> Voice narration (read questions aloud)</label>
              <label style="font-weight:700;"><input type="checkbox" id="pd-sound" ${state.settings.soundEnabled ? 'checked' : ''} /> Sound effects</label>
            </div>
            <div class="parent-row" style="gap:8px;">
              <label>Dad <input id="fn-dad" class="input-field" style="width:110px;" value="${state.settings.familyNames.dad}" /></label>
              <label>Mom <input id="fn-mom" class="input-field" style="width:110px;" value="${state.settings.familyNames.mom}" /></label>
              <label>Dog 1 <input id="fn-dog1" class="input-field" style="width:110px;" value="${state.settings.familyNames.dog1}" /></label>
              <label>Dog 2 <input id="fn-dog2" class="input-field" style="width:110px;" value="${state.settings.familyNames.dog2}" /></label>
            </div>
          </div>

          ${profilesHtml}

          <div class="parent-section">
            <h3 style="margin:0 0 8px;">Add Profile</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input id="new-p-name" class="input-field" placeholder="Child's name" />
              <select id="new-p-theme">
                <option value="unicorn">🦄 Unicorn Castle</option>
                <option value="dino">🦖 Dino Valley</option>
              </select>
              <button class="btn-primary" id="new-p-add">+ Add</button>
            </div>
          </div>

          ${renderVoiceStudioHTML()}

          <div class="parent-section">
            <h3 style="margin:0 0 8px;">Add Custom Sticker (Stored Locally on Tablet)</h3>
            <p style="margin:0 0 8px;color:#4b5563;font-size:0.9rem;">Upload any favorite photo or character image to appear in Sticker World for all profiles.</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <input id="cs-name" class="input-field" placeholder="Sticker name" style="width:150px;" />
              <label class="btn-secondary" style="display:inline-flex;align-items:center;cursor:pointer;">
                🖼️ Choose Image
                <input type="file" id="cs-file" accept="image/*" style="display:none;" />
              </label>
            </div>
            <div id="cs-msg" style="margin-top:6px;color:#059669;font-weight:700;font-size:0.9rem;"></div>
          </div>

          <div class="parent-section">
            <h3 style="margin:0 0 8px;">Backup / Restore (Local Storage)</h3>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn-secondary" id="pd-export">⬇️ Export Backup JSON</button>
              <label class="btn-secondary" style="display:inline-flex;align-items:center;cursor:pointer;">
                ⬆️ Import Backup JSON
                <input type="file" id="pd-import" accept=".json,application/json" style="display:none;" />
              </label>
            </div>
            <div id="pd-msg" style="margin-top:8px;color:#059669;font-weight:700;"></div>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalRoot.innerHTML = '';
      onStateChange(state);
    };

    modalRoot.querySelector('#pd-close').addEventListener('click', close);
    modalRoot.querySelector('#pd-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'pd-backdrop') close();
    });

    modalRoot.querySelector('#pd-speech').addEventListener('change', (e) => {
      state.settings.speechEnabled = e.target.checked;
      onStateChange(state);
    });
    modalRoot.querySelector('#pd-sound').addEventListener('change', (e) => {
      state.settings.soundEnabled = e.target.checked;
      onStateChange(state);
    });

    for (const key of ['dad', 'mom', 'dog1', 'dog2']) {
      modalRoot.querySelector(`#fn-${key}`).addEventListener('input', (e) => {
        state.settings.familyNames[key] = e.target.value.trim() || key;
        onStateChange(state);
      });
    }

    modalRoot.querySelectorAll('.parent-section[data-pid]').forEach((sec) => {
      const pid = sec.getAttribute('data-pid');
      const profile = state.profiles.find((p) => p.id === pid);
      if (!profile) return;

      sec.querySelector('.p-name').addEventListener('input', (e) => {
        profile.name = e.target.value.trim() || profile.name;
        onStateChange(state);
      });
      sec.querySelector('.p-theme').addEventListener('change', (e) => {
        profile.theme = e.target.value;
        profile.avatar =
          profile.theme === 'dino' ? 'assets/img/trex_mascot.png' : 'assets/img/unicorn_mascot.png';
        onStateChange(state);
      });
      sec.querySelectorAll('.p-skill').forEach((sel) => {
        sel.addEventListener('change', (e) => {
          const sk = sel.getAttribute('data-skill');
          profile.skills[sk].level = Number(e.target.value);
          profile.skills[sk].streak = 0;
          profile.skills[sk].wrongStreak = 0;
          onStateChange(state);
        });
      });
      sec.querySelector('.p-reset').addEventListener('click', () => {
        if (confirm(`Reset all stars and progress for ${profile.name}?`)) {
          resetProfile(state, profile.id);
          onStateChange(state);
          render();
        }
      });
    });

    modalRoot.querySelector('#new-p-add').addEventListener('click', () => {
      const name = modalRoot.querySelector('#new-p-name').value.trim();
      const theme = modalRoot.querySelector('#new-p-theme').value;
      if (!name) return;
      addProfile(state, { name, theme });
      onStateChange(state);
      render();
    });

    wireVoiceStudio(modalRoot, state, () => onStateChange(state));

    modalRoot.querySelector('#cs-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const name = modalRoot.querySelector('#cs-name').value.trim() || file.name.replace(/\.[^.]+$/, '').slice(0, 18);
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        const id = 'custom_' + Date.now();
        for (const p of state.profiles) {
          p.customStickers = Array.isArray(p.customStickers) ? p.customStickers : [];
          p.customStickers.push({ id, name, image: dataUrl, cost: 0, world: 'both', category: 'friends' });
          if (!p.unlockedStickers.includes(id)) p.unlockedStickers.push(id);
        }
        onStateChange(state);
        modalRoot.querySelector('#cs-msg').textContent = `Added "${name}" to Sticker World!`;
        modalRoot.querySelector('#cs-name').value = '';
      };
      reader.readAsDataURL(file);
    });

    modalRoot.querySelector('#pd-export').addEventListener('click', () => {
      const blob = new Blob([exportBackup(state)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'magic-math-friends-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      modalRoot.querySelector('#pd-msg').textContent = 'Backup downloaded!';
    });

    modalRoot.querySelector('#pd-import').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const loaded = importBackup(text);
        Object.assign(state, loaded);
        onStateChange(state);
        render();
        modalRoot.querySelector('#pd-msg').textContent = 'Backup restored!';
      } catch (err) {
        modalRoot.querySelector('#pd-msg').style.color = '#b91c1c';
        modalRoot.querySelector('#pd-msg').textContent = 'Could not read backup file.';
      }
    });
  };

  render();
}
