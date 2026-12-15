import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInAnonymously,
  User,
} from 'firebase/auth';
import {
  Compass,
  Home,
  Menu,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react';
import { AchievementUnlockModal } from './components/AchievementUnlockModal';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirstRunTutorialModal } from './components/FirstRunTutorialModal';
import { GoalsManager } from './components/GoalsManager';
import { ClassSettingsUpdate, GradeSettingsModal } from './components/GradeSettingsModal';
import { HeaderMenuDrawer } from './components/HeaderMenuDrawer';
import { HighscoreView } from './components/HighscoreView';
import { KeyShardCeremonyPayload } from './components/KeyShardUnlockModal';
import { LernwoerterSessionResult, LernwoerterView } from './components/LernwoerterView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnboardingFlow } from './components/OnboardingFlow';
import { QuizArena, QuizRoundCompletionResult, QuizRoundOutcome } from './components/QuizArena';
import { ScenicBackdrop } from './components/ScenicBackdrop';
import { SenseiLevelUpModal } from './components/SenseiLevelUpModal';
import { ShopView } from './components/ShopView';
import { SubjectMapView } from './components/SubjectMapView';
import { TrophiesModal } from './components/TrophiesModal';
import { SchoolCraftLogo } from './components/WuschelLogo';
import { evaluateAchievements, getAchievementById } from './data/achievements';
import {
  createDailyMixLaunchConfig,
  getSubjectKeyProgress,
  SUBJECT_WORLD_THEMES,
  subjectHasKeySystem,
} from './data/adventures';
import {
  getDefaultEnabledTopicIdsForGrade,
  getSubjectById,
  getSubjectsForGrade,
  getTopicsForGradeAndSubject,
} from './data/curriculum';
import { buildCupLeagueBoard, CUPS, getCupByNumber } from './data/leagues';
import { getLernwortStatKey } from './data/lernwoerterDefaults';
import {
  DailyChallengeDefinition,
  getMonsterEvolutionStage,
  getNextEvolutionStage,
  getPetById,
  PetDefinition,
  PowerUpDefinition,
} from './data/shop';
import { auth } from './firebase';
import {
  backfillLegacyLeaderboardSchool,
  buildMergedLeaderboard,
  CLOUD_ADMIN_EMAIL,
  loadActiveProfileId,
  loadCloudLeaderboard,
  loadCloudProfiles,
  loadLocalProfiles,
  purgeLegacyCloudLeaderboard,
  resetCloudLeaderboard,
  sanitizeActivePetId,
  sanitizeOwnedPetIds,
  saveActiveProfileId,
  saveLocalProfiles,
  syncProfileToCloud,
  upsertLocalProfile,
} from './services/storage';
import {
  AppView,
  DEFAULT_AVATAR_CONFIG,
  DEFAULT_DAILY_CHALLENGE_STATS,
  DEFAULT_EQUIPPED_COSMETICS,
  getGradeLabel,
  getLevelFromXp,
  getProfileGrade,
  getWuschelEvolution,
  GradeProgressSnapshot,
  LeaderboardEntry,
  LearnerProfile,
  LernwortGroup,
  LernwortStat,
  PetId,
  PowerUpId,
  QuizLaunchConfig,
  SubjectId,
} from './types';
import { getTodayIsoDate, getYesterdayIsoDate } from './utils/crypto';
import { studyMusic } from './utils/music';
import {
  playBlockClick,
  playEvolutionFanfareSound,
  playVictorySound,
} from './utils/sound';

function extractGradeSnapshot(profile: LearnerProfile): GradeProgressSnapshot {
  const ownedPets = sanitizeOwnedPetIds(profile.ownedPetIds);
  return {
    xp: profile.xp,
    emeralds: profile.emeralds,
    completedToday: profile.completedToday,
    completedDate: profile.completedDate,
    totalCorrect: profile.totalCorrect,
    totalAnswered: profile.totalAnswered,
    bestRoundStreak: profile.bestRoundStreak,
    enabledTopicIds: [...(profile.enabledTopicIds || [])],
    achievementIds: [...(profile.achievementIds || [])],
    subjectStats: { ...(profile.subjectStats || {}) },
    currentCup: profile.currentCup || 1,
    firstPlaceDays: profile.firstPlaceDays || 0,
    firstPlaceLastDate: profile.firstPlaceLastDate || '',
    completedNodeIds: [...(profile.completedNodeIds || [])],
    defeatedSubjectIds: [...(profile.defeatedSubjectIds || [])],
    assembledKeySubjects: [...(profile.assembledKeySubjects || [])],
    timedWins: profile.timedWins || 0,
    ownedPetIds: ownedPets,
    activePetId: sanitizeActivePetId(profile.activePetId, ownedPets),
    monsterEvolutions: { ...(profile.monsterEvolutions || {}) },
    nodeStars: { ...(profile.nodeStars || {}) },
    inventory: { ...(profile.inventory || { heal_potion: 1, torch_5050: 1 }) },
    dailyChallengeDate: profile.dailyChallengeDate || getTodayIsoDate(),
    dailyChallengeStats: profile.dailyChallengeStats
      ? { ...profile.dailyChallengeStats }
      : { ...DEFAULT_DAILY_CHALLENGE_STATS },
    claimedChallengeIds: [...(profile.claimedChallengeIds || [])],
    lernwoerterGroups: profile.lernwoerterGroups ? [...profile.lernwoerterGroups] : [],
    lernwoerterStats: profile.lernwoerterStats ? { ...profile.lernwoerterStats } : {},
  };
}

function createFreshGradeSnapshot(grade: number): GradeProgressSnapshot {
  const today = getTodayIsoDate();
  return {
    xp: 0,
    emeralds: 0,
    completedToday: 0,
    completedDate: today,
    totalCorrect: 0,
    totalAnswered: 0,
    bestRoundStreak: 0,
    enabledTopicIds: getDefaultEnabledTopicIdsForGrade(grade),
    achievementIds: [],
    subjectStats: {},
    currentCup: 1,
    firstPlaceDays: 0,
    firstPlaceLastDate: '',
    completedNodeIds: [],
    defeatedSubjectIds: [],
    assembledKeySubjects: [],
    timedWins: 0,
    ownedPetIds: ['bee'],
    activePetId: 'bee',
    monsterEvolutions: { bee: 1 },
    nodeStars: {},
    inventory: { heal_potion: 1, torch_5050: 1 },
    dailyChallengeDate: today,
    dailyChallengeStats: { ...DEFAULT_DAILY_CHALLENGE_STATS },
    claimedChallengeIds: [],
    lernwoerterGroups: [],
    lernwoerterStats: {},
  };
}

function normalizeDailyProgress(profile: LearnerProfile): LearnerProfile {
  const today = getTodayIsoDate();
  const sameChallengeDay = profile.dailyChallengeDate === today;
  const grade = getProfileGrade(profile);
  const ownedPets = sanitizeOwnedPetIds(profile.ownedPetIds);
  const base: LearnerProfile = {
    ...profile,
    grade,
    currentCup: Math.min(CUPS.length, Math.max(1, Math.round(profile.currentCup || 1))),
    firstPlaceDays: Math.min(30, Math.max(0, Math.round(profile.firstPlaceDays || 0))),
    firstPlaceLastDate: typeof profile.firstPlaceLastDate === 'string' ? profile.firstPlaceLastDate : '',
    completedNodeIds: Array.isArray(profile.completedNodeIds) ? profile.completedNodeIds : [],
    nodeStars:
      profile.nodeStars && typeof profile.nodeStars === 'object' ? { ...profile.nodeStars } : {},
    defeatedSubjectIds: Array.isArray(profile.defeatedSubjectIds) ? profile.defeatedSubjectIds : [],
    assembledKeySubjects: Array.isArray(profile.assembledKeySubjects)
      ? profile.assembledKeySubjects
      : [],
    timedWins: Math.max(0, Math.round(profile.timedWins || 0)),
    timerModeEnabled: Boolean(profile.timerModeEnabled),
    avatarConfig: profile.avatarConfig
      ? { ...DEFAULT_AVATAR_CONFIG, ...profile.avatarConfig }
      : { ...DEFAULT_AVATAR_CONFIG },
    ownedItemIds:
      Array.isArray(profile.ownedItemIds) && profile.ownedItemIds.length > 0
        ? profile.ownedItemIds
        : ['wood_sword'],
    equippedItems: profile.equippedItems
      ? { ...DEFAULT_EQUIPPED_COSMETICS, ...profile.equippedItems }
      : { ...DEFAULT_EQUIPPED_COSMETICS },
    ownedPetIds: ownedPets,
    activePetId: sanitizeActivePetId(profile.activePetId, ownedPets),
    monsterEvolutions:
      profile.monsterEvolutions && typeof profile.monsterEvolutions === 'object'
        ? { ...profile.monsterEvolutions }
        : {},
    inventory:
      profile.inventory && typeof profile.inventory === 'object'
        ? profile.inventory
        : { heal_potion: 1, torch_5050: 1 },
    dailyChallengeDate: today,
    dailyChallengeStats:
      sameChallengeDay && profile.dailyChallengeStats
        ? { ...DEFAULT_DAILY_CHALLENGE_STATS, ...profile.dailyChallengeStats }
        : { ...DEFAULT_DAILY_CHALLENGE_STATS },
    claimedChallengeIds:
      sameChallengeDay && Array.isArray(profile.claimedChallengeIds)
        ? profile.claimedChallengeIds
        : [],
  };
  if (base.completedDate === today) {
    return base;
  }
  return {
    ...base,
    completedToday: 0,
    completedDate: today,
  };
}

function evaluateCupFirstPlaceState(
  profile: LearnerProfile,
  realEntries: LeaderboardEntry[]
): { updated: LearnerProfile; changed: boolean; promotedReady: boolean; newlyClaimedDay: number | null } {
  const cup = getCupByNumber(profile.currentCup || 1);
  const board = buildCupLeagueBoard(cup.cupNumber, realEntries, profile);
  const today = getTodayIsoDate();
  const yesterday = getYesterdayIsoDate();

  if (
    cup.cupNumber < CUPS.length &&
    profile.firstPlaceDays >= cup.daysRequiredForPromotion
  ) {
    return { updated: profile, changed: false, promotedReady: true, newlyClaimedDay: null };
  }

  if (board.currentRank === 1 && profile.xp >= cup.secondPlaceXp) {
    if (profile.firstPlaceLastDate === today) {
      return {
        updated: profile,
        changed: false,
        promotedReady:
          cup.cupNumber < CUPS.length && profile.firstPlaceDays >= cup.daysRequiredForPromotion,
        newlyClaimedDay: null,
      };
    }

    const continuingStreak = profile.firstPlaceLastDate === yesterday;
    const nextDays = Math.min(
      cup.daysRequiredForPromotion,
      (continuingStreak ? profile.firstPlaceDays : 0) + 1
    );
    const updated: LearnerProfile = {
      ...profile,
      firstPlaceDays: nextDays,
      firstPlaceLastDate: today,
    };
    return {
      updated,
      changed: true,
      promotedReady: cup.cupNumber < CUPS.length && nextDays >= cup.daysRequiredForPromotion,
      newlyClaimedDay: nextDays,
    };
  }

  if (profile.firstPlaceDays > 0 || profile.firstPlaceLastDate !== '') {
    return {
      updated: {
        ...profile,
        firstPlaceDays: 0,
        firstPlaceLastDate: '',
      },
      changed: true,
      promotedReady: false,
      newlyClaimedDay: null,
    };
  }

  return { updated: profile, changed: false, promotedReady: false, newlyClaimedDay: null };
}

const TUTORIAL_SEEN_KEY = 'schoolcraft_tutorial_seen_v1';

function AppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [showTutorial, setShowTutorial] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(TUTORIAL_SEEN_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const anonymousAuthAttemptedRef = useRef(false);

  const [profiles, setProfiles] = useState<LearnerProfile[]>(() =>
    loadLocalProfiles().map(normalizeDailyProgress)
  );
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() =>
    loadActiveProfileId()
  );
  const [cloudLeaderboard, setCloudLeaderboard] = useState<LeaderboardEntry[]>([]);

  const [view, setView] = useState<AppView>('dashboard');
  const [activeMapSubject, setActiveMapSubject] = useState<SubjectId | null>(null);
  const [shopInitialTab, setShopInitialTab] = useState<'monsters' | 'powerups'>('monsters');
  const [showTrophiesModal, setShowTrophiesModal] = useState<boolean>(false);
  const [showGradeModal, setShowGradeModal] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [quizConfig, setQuizConfig] = useState<QuizLaunchConfig>(() =>
    createDailyMixLaunchConfig(false)
  );
  const [ceremonyAchievements, setCeremonyAchievements] = useState<string[]>([]);
  const [ceremonyAchievementIdx, setCeremonyAchievementIdx] = useState(0);
  const [levelUpState, setLevelUpState] = useState<{ oldLevel: number; newLevel: number } | null>(
    null
  );
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => studyMusic.isEnabled());

  const handleCloseTutorial = useCallback(() => {
    setShowTutorial(false);
    try {
      window.localStorage.setItem(TUTORIAL_SEEN_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 850);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (document.body.style.position === 'fixed') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [view, activeProfileId, activeMapSubject]);

  const enqueueGlobalCeremony = useCallback(
    (newAchievementIds: string[], levelUp: { oldLevel: number; newLevel: number } | null) => {
      if (newAchievementIds.length > 0) {
        setCeremonyAchievements((prev) => [...prev, ...newAchievementIds]);
        setCeremonyAchievementIdx(0);
      }
      if (levelUp) {
        setLevelUpState(levelUp);
      }
    },
    []
  );

  useEffect(() => {
    studyMusic.attachLifecycleListeners();
    return () => {
      studyMusic.stop();
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4200);
  }, []);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.profileId === activeProfileId) || null,
    [profiles, activeProfileId]
  );

  const mergedLeaderboard = useMemo(
    () =>
      buildMergedLeaderboard(
        cloudLeaderboard,
        profiles,
        activeProfile?.profileId,
        Boolean(cloudUser)
      ),
    [cloudLeaderboard, profiles, activeProfile?.profileId, cloudUser]
  );

  const refreshCloudData = useCallback(async (user: User) => {
    setLeaderboardLoading(true);
    try {
      // Automatically clean up legacy pre-reset entries & backfill 'Carl-Funke Schule' on existing online students once when verified admin connects
      if (user.emailVerified && user.email === CLOUD_ADMIN_EMAIL) {
        void purgeLegacyCloudLeaderboard();
        await backfillLegacyLeaderboardSchool();
      }

      const [cloudProfs, lb] = await Promise.all([
        loadCloudProfiles(user.uid),
        loadCloudLeaderboard(),
      ]);

      const localNow = loadLocalProfiles();
      const mergedMap = new Map<string, LearnerProfile>();
      for (const p of localNow) {
        mergedMap.set(p.profileId, normalizeDailyProgress(p));
      }
      for (const cp of cloudProfs) {
        const existing = mergedMap.get(cp.profileId);
        if (!existing || cp.xp >= existing.xp) {
          mergedMap.set(cp.profileId, normalizeDailyProgress(cp));
        }
      }
      const mergedList = Array.from(mergedMap.values());
      saveLocalProfiles(mergedList);
      setProfiles(mergedList);

      for (const p of localNow) {
        const inCloud = cloudProfs.some((cp) => cp.profileId === p.profileId);
        if (!inCloud) {
          await syncProfileToCloud(p);
        }
      }

      const refreshedLb = await loadCloudLeaderboard();
      setCloudLeaderboard(refreshedLb.length > 0 ? refreshedLb : lb);
    } catch (err) {
      console.error('Cloud sync warning:', err);
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCloudUser(user);
      setAuthReady(true);
      if (user) {
        void refreshCloudData(user);
      } else {
        setCloudLeaderboard([]);
        // Automatically sign in anonymously so school iPads without Google accounts
        // can immediately participate in the shared Cloud Highscore!
        if (!anonymousAuthAttemptedRef.current) {
          anonymousAuthAttemptedRef.current = true;
          void signInAnonymously(auth).catch((err) => {
            console.warn('Anonymous Cloud Auth not available yet:', err);
          });
        }
      }
    });
    return unsubscribe;
  }, [refreshCloudData]);

  const handleConnectCloud = async () => {
    setCloudBusy(true);
    try {
      const signedInUser = auth.currentUser ?? (await signInAnonymously(auth)).user;
      if (signedInUser) {
        setCloudUser(signedInUser);
        await refreshCloudData(signedInUser);
        showToast('Cloud-Highscore erfolgreich verbunden!');
      }
    } catch (err) {
      console.warn('Anonymous Cloud Auth reconnect failed:', err);
      showToast('Cloud-Highscore konnte nicht verbunden werden. Bitte Internet prüfen.');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleResetCloudLeaderboard = async () => {
    setLeaderboardLoading(true);
    try {
      const deletedCount = await resetCloudLeaderboard();
      setCloudLeaderboard([]);
      showToast(
        deletedCount > 0
          ? `Cloud-Highscores zurückgesetzt (${deletedCount} Einträge gelöscht)!`
          : 'Cloud-Highscores sind jetzt frisch zurückgesetzt!'
      );
    } catch (err) {
      console.error('Reset cloud leaderboard failed:', err);
      showToast('Cloud-Highscores konnten nicht zurückgesetzt werden.');
    } finally {
      setLeaderboardLoading(false);
    }
  };

  const persistProfileChange = useCallback(
    async (updated: LearnerProfile, options?: { syncLeaderboard?: boolean }) => {
      const withAchievements: LearnerProfile = {
        ...updated,
        achievementIds: evaluateAchievements(updated),
        updatedAtIso: new Date().toISOString(),
      };
      const nextList = upsertLocalProfile(withAchievements);
      setProfiles(nextList);

      if (auth.currentUser) {
        try {
          await syncProfileToCloud(withAchievements, options);
          if (options?.syncLeaderboard) {
            const refreshedLb = await loadCloudLeaderboard();
            setCloudLeaderboard(refreshedLb);
          }
        } catch (err) {
          console.error('Could not sync profile update to cloud:', err);
        }
      }
      return withAchievements;
    },
    []
  );

  const handleProfileCreated = async (newProfile: LearnerProfile) => {
    const saved = await persistProfileChange(newProfile, { syncLeaderboard: true });
    setActiveProfileId(saved.profileId);
    saveActiveProfileId(saved.profileId);
    setView('dashboard');
    showToast(`Willkommen in deiner Lernwelt (${getGradeLabel(getProfileGrade(saved))}), ${saved.displayName}!`);
  };

  const handleProfileLoggedIn = (profile: LearnerProfile) => {
    const normalized = normalizeDailyProgress(profile);
    upsertLocalProfile(normalized);
    setProfiles(loadLocalProfiles());
    setActiveProfileId(normalized.profileId);
    saveActiveProfileId(normalized.profileId);
    setView('dashboard');
  };

  const handleLogout = () => {
    if (activeProfile) playBlockClick(activeProfile.soundEnabled);
    setActiveProfileId(null);
    saveActiveProfileId(null);
    setView('dashboard');
  };

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    studyMusic.setEnabled(next);
    if (activeProfile) {
      playBlockClick(activeProfile.soundEnabled);
    }
    showToast(
      next
        ? 'Ruhige Lern-Hintergrundmusik eingeschaltet.'
        : 'Hintergrundmusik ausgeschaltet.'
    );
  };

  const handleUpdateClassSettings = (update: ClassSettingsUpdate) => {
    if (!activeProfile) return;
    const clamped = Math.min(10, Math.max(1, Math.round(update.grade)));
    const currentGrade = getProfileGrade(activeProfile);
    const nextClassLetter = update.classLetter;
    const nextSchool = clamped <= 4 ? update.school || 'Carl-Funke Schule' : 'andere';

    if (clamped === currentGrade) {
      const updatedProfile: LearnerProfile = {
        ...activeProfile,
        classLetter: nextClassLetter,
        school: nextSchool,
      };
      showToast(
        `Gespeichert: Klasse ${clamped}${nextClassLetter || ''}${nextSchool ? ` · ${nextSchool}` : ''}`
      );
      void persistProfileChange(updatedProfile, { syncLeaderboard: true });
      return;
    }

    const newGradeSubjects = getSubjectsForGrade(clamped);
    if (activeMapSubject && !newGradeSubjects.some((s) => s.id === activeMapSubject)) {
      setActiveMapSubject(null);
    }
    if (clamped > 4 && view === 'lernwoerter') {
      setView('dashboard');
    }

    // Save current grade character progression and restore (or start fresh at Level 1!) for nextGrade
    const nextGradeProgressMap: Record<string, GradeProgressSnapshot> = {
      ...(activeProfile.gradeProgress || {}),
      [String(currentGrade)]: extractGradeSnapshot(activeProfile),
    };
    const existingTarget = nextGradeProgressMap[String(clamped)];
    const targetSnap = existingTarget || createFreshGradeSnapshot(clamped);
    const ownedPets = sanitizeOwnedPetIds(targetSnap.ownedPetIds);

    showToast(
      existingTarget
        ? `Willkommen zurück in der ${clamped}${nextClassLetter || ''}. Klasse! Dein Fortschritt wurde geladen.`
        : `Neuer Start in der ${clamped}${nextClassLetter || ''}. Klasse (Level 1)! Dein Fortschritt aus Klasse ${currentGrade} bleibt gespeichert.`
    );

    void persistProfileChange(
      {
        ...activeProfile,
        grade: clamped,
        classLetter: nextClassLetter,
        school: nextSchool,
        xp: targetSnap.xp,
        emeralds: targetSnap.emeralds,
        completedToday: targetSnap.completedToday,
        completedDate: targetSnap.completedDate || getTodayIsoDate(),
        totalCorrect: targetSnap.totalCorrect,
        totalAnswered: targetSnap.totalAnswered,
        bestRoundStreak: targetSnap.bestRoundStreak,
        enabledTopicIds:
          targetSnap.enabledTopicIds && targetSnap.enabledTopicIds.length > 0
            ? targetSnap.enabledTopicIds
            : getDefaultEnabledTopicIdsForGrade(clamped),
        achievementIds: targetSnap.achievementIds || [],
        subjectStats: targetSnap.subjectStats || {},
        currentCup: targetSnap.currentCup || 1,
        firstPlaceDays: targetSnap.firstPlaceDays || 0,
        firstPlaceLastDate: targetSnap.firstPlaceLastDate || '',
        completedNodeIds: targetSnap.completedNodeIds || [],
        defeatedSubjectIds: targetSnap.defeatedSubjectIds || [],
        assembledKeySubjects: targetSnap.assembledKeySubjects || [],
        timedWins: targetSnap.timedWins || 0,
        ownedPetIds: ownedPets,
        activePetId: sanitizeActivePetId(targetSnap.activePetId, ownedPets),
        monsterEvolutions: targetSnap.monsterEvolutions || { bee: 1 },
        nodeStars: targetSnap.nodeStars || {},
        inventory: targetSnap.inventory || { heal_potion: 1, torch_5050: 1 },
        dailyChallengeDate: targetSnap.dailyChallengeDate || getTodayIsoDate(),
        dailyChallengeStats: targetSnap.dailyChallengeStats || { ...DEFAULT_DAILY_CHALLENGE_STATS },
        claimedChallengeIds: targetSnap.claimedChallengeIds || [],
        lernwoerterGroups:
          Array.isArray(targetSnap.lernwoerterGroups) ? targetSnap.lernwoerterGroups : [],
        lernwoerterStats: targetSnap.lernwoerterStats || {},
        gradeProgress: nextGradeProgressMap,
      },
      { syncLeaderboard: true }
    );
  };

  const handleChangeGrade = (nextGrade: number) => {
    if (!activeProfile) return;
    playBlockClick(activeProfile.soundEnabled);
    const clamped = Math.min(10, Math.max(1, Math.round(nextGrade)));
    handleUpdateClassSettings({
      grade: clamped,
      classLetter: activeProfile.classLetter,
      school: clamped <= 4 ? activeProfile.school || 'Carl-Funke Schule' : 'andere',
    });
  };

  const handleToggleTopic = (topicId: string) => {
    if (!activeProfile) return;
    const exists = activeProfile.enabledTopicIds.includes(topicId);
    const nextTopics = exists
      ? activeProfile.enabledTopicIds.filter((id) => id !== topicId)
      : [...activeProfile.enabledTopicIds, topicId];

    void persistProfileChange({
      ...activeProfile,
      enabledTopicIds: nextTopics,
    });
  };

  const handleToggleSubjectAll = (subjectId: SubjectId, enable: boolean) => {
    if (!activeProfile) return;
    const grade = getProfileGrade(activeProfile);
    const topicIdsForSubject = getTopicsForGradeAndSubject(grade, subjectId).map((t) => t.id);
    const withoutSubject = activeProfile.enabledTopicIds.filter(
      (id) => !topicIdsForSubject.includes(id)
    );
    const nextTopics = enable ? [...withoutSubject, ...topicIdsForSubject] : withoutSubject;
    void persistProfileChange({
      ...activeProfile,
      enabledTopicIds: nextTopics,
    });
  };

  const handleChangeDailyTarget = (target: number) => {
    if (!activeProfile) return;
    void persistProfileChange({
      ...activeProfile,
      dailyTarget: target,
    });
  };

  const handleToggleSound = () => {
    if (!activeProfile) return;
    const nextSound = !activeProfile.soundEnabled;
    if (nextSound) playBlockClick(true);
    void persistProfileChange({
      ...activeProfile,
      soundEnabled: nextSound,
    });
  };

  const handleToggleTimerMode = () => {
    if (!activeProfile) return;
    const nextTimer = !activeProfile.timerModeEnabled;
    void persistProfileChange({
      ...activeProfile,
      timerModeEnabled: nextTimer,
    });
  };

  const handleLaunchQuest = (config: QuizLaunchConfig) => {
    if (config.subjectId) {
      setActiveMapSubject(config.subjectId);
    }
    setQuizConfig(config);
    setView('quiz');
  };

  const handleStartQuickQuiz = (subjectId?: SubjectId) => {
    const timerOn = Boolean(activeProfile?.timerModeEnabled);
    const grade = getProfileGrade(activeProfile);
    handleLaunchQuest(
      createDailyMixLaunchConfig(timerOn, subjectId, grade, activeProfile?.lernwoerterGroups)
    );
  };

  const handleAssembleKey = (subjectId: SubjectId) => {
    if (!activeProfile) return;
    const prev = activeProfile.assembledKeySubjects || [];
    if (prev.includes(subjectId)) return;
    const subjName = getSubjectById(subjectId).name;
    showToast(`Schlüssel vereint! Das Endboss-Tor in ${subjName} ist jetzt geöffnet!`);
    void persistProfileChange({
      ...activeProfile,
      assembledKeySubjects: [...prev, subjectId],
    });
  };

  const handleBuyOrActivatePet = (pet: PetDefinition) => {
    if (!activeProfile) return;
    const owned = new Set<PetId>(sanitizeOwnedPetIds(activeProfile.ownedPetIds));
    let nextEmeralds = activeProfile.emeralds;
    const nextEvos = { ...(activeProfile.monsterEvolutions || {}) };
    if (!owned.has(pet.id)) {
      if (activeProfile.emeralds < pet.priceEmeralds) return;
      nextEmeralds -= pet.priceEmeralds;
      owned.add(pet.id);
      nextEvos[pet.id] = 1;
      showToast(`Neues Kampf-Monster im Team: ${pet.name} (${pet.species})!`);
    } else {
      showToast(`${pet.name} ist jetzt dein Standard-Kampfmonster!`);
    }

    void persistProfileChange({
      ...activeProfile,
      emeralds: nextEmeralds,
      ownedPetIds: Array.from(owned),
      activePetId: pet.id,
      monsterEvolutions: nextEvos,
    });
  };

  const handleEvolveMonster = (petId: PetId) => {
    if (!activeProfile) return;
    const owned = sanitizeOwnedPetIds(activeProfile.ownedPetIds);
    if (!owned.includes(petId)) return;
    const currentStage = getMonsterEvolutionStage(activeProfile, petId);
    const nextEvo = getNextEvolutionStage(petId, currentStage);
    if (!nextEvo) return;
    if (activeProfile.emeralds < nextEvo.upgradeCostEmeralds) return;

    const pet = getPetById(petId);
    const prevAch = new Set(activeProfile.achievementIds);
    playEvolutionFanfareSound(activeProfile.soundEnabled);
    showToast(
      `EVOLUTION! ${pet.name} steigt auf Stufe ${nextEvo.stage} (${nextEvo.stageTitle}) auf!`
    );

    void persistProfileChange({
      ...activeProfile,
      emeralds: activeProfile.emeralds - nextEvo.upgradeCostEmeralds,
      monsterEvolutions: {
        ...(activeProfile.monsterEvolutions || {}),
        [petId]: nextEvo.stage,
      },
    }).then((saved) => {
      const newlyUnlocked = saved.achievementIds.filter((id) => !prevAch.has(id));
      if (newlyUnlocked.length > 0) {
        enqueueGlobalCeremony(newlyUnlocked, null);
      }
    });
  };

  const handleSelectMonster = (monsterId: PetId) => {
    if (!activeProfile) return;
    const owned = sanitizeOwnedPetIds(activeProfile.ownedPetIds);
    const safeId = sanitizeActivePetId(monsterId, owned);
    if (safeId === activeProfile.activePetId) return;
    void persistProfileChange({
      ...activeProfile,
      ownedPetIds: owned,
      activePetId: safeId,
    });
  };

  const handleBuyPowerUp = (powerUp: PowerUpDefinition) => {
    if (!activeProfile) return;
    const prevInv = { ...(activeProfile.inventory || {}) };
    const currentStock = prevInv[powerUp.id] || 0;
    if (activeProfile.emeralds < powerUp.priceEmeralds || currentStock >= powerUp.maxStack) return;

    prevInv[powerUp.id] = currentStock + 1;
    showToast(`+1 ${powerUp.name} in dein Inventar gepackt!`);
    void persistProfileChange({
      ...activeProfile,
      emeralds: activeProfile.emeralds - powerUp.priceEmeralds,
      inventory: prevInv,
    });
  };

  const handleClaimDailyChallenge = (challenge: DailyChallengeDefinition) => {
    if (!activeProfile) return;
    const today = getTodayIsoDate();
    const prevClaimed =
      activeProfile.dailyChallengeDate === today ? activeProfile.claimedChallengeIds || [] : [];
    if (prevClaimed.includes(challenge.id)) return;

    const nextInv = { ...(activeProfile.inventory || {}) };
    if (challenge.bonusPowerUp) {
      nextInv[challenge.bonusPowerUp] = Math.min(9, (nextInv[challenge.bonusPowerUp] || 0) + 1);
    }

    const prevAch = new Set(activeProfile.achievementIds);
    const prevLevel = getLevelFromXp(activeProfile.xp).level;
    const nextXp = activeProfile.xp + challenge.rewardXp;
    const nextLevel = getLevelFromXp(nextXp).level;

    showToast(
      `Tages-Challenge abgeholt! +${challenge.rewardXp} XP & +${challenge.rewardEmeralds} Smaragde!`
    );
    void persistProfileChange(
      {
        ...activeProfile,
        xp: nextXp,
        emeralds: activeProfile.emeralds + challenge.rewardEmeralds,
        inventory: nextInv,
        dailyChallengeDate: today,
        claimedChallengeIds: [...prevClaimed, challenge.id],
      },
      { syncLeaderboard: true }
    ).then((saved) => {
      const newlyUnlocked = saved.achievementIds.filter((id) => !prevAch.has(id));
      enqueueGlobalCeremony(
        newlyUnlocked,
        nextLevel > prevLevel ? { oldLevel: prevLevel, newLevel: nextLevel } : null
      );
    });
  };

  const handleUpdateLernwoerterGroups = (nextGroups: LernwortGroup[]) => {
    if (!activeProfile) return;
    void persistProfileChange({
      ...activeProfile,
      lernwoerterGroups: nextGroups,
    });
  };

  const handleCompleteLernwoerterSession = async (result: LernwoerterSessionResult) => {
    if (!activeProfile) return;
    const today = getTodayIsoDate();
    const yesterday = getYesterdayIsoDate();
    const nowIso = new Date().toISOString();

    const nextStats: Record<string, LernwortStat> = { ...(activeProfile.lernwoerterStats || {}) };
    let correctCount = 0;
    for (const item of result.wordOutcomes) {
      const key = getLernwortStatKey(item.word);
      const prev = nextStats[key] || { correct: 0, attempts: 0, streak: 0, lastPracticedIso: '' };
      if (item.correct) correctCount += 1;
      nextStats[key] = {
        correct: prev.correct + (item.correct ? 1 : 0),
        attempts: prev.attempts + 1,
        streak: item.correct ? prev.streak + 1 : 0,
        lastPracticedIso: nowIso,
      };
    }

    let nextStreak = activeProfile.streakDays || 1;
    if (activeProfile.lastActiveDate !== today) {
      nextStreak = activeProfile.lastActiveDate === yesterday ? nextStreak + 1 : 1;
    }

    const prevDeutsch = activeProfile.subjectStats.deutsch || { correct: 0, answered: 0 };
    const nextSubjectStats = {
      ...activeProfile.subjectStats,
      deutsch: {
        correct: prevDeutsch.correct + correctCount,
        answered: prevDeutsch.answered + result.wordOutcomes.length,
      },
    };

    const prevAch = new Set(activeProfile.achievementIds);
    const prevLevel = getLevelFromXp(activeProfile.xp).level;
    const nextXp = activeProfile.xp + result.earnedXp;
    const nextLevel = getLevelFromXp(nextXp).level;

    const saved = await persistProfileChange(
      {
        ...activeProfile,
        xp: nextXp,
        emeralds: activeProfile.emeralds + result.earnedEmeralds,
        streakDays: nextStreak,
        lastActiveDate: today,
        completedDate: today,
        completedToday:
          (activeProfile.completedDate === today ? activeProfile.completedToday : 0) +
          result.wordOutcomes.length,
        totalCorrect: activeProfile.totalCorrect + correctCount,
        totalAnswered: activeProfile.totalAnswered + result.wordOutcomes.length,
        subjectStats: nextSubjectStats,
        lernwoerterStats: nextStats,
      },
      { syncLeaderboard: true }
    );

    const newlyUnlocked = saved.achievementIds.filter((id) => !prevAch.has(id));
    enqueueGlobalCeremony(
      newlyUnlocked,
      nextLevel > prevLevel ? { oldLevel: prevLevel, newLevel: nextLevel } : null
    );
  };

  const handleCompleteRound = async (
    result: QuizRoundCompletionResult
  ): Promise<QuizRoundOutcome> => {
    if (!activeProfile) return { newlyUnlockedAchievementIds: [], levelUp: null };
    const today = getTodayIsoDate();
    const yesterday = getYesterdayIsoDate();

    const correctCount = result.answers.filter((a) => a.correct).length;
    const nextSubjectStats = { ...activeProfile.subjectStats };
    for (const ans of result.answers) {
      const prev = nextSubjectStats[ans.subjectId] || { correct: 0, answered: 0 };
      nextSubjectStats[ans.subjectId] = {
        correct: prev.correct + (ans.correct ? 1 : 0),
        answered: prev.answered + 1,
      };
    }

    let nextStreak = activeProfile.streakDays || 1;
    if (activeProfile.lastActiveDate !== today) {
      nextStreak = activeProfile.lastActiveDate === yesterday ? nextStreak + 1 : 1;
    }

    const prevCompletedNodes = activeProfile.completedNodeIds || [];
    const nextCompletedNodes =
      result.nodeId && result.nodeCleared && !prevCompletedNodes.includes(result.nodeId)
        ? [...prevCompletedNodes, result.nodeId]
        : prevCompletedNodes;

    // Record best star rating (1..3) for completed adventure nodes!
    const nextNodeStars: Record<string, number> = { ...(activeProfile.nodeStars || {}) };
    if (result.nodeId && result.won && result.earnedStars > 0) {
      const prevStars = nextNodeStars[result.nodeId] || 0;
      nextNodeStars[result.nodeId] = Math.max(prevStars, Math.min(3, result.earnedStars));
    }

    // Detect newly unlocked Key Shard for dynamic multi-piece subject keys!
    let unlockedKeyShard: KeyShardCeremonyPayload | null = null;
    if (result.won && quizConfig.subjectId && subjectHasKeySystem(quizConfig.subjectId)) {
      const activeGradeForKey = getProfileGrade(activeProfile);
      const prevKey = getSubjectKeyProgress(
        quizConfig.subjectId,
        prevCompletedNodes,
        activeProfile.nodeStars || {},
        activeProfile.assembledKeySubjects,
        activeGradeForKey
      );
      const nextKey = getSubjectKeyProgress(
        quizConfig.subjectId,
        nextCompletedNodes,
        nextNodeStars,
        activeProfile.assembledKeySubjects,
        activeGradeForKey
      );
      const newlyUnlockedIdx = nextKey.pieces.findIndex(
        (piece, idx) => piece.unlocked && !prevKey.pieces[idx]?.unlocked
      );
      if (newlyUnlockedIdx !== -1) {
        const subjDef = getSubjectById(quizConfig.subjectId);
        const worldTheme = SUBJECT_WORLD_THEMES[quizConfig.subjectId];
        unlockedKeyShard = {
          subjectId: quizConfig.subjectId,
          subjectName: subjDef.name,
          accentHex: worldTheme.accentHex,
          lightHex: worldTheme.lightHex,
          darkHex: worldTheme.darkHex,
          tierLabel: nextKey.pieces[newlyUnlockedIdx].label,
          unlockedPieceIndex: newlyUnlockedIdx,
          pieces: nextKey.pieces.map((p) => ({
            id: p.tier,
            label: p.label,
            unlocked: p.unlocked,
          })),
          alreadyAssembled: nextKey.isAssembled,
        };
      }
    }

    // Merge Lernwörter battle word outcomes into per-word mastery statistics!
    let nextLernwoerterStats = activeProfile.lernwoerterStats;
    if (result.lernwortOutcomes && result.lernwortOutcomes.length > 0) {
      const nowIso = new Date().toISOString();
      const mergedStats: Record<string, LernwortStat> = {
        ...(activeProfile.lernwoerterStats || {}),
      };
      for (const item of result.lernwortOutcomes) {
        const key = getLernwortStatKey(item.word);
        if (!key) continue;
        const prev = mergedStats[key] || { correct: 0, attempts: 0, streak: 0, lastPracticedIso: '' };
        mergedStats[key] = {
          correct: prev.correct + (item.correct ? 1 : 0),
          attempts: prev.attempts + 1,
          streak: item.correct ? prev.streak + 1 : 0,
          lastPracticedIso: nowIso,
        };
      }
      nextLernwoerterStats = mergedStats;
    }

    const prevDefeatedSubjects = activeProfile.defeatedSubjectIds || [];
    const newlyConqueredSubject =
      result.subjectConquered && !prevDefeatedSubjects.includes(result.subjectConquered)
        ? result.subjectConquered
        : undefined;
    const nextDefeatedSubjects = newlyConqueredSubject
      ? [...prevDefeatedSubjects, newlyConqueredSubject]
      : prevDefeatedSubjects;

    const nextInv: Partial<Record<PowerUpId, number>> = { ...(activeProfile.inventory || {}) };
    for (const pid of result.usedPowerUps || []) {
      const cur = nextInv[pid] || 0;
      nextInv[pid] = Math.max(0, cur - 1);
    }

    const prevDailyStats =
      activeProfile.dailyChallengeDate === today && activeProfile.dailyChallengeStats
        ? activeProfile.dailyChallengeStats
        : DEFAULT_DAILY_CHALLENGE_STATS;
    const nextDailyStats = {
      correctToday: prevDailyStats.correctToday + correctCount,
      mobsDefeatedToday: prevDailyStats.mobsDefeatedToday + (result.mobsDefeated || 0),
      roundsWonToday: prevDailyStats.roundsWonToday + (result.won ? 1 : 0),
      bestStreakToday: Math.max(prevDailyStats.bestStreakToday, result.maxStreakInRound),
      timedWinsToday: prevDailyStats.timedWinsToday + (result.wasTimedWin ? 1 : 0),
    };

    const prevLevel = getLevelFromXp(activeProfile.xp).level;
    const prevEvoTier = getWuschelEvolution(prevLevel).tier;
    const nextXp = activeProfile.xp + result.earnedXp;
    const nextLevel = getLevelFromXp(nextXp).level;
    const nextEvo = getWuschelEvolution(nextLevel);

    const prevAchievements = new Set(activeProfile.achievementIds);
    const updatedBase: LearnerProfile = {
      ...activeProfile,
      xp: nextXp,
      emeralds: activeProfile.emeralds + result.earnedEmeralds,
      streakDays: nextStreak,
      lastActiveDate: today,
      completedDate: today,
      completedToday:
        (activeProfile.completedDate === today ? activeProfile.completedToday : 0) +
        result.answers.length,
      totalCorrect: activeProfile.totalCorrect + correctCount,
      totalAnswered: activeProfile.totalAnswered + result.answers.length,
      bestRoundStreak: Math.max(activeProfile.bestRoundStreak, result.maxStreakInRound),
      subjectStats: nextSubjectStats,
      completedNodeIds: nextCompletedNodes,
      nodeStars: nextNodeStars,
      defeatedSubjectIds: nextDefeatedSubjects,
      timedWins: (activeProfile.timedWins || 0) + (result.wasTimedWin ? 1 : 0),
      inventory: nextInv,
      dailyChallengeDate: today,
      dailyChallengeStats: nextDailyStats,
      claimedChallengeIds:
        activeProfile.dailyChallengeDate === today ? activeProfile.claimedChallengeIds || [] : [],
      lernwoerterStats: nextLernwoerterStats,
    };

    const nextMergedForEval = buildMergedLeaderboard(
      cloudLeaderboard,
      profiles.map((p) => (p.profileId === updatedBase.profileId ? updatedBase : p)),
      updatedBase.profileId,
      Boolean(cloudUser)
    );
    const cupCheck = evaluateCupFirstPlaceState(updatedBase, nextMergedForEval);

    const saved = await persistProfileChange(cupCheck.updated, { syncLeaderboard: true });

    if (newlyConqueredSubject) {
      const subjName = getSubjectById(newlyConqueredSubject).name;
      showToast(`LEGENDE! Du hast den Final-Boss geschlagen und ganz ${subjName} besiegt!`);
    } else if (unlockedKeyShard) {
      showToast(
        `Schlüsselteil ${unlockedKeyShard.unlockedPieceIndex + 1}/${unlockedKeyShard.pieces.length} in ${unlockedKeyShard.subjectName} freigeschaltet!`
      );
    } else if (nextEvo.tier > prevEvoTier) {
      showToast(`Neuer Dojo-Rang! Großmeister Wuschel verleiht dir den ${nextEvo.beltName}!`);
    } else if (cupCheck.promotedReady && saved.currentCup < CUPS.length) {
      const nextCupName = getCupByNumber(saved.currentCup + 1).name;
      showToast(`Juhuu! 3 Tage auf 1. Platz – du kannst jetzt in den ${nextCupName} aufsteigen!`);
    } else if (cupCheck.newlyClaimedDay !== null) {
      showToast(
        `Stark! 1. Platz erobert – Tag ${cupCheck.newlyClaimedDay} von 3 für den nächsten Pokal!`
      );
    }

    return {
      newlyUnlockedAchievementIds: saved.achievementIds.filter((id) => !prevAchievements.has(id)),
      unlockedKeyShard,
      levelUp: nextLevel > prevLevel ? { oldLevel: prevLevel, newLevel: nextLevel } : null,
    };
  };

  useEffect(() => {
    if (!activeProfile) return;
    const cupCheck = evaluateCupFirstPlaceState(activeProfile, mergedLeaderboard);
    if (cupCheck.changed) {
      void persistProfileChange(cupCheck.updated).then(() => {
        if (cupCheck.promotedReady && cupCheck.updated.currentCup < CUPS.length) {
          const nextCupName = getCupByNumber(cupCheck.updated.currentCup + 1).name;
          showToast(
            `Juhuu! 3 Tage auf 1. Platz – du kannst jetzt in den ${nextCupName} aufsteigen!`
          );
        } else if (cupCheck.newlyClaimedDay !== null) {
          showToast(
            `Willkommen zurück auf dem 1. Platz! Tag ${cupCheck.newlyClaimedDay} von 3 geschafft!`
          );
        }
      });
    }
  }, [activeProfile, mergedLeaderboard, persistProfileChange, showToast]);

  const handlePromoteCup = async () => {
    if (!activeProfile) return;
    const currentCupDef = getCupByNumber(activeProfile.currentCup || 1);
    if (
      currentCupDef.cupNumber >= CUPS.length ||
      activeProfile.firstPlaceDays < currentCupDef.daysRequiredForPromotion
    ) {
      return;
    }

    const nextCupDef = getCupByNumber(currentCupDef.cupNumber + 1);
    const promotedProfile: LearnerProfile = {
      ...activeProfile,
      currentCup: nextCupDef.cupNumber,
      firstPlaceDays: 0,
      firstPlaceLastDate: '',
    };
    playVictorySound(activeProfile.soundEnabled);
    await persistProfileChange(promotedProfile, { syncLeaderboard: true });
    showToast(
      `Glückwunsch! Du bist jetzt im ${nextCupDef.name} (Pokal ${nextCupDef.cupNumber}/${CUPS.length})!`
    );
  };

  if (!authReady || showSplash) {
    return (
      <div className="min-h-screen mc-world-bg flex flex-col items-center justify-center p-6">
        <ScenicBackdrop />
        <div className="relative z-10 mc-panel-dark border-4 border-[#14110d] px-6 sm:px-10 py-7 sm:py-9 flex flex-col items-center gap-5 max-w-xl w-full text-center shadow-[0_10px_0_rgba(0,0,0,0.45)]">
          <SchoolCraftLogo size="splash" />
          <div className="w-full max-w-xs space-y-2">
            <div className="h-3.5 bg-[#120e0a] border-2 border-[#4d3e31] p-0.5 overflow-hidden">
              <div className="h-full w-3/4 bg-gradient-to-r from-[#ffd046] via-[#5be074] to-[#4cd0ff] animate-pulse" />
            </div>
            <p className="font-pixel text-xs sm:text-sm text-[#f4efe1] tracking-wide">
              Lade SchoolCraft...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!activeProfile) {
    return (
      <>
        <OnboardingFlow
          existingProfiles={profiles}
          cloudUserEmail={cloudUser?.email || null}
          cloudIsAnonymous={Boolean(cloudUser?.isAnonymous)}
          cloudBusy={cloudBusy}
          onConnectCloud={handleConnectCloud}
          onOpenTutorial={() => setShowTutorial(true)}
          onProfileCreated={handleProfileCreated}
          onProfileLoggedIn={handleProfileLoggedIn}
        />
        {showTutorial && (
          <FirstRunTutorialModal soundEnabled={true} onClose={handleCloseTutorial} />
        )}
        <OfflineIndicator />
      </>
    );
  }

  const activeGrade = getProfileGrade(activeProfile);

  const navItems: Array<{
    id: AppView;
    label: string;
    mobileLabel: string;
    icon: typeof Home;
  }> = [
    { id: 'dashboard', label: 'Übersicht', mobileLabel: 'Start', icon: Home },
    { id: 'map', label: 'Abenteuer', mobileLabel: 'Karte', icon: Compass },
    { id: 'goals', label: 'Lernziele', mobileLabel: 'Ziele', icon: SlidersHorizontal },
    { id: 'highscore', label: 'Highscore', mobileLabel: 'Liga', icon: Trophy },
  ];

  const handleSelectNavTab = (tabId: AppView) => {
    playBlockClick(activeProfile.soundEnabled);
    if (tabId === 'map') {
      setActiveMapSubject(null);
    }
    if (tabId === 'highscore' && cloudUser) {
      void refreshCloudData(cloudUser);
    }
    setView(tabId);
  };

  const activeSubjectForTint: SubjectId | null =
    view === 'map'
      ? activeMapSubject
      : view === 'quiz' && quizConfig.subjectId
        ? quizConfig.subjectId
        : null;
  const activeBackdropTint = activeSubjectForTint
    ? SUBJECT_WORLD_THEMES[activeSubjectForTint].backdropTintRgba
    : null;

  return (
    <div className="min-h-screen mc-world-bg flex flex-col">
      <ScenicBackdrop subjectTint={activeBackdropTint} />

      {/* Top Navigation Bar with Logo, 4 Clean Tabs & Hamburger Settings Menu */}
      <header className="sticky top-0 z-30 mc-header-modern text-white w-full">
        <div className="max-w-6xl mx-auto px-2.5 sm:px-5 h-12 sm:h-14 flex items-center justify-between gap-2">
          {/* Zone 1: Logo */}
          <button
            type="button"
            onClick={() => {
              playBlockClick(activeProfile.soundEnabled);
              setView('dashboard');
            }}
            className="mc-pressable min-w-0 shrink bg-transparent border-0 p-0 flex items-center hover:brightness-110"
            aria-label="SchoolCraft Startseite"
          >
            <SchoolCraftLogo size="sm" />
          </button>

          {/* Zone 2: Desktop (lg+) Single-Line Navigation (4 Tabs) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 shrink-0" aria-label="Hauptnavigation">
            {navItems.map((item) => {
              const isActive =
                view === item.id ||
                (view === 'quiz' && quizConfig.nodeId && item.id === 'map') ||
                (view === 'lernwoerter' && item.id === 'goals');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNavTab(item.id)}
                  className={`mc-pressable relative px-3 py-2 text-xs xl:text-sm font-bold whitespace-nowrap shrink-0 bg-transparent border-0 ${
                    isActive ? 'text-[#5be074]' : 'text-[#e6dfd1] hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-2 right-2 bottom-0 h-[3px] transition-all duration-200 ${
                      isActive ? 'bg-[#5be074] opacity-100' : 'bg-[#ffd046] opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Clean Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => {
              playBlockClick(activeProfile.soundEnabled);
              setMenuOpen(true);
            }}
            aria-label="Menü öffnen (Klasse, Musik, Sound, Hilfe, Cloud, Abmelden)"
            aria-expanded={menuOpen}
            className="mc-btn mc-btn-stone px-2.5 sm:px-3 py-1.5 min-h-[38px] text-xs shrink-0 whitespace-nowrap"
          >
            <Menu className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Menü</span>
          </button>
        </div>

        {/* Mobile & Tablet (< lg) 4-Column Touch Navigation Bar (Hidden during Quiz to guarantee Zero-Scroll Battle!) */}
        {view !== 'quiz' && (
          <nav
            className="lg:hidden grid grid-cols-4 border-t border-white/10 bg-[#16110d]/95"
            aria-label="Mobil- und Tablet-Navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                view === item.id || (view === 'lernwoerter' && item.id === 'goals');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNavTab(item.id)}
                  className={`mc-pressable relative flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-2 px-1 text-[11px] sm:text-xs font-bold bg-transparent border-0 active:bg-white/10 ${
                    isActive ? 'text-[#5be074] bg-white/5' : 'text-[#e6dfd1] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden truncate max-w-full">{item.mobileLabel}</span>
                  <span className="hidden sm:inline whitespace-nowrap">{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-2 h-[3px] bg-[#5be074]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        )}
      </header>
      <div className="relative z-20 mc-grass-bar w-full shrink-0" />

      {/* Floating Zero-Layout-Shift Toast Notification (Never adds page height or causes scroll!) */}
      {toastMessage && (
        <div className="fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-xl pointer-events-none">
          <div className="mc-panel-oak px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#181512] shadow-[0_6px_0_rgba(0,0,0,0.4)]">
            {toastMessage}
          </div>
        </div>
      )}

      {/* Active View Content */}
      <main
        className={`relative z-10 flex-1 max-w-6xl w-full mx-auto px-2.5 sm:px-5 ${
          view === 'quiz' ? 'py-1.5 sm:py-2' : 'py-3.5 sm:py-5'
        }`}
      >
        {view === 'dashboard' && (
          <DashboardView
            profile={activeProfile}
            leaderboard={mergedLeaderboard}
            onStartQuickQuiz={handleStartQuickQuiz}
            onOpenMapOverview={() => {
              setActiveMapSubject(null);
              setView('map');
            }}
            onOpenSubjectMap={(subjId) => {
              setActiveMapSubject(subjId);
              setView('map');
            }}
            onOpenShop={(tab = 'monsters') => {
              setShopInitialTab(tab);
              setView('shop');
            }}
            onOpenGoals={() => setView('goals')}
            onOpenLernwoerter={() => setView('lernwoerter')}
            onOpenHighscore={() => {
              setView('highscore');
              if (cloudUser) void refreshCloudData(cloudUser);
            }}
            onOpenTrophies={() => setShowTrophiesModal(true)}
            onClaimDailyChallenge={handleClaimDailyChallenge}
          />
        )}

        {view === 'map' && (
          <SubjectMapView
            profile={activeProfile}
            selectedSubjectId={activeMapSubject}
            onSelectSubject={setActiveMapSubject}
            onStartSubjectMix={(subjId) => handleStartQuickQuiz(subjId)}
            onOpenGoals={() => setView('goals')}
            onLaunchQuest={handleLaunchQuest}
            onAssembleKey={handleAssembleKey}
            onOpenLernwoerter={() => setView('lernwoerter')}
          />
        )}

        {view === 'shop' && (
          <ShopView
            profile={activeProfile}
            initialTab={shopInitialTab}
            onBack={() => setView('dashboard')}
            onBuyOrActivatePet={handleBuyOrActivatePet}
            onEvolveMonster={handleEvolveMonster}
            onBuyPowerUp={handleBuyPowerUp}
          />
        )}

        {view === 'goals' && (
          <GoalsManager
            profile={activeProfile}
            onChangeGrade={handleChangeGrade}
            onToggleTopic={handleToggleTopic}
            onToggleSubjectAll={handleToggleSubjectAll}
            onChangeDailyTarget={handleChangeDailyTarget}
            onStartDailyQuiz={() => handleStartQuickQuiz(undefined)}
            onOpenLernwoerter={() => setView('lernwoerter')}
            onOpenLernwoerterMap={() => {
              setActiveMapSubject('lernwoerter');
              setView('map');
            }}
            onUpdateLernwoerterGroups={handleUpdateLernwoerterGroups}
          />
        )}

        {view === 'lernwoerter' && (
          <LernwoerterView
            profile={activeProfile}
            onBack={() => setView('dashboard')}
            onOpenLernwoerterMap={() => {
              setActiveMapSubject('lernwoerter');
              setView('map');
            }}
            onUpdateGroups={handleUpdateLernwoerterGroups}
            onCompleteSession={handleCompleteLernwoerterSession}
          />
        )}

        {view === 'quiz' && (
          <QuizArena
            profile={activeProfile}
            config={quizConfig}
            onExit={() => {
              if (quizConfig.nodeId) {
                if (quizConfig.subjectId) setActiveMapSubject(quizConfig.subjectId);
                setView('map');
              } else {
                setView('dashboard');
              }
            }}
            onReturnToMap={
              quizConfig.nodeId
                ? () => {
                    if (quizConfig.subjectId) setActiveMapSubject(quizConfig.subjectId);
                    setView('map');
                  }
                : undefined
            }
            onOpenShop={() => {
              setShopInitialTab('monsters');
              setView('shop');
            }}
            onSelectMonster={handleSelectMonster}
            onToggleTimerMode={handleToggleTimerMode}
            onAssembleKey={handleAssembleKey}
            onCompleteRound={handleCompleteRound}
          />
        )}

        {view === 'highscore' && (
          <HighscoreView
            profile={activeProfile}
            entries={mergedLeaderboard}
            cloudConnected={Boolean(cloudUser)}
            cloudEntriesCount={cloudLeaderboard.length}
            isCloudAdmin={Boolean(cloudUser?.emailVerified && cloudUser?.email === CLOUD_ADMIN_EMAIL)}
            cloudBusy={cloudBusy}
            loading={leaderboardLoading}
            onConnectCloud={handleConnectCloud}
            onRefresh={async () => {
              if (cloudUser) await refreshCloudData(cloudUser);
            }}
            onResetCloudLeaderboard={handleResetCloudLeaderboard}
            onPromoteCup={handlePromoteCup}
          />
        )}
      </main>

      {view !== 'quiz' && (
        <footer className="relative z-10 border-t-2 border-[#1c1915]/20 bg-[#fffdf7]/85 backdrop-blur-xs py-3 px-4 text-center text-xs font-semibold text-[#4b453b]">
          SchoolCraft · Block-Abenteuer-Lernwelt · {getGradeLabel(activeGrade)}
        </footer>
      )}

      {/* Header Hamburger Menu Drawer (Klasse xy, Musik, Sound, Hilfe, Cloudspeicher, Abmelden) */}
      {menuOpen && (
        <HeaderMenuDrawer
          profile={activeProfile}
          musicEnabled={musicEnabled}
          cloudUserEmail={cloudUser?.email || null}
          cloudIsAnonymous={Boolean(cloudUser?.isAnonymous)}
          cloudBusy={cloudBusy}
          onClose={() => setMenuOpen(false)}
          onOpenGradeSettings={() => setShowGradeModal(true)}
          onToggleMusic={handleToggleMusic}
          onToggleSound={handleToggleSound}
          onOpenTutorial={() => setShowTutorial(true)}
          onConnectCloud={() => void handleConnectCloud()}
          onLogout={handleLogout}
        />
      )}

      {/* Grade / Class Letter / School Settings Modal (Same Slider UI as Onboarding!) */}
      {showGradeModal && (
        <GradeSettingsModal
          profile={activeProfile}
          onSave={handleUpdateClassSettings}
          onClose={() => setShowGradeModal(false)}
        />
      )}

      {/* Trophies / Erfolge Dialog */}
      {showTrophiesModal && (
        <TrophiesModal profile={activeProfile} onClose={() => setShowTrophiesModal(false)} />
      )}

      {/* First-Run / On-Demand Illustrated Tutorial Modal led by Wuschel */}
      {showTutorial && (
        <FirstRunTutorialModal
          soundEnabled={activeProfile.soundEnabled}
          onClose={handleCloseTutorial}
        />
      )}

      {/* STRICT NON-OVERLAPPING GLOBAL CEREMONY QUEUE (1. Achievements one-by-one -> 2. Level-Up!) */}
      {(() => {
        const activeAchId = ceremonyAchievements[ceremonyAchievementIdx];
        const activeAch = activeAchId ? getAchievementById(activeAchId) : undefined;
        if (activeAch) {
          return (
            <AchievementUnlockModal
              achievement={activeAch}
              currentIndex={ceremonyAchievementIdx}
              totalCount={ceremonyAchievements.length}
              soundEnabled={activeProfile.soundEnabled}
              onContinue={() => {
                if (ceremonyAchievementIdx + 1 < ceremonyAchievements.length) {
                  setCeremonyAchievementIdx((i) => i + 1);
                } else {
                  setCeremonyAchievements([]);
                  setCeremonyAchievementIdx(0);
                }
              }}
            />
          );
        }
        if (levelUpState) {
          return (
            <SenseiLevelUpModal
              oldLevel={levelUpState.oldLevel}
              newLevel={levelUpState.newLevel}
              displayName={activeProfile.displayName}
              soundEnabled={activeProfile.soundEnabled}
              onClose={() => setLevelUpState(null)}
              onOpenShop={() => {
                setLevelUpState(null);
                setShopInitialTab('monsters');
                setView('shop');
              }}
            />
          );
        }
        return null;
      })()}

      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
