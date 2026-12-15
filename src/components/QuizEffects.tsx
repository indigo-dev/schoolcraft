import React from 'react';
import { Sparkles, Timer } from 'lucide-react';
import { BossMobId, SubjectInfo } from '../types';
import { MinecraftMobSprite, PixelChestIcon } from './MinecraftMobSprite';
import { PixelCubeBadge } from './PixelIcons';

interface RoundStartOverlayProps {
  subject: SubjectInfo | null;
  title?: string;
  subtitle?: string;
  questionCount: number;
  bossMob?: BossMobId;
  bossName?: string;
  isDungeon?: boolean;
  isFinalBoss?: boolean;
  timeLimitEnabled?: boolean;
  artworkOverride?: string;
  onSkip: () => void;
}

export const RoundStartOverlay: React.FC<RoundStartOverlayProps> = ({
  subject,
  title,
  subtitle,
  questionCount,
  bossMob,
  bossName,
  isDungeon = false,
  isFinalBoss = false,
  timeLimitEnabled = false,
  artworkOverride,
  onSkip,
}) => {
  const displayTitle = title || (subject ? subject.name : 'Tages-Mix Abenteuer');
  const displaySubtitle =
    subtitle ||
    (subject
      ? `${subject.blockLabel} · ${questionCount} Aufgaben`
      : `Deine aktiven Lernziele · ${questionCount} Aufgaben`);
  const bannerImg = artworkOverride || subject?.artworkUrl;
  const isBoss = Boolean(bossMob && !isDungeon);

  return (
    <div
      onClick={onSkip}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14110e]/80 cursor-pointer mc-intro-fade"
    >
      <div className="mc-panel-dark max-w-lg w-full overflow-hidden text-center mc-intro-pop">
        {bannerImg && (
          <div className="relative h-40 w-full border-b-4 border-[#1c1915] overflow-hidden">
            <img
              src={bannerImg}
              alt={displayTitle}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1e1812] via-[#1e1812]/35 to-transparent" />
          </div>
        )}
        <div className="p-7 space-y-3">
          <div className="flex justify-center">
            {isDungeon ? (
              <PixelChestIcon size={54} />
            ) : isBoss && bossMob ? (
              <MinecraftMobSprite mob={bossMob} size={64} />
            ) : subject ? (
              <PixelCubeBadge
                topColor={subject.blockLight}
                leftColor={subject.blockColor}
                rightColor={subject.blockDark}
                size={44}
              />
            ) : (
              <PixelCubeBadge
                topColor="#68df7f"
                leftColor="#2d9a43"
                rightColor="#1a6829"
                size={44}
              />
            )}
          </div>
          <p
            className={`font-pixel text-xs tracking-wide ${
              isFinalBoss
                ? 'text-[#c084fc]'
                : isBoss
                  ? 'text-[#ff7069]'
                  : isDungeon
                    ? 'text-[#ffd046]'
                    : 'text-[#f5c438]'
            }`}
          >
            {isFinalBoss
              ? 'FINAL-BOSS KAMPF!'
              : isBoss
                ? `BOSS-KAMPF: ${bossName?.toUpperCase() || 'GEGNER'}!`
                : isDungeon
                  ? 'BONUS-DUNGEON ENTDECKT!'
                  : 'NEUE RUNDE STARTET!'}
          </p>
          <h2 className="font-pixel text-2xl sm:text-3xl text-white drop-shadow-[0_3px_0_#000000]">
            {displayTitle}
          </h2>
          <p className="text-sm font-semibold text-[#e6dfd1]">{displaySubtitle}</p>
          {timeLimitEnabled && (
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#ffd046]">
              <Timer className="w-4 h-4" />
              Zeitlimit AN · +50% Bonus-XP & Smaragde!
            </p>
          )}
          <p className="font-pixel text-sm text-[#6bf082] pt-2">
            {isBoss ? 'SCHWERT BEREIT!' : "LOS GEHT'S!"}
          </p>
        </div>
      </div>
    </div>
  );
};

interface AnswerBurstProps {
  kind: 'correct' | 'wrong';
  streak: number;
  burstKey: number;
  customLabel?: string;
}

const CONFETTI_PIECES = [
  { x: '-140px', y: '-110px', rot: '-25deg', color: '#38d95b', size: 12 },
  { x: '-90px', y: '-150px', rot: '35deg', color: '#ffc833', size: 10 },
  { x: '-35px', y: '-130px', rot: '-45deg', color: '#38c7f2', size: 13 },
  { x: '25px', y: '-160px', rot: '20deg', color: '#38d95b', size: 11 },
  { x: '85px', y: '-135px', rot: '50deg', color: '#ff6b6b', size: 12 },
  { x: '135px', y: '-105px', rot: '-30deg', color: '#ffc833', size: 10 },
  { x: '-120px', y: '-55px', rot: '60deg', color: '#38c7f2', size: 9 },
  { x: '125px', y: '-50px', rot: '-55deg', color: '#38d95b', size: 10 },
  { x: '-65px', y: '-95px', rot: '15deg', color: '#a864fd', size: 11 },
  { x: '65px', y: '-90px', rot: '-15deg', color: '#ffc833', size: 12 },
];

const CRUMBLE_PIECES = [
  { x: '-85px', y: '-45px', rot: '-40deg', color: '#d9362e', size: 11 },
  { x: '-35px', y: '-65px', rot: '25deg', color: '#8a7f70', size: 10 },
  { x: '35px', y: '-60px', rot: '-30deg', color: '#d9362e', size: 11 },
  { x: '85px', y: '-40px', rot: '45deg', color: '#6b6257', size: 9 },
];

export const AnswerBurst: React.FC<AnswerBurstProps> = ({
  kind,
  streak,
  burstKey,
  customLabel,
}) => {
  const pieces = kind === 'correct' ? CONFETTI_PIECES : CRUMBLE_PIECES;

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-12 z-30 flex flex-col items-center justify-center overflow-visible"
    >
      <div
        className={`mc-float-banner px-4 py-2 border-3 border-[#1c1915] font-pixel text-sm sm:text-base shadow-[0_4px_0_#1c1915] flex items-center gap-2 ${
          kind === 'correct' ? 'bg-[#2d9a43] text-white' : 'bg-[#c4322b] text-white'
        }`}
      >
        {kind === 'correct' ? (
          <>
            <Sparkles className="w-4 h-4 text-[#ffe066]" />
            <span>
              {customLabel ||
                (streak >= 3 ? `SUPER-SERIE ×${streak}!` : 'RICHTIG! +XP & SMARAGDE')}
            </span>
          </>
        ) : (
          <span>{customLabel || 'KNAPP DANEBEN! WEITER SO!'}</span>
        )}
      </div>

      <div className="relative w-0 h-0">
        {pieces.map((p, idx) => (
          <span
            key={idx}
            className="mc-confetti-block absolute border-2 border-[#1c1915]"
            style={
              {
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                '--tx': p.x,
                '--ty': p.y,
                '--rot': p.rot,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
};
