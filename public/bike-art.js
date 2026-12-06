(function () {
  function renderBikeSvg(bike, primaryHex, size = 'card') {
    const color = primaryHex || bike.colorOptions?.[0]?.hex || '#ef4444';
    const isHypersport = bike.silhouette === 'hypersport';
    const isSupersport = bike.silhouette === 'supersport';
    const uid = `${bike.id}-${size}`.replace(/[^a-zA-Z0-9_-]/g, '');
    const maxWidth = size === 'hero' ? '100%' : size === 'detail' ? '100%' : '290px';

    const tailSlope = isHypersport ? 'M122 104 L182 88 L208 92 L180 112 Z' : 'M126 104 L176 74 L212 72 L182 108 Z';
    const nosePath = isHypersport
      ? 'M222 110 C252 92 315 86 364 114 C350 132 325 142 292 142 L226 142 Z'
      : isSupersport
      ? 'M224 110 C252 90 302 88 346 112 C336 130 315 140 286 140 L226 140 Z'
      : 'M222 110 C250 86 306 84 354 110 C342 132 318 144 288 144 L224 144 Z';

    const winglet = isSupersport
      ? ''
      : `<path d="M294 112 L322 107 L315 117 L292 119 Z" fill="#18181b" stroke="${color}" stroke-width="1.2"/>`;

    return `
      <svg viewBox="0 0 440 220" style="width:${maxWidth};height:auto;display:block;" role="img" aria-label="${bike.brand} ${bike.model} illustration">
        <defs>
          <radialGradient id="floor-${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.32" />
            <stop offset="65%" stop-color="#000000" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#000000" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="body-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${color}" />
            <stop offset="70%" stop-color="${color}" stop-opacity="0.82" />
            <stop offset="100%" stop-color="#111827" />
          </linearGradient>
          <linearGradient id="fork-${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#f59e0b" />
            <stop offset="100%" stop-color="#b45309" />
          </linearGradient>
          <linearGradient id="screen-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#93c5fd" stop-opacity="0.7" />
            <stop offset="100%" stop-color="#1e293b" stop-opacity="0.85" />
          </linearGradient>
        </defs>

        <!-- Studio Shadow -->
        <ellipse cx="222" cy="190" rx="165" ry="16" fill="url(#floor-${uid})" />

        <!-- Rear Wheel -->
        <g>
          <circle cx="114" cy="148" r="42" fill="#111318" stroke="#27272a" stroke-width="6" />
          <circle cx="114" cy="148" r="28" fill="none" stroke="#52525b" stroke-width="2" />
          <circle cx="114" cy="148" r="24" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="14 8" />
          <path d="M114 122 L114 174 M88 148 L140 148 M96 130 L132 166 M132 130 L96 166" stroke="#3f3f46" stroke-width="2.5" />
          <circle cx="114" cy="148" r="7" fill="#d4d4d8" />
        </g>

        <!-- Front Wheel -->
        <g>
          <circle cx="332" cy="148" r="41" fill="#111318" stroke="#27272a" stroke-width="6" />
          <circle cx="332" cy="148" r="27" fill="none" stroke="#52525b" stroke-width="2" />
          <circle cx="332" cy="148" r="23" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="14 8" />
          <circle cx="332" cy="148" r="17" fill="none" stroke="#a1a1aa" stroke-width="2.5" stroke-dasharray="4 3" />
          <path d="M332 123 L332 173 M307 148 L357 148 M314 130 L350 166 M350 130 L314 166" stroke="#3f3f46" stroke-width="2.3" />
          <!-- Brembo Caliper -->
          <path d="M312 136 L320 131 L323 142 L314 146 Z" fill="#ef4444" />
          <circle cx="332" cy="148" r="7" fill="#d4d4d8" />
        </g>

        <!-- Swingarm & Exhaust -->
        <path d="M114 148 L194 134 L198 144 L120 154 Z" fill="#3f3f46" stroke="#52525b" stroke-width="1" />
        <path d="M196 152 L145 158 L138 148 L198 144 Z" fill="#71717a" />
        <path d="M135 147 L116 141 L120 136 L142 143 Z" fill="#a1a1aa" />

        <!-- Engine Block & Belly Pan -->
        <path d="M192 118 L272 118 L286 154 L208 158 L190 140 Z" fill="#18181b" stroke="#27272a" stroke-width="1.5" />
        <path d="M206 142 L288 140 L278 158 L210 159 Z" fill="#09090b" stroke="${color}" stroke-width="1" />

        <!-- Frame & USD Gold Front Fork -->
        <path d="M188 106 L278 96 L284 106 L194 118 Z" fill="#52525b" />
        <line x1="274" y1="84" x2="332" y2="148" stroke="url(#fork-${uid})" stroke-width="7" stroke-linecap="round" />
        <line x1="281" y1="92" x2="332" y2="148" stroke="#d4d4d8" stroke-width="3.2" stroke-linecap="round" />

        <!-- Fuel Tank & Tail Section -->
        <path d="${tailSlope}" fill="url(#body-${uid})" stroke="#27272a" stroke-width="1.2" />
        <path d="M174 104 C190 88 228 82 260 94 L256 114 L188 114 Z" fill="url(#body-${uid})" />
        <!-- Rider Seat -->
        <path d="M162 103 C176 105 190 104 202 100 L196 110 L166 110 Z" fill="#09090b" />

        <!-- Front Fairing & Windscreen -->
        <path d="${nosePath}" fill="url(#body-${uid})" stroke="#27272a" stroke-width="1.2" />
        <path d="M276 92 C292 78 314 78 330 92 L308 98 Z" fill="url(#screen-${uid})" />
        ${winglet}

        <!-- LED DRL Headlight -->
        <path d="M336 108 L353 113 L342 118 Z" fill="#fef08a" />

        <!-- Livery Accent Stripe -->
        <path d="M232 124 L298 114 L290 124 L228 134 Z" fill="#f4f4f5" fill-opacity="0.88" />

        <!-- Front Fender -->
        <path d="M300 120 C316 106 336 106 350 116 C334 114 318 116 306 125 Z" fill="#18181b" />
      </svg>
    `;
  }

  window.ApexBikeArt = { renderBikeSvg };
})();
