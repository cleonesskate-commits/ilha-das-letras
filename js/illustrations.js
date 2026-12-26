/* =========================================================
   Ilha das Letras — Storybook Illustrations Library
   Uses custom generated storybook paintings + cohesive flat-vector SVG art
   ========================================================= */

(function () {
  // Generated storybook images saved in assets/images/
  const IMAGE_MAP = {
    lumi: 'assets/images/mascot-lumi.webp',
    abelha: 'assets/images/word-abelha.webp',
    ilha: 'assets/images/word-ilha.webp',
    ovo: 'assets/images/word-ovo.webp',
    urso: 'assets/images/word-urso.webp',
    gato: 'assets/images/word-gato.webp',
    pato: 'assets/images/word-pato.webp'
  };

  // Shown only if a picture fails to load
  const EMOJI_FALLBACK = { lumi: '🐦', abelha: '🐝', ilha: '🏝️', ovo: '🥚', urso: '🐻', gato: '🐱', pato: '🦆' };

  // Cohesive flat-storybook SVG illustrations for additional vocabulary
  const SVG_MAP = {
    elefante: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="80" cy="136" rx="52" ry="11" fill="#cbd5e1" opacity="0.45"/>
      <ellipse cx="36" cy="76" rx="26" ry="30" fill="#8fb8de"/>
      <ellipse cx="38" cy="76" rx="16" ry="20" fill="#ffb3c6"/>
      <ellipse cx="124" cy="76" rx="26" ry="30" fill="#8fb8de"/>
      <ellipse cx="122" cy="76" rx="16" ry="20" fill="#ffb3c6"/>
      <circle cx="80" cy="78" r="42" fill="#a2c6e8"/>
      <path d="M74 86 Q80 128 60 124 Q48 122 52 110 Q60 108 66 112 Q68 96 68 86 Z" fill="#8fb8de"/>
      <path d="M74 88 Q80 120 62 120" stroke="#76a3cd" stroke-width="5" stroke-linecap="round" fill="none"/>
      <circle cx="63" cy="72" r="5.5" fill="#1e293b"/>
      <circle cx="97" cy="72" r="5.5" fill="#1e293b"/>
      <circle cx="65" cy="70" r="2" fill="#fff"/>
      <circle cx="99" cy="70" r="2" fill="#fff"/>
      <circle cx="52" cy="84" r="6" fill="#ff9eb5" opacity="0.55"/>
      <circle cx="108" cy="84" r="6" fill="#ff9eb5" opacity="0.55"/>
    </svg>`,

    bola: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="80" cy="136" rx="44" ry="10" fill="#94a3b8" opacity="0.4"/>
      <circle cx="80" cy="78" r="54" fill="#2da8ff"/>
      <path d="M80 24 A54 54 0 0 1 134 78 L80 78 Z" fill="#ff6b6b"/>
      <path d="M80 132 A54 54 0 0 1 26 78 L80 78 Z" fill="#2ec486"/>
      <path d="M80 24 A54 54 0 0 0 26 78 L80 78 Z" fill="#ffc928"/>
      <circle cx="80" cy="78" r="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="3"/>
      <circle cx="80" cy="78" r="54" fill="none" stroke="#ffffff" stroke-width="5"/>
      <ellipse cx="56" cy="48" rx="12" ry="7" transform="rotate(-32 56 48)" fill="#ffffff" opacity="0.55"/>
    </svg>`,

    casa: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="80" cy="138" rx="56" ry="12" fill="#9de09d" opacity="0.55"/>
      <rect x="34" y="68" width="92" height="68" rx="10" fill="#fff1cc" stroke="#f0d592" stroke-width="4"/>
      <path d="M20 74 L80 26 L140 74 Z" fill="#ff6b6b" stroke="#d94646" stroke-width="4" stroke-linejoin="round"/>
      <rect x="102" y="34" width="16" height="26" rx="4" fill="#d94646"/>
      <rect x="66" y="92" width="28" height="44" rx="14" fill="#8b5a2b"/>
      <circle cx="86" cy="116" r="3.5" fill="#ffd84d"/>
      <rect x="44" y="86" width="18" height="20" rx="5" fill="#7fd0ff" stroke="#ffffff" stroke-width="3"/>
      <rect x="98" y="86" width="18" height="20" rx="5" fill="#7fd0ff" stroke="#ffffff" stroke-width="3"/>
      <circle cx="80" cy="54" r="9" fill="#ffe07d" stroke="#fff" stroke-width="3"/>
    </svg>`,

    dado: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="80" cy="136" rx="48" ry="11" fill="#cbd5e1" opacity="0.45"/>
      <g transform="rotate(-10 80 80)">
        <rect x="32" y="32" width="96" height="96" rx="22" fill="#ffffff" stroke="#a78bfa" stroke-width="6"/>
        <circle cx="56" cy="56" r="10" fill="#7c3aed"/>
        <circle cx="104" cy="56" r="10" fill="#ff6b6b"/>
        <circle cx="80" cy="80" r="10" fill="#2da8ff"/>
        <circle cx="56" cy="104" r="10" fill="#2ec486"/>
        <circle cx="104" cy="104" r="10" fill="#f59e0b"/>
      </g>
    </svg>`,

    flor: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="80" cy="142" rx="34" ry="8" fill="#86efac" opacity="0.6"/>
      <path d="M80 84 Q78 118 80 140" stroke="#22c55e" stroke-width="10" stroke-linecap="round" fill="none"/>
      <ellipse cx="58" cy="118" rx="20" ry="10" transform="rotate(-28 58 118)" fill="#4ade80"/>
      <ellipse cx="102" cy="112" rx="20" ry="10" transform="rotate(28 102 112)" fill="#4ade80"/>
      <circle cx="80" cy="36" r="22" fill="#ff6fb5"/>
      <circle cx="114" cy="60" r="22" fill="#ff8ec4"/>
      <circle cx="101" cy="96" r="22" fill="#ff6fb5"/>
      <circle cx="59" cy="96" r="22" fill="#ff8ec4"/>
      <circle cx="46" cy="60" r="22" fill="#ff6fb5"/>
      <circle cx="80" cy="68" r="22" fill="#ffd43b"/>
      <circle cx="72" cy="64" r="3.5" fill="#7c4d00"/>
      <circle cx="88" cy="64" r="3.5" fill="#7c4d00"/>
      <path d="M72 74 Q80 82 88 74" stroke="#7c4d00" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    </svg>`,

    helicoptero: `<svg viewBox="0 0 160 160" class="illus-svg">
      <rect x="30" y="34" width="100" height="8" rx="4" fill="#475569"/>
      <rect x="75" y="40" width="10" height="18" fill="#475569"/>
      <path d="M36 90 L18 82 L14 96 L36 98 Z" fill="#2da8ff"/>
      <circle cx="18" cy="84" r="9" fill="#94a3b8" opacity="0.65"/>
      <ellipse cx="82" cy="84" rx="46" ry="30" fill="#2da8ff"/>
      <ellipse cx="96" cy="78" rx="26" ry="18" fill="#bae6fd"/>
      <path d="M52 114 L52 128 M108 114 L108 128 M38 128 L124 128" stroke="#475569" stroke-width="7" stroke-linecap="round"/>
      <circle cx="94" cy="76" r="4" fill="#1e293b"/>
      <circle cx="107" cy="76" r="4" fill="#1e293b"/>
      <path d="M96 85 Q101 90 107 85" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`,

    jacare: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="80" cy="134" rx="58" ry="12" fill="#86efac" opacity="0.5"/>
      <path d="M22 96 Q48 118 96 106 L138 92 Q144 74 120 68 L84 68 Q62 60 54 78 Z" fill="#2ec486"/>
      <path d="M40 74 L48 62 L58 72 L66 60 L74 70" fill="#1d9a66"/>
      <circle cx="96" cy="64" r="13" fill="#2ec486"/>
      <circle cx="96" cy="64" r="8" fill="#fff"/>
      <circle cx="98" cy="64" r="4" fill="#1e293b"/>
      <path d="M98 92 L134 86" stroke="#166534" stroke-width="4" stroke-linecap="round"/>
      <polygon points="108,90 112,98 116,89" fill="#fff"/>
      <polygon points="122,88 126,95 130,86" fill="#fff"/>
      <circle cx="128" cy="77" r="3" fill="#166534"/>
      <ellipse cx="64" cy="112" rx="12" ry="8" fill="#1d9a66"/>
      <ellipse cx="104" cy="112" rx="12" ry="8" fill="#1d9a66"/>
    </svg>`,

    kiwi: `<svg viewBox="0 0 160 160" class="illus-svg">
      <circle cx="80" cy="82" r="56" fill="#8b5e34"/>
      <circle cx="80" cy="82" r="47" fill="#76cc3f"/>
      <ellipse cx="80" cy="82" rx="22" ry="18" fill="#e9fccd"/>
      <g fill="#2b2b2b">
        <circle cx="80" cy="54" r="3.5"/><circle cx="100" cy="60" r="3.5"/><circle cx="110" cy="82" r="3.5"/>
        <circle cx="100" cy="104" r="3.5"/><circle cx="80" cy="110" r="3.5"/><circle cx="60" cy="104" r="3.5"/>
        <circle cx="50" cy="82" r="3.5"/><circle cx="60" cy="60" r="3.5"/>
      </g>
      <circle cx="72" cy="79" r="3.5" fill="#1e293b"/>
      <circle cx="88" cy="79" r="3.5" fill="#1e293b"/>
      <path d="M74 88 Q80 94 86 88" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`,

    lua: `<svg viewBox="0 0 160 160" class="illus-svg">
      <circle cx="82" cy="80" r="56" fill="#fff3b0" opacity="0.4"/>
      <path d="M98 28 A52 52 0 1 0 126 112 A42 42 0 1 1 98 28 Z" fill="#ffd43b" stroke="#f0b000" stroke-width="3"/>
      <polygon points="118,40 122,49 132,50 124,56 127,66 118,60 109,66 112,56 104,50 114,49" fill="#ffe066"/>
      <circle cx="68" cy="76" r="4" fill="#8f5d00"/>
      <path d="M62 88 Q70 96 78 88" stroke="#8f5d00" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="104" cy="76" r="5" fill="#fff3bf"/>
    </svg>`,

    sol: `<svg viewBox="0 0 160 160" class="illus-svg">
      <g stroke="#ffb703" stroke-width="10" stroke-linecap="round">
        <line x1="80" y1="16" x2="80" y2="32"/>
        <line x1="80" y1="128" x2="80" y2="144"/>
        <line x1="16" y1="80" x2="32" y2="80"/>
        <line x1="128" y1="80" x2="144" y2="80"/>
        <line x1="35" y1="35" x2="46" y2="46"/>
        <line x1="114" y1="114" x2="125" y2="125"/>
        <line x1="125" y1="35" x2="114" y2="46"/>
        <line x1="46" y1="114" x2="35" y2="125"/>
      </g>
      <circle cx="80" cy="80" r="42" fill="#ffd43b" stroke="#ffb703" stroke-width="4"/>
      <circle cx="65" cy="74" r="5" fill="#7c4d00"/>
      <circle cx="95" cy="74" r="5" fill="#7c4d00"/>
      <circle cx="56" cy="86" r="7" fill="#ff9292" opacity="0.5"/>
      <circle cx="104" cy="86" r="7" fill="#ff9292" opacity="0.5"/>
      <path d="M66 89 Q80 103 94 89" stroke="#7c4d00" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    </svg>`,

    sapo: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="80" cy="128" rx="60" ry="18" fill="#52b788"/>
      <path d="M80 128 L128 118" stroke="#2d6a4f" stroke-width="4"/>
      <ellipse cx="80" cy="94" rx="44" ry="34" fill="#40c057"/>
      <ellipse cx="80" cy="102" rx="28" ry="20" fill="#c3fae8"/>
      <circle cx="56" cy="58" r="18" fill="#40c057"/>
      <circle cx="104" cy="58" r="18" fill="#40c057"/>
      <circle cx="56" cy="58" r="11" fill="#fff"/>
      <circle cx="104" cy="58" r="11" fill="#fff"/>
      <circle cx="58" cy="58" r="5.5" fill="#1e293b"/>
      <circle cx="106" cy="58" r="5.5" fill="#1e293b"/>
      <circle cx="48" cy="88" r="7" fill="#ff8fa3" opacity="0.6"/>
      <circle cx="112" cy="88" r="7" fill="#ff8fa3" opacity="0.6"/>
      <path d="M60 88 Q80 102 100 88" stroke="#1b4332" stroke-width="4" stroke-linecap="round" fill="none"/>
    </svg>`,

    banana: `<svg viewBox="0 0 160 160" class="illus-svg">
      <path d="M40 118 Q84 128 122 52 Q126 42 114 38 Q104 36 100 46 Q80 96 42 102 Q30 106 40 118 Z" fill="#ffd43b" stroke="#e09f00" stroke-width="4"/>
      <path d="M26 104 Q76 138 118 68 Q122 58 112 54 Q102 52 96 62 Q72 104 34 94 Z" fill="#ffe066" stroke="#e09f00" stroke-width="4"/>
      <rect x="108" y="30" width="12" height="16" rx="4" transform="rotate(20 114 38)" fill="#7c4d00"/>
      <circle cx="72" cy="96" r="4" fill="#7c4d00"/>
      <circle cx="88" cy="89" r="4" fill="#7c4d00"/>
      <path d="M74 104 Q82 110 90 100" stroke="#7c4d00" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </svg>`,

    macaco: `<svg viewBox="0 0 160 160" class="illus-svg">
      <circle cx="34" cy="76" r="20" fill="#a4693a"/>
      <circle cx="34" cy="76" r="12" fill="#f2cfa8"/>
      <circle cx="126" cy="76" r="20" fill="#a4693a"/>
      <circle cx="126" cy="76" r="12" fill="#f2cfa8"/>
      <circle cx="80" cy="82" r="48" fill="#a4693a"/>
      <ellipse cx="64" cy="76" rx="20" ry="22" fill="#f2cfa8"/>
      <ellipse cx="96" cy="76" rx="20" ry="22" fill="#f2cfa8"/>
      <ellipse cx="80" cy="100" rx="32" ry="22" fill="#f2cfa8"/>
      <circle cx="66" cy="76" r="6" fill="#2b1b12"/>
      <circle cx="94" cy="76" r="6" fill="#2b1b12"/>
      <circle cx="68" cy="74" r="2" fill="#fff"/>
      <circle cx="96" cy="74" r="2" fill="#fff"/>
      <path d="M64 102 Q80 116 96 102" stroke="#5c3618" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M74 40 Q82 22 92 38" stroke="#a4693a" stroke-width="7" stroke-linecap="round" fill="none"/>
    </svg>`,

    nuvem: `<svg viewBox="0 0 160 160" class="illus-svg">
      <circle cx="54" cy="88" r="28" fill="#d8f0ff"/>
      <circle cx="84" cy="72" r="34" fill="#eef8ff"/>
      <circle cx="112" cy="90" r="26" fill="#d8f0ff"/>
      <rect x="44" y="88" width="76" height="30" rx="15" fill="#eef8ff"/>
      <circle cx="68" cy="88" r="4.5" fill="#334155"/>
      <circle cx="96" cy="88" r="4.5" fill="#334155"/>
      <circle cx="58" cy="96" r="6" fill="#ff9eb5" opacity="0.55"/>
      <circle cx="106" cy="96" r="6" fill="#ff9eb5" opacity="0.55"/>
      <path d="M74 98 Q82 106 90 98" stroke="#334155" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    </svg>`,

    queijo: `<svg viewBox="0 0 160 160" class="illus-svg">
      <path d="M22 108 L138 108 L138 64 L82 40 L22 72 Z" fill="#ffd43b" stroke="#e09f00" stroke-width="4" stroke-linejoin="round"/>
      <path d="M22 72 L138 64 L138 108 L22 108 Z" fill="#ffdf5e" stroke="#e09f00" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="52" cy="88" r="10" fill="#e6a700"/>
      <circle cx="96" cy="92" r="13" fill="#e6a700"/>
      <circle cx="118" cy="78" r="7" fill="#e6a700"/>
      <circle cx="76" cy="76" r="6" fill="#e6a700"/>
    </svg>`,

    rato: `<svg viewBox="0 0 160 160" class="illus-svg">
      <circle cx="50" cy="54" r="24" fill="#94a3b8"/>
      <circle cx="50" cy="54" r="15" fill="#f9a8d4"/>
      <circle cx="110" cy="54" r="24" fill="#94a3b8"/>
      <circle cx="110" cy="54" r="15" fill="#f9a8d4"/>
      <ellipse cx="80" cy="94" rx="44" ry="36" fill="#94a3b8"/>
      <circle cx="64" cy="88" r="5.5" fill="#1e293b"/>
      <circle cx="96" cy="88" r="5.5" fill="#1e293b"/>
      <circle cx="80" cy="100" r="8" fill="#f472b6"/>
      <path d="M36 98 L62 102 M36 106 L62 106 M124 98 L98 102 M124 106 L98 106" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,

    tomate: `<svg viewBox="0 0 160 160" class="illus-svg">
      <circle cx="80" cy="90" r="48" fill="#ff4d4d" stroke="#d93636" stroke-width="4"/>
      <ellipse cx="62" cy="70" rx="10" ry="16" transform="rotate(28 62 70)" fill="#ff8f8f" opacity="0.55"/>
      <path d="M80 42 L68 24 L80 34 L92 22 L86 40 L108 38 L88 48 L104 60 L82 50 L62 60 L72 48 L52 38 Z" fill="#22c55e"/>
      <circle cx="66" cy="88" r="5" fill="#3b1d1d"/>
      <circle cx="94" cy="88" r="5" fill="#3b1d1d"/>
      <path d="M68 102 Q80 112 92 102" stroke="#3b1d1d" stroke-width="4" stroke-linecap="round" fill="none"/>
    </svg>`,

    vaca: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="32" cy="68" rx="18" ry="10" transform="rotate(-18 32 68)" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
      <ellipse cx="128" cy="68" rx="18" ry="10" transform="rotate(18 128 68)" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
      <path d="M52 44 L44 26 L64 40 Z M108 44 L116 26 L96 40 Z" fill="#f5deb3"/>
      <rect x="42" y="42" width="76" height="82" rx="34" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
      <ellipse cx="60" cy="64" rx="15" ry="12" fill="#334155"/>
      <ellipse cx="102" cy="72" rx="11" ry="14" fill="#334155"/>
      <ellipse cx="80" cy="108" rx="34" ry="22" fill="#ffb3c6"/>
      <circle cx="68" cy="106" r="4.5" fill="#a64d63"/>
      <circle cx="92" cy="106" r="4.5" fill="#a64d63"/>
      <circle cx="62" cy="76" r="5.5" fill="#1e293b"/>
      <circle cx="98" cy="76" r="5.5" fill="#1e293b"/>
    </svg>`,

    waffle: `<svg viewBox="0 0 160 160" class="illus-svg">
      <rect x="28" y="28" width="104" height="104" rx="22" fill="#f4b95c" stroke="#c88628" stroke-width="5"/>
      <g fill="#d99736">
        <rect x="44" y="44" width="18" height="18" rx="5"/><rect x="71" y="44" width="18" height="18" rx="5"/><rect x="98" y="44" width="18" height="18" rx="5"/>
        <rect x="44" y="71" width="18" height="18" rx="5"/><rect x="71" y="71" width="18" height="18" rx="5"/><rect x="98" y="71" width="18" height="18" rx="5"/>
        <rect x="44" y="98" width="18" height="18" rx="5"/><rect x="71" y="98" width="18" height="18" rx="5"/><rect x="98" y="98" width="18" height="18" rx="5"/>
      </g>
      <circle cx="80" cy="60" r="14" fill="#fff3a1" stroke="#f0c808" stroke-width="3"/>
    </svg>`,

    xicara: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="76" cy="128" rx="52" ry="12" fill="#f9a8d4"/>
      <path d="M112 72 Q138 72 138 92 Q138 110 110 108" fill="none" stroke="#ff6fb5" stroke-width="11" stroke-linecap="round"/>
      <path d="M36 62 L116 62 L106 116 Q104 126 76 126 Q48 126 46 116 Z" fill="#ff6fb5" stroke="#d4448b" stroke-width="4"/>
      <ellipse cx="76" cy="62" rx="40" ry="10" fill="#a4693a"/>
      <path d="M62 42 Q56 30 64 20 M80 40 Q74 28 82 18 M96 42 Q90 30 98 20" fill="none" stroke="#cbd5e1" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="64" cy="92" r="4" fill="#fff"/>
      <circle cx="88" cy="92" r="4" fill="#fff"/>
      <path d="M68 102 Q76 109 84 102" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    </svg>`,

    yoga: `<svg viewBox="0 0 160 160" class="illus-svg">
      <circle cx="80" cy="48" r="18" fill="#ffd8b5"/>
      <path d="M46 112 Q80 62 114 112 Q80 128 46 112 Z" fill="#9b6bff"/>
      <path d="M52 108 Q80 128 108 108" stroke="#7444db" stroke-width="12" stroke-linecap="round" fill="none"/>
      <circle cx="74" cy="46" r="2.8" fill="#334155"/>
      <circle cx="86" cy="46" r="2.8" fill="#334155"/>
      <path d="M74 54 Q80 59 86 54" stroke="#334155" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="80" cy="80" r="60" fill="none" stroke="#c4b5fd" stroke-width="4" stroke-dasharray="10 10"/>
    </svg>`,

    zebra: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="44" cy="60" rx="12" ry="18" transform="rotate(-24 44 60)" fill="#f8fafc" stroke="#334155" stroke-width="4"/>
      <ellipse cx="116" cy="60" rx="12" ry="18" transform="rotate(24 116 60)" fill="#f8fafc" stroke="#334155" stroke-width="4"/>
      <rect x="46" y="46" width="68" height="82" rx="32" fill="#ffffff" stroke="#334155" stroke-width="4"/>
      <path d="M52 62 L72 68 M108 62 L88 68 M48 80 L66 84 M112 80 L94 84" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="80" cy="112" rx="28" ry="18" fill="#64748b"/>
      <circle cx="70" cy="110" r="4" fill="#1e293b"/>
      <circle cx="90" cy="110" r="4" fill="#1e293b"/>
      <circle cx="64" cy="84" r="5" fill="#1e293b"/>
      <circle cx="96" cy="84" r="5" fill="#1e293b"/>
    </svg>`,

    bolo: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="80" cy="130" rx="58" ry="13" fill="#e2e8f0"/>
      <rect x="34" y="76" width="92" height="50" rx="16" fill="#ff9eb5" stroke="#e06684" stroke-width="4"/>
      <path d="M34 86 Q48 100 62 86 Q76 100 90 86 Q104 100 126 86 L126 76 Q126 66 80 66 Q34 66 34 76 Z" fill="#fff8e7"/>
      <rect x="74" y="36" width="12" height="32" rx="4" fill="#57bcff"/>
      <path d="M80 18 Q90 30 80 38 Q70 30 80 18 Z" fill="#ffc928"/>
      <circle cx="56" cy="108" r="5" fill="#ffd43b"/>
      <circle cx="80" cy="112" r="5" fill="#4ade80"/>
      <circle cx="104" cy="108" r="5" fill="#57bcff"/>
    </svg>`,

    peixe: `<svg viewBox="0 0 160 160" class="illus-svg">
      <path d="M116 80 L146 52 L146 108 Z" fill="#ff9442"/>
      <ellipse cx="76" cy="80" rx="50" ry="34" fill="#2da8ff"/>
      <path d="M62 50 Q80 30 98 52" fill="#ff9442"/>
      <path d="M62 110 Q80 128 96 108" fill="#ff9442"/>
      <path d="M74 62 Q82 80 74 98 M92 60 Q100 80 92 100" stroke="#9be0ff" stroke-width="5" stroke-linecap="round" fill="none"/>
      <circle cx="48" cy="74" r="9" fill="#fff"/>
      <circle cx="46" cy="74" r="5" fill="#1e293b"/>
      <path d="M32 88 Q42 94 50 86" stroke="#0c4a6e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="20" cy="54" r="6" fill="#bae6fd"/>
      <circle cx="28" cy="36" r="4" fill="#bae6fd"/>
    </svg>`,

    leite: `<svg viewBox="0 0 160 160" class="illus-svg">
      <rect x="44" y="42" width="72" height="90" rx="14" fill="#ffffff" stroke="#93c5fd" stroke-width="5"/>
      <path d="M44 42 L60 22 L100 22 L116 42 Z" fill="#bfdbfe" stroke="#93c5fd" stroke-width="4" stroke-linejoin="round"/>
      <rect x="52" y="72" width="56" height="36" rx="10" fill="#dbeafe"/>
      <circle cx="68" cy="88" r="4.5" fill="#1e3a8a"/>
      <circle cx="92" cy="88" r="4.5" fill="#1e3a8a"/>
      <path d="M72 97 Q80 103 88 97" stroke="#1e3a8a" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`,

    lago: `<svg viewBox="0 0 160 160" class="illus-svg">
      <ellipse cx="80" cy="96" rx="66" ry="38" fill="#38bdf8"/>
      <ellipse cx="80" cy="96" rx="50" ry="25" fill="#7dd3fc"/>
      <path d="M48 92 Q62 84 76 92 M88 104 Q102 96 116 104" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <ellipse cx="52" cy="108" rx="16" ry="8" fill="#4ade80"/>
      <circle cx="54" cy="104" r="5" fill="#ff6fb5"/>
    </svg>`,

    mala: `<svg viewBox="0 0 160 160" class="illus-svg">
      <path d="M58 50 L58 34 Q58 26 68 26 L92 26 Q102 26 102 34 L102 50" fill="none" stroke="#9b6bff" stroke-width="9" stroke-linecap="round"/>
      <rect x="24" y="48" width="112" height="80" rx="18" fill="#ff6b6b" stroke="#d94646" stroke-width="4"/>
      <rect x="44" y="48" width="14" height="80" fill="#ffd43b"/>
      <rect x="102" y="48" width="14" height="80" fill="#ffd43b"/>
      <circle cx="80" cy="88" r="10" fill="#fff"/>
    </svg>`,

    faca: `<svg viewBox="0 0 160 160" class="illus-svg">
      <g transform="rotate(-35 80 80)">
        <rect x="18" y="66" width="52" height="26" rx="10" fill="#ff9442" stroke="#c9681d" stroke-width="4"/>
        <path d="M68 64 L144 64 Q142 94 68 92 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/>
      </g>
    </svg>`,

    fogo: `<svg viewBox="0 0 160 160" class="illus-svg">
      <path d="M80 18 Q128 60 124 98 A44 44 0 1 1 36 98 Q32 62 62 42 Q58 64 74 66 Q66 36 80 18 Z" fill="#ff6b35"/>
      <path d="M80 56 Q106 82 104 106 A24 24 0 1 1 56 106 Q54 84 80 56 Z" fill="#ffd43b"/>
      <circle cx="72" cy="108" r="4" fill="#7c2d12"/>
      <circle cx="88" cy="108" r="4" fill="#7c2d12"/>
    </svg>`,

    pipoca: `<svg viewBox="0 0 160 160" class="illus-svg">
      <g fill="#fff8dc" stroke="#f0d37d" stroke-width="3">
        <circle cx="52" cy="52" r="16"/><circle cx="78" cy="40" r="18"/><circle cx="106" cy="52" r="16"/>
        <circle cx="64" cy="64" r="15"/><circle cx="94" cy="64" r="15"/>
      </g>
      <polygon points="36,68 124,68 110,136 50,136" fill="#ff5d5d" stroke="#d93838" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="56,68 72,68 68,136 58,136" fill="#ffffff"/>
      <polygon points="88,68 104,68 100,136 90,136" fill="#ffffff"/>
    </svg>`,

    cavalo: `<svg viewBox="0 0 160 160" class="illus-svg">
      <path d="M52 38 L44 18 L66 34 Z M104 38 L112 18 L92 34 Z" fill="#b47441"/>
      <path d="M72 30 Q84 18 96 34 L106 58 L70 50 Z" fill="#5c3618"/>
      <rect x="48" y="38" width="64" height="86" rx="30" fill="#c48342"/>
      <ellipse cx="80" cy="104" rx="28" ry="22" fill="#e9c49e"/>
      <circle cx="66" cy="74" r="5.5" fill="#2b1b12"/>
      <circle cx="94" cy="74" r="5.5" fill="#2b1b12"/>
      <circle cx="70" cy="102" r="4" fill="#5c3618"/>
      <circle cx="90" cy="102" r="4" fill="#5c3618"/>
    </svg>`,

    livro: `<svg viewBox="0 0 160 160" class="illus-svg">
      <path d="M24 40 Q52 30 80 44 Q108 30 136 40 L136 122 Q108 112 80 126 Q52 112 24 122 Z" fill="#2da8ff" stroke="#167ecc" stroke-width="4"/>
      <path d="M32 46 Q56 38 78 50 L78 116 Q56 106 32 114 Z" fill="#fffdf7"/>
      <path d="M128 46 Q104 38 82 50 L82 116 Q104 106 128 114 Z" fill="#fffdf7"/>
      <line x1="42" y1="68" x2="68" y2="68" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
      <line x1="42" y1="84" x2="68" y2="84" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
      <line x1="92" y1="68" x2="118" y2="68" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
      <line x1="92" y1="84" x2="118" y2="84" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
    </svg>`,

    coracao: `<svg viewBox="0 0 160 160" class="illus-svg">
      <path d="M80 134 C26 98 20 56 44 38 C60 26 74 36 80 48 C86 36 100 26 116 38 C140 56 134 98 80 134 Z" fill="#ff5c8a" stroke="#d9386a" stroke-width="4"/>
      <ellipse cx="56" cy="56" rx="9" ry="14" transform="rotate(32 56 56)" fill="#ffb3c6" opacity="0.65"/>
    </svg>`,

    bebe: `<svg viewBox="0 0 160 160" class="illus-svg">
      <circle cx="80" cy="82" r="46" fill="#ffd8b5" stroke="#eab992" stroke-width="4"/>
      <path d="M74 36 Q84 22 92 38" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round" fill="none"/>
      <circle cx="64" cy="78" r="5" fill="#1e293b"/>
      <circle cx="96" cy="78" r="5" fill="#1e293b"/>
      <circle cx="52" cy="92" r="7" fill="#ff9eb5" opacity="0.6"/>
      <circle cx="108" cy="92" r="7" fill="#ff9eb5" opacity="0.6"/>
      <circle cx="80" cy="100" r="10" fill="#57bcff"/>
    </svg>`,

    musica: `<svg viewBox="0 0 160 160" class="illus-svg">
      <path d="M58 116V40l70-16v78" fill="none" stroke="#7444db" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M58 58l70-16" stroke="#9b6bff" stroke-width="14"/>
      <ellipse cx="42" cy="118" rx="24" ry="19" fill="#9b6bff" stroke="#7444db" stroke-width="5"/>
      <ellipse cx="112" cy="104" rx="24" ry="19" fill="#ff8fc4" stroke="#d4448b" stroke-width="5"/>
      <circle cx="35" cy="114" r="3.5" fill="#25344f"/><circle cx="49" cy="114" r="3.5" fill="#25344f"/>
      <path d="M36 123q6 6 12 0" stroke="#25344f" stroke-width="3" stroke-linecap="round" fill="none"/>
      <circle cx="105" cy="100" r="3.5" fill="#25344f"/><circle cx="119" cy="100" r="3.5" fill="#25344f"/>
      <path d="M106 109q6 6 12 0" stroke="#25344f" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M22 44l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#ffd43b"/>
    </svg>`,

    estrela: `<svg viewBox="0 0 160 160" class="illus-svg">
      <polygon points="80,16 99,58 144,62 110,92 120,138 80,114 40,138 50,92 16,62 61,58" fill="#ffd43b" stroke="#f0a800" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="66" cy="76" r="5" fill="#7c4d00"/>
      <circle cx="94" cy="76" r="5" fill="#7c4d00"/>
      <path d="M68 88 Q80 97 92 88" stroke="#7c4d00" stroke-width="4" stroke-linecap="round" fill="none"/>
    </svg>`
  };

  function renderArt(key, altText = '', extraClass = '') {
    const k = String(key || 'estrela').toLowerCase();
    const imgSrc = IMAGE_MAP[k];
    if (imgSrc) {
      return `<div class="illus-box ${extraClass}"><img src="${imgSrc}" alt="${altText}" class="illus-img" loading="eager" onerror="this.hidden=true; this.nextElementSibling.hidden=false;" /><span class="illus-emoji" aria-hidden="true" hidden>${EMOJI_FALLBACK[k]}</span></div>`;
    }
    return `<div class="illus-box ${extraClass}">${SVG_MAP[k] || SVG_MAP.estrela}</div>`;
  }

  window.IlhaArt = {
    IMAGE_MAP,
    SVG_MAP,
    renderArt,
    registerImage(key, path) {
      IMAGE_MAP[key] = path;
    }
  };
})();
