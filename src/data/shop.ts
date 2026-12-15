import {
  BossMobId,
  CombatProfile,
  DailyChallengeStats,
  LearnerProfile,
  PetId,
  PowerUpId,
} from '../types';

export type CosmeticSlot = 'hat' | 'weapon' | 'cape' | 'armor';

export interface CosmeticItem {
  id: string;
  slot: CosmeticSlot;
  name: string;
  description: string;
  priceEmeralds: number;
  minLevel: number;
  accentHex: string;
  secondaryHex: string;
  starter?: boolean;
}

export interface MonsterEvolutionStage {
  stage: 1 | 2 | 3;
  title: string;
  stageTitle?: string;
  visualBonus: string;
  hpBonus: number;
  upgradeCostEmeralds: number;
}

export interface ResolvedEvolutionStage extends MonsterEvolutionStage {
  stageTitle: string;
}

export interface PetDefinition {
  id: PetId;
  name: string;
  species: string;
  element: string;
  specialAttack: string;
  description: string;
  priceEmeralds: number;
  minLevel: number;
  maxHp: number;
  combat: CombatProfile;
  primaryHex: string;
  accentHex: string;
  starter?: boolean;
  evolutions: [MonsterEvolutionStage, MonsterEvolutionStage, MonsterEvolutionStage];
}

export interface PowerUpDefinition {
  id: PowerUpId;
  name: string;
  shortName: string;
  description: string;
  priceEmeralds: number;
  minLevel: number;
  colorHex: string;
  darkHex: string;
  category: 'defense' | 'attack' | 'utility';
  maxStack: number;
}

export interface DailyChallengeDefinition {
  id: string;
  title: string;
  description: string;
  target: number;
  statKey: keyof DailyChallengeStats;
  rewardXp: number;
  rewardEmeralds: number;
  bonusPowerUp?: PowerUpId;
  accentHex: string;
}

export function getPowerUpSlotsForLevel(level: number): number {
  if (level >= 12) return 4;
  if (level >= 8) return 3;
  if (level >= 4) return 2;
  return 1;
}

export function getStreakMultiplier(streakDays: number): {
  multiplier: number;
  label: string;
  percentBonus: number;
  nextMilestoneDays: number | null;
} {
  const days = Math.max(0, Math.floor(streakDays));
  if (days >= 14) {
    return { multiplier: 1.35, label: '×1,35', percentBonus: 35, nextMilestoneDays: null };
  }
  if (days >= 7) {
    return { multiplier: 1.25, label: '×1,25', percentBonus: 25, nextMilestoneDays: 14 };
  }
  if (days >= 5) {
    return { multiplier: 1.2, label: '×1,20', percentBonus: 20, nextMilestoneDays: 7 };
  }
  if (days >= 3) {
    return { multiplier: 1.15, label: '×1,15', percentBonus: 15, nextMilestoneDays: 5 };
  }
  if (days >= 2) {
    return { multiplier: 1.1, label: '×1,10', percentBonus: 10, nextMilestoneDays: 3 };
  }
  return { multiplier: 1.0, label: '×1,00', percentBonus: 0, nextMilestoneDays: 2 };
}

export const AVATAR_COLOR_SWATCHES = {
  skinTones: [
    { label: 'Hell', hex: '#f7d5b5' },
    { label: 'Pfirsich', hex: '#f1c29b' },
    { label: 'Sonne', hex: '#d89b6e' },
    { label: 'Karamell', hex: '#a96b42' },
    { label: 'Kastanien', hex: '#6f4226' },
  ],
  hairColors: [
    { label: 'Braun', hex: '#4c3220' },
    { label: 'Blond', hex: '#e2ba4d' },
    { label: 'Schwarz', hex: '#202229' },
    { label: 'Kupfer', hex: '#b64d26' },
    { label: 'Diamant-Blau', hex: '#2ba6e0' },
    { label: 'Amethyst', hex: '#8b46d9' },
  ],
  shirtColors: [
    { label: 'Ozean', hex: '#2596be' },
    { label: 'Smaragd', hex: '#2da349' },
    { label: 'Rubin', hex: '#c83e3b' },
    { label: 'Gold', hex: '#d9981e' },
    { label: 'Ender-Lila', hex: '#7c3aed' },
    { label: 'Obsidian', hex: '#2c313d' },
  ],
  pantsColors: [
    { label: 'Denim', hex: '#374878' },
    { label: 'Stein', hex: '#525760' },
    { label: 'Wald', hex: '#2b5e36' },
    { label: 'Nether', hex: '#592929' },
    { label: 'Mitternacht', hex: '#232635' },
  ],
};

export const COSMETIC_ITEMS: CosmeticItem[] = [
  {
    id: 'wood_sword',
    slot: 'weapon',
    name: 'Holz-Schwert',
    description: 'Dein treues Starter-Schwert für die ersten Kämpfe.',
    priceEmeralds: 0,
    minLevel: 1,
    accentHex: '#a36e3b',
    secondaryHex: '#63411f',
    starter: true,
  },
];

export const PET_CATALOG: PetDefinition[] = [
  {
    id: 'bee',
    name: 'Brummi',
    species: 'Honig-Biene',
    element: 'Natur',
    specialAttack: 'Honig-Pfeil',
    description: 'Dein treues Starter-Monster! Flink, mutig und zielsicher mit dem Honig-Bogen aus der Distanz.',
    priceEmeralds: 0,
    minLevel: 1,
    maxHp: 3,
    combat: {
      style: 'ranged',
      styleLabel: 'Fernkampf',
      weaponKind: 'bow',
      weaponName: 'Honig-Bogen',
      attackName: 'Honig-Pfeil',
      colorHex: '#f59e0b',
      secondaryHex: '#22c55e',
    },
    primaryHex: '#e8b525',
    accentHex: '#2b2118',
    starter: true,
    evolutions: [
      { stage: 1, title: 'Honig-Biene Brummi', visualBonus: 'Starter-Flügel & Honig-Bogen', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Waben-Ritter Brummi', visualBonus: 'Gold-Panzerung, große Flügel & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 80 },
      { stage: 3, title: 'Gold-König Brummi', visualBonus: 'Königskrone, leuchtender Nektar-Ring & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 210 },
    ],
  },
  {
    id: 'axolotl',
    name: 'Blubbi',
    species: 'Wasser-Axolotl',
    element: 'Wasser',
    specialAttack: 'Wellen-Zauber',
    description: 'Dein erster Zauber-Gefährte aus den leuchtenden Höhlen – schleudert blaue Wellen-Zauber!',
    priceEmeralds: 65,
    minLevel: 1,
    maxHp: 3,
    combat: {
      style: 'magic',
      styleLabel: 'Zauber',
      weaponKind: 'wand',
      weaponName: 'Wasser-Zauberstab',
      attackName: 'Wellen-Zauber',
      colorHex: '#38bdf8',
      secondaryHex: '#0284c7',
    },
    primaryHex: '#f28ab8',
    accentHex: '#e62e7c',
    evolutions: [
      { stage: 1, title: 'Wasser-Axolotl Blubbi', visualBonus: 'Korallen-Kiemen & Wasser-Zauberstab', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Korallen-Magier Blubbi', visualBonus: 'Tiefsee-Stirnreif, leuchtende Flossen & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 110 },
      { stage: 3, title: 'Ozean-Herrscher Blubbi', visualBonus: 'Perlen-Krone, schwebende Wasserkristalle & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 260 },
    ],
  },
  {
    id: 'turtle',
    name: 'Panzi',
    species: 'Korallen-Schildkröte',
    element: 'Koralle',
    specialAttack: 'Panzer-Hammer',
    description: 'Robuster Nahkämpfer mit 4 Herzen und starkem Korallen-Hammer für frühe Boss-Kämpfe!',
    priceEmeralds: 110,
    minLevel: 2,
    maxHp: 4,
    combat: {
      style: 'melee',
      styleLabel: 'Nahkampf',
      weaponKind: 'hammer',
      weaponName: 'Korallen-Hammer',
      attackName: 'Panzer-Hammer',
      colorHex: '#10b981',
      secondaryHex: '#f97316',
    },
    primaryHex: '#2f9e62',
    accentHex: '#1d6b42',
    evolutions: [
      { stage: 1, title: 'Korallen-Schildkröte Panzi', visualBonus: 'Smaragd-Panzer & Korallen-Hammer', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Riff-Wächter Panzi', visualBonus: 'Gold-Panzerkanten, Korallen-Schultern & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 140 },
      { stage: 3, title: 'Ozean-Bastion Panzi', visualBonus: 'Diamant-Schildkrone, Tiefsee-Aura & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 320 },
    ],
  },
  {
    id: 'allay',
    name: 'Flitzi',
    species: 'Licht-Allay',
    element: 'Licht',
    specialAttack: 'Sternen-Blitz',
    description: 'Leuchtendes Lichtwesen mit goldenem Licht-Stab für funkelnde Sternen-Zauber!',
    priceEmeralds: 165,
    minLevel: 3,
    maxHp: 3,
    combat: {
      style: 'magic',
      styleLabel: 'Zauber',
      weaponKind: 'staff',
      weaponName: 'Licht-Stab',
      attackName: 'Sternen-Blitz',
      colorHex: '#fde047',
      secondaryHex: '#38bdf8',
    },
    primaryHex: '#48d2eb',
    accentHex: '#0284c7',
    evolutions: [
      { stage: 1, title: 'Licht-Allay Flitzi', visualBonus: 'Leucht-Flügel & goldener Licht-Stab', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Sonnen-Bote Flitzi', visualBonus: 'Doppel-Lichtschwingen, Gold-Brustplatte & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 175 },
      { stage: 3, title: 'Sternen-Seraph Flitzi', visualBonus: 'Heiligenschein, kreisende Sonnenkristalle & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 380 },
    ],
  },
  {
    id: 'emerald_parrot',
    name: 'Kiki',
    species: 'Smaragd-Papagei',
    element: 'Wind',
    specialAttack: 'Smaragd-Bolzen',
    description: 'Stürmischer Dschungel-Schütze mit blitzschneller Smaragd-Armbrust!',
    priceEmeralds: 230,
    minLevel: 4,
    maxHp: 3,
    combat: {
      style: 'ranged',
      styleLabel: 'Fernkampf',
      weaponKind: 'crossbow',
      weaponName: 'Smaragd-Armbrust',
      attackName: 'Smaragd-Bolzen',
      colorHex: '#22c55e',
      secondaryHex: '#ffd046',
    },
    primaryHex: '#27b547',
    accentHex: '#f2be24',
    evolutions: [
      { stage: 1, title: 'Smaragd-Papagei Kiki', visualBonus: 'Dschungel-Federn & Smaragd-Armbrust', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Sturm-Falke Kiki', visualBonus: 'Gold-Visier, geschmiedete Schwingen & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 210 },
      { stage: 3, title: 'Smaragd-Phönix Kiki', visualBonus: 'Königskamm, Wind-Runen-Aura & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 440 },
    ],
  },
  {
    id: 'wolf_knight',
    name: 'Bello',
    species: 'Ritter-Wolf',
    element: 'Mut',
    specialAttack: 'Diamant-Klinge',
    description: 'Edler Ritter-Wolf mit blauem Wappen-Halsband, 4 Herzen und funkelndem Diamant-Schwert!',
    priceEmeralds: 300,
    minLevel: 5,
    maxHp: 4,
    combat: {
      style: 'melee',
      styleLabel: 'Nahkampf',
      weaponKind: 'sword',
      weaponName: 'Diamant-Schwert',
      attackName: 'Diamant-Klinge',
      colorHex: '#38bdf8',
      secondaryHex: '#2563eb',
    },
    primaryHex: '#cbd5e1',
    accentHex: '#2563eb',
    evolutions: [
      { stage: 1, title: 'Ritter-Wolf Bello', visualBonus: 'Silber-Fell, Wappen-Schal & Diamant-Schwert', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Paladin-Wolf Bello', visualBonus: 'Ritter-Brustpanzer, Gold-Helm & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 250 },
      { stage: 3, title: 'Königs-Paladin Bello', visualBonus: 'Diamant-Krone, leuchtende Ehren-Aura & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 510 },
    ],
  },
  {
    id: 'ice_fox',
    name: 'Flocke',
    species: 'Schnee-Fuchs',
    element: 'Eis',
    specialAttack: 'Frost-Splitter',
    description: 'Pfeilschneller Eis-Zauberer aus der Tundra mit schwebendem Eis-Kristall!',
    priceEmeralds: 385,
    minLevel: 6,
    maxHp: 4,
    combat: {
      style: 'magic',
      styleLabel: 'Zauber',
      weaponKind: 'orb',
      weaponName: 'Eis-Kristall',
      attackName: 'Frost-Splitter',
      colorHex: '#7dd3fc',
      secondaryHex: '#e0f2fe',
    },
    primaryHex: '#dceaf7',
    accentHex: '#0284c7',
    evolutions: [
      { stage: 1, title: 'Schnee-Fuchs Flocke', visualBonus: 'Eis-Fell & schwebender Eis-Kristall', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Gletscher-Fuchs Flocke', visualBonus: 'Kristall-Rüstung, Frost-Schweif & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 295 },
      { stage: 3, title: 'Polar-Kaiser Flocke', visualBonus: 'Diamant-Diadem, schwebende Eissplitter & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 580 },
    ],
  },
  {
    id: 'flame_owl',
    name: 'Fünkchen',
    species: 'Feuer-Eule',
    element: 'Sonne',
    specialAttack: 'Sonnen-Flamme',
    description: 'Weise Feuer-Eule mit goldener Glut-Feder und loderndem Sonnen-Stab!',
    priceEmeralds: 480,
    minLevel: 7,
    maxHp: 4,
    combat: {
      style: 'magic',
      styleLabel: 'Zauber',
      weaponKind: 'staff',
      weaponName: 'Sonnen-Stab',
      attackName: 'Sonnen-Flamme',
      colorHex: '#f97316',
      secondaryHex: '#facc15',
    },
    primaryHex: '#ea580c',
    accentHex: '#facc15',
    evolutions: [
      { stage: 1, title: 'Feuer-Eule Fünkchen', visualBonus: 'Glut-Gefieder & Sonnen-Stab', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Solar-Eule Fünkchen', visualBonus: 'Gold-Flügelspitzen, Sonnen-Stirnband & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 340 },
      { stage: 3, title: 'Phönix-Weise Fünkchen', visualBonus: 'Flammen-Krone, kreisende Sonnenfunken & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 660 },
    ],
  },
  {
    id: 'mini_golem',
    name: 'Klotz',
    species: 'Eisen-Golem',
    element: 'Stahl',
    specialAttack: 'Hammer-Schlag',
    description: 'Standhafter Nahkämpfer aus massivem Eisen mit 5 Leben und riesigem Eisen-Hammer!',
    priceEmeralds: 590,
    minLevel: 8,
    maxHp: 5,
    combat: {
      style: 'melee',
      styleLabel: 'Nahkampf',
      weaponKind: 'hammer',
      weaponName: 'Eisen-Hammer',
      attackName: 'Hammer-Schlag',
      colorHex: '#cbd5e1',
      secondaryHex: '#f59e0b',
    },
    primaryHex: '#c4ced9',
    accentHex: '#2f943e',
    evolutions: [
      { stage: 1, title: 'Eisen-Golem Klotz', visualBonus: 'Stahl-Körper & Eisen-Hammer', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Gold-Titan Klotz', visualBonus: 'Gold-Schulterplatten, Runen-Kern & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 390 },
      { stage: 3, title: 'Diamant-Koloss Klotz', visualBonus: 'Diamant-Krone, leuchtende Schild-Aura & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 740 },
    ],
  },
  {
    id: 'ender_cat',
    name: 'Luna',
    species: 'Sternen-Katze',
    element: 'Magie',
    specialAttack: 'Galaxie-Hieb',
    description: 'Elegante Nahkämpferin mit Amethyst-Schwert und kosmischer Schnelligkeit!',
    priceEmeralds: 740,
    minLevel: 10,
    maxHp: 4,
    combat: {
      style: 'melee',
      styleLabel: 'Nahkampf',
      weaponKind: 'sword',
      weaponName: 'Amethyst-Schwert',
      attackName: 'Galaxie-Hieb',
      colorHex: '#c084fc',
      secondaryHex: '#f472b6',
    },
    primaryHex: '#22192e',
    accentHex: '#a855f7',
    evolutions: [
      { stage: 1, title: 'Sternen-Katze Luna', visualBonus: 'Ender-Fell & Amethyst-Schwert', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Nebel-Panther Luna', visualBonus: 'Amethyst-Rüstung, leuchtende Augen & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 450 },
      { stage: 3, title: 'Galaxie-Königin Luna', visualBonus: 'Sternen-Krone, schwebende Galaxie-Ringe & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 820 },
    ],
  },
  {
    id: 'crystal_deer',
    name: 'Aurelia',
    species: 'Kristall-Hirsch',
    element: 'Kristall',
    specialAttack: 'Prisma-Strahl',
    description: 'Majestätischer Wächter mit funkelndem Kristall-Geweih, 5 Herzen und Prisma-Kugel!',
    priceEmeralds: 950,
    minLevel: 12,
    maxHp: 5,
    combat: {
      style: 'magic',
      styleLabel: 'Zauber',
      weaponKind: 'orb',
      weaponName: 'Kristall-Kugel',
      attackName: 'Prisma-Strahl',
      colorHex: '#67e8f9',
      secondaryHex: '#a78bfa',
    },
    primaryHex: '#bae6fd',
    accentHex: '#06b6d4',
    evolutions: [
      { stage: 1, title: 'Kristall-Hirsch Aurelia', visualBonus: 'Leucht-Geweih & Kristall-Kugel', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Diamant-Hirsch Aurelia', visualBonus: 'Saphir-Harnisch, Licht-Geweih & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 520 },
      { stage: 3, title: 'Astral-Königin Aurelia', visualBonus: 'Prisma-Krone, schwebende Kristall-Splitter & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 900 },
    ],
  },
  {
    id: 'phoenix_dragon',
    name: 'Ignis',
    species: 'Mini-Phönixdrache',
    element: 'Phönix',
    specialAttack: 'Drachen-Salve',
    description: 'Die ultimative Großmeister-Legende! Fliegender Mini-Phönixdrache mit 5 Herzen & Drachen-Bogen!',
    priceEmeralds: 1350,
    minLevel: 15,
    maxHp: 5,
    combat: {
      style: 'ranged',
      styleLabel: 'Fernkampf',
      weaponKind: 'bow',
      weaponName: 'Drachen-Bogen',
      attackName: 'Drachen-Salve',
      colorHex: '#fbbf24',
      secondaryHex: '#ef4444',
    },
    primaryHex: '#dc2626',
    accentHex: '#fbbf24',
    evolutions: [
      { stage: 1, title: 'Mini-Phönixdrache Ignis', visualBonus: 'Gold-Schwingen & Drachen-Bogen', hpBonus: 0, upgradeCostEmeralds: 0 },
      { stage: 2, title: 'Sonnen-Drache Ignis', visualBonus: 'Netherit-Gold-Schuppen, Flammen-Schweif & +1 Herz', hpBonus: 1, upgradeCostEmeralds: 620 },
      { stage: 3, title: 'Großmeister-Phönix Ignis', visualBonus: 'Kaiser-Krone, strahlende Phönix-Aura & +2 Herzen', hpBonus: 2, upgradeCostEmeralds: 1050 },
    ],
  },
];

export function getMonsterEvolutionStage(
  profile: Pick<LearnerProfile, 'monsterEvolutions'> | null | undefined,
  petId: PetId
): 1 | 2 | 3 {
  const raw = profile?.monsterEvolutions?.[petId];
  if (raw === 3) return 3;
  if (raw === 2) return 2;
  return 1;
}

function resolveEvolutionStage(evo: MonsterEvolutionStage): ResolvedEvolutionStage {
  return {
    ...evo,
    stageTitle: evo.stageTitle || evo.title,
  };
}

export function getMonsterEffectiveMaxHp(
  profile: Pick<LearnerProfile, 'monsterEvolutions'> | null | undefined,
  petId: PetId
): number {
  const pet = getPetById(petId);
  const stage = getMonsterEvolutionStage(profile, petId);
  const evo = pet.evolutions[stage - 1] || pet.evolutions[0];
  return pet.maxHp + (evo?.hpBonus || 0);
}

export function getMonsterEvolutionInfo(
  profile: Pick<LearnerProfile, 'monsterEvolutions'> | null | undefined,
  petId: PetId
): ResolvedEvolutionStage {
  const pet = getPetById(petId);
  const stage = getMonsterEvolutionStage(profile, petId);
  return resolveEvolutionStage(pet.evolutions[stage - 1] || pet.evolutions[0]);
}

export function getNextEvolutionStage(
  petId: PetId,
  currentStage: 1 | 2 | 3
): ResolvedEvolutionStage | null {
  const pet = getPetById(petId);
  if (currentStage === 1) return resolveEvolutionStage(pet.evolutions[1]);
  if (currentStage === 2) return resolveEvolutionStage(pet.evolutions[2]);
  return null;
}

export const MOB_COMBAT_PROFILES: Record<BossMobId, CombatProfile> = {
  zombie: {
    style: 'melee',
    styleLabel: 'Nahkampf',
    weaponKind: 'sword',
    weaponName: 'Rost-Schwert',
    attackName: 'Schwert-Hieb',
    colorHex: '#84cc16',
    secondaryHex: '#4d7c0f',
  },
  slime: {
    style: 'melee',
    styleLabel: 'Nahkampf',
    weaponKind: 'hammer',
    weaponName: 'Schleim-Keule',
    attackName: 'Sprung-Schlag',
    colorHex: '#4ade80',
    secondaryHex: '#16a34a',
  },
  creeper: {
    style: 'melee',
    styleLabel: 'Nahkampf',
    weaponKind: 'axe',
    weaponName: 'TNT-Streitaxt',
    attackName: 'Funken-Axt',
    colorHex: '#22c55e',
    secondaryHex: '#ef4444',
  },
  skeleton: {
    style: 'ranged',
    styleLabel: 'Fernkampf',
    weaponKind: 'bow',
    weaponName: 'Knochen-Bogen',
    attackName: 'Knochen-Pfeil',
    colorHex: '#f8fafc',
    secondaryHex: '#cbd5e1',
  },
  spider: {
    style: 'ranged',
    styleLabel: 'Fernkampf',
    weaponKind: 'crossbow',
    weaponName: 'Gift-Armbrust',
    attackName: 'Gift-Bolzen',
    colorHex: '#a3e635',
    secondaryHex: '#4d7c0f',
  },
  blaze: {
    style: 'magic',
    styleLabel: 'Zauber',
    weaponKind: 'orb',
    weaponName: 'Feuer-Magie',
    attackName: 'Feuerball',
    colorHex: '#f97316',
    secondaryHex: '#fde047',
  },
  guardian: {
    style: 'magic',
    styleLabel: 'Zauber',
    weaponKind: 'staff',
    weaponName: 'Tiefsee-Stab',
    attackName: 'Ozean-Strahl',
    colorHex: '#2dd4bf',
    secondaryHex: '#0ea5e9',
  },
  witch: {
    style: 'magic',
    styleLabel: 'Zauber',
    weaponKind: 'wand',
    weaponName: 'Hexen-Zauberstab',
    attackName: 'Gift-Zauber',
    colorHex: '#d946ef',
    secondaryHex: '#84cc16',
  },
  enderman: {
    style: 'melee',
    styleLabel: 'Nahkampf',
    weaponKind: 'axe',
    weaponName: 'Obsidian-Axt',
    attackName: 'Schatten-Axt',
    colorHex: '#a855f7',
    secondaryHex: '#3b0764',
  },
  wither: {
    style: 'ranged',
    styleLabel: 'Fernkampf',
    weaponKind: 'crossbow',
    weaponName: 'Wither-Armbrust',
    attackName: 'Schatten-Bolzen',
    colorHex: '#94a3b8',
    secondaryHex: '#ef4444',
  },
  enderdragon: {
    style: 'magic',
    styleLabel: 'Zauber',
    weaponKind: 'orb',
    weaponName: 'Drachen-Magie',
    attackName: 'Drachen-Atem',
    colorHex: '#c084fc',
    secondaryHex: '#f43f5e',
  },
};

export function getMobCombatProfile(mobId: BossMobId): CombatProfile {
  return MOB_COMBAT_PROFILES[mobId] || MOB_COMBAT_PROFILES.zombie;
}

export const POWERUP_CATALOG: PowerUpDefinition[] = [
  {
    id: 'heal_potion',
    name: 'Heiltrank',
    shortName: 'Heilen +1',
    description: 'Stellt für dein aktives Monster sofort +1 Herz wieder her.',
    priceEmeralds: 20,
    minLevel: 1,
    colorHex: '#e63946',
    darkHex: '#9b1c26',
    category: 'defense',
    maxStack: 9,
  },
  {
    id: 'torch_5050',
    name: '50/50-Fackel',
    shortName: '50/50 Tipp',
    description: 'Blendet 2 falsche Antworten aus oder gibt einen Mega-Tipp!',
    priceEmeralds: 25,
    minLevel: 1,
    colorHex: '#f59e0b',
    darkHex: '#b45309',
    category: 'utility',
    maxStack: 9,
  },
  {
    id: 'ice_shield',
    name: 'Eis-Schild',
    shortName: 'Eis-Schild',
    description: 'Blockt den nächsten Mob-Treffer komplett – du verlierst kein Herz!',
    priceEmeralds: 45,
    minLevel: 2,
    colorHex: '#38bdf8',
    darkHex: '#0284c7',
    category: 'defense',
    maxStack: 9,
  },
  {
    id: 'lightning_sword',
    name: 'Blitz-Schlag',
    shortName: 'Blitz 1 DMG',
    description: 'Spezialangriff! Trifft den Mob sofort mit 1 Blitz-Schaden (ohne Frage)!',
    priceEmeralds: 70,
    minLevel: 4,
    colorHex: '#eab308',
    darkHex: '#a16207',
    category: 'attack',
    maxStack: 9,
  },
  {
    id: 'time_crystal',
    name: 'Zeit-Kristall',
    shortName: '+15s Zeit',
    description: 'Friert das Zeitlimit für diese Frage ein und schenkt +15 Sekunden!',
    priceEmeralds: 60,
    minLevel: 5,
    colorHex: '#06b6d4',
    darkHex: '#0e7490',
    category: 'utility',
    maxStack: 9,
  },
  {
    id: 'diamond_meteor',
    name: 'Diamant-Meteor',
    shortName: 'Meteor 2 DMG',
    description: 'Mächtiger Spezialangriff! Schleudert 2 Treffer Schaden auf den Mob!',
    priceEmeralds: 125,
    minLevel: 8,
    colorHex: '#38bdf8',
    darkHex: '#1d4ed8',
    category: 'attack',
    maxStack: 9,
  },
  {
    id: 'emerald_rush',
    name: 'Smaragd-Fieber',
    shortName: '×1,5 Beute',
    description: 'Aktiviert für diese ganze Runde +50% mehr Smaragde und XP!',
    priceEmeralds: 110,
    minLevel: 10,
    colorHex: '#22c55e',
    darkHex: '#15803d',
    category: 'utility',
    maxStack: 9,
  },
];

export function getCosmeticById(id: string): CosmeticItem | undefined {
  return COSMETIC_ITEMS.find((c) => c.id === id);
}

export function getPetById(id: PetId): PetDefinition {
  return PET_CATALOG.find((p) => p.id === id) || PET_CATALOG[0];
}

export function getPowerUpById(id: PowerUpId): PowerUpDefinition {
  return POWERUP_CATALOG.find((p) => p.id === id) || POWERUP_CATALOG[0];
}

const DAILY_CHALLENGE_POOL: DailyChallengeDefinition[] = [
  {
    id: 'dc_correct_6',
    title: 'Schlaukopf-Sprint',
    description: 'Beantworte heute 6 Fragen richtig.',
    target: 6,
    statKey: 'correctToday',
    rewardXp: 55,
    rewardEmeralds: 40,
    accentHex: '#269c3f',
  },
  {
    id: 'dc_correct_12',
    title: 'Wissens-Sammler',
    description: 'Knacke heute 12 richtige Antworten.',
    target: 12,
    statKey: 'correctToday',
    rewardXp: 95,
    rewardEmeralds: 70,
    bonusPowerUp: 'heal_potion',
    accentHex: '#0e87b8',
  },
  {
    id: 'dc_mobs_2',
    title: 'Mob-Jäger',
    description: 'Besiege heute 4 Block-Mobs im Quiz-Kampf.',
    target: 4,
    statKey: 'mobsDefeatedToday',
    rewardXp: 65,
    rewardEmeralds: 50,
    accentHex: '#c95c22',
  },
  {
    id: 'dc_mobs_4',
    title: 'Arena-Champion',
    description: 'Besiege heute 8 Mobs in deinen Kämpfen.',
    target: 8,
    statKey: 'mobsDefeatedToday',
    rewardXp: 110,
    rewardEmeralds: 85,
    bonusPowerUp: 'ice_shield',
    accentHex: '#7c3aed',
  },
  {
    id: 'dc_streak_4',
    title: '4er-Treffer-Serie',
    description: 'Lande 4 richtige Antworten direkt hintereinander!',
    target: 4,
    statKey: 'bestStreakToday',
    rewardXp: 70,
    rewardEmeralds: 55,
    bonusPowerUp: 'torch_5050',
    accentHex: '#d9981e',
  },
  {
    id: 'dc_rounds_2',
    title: 'Doppel-Abenteuer',
    description: 'Gewinne heute 2 komplette Quiz-Kämpfe.',
    target: 2,
    statKey: 'roundsWonToday',
    rewardXp: 75,
    rewardEmeralds: 60,
    accentHex: '#2d9a43',
  },
  {
    id: 'dc_timed_1',
    title: 'Blitz-Bezwinger',
    description: 'Gewinne heute 1 Kampf mit aktivem Zeitlimit!',
    target: 1,
    statKey: 'timedWinsToday',
    rewardXp: 85,
    rewardEmeralds: 75,
    bonusPowerUp: 'lightning_sword',
    accentHex: '#c95c22',
  },
];

export function getDailyChallengesForDate(isoDate: string): DailyChallengeDefinition[] {
  let seed = 0;
  for (let i = 0; i < isoDate.length; i++) {
    seed = (seed * 31 + isoDate.charCodeAt(i)) >>> 0;
  }

  const groupA = [DAILY_CHALLENGE_POOL[0], DAILY_CHALLENGE_POOL[1], DAILY_CHALLENGE_POOL[5]];
  const groupB = [DAILY_CHALLENGE_POOL[2], DAILY_CHALLENGE_POOL[3]];
  const groupC = [DAILY_CHALLENGE_POOL[4], DAILY_CHALLENGE_POOL[6]];

  return [
    groupA[seed % groupA.length],
    groupB[(seed >> 2) % groupB.length],
    groupC[(seed >> 4) % groupC.length],
  ];
}
