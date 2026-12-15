import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Flame,
  Heart,
  Layers,
  Lightbulb,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Star,
  Swords,
  Target,
  Timer,
  Trophy,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { getAchievementById } from '../data/achievements';
import {
  BIOME_TIERS,
  createDailyMixLaunchConfig,
  getEffectiveLernwoerterGroups,
  SUBJECT_WORLD_THEMES,
} from '../data/adventures';
import {
  buildQuizRound,
  getSubjectById,
  getSubjectsForGrade,
  getTopicsForGradeAndSubject,
} from '../data/curriculum';
import {
  getMobCombatProfile,
  getMonsterEffectiveMaxHp,
  getMonsterEvolutionInfo,
  getMonsterEvolutionStage,
  getPetById,
  getPowerUpById,
  getPowerUpSlotsForLevel,
  getStreakMultiplier,
  PET_CATALOG,
  POWERUP_CATALOG,
} from '../data/shop';
import {
  BattleMobEntry,
  CombatProfile,
  getLevelFromXp,
  getProfileGrade,
  getWuschelEvolution,
  LearnerProfile,
  PetId,
  PowerUpId,
  QuizLaunchConfig,
  QuizQuestion,
  SubjectId,
} from '../types';
import {
  playBlockClick,
  playBossIntroSound,
  playBowShotSound,
  playChestLootSound,
  playCorrectSound,
  playDefeatSound,
  playFinisherFanfareSound,
  playHeavyMeleeSound,
  playHintSound,
  playMagicCastSound,
  playMobHitPlayerSound,
  playMonsterCheerSound,
  playMonsterKoSound,
  playMonsterSwitchSound,
  playMonsterTapSound,
  playPowerUpSound,
  playRoundStartSound,
  playShieldBlockSound,
  playStarPopSound,
  playSwordSlashSound,
  playTimerTickSound,
  playVictorySound,
  playWaveClearSound,
  playWrongSound,
} from '../utils/sound';
import { AchievementUnlockModal } from './AchievementUnlockModal';
import { BattleAnimEvent, BattleStage3D } from './BattleStage3D';
import { KeyShardCeremonyPayload, KeyShardUnlockModal } from './KeyShardUnlockModal';
import { MinecraftMobSprite } from './MinecraftMobSprite';
import { MonsterPortraitSprite } from './MonsterPortraitSprite';
import { PixelCubeBadge, PixelEmeraldIcon } from './PixelIcons';
import { SenseiLevelUpModal } from './SenseiLevelUpModal';

function speakGermanBattleWord(word: string, slow = false): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = 'de-DE';
    utter.rate = slow ? 0.68 : 0.92;
    utter.pitch = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const deVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('de')) ||
      voices.find((v) => v.name.toLowerCase().includes('german'));
    if (deVoice) utter.voice = deVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors on unsupported browsers
  }
}

export interface QuizRoundCompletionResult {
  answers: Array<{ subjectId: SubjectId; correct: boolean }>;
  lernwortOutcomes?: Array<{ word: string; correct: boolean }>;
  earnedXp: number;
  earnedEmeralds: number;
  maxStreakInRound: number;
  nodeId?: string;
  nodeCleared: boolean;
  wasTimedWin: boolean;
  subjectConquered?: SubjectId;
  mobsDefeated: number;
  usedPowerUps: PowerUpId[];
  won: boolean;
  earnedStars: number;
}

export interface QuizRoundOutcome {
  newlyUnlockedAchievementIds: string[];
  unlockedKeyShard?: KeyShardCeremonyPayload | null;
  levelUp: { oldLevel: number; newLevel: number } | null;
}

interface QuizArenaProps {
  profile: LearnerProfile;
  config: QuizLaunchConfig;
  onExit: () => void;
  onReturnToMap?: () => void;
  onOpenShop?: () => void;
  onSelectMonster?: (monsterId: PetId) => void;
  onToggleTimerMode?: () => void;
  onAssembleKey?: (subjectId: SubjectId) => void;
  onCompleteRound: (result: QuizRoundCompletionResult) => Promise<QuizRoundOutcome>;
}

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/−/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/\./g, '')
    .replace(/,/g, '.');
}

type NumericInputKind = 'text' | 'integer' | 'signed-integer' | 'decimal' | 'signed-decimal';

function getQuestionInputKind(question: QuizQuestion): NumericInputKind {
  const ans = question.correctAnswer.trim().replace(/−/g, '-');
  if (/^\d+$/.test(ans)) return 'integer';
  if (/^-\d+$/.test(ans)) return 'signed-integer';
  if (/^\d+[.,]\d+$/.test(ans)) return 'decimal';
  if (/^-\d+[.,]\d+$/.test(ans)) return 'signed-decimal';
  return 'text';
}

function shuffleList<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const KIND_LABELS: Record<QuizQuestion['kind'], string> = {
  choice: 'Auswahl',
  boolean: 'Wahr / Falsch',
  input: 'Eingabe',
  order: 'Baukasten',
  match: 'Verbinden',
  cloze: 'Lückentext',
};

function computeEarnedStars(won: boolean, wrongCount: number): number {
  if (!won) return 0;
  if (wrongCount === 0) return 3;
  if (wrongCount === 1) return 2;
  return 1;
}

function playCombatStyleSound(combat: CombatProfile, enabled: boolean): void {
  if (combat.style === 'ranged') {
    playBowShotSound(enabled, combat.weaponKind === 'crossbow');
  } else if (combat.style === 'magic') {
    playMagicCastSound(enabled);
  } else if (combat.weaponKind === 'hammer' || combat.weaponKind === 'axe') {
    playHeavyMeleeSound(enabled);
  } else {
    playSwordSlashSound(enabled);
  }
}

export const QuizArena: React.FC<QuizArenaProps> = ({
  profile,
  config,
  onExit,
  onReturnToMap,
  onOpenShop,
  onSelectMonster,
  onToggleTimerMode,
  onAssembleKey,
  onCompleteRound,
}) => {
  const grade = getProfileGrade(profile);
  const { level } = getLevelFromXp(profile.xp);
  const senseiEvo = getWuschelEvolution(level);
  const maxLoadoutSlots = getPowerUpSlotsForLevel(level);
  const streakBonus = getStreakMultiplier(profile.streakDays || 1);

  const isDailyMix = config.mode === 'daily';
  const isBossFight = config.mode === 'miniboss' || config.mode === 'finalboss';
  const isDungeon = config.mode === 'dungeon';
  const difficulty = config.difficulty || 'easy';
  const biome = BIOME_TIERS[difficulty];

  const gradeSubjects = useMemo(() => getSubjectsForGrade(grade), [grade]);
  const effectiveLwGroups = useMemo(
    () => (grade <= 4 ? getEffectiveLernwoerterGroups(profile.lernwoerterGroups, grade) : []),
    [profile.lernwoerterGroups, grade]
  );

  // In-context Timer Mode (toggleable directly in the Pre-Battle Loadout screen!)
  const [timeLimitEnabled, setTimeLimitEnabled] = useState<boolean>(config.timeLimitEnabled);
  const secondsPerQuestion = config.secondsPerQuestion || (difficulty === 'hard' ? 18 : difficulty === 'medium' ? 22 : 25);

  // Tages-Mix subject picker ('all' = all active subjects, or any single SubjectId)
  const [dailySubjectId, setDailySubjectId] = useState<SubjectId | 'all'>(
    () => (config.mode === 'daily' && config.subjectId ? config.subjectId : 'all')
  );

  // Dynamic Tages-Mix config when the player switches between "Alle Fächer" and a single subject
  const activeDailyConfig = useMemo(() => {
    if (!isDailyMix) return null;
    return createDailyMixLaunchConfig(
      timeLimitEnabled,
      dailySubjectId === 'all' ? undefined : dailySubjectId,
      grade,
      profile.lernwoerterGroups
    );
  }, [isDailyMix, timeLimitEnabled, dailySubjectId, grade, profile.lernwoerterGroups]);

  const effectiveSubjectId: SubjectId | undefined = isDailyMix
    ? dailySubjectId === 'all'
      ? undefined
      : dailySubjectId
    : config.subjectId;

  const isLernwoerterMission = effectiveSubjectId === 'lernwoerter';

  const adventureSubjectTopics = useMemo(
    () =>
      !isDailyMix && config.subjectId && config.subjectId !== 'lernwoerter'
        ? getTopicsForGradeAndSubject(grade, config.subjectId)
        : [],
    [isDailyMix, config.subjectId, grade]
  );

  const enabledAdventureTopicIds = useMemo(
    () =>
      adventureSubjectTopics
        .filter((t) => profile.enabledTopicIds.includes(t.id))
        .map((t) => t.id),
    [adventureSubjectTopics, profile.enabledTopicIds]
  );

  // Adventure Mode content source: 'goals' (active Lernziele of this subject), 'single' (1 topic), or 'all' (all topics mixed)
  const [adventureContentMode, setAdventureContentMode] = useState<'goals' | 'single' | 'all'>(() => {
    if (config.topicId && adventureSubjectTopics.some((t) => t.id === config.topicId)) {
      return 'single';
    }
    return enabledAdventureTopicIds.length > 0 ? 'goals' : 'all';
  });

  const [selectedAdventureTopicId, setSelectedAdventureTopicId] = useState<string>(
    () => config.topicId || enabledAdventureTopicIds[0] || adventureSubjectTopics[0]?.id || ''
  );

  const worldTheme = effectiveSubjectId ? SUBJECT_WORLD_THEMES[effectiveSubjectId] : null;
  const accentHex = worldTheme?.accentHex || '#269c3f';
  const effectiveTitle = activeDailyConfig ? activeDailyConfig.title : config.title;
  const effectiveSubtitle = activeDailyConfig ? activeDailyConfig.subtitle : config.subtitle;
  const effectiveDescription = activeDailyConfig
    ? activeDailyConfig.description
    : config.description;

  const handleToggleTimerInLoadout = () => {
    playBlockClick(profile.soundEnabled);
    setTimeLimitEnabled((prev) => !prev);
    onToggleTimerMode?.();
  };

  // Track all scheduled timers cleanly so unmount never leaks
  const timeoutsRef = useRef<number[]>([]);
  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Ensure we always have a biome-matched horde wave
  const initialWave: BattleMobEntry[] = useMemo(() => {
    const sourceWave = activeDailyConfig?.mobWave || config.mobWave;
    if (sourceWave && sourceWave.length > 0) {
      return sourceWave;
    }
    return [
      {
        mob: config.bossMob || 'creeper',
        name: config.bossName || 'Abenteuer-Creeper',
        hp: Math.max(3, Math.min(config.questionCount, 5)),
        isBoss: isBossFight,
        xpReward: isBossFight ? 30 : 15,
        toughness: isBossFight ? 'boss' : 'normal',
      },
    ];
  }, [activeDailyConfig, config.mobWave, config.bossMob, config.bossName, config.questionCount, isBossFight]);

  const totalWaveHp = useMemo(
    () => initialWave.reduce((sum, m) => sum + m.hp, 0),
    [initialWave]
  );

  const maxSquadSize =
    config.maxSquadSize ??
    (difficulty === 'hard' || config.mode === 'finalboss'
      ? 3
      : difficulty === 'medium' || initialWave.length >= 2
        ? 2
        : 1);

  const isKoMode =
    Boolean(config.enableMonsterKo) || difficulty === 'hard' || config.mode === 'finalboss';

  const ownedMonsterIds = useMemo<PetId[]>(() => {
    const set = new Set<PetId>(['bee']);
    for (const id of profile.ownedPetIds || []) {
      if (id && id !== 'none') set.add(id);
    }
    return Array.from(set);
  }, [profile.ownedPetIds]);

  const ownedMonsters = useMemo(
    () => PET_CATALOG.filter((m) => ownedMonsterIds.includes(m.id)),
    [ownedMonsterIds]
  );

  const nextLockedMonster = useMemo(
    () => PET_CATALOG.find((m) => !ownedMonsterIds.includes(m.id)) || null,
    [ownedMonsterIds]
  );

  const getMaxHpFor = useCallback(
    (id: PetId) => getMonsterEffectiveMaxHp(profile, id),
    [profile]
  );

  const [selectedSquadIds, setSelectedSquadIds] = useState<PetId[]>(() => {
    const lead: PetId =
      profile.activePetId &&
      profile.activePetId !== 'none' &&
      ownedMonsterIds.includes(profile.activePetId)
        ? profile.activePetId
        : ownedMonsterIds[0] || 'bee';
    const squad: PetId[] = [lead];
    for (const id of ownedMonsterIds) {
      if (squad.length >= maxSquadSize) break;
      if (!squad.includes(id)) squad.push(id);
    }
    return squad;
  });

  const [previewMonsterId, setPreviewMonsterId] = useState<PetId>(() => selectedSquadIds[0] || 'bee');
  const [activeSquadIdx, setActiveSquadIdx] = useState(0);
  const [squadHp, setSquadHp] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    selectedSquadIds.forEach((id) => {
      map[id] = getMonsterEffectiveMaxHp(profile, id);
    });
    return map;
  });
  const [koMonsterIds, setKoMonsterIds] = useState<PetId[]>([]);
  const [switchingKo, setSwitchingKo] = useState(false);

  const activeMonsterId: PetId =
    selectedSquadIds[activeSquadIdx] || selectedSquadIds[0] || 'bee';
  const activeMonster = getPetById(activeMonsterId);
  const activeMonsterMaxHp = getMaxHpFor(activeMonsterId);
  const activeMonsterEvoStage = getMonsterEvolutionStage(profile, activeMonsterId);
  const activeMonsterEvoInfo = getMonsterEvolutionInfo(profile, activeMonsterId);
  const activeMonsterHp = squadHp[activeMonsterId] ?? activeMonsterMaxHp;

  const previewMonster = getPetById(previewMonsterId);
  const previewEvoStage = getMonsterEvolutionStage(profile, previewMonsterId);
  const previewEvoInfo = getMonsterEvolutionInfo(profile, previewMonsterId);
  const previewMaxHp = getMaxHpFor(previewMonsterId);

  const livingSquadCount = selectedSquadIds.filter(
    (id) => !koMonsterIds.includes(id) && (squadHp[id] ?? getMaxHpFor(id)) > 0
  ).length;

  // Quiz Phase: 'loadout' -> 'battle' -> 'victory' | 'defeat'
  const [phase, setPhase] = useState<'loadout' | 'battle' | 'victory' | 'defeat'>('loadout');
  const [selectedLoadout, setSelectedLoadout] = useState<PowerUpId[]>([]);
  const [usedPowerUps, setUsedPowerUps] = useState<PowerUpId[]>([]);

  const buildRoundForSelection = useCallback(
    (count: number, excludePrompts?: string[]): QuizQuestion[] => {
      if (isDailyMix) {
        if (dailySubjectId === 'all') {
          return buildQuizRound({
            grade,
            subjectId: undefined,
            topicId: undefined,
            allowedTopicIds: profile.enabledTopicIds,
            difficulty: config.difficulty,
            enabledTopicIds: profile.enabledTopicIds,
            count,
            excludePrompts,
          });
        }
        if (dailySubjectId === 'lernwoerter') {
          return buildQuizRound({
            grade,
            subjectId: 'lernwoerter',
            difficulty: config.difficulty,
            count,
            excludePrompts,
            lernwortWords: activeDailyConfig?.lernwortWords,
            lernwortTaskType: 'mixed',
            lernwortGroupTitle: 'Alle aktiven Lernwörter',
          });
        }
        const singleTopics = getTopicsForGradeAndSubject(grade, dailySubjectId);
        const enabledForSingle = singleTopics
          .filter((t) => profile.enabledTopicIds.includes(t.id))
          .map((t) => t.id);
        return buildQuizRound({
          grade,
          subjectId: dailySubjectId,
          topicId: undefined,
          allowedTopicIds: enabledForSingle.length > 0 ? enabledForSingle : undefined,
          difficulty: config.difficulty,
          enabledTopicIds: profile.enabledTopicIds,
          count,
          excludePrompts,
        });
      }

      if (config.subjectId === 'lernwoerter') {
        return buildQuizRound({
          grade,
          subjectId: 'lernwoerter',
          topicId: config.topicId,
          difficulty: config.difficulty,
          enabledTopicIds: profile.enabledTopicIds,
          count,
          excludePrompts,
          lernwortWords: config.lernwortWords,
          lernwortTaskType: config.lernwortTaskType,
          lernwortGroupTitle: config.lernwortGroupTitle,
        });
      }

      if (adventureContentMode === 'single' && selectedAdventureTopicId) {
        return buildQuizRound({
          grade,
          subjectId: config.subjectId,
          topicId: selectedAdventureTopicId,
          allowedTopicIds: [selectedAdventureTopicId],
          difficulty: config.difficulty,
          enabledTopicIds: profile.enabledTopicIds,
          count,
          excludePrompts,
        });
      }

      if (adventureContentMode === 'goals' && enabledAdventureTopicIds.length > 0) {
        return buildQuizRound({
          grade,
          subjectId: config.subjectId,
          topicId: undefined,
          allowedTopicIds: enabledAdventureTopicIds,
          difficulty: config.difficulty,
          enabledTopicIds: profile.enabledTopicIds,
          count,
          excludePrompts,
        });
      }

      return buildQuizRound({
        grade,
        subjectId: config.subjectId,
        topicId: undefined,
        allowedTopicIds: undefined,
        difficulty: config.difficulty,
        enabledTopicIds: profile.enabledTopicIds,
        count,
        excludePrompts,
      });
    },
    [
      isDailyMix,
      dailySubjectId,
      grade,
      profile.enabledTopicIds,
      config.difficulty,
      config.subjectId,
      config.topicId,
      config.lernwortWords,
      config.lernwortTaskType,
      config.lernwortGroupTitle,
      activeDailyConfig,
      adventureContentMode,
      selectedAdventureTopicId,
      enabledAdventureTopicIds,
    ]
  );

  // Questions (grade-aware + Lernwörter task-aware + dynamic content selection + generous buffer)
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    buildRoundForSelection(Math.max(config.questionCount + 6, totalWaveHp + 6))
  );

  // Battle State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [waveIndex, setWaveIndex] = useState(0);
  const [mobHp, setMobHp] = useState(initialWave[0]?.hp || 3);
  const [mobsDefeated, setMobsDefeated] = useState(0);
  const [mobKillXpEarned, setMobKillXpEarned] = useState(0);
  const [shieldActive, setShieldActive] = useState(false);
  const [emeraldRushActive, setEmeraldRushActive] = useState(false);
  const [timerFrozen, setTimerFrozen] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([]);
  const [battleBanner, setBattleBanner] = useState<string | null>(null);
  const [finisherActive, setFinisherActive] = useState(false);
  const [battleEvent, setBattleEvent] = useState<BattleAnimEvent>({ nonce: 0, kind: 'idle' });

  // Staged Choreography Lock: highlights answer immediately -> 420ms eye shift -> triggers 3D strike!
  const [combatBusy, setCombatBusy] = useState(false);
  const [pendingVerdict, setPendingVerdict] = useState<'correct' | 'wrong' | null>(null);

  // Answer State per question
  const [inputValue, setInputValue] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [visualViewportBox, setVisualViewportBox] = useState<{
    height: number;
    offsetTop: number;
  } | null>(null);
  const baseViewportHeightRef = useRef<number>(
    typeof window !== 'undefined' ? window.innerHeight : 800
  );
  const isCoarsePointer = useMemo(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(pointer: coarse)').matches;
  }, []);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [hintShown, setHintShown] = useState(false);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong' | 'timeout'>('none');

  // 'order' state
  const [orderPool, setOrderPool] = useState<Array<{ id: number; text: string }>>([]);
  const [orderBuilt, setOrderBuilt] = useState<Array<{ id: number; text: string }>>([]);

  // 'match' state
  const [matchLeftSelected, setMatchLeftSelected] = useState<string | null>(null);
  const [matchRightShuffled, setMatchRightShuffled] = useState<string[]>([]);
  const [matchedLefts, setMatchedLefts] = useState<string[]>([]);
  const [matchWrongFlash, setMatchWrongFlash] = useState<string | null>(null);
  const [matchMistakes, setMatchMistakes] = useState(0);

  // Scoring & Results
  const [roundStreak, setRoundStreak] = useState(0);
  const [maxRoundStreak, setMaxRoundStreak] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [earnedEmeralds, setEarnedEmeralds] = useState(0);
  const [answersLog, setAnswersLog] = useState<Array<{ subjectId: SubjectId; correct: boolean }>>(
    []
  );
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [ceremonyStage, setCeremonyStage] = useState<
    'none' | 'achievements' | 'keyshard' | 'levelup' | 'summary'
  >('none');
  const [achievementQueue, setAchievementQueue] = useState<string[]>([]);
  const [achievementQueueIdx, setAchievementQueueIdx] = useState(0);
  const [pendingKeyShard, setPendingKeyShard] = useState<KeyShardCeremonyPayload | null>(null);
  const [pendingLevelUp, setPendingLevelUp] = useState<{ oldLevel: number; newLevel: number } | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(secondsPerQuestion);
  const [roundSaved, setRoundSaved] = useState(false);
  const [finalSummaryXp, setFinalSummaryXp] = useState(0);
  const [finalSummaryEmeralds, setFinalSummaryEmeralds] = useState(0);
  const [finalEarnedStars, setFinalEarnedStars] = useState(0);
  const [revealedStars, setRevealedStars] = useState(0);

  const lernwortOutcomesRef = useRef<Array<{ word: string; correct: boolean }>>([]);
  const timerRef = useRef<number | null>(null);
  const currentQuestion = questions[currentIndex] || questions[0];
  const activeMob = initialWave[Math.min(waveIndex, initialWave.length - 1)];
  const activeMobCombat = getMobCombatProfile(activeMob.mob);

  const triggerAnim = useCallback((kind: BattleAnimEvent['kind']) => {
    setBattleEvent((prev) => ({ nonce: prev.nonce + 1, kind }));
  }, []);

  const flashBanner = useCallback(
    (text: string, duration = 2100) => {
      setBattleBanner(text);
      schedule(() => {
        setBattleBanner((curr) => (curr === text ? null : curr));
      }, duration);
    },
    [schedule]
  );

  // Track mobile virtual keyboard via visualViewport so the 3D battle arena stays visible above the keyboard
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncViewport = () => {
      const vv = window.visualViewport;
      const height = vv ? Math.round(vv.height) : window.innerHeight;
      const offsetTop = vv ? Math.max(0, Math.round(vv.offsetTop)) : 0;
      if (!inputFocused && height > baseViewportHeightRef.current - 40) {
        baseViewportHeightRef.current = Math.max(baseViewportHeightRef.current, height);
      }
      setVisualViewportBox({ height, offsetTop });
    };
    const handleOrientationChange = () => {
      baseViewportHeightRef.current = window.innerHeight;
      syncViewport();
    };
    syncViewport();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', handleOrientationChange);
    return () => {
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, [inputFocused]);

  // Reset question sub-state whenever currentIndex changes
  useEffect(() => {
    if (!currentQuestion) return;
    setSelectedChoice(null);
    setInputFocused(false);
    setInputValue('');
    setHintShown(false);
    setFeedback('none');
    setCombatBusy(false);
    setPendingVerdict(null);
    setEliminatedOptions([]);
    setTimerFrozen(false);
    setSecondsLeft(secondsPerQuestion);

    if (currentQuestion.kind === 'order' && currentQuestion.orderTokens) {
      const indexed = currentQuestion.orderTokens.map((text, idx) => ({ id: idx, text }));
      let shuffled = shuffleList(indexed);
      if (
        shuffled.length > 1 &&
        shuffled.every((item, i) => item.text === currentQuestion.orderTokens![i])
      ) {
        [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
      }
      setOrderPool(shuffled);
      setOrderBuilt([]);
    }

    if (currentQuestion.kind === 'match' && currentQuestion.matchPairs) {
      setMatchLeftSelected(null);
      setMatchedLefts([]);
      setMatchWrongFlash(null);
      setMatchMistakes(0);
      setMatchRightShuffled(shuffleList(currentQuestion.matchPairs.map((p) => p.right)));
    }
  }, [currentIndex, currentQuestion, secondsPerQuestion]);

  // Auto-read aloud Lernwörter typing dictation tasks once when entering the question
  useEffect(() => {
    if (
      phase === 'battle' &&
      profile.soundEnabled &&
      currentQuestion?.kind === 'input' &&
      currentQuestion.speakWord
    ) {
      const id = window.setTimeout(() => {
        speakGermanBattleWord(currentQuestion.speakWord!, false);
      }, 280);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [phase, currentIndex, currentQuestion, profile.soundEnabled]);

  // Play Victory/Defeat sound & Sequential 3-Star Pop ONLY once the summary screen is actually visible (after Achievements & Level-Up)!
  useEffect(() => {
    if (ceremonyStage !== 'summary' || (phase !== 'victory' && phase !== 'defeat')) {
      setRevealedStars(0);
      return;
    }

    if (phase === 'victory') {
      if (isDungeon) {
        playChestLootSound(profile.soundEnabled);
      } else {
        playVictorySound(profile.soundEnabled);
      }
      if (finalEarnedStars > 0) {
        setRevealedStars(0);
        for (let s = 1; s <= finalEarnedStars; s++) {
          const starNumber = Math.min(3, Math.max(1, s)) as 1 | 2 | 3;
          schedule(() => {
            setRevealedStars(starNumber);
            playStarPopSound(profile.soundEnabled, starNumber);
          }, 340 * starNumber);
        }
      }
    } else {
      setRevealedStars(0);
      playDefeatSound(profile.soundEnabled);
    }
  }, [ceremonyStage, phase, finalEarnedStars, isDungeon, profile.soundEnabled, schedule]);

  // Owned Power-Ups available in Inventory
  const ownedPowerUps = useMemo(() => {
    const inv = profile.inventory || {};
    return POWERUP_CATALOG.filter((p) => (inv[p.id] || 0) > 0).map((p) => ({
      def: p,
      stock: inv[p.id] || 0,
    }));
  }, [profile.inventory]);

  const toggleLoadoutItem = (id: PowerUpId) => {
    playBlockClick(profile.soundEnabled);
    setSelectedLoadout((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= maxLoadoutSlots) return prev;
      return [...prev, id];
    });
  };

  const handleToggleSquadMonster = (monsterId: PetId) => {
    playBlockClick(profile.soundEnabled);
    setPreviewMonsterId(monsterId);
    if (maxSquadSize <= 1) {
      setSelectedSquadIds([monsterId]);
      onSelectMonster?.(monsterId);
      return;
    }
    setSelectedSquadIds((prev) => {
      let next: PetId[];
      if (prev.includes(monsterId)) {
        if (prev.length <= 1) return prev;
        next = prev.filter((id) => id !== monsterId);
      } else if (prev.length < maxSquadSize) {
        next = [...prev, monsterId];
      } else {
        next = [...prev.slice(0, maxSquadSize - 1), monsterId];
      }
      onSelectMonster?.(next[0]);
      return next;
    });
  };

  const handleStartBattle = () => {
    const freshQuestions = buildRoundForSelection(
      Math.max(config.questionCount + 6, totalWaveHp + 6)
    );
    setQuestions(freshQuestions);
    setCurrentIndex(0);
    setWaveIndex(0);
    setMobHp(initialWave[0]?.hp || 3);

    const freshHp: Record<string, number> = {};
    selectedSquadIds.forEach((id) => {
      freshHp[id] = getMaxHpFor(id);
    });
    setSquadHp(freshHp);
    setKoMonsterIds([]);
    setActiveSquadIdx(0);
    setSwitchingKo(false);
    setMobKillXpEarned(0);
    setSecondsLeft(secondsPerQuestion);

    if (isBossFight) {
      playBossIntroSound(profile.soundEnabled);
    } else {
      playRoundStartSound(profile.soundEnabled);
    }
    const leadMonster = getPetById(selectedSquadIds[0] || 'bee');
    const firstMob = initialWave[0] || activeMob;
    setPhase('battle');
    flashBanner(`${leadMonster.name}, los! ${firstMob.name} erscheint!`);
  };

  const handleManualSwitchMonster = (targetIdx: number) => {
    if (phase !== 'battle' || finisherActive || switchingKo || combatBusy) return;
    if (targetIdx === activeSquadIdx) return;
    const targetId = selectedSquadIds[targetIdx];
    if (!targetId || koMonsterIds.includes(targetId)) return;
    const hp = squadHp[targetId] ?? getMaxHpFor(targetId);
    if (hp <= 0) return;

    const targetMonster = getPetById(targetId);
    setActiveSquadIdx(targetIdx);
    playMonsterSwitchSound(profile.soundEnabled);
    triggerAnim('monster_swap');
    flashBanner(`${targetMonster.name} springt rein! (${targetMonster.combat.weaponName})`);
  };

  const finalizeBattle = useCallback(
    async (
      won: boolean,
      finalAnswers: Array<{ subjectId: SubjectId; correct: boolean }>,
      finalBaseXp: number,
      finalBaseEmeralds: number,
      finalMaxStreak: number,
      finalMobsDefeated: number,
      finalUsedPowerUps: PowerUpId[]
    ) => {
      if (roundSaved) return;
      setRoundSaved(true);

      const wrongCount = finalAnswers.filter((a) => !a.correct).length;
      const stars = computeEarnedStars(won, wrongCount);
      const starBonusXp = stars === 3 ? 25 : stars === 2 ? 10 : 0;

      const bonusXp = won ? config.rewardBonusXp + starBonusXp : 0;
      const bonusEmeralds = won ? config.rewardBonusEmeralds : 0;
      const timerMultiplier = won && timeLimitEnabled ? 1.5 : 1.0;
      const rushMultiplier = emeraldRushActive ? 1.5 : 1.0;
      const streakMult = streakBonus.multiplier;

      const totalXp = Math.round(
        (finalBaseXp + bonusXp) * timerMultiplier * streakMult * (emeraldRushActive ? 1.25 : 1)
      );
      const totalEmeralds = Math.round(
        (finalBaseEmeralds + bonusEmeralds) * timerMultiplier * rushMultiplier
      );

      setFinalSummaryXp(totalXp);
      setFinalSummaryEmeralds(totalEmeralds);
      setFinalEarnedStars(stars);

      if (won) {
        triggerAnim('victory');
      }

      const outcome = await onCompleteRound({
        answers: finalAnswers,
        lernwortOutcomes:
          lernwortOutcomesRef.current.length > 0 ? [...lernwortOutcomesRef.current] : undefined,
        earnedXp: totalXp,
        earnedEmeralds: totalEmeralds,
        maxStreakInRound: finalMaxStreak,
        nodeId: config.nodeId,
        nodeCleared: won,
        wasTimedWin: won && timeLimitEnabled,
        subjectConquered:
          won && config.mode === 'finalboss' && config.subjectId ? config.subjectId : undefined,
        mobsDefeated: finalMobsDefeated,
        usedPowerUps: finalUsedPowerUps,
        won,
        earnedStars: stars,
      });

      const unlocked = outcome.newlyUnlockedAchievementIds || [];
      const unlockedShard = outcome.unlockedKeyShard || null;
      setNewAchievements(unlocked);
      setAchievementQueue(unlocked);
      setAchievementQueueIdx(0);
      setPendingKeyShard(unlockedShard);
      setPendingLevelUp(outcome.levelUp || null);
      setFinisherActive(false);
      setPhase(won ? 'victory' : 'defeat');

      // STRICT NON-OVERLAPPING ORDER: 1. Achievements -> 2. Key Shard -> 3. Level-Up -> 4. Victory/Defeat Summary!
      if (unlocked.length > 0) {
        setCeremonyStage('achievements');
      } else if (unlockedShard) {
        setCeremonyStage('keyshard');
      } else if (outcome.levelUp) {
        setCeremonyStage('levelup');
      } else {
        setCeremonyStage('summary');
      }
    },
    [
      roundSaved,
      config,
      timeLimitEnabled,
      emeraldRushActive,
      streakBonus.multiplier,
      onCompleteRound,
      triggerAnim,
    ]
  );

  // Deal damage to active mob + immediate Horde Mob Kill XP!
  const damageMob = useCallback(
    (
      dmg: number,
      animKind: BattleAnimEvent['kind'],
      nextAnswersLog: Array<{ subjectId: SubjectId; correct: boolean }>,
      nextXp: number,
      nextEmeralds: number,
      nextMaxStreak: number,
      nextUsedPowerUps: PowerUpId[]
    ) => {
      const remaining = Math.max(0, mobHp - dmg);
      setMobHp(remaining);

      if (remaining <= 0) {
        const totalDefeated = mobsDefeated + 1;
        const killXp = activeMob.xpReward ?? (activeMob.isBoss ? 30 : activeMob.toughness === 'robust' ? 20 : 12);
        const totalXpWithKill = nextXp + killXp;
        setMobsDefeated(totalDefeated);
        setMobKillXpEarned((prev) => prev + killXp);
        setEarnedXp(totalXpWithKill);

        if (waveIndex + 1 < initialWave.length) {
          // Intermediate horde mob defeated -> award XP + optional celebratory cheer + next mob spawns!
          triggerAnim(animKind);
          playWaveClearSound(profile.soundEnabled);
          const nextIdx = waveIndex + 1;
          const nextMob = initialWave[nextIdx];

          if (!isKoMode) {
            setSquadHp((prev) => {
              const updated = { ...prev };
              selectedSquadIds.forEach((id) => {
                if ((updated[id] ?? 0) <= 0) updated[id] = 1;
              });
              return updated;
            });
          }

          flashBanner(`+${killXp} XP · ${activeMob.name} besiegt! Nächster: ${nextMob.name}!`, 2400);

          // Expressive monster cheer after felling a tough/boss wave mob!
          if (activeMob.toughness === 'robust' || activeMob.isBoss) {
            schedule(() => {
              triggerAnim('monster_cheer');
              playMonsterCheerSound(profile.soundEnabled);
            }, 340);
          }

          schedule(() => {
            setWaveIndex(nextIdx);
            setMobHp(nextMob.hp);
            if (nextMob.isBoss) {
              playBossIntroSound(profile.soundEnabled);
            }
          }, 760);
        } else {
          // FINAL MOB DEFEATED -> EPIC 3D TODESSTOSS FINISHER + HEROIC MUSIC!
          setFinisherActive(true);
          triggerAnim('finisher');
          playFinisherFanfareSound(profile.soundEnabled);
          setBattleBanner(`TODESSTOSS! +${killXp} XP · ${activeMob.name} zerschmettert!`);
          schedule(() => {
            void finalizeBattle(
              true,
              nextAnswersLog,
              totalXpWithKill,
              nextEmeralds,
              nextMaxStreak,
              totalDefeated,
              nextUsedPowerUps
            );
          }, 2000);
        }
      } else {
        triggerAnim(animKind);
      }
    },
    [
      mobHp,
      mobsDefeated,
      activeMob,
      waveIndex,
      initialWave,
      isKoMode,
      selectedSquadIds,
      profile.soundEnabled,
      triggerAnim,
      flashBanner,
      schedule,
      finalizeBattle,
    ]
  );

  const handleCorrectOutcome = useCallback(() => {
    const nextStreak = roundStreak + 1;
    const nextMax = Math.max(maxRoundStreak, nextStreak);
    const diffBaseXp = difficulty === 'hard' ? 28 : difficulty === 'medium' ? 22 : 16;
    const streakExtra = nextStreak >= 3 ? 6 : 0;
    const gainXp = diffBaseXp + streakExtra;
    const gainEmeralds = difficulty === 'hard' ? 16 : difficulty === 'medium' ? 12 : 9;

    const nextXp = earnedXp + gainXp;
    const nextEmeralds = earnedEmeralds + gainEmeralds;
    const nextLog = [...answersLog, { subjectId: currentQuestion.subjectId, correct: true }];
    if (currentQuestion.lernwortTarget) {
      lernwortOutcomesRef.current.push({ word: currentQuestion.lernwortTarget, correct: true });
    }

    setRoundStreak(nextStreak);
    setMaxRoundStreak(nextMax);
    setEarnedXp(nextXp);
    setEarnedEmeralds(nextEmeralds);
    setAnswersLog(nextLog);
    setFeedback('correct');
    setCombatBusy(false);

    const willFinishFinalMob = mobHp - 1 <= 0 && waveIndex + 1 >= initialWave.length;
    if (!willFinishFinalMob) {
      playCombatStyleSound(activeMonster.combat, profile.soundEnabled);
      playCorrectSound(profile.soundEnabled, nextStreak);
      flashBanner(
        `${activeMonster.name}: ${activeMonster.combat.attackName}! -1 HP!`
      );
    }

    damageMob(1, 'player_attack', nextLog, nextXp, nextEmeralds, nextMax, usedPowerUps);
  }, [
    roundStreak,
    maxRoundStreak,
    difficulty,
    earnedXp,
    earnedEmeralds,
    answersLog,
    currentQuestion.subjectId,
    profile.soundEnabled,
    activeMonster,
    mobHp,
    waveIndex,
    initialWave.length,
    damageMob,
    usedPowerUps,
    flashBanner,
  ]);

  const handleWrongOutcome = useCallback(
    (isTimeout: boolean) => {
      const nextLog = [...answersLog, { subjectId: currentQuestion.subjectId, correct: false }];
      if (currentQuestion.lernwortTarget) {
        lernwortOutcomesRef.current.push({ word: currentQuestion.lernwortTarget, correct: false });
      }
      setRoundStreak(0);
      setAnswersLog(nextLog);
      setFeedback(isTimeout ? 'timeout' : 'wrong');
      setCombatBusy(false);

      if (shieldActive) {
        setShieldActive(false);
        playShieldBlockSound(profile.soundEnabled);
        triggerAnim('shield_block');
        flashBanner(`Eis-Schild blockt ${activeMobCombat.attackName}! Kein Leben verloren!`);
        return;
      }

      playWrongSound(profile.soundEnabled);
      playCombatStyleSound(activeMobCombat, profile.soundEnabled);
      playMobHitPlayerSound(profile.soundEnabled);

      const nextHp = Math.max(0, activeMonsterHp - 1);
      const nextSquadHp: Record<string, number> = {
        ...squadHp,
        [activeMonsterId]: nextHp,
      };
      setSquadHp(nextSquadHp);

      if (nextHp > 0) {
        triggerAnim('mob_attack');
        // Expressive monster frown shortly after taking a hit!
        schedule(() => {
          triggerAnim('monster_frown');
        }, 520);
        flashBanner(
          isTimeout
            ? `Zeit um! ${activeMob.name} trifft ${activeMonster.name}!`
            : `${activeMob.name} kontert mit ${activeMobCombat.attackName} (${nextHp}/${activeMonsterMaxHp} HP)!`
        );
        return;
      }

      // Active Monster reached 0 HP!
      const nextKoIds = isKoMode ? [...koMonsterIds, activeMonsterId] : koMonsterIds;
      if (isKoMode) {
        setKoMonsterIds(nextKoIds);
        playMonsterKoSound(profile.soundEnabled);
        triggerAnim('monster_ko');
        flashBanner(`${activeMonster.name} ist K.O. und scheidet aus!`);
      } else {
        triggerAnim('mob_attack');
      }

      const nextAliveIdx = selectedSquadIds.findIndex(
        (id) =>
          id !== activeMonsterId &&
          !nextKoIds.includes(id) &&
          (nextSquadHp[id] ?? getMaxHpFor(id)) > 0
      );

      if (nextAliveIdx !== -1) {
        const replacement = getPetById(selectedSquadIds[nextAliveIdx]);
        setSwitchingKo(true);
        if (!isKoMode) {
          flashBanner(`${activeMonster.name} macht Pause! ${replacement.name} übernimmt!`);
        }
        schedule(() => {
          setActiveSquadIdx(nextAliveIdx);
          setSwitchingKo(false);
          playMonsterSwitchSound(profile.soundEnabled);
          triggerAnim('monster_swap');
          flashBanner(`${replacement.name} springt rein!`);
        }, isKoMode ? 960 : 680);
      } else {
        schedule(() => {
          void finalizeBattle(
            false,
            nextLog,
            earnedXp,
            earnedEmeralds,
            maxRoundStreak,
            mobsDefeated,
            usedPowerUps
          );
        }, isKoMode ? 1050 : 850);
      }
    },
    [
      answersLog,
      currentQuestion.subjectId,
      shieldActive,
      profile.soundEnabled,
      activeMobCombat,
      activeMonsterHp,
      activeMonsterMaxHp,
      squadHp,
      activeMonsterId,
      activeMonster,
      activeMob.name,
      isKoMode,
      koMonsterIds,
      selectedSquadIds,
      getMaxHpFor,
      earnedXp,
      earnedEmeralds,
      maxRoundStreak,
      mobsDefeated,
      usedPowerUps,
      triggerAnim,
      flashBanner,
      schedule,
      finalizeBattle,
    ]
  );

  // Staged Choreography Trigger: immediate highlight -> 420ms pause for eyes to move to 3D arena -> attack!
  const dispatchChoreographedOutcome = useCallback(
    (isCorrect: boolean) => {
      setCombatBusy(true);
      setPendingVerdict(isCorrect ? 'correct' : 'wrong');
      playBlockClick(profile.soundEnabled);
      schedule(() => {
        if (isCorrect) {
          handleCorrectOutcome();
        } else {
          handleWrongOutcome(false);
        }
      }, 420);
    },
    [profile.soundEnabled, schedule, handleCorrectOutcome, handleWrongOutcome]
  );

  // Countdown Timer (only in battle phase when timer enabled and not frozen/busy)
  useEffect(() => {
    if (
      phase !== 'battle' ||
      !timeLimitEnabled ||
      feedback !== 'none' ||
      combatBusy ||
      timerFrozen
    ) {
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          handleWrongOutcome(true);
          return 0;
        }
        if (prev <= 6) {
          playTimerTickSound(profile.soundEnabled);
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [phase, timeLimitEnabled, feedback, combatBusy, timerFrozen, handleWrongOutcome, profile.soundEnabled]);

  const submitSimpleAnswer = (rawAnswer: string) => {
    if (feedback !== 'none' || combatBusy || phase !== 'battle') return;
    setSelectedChoice(rawAnswer);

    let isCorrect: boolean;
    if (currentQuestion.caseSensitive) {
      const exactAccepted = [
        currentQuestion.correctAnswer.trim(),
        ...(currentQuestion.acceptedAnswers || []).map((a) => a.trim()),
      ];
      isCorrect = exactAccepted.includes(rawAnswer.trim());
    } else {
      const accepted = [
        normalizeAnswer(currentQuestion.correctAnswer),
        ...(currentQuestion.acceptedAnswers || []).map(normalizeAnswer),
      ];
      isCorrect = accepted.includes(normalizeAnswer(rawAnswer));
    }
    dispatchChoreographedOutcome(isCorrect);
  };

  const submitOrderAnswer = () => {
    if (feedback !== 'none' || combatBusy || phase !== 'battle' || !currentQuestion.orderTokens) return;
    const builtStr = orderBuilt.map((b) => b.text).join(' | ');
    const targetStr = currentQuestion.orderTokens.join(' | ');
    dispatchChoreographedOutcome(builtStr === targetStr);
  };

  const handleMatchRightPick = (rightText: string) => {
    if (feedback !== 'none' || combatBusy || !matchLeftSelected || !currentQuestion.matchPairs) return;
    const pair = currentQuestion.matchPairs.find((p) => p.left === matchLeftSelected);
    if (!pair) return;

    if (pair.right === rightText) {
      playBlockClick(profile.soundEnabled);
      const nextMatched = [...matchedLefts, pair.left];
      setMatchedLefts(nextMatched);
      setMatchLeftSelected(null);
      setMatchWrongFlash(null);

      if (nextMatched.length >= currentQuestion.matchPairs.length) {
        dispatchChoreographedOutcome(true);
      }
    } else {
      playWrongSound(profile.soundEnabled);
      setMatchWrongFlash(rightText);
      const nextMistakes = matchMistakes + 1;
      setMatchMistakes(nextMistakes);
      schedule(() => setMatchWrongFlash(null), 460);
      if (nextMistakes >= 2) {
        dispatchChoreographedOutcome(false);
      }
    }
  };

  const handleUsePowerUp = (id: PowerUpId) => {
    if (phase !== 'battle' || usedPowerUps.includes(id) || combatBusy) return;
    const nextUsed = [...usedPowerUps, id];
    setUsedPowerUps(nextUsed);
    playPowerUpSound(profile.soundEnabled);

    if (id === 'heal_potion') {
      setSquadHp((prev) => ({
        ...prev,
        [activeMonsterId]: Math.min(
          activeMonsterMaxHp,
          (prev[activeMonsterId] ?? activeMonsterMaxHp) + 1
        ),
      }));
      triggerAnim('heal');
      flashBanner(`Heiltrank! ${activeMonster.name} +1 ❤️!`);
    } else if (id === 'ice_shield') {
      setShieldActive(true);
      triggerAnim('shield_block');
      flashBanner('Eis-Schild aktiv! Nächster Treffer geblockt!');
    } else if (id === 'time_crystal') {
      setTimerFrozen(true);
      setSecondsLeft((s) => s + 15);
      flashBanner('Zeit-Kristall! Timer +15s eingefroren!');
    } else if (id === 'emerald_rush') {
      setEmeraldRushActive(true);
      flashBanner('Smaragd-Fieber! +50% Smaragde!');
    } else if (id === 'torch_5050') {
      setHintShown(true);
      if (currentQuestion.kind === 'choice' && currentQuestion.options) {
        const wrongOpts = currentQuestion.options.filter(
          (o) => normalizeAnswer(o) !== normalizeAnswer(currentQuestion.correctAnswer)
        );
        setEliminatedOptions(shuffleList(wrongOpts).slice(0, 2));
        flashBanner('50/50-Fackel! 2 falsche Antworten weg!');
      } else if (currentQuestion.kind === 'cloze' && currentQuestion.clozeOptions) {
        const wrongOpts = currentQuestion.clozeOptions.filter(
          (o) => normalizeAnswer(o) !== normalizeAnswer(currentQuestion.correctAnswer)
        );
        setEliminatedOptions(shuffleList(wrongOpts).slice(0, 2));
        flashBanner('50/50-Fackel! 2 Wörter entfernt!');
      } else if (currentQuestion.kind === 'match' && currentQuestion.matchPairs) {
        const remainingPair = currentQuestion.matchPairs.find(
          (p) => !matchedLefts.includes(p.left)
        );
        if (remainingPair) {
          const nextMatched = [...matchedLefts, remainingPair.left];
          setMatchedLefts(nextMatched);
          flashBanner(`Fackel löst: ${remainingPair.left} → ${remainingPair.right}!`);
          if (nextMatched.length >= currentQuestion.matchPairs.length) {
            dispatchChoreographedOutcome(true);
          }
        }
      } else {
        flashBanner('50/50-Fackel! Tipp freigeschaltet!');
      }
    } else if (id === 'lightning_sword') {
      playSwordSlashSound(profile.soundEnabled);
      flashBanner(`BLITZ-SCHLAG! -1 HP an ${activeMob.name}!`);
      damageMob(1, 'lightning', answersLog, earnedXp, earnedEmeralds, maxRoundStreak, nextUsed);
    } else if (id === 'diamond_meteor') {
      playSwordSlashSound(profile.soundEnabled);
      flashBanner(`DIAMANT-METEOR! -2 HP an ${activeMob.name}!`);
      damageMob(2, 'meteor', answersLog, earnedXp, earnedEmeralds, maxRoundStreak, nextUsed);
    }
  };

  const handleNextQuestion = () => {
    playBlockClick(profile.soundEnabled);
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      const more = buildRoundForSelection(
        6,
        questions.map((q) => q.prompt)
      );
      setQuestions((prev) => [...prev, ...more]);
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleRetry = () => {
    playBlockClick(profile.soundEnabled);
    lernwortOutcomesRef.current = [];
    setQuestions(
      buildRoundForSelection(
        Math.max(config.questionCount + 6, totalWaveHp + 6),
        questions.map((q) => q.prompt)
      )
    );
    const freshHp: Record<string, number> = {};
    selectedSquadIds.forEach((id) => {
      freshHp[id] = getMaxHpFor(id);
    });
    setPhase('loadout');
    setCurrentIndex(0);
    setSquadHp(freshHp);
    setKoMonsterIds([]);
    setActiveSquadIdx(0);
    setSwitchingKo(false);
    setWaveIndex(0);
    setMobHp(initialWave[0]?.hp || 3);
    setMobsDefeated(0);
    setMobKillXpEarned(0);
    setShieldActive(false);
    setEmeraldRushActive(false);
    setUsedPowerUps([]);
    setRoundStreak(0);
    setMaxRoundStreak(0);
    setEarnedXp(0);
    setEarnedEmeralds(0);
    setAnswersLog([]);
    setNewAchievements([]);
    setCeremonyStage('none');
    setAchievementQueue([]);
    setAchievementQueueIdx(0);
    setPendingKeyShard(null);
    setPendingLevelUp(null);
    setRoundSaved(false);
    setFinisherActive(false);
    setBattleBanner(null);
    setFinalEarnedStars(0);
    setRevealedStars(0);
  };

  // ===========================================================================
  // PHASE 1: PRE-BATTLE LOADOUT PICKER (UNIFIED FOR TAGES-MIX & ABENTEUER)
  // Top: Mode/Subject/Topic -> Team -> Power-Ups -> Launch CTA
  // Bottom: Level Description & Incoming Mob Horde
  // ===========================================================================
  if (phase === 'loadout') {
    const activeSubjectObj = effectiveSubjectId ? getSubjectById(effectiveSubjectId) : null;
    const stepTeamNumber = isLernwoerterMission && !isDailyMix ? 1 : 2;
    const stepPowerUpNumber = stepTeamNumber + 1;

    const dailyActiveSubjectCount = gradeSubjects.filter((s) => {
      if (s.id === 'lernwoerter') {
        return effectiveLwGroups.some((g) => g.enabled !== false);
      }
      return getTopicsForGradeAndSubject(grade, s.id).some((t) =>
        profile.enabledTopicIds.includes(t.id)
      );
    }).length;

    const selectedSingleTopicObj = adventureSubjectTopics.find(
      (t) => t.id === selectedAdventureTopicId
    );

    const activeGoalShortTitles = adventureSubjectTopics
      .filter((t) => enabledAdventureTopicIds.includes(t.id))
      .map((t) => t.shortTitle);

    return (
      <div className="max-w-3xl mx-auto space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              onExit();
            }}
            className="mc-btn mc-btn-stone px-3 py-1.5 text-xs sm:text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Zurück
          </button>

          <div className="flex items-center gap-2">
            {/* In-Context Zeitlimit Toggle right before starting ANY Adventure or Daily Mix! */}
            <button
              type="button"
              onClick={handleToggleTimerInLoadout}
              className={`mc-btn px-3 py-1.5 text-xs ${
                timeLimitEnabled ? 'mc-btn-gold' : 'mc-btn-stone'
              }`}
              title="Mit Zeitlimit gibt es +50% XP & Smaragde!"
            >
              <Timer className="w-3.5 h-3.5" />
              Zeitlimit: {timeLimitEnabled ? `AN (+50%)` : 'AUS'}
            </button>
            <span
              className="px-2.5 py-1.5 border-2 border-[#181512] font-pixel text-[11px] text-white"
              style={{ backgroundColor: accentHex }}
            >
              {isDailyMix ? 'Tages-Mix' : biome.biomeName}
            </span>
          </div>
        </div>

        {/* ================================================================= */}
        {/* UPPER ACTION PANEL: 1. MODUS/FACH -> 2. TEAM -> 3. POWER-UPS -> START */}
        {/* ================================================================= */}
        <section
          className="mc-panel-dark p-4 sm:p-5 space-y-4 border-4"
          style={{ borderColor: accentHex }}
        >
          {/* 1A. TAGES-MIX: ALLE FÄCHER ODER EINZELNES FACH WÄHLEN */}
          {isDailyMix && (
            <div className="space-y-2.5 pb-3 border-b-2 border-[#47382b]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-pixel text-xs sm:text-sm text-white flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-[#ffd046]" />
                  1. Fach für den Tages-Mix wählen (Klasse {grade})
                </p>
                <span className="text-[11px] font-bold text-[#ffd046]">
                  {dailySubjectId === 'all'
                    ? `Alle aktiven Fächer (${dailyActiveSubjectCount})`
                    : activeSubjectObj?.name}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {/* Option 0: All active subjects mixed */}
                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    setDailySubjectId('all');
                  }}
                  className={`mc-card-pressable px-2.5 py-2 border-2 text-left flex items-center gap-2 min-w-0 ${
                    dailySubjectId === 'all'
                      ? 'bg-[#233825] border-[#5be074] text-white shadow-[0_2px_0_#0f1c11]'
                      : 'bg-[#1d1711] border-[#47382b] text-[#e0d8c8] hover:border-[#ffd046]'
                  }`}
                >
                  <span className="w-6 h-6 bg-[#17281a] border border-[#5be074] flex items-center justify-center shrink-0">
                    <Layers className="w-3.5 h-3.5 text-[#5be074]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-pixel text-[11px] leading-tight truncate">Alle Fächer</p>
                    <p className="text-[10px] font-bold opacity-85 truncate">
                      {dailyActiveSubjectCount} Fächer Mix
                    </p>
                  </div>
                </button>

                {/* Individual subjects for this grade */}
                {gradeSubjects.map((subj) => {
                  const isLw = subj.id === 'lernwoerter';
                  const topics = isLw ? [] : getTopicsForGradeAndSubject(grade, subj.id);
                  const onCount = isLw
                    ? effectiveLwGroups.filter((g) => g.enabled !== false).length
                    : topics.filter((t) => profile.enabledTopicIds.includes(t.id)).length;
                  const totalCount = isLw ? effectiveLwGroups.length : topics.length;
                  const isPicked = dailySubjectId === subj.id;
                  return (
                    <button
                      key={subj.id}
                      type="button"
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        setDailySubjectId(subj.id);
                      }}
                      className="mc-card-pressable px-2.5 py-2 border-2 text-left flex items-center gap-2 min-w-0"
                      style={
                        isPicked
                          ? {
                              backgroundColor: subj.blockDark,
                              borderColor: subj.blockLight,
                              color: '#ffffff',
                              boxShadow: '0 2px 0 #120e0a',
                            }
                          : {
                              backgroundColor: '#1d1711',
                              borderColor: '#47382b',
                              color: '#e0d8c8',
                            }
                      }
                    >
                      <span className="shrink-0">
                        <PixelCubeBadge
                          topColor={subj.blockLight}
                          leftColor={subj.blockColor}
                          rightColor={subj.blockDark}
                          size={18}
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-pixel text-[11px] leading-tight truncate">
                          {subj.shortName}
                        </p>
                        <p className="text-[10px] font-bold opacity-85 tabular-nums truncate">
                          {isLw
                            ? `${onCount}/${totalCount} Listen`
                            : onCount > 0
                              ? `${onCount}/${totalCount} Ziele`
                              : `Alle ${totalCount} Themen`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 1B. ABENTEUER: LERNZIELE / EINZELNES THEMA / ALLE THEMEN WÄHLEN */}
          {!isDailyMix && !isLernwoerterMission && adventureSubjectTopics.length > 0 && (
            <div className="space-y-2.5 pb-3 border-b-2 border-[#47382b]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-pixel text-xs sm:text-sm text-white flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-[#ffd046]" />
                  1. Lerninhalt wählen ({activeSubjectObj?.name || 'Fach'} · Kl. {grade})
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    setAdventureContentMode('goals');
                  }}
                  className={`mc-card-pressable p-2.5 border-2 text-left flex items-center gap-2.5 ${
                    adventureContentMode === 'goals'
                      ? 'bg-[#233825] border-[#5be074] text-white shadow-[0_2px_0_#0f1c11]'
                      : 'bg-[#1d1711] border-[#47382b] text-[#e0d8c8] hover:border-[#ffd046]'
                  }`}
                >
                  <Target className="w-4 h-4 text-[#5be074] shrink-0" />
                  <div className="min-w-0">
                    <p className="font-pixel text-[11px] leading-tight">Meine Lernziele</p>
                    <p className="text-[10px] font-bold opacity-85 truncate">
                      {enabledAdventureTopicIds.length}/{adventureSubjectTopics.length} Themen aktiv
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    setAdventureContentMode('single');
                    if (!selectedAdventureTopicId && adventureSubjectTopics[0]) {
                      setSelectedAdventureTopicId(adventureSubjectTopics[0].id);
                    }
                  }}
                  className={`mc-card-pressable p-2.5 border-2 text-left flex items-center gap-2.5 ${
                    adventureContentMode === 'single'
                      ? 'bg-[#1e2f42] border-[#4cd0ff] text-white shadow-[0_2px_0_#0d1824]'
                      : 'bg-[#1d1711] border-[#47382b] text-[#e0d8c8] hover:border-[#ffd046]'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-[#4cd0ff] shrink-0" />
                  <div className="min-w-0">
                    <p className="font-pixel text-[11px] leading-tight">Einzelnes Thema</p>
                    <p className="text-[10px] font-bold opacity-85 truncate">
                      {selectedSingleTopicObj ? selectedSingleTopicObj.shortTitle : 'Gezielt wählen'}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    setAdventureContentMode('all');
                  }}
                  className={`mc-card-pressable p-2.5 border-2 text-left flex items-center gap-2.5 ${
                    adventureContentMode === 'all'
                      ? 'bg-[#3b2c14] border-[#ffd046] text-white shadow-[0_2px_0_#1c1408]'
                      : 'bg-[#1d1711] border-[#47382b] text-[#e0d8c8] hover:border-[#ffd046]'
                  }`}
                >
                  <Layers className="w-4 h-4 text-[#ffd046] shrink-0" />
                  <div className="min-w-0">
                    <p className="font-pixel text-[11px] leading-tight">Alle Themen</p>
                    <p className="text-[10px] font-bold opacity-85 truncate">
                      Alle {adventureSubjectTopics.length} gemischt
                    </p>
                  </div>
                </button>
              </div>

              {adventureContentMode === 'goals' && (
                <p className="text-[11px] font-semibold text-[#d6ccb8] bg-[#18120d] border border-[#3d3024] px-2.5 py-1.5">
                  {activeGoalShortTitles.length > 0 ? (
                    <>
                      <strong className="text-[#86f79d]">Aktive Lernziele:</strong>{' '}
                      {activeGoalShortTitles.join(' · ')}
                    </>
                  ) : (
                    <>
                      In <strong className="text-[#ffd046]">Lernziele</strong> ist für dieses Fach
                      aktuell kein Thema aktiviert – es werden alle Themen gemischt abgefragt.
                    </>
                  )}
                </p>
              )}

              {adventureContentMode === 'single' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
                  {adventureSubjectTopics.map((topic) => {
                    const isSelected = topic.id === selectedAdventureTopicId;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => {
                          playBlockClick(profile.soundEnabled);
                          setSelectedAdventureTopicId(topic.id);
                        }}
                        className={`mc-pressable px-2.5 py-2 border-2 text-left flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#1b354a] border-[#4cd0ff] text-white'
                            : 'bg-[#18120d] border-[#3d3024] text-[#d6ccb8] hover:border-[#ffd046]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-pixel text-[11px] leading-snug truncate">
                            {topic.shortTitle}
                          </p>
                          <p className="text-[10px] opacity-80 truncate">{topic.title}</p>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#4cd0ff] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 2. MONSTER TEAM PICKER */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-pixel text-xs sm:text-sm text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#4cd0ff]" />
                {maxSquadSize > 1
                  ? `${stepTeamNumber}. Team aufstellen (${selectedSquadIds.length}/${Math.min(maxSquadSize, ownedMonsters.length)})`
                  : `${stepTeamNumber}. Kampf-Monster wählen (${ownedMonsters.length}/${PET_CATALOG.length})`}
              </p>
              {onOpenShop && (
                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    onOpenShop();
                  }}
                  className="mc-pressable text-xs font-extrabold text-[#ffd046] underline bg-transparent border-0"
                >
                  Monster entwickeln im Shop →
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
              <div className="md:col-span-5 bg-[#16120e] border-3 border-[#47382b] overflow-hidden flex flex-col justify-between">
                <BattleStage3D
                  mode="showcase"
                  monsterId={previewMonster.id}
                  monsterEvolution={previewEvoStage}
                  subjectId={effectiveSubjectId}
                  difficulty={difficulty}
                  onTapMonster={() => playMonsterTapSound(profile.soundEnabled)}
                  className="h-36 sm:h-44"
                />
                <div className="px-3 py-2 bg-[#1b1510] border-t-2 border-[#3d3024] space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-xs text-[#ffd046] truncate">
                      {previewMonster.name}{' '}
                      <span className="text-[#4cd0ff]">· St.{previewEvoStage}</span>
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-extrabold text-[#ff7b7b] tabular-nums shrink-0">
                      <Heart className="w-3.5 h-3.5 fill-[#ef4444] text-[#ef4444]" />
                      {previewMaxHp} HP
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-[#e0d8c8] truncate">
                    {previewEvoInfo.stageTitle} ·{' '}
                    <span style={{ color: previewMonster.combat.colorHex }}>
                      {previewMonster.combat.styleLabel}
                    </span>
                  </p>
                </div>
              </div>

              <div className="md:col-span-7 flex flex-col justify-between gap-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ownedMonsters.map((monster) => {
                    const squadPosition = selectedSquadIds.indexOf(monster.id);
                    const isPicked = squadPosition !== -1;
                    const mStage = getMonsterEvolutionStage(profile, monster.id);
                    const mHp = getMaxHpFor(monster.id);
                    return (
                      <button
                        key={monster.id}
                        type="button"
                        onClick={() => handleToggleSquadMonster(monster.id)}
                        className={`mc-card-pressable p-2.5 border-3 text-left flex items-center gap-2 ${
                          isPicked
                            ? 'bg-[#233825] border-[#5be074] text-white shadow-[0_3px_0_#0f1c11]'
                            : 'bg-[#1d1711] border-[#47382b] text-[#f0e9db] hover:border-[#ffd046]'
                        }`}
                      >
                        <div className="relative w-11 h-11 border-2 border-[#120e0a] shrink-0 overflow-hidden">
                          <MonsterPortraitSprite
                            monsterId={monster.id}
                            evolutionStage={mStage}
                            size={44}
                            className="w-full h-full block"
                          />
                          <span className="absolute bottom-0 right-0 px-1 py-0.5 bg-[#120e0a]/90 font-pixel text-[8px] leading-none text-[#ffd046] border-t border-l border-[#120e0a]">
                            S{mStage}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-pixel text-xs truncate">{monster.name}</p>
                            <span className="text-[10px] font-extrabold text-[#ff9b96] tabular-nums shrink-0">
                              {mHp} ❤️
                            </span>
                          </div>
                          <p
                            className="text-[10px] font-extrabold truncate"
                            style={{ color: monster.combat.colorHex }}
                          >
                            {monster.combat.styleLabel} · {monster.combat.weaponName}
                          </p>
                        </div>
                        <span
                          className={`px-1.5 py-0.5 font-pixel text-[9px] border shrink-0 ${
                            isPicked
                              ? 'bg-[#269c3f] border-[#120e0a] text-white'
                              : 'bg-[#2a2119] border-[#47382b] text-[#d6ccb8]'
                          }`}
                        >
                          {isPicked ? (maxSquadSize > 1 ? `#${squadPosition + 1}` : 'OK') : '+'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {nextLockedMonster && (
                  <div className="bg-[#18120d] border-2 border-[#3d3024] px-3 py-1.5 text-[11px] text-[#d6ccb8]">
                    Nächstes Monster im Shop:{' '}
                    <strong className="text-[#ffd046]">{nextLockedMonster.name}</strong> (ab Lv.{' '}
                    {nextLockedMonster.minLevel})
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 3. Power-Ups (Compact) */}
          {ownedPowerUps.length > 0 && (
            <div className="space-y-2">
              <p className="font-pixel text-xs sm:text-sm text-white flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#ffd046]" />
                {stepPowerUpNumber}. Power-Ups ({selectedLoadout.length}/{maxLoadoutSlots} Plätze)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ownedPowerUps.map(({ def, stock }) => {
                  const picked = selectedLoadout.includes(def.id);
                  const disabled = !picked && selectedLoadout.length >= maxLoadoutSlots;
                  return (
                    <button
                      key={def.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleLoadoutItem(def.id)}
                      className={`p-2 border-2 text-left flex items-center justify-between gap-2 ${
                        picked
                          ? 'mc-card-pressable bg-[#253b27] border-[#5be074] text-white'
                          : disabled
                            ? 'bg-[#1a1510] border-[#382f27] text-[#8a8072] opacity-60 cursor-default'
                            : 'mc-card-pressable bg-[#1d1711] border-[#47382b] text-[#f0e9db] hover:border-[#ffd046]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-pixel text-[11px] truncate flex items-center gap-1">
                          <span
                            className="inline-block w-2 h-2 border border-black shrink-0"
                            style={{ backgroundColor: def.colorHex }}
                          />
                          {def.shortName} <span className="text-[#ffd046]">×{stock}</span>
                        </p>
                      </div>
                      <span
                        className={`px-1.5 py-0.5 text-[9px] font-pixel border shrink-0 ${
                          picked
                            ? 'bg-[#269c3f] border-[#120e0a] text-white'
                            : 'bg-[#2b221b] border-[#47382b] text-[#d6ccb8]'
                        }`}
                      >
                        {picked ? 'OK' : '+'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Launch Battle CTA (Prominently right inside the top action card!) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-[#47382b]">
            <p className="text-xs text-[#d6ccb8]">
              Team:{' '}
              <strong className="text-white">
                {selectedSquadIds.map((id) => getPetById(id).name).join(' · ')}
              </strong>
              {timeLimitEnabled ? ` · Timer ${secondsPerQuestion}s (+50%)` : ' · Ohne Zeitdruck'}
            </p>
            <button
              type="button"
              onClick={handleStartBattle}
              className={`mc-btn w-full sm:w-auto px-6 py-3 text-sm sm:text-base ${
                isBossFight ? 'mc-btn-danger' : 'mc-btn-primary'
              }`}
            >
              <Swords className="w-5 h-5" />
              {selectedSquadIds.length > 1
                ? `Mit ${selectedSquadIds.length} Monstern starten!`
                : `${getPetById(selectedSquadIds[0] || 'bee').name}, los geht's!`}
            </button>
          </div>
        </section>

        {/* ================================================================= */}
        {/* LOWER INFO PANEL: LEVEL-BESCHREIBUNG & GEGNER-HORDEN              */}
        {/* ================================================================= */}
        <section className="mc-panel-dark p-4 sm:p-5 space-y-3 border-3 border-[#47382b]">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-[#ffd046] uppercase">
                Level-Info · Klasse {grade}
              </p>
              <h1 className="font-pixel text-base sm:text-lg text-white mt-0.5">
                {effectiveTitle}
              </h1>
              <p className="text-xs sm:text-sm text-[#e0d8c8] mt-0.5">{effectiveSubtitle}</p>
              {effectiveDescription && (
                <p className="text-xs text-[#bfb6a4] mt-1 leading-relaxed">
                  {effectiveDescription}
                </p>
              )}
            </div>
            {streakBonus.percentBonus > 0 && (
              <div className="bg-[#2a2119] border-2 border-[#ffd046] px-2.5 py-1.5 text-right shrink-0">
                <p className="text-[9px] font-extrabold text-[#ffd046] uppercase">Streak</p>
                <p className="font-pixel text-xs text-[#5be074]">{streakBonus.label} XP</p>
              </div>
            )}
          </div>

          {/* Incoming Horde Wave */}
          <div className="bg-[#18120d] border-2 border-[#47382b] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[#ff9b96] flex items-center gap-1.5">
                <Swords className="w-4 h-4" />
                Gegner-Horde ({initialWave.length} {initialWave.length === 1 ? 'Mob' : 'Mobs'} ·{' '}
                {totalWaveHp} Treffer)
              </p>
              <span className="px-2 py-0.5 bg-[#2a2119] border border-[#ffd046] font-pixel text-[10px] text-[#ffd046]">
                {maxSquadSize > 1 ? `Bis zu ${maxSquadSize} Monster` : '1 Kampf-Monster'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {initialWave.map((m, idx) => {
                const mc = getMobCombatProfile(m.mob);
                const badgeText = m.isBoss
                  ? 'BOSS'
                  : m.toughness === 'fragile'
                    ? '1-Treffer'
                    : m.toughness === 'robust'
                      ? 'Stark'
                      : null;
                return (
                  <div
                    key={`${m.mob}_${idx}`}
                    className="flex items-center gap-2 bg-[#261d16] border-2 border-[#47382b] px-2.5 py-1.5"
                  >
                    <MinecraftMobSprite mob={m.mob} size={24} />
                    <div>
                      <p className="font-pixel text-[11px] text-white flex items-center gap-1.5">
                        {idx + 1}. {m.name}
                        {badgeText && (
                          <span
                            className={`px-1 py-0.2 text-[9px] border border-black ${
                              m.isBoss
                                ? 'bg-[#cf2e27] text-white'
                                : m.toughness === 'fragile'
                                  ? 'bg-[#4b5563] text-[#e5e7eb]'
                                  : 'bg-[#b45309] text-white'
                            }`}
                          >
                            {badgeText}
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] font-bold text-[#ffd046] tabular-nums">
                        {m.hp} HP · +{m.xpReward ?? 12} XP ·{' '}
                        <span style={{ color: mc.colorHex }}>{mc.styleLabel}</span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {isKoMode && (
              <div className="bg-[#331416] border-2 border-[#ef4444] px-2.5 py-1.5 text-[11px] font-bold text-[#ffd4d4] flex items-center gap-2">
                <Skull className="w-3.5 h-3.5 text-[#ef4444] shrink-0" />
                <span>
                  <strong className="text-white">K.O.-Regel aktiv:</strong> Fällt ein Monster auf 0
                  HP, scheidet es für diese Runde aus!
                </span>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  // ===========================================================================
  // PHASE 3: STRICT SEQUENTIAL CEREMONY (1. ACHIEVEMENTS -> 2. KEY SHARD -> 3. LEVEL-UP -> 4. SUMMARY)
  // ===========================================================================
  if (phase === 'victory' || phase === 'defeat') {
    if (ceremonyStage === 'achievements') {
      const activeAchId = achievementQueue[achievementQueueIdx];
      const activeAch = activeAchId ? getAchievementById(activeAchId) : undefined;
      if (activeAch) {
        return (
          <AchievementUnlockModal
            achievement={activeAch}
            currentIndex={achievementQueueIdx}
            totalCount={achievementQueue.length}
            soundEnabled={profile.soundEnabled}
            onContinue={() => {
              if (achievementQueueIdx + 1 < achievementQueue.length) {
                setAchievementQueueIdx((i) => i + 1);
              } else if (pendingKeyShard) {
                setCeremonyStage('keyshard');
              } else if (pendingLevelUp) {
                setCeremonyStage('levelup');
              } else {
                setCeremonyStage('summary');
              }
            }}
          />
        );
      }
    }

    if (ceremonyStage === 'keyshard' && pendingKeyShard) {
      return (
        <KeyShardUnlockModal
          payload={pendingKeyShard}
          soundEnabled={profile.soundEnabled}
          onAssembleKey={(subjId) => onAssembleKey?.(subjId)}
          onContinue={() => {
            if (pendingLevelUp) {
              setCeremonyStage('levelup');
            } else {
              setCeremonyStage('summary');
            }
          }}
        />
      );
    }

    if (ceremonyStage === 'levelup' && pendingLevelUp) {
      return (
        <SenseiLevelUpModal
          oldLevel={pendingLevelUp.oldLevel}
          newLevel={pendingLevelUp.newLevel}
          displayName={profile.displayName}
          soundEnabled={profile.soundEnabled}
          onClose={() => setCeremonyStage('summary')}
        />
      );
    }

    const won = phase === 'victory';
    const correctCount = answersLog.filter((a) => a.correct).length;
    const wrongCount = answersLog.length - correctCount;
    const starLabel =
      finalEarnedStars === 3
        ? 'PERFEKT! 3 STERNE – FEHLERFREIER SIEG!'
        : finalEarnedStars === 2
          ? 'STARK! 2 STERNE – BIOM-QUALITÄT ERREICHT!'
          : finalEarnedStars === 1
            ? 'GESCHAFFT! 1 STERN – HOL DIR 2+ STERNE FÜR DAS NÄCHSTE BIOM!'
            : 'KEINE STERNE – NEUER ANLAUF!';

    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div
          className="mc-panel overflow-hidden border-4 shadow-[0_10px_0_#181512]"
          style={{ borderColor: won ? '#ffd046' : '#c83434' }}
        >
          {/* Dramatic Victory / Defeat Header Banner */}
          <div
            className={`px-5 py-4 text-center border-b-4 border-[#181512] ${
              won
                ? 'bg-gradient-to-r from-[#174d23] via-[#269c3f] to-[#174d23]'
                : 'bg-gradient-to-r from-[#4a1212] via-[#9e2222] to-[#4a1212]'
            }`}
          >
            <p className="font-pixel text-xs text-[#ffd046] uppercase tracking-wider">
              {won
                ? isBossFight
                  ? '★ BOSS-TRIUMPH ★'
                  : '★ SIEG IN DER 3D-ARENA ★'
                : 'NIEDERLAGE — NICHT AUFGEBEN!'}
            </p>
            <h2 className="font-pixel text-xl sm:text-3xl text-white mt-1 drop-shadow-[0_3px_0_#000]">
              {won ? `Großartig gekämpft, ${profile.displayName}!` : 'Knapp daneben – Revanche!'}
            </h2>

            {/* ANGRY-BIRDS STYLE SEQUENTIAL 3-STAR SHOWCASE */}
            <div className="flex items-center justify-center gap-3 sm:gap-5 mt-3">
              {[1, 2, 3].map((starNum) => {
                const isEarned = won && revealedStars >= starNum;
                const isMiddle = starNum === 2;
                return (
                  <div
                    key={starNum}
                    className={`relative flex items-center justify-center border-3 border-[#181512] transition-all duration-300 ${
                      isMiddle ? 'w-16 h-16 sm:w-20 sm:h-20 -translate-y-1.5' : 'w-13 h-13 sm:w-16 sm:h-16'
                    } ${
                      isEarned
                        ? 'bg-[#ffd046] scale-110 shadow-[0_5px_0_#181512,0_0_24px_rgba(255,208,70,0.8)]'
                        : 'bg-[#2a211b] scale-95 opacity-60'
                    }`}
                  >
                    <Star
                      className={`${isMiddle ? 'w-9 h-9 sm:w-11 sm:h-11' : 'w-7 h-7 sm:w-9 sm:h-9'} ${
                        isEarned
                          ? 'text-[#7a4b00] fill-[#fff7b2]'
                          : 'text-[#5c4f44] fill-[#3b312a]'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
            <p className="font-pixel text-[11px] sm:text-xs text-[#fff5cc] mt-2.5">
              {starLabel}
            </p>
          </div>

          {/* Live 3D Victory Showcase of your Monster */}
          <BattleStage3D
            mode="showcase"
            monsterId={activeMonster.id}
            monsterEvolution={activeMonsterEvoStage}
            subjectId={effectiveSubjectId}
            difficulty={difficulty}
            onTapMonster={() => playMonsterTapSound(profile.soundEnabled)}
            className="h-44 sm:h-52 border-b-4 border-[#181512]"
          />

          <div className="p-4 sm:p-6 text-center space-y-4">
            {/* Battle Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
              <div className="bg-[#f4ebd4] border-3 border-[#181512] p-2.5">
                <p className="text-[10px] font-bold text-[#5e5548]">Treffer / Fehler</p>
                <p className="font-pixel text-base sm:text-lg text-[#181512] tabular-nums">
                  {correctCount}/{answersLog.length} ({wrongCount} ✕)
                </p>
              </div>
              <div className="bg-[#e8f8eb] border-3 border-[#181512] p-2.5">
                <p className="text-[10px] font-bold text-[#1c7d31]">XP erhalten</p>
                <p className="font-pixel text-base sm:text-lg text-[#1c7d31] tabular-nums">
                  +{finalSummaryXp} XP
                </p>
              </div>
              <div className="bg-[#fff7dc] border-3 border-[#181512] p-2.5">
                <p className="text-[10px] font-bold text-[#8a5500]">Smaragde</p>
                <p className="font-pixel text-base sm:text-lg text-[#8a5500] tabular-nums flex items-center gap-1">
                  <PixelEmeraldIcon size={16} />+{finalSummaryEmeralds}
                </p>
              </div>
              <div className="bg-[#f1e8ff] border-3 border-[#181512] p-2.5">
                <p className="text-[10px] font-bold text-[#5b21b6]">Mobs (+{mobKillXpEarned} XP)</p>
                <p className="font-pixel text-base sm:text-lg text-[#5b21b6] tabular-nums">
                  {mobsDefeated}/{initialWave.length}
                </p>
              </div>
            </div>

            {/* Active Multipliers */}
            {won && (streakBonus.percentBonus > 0 || timeLimitEnabled || emeraldRushActive || finalEarnedStars === 3) && (
              <div className="flex flex-wrap justify-center gap-1.5 text-[11px] font-extrabold">
                {finalEarnedStars === 3 && (
                  <span className="bg-[#fff7dc] border-2 border-[#c97d00] text-[#8a5500] px-2.5 py-0.5">
                    ★★★ Perfekt-Bonus +25 XP
                  </span>
                )}
                {streakBonus.percentBonus > 0 && (
                  <span className="bg-[#e8f8eb] border-2 border-[#269c3f] text-[#176b29] px-2.5 py-0.5">
                    Streak {streakBonus.label}
                  </span>
                )}
                {timeLimitEnabled && (
                  <span className="bg-[#fff7dc] border-2 border-[#c97d00] text-[#8a5500] px-2.5 py-0.5">
                    Zeitlimit +50%
                  </span>
                )}
                {emeraldRushActive && (
                  <span className="bg-[#dcfce7] border-2 border-[#16a34a] text-[#15803d] px-2.5 py-0.5">
                    Smaragd-Fieber +50%
                  </span>
                )}
              </div>
            )}

            {/* Sensei Wuschel Quote */}
            <div className="bg-[#f7f2e6] border-3 border-[#2a251f] px-3.5 py-2.5 text-left flex items-start gap-3">
              <div
                className="w-2 self-stretch shrink-0 border border-[#181512]"
                style={{ backgroundColor: senseiEvo.beltColor }}
              />
              <div className="min-w-0">
                <p className="font-pixel text-[10px] text-[#7a5220]">
                  Großmeister Wuschel ({senseiEvo.beltName}):
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#1f1b16] mt-0.5 leading-snug">
                  {won
                    ? finalEarnedStars === 3
                      ? `Fehlerfrei! ${activeMonster.name} und du kämpfen wie wahre Legenden!`
                      : `Sieg errungen! Mit noch mehr Konzentration knackst du sogar alle 3 Sterne!`
                    : `Kein Meister ist ohne Übung groß geworden! Entwickle dein Monster im Shop oder greif sofort wieder an!`}
                </p>
              </div>
            </div>

            {/* Newly Unlocked Achievements */}
            {newAchievements.length > 0 && (
              <div className="bg-[#241d17] border-3 border-[#ffd046] p-3 text-left space-y-1.5">
                <p className="font-pixel text-xs text-[#ffd046] flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" />
                  Neue Erfolge freigeschaltet!
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {newAchievements.map((id) => {
                    const ach = getAchievementById(id);
                    if (!ach) return null;
                    return (
                      <span
                        key={id}
                        className="px-2.5 py-1 bg-[#3a2f24] border border-[#ffd046] text-xs font-bold text-white"
                      >
                        {ach.title}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Action Buttons: Victory = Continue Primary / Retry subtle; Defeat = Retry Primary! */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {won ? (
                <>
                  {onReturnToMap ? (
                    <button
                      type="button"
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        onReturnToMap();
                      }}
                      className="mc-btn mc-btn-primary px-6 py-3 text-sm sm:text-base"
                    >
                      Weiter auf der Karte
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        onExit();
                      }}
                      className="mc-btn mc-btn-primary px-6 py-3 text-sm sm:text-base"
                    >
                      Zur Übersicht
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {onReturnToMap && (
                    <button
                      type="button"
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        onExit();
                      }}
                      className="mc-btn mc-btn-stone px-4 py-2.5 text-xs sm:text-sm"
                    >
                      Zur Übersicht
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleRetry}
                    className="mc-btn mc-btn-stone px-3.5 py-2.5 text-xs opacity-90"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {finalEarnedStars < 3 ? 'Für 3★ wiederholen' : 'Nochmal'}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="mc-btn mc-btn-gold px-6 py-3 text-sm sm:text-base"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Rückkampf starten!
                  </button>

                  {onOpenShop && (
                    <button
                      type="button"
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        onOpenShop();
                      }}
                      className="mc-btn mc-btn-diamond px-4 py-2.5 text-xs sm:text-sm"
                    >
                      Monster-Shop
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      playBlockClick(profile.soundEnabled);
                      onExit();
                    }}
                    className="mc-btn mc-btn-stone px-4 py-2.5 text-xs sm:text-sm"
                  >
                    Zurück
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // PHASE 2: ZERO-SCROLL ACTIVE 3D MOB BATTLE + COMPACT COMMAND DECK!
  // Fits 100% inside 1 viewport on Phone, Tablet & Desktop without scrolling!
  // ===========================================================================
  const currentSubject = getSubjectById(currentQuestion.subjectId);
  const currentSubjTheme = SUBJECT_WORLD_THEMES[currentQuestion.subjectId];
  const mobHpPct = Math.round((mobHp / Math.max(1, activeMob.hp)) * 100);
  const inputsLocked = feedback !== 'none' || combatBusy || finisherActive;
  const questionRenderKey = `${currentIndex}_${currentQuestion.id}`;

  const keyboardHeightDrop = visualViewportBox
    ? baseViewportHeightRef.current - visualViewportBox.height
    : 0;
  const isCompactKeyboardMode =
    currentQuestion.kind === 'input' &&
    inputFocused &&
    (keyboardHeightDrop > 110 || (isCoarsePointer && (visualViewportBox?.height ?? 800) < 560));

  const battleContainerStyle: React.CSSProperties =
    isCompactKeyboardMode && visualViewportBox
      ? {
          top: `${visualViewportBox.offsetTop}px`,
          height: `${visualViewportBox.height}px`,
          bottom: 'auto',
          paddingBottom: '4px',
        }
      : {
          paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
        };

  return (
    <div
      className={`fixed inset-x-0 flex flex-col overflow-hidden bg-[#19140f]/95 px-2 sm:px-4 ${
        isCompactKeyboardMode
          ? 'z-50 pt-1'
          : 'bottom-0 top-[3.15rem] sm:top-[3.55rem] z-30 pt-1.5'
      }`}
      style={battleContainerStyle}
    >
      <div
        className={`w-full max-w-4xl mx-auto h-full min-h-0 flex flex-col overflow-hidden ${
          isCompactKeyboardMode ? 'gap-1' : 'gap-1.5'
        }`}
      >
      {/* 1. ULTRA-COMPACT TOP STATUS LINE (temporarily tucked while typing on mobile keyboard so the 3D arena stays clearly visible) */}
      {!isCompactKeyboardMode && (
      <div className="flex items-center justify-between gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            playBlockClick(profile.soundEnabled);
            onExit();
          }}
          className="mc-btn mc-btn-stone px-2.5 py-1 text-[11px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Abbrechen</span>
        </button>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span
            className="px-2 py-0.5 border-2 border-[#181512] font-pixel text-[10px] text-white whitespace-nowrap"
            style={{ backgroundColor: currentSubjTheme.accentHex }}
          >
            {currentSubject.shortName} · {KIND_LABELS[currentQuestion.kind]}
          </span>
          {mobKillXpEarned > 0 && (
            <span className="px-2 py-0.5 bg-[#1b3a22] border-2 border-[#5be074] font-pixel text-[10px] text-[#5be074] whitespace-nowrap tabular-nums">
              +{mobKillXpEarned} Mob-XP
            </span>
          )}
          {roundStreak >= 2 && (
            <span className="px-2 py-0.5 bg-[#d9531e] border-2 border-[#181512] font-pixel text-[10px] text-white flex items-center gap-0.5 whitespace-nowrap">
              <Flame className="w-3 h-3 text-[#ffd046]" />
              {roundStreak}×
            </span>
          )}
          {timeLimitEnabled && (
            <span
              className={`px-2 py-0.5 border-2 border-[#181512] font-pixel text-[11px] tabular-nums flex items-center gap-1 whitespace-nowrap ${
                timerFrozen
                  ? 'bg-[#0891b2] text-white'
                  : secondsLeft <= 6
                    ? 'bg-[#cf2e27] text-white'
                    : 'bg-[#ffd046] text-[#181512]'
              }`}
            >
              <Timer className="w-3 h-3" />
              {secondsLeft}s
            </span>
          )}
        </div>
      </div>
      )}

      {/* 2. COMPACT 3D ARENA SECTION (FLEXES TO FILL EXACT REMAINING VIEWPORT, ALWAYS VISIBLE ABOVE MOBILE KEYBOARD) */}
      <section
        className={`mc-panel-dark flex-1 flex flex-col overflow-hidden border-3 ${
          isCompactKeyboardMode ? 'min-h-[96px]' : 'min-h-[112px]'
        }`}
        style={{ borderColor: currentSubjTheme.accentHex }}
      >
        {/* Solid 2-Column Battle HUD Strip (NO backdrop-blur over WebGL!) */}
        <div
          className={`bg-[#18120d] border-b-2 border-[#3d3024] grid grid-cols-2 gap-2 items-center shrink-0 ${
            isCompactKeyboardMode ? 'px-2 py-1' : 'px-2.5 sm:px-4 py-1.5'
          }`}
        >
          {/* Left: Good Monster + Evo Badge + Hearts */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-pixel text-[11px] text-[#5be074] truncate">
                {activeMonster.name}
              </span>
              <span className="px-1 bg-[#2a2119] border border-[#ffd046] font-pixel text-[9px] text-[#ffd046] shrink-0">
                S{activeMonsterEvoStage}
              </span>
              {shieldActive && (
                <Shield className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-0.5 mt-0.5 flex-wrap">
              {Array.from({ length: activeMonsterMaxHp }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`${isCompactKeyboardMode ? 'w-3 h-3' : 'w-3.5 h-3.5'} ${
                    idx < activeMonsterHp
                      ? 'text-[#ef4444] fill-[#ef4444]'
                      : 'text-[#4a3e35] fill-[#2a221c]'
                  }`}
                />
              ))}
              <span className="ml-1 text-[10px] font-extrabold text-[#d6ccb8] tabular-nums">
                {activeMonsterHp}/{activeMonsterMaxHp}
              </span>
            </div>
          </div>

          {/* Right: Active Horde Mob + Wave Counter + HP Bar */}
          <div className="min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <span className="font-pixel text-[#ff9b96] truncate flex items-center gap-1">
                <Skull className="w-3 h-3 shrink-0" />
                {activeMob.name}
              </span>
              <span className="font-pixel text-[10px] text-[#ffd046] tabular-nums shrink-0">
                {waveIndex + 1}/{initialWave.length} · {mobHp}/{activeMob.hp}
              </span>
            </div>
            <div className="h-2.5 w-full bg-[#2a1a1a] border border-[#120e0a] p-0.5">
              <div
                className="h-full bg-gradient-to-r from-[#dc2626] to-[#f97316] transition-all duration-300"
                style={{ width: `${mobHpPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Live 3D Arena Canvas */}
        <div className="relative flex-1 min-h-0">
          <BattleStage3D
            mode="battle"
            monsterId={activeMonster.id}
            monsterEvolution={activeMonsterEvoStage}
            mobId={activeMob.mob}
            mobIsBoss={Boolean(activeMob.isBoss)}
            subjectId={currentQuestion.subjectId}
            difficulty={difficulty}
            shieldActive={shieldActive}
            battleEvent={battleEvent}
            onTapMonster={() => playMonsterTapSound(profile.soundEnabled)}
            className="h-full w-full"
          />

          {/* Solid Action Banner Overlay (Zero backdrop-blur) */}
          {finisherActive ? (
            <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center">
              <div className="bg-[#18120d] border-3 border-[#ffd046] px-3 py-1.5 text-center shadow-[0_4px_0_#000]">
                <p className="font-pixel text-xs sm:text-sm text-[#ffd046] flex items-center justify-center gap-1.5">
                  <Swords className="w-3.5 h-3.5 text-[#4cd0ff]" />
                  {battleBanner || `TODESSTOSS! ${activeMob.name} BESIEGT!`}
                </p>
              </div>
            </div>
          ) : (
            battleBanner && (
              <div className="pointer-events-none absolute bottom-1.5 inset-x-2 flex justify-center">
                <div className="bg-[#18120d] border-2 border-[#ffd046] px-2.5 py-1 font-pixel text-[10px] sm:text-xs text-[#ffd046] shadow-[0_3px_0_#000] text-center truncate max-w-full">
                  {battleBanner}
                </div>
              </div>
            )
          )}
        </div>

        {/* Single-Line Compact Squad + Power-Up Strip (Hidden momentarily while mobile keyboard is open so the 3D canvas keeps maximum visibility) */}
        {(selectedSquadIds.length > 1 || selectedLoadout.length > 0) &&
          !finisherActive &&
          !isCompactKeyboardMode && (
          <div className="bg-[#15100c] border-t-2 border-[#3d3024] px-2.5 py-1 flex items-center gap-1.5 overflow-x-auto shrink-0">
            {selectedSquadIds.length > 1 && (
              <>
                <span className="text-[10px] font-extrabold text-[#4cd0ff] uppercase shrink-0">
                  Team({livingSquadCount}):
                </span>
                {selectedSquadIds.map((mid, idx) => {
                  const mDef = getPetById(mid);
                  const mMax = getMaxHpFor(mid);
                  const hp = squadHp[mid] ?? mMax;
                  const isKo = koMonsterIds.includes(mid);
                  const isExhausted = !isKo && hp <= 0;
                  const isCurrent = idx === activeSquadIdx;
                  const canSwitch = !isCurrent && !isKo && !isExhausted && !switchingKo && !combatBusy;
                  return (
                    <button
                      key={mid}
                      type="button"
                      disabled={!canSwitch}
                      onClick={() => handleManualSwitchMonster(idx)}
                      className={`px-2 py-0.5 border text-[10px] font-pixel flex items-center gap-1 shrink-0 ${
                        isKo
                          ? 'bg-[#261416] border-[#6e2429] text-[#a36b70] line-through opacity-70'
                          : isCurrent
                            ? 'bg-[#213824] border-[#5be074] text-white'
                            : isExhausted
                              ? 'bg-[#26201a] border-[#47382b] text-[#9e9384] opacity-70'
                              : 'mc-pressable bg-[#241c15] border-[#574534] text-[#f0e9db] hover:border-[#ffd046]'
                      }`}
                    >
                      <MonsterPortraitSprite
                        monsterId={mid}
                        evolutionStage={getMonsterEvolutionStage(profile, mid)}
                        size={18}
                        className="border border-[#120e0a]"
                      />
                      {mDef.name}
                      <span className="font-sans font-extrabold tabular-nums">
                        {isKo ? 'K.O.' : `${hp}❤️`}
                      </span>
                    </button>
                  );
                })}
              </>
            )}

            {selectedLoadout.length > 0 && (
              <>
                {selectedSquadIds.length > 1 && <span className="text-[#47382b] shrink-0">|</span>}
                {selectedLoadout.map((pid) => {
                  const def = getPowerUpById(pid);
                  const isUsed = usedPowerUps.includes(pid);
                  const blockedByHealFull = pid === 'heal_potion' && activeMonsterHp >= activeMonsterMaxHp;
                  const disabled = isUsed || blockedByHealFull || inputsLocked || switchingKo;
                  return (
                    <button
                      key={pid}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleUsePowerUp(pid)}
                      className={`px-2 py-0.5 border font-pixel text-[10px] flex items-center gap-1 shrink-0 ${
                        isUsed
                          ? 'bg-[#2a241e] border-[#42382f] text-[#7a7165] line-through'
                          : disabled
                            ? 'bg-[#2a241e] border-[#42382f] text-[#9c9284] opacity-70'
                            : 'mc-pressable text-white border-[#120e0a] hover:brightness-110'
                      }`}
                      style={!isUsed && !disabled ? { backgroundColor: def.darkHex } : undefined}
                    >
                      <Zap className="w-3 h-3 text-[#ffd046]" />
                      {def.shortName}
                    </button>
                  );
                })}
              </>
            )}
          </div>
        )}
      </section>

      {/* 3. ZERO-SCROLL ELEVATED COMMAND DECK FOR QUESTION & ANSWERS */}
      <section
        className={`shrink-0 overflow-y-auto overscroll-contain border-3 bg-[#efe7d3] shadow-[0_4px_0_#181512] flex flex-col ${
          isCompactKeyboardMode ? 'max-h-[48%]' : 'max-h-[58%]'
        }`}
        style={{ borderColor: currentSubjTheme.accentHex }}
      >
        {/* Slim Deck Header (tucked while typing on mobile keyboard to give extra space to the 3D battle field) */}
        {!isCompactKeyboardMode && (
        <div className="bg-[#241d17] border-b-2 border-[#181512] px-3 py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="px-2 py-0.5 border border-[#120e0a] font-pixel text-[10px] text-white shrink-0"
              style={{ backgroundColor: currentSubjTheme.accentHex }}
            >
              Aufgabe {currentIndex + 1}
            </span>
            {hintShown && (
              <span className="text-[11px] font-bold text-[#ffd046] truncate">
                Tipp: {currentQuestion.hint}
              </span>
            )}
          </div>

          {!hintShown && !inputsLocked && (
            <button
              type="button"
              onClick={() => {
                playHintSound(profile.soundEnabled);
                setHintShown(true);
              }}
              className="mc-pressable px-2 py-0.5 bg-[#ffd046] border border-[#120e0a] font-pixel text-[10px] text-[#181512] flex items-center gap-1 shrink-0 hover:brightness-105"
            >
              <Lightbulb className="w-3 h-3" />
              Tipp
            </button>
          )}
        </div>
        )}

        <div className={isCompactKeyboardMode ? 'p-1.5 space-y-1.5' : 'p-2.5 sm:p-3.5 space-y-2 sm:space-y-2.5'}>
          {/* Framed Question Prompt (with optional German Voice Dictation button for Lernwörter) */}
          <div
            className={`bg-[#fffdf7] border-2 border-[#1c1915] shadow-[0_2px_0_#c9bfa6] flex items-center justify-between gap-2 ${
              isCompactKeyboardMode ? 'px-2 py-1.5' : 'px-3 py-2 sm:py-2.5'
            }`}
            style={{ borderLeftWidth: '6px', borderLeftColor: currentSubjTheme.accentHex }}
          >
            <h2
              className={`font-pixel text-[#181512] leading-snug flex-1 ${
                isCompactKeyboardMode ? 'text-[11px] line-clamp-2' : 'text-xs sm:text-base'
              }`}
            >
              {currentQuestion.prompt}
            </h2>
            {isCompactKeyboardMode && !hintShown && !inputsLocked && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  playHintSound(profile.soundEnabled);
                  setHintShown(true);
                }}
                className="mc-pressable px-1.5 py-1 bg-[#ffd046] border border-[#120e0a] font-pixel text-[9px] text-[#181512] flex items-center gap-0.5 shrink-0"
                title="Tipp anzeigen"
              >
                <Lightbulb className="w-3 h-3" />
              </button>
            )}
            {currentQuestion.speakWord && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => speakGermanBattleWord(currentQuestion.speakWord!, false)}
                  className="mc-btn mc-btn-gold px-2.5 py-1.5 text-[11px] whitespace-nowrap"
                  title="Wort vorlesen"
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Vorlesen</span>
                </button>
                {currentQuestion.kind === 'input' && !isCompactKeyboardMode && (
                  <button
                    type="button"
                    onClick={() => speakGermanBattleWord(currentQuestion.speakWord!, true)}
                    className="mc-btn mc-btn-stone px-2 py-1.5 text-[10px] whitespace-nowrap"
                    title="Langsam vorlesen"
                  >
                    0.7×
                  </button>
                )}
              </div>
            )}
          </div>
          {isCompactKeyboardMode && hintShown && (
            <p className="px-2 py-0.5 bg-[#241d17] text-[10px] font-bold text-[#ffd046] truncate">
              Tipp: {currentQuestion.hint}
            </p>
          )}

          {/* FORMAT 1: CHOICE — Always crisp 2×2 grid keyed uniquely per question so stale buttons never bleed across questions! */}
          {currentQuestion.kind === 'choice' && currentQuestion.options && (
            <div key={questionRenderKey} className="grid grid-cols-2 gap-1.5 sm:gap-2">
              {currentQuestion.options.map((option, idx) => {
                const letter = ['A', 'B', 'C', 'D'][idx] || String(idx + 1);
                const isEliminated = eliminatedOptions.includes(option);
                const isSelected = selectedChoice === option;
                const isCorrectOption = currentQuestion.caseSensitive
                  ? option.trim() === currentQuestion.correctAnswer.trim()
                  : normalizeAnswer(option) === normalizeAnswer(currentQuestion.correctAnswer);

                let btnStyle =
                  'bg-[#fffdf7] border-[#1c1915] text-[#181512] hover:bg-[#fff6dc] active:translate-y-0.5 shadow-[0_3px_0_#1c1915]';
                let badgeBg = currentSubjTheme.accentHex;

                if (combatBusy && isSelected) {
                  btnStyle =
                    pendingVerdict === 'correct'
                      ? 'bg-[#269c3f] border-[#120e0a] text-white scale-[1.01] shadow-[0_3px_0_#120e0a]'
                      : 'bg-[#cf2e27] border-[#120e0a] text-white shadow-[0_3px_0_#120e0a]';
                  badgeBg = pendingVerdict === 'correct' ? '#145c23' : '#7f1612';
                } else if (feedback !== 'none') {
                  if (isCorrectOption) {
                    btnStyle = 'bg-[#269c3f] border-[#120e0a] text-white shadow-[0_3px_0_#120e0a]';
                    badgeBg = '#145c23';
                  } else if (isSelected) {
                    btnStyle = 'bg-[#cf2e27] border-[#120e0a] text-white shadow-[0_3px_0_#120e0a]';
                    badgeBg = '#7f1612';
                  } else {
                    btnStyle = 'bg-[#e3dccb] border-[#968d7d] text-[#6b6458] opacity-65 shadow-none';
                    badgeBg = '#a89f8f';
                  }
                } else if (isEliminated) {
                  btnStyle = 'bg-[#e3dccb] border-[#a8a092] text-[#968e80] line-through opacity-45 shadow-none';
                  badgeBg = '#a8a092';
                }

                return (
                  <button
                    key={`${questionRenderKey}_c_${idx}`}
                    type="button"
                    disabled={inputsLocked || isEliminated}
                    onClick={() => submitSimpleAnswer(option)}
                    className={`min-h-[46px] p-2 sm:p-2.5 border-2 text-left font-extrabold text-xs sm:text-sm flex items-center gap-2 ${
                      inputsLocked || isEliminated ? 'cursor-default' : 'mc-card-pressable'
                    } ${btnStyle}`}
                  >
                    <span
                      className="w-7 h-7 shrink-0 border-2 border-[#120e0a] font-pixel text-xs text-white flex items-center justify-center"
                      style={{ backgroundColor: badgeBg }}
                    >
                      {(feedback !== 'none' && isCorrectOption) ||
                      (combatBusy && isSelected && pendingVerdict === 'correct') ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (feedback !== 'none' && isSelected && !isCorrectOption) ||
                        (combatBusy && isSelected && pendingVerdict === 'wrong') ? (
                        <X className="w-3.5 h-3.5" />
                      ) : (
                        letter
                      )}
                    </span>
                    <span className="leading-tight line-clamp-2 flex-1">{option}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* FORMAT 2: BOOLEAN (supports both Richtig/Falsch and custom 2-choice labels like Groß/Klein) */}
          {currentQuestion.kind === 'boolean' && (() => {
            const boolOptions =
              currentQuestion.options && currentQuestion.options.length === 2
                ? currentQuestion.options
                : ['Richtig', 'Falsch'];
            const isClassicTrueFalse =
              boolOptions[0] === 'Richtig' && boolOptions[1] === 'Falsch';
            return (
              <div key={questionRenderKey} className="grid grid-cols-2 gap-2">
                {boolOptions.map((opt, idx) => {
                  const isSelected = selectedChoice === opt;
                  const isCorrectOpt =
                    normalizeAnswer(opt) === normalizeAnswer(currentQuestion.correctAnswer);
                  let cls = isClassicTrueFalse
                    ? opt === 'Richtig'
                      ? 'bg-[#e4f8e8] border-[#1c7d31] text-[#145923] hover:bg-[#cff2d6] shadow-[0_3px_0_#145923]'
                      : 'bg-[#fde9e9] border-[#b52721] text-[#8a1a15] hover:bg-[#fbd1d1] shadow-[0_3px_0_#8a1a15]'
                    : 'bg-[#fffdf7] border-[#1c1915] text-[#181512] hover:bg-[#fff6dc] shadow-[0_3px_0_#1c1915]';
                  if (combatBusy && isSelected) {
                    cls =
                      pendingVerdict === 'correct'
                        ? 'bg-[#269c3f] border-[#120e0a] text-white'
                        : 'bg-[#cf2e27] border-[#120e0a] text-white';
                  } else if (feedback !== 'none') {
                    if (isCorrectOpt) cls = 'bg-[#269c3f] border-[#120e0a] text-white';
                    else if (isSelected) cls = 'bg-[#cf2e27] border-[#120e0a] text-white';
                    else cls = 'bg-[#e3dccb] border-[#8c8478] text-[#6b6458] opacity-65 shadow-none';
                  }
                  return (
                    <button
                      key={`${questionRenderKey}_b_${idx}`}
                      type="button"
                      disabled={inputsLocked}
                      onClick={() => submitSimpleAnswer(opt)}
                      className={`py-3 px-3 border-2 font-pixel text-xs sm:text-base flex items-center justify-center gap-2 ${
                        inputsLocked ? 'cursor-default' : 'mc-card-pressable'
                      } ${cls}`}
                    >
                      {isClassicTrueFalse &&
                        (opt === 'Richtig' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />)}
                      {opt}
                    </button>
                  );
                })}
              </div>
            );
          })()}

          {/* FORMAT 3: INPUT */}
          {currentQuestion.kind === 'input' && (() => {
            const inputKind = getQuestionInputKind(currentQuestion);
            const isNumeric = inputKind !== 'text';
            const isDecimal = inputKind === 'decimal' || inputKind === 'signed-decimal';
            const showSignToggle =
              inputKind === 'signed-integer' ||
              inputKind === 'signed-decimal' ||
              (isNumeric && (profile.grade ?? 1) >= 5);

            return (
              <form
                key={questionRenderKey}
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (inputValue.trim() && !inputsLocked) {
                    (document.activeElement as HTMLElement | null)?.blur();
                    setInputFocused(false);
                    submitSimpleAnswer(inputValue);
                  }
                }}
                className={`flex bg-[#fffdf7] border-2 border-[#1c1915] shadow-[0_3px_0_#1c1915] ${
                  isCompactKeyboardMode ? 'gap-1.5 p-1.5' : 'gap-2 p-2'
                }`}
              >
                {showSignToggle && (
                  <button
                    type="button"
                    disabled={inputsLocked}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      playBlockClick(profile.soundEnabled);
                      setInputValue((prev) =>
                        prev.startsWith('-') ? prev.slice(1) : `-${prev}`
                      );
                    }}
                    aria-label="Vorzeichen Plus/Minus umschalten"
                    className={`mc-btn font-pixel shrink-0 ${
                      isCompactKeyboardMode ? 'px-2.5 py-1.5 text-sm' : 'px-3 py-2 text-sm sm:text-base'
                    } ${
                      inputValue.startsWith('-') ? 'mc-btn-diamond' : 'mc-btn-stone'
                    }`}
                  >
                    ±
                  </button>
                )}
                <input
                  key={questionRenderKey}
                  type="text"
                  inputMode={isDecimal ? 'decimal' : isNumeric ? 'numeric' : 'text'}
                  pattern={isNumeric && !isDecimal ? '[0-9]*' : undefined}
                  enterKeyHint="send"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize={isNumeric ? 'off' : 'none'}
                  spellCheck={!isNumeric && !currentQuestion.caseSensitive}
                  value={inputValue}
                  disabled={inputsLocked}
                  onFocus={() => setInputFocused(true)}
                  onBlur={() => setInputFocused(false)}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (isNumeric) {
                      const cleaned = raw
                        .replace(/−/g, '-')
                        .replace(isDecimal ? /[^0-9.,-]/g : /[^0-9.-]/g, '');
                      setInputValue(cleaned);
                    } else {
                      setInputValue(raw);
                    }
                  }}
                  placeholder={currentQuestion.placeholder || 'Antwort eintippen...'}
                  className={`flex-1 min-w-0 bg-[#f7f2e6] border-2 border-[#786e5c] font-extrabold text-[#181512] focus:outline-none focus:border-[#0e87b8] focus:bg-white ${
                    isCompactKeyboardMode ? 'px-2.5 py-1.5 text-sm' : 'px-3 py-2 text-sm sm:text-base'
                  } ${isNumeric ? 'tabular-nums' : ''}`}
                  autoFocus={!isCoarsePointer}
                />
                <button
                  type="submit"
                  disabled={inputsLocked || !inputValue.trim()}
                  className={`mc-btn mc-btn-primary shrink-0 ${
                    isCompactKeyboardMode ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs sm:text-sm'
                  } ${
                    inputsLocked || !inputValue.trim() ? 'opacity-60 cursor-default' : ''
                  }`}
                >
                  <Swords className="w-4 h-4" />
                  Los!
                </button>
              </form>
            );
          })()}

          {/* FORMAT 4: ORDER */}
          {currentQuestion.kind === 'order' && (
            <div key={questionRenderKey} className="space-y-2">
              <div className="min-h-[2.75rem] p-2 bg-[#fffdf7] border-2 border-[#181512] flex flex-wrap items-center gap-1.5">
                {orderBuilt.length === 0 ? (
                  <span className="text-xs font-bold text-[#6e6456]">
                    Tippe die Bausteine in richtiger Reihenfolge an...
                  </span>
                ) : (
                  orderBuilt.map((chip, idx) => (
                    <button
                      key={`${questionRenderKey}_ob_${chip.id}`}
                      type="button"
                      disabled={inputsLocked}
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        setOrderBuilt((prev) => prev.filter((c) => c.id !== chip.id));
                        setOrderPool((prev) => [...prev, chip]);
                      }}
                      className="mc-pressable px-2.5 py-1 border-2 border-[#181512] font-extrabold text-xs text-white flex items-center gap-1"
                      style={{ backgroundColor: currentSubjTheme.accentHex }}
                    >
                      <span className="font-pixel text-[9px]">{idx + 1}</span>
                      {chip.text}
                    </button>
                  ))
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5 flex-1">
                  {orderPool.map((chip) => (
                    <button
                      key={`${questionRenderKey}_op_${chip.id}`}
                      type="button"
                      disabled={inputsLocked}
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        setOrderPool((prev) => prev.filter((c) => c.id !== chip.id));
                        setOrderBuilt((prev) => [...prev, chip]);
                      }}
                      className="mc-card-pressable px-2.5 py-1.5 bg-[#fffdf7] border-2 border-[#181512] font-extrabold text-xs text-[#181512] shadow-[0_2px_0_#181512] hover:bg-[#fff4cc]"
                    >
                      {chip.text}
                    </button>
                  ))}
                </div>
                {!inputsLocked && (
                  <button
                    type="button"
                    disabled={orderPool.length > 0}
                    onClick={submitOrderAnswer}
                    className={`mc-btn mc-btn-primary px-3.5 py-1.5 text-xs shrink-0 ${
                      orderPool.length > 0 ? 'opacity-50 cursor-default' : ''
                    }`}
                  >
                    <Swords className="w-3.5 h-3.5" />
                    Prüfen
                  </button>
                )}
              </div>
            </div>
          )}

          {/* FORMAT 5: MATCH */}
          {currentQuestion.kind === 'match' && currentQuestion.matchPairs && (
            <div key={questionRenderKey} className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                {currentQuestion.matchPairs.map((pair, idx) => {
                  const isMatched = matchedLefts.includes(pair.left);
                  const isSelected = matchLeftSelected === pair.left;
                  return (
                    <button
                      key={`${questionRenderKey}_ml_${idx}`}
                      type="button"
                      disabled={isMatched || inputsLocked}
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        setMatchLeftSelected(pair.left);
                      }}
                      className={`w-full px-2.5 py-2 border-2 font-extrabold text-xs text-left ${
                        isMatched
                          ? 'bg-[#269c3f] border-[#120e0a] text-white'
                          : isSelected
                            ? 'mc-pressable bg-[#ffd046] border-[#120e0a] text-[#181512]'
                            : 'mc-pressable bg-[#fffdf7] border-[#181512] text-[#181512] hover:bg-[#fff6dc]'
                      }`}
                    >
                      {pair.left}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-1.5">
                {matchRightShuffled.map((rightText, idx) => {
                  const ownerPair = currentQuestion.matchPairs!.find((p) => p.right === rightText);
                  const isMatched = ownerPair ? matchedLefts.includes(ownerPair.left) : false;
                  const isWrong = matchWrongFlash === rightText;
                  return (
                    <button
                      key={`${questionRenderKey}_mr_${idx}`}
                      type="button"
                      disabled={isMatched || !matchLeftSelected || inputsLocked}
                      onClick={() => handleMatchRightPick(rightText)}
                      className={`w-full px-2.5 py-2 border-2 font-extrabold text-xs text-left ${
                        isMatched
                          ? 'bg-[#269c3f] border-[#120e0a] text-white'
                          : isWrong
                            ? 'bg-[#cf2e27] border-[#120e0a] text-white'
                            : matchLeftSelected
                              ? 'mc-pressable bg-[#e8f6ff] border-[#0e87b8] text-[#181512]'
                              : 'bg-[#f4eee0] border-[#8c8478] text-[#5c554c]'
                      }`}
                    >
                      {rightText}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* FORMAT 6: CLOZE */}
          {currentQuestion.kind === 'cloze' &&
            currentQuestion.clozeTemplate &&
            currentQuestion.clozeOptions && (
              <div key={questionRenderKey} className="space-y-2">
                <div className="px-3 py-2 bg-[#fffdf7] border-2 border-[#181512] text-xs sm:text-sm font-extrabold text-[#181512]">
                  {currentQuestion.clozeTemplate.split('___').map((part, idx, arr) => (
                    <React.Fragment key={idx}>
                      {part}
                      {idx < arr.length - 1 && (
                        <span
                          className="inline-block mx-1 px-2 py-0.5 border border-[#181512] font-pixel text-xs"
                          style={{
                            backgroundColor:
                              feedback === 'correct'
                                ? '#269c3f'
                                : feedback === 'wrong' || feedback === 'timeout'
                                  ? '#cf2e27'
                                  : '#ffd046',
                            color: feedback === 'none' ? '#181512' : '#ffffff',
                          }}
                        >
                          {selectedChoice || '____'}
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  {currentQuestion.clozeOptions.map((opt, idx) => {
                    const isEliminated = eliminatedOptions.includes(opt);
                    const isSelected = selectedChoice === opt;
                    const isCorrectOpt =
                      normalizeAnswer(opt) === normalizeAnswer(currentQuestion.correctAnswer);
                    let style =
                      'bg-[#fffdf7] border-[#181512] text-[#181512] hover:bg-[#fff6dc] shadow-[0_3px_0_#181512]';
                    if (combatBusy && isSelected) {
                      style =
                        pendingVerdict === 'correct'
                          ? 'bg-[#269c3f] border-[#120e0a] text-white'
                          : 'bg-[#cf2e27] border-[#120e0a] text-white';
                    } else if (feedback !== 'none') {
                      if (isCorrectOpt) style = 'bg-[#269c3f] border-[#120e0a] text-white';
                      else if (isSelected) style = 'bg-[#cf2e27] border-[#120e0a] text-white';
                      else style = 'bg-[#e3dccb] border-[#8c8478] text-[#6b6458] opacity-65 shadow-none';
                    } else if (isEliminated) {
                      style = 'bg-[#e3dccb] border-[#a8a092] text-[#968e80] line-through opacity-45 shadow-none';
                    }
                    return (
                      <button
                        key={`${questionRenderKey}_cl_${idx}`}
                        type="button"
                        disabled={inputsLocked || isEliminated}
                        onClick={() => submitSimpleAnswer(opt)}
                        className={`min-h-[42px] p-2 border-2 font-extrabold text-xs sm:text-sm flex items-center gap-2 text-left ${
                          inputsLocked || isEliminated ? 'cursor-default' : 'mc-card-pressable'
                        } ${style}`}
                      >
                        <span
                          className="w-6 h-6 shrink-0 border border-[#120e0a] font-pixel text-[10px] text-white flex items-center justify-center"
                          style={{ backgroundColor: currentSubjTheme.accentHex }}
                        >
                          {idx + 1}
                        </span>
                        <span className="truncate">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

          {/* Compact Inline Feedback + Next Question Bar (Zero extra vertical sprawl!) */}
          {feedback !== 'none' &&
            !finisherActive &&
            !switchingKo &&
            !(mobHp <= 0 && waveIndex + 1 >= initialWave.length) &&
            livingSquadCount > 0 && (
              <div
                className={`px-3 py-2 border-2 flex items-center justify-between gap-2 ${
                  feedback === 'correct'
                    ? 'bg-[#e4f8e8] border-[#1c7d31] text-[#145923]'
                    : 'bg-[#fde9e9] border-[#b52721] text-[#8a1a15]'
                }`}
              >
                <p className="text-xs font-extrabold leading-snug line-clamp-2 flex-1">
                  {feedback === 'correct' ? '✓ Treffer! ' : `✕ Richtig: ${currentQuestion.correctAnswer}. `}
                  <span className="font-semibold">{currentQuestion.explanation}</span>
                </p>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="mc-btn mc-btn-primary px-3.5 py-1.5 text-xs shrink-0"
                >
                  Weiter
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
        </div>
      </section>
      </div>
    </div>
  );
};
