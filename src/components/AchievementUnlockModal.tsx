import React, { useEffect } from 'react';
import { ArrowRight, Sparkles, Trophy } from 'lucide-react';
import { AchievementDefinition } from '../types';
import { playAchievementUnlockSound, playBlockClick } from '../utils/sound';
import { AchievementEmblem, TIER_VISUALS } from './TrophiesView';

interface AchievementUnlockModalProps {
  achievement: AchievementDefinition;
  currentIndex: number;
  totalCount: number;
  soundEnabled: boolean;
  onContinue: () => void;
}

export const AchievementUnlockModal: React.FC<AchievementUnlockModalProps> = ({
  achievement,
  currentIndex,
  totalCount,
  soundEnabled,
  onContinue,
}) => {
  const visual = TIER_VISUALS[achievement.tier];

  useEffect(() => {
    playAchievementUnlockSound(soundEnabled);
  }, [achievement.id, soundEnabled]);

  const handleContinue = () => {
    playBlockClick(soundEnabled);
    onContinue();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Erfolg freigeschaltet: ${achievement.title}`}
    >
      <div
        className="w-full max-w-md overflow-hidden border-[4px] border-[#1c1610] bg-[#fbf4e4] shadow-[0_14px_0_#1c1610,0_0_48px_rgba(255,208,70,0.42)] animate-[starPopIn_0.38s_cubic-bezier(0.22,1,0.36,1)_both]"
      >
        {/* Top Radiant Banner */}
        <div
          className="relative overflow-hidden border-b-[4px] border-[#1c1610] px-5 py-3.5 text-center"
          style={{
            background: `linear-gradient(135deg, ${achievement.darkHex} 0%, ${achievement.colorHex} 55%, ${achievement.darkHex} 100%)`,
          }}
        >
          <div className="flex items-center justify-center gap-2 font-minecraft text-[11px] uppercase tracking-wider text-[#fff7d1] drop-shadow-[1px_1px_0_#14110d]">
            <Trophy className="h-4 w-4 text-[#ffd046]" />
            <span>Erfolg freigeschaltet!</span>
            <Sparkles className="h-4 w-4 text-[#ffd046]" />
          </div>
          {totalCount > 1 && (
            <div className="mt-1 text-[11px] font-black text-white/90">
              Erfolg {currentIndex + 1} von {totalCount}
            </div>
          )}
        </div>

        {/* Center Relic Pedestal Showcase */}
        <div className={`relative flex flex-col items-center px-6 py-6 text-center ${visual.cardUnlocked}`}>
          {/* Animated Pixel Sparkles */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-10 top-6 h-2.5 w-2.5 animate-ping bg-[#ffd046]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-12 top-10 h-2 w-2 animate-pulse bg-[#38bdf8]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-14 bottom-12 h-2 w-2 animate-bounce bg-[#4ade80]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-14 bottom-10 h-2.5 w-2.5 animate-ping bg-[#f472b6]"
          />

          {/* Glowing Pedestal with Bespoke Pixel Emblem */}
          <div
            className={`relative flex h-28 w-28 items-center justify-center border-[4px] ${visual.pedestalUnlocked} transition-transform`}
            style={{ boxShadow: visual.glowShadow }}
          >
            <div
              className="pointer-events-none absolute inset-1 opacity-30"
              style={{
                background: `radial-gradient(circle, ${achievement.lightHex} 0%, transparent 72%)`,
              }}
            />
            <AchievementEmblem
              kind={achievement.iconKind}
              unlocked
              colorHex={achievement.colorHex}
              lightHex={achievement.lightHex}
              darkHex={achievement.darkHex}
              size={76}
            />
          </div>

          {/* Tier & Rarity Ribbon */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span
              className="border-2 border-[#1c1610] px-2.5 py-0.5 font-minecraft text-[10px] uppercase tracking-wider"
              style={{ backgroundColor: visual.ribbonBg, color: visual.ribbonText }}
            >
              {achievement.tier}-Relikt
            </span>
            <span className="border-2 border-[#1c1610] bg-white/85 px-2.5 py-0.5 text-[11px] font-black text-[#2a1f16]">
              {visual.rarityLabel}
            </span>
          </div>

          {/* Achievement Title & Description */}
          <h2 className="mt-3 font-minecraft text-base leading-snug text-[#1c1610] sm:text-lg">
            {achievement.title}
          </h2>
          <p className="mt-2 max-w-sm text-sm font-bold leading-relaxed text-[#473828]">
            {achievement.description}
          </p>

          {achievement.flavorTag && (
            <div className="mt-3 border-2 border-[#d4c39e] bg-white/80 px-3 py-1.5 text-xs font-extrabold text-[#5c4833]">
              „{achievement.flavorTag}“
            </div>
          )}

          {/* Action Button */}
          <button
            type="button"
            onClick={handleContinue}
            className="mc-btn mc-btn-gold mt-6 flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-extrabold"
          >
            <span>{currentIndex + 1 < totalCount ? 'Nächster Erfolg' : 'Weiter'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
