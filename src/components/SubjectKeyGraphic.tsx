import React, { useId } from 'react';
import { SubjectId } from '../types';

export interface KeyPieceState {
  id: string;
  label: string;
  unlocked: boolean;
}

interface SubjectKeyGraphicProps {
  subjectId: SubjectId;
  accentHex: string;
  lightHex: string;
  pieces: KeyPieceState[];
  assembled: boolean;
  /** Optional index of a freshly unlocked piece for celebration glow */
  highlightIndex?: number;
  size?: 'compact' | 'header' | 'modal';
}

/**
 * Renders a crisp, ancient geometric hieroglyph carved onto a key puzzle piece.
 * Each subject has its own family of glyphs, cycling cleanly for any number of difficulty tiers (N >= 2).
 */
function renderSubjectHieroglyph(
  subjectId: SubjectId,
  pieceIndex: number,
  cx: number,
  cy: number,
  scale: number,
  color: string
) {
  const family = (() => {
    switch (subjectId) {
      case 'mathe':
        return ['pyramid', 'compass_grid', 'diamond_pi', 'tri_star'];
      case 'deutsch':
        return ['quill', 'scroll_eye', 'rune_crown', 'book_sigil'];
      case 'englisch':
        return ['compass_rose', 'wave_crest', 'lighthouse', 'anchor_rune'];
      case 'sachunterricht':
        return ['leaf_rune', 'sun_eye', 'mountain_wave', 'seed_star'];
      case 'biologie':
        return ['helix', 'leaf_rune', 'cell_ring', 'seed_star'];
      case 'physik':
        return ['bolt', 'prism', 'orbit', 'compass_grid'];
      case 'chemie':
        return ['flask', 'hex_rune', 'flame_glyph', 'diamond_pi'];
      case 'geschichte':
        return ['ankh', 'pyramid', 'hourglass', 'rune_crown'];
      case 'geografie':
        return ['globe_rune', 'mountain_wave', 'compass_rose', 'wave_crest'];
      case 'politik':
        return ['scales', 'pillars', 'rune_crown', 'sun_eye'];
      case 'informatik':
        return ['circuit', 'hex_rune', 'diamond_pi', 'bolt'];
      case 'religion':
        return ['lantern', 'sun_eye', 'tri_star', 'ankh'];
      default:
        return ['quill', 'sun_eye', 'rune_crown', 'tri_star'];
    }
  })();

  const glyph = family[pieceIndex % family.length];
  const sw = 2.4;

  return (
    <g
      transform={`translate(${cx}, ${cy}) scale(${scale})`}
      fill="none"
      stroke={color}
      strokeWidth={sw}
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      {glyph === 'pyramid' && (
        <>
          <polygon points="0,-10 10,8 -10,8" />
          <line x1="-5" y1="2" x2="5" y2="2" />
          <circle cx="0" cy="-3" r="1.6" fill={color} stroke="none" />
        </>
      )}
      {glyph === 'compass_grid' && (
        <>
          <rect x="-8" y="-8" width="16" height="16" />
          <line x1="0" y1="-10" x2="0" y2="10" />
          <line x1="-10" y1="0" x2="10" y2="0" />
          <rect x="-2.5" y="-2.5" width="5" height="5" fill={color} stroke="none" />
        </>
      )}
      {glyph === 'diamond_pi' && (
        <>
          <polygon points="0,-10 10,0 0,10 -10,0" />
          <line x1="-4" y1="-3" x2="4" y2="-3" />
          <line x1="-2.2" y1="-3" x2="-2.2" y2="4" />
          <line x1="2.2" y1="-3" x2="2.2" y2="4" />
        </>
      )}
      {glyph === 'tri_star' && (
        <>
          <polygon points="0,-10 9,7 -9,7" />
          <polygon points="0,10 9,-7 -9,-7" />
        </>
      )}
      {glyph === 'quill' && (
        <>
          <path d="M-8,9 L7,-9" />
          <path d="M7,-9 C9,-3 5,3 -2,5 L-5,2 C-3,-4 2,-8 7,-9 Z" />
          <line x1="-9" y1="9" x2="2" y2="9" />
        </>
      )}
      {glyph === 'scroll_eye' && (
        <>
          <path d="M-10,0 Q0,-9 10,0 Q0,9 -10,0 Z" />
          <circle cx="0" cy="0" r="3.2" fill={color} stroke="none" />
          <line x1="-8" y1="7" x2="8" y2="7" />
        </>
      )}
      {glyph === 'rune_crown' && (
        <>
          <polyline points="-9,6 -9,-4 -4,1 0,-8 4,1 9,-4 9,6 -9,6" />
          <line x1="-7" y1="9" x2="7" y2="9" />
        </>
      )}
      {glyph === 'book_sigil' && (
        <>
          <path d="M-9,-7 L-1,-5 L-1,8 L-9,6 Z" />
          <path d="M9,-7 L1,-5 L1,8 L9,6 Z" />
        </>
      )}
      {glyph === 'compass_rose' && (
        <>
          <polygon points="0,-10 3,-3 10,0 3,3 0,10 -3,3 -10,0 -3,-3" />
          <circle cx="0" cy="0" r="2" fill={color} stroke="none" />
        </>
      )}
      {glyph === 'wave_crest' && (
        <>
          <path d="M-10,-4 Q-5,-10 0,-4 T10,-4" />
          <path d="M-10,2 Q-5,-4 0,2 T10,2" />
          <path d="M-8,8 L8,8" />
        </>
      )}
      {glyph === 'lighthouse' && (
        <>
          <polygon points="-5,9 -3,-6 3,-6 5,9" />
          <line x1="-7" y1="-9" x2="7" y2="-9" />
          <line x1="-9" y1="-5" x2="-5" y2="-5" />
          <line x1="5" y1="-5" x2="9" y2="-5" />
        </>
      )}
      {glyph === 'anchor_rune' && (
        <>
          <circle cx="0" cy="-7" r="2.5" />
          <line x1="0" y1="-4" x2="0" y2="8" />
          <line x1="-6" y1="-1" x2="6" y2="-1" />
          <path d="M-8,4 Q0,11 8,4" />
        </>
      )}
      {glyph === 'leaf_rune' && (
        <>
          <path d="M-8,8 C-8,-4 0,-9 9,-9 C9,0 4,8 -8,8 Z" />
          <line x1="-8" y1="8" x2="5" y2="-5" />
        </>
      )}
      {glyph === 'sun_eye' && (
        <>
          <circle cx="0" cy="0" r="4.5" />
          <line x1="0" y1="-10" x2="0" y2="-7" />
          <line x1="0" y1="7" x2="0" y2="10" />
          <line x1="-10" y1="0" x2="-7" y2="0" />
          <line x1="7" y1="0" x2="10" y2="0" />
          <line x1="-7" y1="-7" x2="-5" y2="-5" />
          <line x1="5" y1="5" x2="7" y2="7" />
          <line x1="7" y1="-7" x2="5" y2="-5" />
          <line x1="-5" y1="5" x2="-7" y2="7" />
        </>
      )}
      {glyph === 'mountain_wave' && (
        <>
          <polyline points="-10,6 -4,-7 1,1 5,-4 10,6" />
          <line x1="-10" y1="9" x2="10" y2="9" />
        </>
      )}
      {glyph === 'seed_star' && (
        <>
          <polygon points="0,-10 6,0 0,10 -6,0" />
          <line x1="-9" y1="0" x2="9" y2="0" />
        </>
      )}
      {glyph === 'helix' && (
        <>
          <path d="M-7,-9 C6,-5 -6,5 7,9" />
          <path d="M7,-9 C-6,-5 6,5 -7,9" />
          <line x1="-4" y1="-4" x2="4" y2="-4" />
          <line x1="-4" y1="4" x2="4" y2="4" />
        </>
      )}
      {glyph === 'cell_ring' && (
        <>
          <polygon points="-5,-9 5,-9 10,0 5,9 -5,9 -10,0" />
          <circle cx="0" cy="0" r="3" fill={color} stroke="none" />
        </>
      )}
      {glyph === 'bolt' && (
        <polyline points="2,-10 -6,1 1,1 -2,10 6,-1 -1,-1 2,-10" />
      )}
      {glyph === 'prism' && (
        <>
          <polygon points="0,-9 9,8 -9,8" />
          <line x1="-10" y1="-1" x2="-4" y2="-1" />
          <line x1="4" y1="-3" x2="10" y2="-6" />
          <line x1="5" y1="1" x2="10" y2="2" />
        </>
      )}
      {glyph === 'orbit' && (
        <>
          <ellipse cx="0" cy="0" rx="9" ry="4.5" transform="rotate(-30)" />
          <ellipse cx="0" cy="0" rx="9" ry="4.5" transform="rotate(30)" />
          <circle cx="0" cy="0" r="2.2" fill={color} stroke="none" />
        </>
      )}
      {glyph === 'flask' && (
        <>
          <line x1="-4" y1="-9" x2="4" y2="-9" />
          <path d="M-3,-9 L-3,-3 L-9,8 L9,8 L3,-3 L3,-9" />
          <line x1="-5" y1="3" x2="5" y2="3" />
        </>
      )}
      {glyph === 'hex_rune' && (
        <>
          <polygon points="0,-10 9,-5 9,5 0,10 -9,5 -9,-5" />
          <polygon points="0,-4 4,0 0,4 -4,0" fill={color} stroke="none" />
        </>
      )}
      {glyph === 'flame_glyph' && (
        <>
          <path d="M0,-10 C6,-3 8,3 5,7 C2,10 -2,10 -5,7 C-8,3 -6,-3 0,-10 Z" />
          <circle cx="0" cy="3" r="2.2" fill={color} stroke="none" />
        </>
      )}
      {glyph === 'ankh' && (
        <>
          <circle cx="0" cy="-5" r="4" />
          <line x1="0" y1="-1" x2="0" y2="10" />
          <line x1="-6" y1="3" x2="6" y2="3" />
        </>
      )}
      {glyph === 'hourglass' && (
        <>
          <polyline points="-7,-9 7,-9 0,0 7,9 -7,9 0,0 -7,-9" />
        </>
      )}
      {glyph === 'globe_rune' && (
        <>
          <circle cx="0" cy="0" r="8.5" />
          <line x1="-8.5" y1="0" x2="8.5" y2="0" />
          <ellipse cx="0" cy="0" rx="4" ry="8.5" />
        </>
      )}
      {glyph === 'scales' && (
        <>
          <line x1="0" y1="-9" x2="0" y2="9" />
          <line x1="-8" y1="-5" x2="8" y2="-5" />
          <polyline points="-10,2 -8,-5 -6,2 -10,2" />
          <polyline points="6,2 8,-5 10,2 6,2" />
          <line x1="-5" y1="9" x2="5" y2="9" />
        </>
      )}
      {glyph === 'pillars' && (
        <>
          <line x1="-9" y1="-8" x2="9" y2="-8" />
          <line x1="-6" y1="-8" x2="-6" y2="8" />
          <line x1="0" y1="-8" x2="0" y2="8" />
          <line x1="6" y1="-8" x2="6" y2="8" />
          <line x1="-9" y1="8" x2="9" y2="8" />
        </>
      )}
      {glyph === 'circuit' && (
        <>
          <rect x="-4" y="-4" width="8" height="8" />
          <line x1="-4" y1="0" x2="-10" y2="0" />
          <line x1="4" y1="0" x2="10" y2="0" />
          <line x1="0" y1="-4" x2="0" y2="-10" />
          <line x1="0" y1="4" x2="0" y2="10" />
        </>
      )}
      {glyph === 'lantern' && (
        <>
          <line x1="-5" y1="-9" x2="5" y2="-9" />
          <rect x="-6" y="-5" width="12" height="12" />
          <polygon points="0,-2 3,1 0,4 -3,1" fill={color} stroke="none" />
          <line x1="-7" y1="9" x2="7" y2="9" />
        </>
      )}
    </g>
  );
}

/**
 * Dynamic N-Piece Ancient Stone/Bronze Puzzle Key SVG with glowing Subject-Accent Hieroglyphs.
 * Adapts cleanly to ANY number of difficulty tiers (`pieces.length >= 2`), never hardcoded to 3!
 */
export const SubjectKeyGraphic: React.FC<SubjectKeyGraphicProps> = ({
  subjectId,
  accentHex,
  lightHex,
  pieces,
  assembled,
  highlightIndex,
  size = 'header',
}) => {
  const uid = useId().replace(/:/g, '');
  const safePieces =
    pieces.length >= 2
      ? pieces
      : [
          { id: 'p1', label: 'Stufe 1', unlocked: false },
          { id: 'p2', label: 'Stufe 2', unlocked: false },
        ];

  const total = safePieces.length;
  const bowWidth = 76;
  const segWidth = 68;
  const bitWidth = 76;
  const tabDepth = 11;
  const seamGap = assembled ? 0 : 12;
  const maxPossibleGap = 12;

  const middleCount = Math.max(0, total - 2);
  const assembledWidth = bowWidth + middleCount * segWidth + bitWidth;
  const viewWidth = assembledWidth + (total - 1) * maxPossibleGap + 24;
  const viewHeight = 94;
  const startX = 12 + (assembled ? ((total - 1) * maxPossibleGap) / 2 : 0);

  // Compute each piece's base X coordinate (before puzzle gap)
  const getBaseX = (idx: number) => {
    if (idx === 0) return startX;
    return startX + bowWidth + (idx - 1) * segWidth;
  };

  // Colors: ancient weathered bronze-stone for unlocked, dark passive slate for locked
  const unlockedBody = `url(#stoneUnlocked_${uid})`;
  const lockedBody = `url(#stoneLocked_${uid})`;

  const heightClass =
    size === 'modal'
      ? 'h-24 sm:h-28 w-auto max-w-full'
      : size === 'compact'
        ? 'h-9 w-auto max-w-full'
        : 'h-14 sm:h-16 w-auto max-w-full';

  return (
    <svg
      viewBox={`0 0 ${viewWidth} ${viewHeight}`}
      className={`${heightClass} select-none overflow-visible`}
      role="img"
      aria-label={`Fach-Schlüssel: ${safePieces.filter((p) => p.unlocked).length} von ${total} Teilen freigeschaltet${assembled ? ' (zusammengesetzt)' : ''}`}
    >
      <defs>
        {/* Warm carved stone-bronze gradient for unlocked pieces */}
        <linearGradient id={`stoneUnlocked_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9e8b74" />
          <stop offset="45%" stopColor="#7c6a57" />
          <stop offset="100%" stopColor="#54473a" />
        </linearGradient>

        {/* Darkened passive stone gradient for locked pieces */}
        <linearGradient id={`stoneLocked_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3c3630" />
          <stop offset="55%" stopColor="#2c2722" />
          <stop offset="100%" stopColor="#1e1a16" />
        </linearGradient>

        {/* Radiant subject-colored glow for unlocked hieroglyphs */}
        <filter id={`glyphGlow_${uid}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3.4" result="blur1" />
          <feGaussianBlur stdDeviation="1.4" result="blur2" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="blur2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Extra strong celebration aura when a piece just unlocked or assembled */}
        <filter id={`superGlow_${uid}`} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="5.5" result="blurBig" />
          <feMerge>
            <feMergeNode in="blurBig" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Subtle golden/accent aura behind the full key once assembled */}
      {assembled && (
        <rect
          x={startX - 4}
          y={12}
          width={assembledWidth + 8}
          height={70}
          rx={10}
          fill={accentHex}
          opacity={0.18}
          filter={`url(#superGlow_${uid})`}
        />
      )}

      {safePieces.map((piece, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === total - 1;
        const baseX = getBaseX(idx);
        const gapOffset = idx * seamGap;
        const isUnlocked = piece.unlocked;
        const isHighlighted = highlightIndex === idx;

        const fillUrl = isUnlocked ? unlockedBody : lockedBody;
        const strokeCol = isUnlocked ? '#1a140f' : '#120f0c';
        const bevelHighlight = isUnlocked ? '#c4b199' : '#4a433b';
        const bevelShadow = isUnlocked ? '#3a3026' : '#14110e';
        const glyphColor = isUnlocked ? lightHex : '#4d463e';

        // Build exact interlocking puzzle path for Piece 0 (Bow), Middle (Shaft), or Piece N-1 (Bit)
        let piecePath = '';
        let bevelLine = '';
        let glyphX = 0;
        let glyphY = 44;
        let glyphScale = 1.0;

        if (isFirst) {
          // Ancient octagonal carved stone key Bow (Griff) + right puzzle tab
          const w = bowWidth;
          piecePath = [
            `M 14 14`,
            `L ${w - 14} 14`,
            `L ${w} 26`,
            `L ${w} 35`,
            // Right interlocking puzzle tab
            `L ${w + tabDepth} 35`,
            `L ${w + tabDepth} 53`,
            `L ${w} 53`,
            `L ${w} 62`,
            `L ${w - 14} 74`,
            `L 14 74`,
            `L 2 62`,
            `L 2 26`,
            `Z`,
          ].join(' ');
          bevelLine = `M 16 19 L ${w - 16} 19`;
          glyphX = w * 0.48;
          glyphY = 44;
          glyphScale = 1.2;
        } else if (isLast) {
          // Right Key Bit (Schlüsselbart) with left interlocking puzzle socket + stepped teeth
          const w = bitWidth;
          piecePath = [
            `M 0 28`,
            `L ${w - 6} 28`,
            `L ${w} 34`,
            `L ${w} 56`,
            // Stepped temple teeth hanging underneath
            `L ${w - 4} 56`,
            `L ${w - 4} 82`,
            `L ${w - 19} 82`,
            `L ${w - 19} 66`,
            `L ${w - 28} 66`,
            `L ${w - 28} 76`,
            `L ${w - 42} 76`,
            `L ${w - 42} 60`,
            `L 0 60`,
            // Left interlocking puzzle socket
            `L 0 53`,
            `L ${tabDepth} 53`,
            `L ${tabDepth} 35`,
            `L 0 35`,
            `Z`,
          ].join(' ');
          bevelLine = `M 4 32 L ${w - 8} 32`;
          glyphX = w * 0.56;
          glyphY = 44;
          glyphScale = 0.92;
        } else {
          // Middle carved stone shaft segment with left puzzle socket AND right puzzle tab!
          const w = segWidth;
          piecePath = [
            `M 0 26`,
            `L ${w} 26`,
            `L ${w} 35`,
            // Right interlocking puzzle tab
            `L ${w + tabDepth} 35`,
            `L ${w + tabDepth} 53`,
            `L ${w} 53`,
            `L ${w} 62`,
            `L 0 62`,
            // Left interlocking puzzle socket
            `L 0 53`,
            `L ${tabDepth} 53`,
            `L ${tabDepth} 35`,
            `L 0 35`,
            `Z`,
          ].join(' ');
          bevelLine = `M 4 30 L ${w - 4} 30`;
          glyphX = w * 0.56;
          glyphY = 44;
          glyphScale = 0.95;
        }

        return (
          <g
            key={piece.id}
            style={{
              transform: `translateX(${baseX + gapOffset}px)`,
              transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 350ms ease',
              opacity: isUnlocked ? 1 : 0.72,
            }}
          >
            {/* Subtle glowing halo behind newly-unlocked piece */}
            {isHighlighted && isUnlocked && (
              <path
                d={piecePath}
                fill={accentHex}
                opacity={0.45}
                filter={`url(#superGlow_${uid})`}
              />
            )}

            {/* Drop shadow */}
            <path d={piecePath} fill="#0e0b09" opacity={0.55} transform="translate(0, 3.5)" />

            {/* Carved stone-bronze piece body */}
            <path
              d={piecePath}
              fill={fillUrl}
              stroke={isHighlighted ? lightHex : strokeCol}
              strokeWidth={isHighlighted ? 3.2 : 2.8}
              strokeLinejoin="miter"
            />

            {/* Top chiseled stone bevel highlight */}
            <path d={bevelLine} stroke={bevelHighlight} strokeWidth={2.2} strokeLinecap="square" opacity={0.75} />

            {/* Subtle stone carving detail & medallion inset */}
            {isFirst && (
              <polygon
                points="19,22 57,22 65,30 65,58 57,66 19,66 11,58 11,30"
                fill={isUnlocked ? '#44382c' : '#1b1714'}
                stroke={bevelShadow}
                strokeWidth={2}
              />
            )}
            {!isFirst && !isLast && (
              <rect
                x={18}
                y={30}
                width={segWidth - 26}
                height={28}
                fill={isUnlocked ? '#44382c' : '#1b1714'}
                stroke={bevelShadow}
                strokeWidth={1.8}
              />
            )}
            {isLast && (
              <rect
                x={18}
                y={32}
                width={bitWidth - 28}
                height={24}
                fill={isUnlocked ? '#44382c' : '#1b1714'}
                stroke={bevelShadow}
                strokeWidth={1.8}
              />
            )}

            {/* Glowing Subject-Accent Hieroglyph (bright + glowing when unlocked, passive dark stone when locked) */}
            {isUnlocked ? (
              <g filter={`url(#glyphGlow_${uid})`}>
                {/* Accent color halo stroke */}
                {renderSubjectHieroglyph(subjectId, idx, glyphX, glyphY, glyphScale, accentHex)}
                {/* Luminous inner core */}
                {renderSubjectHieroglyph(subjectId, idx, glyphX, glyphY, glyphScale * 0.96, glyphColor)}
              </g>
            ) : (
              <g opacity={0.62}>
                {renderSubjectHieroglyph(subjectId, idx, glyphX, glyphY, glyphScale, glyphColor)}
              </g>
            )}

            {/* Glowing fusion seam flash when assembled */}
            {assembled && !isFirst && (
              <line
                x1={0}
                y1={28}
                x2={0}
                y2={60}
                stroke={lightHex}
                strokeWidth={1.8}
                opacity={0.75}
                filter={`url(#glyphGlow_${uid})`}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};
