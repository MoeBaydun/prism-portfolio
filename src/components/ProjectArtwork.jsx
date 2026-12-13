/**
 * Generative high-resolution SVG/CSS artwork plates for portfolio cards
 * and floating hover previews — zero external image dependencies.
 */
export default function ProjectArtwork({ palette = ['#0a1410', '#c8ff3e', '#00e5ff'], variant = 'orb' }) {
  const [bg, c1, c2] = palette;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: `radial-gradient(circle at 28% 22%, ${c1}33 0%, transparent 52%), radial-gradient(circle at 78% 82%, ${c2}38 0%, transparent 55%), ${bg}`,
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural grid */}
      <svg
        viewBox="0 0 800 550"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
      >
        <defs>
          <radialGradient id={`g-${variant}-${c1.replace('#', '')}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={c1} stopOpacity="0.92" />
            <stop offset="55%" stopColor={c2} stopOpacity="0.35" />
            <stop offset="100%" stopColor={bg} stopOpacity="0" />
          </radialGradient>
          <pattern
            id={`grid-${variant}`}
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(244,242,236,0.06)"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="800" height="550" fill={`url(#grid-${variant})`} />

        {variant === 'orb' && (
          <>
            <circle cx="400" cy="275" r="190" fill={`url(#g-${variant}-${c1.replace('#', '')})`} />
            <circle cx="400" cy="275" r="130" fill="none" stroke={c1} strokeWidth="1.5" strokeOpacity="0.65" />
            <circle cx="400" cy="275" r="175" fill="none" stroke={c2} strokeWidth="1" strokeDasharray="6 8" strokeOpacity="0.55" />
            <ellipse cx="400" cy="275" rx="220" ry="70" fill="none" stroke="rgba(244,242,236,0.35)" strokeWidth="1" transform="rotate(-18 400 275)" />
            <ellipse cx="400" cy="275" rx="220" ry="70" fill="none" stroke={c1} strokeWidth="1.2" strokeOpacity="0.45" transform="rotate(24 400 275)" />
          </>
        )}

        {variant === 'grid' && (
          <>
            <circle cx="420" cy="260" r="220" fill={`url(#g-${variant}-${c1.replace('#', '')})`} opacity="0.5" />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x={140 + i * 52}
                y={105 + i * 24}
                width={320 - i * 24}
                height={240 - i * 18}
                rx="18"
                fill="none"
                stroke={i % 2 === 0 ? c1 : c2}
                strokeOpacity={0.35 + i * 0.12}
                strokeWidth="1.5"
                transform={`rotate(${-6 + i * 3} 400 275)`}
              />
            ))}
          </>
        )}

        {variant === 'rings' && (
          <>
            <circle cx="400" cy="275" r="240" fill={`url(#g-${variant}-${c1.replace('#', '')})`} opacity="0.55" />
            {[60, 105, 150, 195, 240].map((r, i) => (
              <circle
                key={r}
                cx={400 + (i - 2) * 14}
                cy="275"
                r={r}
                fill="none"
                stroke={i % 2 === 0 ? c1 : c2}
                strokeWidth={i === 2 ? 2.5 : 1.2}
                strokeOpacity={0.32 + (i % 3) * 0.22}
              />
            ))}
            <line x1="80" y1="275" x2="720" y2="275" stroke="rgba(244,242,236,0.22)" strokeWidth="1" />
          </>
        )}

        {variant === 'waves' && (
          <>
            <circle cx="400" cy="275" r="210" fill={`url(#g-${variant}-${c1.replace('#', '')})`} opacity="0.45" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const y = 120 + i * 52;
              return (
                <path
                  key={i}
                  d={`M 0 ${y} Q 200 ${y - 68 + i * 8} 400 ${y} T 800 ${y}`}
                  fill="none"
                  stroke={i % 2 === 0 ? c1 : c2}
                  strokeWidth={i === 3 ? 2.6 : 1.3}
                  strokeOpacity={0.32 + i * 0.08}
                />
              );
            })}
          </>
        )}
      </svg>
    </div>
  );
}
