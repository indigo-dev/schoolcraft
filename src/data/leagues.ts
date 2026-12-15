import { getLevelFromXp, LeaderboardEntry, LearnerProfile } from '../types';

export interface CupDefinition {
  cupNumber: number; // 1..9
  name: string;
  materialLabel: string;
  minXp: number;
  maxXp: number;
  secondPlaceXp: number; // Player needs > this XP to claim 1. Platz!
  daysRequiredForPromotion: number;
  topColor: string;
  leftColor: string;
  rightColor: string;
  glowColor: string;
}

export const LEAGUE_SIZE = 35;
export const GOOD_ZONE_CUTOFF = 17; // Rank 1..17 = guter Bereich (über dem Strich), 18..35 = schlechter Bereich (unter dem Strich)

export const CUPS: CupDefinition[] = [
  {
    cupNumber: 1,
    name: 'Holz-Pokal',
    materialLabel: 'Eichenholz',
    minXp: 0,
    maxXp: 240,
    secondPlaceXp: 210,
    daysRequiredForPromotion: 3,
    topColor: '#d9aa73',
    leftColor: '#a47548',
    rightColor: '#734f2c',
    glowColor: '#d9aa73',
  },
  {
    cupNumber: 2,
    name: 'Stein-Pokal',
    materialLabel: 'Bruchstein',
    minXp: 160,
    maxXp: 520,
    secondPlaceXp: 460,
    daysRequiredForPromotion: 3,
    topColor: '#b5b8bd',
    leftColor: '#868b94',
    rightColor: '#5c616a',
    glowColor: '#b5b8bd',
  },
  {
    cupNumber: 3,
    name: 'Kohle-Pokal',
    materialLabel: 'Steinkohle',
    minXp: 400,
    maxXp: 920,
    secondPlaceXp: 840,
    daysRequiredForPromotion: 3,
    topColor: '#696e75',
    leftColor: '#41464d',
    rightColor: '#25282e',
    glowColor: '#8d949e',
  },
  {
    cupNumber: 4,
    name: 'Kupfer-Pokal',
    materialLabel: 'Kupferblock',
    minXp: 760,
    maxXp: 1480,
    secondPlaceXp: 1360,
    daysRequiredForPromotion: 3,
    topColor: '#f29e6d',
    leftColor: '#c96228',
    rightColor: '#8c3d12',
    glowColor: '#f29e6d',
  },
  {
    cupNumber: 5,
    name: 'Eisen-Pokal',
    materialLabel: 'Eisenbarren',
    minXp: 1280,
    maxXp: 2300,
    secondPlaceXp: 2120,
    daysRequiredForPromotion: 3,
    topColor: '#e6ecf2',
    leftColor: '#b2bcc7',
    rightColor: '#7b8794',
    glowColor: '#e6ecf2',
  },
  {
    cupNumber: 6,
    name: 'Gold-Pokal',
    materialLabel: 'Goldblock',
    minXp: 2000,
    maxXp: 3450,
    secondPlaceXp: 3200,
    daysRequiredForPromotion: 3,
    topColor: '#ffe066',
    leftColor: '#d98c00',
    rightColor: '#995e00',
    glowColor: '#ffd046',
  },
  {
    cupNumber: 7,
    name: 'Redstone-Pokal',
    materialLabel: 'Redstone-Erz',
    minXp: 3050,
    maxXp: 5100,
    secondPlaceXp: 4750,
    daysRequiredForPromotion: 3,
    topColor: '#ff7069',
    leftColor: '#d62d26',
    rightColor: '#8f1610',
    glowColor: '#ff7069',
  },
  {
    cupNumber: 8,
    name: 'Smaragd-Pokal',
    materialLabel: 'Smaragdblock',
    minXp: 4550,
    maxXp: 7400,
    secondPlaceXp: 6950,
    daysRequiredForPromotion: 3,
    topColor: '#6ef087',
    leftColor: '#269c3f',
    rightColor: '#166627',
    glowColor: '#5be074',
  },
  {
    cupNumber: 9,
    name: 'Diamant-Pokal',
    materialLabel: 'Diamant-Meister',
    minXp: 6700,
    maxXp: 10800,
    secondPlaceXp: 10200,
    daysRequiredForPromotion: 3,
    topColor: '#78eeff',
    leftColor: '#0e95c9',
    rightColor: '#075c80',
    glowColor: '#4cd0ff',
  },
];

export function getCupByNumber(cupNumber: number): CupDefinition {
  const clamped = Math.min(CUPS.length, Math.max(1, Math.round(cupNumber || 1)));
  return CUPS[clamped - 1];
}

export interface LeagueRankedEntry {
  entryId: string;
  rank: number;
  username: string;
  xp: number;
  level: number;
  emeralds: number;
  streakDays: number;
  totalCorrect: number;
  achievementIds: string[];
  grade?: number;
  classLetter?: LeaderboardEntry['classLetter'];
  school?: LeaderboardEntry['school'];
  isCurrentProfile: boolean;
  isRealPlayer: boolean;
  inGoodZone: boolean;
}

export interface LeagueBoardResult {
  cup: CupDefinition;
  entries: LeagueRankedEntry[];
  totalPlayers: number;
  goodZoneCutoff: number;
  currentRank: number | null;
  inGoodZone: boolean;
  xpToGoodZone: number;
  xpToFirstPlace: number;
  cutoffXp: number;
  secondPlaceActualXp: number;
}

/**
 * Builds the live Pokal highscore table using ONLY real registered players
 * (no synthetic/fantasy rivals).
 */
export function buildCupLeagueBoard(
  cupNumber: number,
  realEntries: LeaderboardEntry[],
  currentProfile: LearnerProfile
): LeagueBoardResult {
  const cup = getCupByNumber(cupNumber);

  // Deduplicate real players by profileId and ensure the active learner is present
  const realMap = new Map<string, LeaderboardEntry>();
  for (const r of realEntries) {
    realMap.set(r.profileId, r);
  }

  const existingCurrent = realMap.get(currentProfile.profileId);
  const { level: currentLevel } = getLevelFromXp(currentProfile.xp);
  if (!existingCurrent) {
    realMap.set(currentProfile.profileId, {
      entryId: `local_${currentProfile.profileId}`,
      ownerId: currentProfile.ownerId || 'local',
      profileId: currentProfile.profileId,
      username: currentProfile.username,
      xp: currentProfile.xp,
      level: currentLevel,
      emeralds: currentProfile.emeralds,
      streakDays: currentProfile.streakDays,
      totalCorrect: currentProfile.totalCorrect,
      achievementIds: currentProfile.achievementIds,
      grade: currentProfile.grade,
      classLetter: currentProfile.classLetter,
      school: currentProfile.school,
      isPublic: true,
      isCurrentProfile: true,
      source: 'local',
    });
  } else {
    realMap.set(currentProfile.profileId, {
      ...existingCurrent,
      grade: currentProfile.grade ?? existingCurrent.grade,
      classLetter: currentProfile.classLetter ?? existingCurrent.classLetter,
      school: currentProfile.school ?? existingCurrent.school,
      isCurrentProfile: true,
    });
  }

  const combined: Array<Omit<LeagueRankedEntry, 'rank' | 'inGoodZone'>> = Array.from(
    realMap.values()
  )
    .map((r) => ({
      entryId: r.entryId,
      username: r.username,
      xp: r.xp,
      level: r.level,
      emeralds: r.emeralds,
      streakDays: r.streakDays,
      totalCorrect: r.totalCorrect,
      achievementIds: r.achievementIds,
      grade: r.grade,
      classLetter: r.classLetter,
      school: r.school,
      isCurrentProfile: r.profileId === currentProfile.profileId,
      isRealPlayer: true,
    }))
    .sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (b.achievementIds.length !== a.achievementIds.length) {
        return b.achievementIds.length - a.achievementIds.length;
      }
      if (b.emeralds !== a.emeralds) return b.emeralds - a.emeralds;
      return a.username.localeCompare(b.username, 'de');
    });

  const totalPlayers = combined.length;
  const goodZoneCutoff =
    totalPlayers <= 1 ? 1 : Math.min(GOOD_ZONE_CUTOFF, Math.ceil(totalPlayers / 2));

  const ranked: LeagueRankedEntry[] = combined.map((entry, idx) => {
    const rank = idx + 1;
    return {
      ...entry,
      rank,
      inGoodZone: rank <= goodZoneCutoff,
    };
  });

  const currentEntry = ranked.find((e) => e.isCurrentProfile) || null;
  const currentRank = currentEntry ? currentEntry.rank : null;
  const inGoodZone = currentRank !== null && currentRank <= goodZoneCutoff;

  const cutoffEntry = ranked[goodZoneCutoff - 1];
  const cutoffXp = cutoffEntry ? cutoffEntry.xp : Math.round((cup.minXp + cup.maxXp) / 2);

  // Highest XP among other real players (or 0 if you're the only player so far)
  const bestOther = ranked.find((e) => !e.isCurrentProfile);
  const secondPlaceActualXp = bestOther ? bestOther.xp : 0;

  const xpToGoodZone =
    inGoodZone || !currentEntry ? 0 : Math.max(1, cutoffXp - currentEntry.xp + 1);
  const xpToFirstPlace =
    currentRank === 1 || !currentEntry || !bestOther
      ? 0
      : Math.max(1, bestOther.xp - currentEntry.xp + 1);

  return {
    cup,
    entries: ranked,
    totalPlayers,
    goodZoneCutoff,
    currentRank,
    inGoodZone,
    xpToGoodZone,
    xpToFirstPlace,
    cutoffXp,
    secondPlaceActualXp,
  };
}
