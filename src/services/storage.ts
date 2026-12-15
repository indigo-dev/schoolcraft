import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  AvatarConfig,
  CLASS_LETTERS,
  ClassLetter,
  DailyChallengeStats,
  DEFAULT_AVATAR_CONFIG,
  DEFAULT_DAILY_CHALLENGE_STATS,
  DEFAULT_EQUIPPED_COSMETICS,
  DEFAULT_LEGACY_SCHOOL,
  EquippedCosmetics,
  getLevelFromXp,
  GradeProgressSnapshot,
  LeaderboardEntry,
  LearnerProfile,
  LernwortGroup,
  LernwortStat,
  PetId,
  PowerUpId,
  SCHOOL_OPTIONS,
  SchoolOption,
  SubjectId,
  VALIDATION_CONSTANTS,
  WortartId,
} from '../types';
import { getTodayIsoDate } from '../utils/crypto';

const LOCAL_PROFILES_KEY = 'wuschelblock_profiles_v1';
const ACTIVE_PROFILE_KEY = 'wuschelblock_active_profile_v1';
const LEGACY_LB_PURGED_KEY = 'wuschelblock_legacy_lb_purged_s3';
const LEGACY_SCHOOL_BACKFILLED_KEY = 'schoolcraft_legacy_school_backfilled_v1';

export const CLOUD_ADMIN_EMAIL = 'dj.lenz@gmail.com';
const LEADERBOARD_COLLECTION = 'leaderboard_s3';
const LEGACY_LEADERBOARD_COLLECTIONS = ['leaderboard', 'leaderboard_s2'] as const;

const VALID_CLASS_LETTERS = new Set<string>(CLASS_LETTERS);
const VALID_SCHOOL_OPTIONS = new Set<string>(SCHOOL_OPTIONS);

export function sanitizeOptionalClassLetter(raw: unknown): ClassLetter | undefined {
  if (typeof raw !== 'string') return undefined;
  const lower = raw.trim().toLowerCase();
  return VALID_CLASS_LETTERS.has(lower) ? (lower as ClassLetter) : undefined;
}

export function sanitizeOptionalSchool(raw: unknown): SchoolOption | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return VALID_SCHOOL_OPTIONS.has(trimmed) ? (trimmed as SchoolOption) : undefined;
}

const VALID_OWNABLE_PETS = new Set<PetId>([
  'bee',
  'axolotl',
  'turtle',
  'allay',
  'emerald_parrot',
  'wolf_knight',
  'ice_fox',
  'flame_owl',
  'mini_golem',
  'ender_cat',
  'crystal_deer',
  'phoenix_dragon',
]);

export function sanitizeOwnedPetIds(raw: unknown): PetId[] {
  const seen = new Set<PetId>(['bee']);
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && VALID_OWNABLE_PETS.has(item as PetId)) {
        seen.add(item as PetId);
      }
    }
  }
  return Array.from(seen).slice(0, 20);
}

export function sanitizeActivePetId(raw: unknown, owned: PetId[]): PetId {
  if (typeof raw === 'string' && VALID_OWNABLE_PETS.has(raw as PetId) && owned.includes(raw as PetId)) {
    return raw as PetId;
  }
  return owned[0] || 'bee';
}

const VALID_WORTARTEN = new Set<WortartId>(['nomen', 'verb', 'adjektiv', 'sonstiges']);

export function sanitizeLernwoerterGroups(raw: unknown): LernwortGroup[] {
  if (!Array.isArray(raw)) return [];
  const groups: LernwortGroup[] = [];
  for (const item of raw.slice(0, 35)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<LernwortGroup>;
    const id = String(obj.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
    const title = String(obj.title || '').trim().slice(0, 64);
    const rawWords = Array.isArray(obj.words) ? obj.words : [];
    const words: string[] = [];
    const seen = new Set<string>();
    for (const w of rawWords) {
      if (typeof w === 'string') {
        const cleaned = w.trim().slice(0, 42);
        if (cleaned.length >= 2 && !seen.has(cleaned)) {
          seen.add(cleaned);
          words.push(cleaned);
          if (words.length >= 50) break;
        }
      }
    }
    if (id && title && words.length > 0) {
      const sanitizedWordTypes: Record<string, WortartId> = {};
      if (obj.wordTypes && typeof obj.wordTypes === 'object') {
        for (const [k, v] of Object.entries(obj.wordTypes)) {
          const cleanKey = k.trim().slice(0, 42);
          if (seen.has(cleanKey) && typeof v === 'string' && VALID_WORTARTEN.has(v as WortartId)) {
            sanitizedWordTypes[cleanKey] = v as WortartId;
          }
        }
      }
      groups.push({
        id,
        title,
        words,
        ...(Object.keys(sanitizedWordTypes).length > 0 ? { wordTypes: sanitizedWordTypes } : {}),
        createdAtIso: typeof obj.createdAtIso === 'string' ? obj.createdAtIso.slice(0, 40) : new Date().toISOString(),
        enabled: obj.enabled !== false,
      });
    }
  }
  return groups;
}

export function sanitizeLernwoerterStats(raw: unknown): Record<string, LernwortStat> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, LernwortStat> = {};
  Object.entries(raw as Record<string, Partial<LernwortStat>>)
    .slice(0, 380)
    .forEach(([k, v]) => {
      const key = k.trim().slice(0, 42);
      if (!key || !v || typeof v !== 'object') return;
      out[key] = {
        correct: Math.min(10000, Math.max(0, Math.floor(Number(v.correct) || 0))),
        attempts: Math.min(10000, Math.max(0, Math.floor(Number(v.attempts) || 0))),
        streak: Math.min(1000, Math.max(0, Math.floor(Number(v.streak) || 0))),
        lastPracticedIso: typeof v.lastPracticedIso === 'string' ? v.lastPracticedIso.slice(0, 40) : '',
      };
    });
  return out;
}

function sanitizeGradeProgressMap(raw: unknown): Record<string, GradeProgressSnapshot> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, GradeProgressSnapshot> = {};
  Object.entries(raw as Record<string, Partial<GradeProgressSnapshot>>)
    .slice(0, 10)
    .forEach(([gradeKey, snap]) => {
      const numGrade = Number(gradeKey);
      if (!Number.isInteger(numGrade) || numGrade < 1 || numGrade > 10 || !snap || typeof snap !== 'object') {
        return;
      }
      const owned = sanitizeOwnedPetIds(snap.ownedPetIds);
      const subjectStats: Record<string, { correct: number; answered: number }> = {};
      Object.entries(snap.subjectStats || {})
        .slice(0, 20)
        .forEach(([sk, sv]) => {
          subjectStats[sk.slice(0, 32)] = {
            correct: Math.max(0, Math.floor(Number(sv?.correct) || 0)),
            answered: Math.max(0, Math.floor(Number(sv?.answered) || 0)),
          };
        });
      const nodeStars: Record<string, number> = {};
      Object.entries(snap.nodeStars || {})
        .slice(0, 300)
        .forEach(([nk, nv]) => {
          const cleanK = nk.trim().slice(0, 64);
          if (cleanK) nodeStars[cleanK] = Math.min(3, Math.max(0, Math.floor(Number(nv) || 0)));
        });
      const monsterEvolutions: Record<string, number> = {};
      Object.entries(snap.monsterEvolutions || {})
        .slice(0, 20)
        .forEach(([mk, mv]) => {
          const cleanK = mk.trim().slice(0, 32);
          if (cleanK) monsterEvolutions[cleanK] = Math.min(3, Math.max(1, Math.floor(Number(mv) || 1)));
        });

      out[String(numGrade)] = {
        xp: Math.min(10000000, Math.max(0, Math.floor(Number(snap.xp) || 0))),
        emeralds: Math.min(10000000, Math.max(0, Math.floor(Number(snap.emeralds) || 0))),
        completedToday: Math.min(1000, Math.max(0, Math.floor(Number(snap.completedToday) || 0))),
        completedDate: typeof snap.completedDate === 'string' ? snap.completedDate.slice(0, 20) : '',
        totalCorrect: Math.min(1000000, Math.max(0, Math.floor(Number(snap.totalCorrect) || 0))),
        totalAnswered: Math.min(1000000, Math.max(0, Math.floor(Number(snap.totalAnswered) || 0))),
        bestRoundStreak: Math.min(1000, Math.max(0, Math.floor(Number(snap.bestRoundStreak) || 0))),
        enabledTopicIds: Array.isArray(snap.enabledTopicIds)
          ? snap.enabledTopicIds.filter((t): t is string => typeof t === 'string').slice(0, 120)
          : [],
        achievementIds: Array.isArray(snap.achievementIds)
          ? snap.achievementIds.filter((a): a is string => typeof a === 'string').slice(0, 30)
          : [],
        subjectStats,
        currentCup: Math.min(9, Math.max(1, Math.floor(Number(snap.currentCup) || 1))),
        firstPlaceDays: Math.min(30, Math.max(0, Math.floor(Number(snap.firstPlaceDays) || 0))),
        firstPlaceLastDate: typeof snap.firstPlaceLastDate === 'string' ? snap.firstPlaceLastDate.slice(0, 20) : '',
        completedNodeIds: Array.isArray(snap.completedNodeIds)
          ? snap.completedNodeIds.filter((n): n is string => typeof n === 'string').slice(0, 300)
          : [],
        defeatedSubjectIds: Array.isArray(snap.defeatedSubjectIds)
          ? snap.defeatedSubjectIds.filter((s): s is SubjectId => typeof s === 'string').slice(0, 20)
          : [],
        assembledKeySubjects: Array.isArray(snap.assembledKeySubjects)
          ? snap.assembledKeySubjects.filter((s): s is SubjectId => typeof s === 'string').slice(0, 20)
          : [],
        timedWins: Math.min(100000, Math.max(0, Math.floor(Number(snap.timedWins) || 0))),
        ownedPetIds: owned,
        activePetId: sanitizeActivePetId(snap.activePetId, owned),
        monsterEvolutions,
        nodeStars,
        inventory:
          snap.inventory && typeof snap.inventory === 'object'
            ? (Object.fromEntries(
                Object.entries(snap.inventory)
                  .slice(0, 12)
                  .map(([ik, iv]) => [ik.slice(0, 32), Math.min(99, Math.max(0, Math.floor(Number(iv) || 0)))])
              ) as Partial<Record<PowerUpId, number>>)
            : { heal_potion: 1, torch_5050: 1 },
        dailyChallengeDate: typeof snap.dailyChallengeDate === 'string' ? snap.dailyChallengeDate.slice(0, 20) : '',
        dailyChallengeStats: {
          correctToday: Math.min(10000, Math.max(0, Math.floor(Number(snap.dailyChallengeStats?.correctToday) || 0))),
          mobsDefeatedToday: Math.min(10000, Math.max(0, Math.floor(Number(snap.dailyChallengeStats?.mobsDefeatedToday) || 0))),
          roundsWonToday: Math.min(10000, Math.max(0, Math.floor(Number(snap.dailyChallengeStats?.roundsWonToday) || 0))),
          bestStreakToday: Math.min(10000, Math.max(0, Math.floor(Number(snap.dailyChallengeStats?.bestStreakToday) || 0))),
          timedWinsToday: Math.min(10000, Math.max(0, Math.floor(Number(snap.dailyChallengeStats?.timedWinsToday) || 0))),
        },
        claimedChallengeIds: Array.isArray(snap.claimedChallengeIds)
          ? snap.claimedChallengeIds.filter((c): c is string => typeof c === 'string').slice(0, 10)
          : [],
        lernwoerterGroups: sanitizeLernwoerterGroups(snap.lernwoerterGroups),
        lernwoerterStats: sanitizeLernwoerterStats(snap.lernwoerterStats),
      };
    });
  return out;
}

export function loadLocalProfiles(): LearnerProfile[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((p: Partial<LearnerProfile>) => {
      const ownedPetIds = sanitizeOwnedPetIds(p.ownedPetIds);
      const activePetId = sanitizeActivePetId(p.activePetId, ownedPetIds);
      return {
        ...(p as LearnerProfile),
        grade: Math.min(10, Math.max(1, Math.round(Number(p.grade || 4)))),
        classLetter: sanitizeOptionalClassLetter(p.classLetter),
        school: sanitizeOptionalSchool(p.school),
        currentCup: Math.min(9, Math.max(1, Math.round(Number(p.currentCup || 1)))),
        firstPlaceDays: Math.min(30, Math.max(0, Math.round(Number(p.firstPlaceDays || 0)))),
        firstPlaceLastDate: typeof p.firstPlaceLastDate === 'string' ? p.firstPlaceLastDate : '',
        completedNodeIds: Array.isArray(p.completedNodeIds) ? p.completedNodeIds : [],
        nodeStars: p.nodeStars && typeof p.nodeStars === 'object' ? { ...p.nodeStars } : {},
        defeatedSubjectIds: Array.isArray(p.defeatedSubjectIds) ? p.defeatedSubjectIds : [],
        assembledKeySubjects: Array.isArray(p.assembledKeySubjects) ? p.assembledKeySubjects : [],
        timedWins: Math.max(0, Math.round(Number(p.timedWins || 0))),
        timerModeEnabled: Boolean(p.timerModeEnabled),
        avatarConfig: p.avatarConfig ? { ...DEFAULT_AVATAR_CONFIG, ...p.avatarConfig } : { ...DEFAULT_AVATAR_CONFIG },
        ownedItemIds: Array.isArray(p.ownedItemIds) ? p.ownedItemIds : ['wood_sword'],
        equippedItems: p.equippedItems
          ? { ...DEFAULT_EQUIPPED_COSMETICS, ...p.equippedItems }
          : { ...DEFAULT_EQUIPPED_COSMETICS },
        ownedPetIds,
        activePetId,
        monsterEvolutions:
          p.monsterEvolutions && typeof p.monsterEvolutions === 'object'
            ? { ...p.monsterEvolutions }
            : {},
        inventory: p.inventory && typeof p.inventory === 'object' ? p.inventory : { heal_potion: 1, torch_5050: 1 },
        dailyChallengeDate: typeof p.dailyChallengeDate === 'string' ? p.dailyChallengeDate : '',
        dailyChallengeStats: p.dailyChallengeStats
          ? { ...DEFAULT_DAILY_CHALLENGE_STATS, ...p.dailyChallengeStats }
          : { ...DEFAULT_DAILY_CHALLENGE_STATS },
        claimedChallengeIds: Array.isArray(p.claimedChallengeIds) ? p.claimedChallengeIds : [],
        gradeProgress: sanitizeGradeProgressMap(p.gradeProgress),
        lernwoerterGroups: sanitizeLernwoerterGroups(p.lernwoerterGroups),
        lernwoerterStats: sanitizeLernwoerterStats(p.lernwoerterStats),
      };
    });
  } catch {
    return [];
  }
}

export function saveLocalProfiles(profiles: LearnerProfile[]): void {
  try {
    window.localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveActiveProfileId(profileId: string | null): void {
  try {
    if (profileId) {
      window.localStorage.setItem(ACTIVE_PROFILE_KEY, profileId);
    } else {
      window.localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadActiveProfileId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch {
    return null;
  }
}

export function upsertLocalProfile(profile: LearnerProfile): LearnerProfile[] {
  const list = loadLocalProfiles();
  const idx = list.findIndex((p) => p.profileId === profile.profileId);
  if (idx >= 0) {
    list[idx] = profile;
  } else {
    list.push(profile);
  }
  saveLocalProfiles(list);
  return list;
}

function sanitizeStringList(raw: unknown, maxLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const cleaned = item.trim().slice(0, 64);
      if (cleaned.length >= 1) {
        out.push(cleaned);
        if (out.length >= maxLen) break;
      }
    }
  }
  return out;
}

function clampInt(value: unknown, min: number, max: number, fallback = min): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(num)));
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function sanitizeIsoDate(raw: unknown, fallback: string): string {
  const s = typeof raw === 'string' ? raw.trim().slice(0, 10) : '';
  return ISO_DATE_RE.test(s) ? s : fallback;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
function sanitizeHexColor(raw: unknown, fallback: string): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  return HEX_COLOR_RE.test(s) ? s : fallback;
}

function sanitizeCosmeticId(raw: unknown, fallback: string): string {
  const s = typeof raw === 'string' ? raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) : '';
  return s.length >= 1 ? s : fallback;
}

function sanitizeProfilePayload(profile: LearnerProfile, uid: string) {
  const safeUsername = String(profile.username || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, VALIDATION_CONSTANTS.MAX_USERNAME);
  const safeDisplayName = String(profile.displayName || '')
    .trim()
    .slice(0, VALIDATION_CONSTANTS.MAX_DISPLAY_NAME);
  const safeAge = clampInt(
    profile.age,
    VALIDATION_CONSTANTS.MIN_AGE,
    VALIDATION_CONSTANTS.MAX_AGE,
    9
  );
  const safeGrade = clampInt(
    profile.grade ?? 4,
    VALIDATION_CONSTANTS.MIN_GRADE,
    VALIDATION_CONSTANTS.MAX_GRADE,
    4
  );
  const safeTopics = sanitizeStringList(profile.enabledTopicIds, VALIDATION_CONSTANTS.MAX_TOPICS_LEN);
  const safeAchievements = sanitizeStringList(
    profile.achievementIds,
    VALIDATION_CONSTANTS.MAX_ACHIEVEMENTS_LEN
  );
  const safeCompletedNodes = sanitizeStringList(
    profile.completedNodeIds,
    VALIDATION_CONSTANTS.MAX_NODES_LEN
  );
  const safeDefeatedSubjects = sanitizeStringList(profile.defeatedSubjectIds, 20);
  const safeAssembledKeys = sanitizeStringList(profile.assembledKeySubjects, 20);
  const safeOwnedItems = sanitizeStringList(
    Array.isArray(profile.ownedItemIds) && profile.ownedItemIds.length > 0
      ? profile.ownedItemIds
      : ['wood_sword'],
    40
  );
  const safeOwnedPets = sanitizeOwnedPetIds(profile.ownedPetIds);
  const safeActivePet = sanitizeActivePetId(profile.activePetId, safeOwnedPets);
  const safeClaimedChallenges = sanitizeStringList(profile.claimedChallengeIds, 10);

  // Limit subjectStats keys to 20 (13 subjects supported with headroom)
  const safeSubjectStats: Record<string, { correct: number; answered: number }> = {};
  Object.entries(profile.subjectStats || {})
    .slice(0, 20)
    .forEach(([k, v]) => {
      const key = k.trim().slice(0, 32);
      if (!key) return;
      safeSubjectStats[key] = {
        correct: clampInt(v?.correct, 0, 1000000, 0),
        answered: clampInt(v?.answered, 0, 1000000, 0),
      };
    });

  const safeNodeStars: Record<string, number> = {};
  Object.entries(profile.nodeStars || {})
    .slice(0, VALIDATION_CONSTANTS.MAX_NODES_LEN)
    .forEach(([k, v]) => {
      const key = k.trim().slice(0, 64);
      if (key) {
        safeNodeStars[key] = clampInt(v, 0, 3, 0);
      }
    });

  const safeMonsterEvolutions: Record<string, number> = {};
  Object.entries(profile.monsterEvolutions || {})
    .slice(0, 20)
    .forEach(([k, v]) => {
      const key = k.trim().slice(0, 32);
      if (key) {
        safeMonsterEvolutions[key] = clampInt(v, 1, 3, 1);
      }
    });

  const safeTotalAnswered = clampInt(profile.totalAnswered, 0, 1000000, 0);
  const safeTotalCorrect = Math.min(safeTotalAnswered, clampInt(profile.totalCorrect, 0, 1000000, 0));

  const safeClassLetter = sanitizeOptionalClassLetter(profile.classLetter) || '';
  const safeSchool = sanitizeOptionalSchool(profile.school) || '';

  return {
    ownerId: uid,
    profileId: String(profile.profileId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64),
    username: safeUsername.length >= 3 ? safeUsername : `kid_${String(profile.profileId || 'hero').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 6)}`,
    displayName: safeDisplayName || 'Lernheld',
    age: safeAge,
    grade: safeGrade,
    classLetter: safeClassLetter,
    school: safeSchool,
    xp: clampInt(profile.xp, 0, 10000000, 0),
    emeralds: clampInt(profile.emeralds, 0, 10000000, 0),
    streakDays: clampInt(profile.streakDays, 0, 3650, 0),
    lastActiveDate: sanitizeIsoDate(profile.lastActiveDate, getTodayIsoDate()),
    dailyTarget: clampInt(profile.dailyTarget, 1, 100, 10),
    completedToday: clampInt(profile.completedToday, 0, 1000, 0),
    completedDate: sanitizeIsoDate(profile.completedDate, getTodayIsoDate()),
    totalCorrect: safeTotalCorrect,
    totalAnswered: safeTotalAnswered,
    bestRoundStreak: clampInt(profile.bestRoundStreak, 0, 1000, 0),
    enabledTopicIds: safeTopics,
    achievementIds: safeAchievements,
    subjectStats: safeSubjectStats,
    soundEnabled: Boolean(profile.soundEnabled),
    currentCup: clampInt(profile.currentCup, 1, 9, 1),
    firstPlaceDays: clampInt(profile.firstPlaceDays, 0, 30, 0),
    firstPlaceLastDate: sanitizeIsoDate(profile.firstPlaceLastDate, ''),
    completedNodeIds: safeCompletedNodes,
    nodeStars: safeNodeStars,
    defeatedSubjectIds: safeDefeatedSubjects,
    assembledKeySubjects: safeAssembledKeys,
    timedWins: clampInt(profile.timedWins, 0, 100000, 0),
    timerModeEnabled: Boolean(profile.timerModeEnabled),
    avatarConfig: {
      skinTone: sanitizeHexColor(profile.avatarConfig?.skinTone, DEFAULT_AVATAR_CONFIG.skinTone),
      hairColor: sanitizeHexColor(profile.avatarConfig?.hairColor, DEFAULT_AVATAR_CONFIG.hairColor),
      shirtColor: sanitizeHexColor(profile.avatarConfig?.shirtColor, DEFAULT_AVATAR_CONFIG.shirtColor),
      pantsColor: sanitizeHexColor(profile.avatarConfig?.pantsColor, DEFAULT_AVATAR_CONFIG.pantsColor),
    } as AvatarConfig,
    ownedItemIds: safeOwnedItems,
    equippedItems: {
      hatId: sanitizeCosmeticId(profile.equippedItems?.hatId, 'none'),
      weaponId: sanitizeCosmeticId(profile.equippedItems?.weaponId, 'wood_sword'),
      capeId: sanitizeCosmeticId(profile.equippedItems?.capeId, 'none'),
      armorId: sanitizeCosmeticId(profile.equippedItems?.armorId, 'none'),
    } as EquippedCosmetics,
    ownedPetIds: safeOwnedPets,
    activePetId: safeActivePet,
    monsterEvolutions: safeMonsterEvolutions,
    inventory: Object.fromEntries(
      Object.entries(profile.inventory || {})
        .filter(([k]) => k.trim().length > 0)
        .slice(0, 12)
        .map(([k, v]) => [k.trim().slice(0, 32), clampInt(v, 0, 99, 0)])
    ) as Partial<Record<PowerUpId, number>>,
    dailyChallengeDate: sanitizeIsoDate(profile.dailyChallengeDate, getTodayIsoDate()),
    dailyChallengeStats: {
      correctToday: clampInt(profile.dailyChallengeStats?.correctToday, 0, 10000, 0),
      mobsDefeatedToday: clampInt(profile.dailyChallengeStats?.mobsDefeatedToday, 0, 10000, 0),
      roundsWonToday: clampInt(profile.dailyChallengeStats?.roundsWonToday, 0, 10000, 0),
      bestStreakToday: clampInt(profile.dailyChallengeStats?.bestStreakToday, 0, 10000, 0),
      timedWinsToday: clampInt(profile.dailyChallengeStats?.timedWinsToday, 0, 10000, 0),
    } as DailyChallengeStats,
    claimedChallengeIds: safeClaimedChallenges,
    gradeProgress: sanitizeGradeProgressMap(profile.gradeProgress),
    lernwoerterGroups: sanitizeLernwoerterGroups(profile.lernwoerterGroups),
    lernwoerterStats: sanitizeLernwoerterStats(profile.lernwoerterStats),
  };
}

const ensuredUserDocs = new Set<string>();
const pendingUserDocEnsures = new Map<string, Promise<void>>();

export function isCloudAuthEligible(user = auth.currentUser): boolean {
  return Boolean(user && (user.emailVerified || user.isAnonymous));
}

export async function ensureUserAccountDoc(uid: string): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !isCloudAuthEligible(auth.currentUser)) {
    return;
  }
  if (ensuredUserDocs.has(uid)) return;

  const inflight = pendingUserDocEnsures.get(uid);
  if (inflight) {
    return inflight;
  }

  const task = (async () => {
    const path = `users/${uid}`;
    const ref = doc(db, 'users', uid);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      ensuredUserDocs.add(uid);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      pendingUserDocEnsures.delete(uid);
    }
  })();

  pendingUserDocEnsures.set(uid, task);
  return task;
}

export async function loadCloudProfiles(uid: string): Promise<LearnerProfile[]> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !isCloudAuthEligible(auth.currentUser)) {
    return [];
  }
  const path = `users/${uid}/profiles`;
  try {
    await ensureUserAccountDoc(uid);
    const q = query(
      collection(db, 'users', uid, 'profiles'),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        profileId: String(data.profileId || d.id),
        ownerId: String(data.ownerId || uid),
        username: String(data.username || ''),
        displayName: String(data.displayName || ''),
        age: Number(data.age || 9),
        grade: Math.min(10, Math.max(1, Math.round(Number(data.grade || 4)))),
        classLetter: sanitizeOptionalClassLetter(data.classLetter),
        school: sanitizeOptionalSchool(data.school),
        xp: Number(data.xp || 0),
        emeralds: Number(data.emeralds || 0),
        streakDays: Number(data.streakDays || 0),
        lastActiveDate: String(data.lastActiveDate || ''),
        dailyTarget: Number(data.dailyTarget || 10),
        completedToday: Number(data.completedToday || 0),
        completedDate: String(data.completedDate || ''),
        totalCorrect: Number(data.totalCorrect || 0),
        totalAnswered: Number(data.totalAnswered || 0),
        bestRoundStreak: Number(data.bestRoundStreak || 0),
        enabledTopicIds: Array.isArray(data.enabledTopicIds) ? data.enabledTopicIds : [],
        achievementIds: Array.isArray(data.achievementIds) ? data.achievementIds : [],
        subjectStats: typeof data.subjectStats === 'object' && data.subjectStats ? data.subjectStats : {},
        soundEnabled: data.soundEnabled !== false,
        currentCup: Math.min(9, Math.max(1, Math.round(Number(data.currentCup || 1)))),
        firstPlaceDays: Math.min(30, Math.max(0, Math.round(Number(data.firstPlaceDays || 0)))),
        firstPlaceLastDate: typeof data.firstPlaceLastDate === 'string' ? data.firstPlaceLastDate : '',
        completedNodeIds: Array.isArray(data.completedNodeIds) ? data.completedNodeIds : [],
        nodeStars: typeof data.nodeStars === 'object' && data.nodeStars ? data.nodeStars : {},
        defeatedSubjectIds: Array.isArray(data.defeatedSubjectIds) ? data.defeatedSubjectIds : [],
        assembledKeySubjects: Array.isArray(data.assembledKeySubjects)
          ? data.assembledKeySubjects
          : [],
        timedWins: Math.max(0, Math.round(Number(data.timedWins || 0))),
        timerModeEnabled: Boolean(data.timerModeEnabled),
        avatarConfig:
          typeof data.avatarConfig === 'object' && data.avatarConfig
            ? { ...DEFAULT_AVATAR_CONFIG, ...data.avatarConfig }
            : { ...DEFAULT_AVATAR_CONFIG },
        ownedItemIds: Array.isArray(data.ownedItemIds) ? data.ownedItemIds : ['wood_sword'],
        equippedItems:
          typeof data.equippedItems === 'object' && data.equippedItems
            ? { ...DEFAULT_EQUIPPED_COSMETICS, ...data.equippedItems }
            : { ...DEFAULT_EQUIPPED_COSMETICS },
        ownedPetIds: sanitizeOwnedPetIds(data.ownedPetIds),
        activePetId: sanitizeActivePetId(data.activePetId, sanitizeOwnedPetIds(data.ownedPetIds)),
        monsterEvolutions:
          typeof data.monsterEvolutions === 'object' && data.monsterEvolutions
            ? data.monsterEvolutions
            : {},
        inventory:
          typeof data.inventory === 'object' && data.inventory
            ? (data.inventory as Partial<Record<PowerUpId, number>>)
            : { heal_potion: 1, torch_5050: 1 },
        dailyChallengeDate: typeof data.dailyChallengeDate === 'string' ? data.dailyChallengeDate : '',
        dailyChallengeStats:
          typeof data.dailyChallengeStats === 'object' && data.dailyChallengeStats
            ? { ...DEFAULT_DAILY_CHALLENGE_STATS, ...data.dailyChallengeStats }
            : { ...DEFAULT_DAILY_CHALLENGE_STATS },
        claimedChallengeIds: Array.isArray(data.claimedChallengeIds) ? data.claimedChallengeIds : [],
        gradeProgress: sanitizeGradeProgressMap(data.gradeProgress),
        lernwoerterGroups: sanitizeLernwoerterGroups(data.lernwoerterGroups),
        lernwoerterStats: sanitizeLernwoerterStats(data.lernwoerterStats),
        createdAtIso: new Date().toISOString(),
        updatedAtIso: new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

const ALLOWED_CLOUD_PROFILE_KEYS = new Set<string>([
  'ownerId',
  'profileId',
  'username',
  'displayName',
  'age',
  'grade',
  'classLetter',
  'school',
  'xp',
  'emeralds',
  'streakDays',
  'lastActiveDate',
  'dailyTarget',
  'completedToday',
  'completedDate',
  'totalCorrect',
  'totalAnswered',
  'bestRoundStreak',
  'enabledTopicIds',
  'achievementIds',
  'subjectStats',
  'soundEnabled',
  'currentCup',
  'firstPlaceDays',
  'firstPlaceLastDate',
  'completedNodeIds',
  'nodeStars',
  'defeatedSubjectIds',
  'assembledKeySubjects',
  'timedWins',
  'timerModeEnabled',
  'avatarConfig',
  'ownedItemIds',
  'equippedItems',
  'ownedPetIds',
  'activePetId',
  'monsterEvolutions',
  'inventory',
  'dailyChallengeDate',
  'dailyChallengeStats',
  'claimedChallengeIds',
  'gradeProgress',
  'lernwoerterGroups',
  'lernwoerterStats',
  'createdAt',
  'updatedAt',
]);

function isFirestoreTimestampLike(val: unknown): boolean {
  if (!val || typeof val !== 'object') return false;
  const obj = val as { toMillis?: unknown; seconds?: unknown };
  return typeof obj.toMillis === 'function' || typeof obj.seconds === 'number';
}

const REQUIRED_CLOUD_PROFILE_KEYS = [
  'ownerId',
  'profileId',
  'username',
  'displayName',
  'age',
  'xp',
  'emeralds',
  'streakDays',
  'lastActiveDate',
  'dailyTarget',
  'completedToday',
  'completedDate',
  'totalCorrect',
  'totalAnswered',
  'bestRoundStreak',
  'enabledTopicIds',
  'achievementIds',
  'subjectStats',
  'soundEnabled',
  'createdAt',
  'updatedAt',
] as const;

function isExistingCloudProfileCompatible(
  existingData: Record<string, unknown>,
  uid: string,
  profileId: string
): boolean {
  const keys = Object.keys(existingData);
  if (keys.some((k) => !ALLOWED_CLOUD_PROFILE_KEYS.has(k))) {
    return false;
  }
  if (REQUIRED_CLOUD_PROFILE_KEYS.some((k) => !(k in existingData))) {
    return false;
  }
  if (existingData.ownerId !== uid || existingData.profileId !== profileId) {
    return false;
  }
  const username = existingData.username;
  if (
    typeof username !== 'string' ||
    username.length < VALIDATION_CONSTANTS.MIN_USERNAME ||
    username.length > VALIDATION_CONSTANTS.MAX_USERNAME ||
    !VALIDATION_CONSTANTS.USERNAME_REGEX.test(username)
  ) {
    return false;
  }
  if (!isFirestoreTimestampLike(existingData.createdAt)) {
    return false;
  }
  return true;
}

const profileSyncQueues = new Map<string, Promise<void>>();

export async function syncProfileToCloud(
  profile: LearnerProfile,
  options?: { syncLeaderboard?: boolean }
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !isCloudAuthEligible(auth.currentUser)) return;

  const sanitized = sanitizeProfilePayload(profile, uid);
  const lockKey = `${uid}/${sanitized.profileId}`;
  const prev = profileSyncQueues.get(lockKey) || Promise.resolve();

  const run = prev
    .catch(() => undefined)
    .then(() => syncProfileToCloudLocked(uid, sanitized, options));

  const tracked = run.finally(() => {
    if (profileSyncQueues.get(lockKey) === tracked) {
      profileSyncQueues.delete(lockKey);
    }
  });
  profileSyncQueues.set(lockKey, tracked);
  return run;
}

async function syncProfileToCloudLocked(
  uid: string,
  sanitized: ReturnType<typeof sanitizeProfilePayload>,
  options?: { syncLeaderboard?: boolean }
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !isCloudAuthEligible(auth.currentUser)) {
    return;
  }

  await ensureUserAccountDoc(uid);

  const profilePath = `users/${uid}/profiles/${sanitized.profileId}`;
  const profileRef = doc(db, 'users', uid, 'profiles', sanitized.profileId);

  let profileExists = false;
  let existingData: Record<string, unknown> | null = null;
  try {
    const existingSnap = await getDoc(profileRef);
    profileExists = existingSnap.exists();
    existingData = profileExists ? (existingSnap.data() as Record<string, unknown>) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  const updateFields = {
    displayName: sanitized.displayName,
    age: sanitized.age,
    grade: sanitized.grade,
    classLetter: sanitized.classLetter,
    school: sanitized.school,
    xp: sanitized.xp,
    emeralds: sanitized.emeralds,
    streakDays: sanitized.streakDays,
    lastActiveDate: sanitized.lastActiveDate,
    dailyTarget: sanitized.dailyTarget,
    completedToday: sanitized.completedToday,
    completedDate: sanitized.completedDate,
    totalCorrect: sanitized.totalCorrect,
    totalAnswered: sanitized.totalAnswered,
    bestRoundStreak: sanitized.bestRoundStreak,
    enabledTopicIds: sanitized.enabledTopicIds,
    achievementIds: sanitized.achievementIds,
    subjectStats: sanitized.subjectStats,
    soundEnabled: sanitized.soundEnabled,
    currentCup: sanitized.currentCup,
    firstPlaceDays: sanitized.firstPlaceDays,
    firstPlaceLastDate: sanitized.firstPlaceLastDate,
    completedNodeIds: sanitized.completedNodeIds,
    nodeStars: sanitized.nodeStars,
    defeatedSubjectIds: sanitized.defeatedSubjectIds,
    assembledKeySubjects: sanitized.assembledKeySubjects,
    timedWins: sanitized.timedWins,
    timerModeEnabled: sanitized.timerModeEnabled,
    avatarConfig: sanitized.avatarConfig,
    ownedItemIds: sanitized.ownedItemIds,
    equippedItems: sanitized.equippedItems,
    ownedPetIds: sanitized.ownedPetIds,
    activePetId: sanitized.activePetId,
    monsterEvolutions: sanitized.monsterEvolutions,
    inventory: sanitized.inventory,
    dailyChallengeDate: sanitized.dailyChallengeDate,
    dailyChallengeStats: sanitized.dailyChallengeStats,
    claimedChallengeIds: sanitized.claimedChallengeIds,
    gradeProgress: sanitized.gradeProgress,
    lernwoerterGroups: sanitized.lernwoerterGroups,
    lernwoerterStats: sanitized.lernwoerterStats,
    updatedAt: serverTimestamp(),
  };

  const effectiveUsername =
    typeof existingData?.username === 'string' &&
    existingData.username.length >= VALIDATION_CONSTANTS.MIN_USERNAME &&
    existingData.username.length <= VALIDATION_CONSTANTS.MAX_USERNAME &&
    VALIDATION_CONSTANTS.USERNAME_REGEX.test(existingData.username)
      ? existingData.username
      : sanitized.username;

  const buildCleanCreatePayload = () => ({
    ...sanitized,
    username: effectiveUsername,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const needsSchemaRecreation =
    profileExists &&
    existingData !== null &&
    !isExistingCloudProfileCompatible(existingData, uid, sanitized.profileId);

  if (!profileExists) {
    try {
      await setDoc(profileRef, buildCleanCreatePayload());
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, profilePath);
    }
  } else if (needsSchemaRecreation) {
    try {
      await deleteDoc(profileRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, profilePath);
    }
    try {
      await setDoc(profileRef, buildCleanCreatePayload());
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, profilePath);
    }
  } else {
    try {
      await updateDoc(profileRef, updateFields);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, profilePath);
    }
  }

  // Only publish to shared Cloud Leaderboard on explicit gameplay/progression milestones
  // so passive login syncs, settings tweaks, or background checks never re-populate after a reset.
  if (!options?.syncLeaderboard) {
    return;
  }

  // Sync non-PII public leaderboard entry (fresh season collection)
  const entryId = `${uid}_${sanitized.profileId}`.slice(0, 128);
  const lbPath = `${LEADERBOARD_COLLECTION}/${entryId}`;
  const lbRef = doc(db, LEADERBOARD_COLLECTION, entryId);
  const { level } = getLevelFromXp(sanitized.xp);
  const clampedLevel = clampInt(level, 1, 99, 1);

  let lbExists = false;
  let existingLbData: Record<string, unknown> | null = null;
  try {
    const existingLb = await getDoc(lbRef);
    lbExists = existingLb.exists();
    existingLbData = lbExists ? (existingLb.data() as Record<string, unknown>) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, lbPath);
  }

  // Determine school for leaderboard:
  // 1) Explicit school chosen on the profile ('Carl-Funke Schule' | 'andere')
  // 2) Existing school already saved on the leaderboard doc
  // 3) Legacy existing online leaderboard entry that had no `school` field -> 'Carl-Funke Schule'
  // 4) New profile without school (grades 5–10) -> ''
  const existingLbSchool = existingLbData
    ? sanitizeOptionalSchool(existingLbData.school)
    : undefined;
  const isLegacyUnassignedLb = lbExists && (!existingLbData || !('school' in existingLbData));
  const effectiveLbSchool =
    sanitized.school ||
    existingLbSchool ||
    (isLegacyUnassignedLb ? DEFAULT_LEGACY_SCHOOL : '');

  try {
    if (!lbExists) {
      await setDoc(lbRef, {
        ownerId: uid,
        profileId: sanitized.profileId,
        username: effectiveUsername,
        xp: sanitized.xp,
        level: clampedLevel,
        emeralds: sanitized.emeralds,
        streakDays: sanitized.streakDays,
        totalCorrect: sanitized.totalCorrect,
        achievementIds: sanitized.achievementIds,
        currentCup: sanitized.currentCup,
        grade: sanitized.grade,
        classLetter: sanitized.classLetter,
        school: effectiveLbSchool,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(lbRef, {
        username: effectiveUsername,
        xp: sanitized.xp,
        level: clampedLevel,
        emeralds: sanitized.emeralds,
        streakDays: sanitized.streakDays,
        totalCorrect: sanitized.totalCorrect,
        achievementIds: sanitized.achievementIds,
        currentCup: sanitized.currentCup,
        grade: sanitized.grade,
        classLetter: sanitized.classLetter,
        school: effectiveLbSchool,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      lbExists ? OperationType.UPDATE : OperationType.CREATE,
      lbPath
    );
  }
}

export async function loadCloudLeaderboard(): Promise<LeaderboardEntry[]> {
  if (!isCloudAuthEligible(auth.currentUser)) return [];
  const path = LEADERBOARD_COLLECTION;
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const hasSchoolField = Object.prototype.hasOwnProperty.call(data, 'school');
        const resolvedSchool: SchoolOption | undefined = hasSchoolField
          ? sanitizeOptionalSchool(data.school)
          : DEFAULT_LEGACY_SCHOOL;
        const parsedGrade =
          typeof data.grade === 'number' && Number.isFinite(data.grade)
            ? Math.min(10, Math.max(1, Math.round(data.grade)))
            : undefined;
        return {
          entryId: d.id,
          ownerId: String(data.ownerId || ''),
          profileId: String(data.profileId || ''),
          username: String(data.username || 'Lernheld'),
          xp: Number(data.xp || 0),
          level: Number(data.level || 1),
          emeralds: Number(data.emeralds || 0),
          streakDays: Number(data.streakDays || 0),
          totalCorrect: Number(data.totalCorrect || 0),
          achievementIds: Array.isArray(data.achievementIds) ? data.achievementIds : [],
          currentCup: Math.min(9, Math.max(1, Math.round(Number(data.currentCup || 1)))),
          grade: parsedGrade,
          classLetter: sanitizeOptionalClassLetter(data.classLetter),
          school: resolvedSchool,
          isPublic: true,
          source: 'cloud' as const,
        };
      })
      .sort((a, b) => b.xp - a.xp || b.achievementIds.length - a.achievementIds.length);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * One-time verified-admin migration: assigns 'Carl-Funke Schule' in Firestore
 * to all existing online leaderboard_s3 documents that do not yet have a `school` field.
 */
export async function backfillLegacyLeaderboardSchool(): Promise<number> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || user.email !== CLOUD_ADMIN_EMAIL) return 0;
  try {
    if (window.localStorage.getItem(LEGACY_SCHOOL_BACKFILLED_KEY) === '1') return 0;
  } catch {
    // ignore storage errors
  }

  try {
    const q = query(
      collection(db, LEADERBOARD_COLLECTION),
      where('isPublic', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    let updatedCount = 0;
    for (const d of snap.docs) {
      const data = d.data();
      if (!Object.prototype.hasOwnProperty.call(data, 'school')) {
        await updateDoc(doc(db, LEADERBOARD_COLLECTION, d.id), {
          school: DEFAULT_LEGACY_SCHOOL,
          updatedAt: serverTimestamp(),
        });
        updatedCount += 1;
      }
    }
    try {
      window.localStorage.setItem(LEGACY_SCHOOL_BACKFILLED_KEY, '1');
    } catch {
      // ignore storage errors
    }
    return updatedCount;
  } catch (error) {
    console.warn('Legacy school backfill skipped:', error);
    return 0;
  }
}

async function deleteCollectionEntries(
  collectionName: string,
  isAdminUser: boolean,
  uid: string
): Promise<number> {
  let deleted = 0;
  for (let batch = 0; batch < 6; batch += 1) {
    const q = isAdminUser
      ? query(collection(db, collectionName), where('isPublic', '==', true), limit(50))
      : query(
          collection(db, collectionName),
          where('isPublic', '==', true),
          where('ownerId', '==', uid),
          limit(50)
        );
    const snap = await getDocs(q);
    if (snap.empty) break;
    for (const d of snap.docs) {
      await deleteDoc(doc(db, collectionName, d.id));
      deleted += 1;
    }
    if (snap.docs.length < 50) break;
  }
  return deleted;
}

export async function purgeLegacyCloudLeaderboard(): Promise<number> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || user.email !== CLOUD_ADMIN_EMAIL) return 0;
  try {
    if (window.localStorage.getItem(LEGACY_LB_PURGED_KEY) === '1') return 0;
  } catch {
    // ignore storage errors
  }

  try {
    let totalRemoved = 0;
    for (const legacyCol of LEGACY_LEADERBOARD_COLLECTIONS) {
      totalRemoved += await deleteCollectionEntries(legacyCol, true, user.uid);
    }
    try {
      window.localStorage.setItem(LEGACY_LB_PURGED_KEY, '1');
    } catch {
      // ignore storage errors
    }
    return totalRemoved;
  } catch {
    return 0;
  }
}

export async function resetCloudLeaderboard(): Promise<number> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return 0;
  const isAdminUser = user.email === CLOUD_ADMIN_EMAIL;
  let totalDeleted = 0;

  try {
    totalDeleted += await deleteCollectionEntries(LEADERBOARD_COLLECTION, isAdminUser, user.uid);
    for (const legacyCol of LEGACY_LEADERBOARD_COLLECTIONS) {
      totalDeleted += await deleteCollectionEntries(legacyCol, isAdminUser, user.uid);
    }
    if (isAdminUser) {
      try {
        window.localStorage.setItem(LEGACY_LB_PURGED_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }
    return totalDeleted;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, LEADERBOARD_COLLECTION);
  }
}

export function buildMergedLeaderboard(
  cloudEntries: LeaderboardEntry[],
  localProfiles: LearnerProfile[],
  activeProfileId?: string,
  cloudConnected = false
): LeaderboardEntry[] {
  const byKey = new Map<string, LeaderboardEntry>();

  for (const entry of cloudEntries) {
    byKey.set(entry.profileId, {
      ...entry,
      isCurrentProfile: entry.profileId === activeProfileId,
    });
  }

  // When Cloud is connected, show strictly the live Cloud Highscore entries so reset/cleared
  // Cloud leaderboards are never repopulated by inactive local or archived profile records.
  if (!cloudConnected) {
    for (const p of localProfiles) {
      const { level } = getLevelFromXp(p.xp);
      const existing = byKey.get(p.profileId);
      if (!existing || p.xp > existing.xp) {
        byKey.set(p.profileId, {
          entryId: existing?.entryId || `local_${p.profileId}`,
          ownerId: p.ownerId || 'local',
          profileId: p.profileId,
          username: p.username,
          xp: p.xp,
          level,
          emeralds: p.emeralds,
          streakDays: p.streakDays,
          totalCorrect: p.totalCorrect,
          achievementIds: p.achievementIds,
          currentCup: p.currentCup || 1,
          grade: p.grade,
          classLetter: p.classLetter,
          school: p.school,
          isPublic: true,
          isCurrentProfile: p.profileId === activeProfileId,
          source: existing ? 'cloud' : 'local',
        });
      }
    }
  }

  return Array.from(byKey.values()).sort(
    (a, b) => b.xp - a.xp || b.achievementIds.length - a.achievementIds.length || b.emeralds - a.emeralds
  );
}
