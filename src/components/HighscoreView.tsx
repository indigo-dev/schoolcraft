import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Cloud,
  Crown,
  Lock,
  Navigation,
  RefreshCw,
  RotateCcw,
  School,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENTS, getAchievementById } from '../data/achievements';
import { buildCupLeagueBoard, CUPS, getCupByNumber } from '../data/leagues';
import { LeaderboardEntry, LearnerProfile, SchoolOption } from '../types';
import { playBlockClick, playVictorySound } from '../utils/sound';
import { PixelCubeBadge, PixelEmeraldIcon } from './PixelIcons';

const TROPHY_HALL_IMG = '/src/assets/images/minecraft_trophy_hall_1797005959205.jpg';

interface HighscoreViewProps {
  profile: LearnerProfile;
  entries: LeaderboardEntry[];
  cloudConnected: boolean;
  cloudEntriesCount?: number;
  isCloudAdmin?: boolean;
  cloudBusy: boolean;
  loading: boolean;
  onConnectCloud: () => Promise<void>;
  onRefresh: () => Promise<void>;
  onResetCloudLeaderboard?: () => Promise<void>;
  onPromoteCup: () => Promise<void>;
}

export const HighscoreView: React.FC<HighscoreViewProps> = ({
  profile,
  entries,
  cloudConnected,
  cloudEntriesCount = 0,
  isCloudAdmin = false,
  cloudBusy,
  loading,
  onConnectCloud,
  onRefresh,
  onResetCloudLeaderboard,
  onPromoteCup,
}) => {
  const [selectedCupNum, setSelectedCupNum] = useState<number>(profile.currentCup || 1);
  const [schoolFilter, setSchoolFilter] = useState<'all' | SchoolOption>('all');
  const [promoting, setPromoting] = useState<boolean>(false);
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);
  const [resetting, setResetting] = useState<boolean>(false);

  useEffect(() => {
    setSelectedCupNum(profile.currentCup || 1);
  }, [profile.currentCup]);

  const activeCup = getCupByNumber(profile.currentCup || 1);
  const nextCup =
    activeCup.cupNumber < CUPS.length ? getCupByNumber(activeCup.cupNumber + 1) : null;

  const board = useMemo(
    () => buildCupLeagueBoard(selectedCupNum, entries, profile),
    [selectedCupNum, entries, profile]
  );

  const visibleEntries = useMemo(() => {
    if (schoolFilter === 'all') return board.entries;
    return board.entries
      .filter((e) => e.school === schoolFilter)
      .map((e, idx) => ({ ...e, rank: idx + 1 }));
  }, [board.entries, schoolFilter]);

  const isViewingOwnCup = selectedCupNum === activeCup.cupNumber;
  const canPromote =
    activeCup.cupNumber < CUPS.length &&
    profile.firstPlaceDays >= activeCup.daysRequiredForPromotion;

  const topRankColors = [
    { top: '#ffe066', left: '#d98c00', right: '#995e00' },
    { top: '#e6ecf2', left: '#9aa4b0', right: '#5e6875' },
    { top: '#f29e6d', left: '#c96228', right: '#8c3d12' },
  ];

  const handleJumpToMe = () => {
    playBlockClick(profile.soundEnabled);
    const el = document.getElementById('my-league-row');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handlePromoteClick = async () => {
    if (!canPromote || promoting) return;
    setPromoting(true);
    try {
      playVictorySound(profile.soundEnabled);
      await onPromoteCup();
    } finally {
      setPromoting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* CONSOLIDATED COMPACT LIGA-HEADER (Hero + 9 Cups + Status + 3-Day Promotion in ONE clean block!) */}
      <section className="mc-panel-dark overflow-hidden border-4 border-[#181512]">
        {/* Top Panorama Strip */}
        <div className="relative w-full bg-[#2a1f16] border-b-3 border-[#3d3024]">
          <img
            src={TROPHY_HALL_IMG}
            alt="SchoolCraft Trophäenhalle"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#16110d]/94 via-[#16110d]/72 to-[#16110d]/45" />

          <div className="relative z-10 p-3.5 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 bg-[#18120d] border-2 border-[#ffd046] flex items-center justify-center shrink-0">
                <PixelCubeBadge
                  topColor={board.cup.topColor}
                  leftColor={board.cup.leftColor}
                  rightColor={board.cup.rightColor}
                  size={28}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] sm:text-xs font-extrabold text-[#ffd046] uppercase leading-snug">
                  Pokal {board.cup.cupNumber}/{CUPS.length} · {board.cup.minXp.toLocaleString('de-DE')}–
                  {board.cup.maxXp.toLocaleString('de-DE')} XP · {board.totalPlayers}{' '}
                  {board.totalPlayers === 1 ? 'Spieler' : 'Spieler'}
                  {cloudConnected ? ` · Cloud (${cloudEntriesCount})` : ''}
                </p>
                <h1 className="font-pixel text-base sm:text-2xl text-white truncate">
                  {board.cup.name}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto md:justify-end">
              {isViewingOwnCup && board.currentRank !== null && (
                <span
                  className={`px-2.5 py-1.5 border-2 border-[#120e0a] font-pixel text-[11px] sm:text-xs flex items-center gap-1 tabular-nums max-w-full ${
                    board.inGoodZone ? 'bg-[#269c3f] text-white' : 'bg-[#cf352e] text-white'
                  }`}
                >
                  {board.inGoodZone ? (
                    <ArrowUp className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ArrowDown className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="truncate">
                    {board.currentRank}. Platz von {board.totalPlayers}
                  </span>
                </span>
              )}

              <button
                type="button"
                onClick={handleJumpToMe}
                className="mc-btn mc-btn-gold px-3 py-1.5 text-xs whitespace-nowrap"
              >
                <Navigation className="w-3.5 h-3.5 shrink-0" />
                Mein Platz
              </button>

              {cloudConnected ? (
                <>
                  <button
                    type="button"
                    onClick={() => void onRefresh()}
                    disabled={loading}
                    className="mc-btn mc-btn-stone px-3 py-1.5 text-xs whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${loading ? 'animate-spin' : ''}`} />
                    <span>Neu laden</span>
                  </button>
                  {isCloudAdmin && onResetCloudLeaderboard && (
                    <button
                      type="button"
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        setConfirmingReset((v) => !v);
                      }}
                      disabled={resetting}
                      className="mc-btn mc-btn-danger px-2.5 py-1.5 text-xs whitespace-nowrap"
                      title="Alle Cloud-Highscores zurücksetzen"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 shrink-0 ${resetting ? 'animate-spin' : ''}`} />
                      <span>Reset</span>
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => void onConnectCloud()}
                  disabled={cloudBusy}
                  className="mc-btn mc-btn-diamond px-3 py-1.5 text-xs whitespace-nowrap"
                >
                  <Cloud className="w-3.5 h-3.5 shrink-0" />
                  {cloudBusy ? '...' : 'Cloud'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Inline 2-step Admin Cloud Highscore Reset Confirmation (No window.confirm) */}
        {confirmingReset && isCloudAdmin && onResetCloudLeaderboard && (
          <div className="px-4 py-2.5 bg-[#331416] border-b-2 border-[#ef4444] flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-[#ffd4d4]">
              Alle Cloud-Highscores wirklich unwiderruflich zurücksetzen? (Profile bleiben erhalten)
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="mc-btn mc-btn-stone px-3 py-1 text-xs"
              >
                Abbrechen
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={async () => {
                  setResetting(true);
                  try {
                    await onResetCloudLeaderboard();
                    setConfirmingReset(false);
                  } finally {
                    setResetting(false);
                  }
                }}
                className="mc-btn mc-btn-danger px-3 py-1 text-xs"
              >
                {resetting ? 'Lösche...' : 'Ja, jetzt resetten'}
              </button>
            </div>
          </div>
        )}

        {/* Readable 9-Pokale Grid: max 2 columns on phone, 3x3 grid on tablet/desktop */}
        <div className="px-3 sm:px-4 py-3 bg-[#18120d] border-b-2 border-[#3d3024]">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CUPS.map((cup) => {
              const isCurrent = cup.cupNumber === activeCup.cupNumber;
              const isCompleted = cup.cupNumber < activeCup.cupNumber;
              const isLocked = cup.cupNumber > activeCup.cupNumber;
              const isSelected = cup.cupNumber === selectedCupNum;

              return (
                <button
                  key={cup.cupNumber}
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    setSelectedCupNum(cup.cupNumber);
                  }}
                  className={`mc-card-pressable px-2.5 py-2 border-2 text-left flex items-center justify-between gap-2 min-w-0 ${
                    isSelected
                      ? 'bg-[#3d3024] border-[#ffd046] text-white shadow-[0_2px_0_#120e0a]'
                      : isCurrent
                        ? 'bg-[#213825] border-[#5be074] text-white'
                        : isCompleted
                          ? 'bg-[#2b231b] border-[#5f503f] text-[#e6dfd1]'
                          : 'bg-[#1c1611] border-[#3a2f24] text-[#9e9485] opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="shrink-0">
                      <PixelCubeBadge
                        topColor={cup.topColor}
                        leftColor={cup.leftColor}
                        rightColor={cup.rightColor}
                        size={18}
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-pixel text-[11px] sm:text-xs leading-tight truncate">
                        {cup.cupNumber}. {cup.name.replace('-Pokal', '')}
                      </p>
                      <p className="text-[10px] font-bold opacity-75 tabular-nums truncate">
                        {cup.minXp.toLocaleString('de-DE')}+ XP
                      </p>
                    </div>
                  </div>
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 text-[#5be074] shrink-0" />
                  ) : isLocked ? (
                    <Lock className="w-3 h-3 text-[#8c8274] shrink-0" />
                  ) : (
                    <Crown className="w-3.5 h-3.5 text-[#ffd046] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Unified Goal & 3-Day Cup Promotion Bar */}
        <div className="px-3.5 sm:px-5 py-3 bg-[#211a14] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            {isViewingOwnCup ? (
              board.currentRank === 1 ? (
                profile.xp >= board.cup.secondPlaceXp ? (
                  <p className="text-xs sm:text-sm font-extrabold text-[#5be074]">
                    ★ Platz 1 erobert!
                    {board.totalPlayers > 1
                      ? ` Du führst vor Platz 2 (${board.secondPlaceActualXp.toLocaleString('de-DE')} XP).`
                      : ' Du stehst ganz oben in der Tabelle!'}
                  </p>
                ) : (
                  <p className="text-xs sm:text-sm font-bold text-[#f4efe1] tabular-nums">
                    ★ Aktuell Platz 1 · Noch{' '}
                    {(board.cup.secondPlaceXp - profile.xp).toLocaleString('de-DE')} XP für den
                    Pokal-Aufstieg ({board.cup.secondPlaceXp.toLocaleString('de-DE')} XP).
                  </p>
                )
              ) : (
                <p className="text-xs sm:text-sm font-bold text-[#f4efe1] tabular-nums">
                  {board.inGoodZone
                    ? `Noch ${board.xpToFirstPlace.toLocaleString('de-DE')} XP bis Platz 1!`
                    : `Noch ${board.xpToGoodZone.toLocaleString('de-DE')} XP bis über den Strich (Platz ${board.goodZoneCutoff}).`}
                </p>
              )
            ) : (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-[#e6dfd1]">
                  Vorschau {board.cup.name} · Aufstiegs-Ziel:{' '}
                  <strong className="text-[#ffd046]">
                    {board.cup.secondPlaceXp.toLocaleString('de-DE')} XP
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    setSelectedCupNum(activeCup.cupNumber);
                  }}
                  className="mc-pressable text-xs font-extrabold text-[#4cd0ff] underline bg-transparent border-0"
                >
                  Zu meinem Pokal →
                </button>
              </div>
            )}
          </div>

          {/* 3-Day Promotion Progress / Promote CTA */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {nextCup ? (
              <>
                <span className="text-[11px] font-bold text-[#d6ccb8]">Aufstieg ({nextCup.name.replace('-Pokal', '')}):</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((dayNum) => {
                    const reached = profile.firstPlaceDays >= dayNum;
                    return (
                      <span
                        key={dayNum}
                        className={`px-2 py-0.5 border font-pixel text-[10px] ${
                          reached
                            ? 'bg-[#1f592c] border-[#5be074] text-white'
                            : 'bg-[#18120d] border-[#4f3f31] text-[#a89d8b]'
                        }`}
                      >
                        T{dayNum} {reached ? '✓' : ''}
                      </span>
                    );
                  })}
                </div>
                {canPromote && (
                  <button
                    type="button"
                    onClick={() => void handlePromoteClick()}
                    disabled={promoting}
                    className="mc-btn mc-btn-gold px-3 py-1.5 text-xs whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {promoting ? '...' : 'Aufsteigen!'}
                  </button>
                )}
              </>
            ) : (
              <span className="px-2.5 py-1 bg-[#163645] border border-[#4cd0ff] font-pixel text-[10px] text-[#78eeff]">
                Diamant-Meister (Max-Pokal!)
              </span>
            )}
          </div>
        </div>
      </section>

      {/* REAL-PLAYERS HIGHSCORE TABLE WITH SCHOOL COLUMN & FILTER */}
      <section className="mc-panel p-4 sm:p-5 space-y-3">
        <div className="bg-[#1b6e2c] border-3 border-[#120e0a] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-white">
          <span className="font-pixel text-xs flex items-center gap-1.5">
            <Trophy className="w-4 h-4 shrink-0 text-[#ffd046]" />
            Highscore-Rangliste ({visibleEntries.length}{' '}
            {visibleEntries.length === 1 ? 'echter Spieler' : 'echte Spieler'})
          </span>

          {/* School Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Alle' },
                { id: 'Carl-Funke Schule', label: 'Carl-Funke Schule' },
                { id: 'andere', label: 'andere' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  setSchoolFilter(opt.id);
                }}
                className={`mc-pressable px-2 py-1 border-2 border-[#120e0a] text-[11px] font-extrabold ${
                  schoolFilter === opt.id
                    ? 'bg-[#ffd046] text-[#181512]'
                    : 'bg-[#144f20] text-[#e7fce9] hover:bg-[#1e7530]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Column Labels */}
        {visibleEntries.length > 0 && (
          <div className="hidden md:grid md:grid-cols-12 gap-3 px-3.5 py-1.5 bg-[#ebe3cf] border-2 border-[#c9bfa8] text-[11px] font-extrabold text-[#4b453b] uppercase">
            <div className="col-span-4">Platz &amp; Spieler</div>
            <div className="col-span-3">Schule</div>
            <div className="col-span-2 text-right">XP</div>
            <div className="col-span-2 text-right">Smaragde</div>
            <div className="col-span-1 text-right">Erfolge</div>
          </div>
        )}

        {visibleEntries.length === 0 ? (
          <div className="p-6 text-center bg-[#faf7ef] border-2 border-[#c9bfa8] text-sm font-bold text-[#5a5448]">
            Für diesen Schul-Filter gibt es aktuell noch keine Einträge.
          </div>
        ) : (
          <div className="space-y-2">
            {visibleEntries.map((entry) => {
              const topBadge = topRankColors[entry.rank - 1];
              const unlockedList = entry.achievementIds
                .map((id) => getAchievementById(id))
                .filter((a): a is NonNullable<typeof a> => Boolean(a));
              const schoolLabel = entry.school || '–';
              const classLabel = entry.grade
                ? `Kl. ${entry.grade}${entry.classLetter || ''}`
                : null;

              return (
                <React.Fragment key={entry.entryId}>
                  <article
                    id={entry.isCurrentProfile ? 'my-league-row' : undefined}
                    className={`p-3 sm:p-3.5 border-3 transition-colors ${
                      entry.isCurrentProfile
                        ? 'bg-[#dcfce3] border-[#19782e] shadow-[0_3px_0_#145c23]'
                        : entry.inGoodZone
                          ? 'bg-[#faf7ef] border-[#2e2a23]'
                          : 'bg-[#f7efea] border-[#59443c]'
                    }`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 md:items-center gap-2.5 md:gap-3">
                      {/* Rank & Username */}
                      <div className="md:col-span-4 flex items-center gap-3 min-w-0">
                        <div
                          className={`w-13 h-10 border-2 border-[#1c1915] flex items-center justify-center gap-1 shrink-0 ${
                            entry.rank === 1
                              ? 'bg-[#fff0b3]'
                              : entry.rank === 2
                                ? 'bg-[#eef2f6]'
                                : entry.rank === 3
                                  ? 'bg-[#ffe4d1]'
                                  : entry.inGoodZone
                                    ? 'bg-[#e9f5eb]'
                                    : 'bg-[#f2e1dc]'
                          }`}
                        >
                          {topBadge && (
                            <PixelCubeBadge
                              topColor={topBadge.top}
                              leftColor={topBadge.left}
                              rightColor={topBadge.right}
                              size={15}
                            />
                          )}
                          <span className="font-pixel text-xs text-[#181512] tabular-nums">
                            {entry.rank}.
                          </span>
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="font-pixel text-sm sm:text-base text-[#181512] truncate">
                              {entry.username}
                            </h3>
                            {entry.isCurrentProfile && (
                              <span className="text-[11px] font-extrabold text-[#145c23]">· Du</span>
                            )}
                          </div>
                          <p className="text-[11px] font-semibold text-[#4b453b] tabular-nums">
                            {classLabel ? `${classLabel} · ` : ''}Level {entry.level} · Serie{' '}
                            {entry.streakDays}d
                          </p>
                        </div>
                      </div>

                      {/* School Column */}
                      <div className="md:col-span-3 flex items-center gap-1.5 min-w-0">
                        <span className="md:hidden text-[10px] font-extrabold uppercase text-[#5a5448] shrink-0">
                          Schule:
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 border text-[11px] font-extrabold truncate max-w-full ${
                            entry.school === 'Carl-Funke Schule'
                              ? 'bg-[#e6f5ea] border-[#1c7d31] text-[#145c23]'
                              : entry.school === 'andere'
                                ? 'bg-[#efe8d8] border-[#8c7f67] text-[#4b453b]'
                                : 'bg-[#f2eee4] border-[#cfc6b2] text-[#6b6254]'
                          }`}
                        >
                          <School className="w-3 h-3 shrink-0" />
                          <span className="truncate">{schoolLabel}</span>
                        </span>
                      </div>

                      {/* Stats (XP, Smaragde, Erfolge) */}
                      <div className="md:col-span-5 grid grid-cols-3 md:grid-cols-5 items-center gap-3 pt-1.5 md:pt-0 border-t md:border-t-0 border-[#ded6c3]">
                        <div className="md:col-span-2 text-left md:text-right">
                          <p className="md:hidden text-[10px] font-bold text-[#4b453b]">XP</p>
                          <p className="font-pixel text-sm sm:text-base text-[#0b84b8] tabular-nums">
                            {entry.xp.toLocaleString('de-DE')}
                          </p>
                        </div>
                        <div className="md:col-span-2 text-center md:text-right">
                          <p className="md:hidden text-[10px] font-bold text-[#4b453b]">Smaragde</p>
                          <p className="font-pixel text-sm sm:text-base text-[#269c3f] tabular-nums flex items-center justify-center md:justify-end gap-1">
                            <PixelEmeraldIcon size={13} />
                            {entry.emeralds.toLocaleString('de-DE')}
                          </p>
                        </div>
                        <div className="md:col-span-1 text-right">
                          <p className="md:hidden text-[10px] font-bold text-[#4b453b]">Erfolge</p>
                          <p className="font-pixel text-sm sm:text-base text-[#c97d00] tabular-nums">
                            {unlockedList.length}/{ACHIEVEMENTS.length}
                          </p>
                        </div>
                      </div>
                    </div>

                    {unlockedList.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-[#ded6c3] flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        {unlockedList.slice(0, 6).map((ach) => (
                          <span
                            key={ach.id}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#181512]"
                          >
                            <PixelCubeBadge
                              topColor={ach.lightHex}
                              leftColor={ach.colorHex}
                              rightColor={ach.darkHex}
                              size={12}
                            />
                            {ach.title}
                          </span>
                        ))}
                        {unlockedList.length > 6 && (
                          <span className="text-[11px] font-bold text-[#5a5448]">
                            +{unlockedList.length - 6} weitere
                          </span>
                        )}
                      </div>
                    )}
                  </article>

                  {schoolFilter === 'all' &&
                    visibleEntries.length > board.goodZoneCutoff &&
                    entry.rank === board.goodZoneCutoff && (
                      <div
                        className="my-4 py-2.5 px-3.5 bg-[#261e17] border-4 border-[#120e0a] space-y-2"
                        role="separator"
                        aria-label="Grenze zwischen oberer und unterer Tabellenhälfte"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[#86f79d] text-xs font-pixel">
                          <span className="flex items-center gap-1">
                            <ArrowUp className="w-3.5 h-3.5" />
                            Guter Bereich (1. – {board.goodZoneCutoff}. Platz)
                          </span>
                          <span className="text-[#ffd046]">
                            ━━ MITTE-STRICH · {board.cutoffXp.toLocaleString('de-DE')} XP ━━
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[#ff9b96] text-xs font-pixel">
                          <ArrowDown className="w-3.5 h-3.5" />
                          Aufhol-Bereich ({board.goodZoneCutoff + 1}. – {board.totalPlayers}. Platz)
                        </div>
                      </div>
                    )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
