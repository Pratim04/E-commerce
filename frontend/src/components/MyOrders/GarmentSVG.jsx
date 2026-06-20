import React from 'react';

const ACCENT_MAP = {
  kurta:  '#C0202A',
  shirt:  '#C9A84C',
  jacket: '#5B8C5A',
  set:    '#C0202A',
};

const GarmentSVG = ({ type = 'kurta', size = 80 }) => {
  const accent = ACCENT_MAP[type] || '#C0202A';

  const paths = {
    kurta: (
      <>
        <path
          d="M38 16 Q30 12 22 20 L14 44 Q24 48 30 43 L30 88 Q30 94 50 94 Q70 94 70 88 L70 43 Q76 48 86 44 L78 20 Q70 12 62 16 L56 21 Q53 10 50 8 Q47 10 44 21 Z"
          fill="#252018" stroke={accent} strokeWidth="1.2" strokeOpacity="0.7"
        />
        <path d="M44 21 Q50 14 56 21" fill="none" stroke={accent} strokeWidth="1" strokeOpacity="0.6" />
        {[0,1,2].map(i => (
          <path key={i} d={`M${42+i*2} 24 Q50 ${28+i*2} ${58-i*2} 24`}
            fill="none" stroke={accent} strokeWidth="0.7" strokeOpacity="0.4" />
        ))}
        <circle cx="50" cy="55" r="7" fill="none" stroke={accent} strokeWidth="0.8" strokeOpacity="0.5" />
        <rect x="37" y="76" width="26" height="10" rx="1.5" fill={accent} opacity="0.85" />
        <text x="50" y="84" textAnchor="middle" fontSize="4" fill="white" fontFamily="monospace" letterSpacing="1">RR</text>
      </>
    ),
    shirt: (
      <>
        <path
          d="M38 14 Q30 10 22 18 L14 42 Q24 46 30 41 L30 86 Q30 92 50 92 Q70 92 70 86 L70 41 Q76 46 86 42 L78 18 Q70 10 62 14 L56 19 Q53 8 50 6 Q47 8 44 19 Z"
          fill="#252018" stroke={accent} strokeWidth="1.2" strokeOpacity="0.7"
        />
        {[40,50,60,70,80].map((y, i) => (
          <circle key={i} cx="50" cy={y} r="1.8" fill="none" stroke={accent} strokeWidth="0.8" strokeOpacity="0.5" />
        ))}
        <rect x="30" y="42" width="12" height="10" rx="1" fill="none" stroke={accent} strokeWidth="0.7" strokeOpacity="0.4" />
        <rect x="37" y="74" width="26" height="10" rx="1.5" fill={accent} opacity="0.85" />
        <text x="50" y="82" textAnchor="middle" fontSize="4" fill="white" fontFamily="monospace" letterSpacing="1">RR</text>
      </>
    ),
    jacket: (
      <>
        <path
          d="M35 12 Q24 8 16 18 L8 46 Q22 50 30 44 L30 90 Q30 96 50 96 Q70 96 70 90 L70 44 Q78 50 92 46 L84 18 Q76 8 65 12 L56 20 L50 30 L44 20 Z"
          fill="#252018" stroke={accent} strokeWidth="1.2" strokeOpacity="0.7"
        />
        <path d="M44 20 L50 30 L56 20" fill="none" stroke={accent} strokeWidth="1" strokeOpacity="0.6" />
        <rect x="22" y="60" width="16" height="12" rx="1" fill="none" stroke={accent} strokeWidth="0.7" strokeOpacity="0.4" />
        <rect x="62" y="60" width="16" height="12" rx="1" fill="none" stroke={accent} strokeWidth="0.7" strokeOpacity="0.4" />
        {[38,50,62].map((y, i) => (
          <circle key={i} cx="50" cy={y} r="2" fill="none" stroke={accent} strokeWidth="0.8" strokeOpacity="0.5" />
        ))}
        <rect x="37" y="78" width="26" height="10" rx="1.5" fill={accent} opacity="0.85" />
        <text x="50" y="86" textAnchor="middle" fontSize="4" fill="white" fontFamily="monospace" letterSpacing="1">RR</text>
      </>
    ),
    set: (
      <>
        <path
          d="M38 10 Q30 6 22 14 L14 38 Q24 42 30 37 L30 54 Q30 58 50 58 Q70 58 70 54 L70 37 Q76 42 86 38 L78 14 Q70 6 62 10 L56 16 Q53 5 50 3 Q47 5 44 16 Z"
          fill="#252018" stroke={accent} strokeWidth="1.1" strokeOpacity="0.7"
        />
        <path
          d="M32 57 Q32 62 28 94 Q34 97 50 97 Q66 97 72 94 Q68 62 68 57 Z"
          fill="#1E1C18" stroke={accent} strokeWidth="1" strokeOpacity="0.5"
        />
        <rect x="30" y="54" width="40" height="6" rx="1" fill={accent} opacity="0.25" />
        {[0,1,2].map(i => (
          <path key={i} d={`M${40+i*2} 18 Q50 ${22+i*2} ${60-i*2} 18`}
            fill="none" stroke={accent} strokeWidth="0.7" strokeOpacity="0.4" />
        ))}
        <rect x="37" y="80" width="26" height="10" rx="1.5" fill={accent} opacity="0.85" />
        <text x="50" y="88" textAnchor="middle" fontSize="4" fill="white" fontFamily="monospace" letterSpacing="1">RR</text>
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0 }}
    >
      <defs>
        <radialGradient id={`glow-${type}`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.15" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="50" rx="44" ry="44" fill={`url(#glow-${type})`} />
      {paths[type]}
    </svg>
  );
};

export default GarmentSVG;
