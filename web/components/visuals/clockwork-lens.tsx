const teeth = Array.from({ length: 42 }, (_, index) => index * (360 / 42));
const smallTeeth = Array.from({ length: 16 }, (_, index) => index * 22.5);
const spokes = Array.from({ length: 8 }, (_, index) => index * 45);
const blades = Array.from({ length: 7 }, (_, index) => index * (360 / 7));

function Gear({ className, radius, toothRadius, teethAngles }: { className: string; radius: number; toothRadius: number; teethAngles: number[] }) {
  return (
    <g className={`clockwork__gear ${className}`}>
      {teethAngles.map((angle) => <rect key={angle} x="391" y={400 - toothRadius} width="18" height="31" rx="3" transform={`rotate(${angle} 400 400)`} />)}
      <circle className="clockwork__gear-face" cx="400" cy="400" r={radius} />
      <circle className="clockwork__gear-cut" cx="400" cy="400" r={radius - 17} />
      {spokes.map((angle) => <path key={angle} className="clockwork__spoke" d={`M 400 ${400 - radius + 24} L 400 ${400 - radius + 62}`} transform={`rotate(${angle} 400 400)`} />)}
      <circle className="clockwork__gear-hub" cx="400" cy="400" r="13" />
      <circle className="clockwork__bolt" cx="400" cy={400 - radius + 10} r="4" />
      <circle className="clockwork__bolt" cx="400" cy={400 + radius - 10} r="4" />
      <circle className="clockwork__bolt" cx={400 - radius + 10} cy="400" r="4" />
      <circle className="clockwork__bolt" cx={400 + radius - 10} cy="400" r="4" />
    </g>
  );
}

export function ClockworkLens({ className = "", preserveAspectRatio = "xMidYMid meet" }: { className?: string; preserveAspectRatio?: string }) {
  return (
    <svg className={`clockwork ${className}`} viewBox="0 0 800 800" preserveAspectRatio={preserveAspectRatio} role="img" aria-label="Mécanisme de précision et diaphragme optique en mouvement">
      <defs>
        <radialGradient id="clockwork-metal" cx="34%" cy="24%">
          <stop offset="0" stopColor="#f2dfa9" />
          <stop offset=".26" stopColor="#b38b4e" />
          <stop offset=".57" stopColor="#5a4729" />
          <stop offset=".82" stopColor="#211d16" />
          <stop offset="1" stopColor="#080909" />
        </radialGradient>
        <radialGradient id="clockwork-glass" cx="35%" cy="28%">
          <stop offset="0" stopColor="#d7bb7f" stopOpacity=".9" />
          <stop offset=".3" stopColor="#655333" stopOpacity=".8" />
          <stop offset=".72" stopColor="#131515" />
          <stop offset="1" stopColor="#050606" />
        </radialGradient>
        <linearGradient id="clockwork-highlight" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#f4e3b2" stopOpacity=".8" />
          <stop offset=".45" stopColor="#bb9559" stopOpacity=".24" />
          <stop offset="1" stopColor="#211a10" stopOpacity=".8" />
        </linearGradient>
        <filter id="clockwork-shadow" x="-.3" y="-.3" width="1.6" height="1.6">
          <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="blur" />
          <feOffset dy="7" result="offset" />
          <feComponentTransfer><feFuncA type="linear" slope=".55" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <circle className="clockwork__halo" cx="400" cy="400" r="356" />
      <circle className="clockwork__track" cx="400" cy="400" r="332" />
      <circle className="clockwork__rim-shadow" cx="400" cy="400" r="315" />
      <circle className="clockwork__rim-light" cx="400" cy="400" r="306" />
      <Gear className="clockwork__gear--outer" radius={294} toothRadius={310} teethAngles={teeth} />
      <g className="clockwork__satellite clockwork__satellite--one" transform="translate(-148 -132)">
        <Gear className="clockwork__gear--small" radius={82} toothRadius={91} teethAngles={smallTeeth} />
      </g>
      <g className="clockwork__satellite clockwork__satellite--two" transform="translate(145 -128)">
        <Gear className="clockwork__gear--small" radius={82} toothRadius={91} teethAngles={smallTeeth} />
      </g>
      <g className="clockwork__satellite clockwork__satellite--three" transform="translate(0 177)">
        <Gear className="clockwork__gear--small" radius={82} toothRadius={91} teethAngles={smallTeeth} />
      </g>
      <g className="clockwork__aperture" filter="url(#clockwork-shadow)">
        <circle cx="400" cy="400" r="156" fill="url(#clockwork-metal)" stroke="#d1af70" strokeWidth="2" />
        <circle cx="400" cy="400" r="137" fill="#111313" stroke="#4d402b" strokeWidth="4" />
        <circle cx="400" cy="400" r="118" fill="url(#clockwork-glass)" stroke="url(#clockwork-highlight)" strokeWidth="5" />
        {blades.map((angle) => <path key={angle} className="clockwork__blade" d="M 400 400 L 400 290 Q 445 297 469 333 Z" transform={`rotate(${angle} 400 400)`} />)}
        <circle className="clockwork__iris" cx="400" cy="400" r="50" />
        <circle cx="400" cy="400" r="19" fill="url(#clockwork-metal)" stroke="#e1c789" strokeWidth="2" />
        <path className="clockwork__glint" d="M 370 347 Q 395 326 427 338" />
      </g>
      <g className="clockwork__engraving">
        <path d="M400 28v22M400 750v22M28 400h22M750 400h22M137 137l16 16M647 647l16 16M663 137l-16 16M153 647l-16 16" />
        <circle cx="400" cy="400" r="377" />
      </g>
    </svg>
  );
}
