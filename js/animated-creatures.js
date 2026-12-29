// Articulated 60fps SVG Animated Creatures
// Flapping wings with synced body lift, galloping/stomping legs, swishing tails, blinking eyes!

export function createFlyingUnicornSVG({ body = '#fff5fb', mane1 = '#f472b6', mane2 = '#c084fc', wing = '#fbcfe8', horn = '#fbbf24' } = {}) {
  return `
  <svg viewBox="0 0 220 160" class="creature-svg flying-uni-svg" aria-hidden="true">
    <g class="flight-bob">
      <!-- Sparkle trail -->
      <g class="trail-sparkles">
        <text x="18" y="88" font-size="18" fill="#facc15" class="twinkle t1">✦</text>
        <text x="4" y="108" font-size="13" fill="#f472b6" class="twinkle t2">✦</text>
        <text x="34" y="114" font-size="11" fill="#c084fc" class="twinkle t3">★</text>
      </g>
      <!-- Back wing -->
      <g class="wing wing-back" style="transform-origin: 108px 74px;">
        <path d="M108 74 C92 34, 52 16, 40 34 C50 42, 46 50, 56 54 C62 60, 74 68, 108 74Z" fill="#e9d5ff" stroke="#a855f7" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
      <!-- Swishing rainbow tail -->
      <g class="tail-wag" style="transform-origin: 64px 86px;">
        <path d="M66 84 C40 76, 26 98, 34 114 C46 108, 52 98, 66 94Z" fill="${mane2}" />
        <path d="M66 86 C42 84, 34 106, 44 120 C54 112, 58 100, 68 92Z" fill="${mane1}" />
      </g>
      <!-- Back legs -->
      <g class="leg leg-a" style="transform-origin: 78px 104px;">
        <rect x="72" y="100" width="12" height="32" rx="6" fill="#fce7f3" stroke="#ec4899" stroke-width="2"/>
        <rect x="72" y="124" width="12" height="9" rx="4" fill="${horn}"/>
      </g>
      <g class="leg leg-b" style="transform-origin: 122px 104px;">
        <rect x="116" y="100" width="12" height="32" rx="6" fill="#fce7f3" stroke="#ec4899" stroke-width="2"/>
        <rect x="116" y="124" width="12" height="9" rx="4" fill="${horn}"/>
      </g>
      <!-- Body -->
      <ellipse cx="106" cy="88" rx="44" ry="26" fill="${body}" stroke="#f472b6" stroke-width="3"/>
      <!-- Neck & Head -->
      <g class="head-bob" style="transform-origin: 140px 76px;">
        <path d="M126 78 Q138 56 154 48 L168 62 Q152 78 144 92Z" fill="${body}" stroke="#f472b6" stroke-width="3" stroke-linejoin="round"/>
        <path d="M148 44 C128 42, 118 58, 126 74 C134 66, 140 58, 150 54Z" fill="${mane1}"/>
        <path d="M146 50 C130 52, 124 66, 132 80 C138 72, 144 64, 152 58Z" fill="${mane2}"/>
        <path d="M148 46 L146 28 L160 40Z" fill="${body}" stroke="#f472b6" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M150 43 L149 33 L156 40Z" fill="#fbcfe8"/>
        <path d="M158 38 L174 12 L168 44Z" fill="${horn}" stroke="#d97706" stroke-width="2" stroke-linejoin="round"/>
        <ellipse cx="164" cy="54" rx="22" ry="18" transform="rotate(14 164 54)" fill="${body}" stroke="#f472b6" stroke-width="3"/>
        <ellipse cx="170" cy="60" rx="6" ry="3.5" fill="#f9a8d4" opacity="0.7"/>
        <g class="blink-eye" style="transform-origin: 162px 50px;">
          <circle cx="162" cy="50" r="4.8" fill="#1f2937"/>
          <circle cx="163.6" cy="48.4" r="1.8" fill="#ffffff"/>
        </g>
        <path d="M174 58 Q180 62 183 56" fill="none" stroke="#be185d" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      <!-- Front legs -->
      <g class="leg leg-b" style="transform-origin: 90px 104px;">
        <rect x="84" y="102" width="13" height="32" rx="6.5" fill="${body}" stroke="#f472b6" stroke-width="2.5"/>
        <rect x="84" y="126" width="13" height="9" rx="4" fill="${horn}"/>
      </g>
      <g class="leg leg-a" style="transform-origin: 132px 104px;">
        <rect x="126" y="102" width="13" height="32" rx="6.5" fill="${body}" stroke="#f472b6" stroke-width="2.5"/>
        <rect x="126" y="126" width="13" height="9" rx="4" fill="${horn}"/>
      </g>
      <!-- Front wing -->
      <g class="wing wing-front" style="transform-origin: 102px 78px;">
        <path d="M102 78 C84 26, 38 8, 20 26 C34 36, 28 48, 44 52 C40 60, 50 68, 66 68 C74 74, 88 80, 102 78Z" fill="${wing}" stroke="#ec4899" stroke-width="3" stroke-linejoin="round"/>
        <path d="M98 76 C84 44, 52 28, 36 32" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      </g>
    </g>
  </svg>`;
}

export function createGroundUnicornSVG({ body = '#ffffff', mane1 = '#ec4899', mane2 = '#a855f7', horn = '#fbbf24' } = {}) {
  return `
  <svg viewBox="0 0 210 155" class="creature-svg ground-uni-svg" aria-hidden="true">
    <!-- Swishing tail -->
    <g class="tail-wag" style="transform-origin: 58px 86px;">
      <path d="M60 84 C30 74, 18 96, 26 116 C40 108, 48 98, 62 94Z" fill="${mane2}" />
      <path d="M60 86 C34 86, 28 110, 40 124 C50 114, 54 102, 64 92Z" fill="${mane1}" />
    </g>
    <!-- Back legs -->
    <g class="leg leg-b" style="transform-origin: 72px 104px;">
      <rect x="66" y="100" width="13" height="36" rx="6.5" fill="#fce7f3" stroke="#ec4899" stroke-width="2.2"/>
      <rect x="66" y="128" width="13" height="9" rx="4" fill="${horn}"/>
    </g>
    <g class="leg leg-a" style="transform-origin: 120px 104px;">
      <rect x="114" y="100" width="13" height="36" rx="6.5" fill="#fce7f3" stroke="#ec4899" stroke-width="2.2"/>
      <rect x="114" y="128" width="13" height="9" rx="4" fill="${horn}"/>
    </g>
    <!-- Body -->
    <ellipse cx="100" cy="88" rx="42" ry="26" fill="${body}" stroke="#ec4899" stroke-width="3"/>
    <!-- Cute heart cutie mark -->
    <text x="72" y="95" font-size="18" fill="#f472b6">♥</text>
    <!-- Head & Mane -->
    <g class="head-bob" style="transform-origin: 134px 74px;">
      <path d="M122 78 Q134 54 150 46 L164 60 Q148 76 140 92Z" fill="${body}" stroke="#ec4899" stroke-width="3" stroke-linejoin="round"/>
      <path d="M144 42 C122 40, 112 58, 122 74 C130 66, 136 58, 146 52Z" fill="${mane1}"/>
      <path d="M142 50 C124 52, 118 68, 128 82 C134 74, 140 64, 148 58Z" fill="${mane2}"/>
      <path d="M144 44 L142 26 L156 38Z" fill="${body}" stroke="#ec4899" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M154 36 L172 10 L166 42Z" fill="${horn}" stroke="#d97706" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="160" cy="52" rx="22" ry="18" transform="rotate(14 160 52)" fill="${body}" stroke="#ec4899" stroke-width="3"/>
      <ellipse cx="166" cy="58" rx="6" ry="3.5" fill="#f9a8d4" opacity="0.75"/>
      <g class="blink-eye" style="transform-origin: 158px 48px;">
        <circle cx="158" cy="48" r="4.8" fill="#1f2937"/>
        <circle cx="159.6" cy="46.4" r="1.8" fill="#ffffff"/>
      </g>
      <path d="M170 56 Q176 60 179 54" fill="none" stroke="#be185d" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <!-- Front legs -->
    <g class="leg leg-a" style="transform-origin: 84px 104px;">
      <rect x="78" y="102" width="13" height="36" rx="6.5" fill="${body}" stroke="#ec4899" stroke-width="2.5"/>
      <rect x="78" y="130" width="13" height="9" rx="4" fill="${horn}"/>
    </g>
    <g class="leg leg-b" style="transform-origin: 130px 104px;">
      <rect x="124" y="102" width="13" height="36" rx="6.5" fill="${body}" stroke="#ec4899" stroke-width="2.5"/>
      <rect x="124" y="130" width="13" height="9" rx="4" fill="${horn}"/>
    </g>
  </svg>`;
}

export function createFlyingDinoSVG({ body = '#34d399', wing = '#10b981', crest = '#f59e0b', belly = '#a7f3d0' } = {}) {
  return `
  <svg viewBox="0 0 220 150" class="creature-svg flying-dino-svg" aria-hidden="true">
    <g class="flight-bob">
      <!-- Back wing -->
      <g class="wing wing-back" style="transform-origin: 104px 74px;">
        <path d="M104 74 C76 28, 26 22, 10 44 C38 48, 56 64, 104 74Z" fill="#059669" stroke="#065f46" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
      <path d="M62 82 L44 88 L64 90Z" fill="${body}" stroke="#065f46" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="104" cy="84" rx="40" ry="20" fill="${body}" stroke="#065f46" stroke-width="3"/>
      <ellipse cx="106" cy="92" rx="28" ry="11" fill="${belly}" opacity="0.85"/>
      <g class="head-bob" style="transform-origin: 138px 74px;">
        <path d="M148 56 L112 24 L138 66Z" fill="${crest}" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M156 54 L208 64 L156 76Z" fill="#fbbf24" stroke="#b45309" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="148" cy="64" r="19" fill="${body}" stroke="#065f46" stroke-width="3"/>
        <g class="blink-eye" style="transform-origin: 152px 58px;">
          <circle cx="152" cy="58" r="5" fill="#1f2937"/>
          <circle cx="153.6" cy="56.4" r="1.9" fill="#ffffff"/>
        </g>
        <path d="M158 68 Q172 74 186 68" fill="none" stroke="#92400e" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      <!-- Front wing -->
      <g class="wing wing-front" style="transform-origin: 100px 80px;">
        <path d="M100 80 C76 20, 22 4, 4 28 C28 34, 44 50, 56 66 C70 72, 84 78, 100 80Z" fill="${wing}" stroke="#065f46" stroke-width="3" stroke-linejoin="round"/>
        <path d="M98 78 C78 44, 48 26, 20 26" fill="none" stroke="#6ee7b7" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      </g>
    </g>
  </svg>`;
}

export function createGroundDinoSVG({ body = '#22c55e', belly = '#bbf7d0', spike = '#f59e0b' } = {}) {
  return `
  <svg viewBox="0 0 180 150" class="creature-svg ground-dino-svg" aria-hidden="true">
    <g class="tail-wag" style="transform-origin: 54px 92px;">
      <path d="M56 84 C26 78, 10 92, 12 104 C28 106, 46 102, 60 98Z" fill="${body}" stroke="#14532d" stroke-width="3" stroke-linejoin="round"/>
    </g>
    <g class="leg leg-b" style="transform-origin: 78px 104px;">
      <rect x="68" y="102" width="22" height="36" rx="10" fill="#16a34a" stroke="#14532d" stroke-width="2.8"/>
    </g>
    <path d="M72 64 L80 48 L88 64Z M90 58 L98 42 L106 58Z" fill="${spike}" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="90" cy="88" rx="38" ry="30" fill="${body}" stroke="#14532d" stroke-width="3"/>
    <ellipse cx="98" cy="96" rx="22" ry="18" fill="${belly}"/>
    <g class="head-bob" style="transform-origin: 118px 60px;">
      <rect x="98" y="28" width="54" height="40" rx="18" fill="${body}" stroke="#14532d" stroke-width="3"/>
      <ellipse cx="122" cy="56" rx="6" ry="3.5" fill="#86efac"/>
      <g class="blink-eye" style="transform-origin: 132px 44px;">
        <circle cx="132" cy="44" r="5" fill="#1f2937"/>
        <circle cx="133.6" cy="42.4" r="1.8" fill="#ffffff"/>
      </g>
      <path d="M126 56 Q138 64 148 54" fill="none" stroke="#14532d" stroke-width="2.8" stroke-linecap="round"/>
    </g>
    <g class="arm-wave" style="transform-origin: 116px 86px;">
      <rect x="114" y="82" width="18" height="10" rx="5" fill="${body}" stroke="#14532d" stroke-width="2.4"/>
    </g>
    <g class="leg leg-a" style="transform-origin: 96px 106px;">
      <rect x="86" y="104" width="24" height="36" rx="11" fill="${body}" stroke="#14532d" stroke-width="2.8"/>
    </g>
  </svg>`;
}
