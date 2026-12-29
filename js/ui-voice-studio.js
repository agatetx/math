import { playSfx } from './audio.js';

const RECORD_PROMPTS = [
  { id: 'praise_1', label: 'Cheer #1 ("Yay! You did it!")' },
  { id: 'praise_2', label: 'Cheer #2 ("So smart! High five!")' },
  { id: 'praise_3', label: 'Cheer #3 ("Superstar!")' },
  { id: 'enc_1', label: 'Encourage ("Almost! Try again!")' },
  { id: 'levelup', label: 'Level Up! ("Woohoo! Level up!")' },
];

export function renderVoiceStudioHTML() {
  return `
    <div class="parent-section">
      <h3 style="margin:0 0 6px;">🎙️ Record Real Family Voices (Offline!)</h3>
      <p style="margin:0 0 10px;color:#4b5563;font-size:0.9rem;">
        Record Mom, Dad, Grandma, or Grandpa cheering! Clips save locally on this tablet and play instead of the robot voice.
      </p>
      <div id="vs-list" style="display:flex;flex-direction:column;gap:8px;">
        ${RECORD_PROMPTS.map(
          (p) => `
          <div class="parent-row" data-vid="${p.id}">
            <span style="font-weight:700;font-size:0.92rem;">${p.label}</span>
            <div style="display:flex;gap:6px;align-items:center;">
              <button type="button" class="btn-secondary vs-rec" data-vid="${p.id}">🎙️ Record</button>
              <button type="button" class="btn-secondary vs-play" data-vid="${p.id}">▶️</button>
              <button type="button" class="btn-danger vs-del" data-vid="${p.id}" style="padding:8px 10px;">🗑️</button>
            </div>
          </div>`
        ).join('')}
      </div>
      <div id="vs-msg" style="margin-top:8px;font-weight:700;font-size:0.9rem;color:#059669;"></div>
    </div>
  `;
}

export function wireVoiceStudio(root, state, onSave) {
  state.settings.customAudio = state.settings.customAudio || {};
  const msg = root.querySelector('#vs-msg');
  if (!msg) return;

  const refreshButtons = () => {
    root.querySelectorAll('#vs-list .parent-row').forEach((row) => {
      const id = row.getAttribute('data-vid');
      const has = Boolean(state.settings.customAudio[id]);
      row.querySelector('.vs-play').disabled = !has;
      row.querySelector('.vs-del').disabled = !has;
      row.querySelector('.vs-play').style.opacity = has ? '1' : '0.4';
      row.querySelector('.vs-del').style.opacity = has ? '1' : '0.4';
    });
  };
  refreshButtons();

  let activeRec = null;
  let activeId = null;

  root.querySelectorAll('.vs-rec').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-vid');
      if (activeRec && activeId === id) {
        activeRec.stop();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        msg.style.color = '#b91c1c';
        msg.textContent = 'Microphone recording is not available in this browser.';
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const rec = new MediaRecorder(stream);
        const chunks = [];
        activeRec = rec;
        activeId = id;
        btn.textContent = '⏹️ Stop';
        msg.style.color = '#7c3aed';
        msg.textContent = 'Recording... tap Stop when done!';
        rec.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
          const reader = new FileReader();
          reader.onload = () => {
            state.settings.customAudio[id] = reader.result;
            onSave();
            activeRec = null;
            activeId = null;
            btn.textContent = '🎙️ Record';
            msg.style.color = '#059669';
            msg.textContent = 'Saved! Tap ▶️ to listen!';
            playSfx('sticker', state.settings.soundEnabled);
            refreshButtons();
          };
          reader.readAsDataURL(blob);
        };
        rec.start();
      } catch {
        msg.style.color = '#b91c1c';
        msg.textContent = 'Microphone permission was declined.';
      }
    });
  });

  root.querySelectorAll('.vs-play').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-vid');
      const dataUrl = state.settings.customAudio[id];
      if (!dataUrl) return;
      new Audio(dataUrl).play().catch(() => {});
    });
  });

  root.querySelectorAll('.vs-del').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-vid');
      delete state.settings.customAudio[id];
      onSave();
      msg.style.color = '#4b5563';
      msg.textContent = 'Clip removed.';
      refreshButtons();
    });
  });
}
