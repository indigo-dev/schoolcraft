import { AchievementDefinition, LearnerProfile } from '../types';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'ach_first_block',
    title: 'Erster Block',
    description: 'Beantworte deine allererste Quiz-Aufgabe richtig.',
    tier: 'Holz',
    iconKind: 'block',
    colorHex: '#a47548',
    lightHex: '#d2a26e',
    darkHex: '#734f2c',
    checkUnlocked: (p) => p.totalCorrect >= 1,
  },
  {
    id: 'ach_daily_hero',
    title: 'Tagesziel-Held',
    description: 'Schaffe dein eingestelltes Tagesziel an einem Tag.',
    tier: 'Holz',
    iconKind: 'sun',
    colorHex: '#4d9e3a',
    lightHex: '#78cc63',
    darkHex: '#2f6d21',
    checkUnlocked: (p) => p.completedToday >= p.dailyTarget,
  },
  {
    id: 'ach_perfect_round',
    title: 'Fehlerfreie Serie',
    description: 'Schaffe 5 richtige Antworten am Stück in einer Runde.',
    tier: 'Eisen',
    iconKind: 'flame',
    colorHex: '#d9531e',
    lightHex: '#ff9259',
    darkHex: '#8a2f0b',
    checkUnlocked: (p) => p.bestRoundStreak >= 5,
  },
  {
    id: 'ach_first_boss',
    title: 'Boss-Bezwinger',
    description: 'Besiege deinen ersten Zwischen- oder Final-Boss auf der Karte.',
    tier: 'Eisen',
    iconKind: 'skull_sword',
    colorHex: '#3fa34d',
    lightHex: '#72db80',
    darkHex: '#21692c',
    checkUnlocked: (p) =>
      (p.completedNodeIds || []).some((id) => id.endsWith('_miniboss') || id.endsWith('_finalboss')),
  },
  {
    id: 'ach_dungeon_hunter',
    title: 'Dungeon-Jäger',
    description: 'Plündere die Schatztruhe in einem optionalen Bonus-Dungeon.',
    tier: 'Gold',
    iconKind: 'chest',
    colorHex: '#b86228',
    lightHex: '#f0995b',
    darkHex: '#783b12',
    checkUnlocked: (p) => (p.completedNodeIds || []).some((id) => id.endsWith('_dungeon')),
  },
  {
    id: 'ach_speed_runner',
    title: 'Blitz-Denker',
    description: 'Gewinne 3 Runden mit eingeschaltetem Zeitlimit-Modus.',
    tier: 'Gold',
    iconKind: 'lightning',
    colorHex: '#e68a00',
    lightHex: '#ffd166',
    darkHex: '#9c5c00',
    checkUnlocked: (p) => (p.timedWins || 0) >= 3,
  },
  {
    id: 'ach_monster_evo',
    title: 'Monster-Evolution',
    description: 'Entwickle eines deiner Kampf-Monster im Shop auf Stufe 2 oder 3!',
    tier: 'Gold',
    iconKind: 'evolution',
    colorHex: '#9333ea',
    lightHex: '#d8b4fe',
    darkHex: '#581c87',
    checkUnlocked: (p) =>
      Object.values(p.monsterEvolutions || {}).some((stage) => (stage || 1) >= 2),
  },
  {
    id: 'ach_three_star_hero',
    title: '3-Sterne-Perfektionist',
    description: 'Hol dir in 3 Abenteuer-Leveln die volle 3-Sterne-Wertung (0 Fehler)!',
    tier: 'Smaragd',
    iconKind: 'stars',
    colorHex: '#eab308',
    lightHex: '#fef08a',
    darkHex: '#a16207',
    checkUnlocked: (p) =>
      Object.values(p.nodeStars || {}).filter((s) => s >= 3).length >= 3,
  },
  {
    id: 'ach_mathe_builder',
    title: 'Mathe-Baumeister',
    description: 'Löse 8 Mathe-Aufgaben richtig.',
    tier: 'Eisen',
    iconKind: 'abacus',
    colorHex: '#0e87b8',
    lightHex: '#4bc0ee',
    darkHex: '#08597a',
    checkUnlocked: (p) => (p.subjectStats.mathe?.correct ?? 0) >= 8,
  },
  {
    id: 'ach_deutsch_smith',
    title: 'Wort-Schmied',
    description: 'Löse 8 Deutsch-Aufgaben richtig.',
    tier: 'Gold',
    iconKind: 'quill',
    colorHex: '#c97d00',
    lightHex: '#f5be42',
    darkHex: '#8d5600',
    checkUnlocked: (p) => (p.subjectStats.deutsch?.correct ?? 0) >= 8,
  },
  {
    id: 'ach_english_explorer',
    title: 'Englisch-Reisender',
    description: 'Löse 8 Englisch-Aufgaben richtig.',
    tier: 'Gold',
    iconKind: 'compass',
    colorHex: '#d96b27',
    lightHex: '#f6a066',
    darkHex: '#964310',
    checkUnlocked: (p) => (p.subjectStats.englisch?.correct ?? 0) >= 8,
  },
  {
    id: 'ach_world_researcher',
    title: 'Welt-Forscher',
    description: 'Löse 8 Aufgaben in Sachunterricht, Bio, Physik, Chemie oder Geo.',
    tier: 'Gold',
    iconKind: 'globe',
    colorHex: '#2e8b57',
    lightHex: '#63c78e',
    darkHex: '#1b5c37',
    checkUnlocked: (p) => {
      const sciTotal =
        (p.subjectStats.sachunterricht?.correct ?? 0) +
        (p.subjectStats.biologie?.correct ?? 0) +
        (p.subjectStats.physik?.correct ?? 0) +
        (p.subjectStats.chemie?.correct ?? 0) +
        (p.subjectStats.geografie?.correct ?? 0);
      return sciTotal >= 8;
    },
  },
  {
    id: 'ach_religion_heart',
    title: 'Herzens-Profi',
    description: 'Löse 6 Aufgaben in Religion, Geschichte oder Politik richtig.',
    tier: 'Gold',
    iconKind: 'heart_shield',
    colorHex: '#9a54b5',
    lightHex: '#cb8ce3',
    darkHex: '#68317e',
    checkUnlocked: (p) => {
      const humTotal =
        (p.subjectStats.religion?.correct ?? 0) +
        (p.subjectStats.geschichte?.correct ?? 0) +
        (p.subjectStats.politik?.correct ?? 0);
      return humTotal >= 6;
    },
  },
  {
    id: 'ach_three_bosses',
    title: 'Drachen-Krieger',
    description: 'Besiege insgesamt 3 Bosse (Zwischen- oder Final-Bosse).',
    tier: 'Smaragd',
    iconKind: 'dragon',
    colorHex: '#8b2fc9',
    lightHex: '#c77dff',
    darkHex: '#5a189a',
    checkUnlocked: (p) =>
      (p.completedNodeIds || []).filter((id) => id.endsWith('_miniboss') || id.endsWith('_finalboss'))
        .length >= 3,
  },
  {
    id: 'ach_subject_master',
    title: 'Fach-Eroberer',
    description: 'Besiege den Final-Boss und erobere ein ganzes Hauptfach!',
    tier: 'Smaragd',
    iconKind: 'banner',
    colorHex: '#1f9d55',
    lightHex: '#5ee38e',
    darkHex: '#126334',
    checkUnlocked: (p) => (p.defeatedSubjectIds || []).length >= 1,
  },
  {
    id: 'ach_emerald_collector',
    title: 'Smaragd-Sammler',
    description: 'Sammle insgesamt 200 Smaragde.',
    tier: 'Smaragd',
    iconKind: 'emerald',
    colorHex: '#2d9a43',
    lightHex: '#68df7f',
    darkHex: '#1a6829',
    checkUnlocked: (p) => p.emeralds >= 200,
  },
  {
    id: 'ach_diamond_champion',
    title: 'Diamant-Champion',
    description: 'Erreiche 500 XP in deiner Lernwelt.',
    tier: 'Diamant',
    iconKind: 'diamond',
    colorHex: '#00a2c7',
    lightHex: '#69e4ff',
    darkHex: '#006780',
    checkUnlocked: (p) => p.xp >= 500,
  },
  {
    id: 'ach_all_subjects',
    title: 'SchoolCraft-Legende',
    description: 'Besiege die Final-Bosse in 5 verschiedenen Fächern!',
    tier: 'Diamant',
    iconKind: 'crown',
    colorHex: '#0284c7',
    lightHex: '#7dd3fc',
    darkHex: '#0c4a6e',
    checkUnlocked: (p) => (p.defeatedSubjectIds || []).length >= 5,
  },
];

export function evaluateAchievements(profile: LearnerProfile): string[] {
  const existing = new Set(profile.achievementIds);
  for (const ach of ACHIEVEMENTS) {
    if (ach.checkUnlocked(profile)) {
      existing.add(ach.id);
    }
  }
  return Array.from(existing).slice(0, 30);
}

export function getAchievementById(id: string): AchievementDefinition | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
