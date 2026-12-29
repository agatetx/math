// Cohesive Storybook Glossy SVG Token Pack
// Eliminates inconsistent OS emojis inside math arenas!

const SVG_MAP = {
  '🧁': `<svg viewBox="0 0 64 64" class="tok-svg" aria-hidden="true">
    <path d="M16 34 L20 56 C20 58 44 58 44 56 L48 34 Z" fill="#f59e0b" stroke="#92400e" stroke-width="3" stroke-linejoin="round"/>
    <path d="M24 35 L26 56 M32 35 L32 56 M40 35 L38 56" stroke="#b45309" stroke-width="2" opacity="0.6"/>
    <path d="M12 34 C10 22 20 18 24 20 C26 12 38 12 40 20 C44 18 54 22 52 34 C46 38 18 38 12 34 Z" fill="#f472b6" stroke="#9d174d" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="32" cy="13" r="5" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
    <circle cx="23" cy="27" r="2.2" fill="#fef08a"/><circle cx="35" cy="25" r="2.2" fill="#93c5fd"/><circle cx="42" cy="30" r="2.2" fill="#a7f3d0"/>
  </svg>`,
  '🍓': `<svg viewBox="0 0 64 64" class="tok-svg" aria-hidden="true">
    <path d="M32 56 C16 48 12 28 20 18 C25 14 39 14 44 18 C52 28 48 48 32 56 Z" fill="#fb7185" stroke="#be123c" stroke-width="3" stroke-linejoin="round"/>
    <path d="M20 18 Q32 8 44 18 Q38 22 32 18 Q26 22 20 18 Z" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/>
    <circle cx="24" cy="28" r="1.8" fill="#fef08a"/><circle cx="33" cy="30" r="1.8" fill="#fef08a"/><circle cx="40" cy="28" r="1.8" fill="#fef08a"/>
    <circle cx="27" cy="40" r="1.8" fill="#fef08a"/><circle cx="36" cy="41" r="1.8" fill="#fef08a"/><circle cx="32" cy="48" r="1.8" fill="#fef08a"/>
  </svg>`,
  '🍪': `<svg viewBox="0 0 64 64" class="tok-svg" aria-hidden="true">
    <circle cx="32" cy="32" r="24" fill="#fbbf24" stroke="#92400e" stroke-width="3"/>
    <circle cx="23" cy="24" r="3.5" fill="#78350f"/><circle cx="40" cy="23" r="3" fill="#78350f"/>
    <circle cx="31" cy="34" r="3.8" fill="#78350f"/><circle cx="22" cy="40" r="3" fill="#78350f"/><circle cx="42" cy="39" r="3.5" fill="#78350f"/>
  </svg>`,
  '⭐': `<svg viewBox="0 0 64 64" class="tok-svg" aria-hidden="true">
    <polygon points="32,7 39,23 57,25 43,37 47,55 32,46 17,55 21,37 7,25 25,23" fill="#fde047" stroke="#ca8a04" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="27" cy="28" r="2.2" fill="#713f12"/><circle cx="37" cy="28" r="2.2" fill="#713f12"/>
    <path d="M28 35 Q32 39 36 35" fill="none" stroke="#713f12" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`,
  '🌸': `<svg viewBox="0 0 64 64" class="tok-svg" aria-hidden="true">
    <circle cx="32" cy="18" r="11" fill="#f9a8d4" stroke="#db2777" stroke-width="2.5"/>
    <circle cx="45" cy="28" r="11" fill="#f9a8d4" stroke="#db2777" stroke-width="2.5"/>
    <circle cx="40" cy="43" r="11" fill="#f9a8d4" stroke="#db2777" stroke-width="2.5"/>
    <circle cx="24" cy="43" r="11" fill="#f9a8d4" stroke="#db2777" stroke-width="2.5"/>
    <circle cx="19" cy="28" r="11" fill="#f9a8d4" stroke="#db2777" stroke-width="2.5"/>
    <circle cx="32" cy="32" r="9" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/>
  </svg>`,
  '🍎': `<svg viewBox="0 0 64 64" class="tok-svg" aria-hidden="true">
    <path d="M32 18 C22 14 12 22 14 36 C16 50 26 56 32 53 C38 56 48 50 50 36 C52 22 42 14 32 18 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3"/>
    <path d="M32 18 Q34 9 39 8" fill="none" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="42" cy="13" rx="7" ry="4" transform="rotate(-20 42 13)" fill="#22c55e" stroke="#15803d" stroke-width="2"/>
    <path d="M22 28 Q20 34 22 39" fill="none" stroke="#fecaca" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  '🍇': `<svg viewBox="0 0 64 64" class="tok-svg" aria-hidden="true">
    <path d="M32 8 Q34 14 32 18" stroke="#15803d" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="40" cy="13" rx="7" ry="4" fill="#22c55e" stroke="#15803d" stroke-width="2"/>
    <circle cx="24" cy="25" r="8" fill="#a855f7" stroke="#6b21a8" stroke-width="2.5"/>
    <circle cx="40" cy="25" r="8" fill="#a855f7" stroke="#6b21a8" stroke-width="2.5"/>
    <circle cx="32" cy="27" r="8" fill="#c084fc" stroke="#6b21a8" stroke-width="2.5"/>
    <circle cx="27" cy="39" r="8" fill="#a855f7" stroke="#6b21a8" stroke-width="2.5"/>
    <circle cx="37" cy="39" r="8" fill="#a855f7" stroke="#6b21a8" stroke-width="2.5"/>
    <circle cx="32" cy="50" r="8" fill="#9333ea" stroke="#6b21a8" stroke-width="2.5"/>
  </svg>`,
  '🌿': `<svg viewBox="0 0 64 64" class="tok-svg" aria-hidden="true">
    <path d="M12 52 C14 26 30 12 54 10 C52 36 38 50 12 52 Z" fill="#34d399" stroke="#065f46" stroke-width="3" stroke-linejoin="round"/>
    <path d="M12 52 C26 38 38 26 52 12" fill="none" stroke="#065f46" stroke-width="2.8" stroke-linecap="round"/>
  </svg>`,
  '🍍': `<svg viewBox="0 0 64 64" class="tok-svg" aria-hidden="true">
    <path d="M24 22 L20 10 L30 18 L32 6 L36 18 L44 10 L40 22 Z" fill="#22c55e" stroke="#15803d" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="32" cy="39" rx="16" ry="19" fill="#facc15" stroke="#b45309" stroke-width="3"/>
    <path d="M21 30 L43 48 M21 48 L43 30" stroke="#d97706" stroke-width="2.2" opacity="0.65"/>
  </svg>`,
  '🥚': `<svg viewBox="0 0 64 64" class="tok-svg" aria-hidden="true">
    <path d="M32 8 C19 8 13 26 13 40 C13 51 21 57 32 57 C43 57 51 51 51 40 C51 26 45 8 32 8 Z" fill="#dcfce7" stroke="#15803d" stroke-width="3"/>
    <circle cx="24" cy="32" r="4.5" fill="#34d399"/><circle cx="38" cy="26" r="3.5" fill="#10b981"/><circle cx="36" cy="44" r="5" fill="#34d399"/>
  </svg>`,
};

export function renderTokenIcon(emoji) {
  return SVG_MAP[emoji] || `<span class="tok-emoji-fallback">${emoji}</span>`;
}
