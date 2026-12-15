import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Flame,
  Gift,
  Map as MapIcon,
  Play,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { getSubjectsForGrade } from '../data/curriculum';
import { buildCupLeagueBoard, CUPS } from '../data/leagues';
import { getLernwortStatKey } from '../data/lernwoerterDefaults';
import {
  DailyChallengeDefinition,
  getDailyChallengesForDate,
  getPowerUpById,
  getStreakMultiplier,
} from '../data/shop';
import {
  DEFAULT_DAILY_CHALLENGE_STATS,
  getLevelFromXp,
  getProfileGrade,
  getWuschelEvolution,
  LeaderboardEntry,
  LearnerProfile,
  SubjectId,
  WuschelMood,
} from '../types';
import { getTodayIsoDate } from '../utils/crypto';
import { playBlockClick, playChestLootSound, playHappyBark, playWrongSound } from '../utils/sound';
import { PixelCubeBadge, PixelEmeraldIcon } from './PixelIcons';
import { WuschelDog } from './WuschelDog';

const STUDY_WORLD_IMG = '/src/assets/images/minecraft_study_world_1797005958284.jpg';

interface DashboardViewProps {
  profile: LearnerProfile;
  leaderboard: LeaderboardEntry[];
  onStartQuickQuiz: (subjectId?: SubjectId) => void;
  onOpenMapOverview: () => void;
  onOpenSubjectMap: (subjectId: SubjectId) => void;
  onOpenShop: (tab?: 'monsters' | 'powerups') => void;
  onOpenGoals: () => void;
  onOpenLernwoerter: () => void;
  onOpenHighscore: () => void;
  onOpenTrophies: () => void;
  onClaimDailyChallenge: (challenge: DailyChallengeDefinition) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  leaderboard,
  onStartQuickQuiz,
  onOpenMapOverview,
  onOpenSubjectMap,
  onOpenShop,
  onOpenGoals,
  onOpenLernwoerter,
  onOpenHighscore,
  onOpenTrophies,
  onClaimDailyChallenge,
}) => {
  const [previewMood, setPreviewMood] = useState<WuschelMood>('happy');

  const grade = getProfileGrade(profile);
  const gradeSubjects = getSubjectsForGrade(grade);
  const levelInfo = getLevelFromXp(profile.xp);
  const evoInfo = getWuschelEvolution(levelInfo.level);
  const dailyPct = Math.min(
    100,
    Math.round((profile.completedToday / Math.max(1, profile.dailyTarget)) * 100)
  );
  const dailyDone = profile.completedToday >= profile.dailyTarget;
  const activeGoalsCount = profile.enabledTopicIds.length;
  const leagueBoard = buildCupLeagueBoard(profile.currentCup || 1, leaderboard, profile);
  const conqueredCount = gradeSubjects.filter((s) =>
    (profile.defeatedSubjectIds || []).includes(s.id)
  ).length;
  const todayIso = getTodayIsoDate();
  const dailyChallenges = getDailyChallengesForDate(todayIso);
  const dailyStats =
    profile.dailyChallengeDate === todayIso && profile.dailyChallengeStats
      ? profile.dailyChallengeStats
      : DEFAULT_DAILY_CHALLENGE_STATS;
  const claimedSet = new Set(
    profile.dailyChallengeDate === todayIso ? profile.claimedChallengeIds || [] : []
  );
  const streakBonus = getStreakMultiplier(profile.streakDays || 1);

  const wuschelGreeting = dailyDone
    ? `Stark, ${profile.displayName}! Tagesziel geschafft – ab zum nächsten Boss oder Bonus-Dungeon!`
    : `Hallo ${profile.displayName}! Noch ${
        profile.dailyTarget - profile.completedToday
      } Aufgaben bis zum Tagesziel. Wähle ein Fach oder starte den Tages-Mix!`;

  const senseiSpeech =
    previewMood === 'celebrate'
      ? `Wuff-wuff! Genau diesen Kampfgeist will ich sehen, ${profile.displayName}!`
      : previewMood === 'wink'
        ? `Zwinker! Entwickle deine Monster im Shop für mehr Leben & goldene Kronen!`
        : previewMood === 'frown'
          ? `Ein Fehler ist kein Problem – im Dojo werden wir dadurch doppelt so stark!`
          : evoInfo.senseiQuote;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. UNIFIED HERO CARD (dissolved old top bar merged cleanly here + 4 EVENLY ALIGNED ACTION BUTTONS!) */}
      <section className="mc-panel overflow-hidden">
        <div className="relative h-32 sm:h-40 w-full border-b-3 border-[#1c1915] bg-[#281f18]">
          <img
            src={STUDY_WORLD_IMG}
            alt="Sonniges Block-Lerndorf"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#18130f]/92 via-[#18130f]/45 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-extrabold text-[#ffd046] drop-shadow-[0_1px_0_#000]">
                {profile.username} · {grade}
                {profile.classLetter || ''}. Klasse
                {profile.school ? ` · ${profile.school}` : ''} · {activeGoalsCount} aktive Lernziele
              </p>
              <h1 className="font-pixel text-xl sm:text-2xl text-white drop-shadow-[0_2px_0_#000] mt-0.5">
                Hallo, {profile.displayName}!
              </h1>
            </div>
            <span className="px-2.5 py-1 bg-[#1b3a22] border-2 border-[#5be074] font-pixel text-[10px] sm:text-xs text-[#5be074]">
              {conqueredCount}/{gradeSubjects.length} Fächer besiegt
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          {/* Compact Daily Target Bar + Greeting */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-[#181512]">
              <span>Tagesziel heute</span>
              <span className="tabular-nums">
                {profile.completedToday} / {profile.dailyTarget} ({dailyPct}%)
              </span>
            </div>
            <div className="mc-slot h-4 w-full p-0.5">
              <div
                className="h-full bg-[#269c3f] transition-all duration-300"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#4b453b]">{wuschelGreeting}</p>
          </div>

          {/* 6 EVENLY ALIGNED ACTION BUTTONS (Abenteuer, Tages-Mix, Monster, Power-Ups, Erfolge, Lernziele) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                onOpenMapOverview();
              }}
              className="mc-btn mc-btn-primary w-full py-2.5 px-3 text-xs sm:text-sm justify-center"
            >
              <MapIcon className="w-4 h-4 shrink-0" />
              <span className="truncate">Abenteuer</span>
            </button>

            <button
              type="button"
              onClick={() => onStartQuickQuiz(undefined)}
              className="mc-btn mc-btn-diamond w-full py-2.5 px-3 text-xs sm:text-sm justify-center"
            >
              <Play className="w-4 h-4 shrink-0" />
              <span className="truncate">Tages-Mix</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                onOpenShop('monsters');
              }}
              className="mc-btn mc-btn-gold w-full py-2.5 px-3 text-xs sm:text-sm justify-center"
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span className="truncate">Monster</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                onOpenShop('powerups');
              }}
              className="mc-btn mc-btn-gold w-full py-2.5 px-3 text-xs sm:text-sm justify-center"
            >
              <Zap className="w-4 h-4 shrink-0" />
              <span className="truncate">Power-Ups</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                onOpenTrophies();
              }}
              className="mc-btn mc-btn-stone w-full py-2.5 px-3 text-xs sm:text-sm justify-center"
            >
              <Award className="w-4 h-4 shrink-0 text-[#c97d00]" />
              <span className="truncate">Erfolge</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                onOpenGoals();
              }}
              className="mc-btn mc-btn-stone w-full py-2.5 px-3 text-xs sm:text-sm justify-center"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span className="truncate">Lernziele</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. COMPACT 4-CARD STATS STRIP — DIRECTLY AFTER HERO & BEFORE TRAINER WUSCHEL! */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="mc-panel-dark p-3 sm:p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#d6ccb8]">
            <span>Trainer-Rang</span>
            <span className="tabular-nums text-[#4cd0ff]">{profile.xp.toLocaleString('de-DE')} XP</span>
          </div>
          <p className="font-pixel text-lg sm:text-xl text-[#4cd0ff] tabular-nums">
            Level {levelInfo.level}
          </p>
          <div className="h-2 w-full bg-[#15100c] border border-[#47382b]">
            <div className="h-full bg-[#4cd0ff]" style={{ width: `${levelInfo.progressPercent}%` }} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playBlockClick(profile.soundEnabled);
            onOpenShop('monsters');
          }}
          className="mc-panel-dark mc-card-pressable p-3 sm:p-3.5 space-y-1 text-left hover:brightness-110"
        >
          <p className="text-[11px] font-semibold text-[#d6ccb8]">Smaragde</p>
          <p className="font-pixel text-lg sm:text-xl text-[#5be074] tabular-nums flex items-center gap-1.5">
            <PixelEmeraldIcon size={18} />
            {profile.emeralds.toLocaleString('de-DE')}
          </p>
          <p className="text-[10px] font-bold text-[#ffd046]">Im Shop einlösen →</p>
        </button>

        <div className="mc-panel-dark p-3 sm:p-3.5 space-y-1">
          <div className="flex items-center justify-between gap-1">
            <p className="text-[11px] font-semibold text-[#d6ccb8]">Serie</p>
            <span className="px-1 py-0.5 bg-[#3a2815] border border-[#ff9f43] font-pixel text-[9px] text-[#ffd046]">
              {streakBonus.label} XP
            </span>
          </div>
          <p className="font-pixel text-lg sm:text-xl text-[#ff9f43] tabular-nums flex items-center gap-1.5">
            <Flame className="w-5 h-5 text-[#ff9f43] shrink-0" />
            {profile.streakDays} {profile.streakDays === 1 ? 'Tag' : 'Tage'}
          </p>
          <p className="text-[10px] text-[#d6ccb8] truncate">
            {streakBonus.nextMilestoneDays
              ? `Nächster Bonus ab ${streakBonus.nextMilestoneDays}d`
              : 'Max-Bonus aktiv!'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playBlockClick(profile.soundEnabled);
            onOpenTrophies();
          }}
          className="mc-panel-dark mc-card-pressable p-3 sm:p-3.5 space-y-1 text-left hover:brightness-110"
        >
          <p className="text-[11px] font-semibold text-[#d6ccb8]">Block-Erfolge</p>
          <p className="font-pixel text-lg sm:text-xl text-[#ffd046] tabular-nums flex items-center gap-1.5">
            <Trophy className="w-5 h-5 text-[#ffd046] shrink-0" />
            {profile.achievementIds.length}/{ACHIEVEMENTS.length}
          </p>
          <p className="text-[10px] text-[#4cd0ff] font-bold">Alle ansehen →</p>
        </button>
      </section>

      {/* 3. TRAINER WUSCHEL + TAGES-CHALLENGES (COMPACT SIDE-BY-SIDE ON DESKTOP!) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Sensei Wuschel Trainer Card */}
        <div className="lg:col-span-5 mc-panel-dark p-4 flex flex-col items-center justify-between text-center gap-2.5">
          <div className="w-full flex items-center justify-between gap-2 bg-[#1a140f] border-2 border-[#3f3227] px-2.5 py-1.5 text-[11px]">
            <span
              className="font-pixel flex items-center gap-1"
              style={{ color: evoInfo.badgeColor }}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              Trainer Wuschel
            </span>
            <span className="inline-flex items-center gap-1 font-extrabold text-[#e6dfd1]">
              <span
                className="inline-block w-3.5 h-2 border border-[#0f0c09]"
                style={{ backgroundColor: evoInfo.beltColor }}
              />
              {evoInfo.beltName}
            </span>
          </div>

          <WuschelDog
            mood={dailyDone && previewMood === 'happy' ? 'celebrate' : previewMood}
            level={levelInfo.level}
            size="md"
            soundEnabled={profile.soundEnabled}
            interactive={true}
          />

          <div className="w-full bg-[#fffdf6] border-2 border-[#181512] px-3 py-2 text-left">
            <p className="text-xs font-bold text-[#26201a] leading-snug">„{senseiSpeech}“</p>
          </div>

          <div className="w-full grid grid-cols-4 gap-1.5">
            {(
              [
                { id: 'happy', label: 'Freuen' },
                { id: 'wink', label: 'Zwinker' },
                { id: 'celebrate', label: 'Sprung' },
                { id: 'frown', label: 'Stirn' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'celebrate') playHappyBark(profile.soundEnabled);
                  else if (item.id === 'frown') playWrongSound(profile.soundEnabled);
                  else playBlockClick(profile.soundEnabled);
                  setPreviewMood(item.id);
                }}
                className={`mc-btn px-1.5 py-1.5 text-[11px] whitespace-nowrap ${
                  previewMood === item.id ? 'mc-btn-gold' : 'mc-btn-stone'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tages-Challenges */}
        <div className="lg:col-span-7 mc-panel p-4 sm:p-5 space-y-3 border-3 border-[#c97d00] flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-extrabold text-[#9c5a00] uppercase flex items-center gap-1">
                <Gift className="w-3.5 h-3.5" />
                Jeden Tag neu · Extra-Beute
              </p>
              <h2 className="font-pixel text-base sm:text-lg text-[#181512]">Tages-Challenges</h2>
            </div>
            <span className="text-xs font-bold text-[#5e5548]">
              {claimedSet.size}/{dailyChallenges.length} abgeholt
            </span>
          </div>

          <div className="space-y-2.5 flex-1">
            {dailyChallenges.map((ch) => {
              const currentVal = Math.min(ch.target, dailyStats[ch.statKey] || 0);
              const pct = Math.round((currentVal / Math.max(1, ch.target)) * 100);
              const isDone = currentVal >= ch.target;
              const isClaimed = claimedSet.has(ch.id);
              const bonusPu = ch.bonusPowerUp ? getPowerUpById(ch.bonusPowerUp) : null;

              return (
                <div
                  key={ch.id}
                  className={`p-3 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                    isClaimed
                      ? 'bg-[#e8f8eb] border-[#1c7d31]'
                      : isDone
                        ? 'bg-[#fff7dc] border-[#c97d00]'
                        : 'bg-[#fffdf7] border-[#181512]'
                  }`}
                >
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-pixel text-xs sm:text-sm text-[#181512] truncate">
                        {ch.title}
                      </h3>
                      <span className="font-pixel text-[11px] text-[#4b453b] tabular-nums shrink-0">
                        {currentVal}/{ch.target}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#4b453b]">{ch.description}</p>
                    <div className="mc-slot h-2.5 w-full p-0.5">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: isDone ? '#269c3f' : ch.accentHex,
                        }}
                      />
                    </div>
                    <p className="text-[10px] font-extrabold text-[#1c7d31] flex items-center gap-1.5 flex-wrap">
                      <span>+{ch.rewardXp} XP</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <PixelEmeraldIcon size={11} />+{ch.rewardEmeralds}
                      </span>
                      {bonusPu && <span>· +1 {bonusPu.shortName}</span>}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {isClaimed ? (
                      <span className="inline-flex items-center gap-1 py-1.5 px-2.5 bg-[#1c7d31] text-white font-pixel text-[10px] border-2 border-[#120e0a]">
                        <Check className="w-3 h-3" />
                        Abgeholt
                      </span>
                    ) : isDone ? (
                      <button
                        type="button"
                        onClick={() => {
                          playChestLootSound(profile.soundEnabled);
                          onClaimDailyChallenge(ch);
                        }}
                        className="mc-btn mc-btn-gold py-1.5 px-3 text-xs w-full sm:w-auto"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        Abholen!
                      </button>
                    ) : (
                      <span className="inline-block py-1 px-2.5 bg-[#f4ebd4] border border-[#c9bfa8] text-[#5e5548] font-bold text-[10px]">
                        Noch {ch.target - currentVal}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3b. GRADES 1–4 DEUTSCH LERNWÖRTER-WERKSTATT */}
      {grade <= 4 && (() => {
        const lwGroups = Array.isArray(profile.lernwoerterGroups)
          ? profile.lernwoerterGroups
          : [];
        const uniqueWords = new Set<string>();
        lwGroups.forEach((g) => g.words.forEach((w) => uniqueWords.add(getLernwortStatKey(w))));
        const stats = profile.lernwoerterStats || {};
        let mastered = 0;
        uniqueWords.forEach((w) => {
          const st = stats[w];
          if (st && st.correct >= 3 && st.correct / Math.max(1, st.attempts) >= 0.8) {
            mastered += 1;
          }
        });
        return (
          <section className="mc-panel overflow-hidden border-3 border-[#c97d00] bg-gradient-to-r from-[#fff8e6] via-[#fef2cf] to-[#fff8e6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-11 h-11 bg-[#c97d00] border-3 border-[#181512] flex items-center justify-center shrink-0 shadow-[0_3px_0_#181512]">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="font-pixel text-[10px] text-[#9a5c00] uppercase">
                  Deutsch · Klasse {grade} · Schuljahres-Wortschatz
                </p>
                <h2 className="font-pixel text-sm sm:text-base text-[#181512] mt-0.5">
                  Lernwörter-Werkstatt ({uniqueWords.size} Wörter · {lwGroups.length} Listen)
                </h2>
                <p className="text-xs font-bold text-[#524432] mt-0.5">
                  {lwGroups.length === 0 ? (
                    'Noch leer – lege eure Klassen-Lernwörter Wort für Wort mit Wortart-Farben an!'
                  ) : (
                    <>
                      Eigene Klassen-Listen sammeln, Audio-Diktat & Blitz-Lesen üben ·{' '}
                      <span className="text-[#1c7d31]">{mastered} sicher (★)</span>
                    </>
                  )}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  onOpenSubjectMap('lernwoerter');
                }}
                className="mc-btn mc-btn-primary px-3.5 py-2.5 text-xs sm:text-sm whitespace-nowrap"
              >
                <MapIcon className="w-4 h-4 shrink-0" />
                Karten-Zonen
              </button>
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  onOpenLernwoerter();
                }}
                className="mc-btn mc-btn-gold px-3.5 py-2.5 text-xs sm:text-sm whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                Listen & Diktat
              </button>
            </div>
          </section>
        );
      })()}

      {/* 4. COMPACT POKAL-LIGA STRIP */}
      <section className="mc-panel p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b-2 border-[#d4cbb5]">
          <div className="flex items-center gap-2.5">
            <PixelCubeBadge
              topColor={leagueBoard.cup.topColor}
              leftColor={leagueBoard.cup.leftColor}
              rightColor={leagueBoard.cup.rightColor}
              size={28}
            />
            <div>
              <h2 className="font-pixel text-base sm:text-lg text-[#181512]">
                {leagueBoard.cup.name} ({leagueBoard.cup.cupNumber}/{CUPS.length})
              </h2>
              <p className="text-xs font-semibold text-[#4b453b] tabular-nums">
                Platz {leagueBoard.currentRank} von {leagueBoard.totalPlayers} ·{' '}
                <span className={leagueBoard.inGoodZone ? 'text-[#145c23]' : 'text-[#9e1d17]'}>
                  {leagueBoard.inGoodZone ? 'Guter Bereich' : 'Aufhol-Bereich'}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              onOpenHighscore();
            }}
            className="mc-btn mc-btn-gold px-3.5 py-2 text-xs whitespace-nowrap"
          >
            <Trophy className="w-3.5 h-3.5 shrink-0" />
            Highscore öffnen
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {leagueBoard.entries.slice(0, 3).map((entry) => (
            <div
              key={entry.entryId}
              className={`p-3 border-2 border-[#1c1915] flex items-center justify-between gap-2 ${
                entry.isCurrentProfile ? 'bg-[#dcfce3]' : 'bg-[#f4efe1]'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-[#4b453b] truncate">
                  {entry.rank}. Platz{entry.isCurrentProfile ? ' · Du' : ''}
                  {entry.school ? ` · ${entry.school}` : ''}
                </p>
                <p className="font-pixel text-sm text-[#181512] truncate">{entry.username}</p>
              </div>
              <p className="font-pixel text-sm text-[#0b84b8] tabular-nums shrink-0">
                {entry.xp.toLocaleString('de-DE')} XP
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
