export type SubjectId =
  | 'mathe'
  | 'deutsch'
  | 'lernwoerter'
  | 'englisch'
  | 'sachunterricht'
  | 'religion'
  | 'biologie'
  | 'physik'
  | 'chemie'
  | 'geschichte'
  | 'geografie'
  | 'informatik'
  | 'politik';

export type LernwortTaskType =
  | 'spelling'
  | 'syllables'
  | 'casing'
  | 'typing'
  | 'variants'
  | 'mixed';

export type DifficultyTier = 'easy' | 'medium' | 'hard';

export type MapNodeKind = 'stage' | 'miniboss' | 'finalboss' | 'dungeon';

export type BossMobId =
  | 'zombie'
  | 'slime'
  | 'creeper'
  | 'skeleton'
  | 'spider'
  | 'blaze'
  | 'guardian'
  | 'enderman'
  | 'witch'
  | 'wither'
  | 'enderdragon';

export type WuschelMood = 'happy' | 'wink' | 'celebrate' | 'frown' | 'curious';

export type AppView =
  | 'dashboard'
  | 'map'
  | 'shop'
  | 'goals'
  | 'quiz'
  | 'highscore'
  | 'trophies'
  | 'lernwoerter';

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  shortName: string;
  description: string;
  blockColor: string;
  blockLight: string;
  blockDark: string;
  accentText: string;
  blockLabel: string;
  artworkUrl: string;
  minGrade?: number;
  maxGrade?: number;
}

export interface TopicDefinition {
  id: string;
  subjectId: SubjectId;
  title: string;
  shortTitle: string;
  description: string;
  gradeTag: string;
  grade?: number;
}

export type QuestionKind =
  | 'choice'
  | 'input'
  | 'boolean'
  | 'order'
  | 'match'
  | 'cloze';

export interface MatchPair {
  left: string;
  right: string;
}

export interface QuizQuestion {
  id: string;
  subjectId: SubjectId;
  topicId: string;
  difficulty: DifficultyTier;
  kind: QuestionKind;
  prompt: string;
  /** Optional alternate phrasings picked randomly so repeats feel fresh */
  promptVariants?: string[];
  options?: string[];
  /** For 'order' (Duolingo sentence/sequence builder): tokens in exact correct order */
  orderTokens?: string[];
  /** For 'match' (Anton/Duolingo pair matcher): 3-4 pairs to link */
  matchPairs?: MatchPair[];
  /** For 'cloze' (fill-in-the-blank chip sentence): uses '___' for the blank */
  clozeTemplate?: string;
  clozeOptions?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  hint: string;
  explanation: string;
  placeholder?: string;
  /** Optional word to read aloud via German SpeechSynthesis in QuizArena */
  speakWord?: string;
  /** When true (e.g. Lernwörter dictation), enforces exact German Groß-/Kleinschreibung */
  caseSensitive?: boolean;
  /** Underlying Lernwort tracked for per-word mastery statistics */
  lernwortTarget?: string;
}

export type CombatStyle = 'melee' | 'magic' | 'ranged';

export type WeaponKind =
  | 'sword'
  | 'axe'
  | 'hammer'
  | 'bow'
  | 'crossbow'
  | 'wand'
  | 'staff'
  | 'orb';

export interface CombatProfile {
  style: CombatStyle;
  styleLabel: string;
  weaponKind: WeaponKind;
  weaponName: string;
  attackName: string;
  colorHex: string;
  secondaryHex: string;
}

export type MobToughness = 'fragile' | 'normal' | 'robust' | 'boss';

export interface BattleMobEntry {
  mob: BossMobId;
  name: string;
  hp: number;
  isBoss?: boolean;
  toughness?: MobToughness;
  /** XP awarded immediately upon defeating this mob */
  xpReward?: number;
}

export interface QuizLaunchConfig {
  mode: 'daily' | 'stage' | 'miniboss' | 'finalboss' | 'dungeon';
  grade?: number;
  subjectId?: SubjectId;
  topicId?: string;
  difficulty?: DifficultyTier;
  nodeId?: string;
  title: string;
  subtitle: string;
  description?: string;
  bossMob?: BossMobId;
  bossName?: string;
  /** Biome- and subject-matched mob wave(s) fought in the 3D Battle Arena */
  mobWave?: BattleMobEntry[];
  questionCount: number;
  /** How many good monsters the player may bring into this battle (1 for Easy, 2 for Medium/Daily, 3 for Hard/Final-Boss) */
  maxSquadSize?: number;
  /** True on high-level / Hard & Final-Boss rounds: monsters reduced to 0 HP are K.O. and vanish from the round */
  enableMonsterKo?: boolean;
  timeLimitEnabled: boolean;
  secondsPerQuestion: number;
  rewardBonusXp: number;
  rewardBonusEmeralds: number;
  /** Dynamic Lernwörter mission payload (used when subjectId === 'lernwoerter') */
  lernwortWords?: string[];
  lernwortTaskType?: LernwortTaskType;
  lernwortGroupTitle?: string;
}

export interface SubjectProgress {
  correct: number;
  answered: number;
}

export interface AvatarConfig {
  skinTone: string;
  hairColor: string;
  shirtColor: string;
  pantsColor: string;
}

export interface EquippedCosmetics {
  hatId: string;
  weaponId: string;
  capeId: string;
  armorId: string;
}

export type PetId =
  | 'none'
  | 'bee'
  | 'axolotl'
  | 'turtle'
  | 'allay'
  | 'emerald_parrot'
  | 'wolf_knight'
  | 'ice_fox'
  | 'flame_owl'
  | 'mini_golem'
  | 'ender_cat'
  | 'crystal_deer'
  | 'phoenix_dragon';

export type PowerUpId =
  | 'heal_potion'
  | 'torch_5050'
  | 'ice_shield'
  | 'lightning_sword'
  | 'time_crystal'
  | 'diamond_meteor'
  | 'emerald_rush';

export interface DailyChallengeStats {
  correctToday: number;
  mobsDefeatedToday: number;
  roundsWonToday: number;
  bestStreakToday: number;
  timedWinsToday: number;
}

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  skinTone: '#f1c29b',
  hairColor: '#4c3220',
  shirtColor: '#2596be',
  pantsColor: '#374878',
};

export const DEFAULT_EQUIPPED_COSMETICS: EquippedCosmetics = {
  hatId: 'none',
  weaponId: 'wood_sword',
  capeId: 'none',
  armorId: 'none',
};

export const DEFAULT_DAILY_CHALLENGE_STATS: DailyChallengeStats = {
  correctToday: 0,
  mobsDefeatedToday: 0,
  roundsWonToday: 0,
  bestStreakToday: 0,
  timedWinsToday: 0,
};

export type WortartId = 'nomen' | 'verb' | 'adjektiv' | 'sonstiges';

export interface LernwortGroup {
  id: string;
  title: string;
  words: string[];
  /** Optional per-word part-of-speech (Wortart) color assignment */
  wordTypes?: Record<string, WortartId>;
  /** When true (default), this group automatically creates an Adventure Map Zone */
  enabled?: boolean;
  createdAtIso: string;
}

export interface LernwortStat {
  correct: number;
  attempts: number;
  streak: number;
  lastPracticedIso: string;
}

/**
 * Character progression scoped to a single school grade (1..10).
 * Switching to a new grade starts a fresh character progression at Level 1,
 * while preserving the saved snapshot of previously played grades.
 */
export interface GradeProgressSnapshot {
  xp: number;
  emeralds: number;
  completedToday: number;
  completedDate: string;
  totalCorrect: number;
  totalAnswered: number;
  bestRoundStreak: number;
  enabledTopicIds: string[];
  achievementIds: string[];
  subjectStats: Record<string, SubjectProgress>;
  currentCup: number;
  firstPlaceDays: number;
  firstPlaceLastDate: string;
  completedNodeIds: string[];
  defeatedSubjectIds: SubjectId[];
  /** Subjects whose collected puzzle key shards have been assembled to open the Endboss Gate */
  assembledKeySubjects?: SubjectId[];
  timedWins: number;
  ownedPetIds?: PetId[];
  activePetId?: PetId;
  monsterEvolutions?: Record<string, number>;
  nodeStars?: Record<string, number>;
  inventory?: Partial<Record<PowerUpId, number>>;
  dailyChallengeDate?: string;
  dailyChallengeStats?: DailyChallengeStats;
  claimedChallengeIds?: string[];
  lernwoerterGroups?: LernwortGroup[];
  lernwoerterStats?: Record<string, LernwortStat>;
}

export type ClassLetter = 'a' | 'b' | 'c' | 'd' | 'e' | 'f';

export const CLASS_LETTERS: readonly ClassLetter[] = ['a', 'b', 'c', 'd', 'e', 'f'] as const;

export type SchoolOption = 'Carl-Funke Schule' | 'andere';

export const SCHOOL_OPTIONS: readonly SchoolOption[] = ['Carl-Funke Schule', 'andere'] as const;

export const DEFAULT_LEGACY_SCHOOL: SchoolOption = 'Carl-Funke Schule';

export interface LearnerProfile {
  profileId: string;
  ownerId?: string;
  username: string;
  displayName: string;
  age: number;
  /** School grade 1..10 (defaults to 4 for existing legacy profiles) */
  grade?: number;
  /** Optional lowercase class letter a..f (e.g. 4a, 4b) */
  classLetter?: ClassLetter;
  /** Optional school selection for grades 1–4 ('Carl-Funke Schule' or 'andere') */
  school?: SchoolOption;
  /** @deprecated Legacy local PIN hash kept optional for backward compatibility */
  passwordHash?: string;
  /** @deprecated Legacy local PIN salt kept optional for backward compatibility */
  passwordSalt?: string;
  xp: number;
  emeralds: number;
  streakDays: number;
  lastActiveDate: string;
  dailyTarget: number;
  completedToday: number;
  completedDate: string;
  totalCorrect: number;
  totalAnswered: number;
  bestRoundStreak: number;
  enabledTopicIds: string[];
  achievementIds: string[];
  subjectStats: Record<string, SubjectProgress>;
  soundEnabled: boolean;
  currentCup: number;
  firstPlaceDays: number;
  firstPlaceLastDate: string;
  completedNodeIds: string[];
  defeatedSubjectIds: SubjectId[];
  /** Subjects whose collected puzzle key shards have been assembled to unlock the Endboss */
  assembledKeySubjects?: SubjectId[];
  timedWins: number;
  timerModeEnabled: boolean;
  // Monsters, Evolutions, Stars, Power-Up Inventory & Daily Challenges
  avatarConfig?: AvatarConfig;
  ownedItemIds?: string[];
  equippedItems?: EquippedCosmetics;
  ownedPetIds?: PetId[];
  activePetId?: PetId;
  /** Map of PetId -> evolution stage (1, 2, or 3) */
  monsterEvolutions?: Record<string, number>;
  /** Map of adventure nodeId -> best earned star rating (0..3) */
  nodeStars?: Record<string, number>;
  inventory?: Partial<Record<PowerUpId, number>>;
  dailyChallengeDate?: string;
  dailyChallengeStats?: DailyChallengeStats;
  claimedChallengeIds?: string[];
  /** Per-grade character progression snapshots (keys: "1".."10") */
  gradeProgress?: Record<string, GradeProgressSnapshot>;
  /** Grades 1-4 Deutsch Lernwörter lists for the active grade */
  lernwoerterGroups?: LernwortGroup[];
  /** Per-word mastery statistics for Lernwörter */
  lernwoerterStats?: Record<string, LernwortStat>;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface LeaderboardEntry {
  entryId: string;
  ownerId: string;
  profileId: string;
  username: string;
  xp: number;
  level: number;
  emeralds: number;
  streakDays: number;
  totalCorrect: number;
  achievementIds: string[];
  currentCup?: number;
  grade?: number;
  classLetter?: ClassLetter;
  school?: SchoolOption;
  isPublic: boolean;
  isCurrentProfile?: boolean;
  source: 'cloud' | 'local';
}

export type AchievementIconKind =
  | 'block'
  | 'flame'
  | 'stars'
  | 'globe'
  | 'heart_shield'
  | 'banner'
  | 'pickaxe'
  | 'sun'
  | 'star_streak'
  | 'skull_sword'
  | 'chest'
  | 'lightning'
  | 'abacus'
  | 'quill'
  | 'compass'
  | 'leaf'
  | 'heart'
  | 'dragon'
  | 'crown'
  | 'emerald'
  | 'diamond'
  | 'legend_shield'
  | 'evolution'
  | 'three_stars';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  tier: 'Holz' | 'Eisen' | 'Gold' | 'Diamant' | 'Smaragd';
  colorHex: string;
  lightHex: string;
  darkHex: string;
  iconKind: AchievementIconKind;
  flavorTag?: string;
  checkUnlocked: (profile: LearnerProfile) => boolean;
}

export const VALIDATION_CONSTANTS = {
  USERNAME_REGEX: /^[a-zA-Z0-9_-]+$/,
  MIN_USERNAME: 3,
  MAX_USERNAME: 24,
  MIN_DISPLAY_NAME: 1,
  MAX_DISPLAY_NAME: 40,
  MIN_AGE: 5,
  MAX_AGE: 99,
  MIN_GRADE: 1,
  MAX_GRADE: 10,
  MIN_PASSWORD: 4,
  MAX_ARRAY_LEN: 80,
  MAX_ACHIEVEMENTS_LEN: 30,
  MAX_TOPICS_LEN: 120,
  MAX_NODES_LEN: 600,
};

export function getProfileGrade(profile?: Pick<LearnerProfile, 'grade'> | null): number {
  const g = Number(profile?.grade);
  if (!Number.isFinite(g) || g < 1) return 4;
  return Math.min(10, Math.max(1, Math.round(g)));
}

export function getGradeLabel(grade: number): string {
  const g = Math.min(10, Math.max(1, Math.round(grade)));
  return g <= 4 ? `${g}. Klasse (Grundschule)` : `${g}. Klasse (Sek. I)`;
}

/**
 * Progressive RPG XP requirement to advance from `level` to `level + 1`:
 * Lv 1→2: 120 XP | Lv 2→3: 200 XP | Lv 3→4: 320 XP | Lv 4→5: 480 XP |
 * Lv 5→6: 670 XP | Lv 8→9: 1460 XP | Lv 15→16: 4560 XP
 */
export function getXpRequiredForNextLevel(level: number): number {
  const n = Math.max(1, Math.floor(level)) - 1;
  return Math.round((120 + 65 * n + 18 * n * n) / 10) * 10;
}

export function getLevelFromXp(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  let remaining = Math.max(0, Math.floor(xp));
  let level = 1;
  let required = getXpRequiredForNextLevel(level);

  while (remaining >= required && level < 99) {
    remaining -= required;
    level += 1;
    required = getXpRequiredForNextLevel(level);
  }

  const progressPercent = Math.min(100, Math.round((remaining / Math.max(1, required)) * 100));
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: required,
    progressPercent,
  };
}

export interface WuschelEvolutionInfo {
  tier: 1 | 2 | 3 | 4 | 5;
  title: string;
  beltName: string;
  beltColor: string;
  gearDescription: string;
  senseiQuote: string;
  nextLevel: number | null;
  badgeColor: string;
}

export function getWuschelEvolution(level: number): WuschelEvolutionInfo {
  if (level >= 15) {
    return {
      tier: 5,
      title: 'Diamant-Großmeister',
      beltName: 'Diamant-Gurt',
      beltColor: '#4fa8c7',
      gearDescription: 'Diamant-Meisterrüstung, Krone, Königs-Umhang & Kristall-Aura',
      senseiQuote:
        'Du hast wahre Großmeister-Stärke erreicht! Dein Wissen funkelt heller als jeder Diamant-Block.',
      nextLevel: null,
      badgeColor: '#58b4d1',
    };
  }
  if (level >= 10) {
    return {
      tier: 4,
      title: 'Gold-Meister',
      beltName: 'Goldener Gurt',
      beltColor: '#c99a36',
      gearDescription: 'Goldene Meister-Krone, Gold-Schulterrüstung & Ehren-Umhang',
      senseiQuote:
        'Beeindruckende Disziplin! Wie ein wahrer Meister bleibst du auch gegen starke Bosse ruhig und klug.',
      nextLevel: 15,
      badgeColor: '#d9ae4e',
    };
  }
  if (level >= 6) {
    return {
      tier: 3,
      title: 'Eisen-Kämpfer',
      beltName: 'Blauer Gurt',
      beltColor: '#4a80ab',
      gearDescription: 'Silberne Trainingsrüstung, Stirnschutz & roter Dojo-Umhang',
      senseiQuote:
        'Dein Training zahlt sich aus! Du kämpfst jetzt wie ein echter Eisen-Kämpfer – weiter zum Gold-Meister!',
      nextLevel: 10,
      badgeColor: '#b7c4d1',
    };
  }
  if (level >= 3) {
    return {
      tier: 2,
      title: 'Smaragd-Schüler',
      beltName: 'Grüner Gurt',
      beltColor: '#4e995b',
      gearDescription: 'Grünes Sensei-Stirnband, Smaragd-Abzeichen & Trainings-Rucksack',
      senseiQuote:
        'Sehr stark, junger Schüler! Deine Grundlagen sitzen schon richtig gut – jetzt schärfen wir deine Technik!',
      nextLevel: 6,
      badgeColor: '#5ea86b',
    };
  }
  return {
    tier: 1,
    title: 'Dojo-Novize',
    beltName: 'Weißer Gurt',
    beltColor: '#c45a4d',
    gearDescription: 'Rotes Sensei-Stirnband & goldene Trainings-Marke',
    senseiQuote:
      'Willkommen im Dojo, junger Novize! Jeder Großmeister beginnt beim ersten Schritt – ich trainiere dich bis ganz nach oben!',
    nextLevel: 3,
    badgeColor: '#d6a469',
  };
}

export function getSenseiLevelUpQuote(newLevel: number, displayName: string): {
  headline: string;
  message: string;
  unlockHint?: string;
} {
  const name = displayName.trim() || 'Schüler';
  if (newLevel === 2) {
    return {
      headline: `Starker Fortschritt, ${name}!`,
      message: `Wuff! Level 2 erreicht! Du wirst ein immer klügerer Monster-Trainer – dein Team ist stolz auf dich!`,
      unlockHint: 'Neu im Shop: Korallen-Schildkröte Panzi (4 ♥) & das Eis-Schild Power-Up!',
    };
  }
  if (newLevel === 3) {
    return {
      headline: `Grüner Gurt erreicht, ${name}!`,
      message: `Hervorragend trainiert! Du steigst zum Smaragd-Schüler auf – auch mein Dojo-Outfit passt sich deinem Rang an!`,
      unlockHint: 'Neu im Shop: Licht-Allay Flitzi mit goldenem Licht-Stab!',
    };
  }
  if (newLevel === 4) {
    return {
      headline: `Level 4 gemeistert, ${name}!`,
      message: `Dein Trainingsfleiß zahlt sich aus! Du schaltest jetzt stärkere Ausrüstung für spannende Kämpfe frei.`,
      unlockHint: 'Neu freigeschaltet: 2 Power-Up-Plätze, Smaragd-Papagei Kiki & Blitz-Schlag!',
    };
  }
  if (newLevel === 5) {
    return {
      headline: `Mutig nach vorn, ${name}!`,
      message: `Level 5! Du hältst Kurs wie ein echter Abenteurer – die nächste Stufe zum Eisen-Kämpfer ist ganz nah!`,
      unlockHint: 'Neu im Shop: Ritter-Wolf Bello mit Diamant-Schwert & der Zeit-Kristall!',
    };
  }
  if (newLevel === 6) {
    return {
      headline: `Willkommen bei den Kämpfern, ${name}!`,
      message: `Level 6! Deine Strategie ist messerscharf – jetzt trägst du den Blauen Gurt des Eisen-Kämpfers!`,
      unlockHint: 'Neu im Shop: Schnee-Fuchs Flocke mit mächtigem Eis-Kristall!',
    };
  }
  if (newLevel === 7) {
    return {
      headline: `Strahlende Stärke, ${name}!`,
      message: `Level 7! Dein Wissen wächst mit jedem Kampf – die Feuer-Eule wartet schon im Shop auf dich!`,
      unlockHint: 'Neu im Shop: Feuer-Eule Fünkchen mit Sonnen-Stab!',
    };
  }
  if (newLevel === 8) {
    return {
      headline: `Meisterhafte Energie, ${name}!`,
      message: `Level 8! Selbst starke Bosse zittern vor deinem Monster-Team – weiter so!`,
      unlockHint: 'Neu freigeschaltet: 3 Power-Up-Plätze, Eisen-Golem Klotz & Diamant-Meteor!',
    };
  }
  if (newLevel === 10) {
    return {
      headline: `Verneigung vor dem Gold-Meister!`,
      message: `Unglaublich, ${name}! Level 10 – du hast den Goldenen Gurt verdient. Nur echte Meister erreichen diesen Rang!`,
      unlockHint: 'Neu im Shop: Sternen-Katze Luna & Smaragd-Fieber (+50% Beute)!',
    };
  }
  if (newLevel === 12) {
    return {
      headline: `Volle Meister-Power, ${name}!`,
      message: `Level 12! Du führst dein Monster-Team wie ein Großmeister. Alle 4 Power-Up-Plätze gehören jetzt dir!`,
      unlockHint: 'Neu freigeschaltet: 4 Power-Up-Plätze & Kristall-Hirsch Aurelia!',
    };
  }
  if (newLevel >= 15) {
    return {
      headline: `Diamant-Großmeister ${name}!`,
      message: `Wuff-wuff! Level ${newLevel}! Du bist eine echte Legende im Wuschel-Dojo. Mein voller Respekt!`,
      unlockHint:
        newLevel === 15
          ? 'Legendär freigeschaltet: Mini-Phönixdrache Ignis im Monster-Shop!'
          : undefined,
    };
  }
  return {
    headline: `Level ${newLevel} gemeistert, ${name}!`,
    message: `Stark gemacht! Mit jeder richtigen Antwort wächst dein Trainer-Rang. Bleib dran – die nächste Stufe ruft schon!`,
  };
}
