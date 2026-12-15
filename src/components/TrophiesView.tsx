import React, { useMemo, useState } from 'react';
import { Check, Lock, Sparkles, Trophy } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { getSubjectsForGrade } from '../data/curriculum';
import {
  AchievementDefinition,
  AchievementIconKind,
  getLevelFromXp,
  getProfileGrade,
  LearnerProfile,
} from '../types';
import { playBlockClick } from '../utils/sound';
import { PixelCubeBadge } from './PixelIcons';
import { WuschelDog } from './WuschelDog';

interface TrophiesViewProps {
  profile: LearnerProfile;
}

export const TIER_VISUALS: Record<
  AchievementDefinition['tier'],
  {
    cardUnlocked: string;
    pedestalUnlocked: string;
    ribbonBg: string;
    ribbonText: string;
    borderUnlocked: string;
    glowShadow: string;
    rarityLabel: string;
  }
> = {
  Holz: {
    cardUnlocked: 'bg-gradient-to-br from-[#fcf6e8] to-[#f2e2c4]',
    pedestalUnlocked: 'bg-gradient-to-b from-[#784d27] to-[#4a2e16] border-[#d2a26e]',
    ribbonBg: '#8c5a2b',
    ribbonText: '#fff5e0',
    borderUnlocked: '#734f2c',
    glowShadow: '0 4px 0 #4a2e16',
    rarityLabel: 'Einsteiger-Relikt',
  },
  Eisen: {
    cardUnlocked: 'bg-gradient-to-br from-[#f4f7fa] to-[#dde5ee]',
    pedestalUnlocked: 'bg-gradient-to-b from-[#5c6876] to-[#323a44] border-[#c4d0dd]',
    ribbonBg: '#4c5968',
    ribbonText: '#f0f5fa',
    borderUnlocked: '#4c5968',
    glowShadow: '0 4px 0 #2b333d',
    rarityLabel: 'Geschmiedet',
  },
  Gold: {
    cardUnlocked: 'bg-gradient-to-br from-[#fffbeb] via-[#fef0bd] to-[#f8da7c]',
    pedestalUnlocked: 'bg-gradient-to-b from-[#b87300] to-[#6e4100] border-[#ffe380]',
    ribbonBg: '#b86d00',
    ribbonText: '#fff9d6',
    borderUnlocked: '#a66300',
    glowShadow: '0 4px 0 #7a4700, 0 0 18px rgba(255,208,70,0.32)',
    rarityLabel: 'Meister-Gold',
  },
  Smaragd: {
    cardUnlocked: 'bg-gradient-to-br from-[#ecfdf2] via-[#c9f7d9] to-[#98ebb7]',
    pedestalUnlocked: 'bg-gradient-to-b from-[#178a3e] to-[#0c4d22] border-[#6ef09c]',
    ribbonBg: '#167a36',
    ribbonText: '#ecfff2',
    borderUnlocked: '#136b2f',
    glowShadow: '0 5px 0 #0d4720, 0 0 22px rgba(45,196,95,0.38)',
    rarityLabel: 'Smaragd-Rarität',
  },
  Diamant: {
    cardUnlocked: 'bg-gradient-to-br from-[#ecfbff] via-[#c7f2ff] to-[#95e3ff]',
    pedestalUnlocked: 'bg-gradient-to-b from-[#0b84b8] to-[#073e5c] border-[#7ce8ff]',
    ribbonBg: '#0369a1',
    ribbonText: '#e6faff',
    borderUnlocked: '#0369a1',
    glowShadow: '0 5px 0 #083b57, 0 0 26px rgba(56,189,248,0.45)',
    rarityLabel: 'LEGENDÄR',
  },
};

/**
 * 18 Bespoke Pixel-Art SVG Achievement Emblems — every achievement feels like a unique Minecraft relic!
 */
export const AchievementEmblem: React.FC<{
  kind: AchievementIconKind;
  unlocked: boolean;
  colorHex: string;
  lightHex: string;
  darkHex: string;
  size?: number;
}> = ({ kind, unlocked, colorHex, lightHex, darkHex, size = 44 }) => {
  const main = unlocked ? colorHex : '#8d867a';
  const hi = unlocked ? lightHex : '#b5afa2';
  const lo = unlocked ? darkHex : '#5e584e';
  const gold = unlocked ? '#ffd046' : '#9c9588';
  const white = unlocked ? '#fffdf5' : '#cbc5b8';

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="shrink-0"
      style={{ imageRendering: 'pixelated' }}
      aria-hidden="true"
    >
      {kind === 'block' && (
        <>
          <polygon points="12,3 21,8 12,13 3,8" fill={hi} stroke="#14110d" strokeWidth="1.2" />
          <polygon points="3,8 12,13 12,21 3,16" fill={main} stroke="#14110d" strokeWidth="1.2" />
          <polygon points="21,8 12,13 12,21 21,16" fill={lo} stroke="#14110d" strokeWidth="1.2" />
          <rect x="6" y="10" width="2" height="2" fill={gold} />
        </>
      )}
      {kind === 'sun' && (
        <>
          <rect x="11" y="2" width="2" height="3" fill={gold} />
          <rect x="11" y="19" width="2" height="3" fill={gold} />
          <rect x="2" y="11" width="3" height="2" fill={gold} />
          <rect x="19" y="11" width="3" height="2" fill={gold} />
          <rect x="4" y="4" width="3" height="3" fill={hi} />
          <rect x="17" y="4" width="3" height="3" fill={hi} />
          <rect x="4" y="17" width="3" height="3" fill={hi} />
          <rect x="17" y="17" width="3" height="3" fill={hi} />
          <rect x="7" y="7" width="10" height="10" fill={gold} stroke="#14110d" strokeWidth="1.2" />
          <rect x="9" y="9" width="6" height="6" fill={white} />
        </>
      )}
      {kind === 'flame' && (
        <>
          <path
            d="M12 2 L16 7 L19 11 L18 18 L14 21 L10 21 L6 18 L5 12 L9 8 Z"
            fill={main}
            stroke="#14110d"
            strokeWidth="1.2"
          />
          <path d="M12 8 L15 12 L14 18 L10 18 L9 13 Z" fill={gold} />
          <rect x="11" y="14" width="2" height="3" fill={white} />
        </>
      )}
      {kind === 'skull_sword' && (
        <>
          <rect x="16" y="3" width="3" height="3" fill={hi} stroke="#14110d" strokeWidth="1" />
          <rect x="13" y="6" width="3" height="3" fill={hi} stroke="#14110d" strokeWidth="1" />
          <rect x="10" y="9" width="3" height="3" fill={main} stroke="#14110d" strokeWidth="1" />
          <rect x="6" y="12" width="5" height="3" fill={gold} stroke="#14110d" strokeWidth="1" />
          <rect x="4" y="16" width="3" height="4" fill={lo} stroke="#14110d" strokeWidth="1" />
          <rect x="13" y="13" width="7" height="7" fill={white} stroke="#14110d" strokeWidth="1.1" />
          <rect x="14.5" y="15" width="1.5" height="1.5" fill="#14110d" />
          <rect x="17.5" y="15" width="1.5" height="1.5" fill="#14110d" />
        </>
      )}
      {kind === 'chest' && (
        <>
          <rect x="3" y="6" width="18" height="14" fill={main} stroke="#14110d" strokeWidth="1.3" />
          <rect x="3" y="6" width="18" height="5" fill={hi} stroke="#14110d" strokeWidth="1.2" />
          <rect x="3" y="11" width="18" height="2" fill="#14110d" />
          <rect x="10" y="9.5" width="4" height="5" fill={gold} stroke="#14110d" strokeWidth="1" />
          <rect x="6" y="14" width="3" height="2" fill={gold} />
        </>
      )}
      {kind === 'lightning' && (
        <>
          <polygon
            points="14,2 5,13 11,13 9,22 19,10 13,10"
            fill={gold}
            stroke="#14110d"
            strokeWidth="1.3"
          />
          <polygon points="13,5 8,11.5 12,11.5" fill={white} />
        </>
      )}
      {kind === 'evolution' && (
        <>
          <polygon
            points="12,2 15,8 21,9 16,14 18,21 12,17 6,21 8,14 3,9 9,8"
            fill={main}
            stroke="#14110d"
            strokeWidth="1.2"
          />
          <polygon points="12,6 15,12 12,16 9,12" fill={gold} stroke="#14110d" strokeWidth="0.9" />
          <rect x="11" y="9.5" width="2" height="2" fill={white} />
        </>
      )}
      {kind === 'stars' && (
        <>
          <polygon
            points="12,3 14,8 19,8 15,11 16.5,16 12,13 7.5,16 9,11 5,8 10,8"
            fill={gold}
            stroke="#14110d"
            strokeWidth="1.1"
          />
          <rect x="3" y="15" width="4" height="4" fill={hi} stroke="#14110d" strokeWidth="1" />
          <rect x="17" y="15" width="4" height="4" fill={hi} stroke="#14110d" strokeWidth="1" />
        </>
      )}
      {kind === 'abacus' && (
        <>
          <rect x="3" y="4" width="18" height="16" fill={lo} stroke="#14110d" strokeWidth="1.3" />
          <rect x="5" y="6" width="14" height="12" fill="#1b1510" />
          <rect x="5" y="8" width="14" height="1.5" fill={white} />
          <rect x="5" y="12" width="14" height="1.5" fill={white} />
          <rect x="5" y="15.5" width="14" height="1.5" fill={white} />
          <rect x="7" y="7" width="3" height="3" fill={hi} />
          <rect x="13" y="11" width="3" height="3" fill={gold} />
          <rect x="9" y="14.5" width="3" height="3" fill={main} />
        </>
      )}
      {kind === 'quill' && (
        <>
          <polygon points="19,3 21,6 13,16 8,18 10,13" fill={hi} stroke="#14110d" strokeWidth="1.2" />
          <rect x="4" y="17" width="7" height="4" fill={main} stroke="#14110d" strokeWidth="1.1" />
          <rect x="14" y="7" width="3" height="3" fill={white} />
        </>
      )}
      {kind === 'compass' && (
        <>
          <rect x="4" y="4" width="16" height="16" fill={main} stroke="#14110d" strokeWidth="1.3" />
          <rect x="6" y="6" width="12" height="12" fill="#1c1814" />
          <polygon points="12,7 15,12 12,12" fill="#ef4444" />
          <polygon points="12,17 9,12 12,12" fill={white} />
          <rect x="11" y="11" width="2" height="2" fill={gold} />
        </>
      )}
      {kind === 'globe' && (
        <>
          <rect x="4" y="4" width="16" height="16" fill="#0ea5e9" stroke="#14110d" strokeWidth="1.3" />
          <rect x="6" y="6" width="5" height="5" fill={main} />
          <rect x="13" y="10" width="5" height="6" fill={hi} />
          <rect x="7" y="14" width="4" height="4" fill={lo} />
        </>
      )}
      {kind === 'heart_shield' && (
        <>
          <polygon
            points="4,4 20,4 20,14 12,21 4,14"
            fill={main}
            stroke="#14110d"
            strokeWidth="1.3"
          />
          <rect x="8" y="8" width="3" height="3" fill="#ff5c77" />
          <rect x="13" y="8" width="3" height="3" fill="#ff5c77" />
          <rect x="9" y="10" width="6" height="3" fill="#ff5c77" />
          <rect x="10.5" y="13" width="3" height="2" fill="#ff5c77" />
        </>
      )}
      {kind === 'dragon' && (
        <>
          <rect x="4" y="6" width="16" height="12" fill="#22192b" stroke="#14110d" strokeWidth="1.3" />
          <rect x="6" y="3" width="3" height="4" fill={main} stroke="#14110d" strokeWidth="1" />
          <rect x="15" y="3" width="3" height="4" fill={main} stroke="#14110d" strokeWidth="1" />
          <rect x="6" y="10" width="4" height="2.5" fill={hi} />
          <rect x="14" y="10" width="4" height="2.5" fill={hi} />
          <rect x="8" y="15" width="8" height="4" fill="#352645" stroke="#14110d" strokeWidth="1" />
        </>
      )}
      {kind === 'banner' && (
        <>
          <rect x="6" y="3" width="2.5" height="19" fill={gold} stroke="#14110d" strokeWidth="1" />
          <polygon
            points="8.5,4 20,4 20,15 14,12 8.5,15"
            fill={main}
            stroke="#14110d"
            strokeWidth="1.2"
          />
          <rect x="12" y="7" width="4" height="3" fill={gold} />
        </>
      )}
      {kind === 'emerald' && (
        <>
          <polygon
            points="12,2 19,8 19,16 12,22 5,16 5,8"
            fill={main}
            stroke="#14110d"
            strokeWidth="1.3"
          />
          <polygon points="12,5 16,9 16,15 12,19 8,15 8,9" fill={hi} />
          <rect x="9.5" y="8" width="2.5" height="3" fill={white} />
        </>
      )}
      {kind === 'diamond' && (
        <>
          <polygon
            points="7,4 17,4 21,10 12,21 3,10"
            fill={main}
            stroke="#14110d"
            strokeWidth="1.3"
          />
          <polygon points="8,6 16,6 18,10 12,17 6,10" fill={hi} />
          <rect x="8" y="7" width="3" height="2.5" fill={white} />
        </>
      )}
      {kind === 'crown' && (
        <>
          <polygon
            points="3,18 3,7 8,12 12,5 16,12 21,7 21,18"
            fill={gold}
            stroke="#14110d"
            strokeWidth="1.3"
          />
          <rect x="3" y="16" width="18" height="3.5" fill={main} stroke="#14110d" strokeWidth="1" />
          <rect x="11" y="10" width="2" height="3" fill="#38bdf8" />
          <rect x="6" y="13" width="2" height="2" fill="#ef4444" />
          <rect x="16" y="13" width="2" height="2" fill="#22c55e" />
        </>
      )}
    </svg>
  );
};

export const TrophiesView: React.FC<TrophiesViewProps> = ({ profile }) => {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const grade = getProfileGrade(profile);
  const gradeSubjects = useMemo(() => getSubjectsForGrade(grade), [grade]);
  const { level } = getLevelFromXp(profile.xp);
  const unlockedCount = profile.achievementIds.length;
  const pct = Math.round((unlockedCount / Math.max(1, ACHIEVEMENTS.length)) * 100);

  const visibleAchievements = useMemo(() => {
    const list = ACHIEVEMENTS.filter((a) => {
      const has = profile.achievementIds.includes(a.id);
      if (filter === 'unlocked') return has;
      if (filter === 'locked') return !has;
      return true;
    });
    // Sort unlocked first when viewing all so player sees their prized relics immediately!
    return [...list].sort((a, b) => {
      const aHas = profile.achievementIds.includes(a.id) ? 1 : 0;
      const bHas = profile.achievementIds.includes(b.id) ? 1 : 0;
      return bHas - aHas;
    });
  }, [filter, profile.achievementIds]);

  return (
    <div className="space-y-4">
      {/* Compact Prestige Hall Header */}
      <section className="mc-panel-dark p-4 sm:p-5 border-4 border-[#ffd046] flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-2 flex-1">
          <p className="text-xs font-extrabold text-[#ffd046] uppercase flex items-center gap-1.5">
            <Trophy className="w-4 h-4" />
            Ruhmeshalle · Die höchsten Auszeichnungen im Spiel
          </p>
          <h1 className="font-pixel text-xl sm:text-2xl text-white">
            Deine besonderen Block-Erfolge
          </h1>
          <div className="flex items-center gap-3 max-w-md">
            <div className="h-3.5 flex-1 bg-[#15100c] border-2 border-[#47382b] p-0.5">
              <div
                className="h-full bg-gradient-to-r from-[#ffd046] to-[#5be074]"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="font-pixel text-xs text-[#5be074] tabular-nums shrink-0">
              {unlockedCount}/{ACHIEVEMENTS.length} ({pct}%)
            </span>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {(
              [
                { id: 'all' as const, label: `Alle (${ACHIEVEMENTS.length})` },
                { id: 'unlocked' as const, label: `Freigeschaltet (${unlockedCount})` },
                { id: 'locked' as const, label: `Noch offen (${ACHIEVEMENTS.length - unlockedCount})` },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  setFilter(btn.id);
                }}
                className={`mc-btn px-3 py-1.5 text-xs ${
                  filter === btn.id ? 'mc-btn-gold' : 'mc-btn-stone'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <WuschelDog
          mood={unlockedCount > 0 ? 'celebrate' : 'happy'}
          level={level}
          size="sm"
          soundEnabled={profile.soundEnabled}
        />
      </section>

      {/* Ornate Prestige Achievement Relic Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {visibleAchievements.map((ach) => {
          const unlocked = profile.achievementIds.includes(ach.id);
          const tv = TIER_VISUALS[ach.tier];

          return (
            <article
              key={ach.id}
              className={`relative border-4 p-4 flex flex-col justify-between gap-3 transition-transform ${
                unlocked
                  ? `${tv.cardUnlocked} hover:-translate-y-0.5`
                  : 'bg-[#e6e0d2] border-[#8c8475] opacity-80'
              }`}
              style={
                unlocked
                  ? {
                      borderColor: tv.borderUnlocked,
                      boxShadow: tv.glowShadow,
                    }
                  : undefined
              }
            >
              {/* Decorative Corner Studs on Unlocked Prestige Relics */}
              {unlocked && (
                <>
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 absolute top-1.5 left-1.5 border border-[#14110d]"
                    style={{ backgroundColor: ach.lightHex }}
                  />
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 absolute top-1.5 right-1.5 border border-[#14110d]"
                    style={{ backgroundColor: ach.lightHex }}
                  />
                </>
              )}

              <div className="flex items-start gap-3.5">
                {/* Unique Ornate Relic Pedestal with Custom SVG Pixel Emblem */}
                <div
                  className={`w-16 h-16 border-3 flex items-center justify-center shrink-0 relative ${
                    unlocked
                      ? tv.pedestalUnlocked
                      : 'bg-[#454038] border-[#6e675b]'
                  }`}
                >
                  <AchievementEmblem
                    kind={ach.iconKind}
                    unlocked={unlocked}
                    colorHex={ach.colorHex}
                    lightHex={ach.lightHex}
                    darkHex={ach.darkHex}
                  />
                  {unlocked && (ach.tier === 'Diamant' || ach.tier === 'Smaragd') && (
                    <Sparkles className="w-3.5 h-3.5 text-[#ffd046] absolute -top-1.5 -right-1.5 drop-shadow-[0_1px_0_#000]" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="px-1.5 py-0.5 border border-[#14110d] font-pixel text-[9px] uppercase"
                      style={{
                        backgroundColor: unlocked ? tv.ribbonBg : '#6e685d',
                        color: unlocked ? tv.ribbonText : '#e2ddd2',
                      }}
                    >
                      {ach.tier} · {tv.rarityLabel}
                    </span>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[#167a36] shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#6e685d] shrink-0" />
                    )}
                  </div>

                  <h3 className="font-pixel text-sm sm:text-base text-[#181512] leading-snug">
                    {ach.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#4b453b] leading-snug">
                    {ach.description}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Compact Grade-Aware Subject Accuracy Grid */}
      <section className="mc-panel p-4 space-y-3">
        <h2 className="font-pixel text-sm sm:text-base text-[#1e1c18]">
          Treffer-Bilanz ({grade}. Klasse)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {gradeSubjects.map((subj) => {
            const stat = profile.subjectStats[subj.id] || { correct: 0, answered: 0 };
            const pctVal = stat.answered > 0 ? Math.round((stat.correct / stat.answered) * 100) : 0;
            return (
              <div key={subj.id} className="mc-slot p-3 space-y-1">
                <div className="flex items-center gap-1.5">
                  <PixelCubeBadge
                    topColor={subj.blockLight}
                    leftColor={subj.blockColor}
                    rightColor={subj.blockDark}
                    size={18}
                  />
                  <span className="font-bold text-xs text-[#1e1c18] truncate">
                    {subj.shortName}
                  </span>
                </div>
                <p className="font-pixel text-sm text-[#1e1c18] tabular-nums">
                  {stat.correct} richtig
                </p>
                <p className="text-[11px] text-[#5a5448] tabular-nums">
                  {stat.answered} gelöst · {pctVal}%
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
