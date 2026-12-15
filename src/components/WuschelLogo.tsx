import React from 'react';

interface WuschelLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'splash';
  className?: string;
}

/**
 * Clean 3D blocky voxel wordmark for SCHOOLCRAFT (gold SCHOOL + emerald CRAFT)
 * without cluttered mini monsters around the letters.
 */
export const WuschelLogo: React.FC<WuschelLogoProps> = ({ size = 'sm', className = '' }) => {
  const heightClass =
    size === 'splash'
      ? 'h-20 sm:h-28 md:h-34'
      : size === 'lg'
        ? 'h-12 sm:h-16 md:h-20'
        : size === 'md'
          ? 'h-9 sm:h-12'
          : 'h-7 sm:h-8 lg:h-9';

  const showSubtitleRibbon = size === 'lg' || size === 'splash';
  const viewBox = showSubtitleRibbon ? '0 0 400 84' : '0 0 400 62';

  return (
    <span className={`inline-flex items-center select-none max-w-full min-w-0 ${className}`}>
      <svg
        viewBox={viewBox}
        className={`${heightClass} w-auto max-w-full shrink min-w-0 overflow-visible`}
        role="img"
        aria-label="SchoolCraft"
        shapeRendering="crispEdges"
      >
        <defs>
          <linearGradient id="sc-gold-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff7ad" />
            <stop offset="32%" stopColor="#ffd24c" />
            <stop offset="72%" stopColor="#e39214" />
            <stop offset="100%" stopColor="#9e5a04" />
          </linearGradient>
          <linearGradient id="sc-emerald-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a8ff85" />
            <stop offset="32%" stopColor="#4ed45d" />
            <stop offset="72%" stopColor="#23993d" />
            <stop offset="100%" stopColor="#146326" />
          </linearGradient>
        </defs>

        {/* Deep 3D Extruded Stone Block Layers */}
        {[8, 6, 4, 2].map((offset) => (
          <text
            key={offset}
            x="6"
            y={42 + offset}
            fontFamily="'Silkscreen', monospace"
            fontWeight="700"
            fontSize="41"
            letterSpacing="-1.5"
            fill={offset >= 6 ? '#0d0a07' : offset >= 4 ? '#1c1712' : '#2e261e'}
            stroke="#0d0a07"
            strokeWidth="7.5"
            strokeLinejoin="miter"
          >
            SCHOOL CRAFT
          </text>
        ))}

        {/* Front Beveled Block Face (SCHOOL in Gold-Block, CRAFT in Emerald-Block) */}
        <text
          x="6"
          y="42"
          fontFamily="'Silkscreen', monospace"
          fontWeight="700"
          fontSize="41"
          letterSpacing="-1.5"
          stroke="#14110d"
          strokeWidth="6"
          paintOrder="stroke fill"
          strokeLinejoin="miter"
        >
          <tspan fill="url(#sc-gold-grad)">SCHOOL</tspan>
          <tspan dx="10" fill="url(#sc-emerald-grad)">
            CRAFT
          </tspan>
        </text>

        {/* Subtle Voxel Highlights & Stone Cracks on Letters */}
        <rect x="14" y="12" width="6" height="3" fill="#ffffff" opacity="0.7" />
        <rect x="81" y="12" width="5" height="3" fill="#ffffff" opacity="0.65" />
        <rect x="150" y="12" width="6" height="3" fill="#ffffff" opacity="0.65" />
        <rect x="242" y="12" width="6" height="3" fill="#e0ffd4" opacity="0.8" />
        <rect x="312" y="12" width="6" height="3" fill="#e0ffd4" opacity="0.8" />
        <path
          d="M54 36 L58 31 L62 32"
          stroke="#613a00"
          strokeWidth="1.8"
          fill="none"
          opacity="0.6"
        />
        <path
          d="M284 35 L288 30 L292 32"
          stroke="#0d4a1b"
          strokeWidth="1.8"
          fill="none"
          opacity="0.65"
        />

        {showSubtitleRibbon && (
          <g transform="translate(6, 58)">
            <rect x="0" y="0" width="282" height="19" fill="#18130f" opacity="0.92" />
            <rect x="0" y="0" width="282" height="3" fill="#5be074" />
            <rect x="0" y="17" width="282" height="2" fill="#0d0a07" />
            <text
              x="12"
              y="13.5"
              fontFamily="'Silkscreen', monospace"
              fontSize="9.5"
              fill="#f5e6c8"
              letterSpacing="1.2"
            >
              KLASSE 1–10 · BLOCK-LERNABENTEUER
            </text>
          </g>
        )}
      </svg>
    </span>
  );
};

export const SchoolCraftLogo = WuschelLogo;
