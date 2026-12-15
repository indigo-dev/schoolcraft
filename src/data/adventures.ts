import {
  BattleMobEntry,
  BossMobId,
  DifficultyTier,
  LernwortGroup,
  LernwortTaskType,
  MapNodeKind,
  MobToughness,
  QuizLaunchConfig,
  SubjectId,
} from '../types';
import { getSubjectById, getTopicsForGradeAndSubject } from './curriculum';
import { getDefaultLernwoerterForGrade } from './lernwoerterDefaults';
import {
  getTaskTypesForLernwortGroup,
  LERNWORT_TASK_METAS,
} from './lernwoerterGenerator';

export interface BiomeTierConfig {
  tier: DifficultyTier;
  order: 1 | 2 | 3;
  label: string;
  biomeName: string;
  subtitle: string;
  artworkUrl: string;
  secondsPerQuestion: number;
  xpMultiplierLabel: string;
  accentHex: string;
  bgTintClass: string;
  borderHex: string;
  bossMob: BossMobId;
  bossTitlePrefix: string;
  dungeonName: string;
  dungeonMob: BossMobId;
}

export const BIOME_TIERS: Record<DifficultyTier, BiomeTierConfig> = {
  easy: {
    tier: 'easy',
    order: 1,
    label: 'Leicht',
    biomeName: 'Wiesen-Biom (Oberwelt)',
    subtitle: 'Einstieg & Grundlagen · Schnelle Mob-Horden besiegen',
    artworkUrl: '/src/assets/images/minecraft_meadow_backdrop_1797005959662.jpg',
    secondsPerQuestion: 25,
    xpMultiplierLabel: '+20 XP / Frage',
    accentHex: '#269c3f',
    bgTintClass: 'bg-[#e6f7e8]',
    borderHex: '#1c7830',
    bossMob: 'creeper',
    bossTitlePrefix: 'Creeper-Anführer',
    dungeonName: 'Spinnen-Verlies',
    dungeonMob: 'spider',
  },
  medium: {
    tier: 'medium',
    order: 2,
    label: 'Mittel',
    biomeName: 'Nether-Festung',
    subtitle: 'Kniffligere Aufgaben · Ab Ø 2,0 ★ in Leicht',
    artworkUrl: '/src/assets/images/biome_nether_fortress_1797066674646.jpg',
    secondsPerQuestion: 20,
    xpMultiplierLabel: '+28 XP / Frage',
    accentHex: '#d9531e',
    bgTintClass: 'bg-[#fdece3]',
    borderHex: '#9c320d',
    bossMob: 'blaze',
    bossTitlePrefix: 'Nether-Lohe',
    dungeonName: 'Schatz-Tempel',
    dungeonMob: 'skeleton',
  },
  hard: {
    tier: 'hard',
    order: 3,
    label: 'Schwer',
    biomeName: 'End-Zitadelle',
    subtitle: 'Meister-Prüfung · Ab Ø 2,0 ★ in Mittel',
    artworkUrl: '/src/assets/images/biome_end_citadel_1797066672561.jpg',
    secondsPerQuestion: 18,
    xpMultiplierLabel: '+36 XP / Frage',
    accentHex: '#7c3aed',
    bgTintClass: 'bg-[#f1e8ff]',
    borderHex: '#5120ab',
    bossMob: 'enderdragon',
    bossTitlePrefix: 'Enderdrache',
    dungeonName: 'Obsidian-Krypta',
    dungeonMob: 'guardian',
  },
};

export const BIOME_ORDER: DifficultyTier[] = ['easy', 'medium', 'hard'];
export const MIN_AVG_STARS_TO_UNLOCK_NEXT_TIER = 2.0;

export interface SubjectWorldTheme {
  subjectId: SubjectId;
  worldTitle: string;
  tagline: string;
  accentHex: string;
  lightHex: string;
  darkHex: string;
  backdropTintRgba: string;
  pathOffsets: string[];
  tierTitles: Record<DifficultyTier, string>;
  tierSurfaces: Record<DifficultyTier, string>;
  landmarks: Record<DifficultyTier, string[]>;
  stageMobs: Record<DifficultyTier, Array<{ mob: BossMobId; name: string }>>;
  patternKind: 'grid' | 'diagonal' | 'waves' | 'dots' | 'stars';
}

export const SUBJECT_WORLD_THEMES: Record<SubjectId, SubjectWorldTheme> = {
  mathe: {
    subjectId: 'mathe',
    worldTitle: 'Diamant-Mine & Kristall-Canyon',
    tagline: 'Schürfe dich durch funkelnde Kristall-Stollen voller Rechen-Rätsel!',
    accentHex: '#0e87b8',
    lightHex: '#4cd0ff',
    darkHex: '#074f6e',
    backdropTintRgba: 'rgba(14, 135, 184, 0.22)',
    pathOffsets: ['md:-translate-x-16', 'md:translate-x-16', 'md:-translate-x-16', 'md:translate-x-16', 'md:translate-x-0'],
    tierTitles: {
      easy: 'Kristall-Eingang (Leicht)',
      medium: 'Redstone-Schacht (Mittel)',
      hard: 'Tiefe Diamant-Kammer (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#d4f2fc] via-[#bee8f7] to-[#a2daf0]',
      medium: 'bg-gradient-to-b from-[#173042] via-[#122638] to-[#0d1c2b] text-white',
      hard: 'bg-gradient-to-b from-[#0d1c36] via-[#0c162e] to-[#081024] text-white',
    },
    landmarks: {
      easy: ['Diamant-Ader', 'Lore-Gleis', 'Kristall-Fackel'],
      medium: ['Redstone-Tor', 'Lava-Brücke', 'Smaragd-Flöz'],
      hard: ['Obsidian-Tresor', 'End-Kristall', 'Drachen-Hort'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Kristall-Schleim' },
        { mob: 'zombie', name: 'Minen-Zombie' },
        { mob: 'spider', name: 'Fels-Spinne' },
      ],
      medium: [
        { mob: 'skeleton', name: 'Schacht-Skelett' },
        { mob: 'spider', name: 'Höhlen-Spinne' },
        { mob: 'creeper', name: 'Zahlen-Creeper' },
      ],
      hard: [
        { mob: 'enderman', name: 'Zahlen-Enderman' },
        { mob: 'guardian', name: 'Kristall-Wächter' },
        { mob: 'blaze', name: 'Formel-Lohe' },
      ],
    },
    patternKind: 'grid',
  },
  deutsch: {
    subjectId: 'deutsch',
    worldTitle: 'Zauber-Bibliothek & Pergament-Turm',
    tagline: 'Erklimme uralte Bücher-Treppen voller Wort-Magie & Geschichten!',
    accentHex: '#c97d00',
    lightHex: '#ffc759',
    darkHex: '#7d4900',
    backdropTintRgba: 'rgba(201, 125, 0, 0.20)',
    pathOffsets: ['md:-translate-x-20', 'md:-translate-x-6', 'md:translate-x-8', 'md:translate-x-20', 'md:translate-x-0'],
    tierTitles: {
      easy: 'Sonniger Lese-Hof (Leicht)',
      medium: 'Zauber-Lesesaal (Mittel)',
      hard: 'Verbotener Bücher-Turm (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#fef3d6] via-[#fae4b0] to-[#f4d48c]',
      medium: 'bg-gradient-to-b from-[#452414] via-[#361b0e] to-[#291309] text-white',
      hard: 'bg-gradient-to-b from-[#2b1838] via-[#21112e] to-[#170c21] text-white',
    },
    landmarks: {
      easy: ['Zaubertisch', 'Eichen-Regal', 'Gold-Feder'],
      medium: ['Bücher-Brücke', 'Kerzen-Leuchter', 'Schriftrolle'],
      hard: ['Runen-Archiv', 'Sternen-Tinte', 'Drachen-Kodex'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Buchstaben-Schleim' },
        { mob: 'zombie', name: 'Tinten-Zombie' },
        { mob: 'spider', name: 'Silben-Spinne' },
      ],
      medium: [
        { mob: 'witch', name: 'Wort-Hexe' },
        { mob: 'skeleton', name: 'Bibliotheks-Skelett' },
        { mob: 'creeper', name: 'Komma-Creeper' },
      ],
      hard: [
        { mob: 'enderman', name: 'Seiten-Enderman' },
        { mob: 'witch', name: 'Meister-Hexe' },
        { mob: 'wither', name: 'Grammatik-Wither' },
      ],
    },
    patternKind: 'diagonal',
  },
  lernwoerter: {
    subjectId: 'lernwoerter',
    worldTitle: 'Wörter-Dorf & Schreib-Werkstatt',
    tagline: 'Jede freigeschaltete Lernwörter-Liste erschafft eine eigene Abenteuer-Zone mit Spezial-Dungeons!',
    accentHex: '#c2255c',
    lightHex: '#f783ac',
    darkHex: '#7a1539',
    backdropTintRgba: 'rgba(194, 37, 92, 0.19)',
    pathOffsets: ['md:-translate-x-14', 'md:translate-x-12', 'md:-translate-x-10', 'md:translate-x-14', 'md:translate-x-0'],
    tierTitles: {
      easy: 'Wort-Wiese',
      medium: 'Feder-Werkstatt',
      hard: 'Meister-Schreibstube',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#fce7f3] via-[#fbcfe8] to-[#f9a8d4]',
      medium: 'bg-gradient-to-b from-[#4a152a] via-[#3a1021] to-[#290b17] text-white',
      hard: 'bg-gradient-to-b from-[#2e1033] via-[#220b29] to-[#17071c] text-white',
    },
    landmarks: {
      easy: ['Wort-Schild', 'Schreib-Pult', 'Rubin-Laterne'],
      medium: ['Silben-Brücke', 'Tinten-Brunnen', 'Buchstaben-Tor'],
      hard: ['Gold-Feder', 'Wörter-Tresor', 'Meister-Siegel'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Silben-Schleim' },
        { mob: 'zombie', name: 'Kreide-Zombie' },
        { mob: 'spider', name: 'Buchstaben-Spinne' },
      ],
      medium: [
        { mob: 'skeleton', name: 'Diktat-Skelett' },
        { mob: 'witch', name: 'Rechtschreib-Hexe' },
        { mob: 'creeper', name: 'Fehler-Creeper' },
      ],
      hard: [
        { mob: 'enderman', name: 'Wörter-Enderman' },
        { mob: 'blaze', name: 'Tinten-Lohe' },
        { mob: 'guardian', name: 'Lexikon-Wächter' },
      ],
    },
    patternKind: 'dots',
  },
  englisch: {
    subjectId: 'englisch',
    worldTitle: 'Kompass-Hafen & Insel-Archipel',
    tagline: 'Setze die Segel über sonnige Inseln, Wegweiser & Hafenstädte!',
    accentHex: '#c95c22',
    lightHex: '#ff9b5e',
    darkHex: '#80340c',
    backdropTintRgba: 'rgba(201, 92, 34, 0.19)',
    pathOffsets: ['md:translate-x-18', 'md:-translate-x-12', 'md:translate-x-14', 'md:-translate-x-16', 'md:translate-x-4'],
    tierTitles: {
      easy: 'Sonnen-Hafen & Pier (Leicht)',
      medium: 'Leuchtturm-Inseln (Mittel)',
      hard: 'Weltmeer-Zitadelle (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#ffebd6] via-[#ffe0c2] to-[#bce7f5]',
      medium: 'bg-gradient-to-b from-[#4a2618] via-[#3b1e16] to-[#1a3345] text-white',
      hard: 'bg-gradient-to-b from-[#172542] via-[#1c1b3b] to-[#131029] text-white',
    },
    landmarks: {
      easy: ['Kompass-Turm', 'Segel-Boot', 'Ampel-Pier'],
      medium: ['Leuchtturm', 'Schatz-Insel', 'Brücken-Tor'],
      hard: ['Ozean-Monument', 'Karten-Halle', 'Sturm-Fels'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Hafen-Schleim' },
        { mob: 'zombie', name: 'Piraten-Zombie' },
        { mob: 'spider', name: 'Deck-Spinne' },
      ],
      medium: [
        { mob: 'skeleton', name: 'Matrosen-Skelett' },
        { mob: 'guardian', name: 'Riff-Wächter' },
        { mob: 'creeper', name: 'Kompass-Creeper' },
      ],
      hard: [
        { mob: 'guardian', name: 'Ozean-Wächter' },
        { mob: 'enderman', name: 'Kompass-Enderman' },
        { mob: 'blaze', name: 'Leuchtturm-Lohe' },
      ],
    },
    patternKind: 'waves',
  },
  sachunterricht: {
    subjectId: 'sachunterricht',
    worldTitle: 'Wasserfall-Biom & Entdecker-Tal',
    tagline: 'Erforsche wilde Wälder, Flüsse, Vulkane & das Sternen-Observatorium!',
    accentHex: '#2d9a43',
    lightHex: '#63d979',
    darkHex: '#186327',
    backdropTintRgba: 'rgba(45, 154, 67, 0.19)',
    pathOffsets: ['md:-translate-x-8', 'md:translate-x-16', 'md:translate-x-4', 'md:-translate-x-18', 'md:translate-x-0'],
    tierTitles: {
      easy: 'Smaragd-Wald & Fluss (Leicht)',
      medium: 'Vulkan-Schlucht (Mittel)',
      hard: 'Sternen-Observatorium (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#d4f5d8] via-[#bcedc2] to-[#9de0ae]',
      medium: 'bg-gradient-to-b from-[#33271e] via-[#2c1f19] to-[#241614] text-white',
      hard: 'bg-gradient-to-b from-[#142c29] via-[#152436] to-[#111529] text-white',
    },
    landmarks: {
      easy: ['Wasserfall', 'Eichen-Hain', 'Kompass-Stein'],
      medium: ['Basalt-Fels', 'Blitz-Turm', 'Vulkan-Quelle'],
      hard: ['Teleskop-Kuppel', 'Planeten-Ring', 'Kometen-Pfad'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Wald-Schleim' },
        { mob: 'spider', name: 'Blatt-Spinne' },
        { mob: 'zombie', name: 'Moos-Zombie' },
      ],
      medium: [
        { mob: 'creeper', name: 'Felsen-Creeper' },
        { mob: 'blaze', name: 'Vulkan-Funken' },
        { mob: 'skeleton', name: 'Berg-Skelett' },
      ],
      hard: [
        { mob: 'enderman', name: 'Kosmos-Enderman' },
        { mob: 'guardian', name: 'Strom-Wächter' },
        { mob: 'blaze', name: 'Solar-Lohe' },
      ],
    },
    patternKind: 'dots',
  },
  biologie: {
    subjectId: 'biologie',
    worldTitle: 'Dschungel-Labor & Lebens-Baum',
    tagline: 'Entdecke Zellen, Ökosysteme, Genetik und die Geheimnisse des Lebens!',
    accentHex: '#228b44',
    lightHex: '#57cc7c',
    darkHex: '#135729',
    backdropTintRgba: 'rgba(34, 139, 68, 0.20)',
    pathOffsets: ['md:-translate-x-14', 'md:translate-x-14', 'md:-translate-x-10', 'md:translate-x-10'],
    tierTitles: {
      easy: 'Dschungel-Lichtung (Leicht)',
      medium: 'Sporen-Grotte (Mittel)',
      hard: 'DNA-Tempel (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#d6f5e0] via-[#bae8c8] to-[#98dbad]',
      medium: 'bg-gradient-to-b from-[#173624] via-[#122b1d] to-[#0d1f15] text-white',
      hard: 'bg-gradient-to-b from-[#0d2420] via-[#101c2e] to-[#0a1221] text-white',
    },
    landmarks: {
      easy: ['Riesen-Baum', 'Bienen-Wiese', 'Moos-Teich'],
      medium: ['Sporen-Blüte', 'Tropfstein', 'Pilz-Insel'],
      hard: ['Zell-Kammer', 'Helix-Tor', 'Evolution-Turm'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Zell-Schleim' },
        { mob: 'spider', name: 'Dschungel-Spinne' },
        { mob: 'zombie', name: 'Sporen-Zombie' },
      ],
      medium: [
        { mob: 'witch', name: 'Kräuter-Hexe' },
        { mob: 'creeper', name: 'Ranken-Creeper' },
        { mob: 'skeleton', name: 'Fossil-Skelett' },
      ],
      hard: [
        { mob: 'guardian', name: 'Riff-Wächter' },
        { mob: 'enderman', name: 'Gen-Enderman' },
        { mob: 'wither', name: 'Sporen-Wither' },
      ],
    },
    patternKind: 'dots',
  },
  physik: {
    subjectId: 'physik',
    worldTitle: 'Redstone-Labor & Energie-Turm',
    tagline: 'Meistere Licht, Kräfte, Elektrizität & kosmische Wellen!',
    accentHex: '#2563eb',
    lightHex: '#60a5fa',
    darkHex: '#1d4ed8',
    backdropTintRgba: 'rgba(37, 99, 235, 0.20)',
    pathOffsets: ['md:translate-x-14', 'md:-translate-x-14', 'md:translate-x-10', 'md:-translate-x-10'],
    tierTitles: {
      easy: 'Optik-Werkstatt (Leicht)',
      medium: 'Hochspannungs-Schacht (Mittel)',
      hard: 'Quanten-Zitadelle (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#dbeafe] via-[#bfdbfe] to-[#93c5fd]',
      medium: 'bg-gradient-to-b from-[#1e293b] via-[#172554] to-[#0f172a] text-white',
      hard: 'bg-gradient-to-b from-[#0f172a] via-[#1e1b4b] to-[#090d1f] text-white',
    },
    landmarks: {
      easy: ['Prisma-Turm', 'Magnet-Tor', 'Pendel-Uhr'],
      medium: ['Blitz-Spule', 'Redstone-Kern', 'Dynamo-Brücke'],
      hard: ['Teilchen-Ring', 'Sternen-Teleskop', 'Laser-Halle'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Plasma-Schleim' },
        { mob: 'zombie', name: 'Magnet-Zombie' },
        { mob: 'spider', name: 'Volt-Spinne' },
      ],
      medium: [
        { mob: 'skeleton', name: 'Laser-Skelett' },
        { mob: 'blaze', name: 'Energie-Lohe' },
        { mob: 'creeper', name: 'Blitz-Creeper' },
      ],
      hard: [
        { mob: 'guardian', name: 'Wellen-Wächter' },
        { mob: 'enderman', name: 'Quanten-Enderman' },
        { mob: 'wither', name: 'Kern-Wither' },
      ],
    },
    patternKind: 'grid',
  },
  chemie: {
    subjectId: 'chemie',
    worldTitle: 'Braustand-Turm & Element-Kaverne',
    tagline: 'Entschlüssle Atome, Elemente, Säuren & magische Reaktionen!',
    accentHex: '#0d9488',
    lightHex: '#5eead4',
    darkHex: '#115e59',
    backdropTintRgba: 'rgba(13, 148, 136, 0.20)',
    pathOffsets: ['md:-translate-x-12', 'md:translate-x-14', 'md:-translate-x-14'],
    tierTitles: {
      easy: 'Alchemie-Küche (Leicht)',
      medium: 'Perioden-Gewölbe (Mittel)',
      hard: 'Molekül-Zitadelle (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#ccfbf1] via-[#99f6e4] to-[#5eead4]',
      medium: 'bg-gradient-to-b from-[#134e4a] via-[#113d3a] to-[#0a2927] text-white',
      hard: 'bg-gradient-to-b from-[#0b2929] via-[#15213b] to-[#0b1324] text-white',
    },
    landmarks: {
      easy: ['Braustand', 'Destille', 'Salz-Kristall'],
      medium: ['Element-Tafel', 'pH-Kessel', 'Kupfer-Ofen'],
      hard: ['Katalysator-Tor', 'Polymer-Brücke', 'Atom-Kern'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Säure-Schleim' },
        { mob: 'zombie', name: 'Labor-Zombie' },
        { mob: 'spider', name: 'Gas-Spinne' },
      ],
      medium: [
        { mob: 'witch', name: 'Alchemie-Hexe' },
        { mob: 'blaze', name: 'Reaktions-Lohe' },
        { mob: 'creeper', name: 'Knallgas-Creeper' },
      ],
      hard: [
        { mob: 'witch', name: 'Meister-Alchemistin' },
        { mob: 'guardian', name: 'Ionen-Wächter' },
        { mob: 'enderman', name: 'Isotop-Enderman' },
      ],
    },
    patternKind: 'waves',
  },
  geschichte: {
    subjectId: 'geschichte',
    worldTitle: 'Zeit-Pyramide & Ritter-Festung',
    tagline: 'Reise von der Steinzeit über Rom & Mittelalter bis in die Gegenwart!',
    accentHex: '#9a4f23',
    lightHex: '#d98c5f',
    darkHex: '#632e10',
    backdropTintRgba: 'rgba(154, 79, 35, 0.20)',
    pathOffsets: ['md:-translate-x-16', 'md:translate-x-10', 'md:-translate-x-12'],
    tierTitles: {
      easy: 'Antike Sandstein-Ruine (Leicht)',
      medium: 'Mittelalter-Burg (Mittel)',
      hard: 'Halle der Epochen (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#ffedd5] via-[#fed7aa] to-[#fdba74]',
      medium: 'bg-gradient-to-b from-[#432316] via-[#341a10] to-[#26120a] text-white',
      hard: 'bg-gradient-to-b from-[#2b1718] via-[#211226] to-[#140b1a] text-white',
    },
    landmarks: {
      easy: ['Pyramide', 'Säulen-Tempel', 'Steintafel'],
      medium: ['Ritter-Burg', 'Drucker-Presse', 'Zugbrücke'],
      hard: ['Zeit-Portal', 'Mauer-Denkmal', 'Chronik-Saal'],
    },
    stageMobs: {
      easy: [
        { mob: 'zombie', name: 'Mumien-Zombie' },
        { mob: 'slime', name: 'Sand-Schleim' },
        { mob: 'spider', name: 'Gruft-Spinne' },
      ],
      medium: [
        { mob: 'skeleton', name: 'Ritter-Skelett' },
        { mob: 'creeper', name: 'Burg-Creeper' },
        { mob: 'witch', name: 'Orakel-Hexe' },
      ],
      hard: [
        { mob: 'wither', name: 'Epochen-Wither' },
        { mob: 'enderman', name: 'Zeit-Enderman' },
        { mob: 'blaze', name: 'Schmiede-Lohe' },
      ],
    },
    patternKind: 'diagonal',
  },
  geografie: {
    subjectId: 'geografie',
    worldTitle: 'Karten-Gipfel & Welten-Atlas',
    tagline: 'Erkunde Kontinente, Klimazonen, Vulkane und die ganze Erde!',
    accentHex: '#3f7d20',
    lightHex: '#7ac74f',
    darkHex: '#264f12',
    backdropTintRgba: 'rgba(63, 125, 32, 0.20)',
    pathOffsets: ['md:translate-x-12', 'md:-translate-x-16', 'md:translate-x-14'],
    tierTitles: {
      easy: 'Alpen-Pass & Flüsse (Leicht)',
      medium: 'Wüsten- & Vulkan-Gürtel (Mittel)',
      hard: 'Gipfel der Kontinente (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#ecfccb] via-[#d9f99d] to-[#bef264]',
      medium: 'bg-gradient-to-b from-[#362c1c] via-[#2b2216] to-[#1f1810] text-white',
      hard: 'bg-gradient-to-b from-[#172e1c] via-[#132433] to-[#0d1824] text-white',
    },
    landmarks: {
      easy: ['Kompass-Rose', 'Berg-Pass', 'Fluss-Delta'],
      medium: ['Vulkan-Krater', 'Oase', 'Regenwald-Dach'],
      hard: ['Polar-Gipfel', 'Gradnetz-Tor', 'Welt-Globus'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Fluss-Schleim' },
        { mob: 'spider', name: 'Gipfel-Spinne' },
        { mob: 'zombie', name: 'Dünen-Zombie' },
      ],
      medium: [
        { mob: 'blaze', name: 'Magma-Lohe' },
        { mob: 'skeleton', name: 'Canyon-Skelett' },
        { mob: 'creeper', name: 'Tektonik-Creeper' },
      ],
      hard: [
        { mob: 'guardian', name: 'Ozean-Wächter' },
        { mob: 'enderman', name: 'Atlas-Enderman' },
        { mob: 'blaze', name: 'Klima-Lohe' },
      ],
    },
    patternKind: 'waves',
  },
  politik: {
    subjectId: 'politik',
    worldTitle: 'Rats-Festung & Europa-Brücke',
    tagline: 'Verstehe Demokratie, Grundrechte, Wirtschaft & Weltpolitik!',
    accentHex: '#b91c1c',
    lightHex: '#f87171',
    darkHex: '#7f1d1d',
    backdropTintRgba: 'rgba(185, 28, 28, 0.19)',
    pathOffsets: ['md:-translate-x-12', 'md:translate-x-12', 'md:translate-x-0'],
    tierTitles: {
      easy: 'Rathaus-Platz (Leicht)',
      medium: 'Parlaments-Halle (Mittel)',
      hard: 'Gipfel der Nationen (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#fee2e2] via-[#fecaca] to-[#fca5a5]',
      medium: 'bg-gradient-to-b from-[#451a1a] via-[#361414] to-[#260e0e] text-white',
      hard: 'bg-gradient-to-b from-[#291322] via-[#1c132e] to-[#110c1f] text-white',
    },
    landmarks: {
      easy: ['Marktplatz', 'Schul-Rat', 'Bürger-Tor'],
      medium: ['Kuppel-Saal', 'Waage-Statue', 'Grundgesetz-Stein'],
      hard: ['Europa-Brücke', 'Friedens-Turm', 'Welt-Rat'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Gerüchte-Schleim' },
        { mob: 'zombie', name: 'Fake-Zombie' },
        { mob: 'spider', name: 'Netz-Spinne' },
      ],
      medium: [
        { mob: 'skeleton', name: 'Debatten-Skelett' },
        { mob: 'witch', name: 'Rätsel-Hexe' },
        { mob: 'creeper', name: 'Krisen-Creeper' },
      ],
      hard: [
        { mob: 'enderman', name: 'Veto-Enderman' },
        { mob: 'wither', name: 'Chaos-Wither' },
        { mob: 'guardian', name: 'Verfassungs-Wächter' },
      ],
    },
    patternKind: 'grid',
  },
  informatik: {
    subjectId: 'informatik',
    worldTitle: 'Command-Kern & Binär-Matrix',
    tagline: 'Knacke Binärzahlen, Algorithmen, Netzwerke & Programmier-Logik!',
    accentHex: '#4f46e5',
    lightHex: '#818cf8',
    darkHex: '#312e81',
    backdropTintRgba: 'rgba(79, 70, 229, 0.21)',
    pathOffsets: ['md:translate-x-16', 'md:-translate-x-16', 'md:translate-x-0'],
    tierTitles: {
      easy: 'Bit- & Byte-Pfad (Leicht)',
      medium: 'Server-Labyrinth (Mittel)',
      hard: 'Quanten-Mainframe (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#e0e7ff] via-[#c7d2fe] to-[#a5b4fc]',
      medium: 'bg-gradient-to-b from-[#1e1b4b] via-[#17153b] to-[#0f0e29] text-white',
      hard: 'bg-gradient-to-b from-[#0f0c29] via-[#1c103b] to-[#09061a] text-white',
    },
    landmarks: {
      easy: ['Command-Block', 'Binär-Tor', 'Logik-Gatter'],
      medium: ['Router-Turm', 'SQL-Tresor', 'Firewall'],
      hard: ['KI-Kern', 'Algorithmus-Ring', 'Root-Zitadelle'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Bug-Schleim' },
        { mob: 'spider', name: 'Crawler-Spinne' },
        { mob: 'zombie', name: 'Spam-Zombie' },
      ],
      medium: [
        { mob: 'skeleton', name: 'Phishing-Skelett' },
        { mob: 'creeper', name: 'Trojaner-Creeper' },
        { mob: 'witch', name: 'Code-Hexe' },
      ],
      hard: [
        { mob: 'enderman', name: 'Glitch-Enderman' },
        { mob: 'guardian', name: 'Firewall-Wächter' },
        { mob: 'wither', name: 'Virus-Wither' },
      ],
    },
    patternKind: 'grid',
  },
  religion: {
    subjectId: 'religion',
    worldTitle: 'Regenbogen-Garten & Laternen-Himmel',
    tagline: 'Wandere über leuchtende Laternen-Pfade voller Freundschaft, Werte & Ethik!',
    accentHex: '#844ca8',
    lightHex: '#c084fc',
    darkHex: '#4f256b',
    backdropTintRgba: 'rgba(132, 76, 168, 0.21)',
    pathOffsets: ['md:translate-x-0', 'md:-translate-x-16', 'md:translate-x-16', 'md:translate-x-0'],
    tierTitles: {
      easy: 'Friedens-Wiese (Leicht)',
      medium: 'Goldene Laternen-Brücke (Mittel)',
      hard: 'Sternen-Garten (Schwer)',
    },
    tierSurfaces: {
      easy: 'bg-gradient-to-b from-[#f3e6ff] via-[#e8d2fc] to-[#d9bdf7]',
      medium: 'bg-gradient-to-b from-[#3b204d] via-[#2e1840] to-[#221130] text-white',
      hard: 'bg-gradient-to-b from-[#1f1238] via-[#190e2e] to-[#100921] text-white',
    },
    landmarks: {
      easy: ['Regenbogen-Tor', 'Blumen-Quelle', 'Friedens-Baum'],
      medium: ['Gold-Laterne', 'Brücken-Bogen', 'Kerzen-Platz'],
      hard: ['Sternen-Pavillon', 'Licht-Kristall', 'Himmels-Garten'],
    },
    stageMobs: {
      easy: [
        { mob: 'slime', name: 'Nebel-Schleim' },
        { mob: 'zombie', name: 'Schatten-Zombie' },
        { mob: 'spider', name: 'Zweifel-Spinne' },
      ],
      medium: [
        { mob: 'witch', name: 'Rätsel-Hexe' },
        { mob: 'skeleton', name: 'Laternen-Skelett' },
        { mob: 'creeper', name: 'Streit-Creeper' },
      ],
      hard: [
        { mob: 'enderman', name: 'Sternen-Enderman' },
        { mob: 'blaze', name: 'Licht-Lohe' },
        { mob: 'wither', name: 'Schatten-Wither' },
      ],
    },
    patternKind: 'stars',
  },
};

const SUBJECT_BOSS_FLAVOR: Record<SubjectId, { easy: string; medium: string; hard: string }> = {
  mathe: { easy: 'Zahlen-Creeper', medium: 'Rechnen-Lohe', hard: 'Mathe-Enderdrache' },
  deutsch: { easy: 'Wort-Creeper', medium: 'Skelett-Schreiber', hard: 'Bücher-Enderdrache' },
  lernwoerter: { easy: 'Silben-Creeper', medium: 'Diktat-Lohe', hard: 'Wörter-Wächter' },
  englisch: { easy: 'Kompass-Creeper', medium: 'Hafen-Lohe', hard: 'Weltreise-Enderdrache' },
  sachunterricht: { easy: 'Wald-Creeper', medium: 'Vulkan-Lohe', hard: 'Planeten-Enderdrache' },
  biologie: { easy: 'Sporen-Creeper', medium: 'Dschungel-Lohe', hard: 'DNA-Enderdrache' },
  physik: { easy: 'Magnet-Creeper', medium: 'Plasma-Lohe', hard: 'Quanten-Enderdrache' },
  chemie: { easy: 'Alchemie-Creeper', medium: 'Reaktions-Lohe', hard: 'Element-Enderdrache' },
  geschichte: { easy: 'Tempel-Creeper', medium: 'Ritter-Skelett', hard: 'Zeit-Enderdrache' },
  geografie: { easy: 'Canyon-Creeper', medium: 'Vulkan-Lohe', hard: 'Globus-Enderdrache' },
  politik: { easy: 'Debatten-Creeper', medium: 'Rats-Skelett', hard: 'Gipfel-Enderdrache' },
  informatik: { easy: 'Bug-Creeper', medium: 'Firewall-Lohe', hard: 'Matrix-Enderdrache' },
  religion: { easy: 'Garten-Creeper', medium: 'Laternen-Skelett', hard: 'Sternen-Enderdrache' },
};

/**
 * Helper to create a Horde Mob with distinct toughness & immediate XP reward on defeat!
 */
function makeHordeMob(
  mob: BossMobId,
  name: string,
  hp: number,
  toughness: MobToughness,
  isBoss = false
): BattleMobEntry {
  const xpReward =
    toughness === 'boss'
      ? Math.max(25, hp * 8)
      : toughness === 'robust'
        ? Math.max(18, hp * 7)
        : toughness === 'normal'
          ? 14
          : 10; // fragile 1-HP swarm mobs still give crisp +10 XP each!
  return { mob, name, hp, isBoss, toughness, xpReward };
}

export interface AdventureMapNode {
  id: string;
  subjectId: SubjectId;
  tier: DifficultyTier;
  kind: MapNodeKind;
  orderIndex: number;
  topicId?: string;
  title: string;
  shortLabel: string;
  description: string;
  bossMob?: BossMobId;
  bossName?: string;
  mobWave: BattleMobEntry[];
  questionCount: number;
  rewardBonusXp: number;
  rewardBonusEmeralds: number;
  branchSide?: 'left' | 'right';
  parentMainNodeId?: string;
  requiresNodeId?: string;
  /** Optional Lernwörter task metadata for dynamic Lernwörter zones & Special Dungeons */
  lernwortTaskType?: LernwortTaskType;
  lernwortTaskBadge?: string;
  lernwortWords?: string[];
  lernwortGroupTitle?: string;
}

/**
 * Returns whether a subject uses the Puzzle Key + Endboss Gate progression.
 * Lernwörter grows dynamically throughout the school year, so it uses dynamic Zones & Special Dungeons instead of Keys.
 */
export function subjectHasKeySystem(subjectId: SubjectId): boolean {
  return subjectId !== 'lernwoerter';
}

/**
 * Dynamic list of difficulty tiers for a subject.
 * Key piece count is ALWAYS derived from `getSubjectDifficultyTiers(subjectId).length` (never hardcoded to 3!).
 */
export function getSubjectDifficultyTiers(subjectId: SubjectId): DifficultyTier[] {
  if (!subjectHasKeySystem(subjectId)) return [];
  return [...BIOME_ORDER];
}

function getNodePrefix(grade: number, subjectId: SubjectId): string {
  // Keep Grade 4 node IDs 100% backward-compatible with existing saved profiles!
  return grade === 4 ? `${subjectId}` : `g${grade}_${subjectId}`;
}

export function getFinalBossNodeId(subjectId: SubjectId, grade = 4): string {
  return `${getNodePrefix(grade, subjectId)}_hard_finalboss`;
}

function getNeutralStageInfo(
  worldTheme: SubjectWorldTheme,
  tier: DifficultyTier,
  stageIndexInTier: number
): { shortLabel: string; description: string } {
  const landmarks = worldTheme.landmarks[tier] || [];
  const tierSuffixes: Record<DifficultyTier, string[]> = {
    easy: ['Pfad', 'Lichtung', 'Vorposten', 'Lager', 'Brücke', 'Hain'],
    medium: ['Schacht', 'Kammer', 'Gewölbe', 'Brücke', 'Tor', 'Festung'],
    hard: ['Halle', 'Zitadelle', 'Krypta', 'Tresor', 'Turm', 'Kammer'],
  };

  let name: string;
  if (stageIndexInTier < landmarks.length) {
    name = landmarks[stageIndexInTier];
  } else {
    const baseLandmark = landmarks[stageIndexInTier % Math.max(1, landmarks.length)] || 'Abenteuer';
    const baseWord = baseLandmark.split('-')[0] || 'Etappe';
    const suffixes = tierSuffixes[tier];
    const suffix = suffixes[stageIndexInTier % suffixes.length];
    name = `${baseWord}-${suffix}`;
  }

  const tierDesc: Record<DifficultyTier, string> = {
    easy: `Einstiegs-Etappe in ${worldTheme.tierTitles.easy}. Im Start-Screen wählst du Lernziele, ein Thema oder alle Themen!`,
    medium: `Fortgeschrittene Etappe in ${worldTheme.tierTitles.medium}. Wähle im Start-Screen deine Lernziele oder ein Wunschthema!`,
    hard: `Meister-Etappe in ${worldTheme.tierTitles.hard}. Stelle dein starkes Team auf und wähle deinen Lerninhalt im Start-Screen!`,
  };

  return {
    shortLabel: `Etappe ${stageIndexInTier + 1}: ${name}`,
    description: tierDesc[tier],
  };
}

export function buildSubjectAdventureMap(subjectId: SubjectId, grade = 4): AdventureMapNode[] {
  const g = Math.min(10, Math.max(1, Math.round(grade || 4)));
  const subjectTopics = getTopicsForGradeAndSubject(g, subjectId);
  const flavor = SUBJECT_BOSS_FLAVOR[subjectId] || SUBJECT_BOSS_FLAVOR.mathe;
  const worldTheme = SUBJECT_WORLD_THEMES[subjectId] || SUBJECT_WORLD_THEMES.mathe;
  const prefix = getNodePrefix(g, subjectId);

  const nodes: AdventureMapNode[] = [];
  let previousMainId: string | undefined = undefined;
  let mainCounter = 0;

  for (const tier of BIOME_ORDER) {
    const biome = BIOME_TIERS[tier];
    const stageMobPool = worldTheme.stageMobs[tier];

    subjectTopics.forEach((topic, idx) => {
      mainCounter += 1;
      // Preserve exact legacy stageId so existing saved profiles keep all stars & completed nodes!
      const stageId = `${prefix}_${tier}_${topic.id}`;
      const m0 = stageMobPool[idx % stageMobPool.length];
      const m1 = stageMobPool[(idx + 1) % stageMobPool.length];
      const m2 = stageMobPool[(idx + 2) % stageMobPool.length];
      const neutralStage = getNeutralStageInfo(worldTheme, tier, idx);

      // HORDE-STYLE BALANCING:
      // - Leicht (4 Fragen): 3 lively mobs -> 1 HP (fragile) + 1 HP (fragile) + 2 HP (normal) = 4 hits!
      // - Mittel (7 Fragen): 5 mobs -> 1 + 1 + 2 + 1 + 2 = 7 hits!
      // - Schwer (10 Fragen): 6 mobs -> 1 + 2 + 1 + 2 + 1 + 3 (robust elite) = 10 hits!
      const stageWave: BattleMobEntry[] =
        tier === 'easy'
          ? [
              makeHordeMob(m0.mob, `${m0.name}`, 1, 'fragile'),
              makeHordeMob(m1.mob, `${m1.name}`, 1, 'fragile'),
              makeHordeMob(m2.mob, `Starker ${m2.name}`, 2, 'normal'),
            ]
          : tier === 'medium'
            ? [
                makeHordeMob(m0.mob, m0.name, 1, 'fragile'),
                makeHordeMob(m1.mob, m1.name, 1, 'fragile'),
                makeHordeMob(m2.mob, `Robuster ${m2.name}`, 2, 'robust'),
                makeHordeMob(m0.mob, `Flinker ${m0.name}`, 1, 'fragile'),
                makeHordeMob(m1.mob, `Anführer-${m1.name}`, 2, 'robust'),
              ]
            : [
                makeHordeMob(m0.mob, m0.name, 1, 'fragile'),
                makeHordeMob(m1.mob, m1.name, 2, 'normal'),
                makeHordeMob(m2.mob, `Späher-${m2.name}`, 1, 'fragile'),
                makeHordeMob(m0.mob, `Elite-${m0.name}`, 2, 'robust'),
                makeHordeMob(m1.mob, m1.name, 1, 'fragile'),
                makeHordeMob(biome.dungeonMob, `Zitadellen-${m2.name}`, 3, 'robust', true),
              ];

      const stageQuestionCount = stageWave.reduce((acc, m) => acc + m.hp, 0);

      nodes.push({
        id: stageId,
        subjectId,
        tier,
        kind: 'stage',
        orderIndex: mainCounter,
        // Neutral Variante A: no forced curriculum topic per stone — student picks Lernziele, 1 Thema, or Alle in Start Screen!
        topicId: undefined,
        title: `${neutralStage.shortLabel} (${biome.label})`,
        shortLabel: neutralStage.shortLabel,
        description: neutralStage.description,
        bossMob: stageWave[stageWave.length - 1].mob,
        bossName: stageWave[stageWave.length - 1].name,
        mobWave: stageWave,
        questionCount: stageQuestionCount,
        rewardBonusXp: tier === 'easy' ? 20 : tier === 'medium' ? 60 : 120,
        rewardBonusEmeralds: tier === 'easy' ? 20 : tier === 'medium' ? 55 : 110,
        requiresNodeId: previousMainId,
      });

      // Optional Bonus Dungeon branching left/right after the 2nd stone
      if (idx === 1) {
        const dungeonId = `${prefix}_${tier}_dungeon`;
        const branchSide: 'left' | 'right' = tier === 'medium' ? 'left' : 'right';
        const dungeonWave: BattleMobEntry[] =
          tier === 'easy'
            ? [
                makeHordeMob(m0.mob, `Höhlen-${m0.name}`, 1, 'fragile'),
                makeHordeMob(m1.mob, `Schatz-${m1.name}`, 1, 'fragile'),
                makeHordeMob(biome.dungeonMob, `${biome.dungeonName}-Wächter`, 3, 'robust', true),
              ]
            : tier === 'medium'
              ? [
                  makeHordeMob(m0.mob, m0.name, 1, 'fragile'),
                  makeHordeMob(m1.mob, m1.name, 2, 'normal'),
                  makeHordeMob(m2.mob, m2.name, 1, 'fragile'),
                  makeHordeMob(biome.dungeonMob, `${biome.dungeonName}-Wächter`, 3, 'robust', true),
                ]
              : [
                  makeHordeMob(m0.mob, m0.name, 1, 'fragile'),
                  makeHordeMob(m1.mob, m1.name, 2, 'normal'),
                  makeHordeMob(m2.mob, m2.name, 2, 'robust'),
                  makeHordeMob(m0.mob, m0.name, 1, 'fragile'),
                  makeHordeMob(biome.dungeonMob, `${biome.dungeonName}-Wächter`, 4, 'boss', true),
                ];

        const dungeonQuestionCount = dungeonWave.reduce((acc, m) => acc + m.hp, 0);

        nodes.push({
          id: dungeonId,
          subjectId,
          tier,
          kind: 'dungeon',
          orderIndex: mainCounter,
          topicId: undefined,
          title: `Bonus-Dungeon: ${biome.dungeonName}`,
          shortLabel: biome.dungeonName,
          description: `Optionales Schatz-Verlies im ${worldTheme.tierTitles[tier]}! Extra viele Smaragde & Schatztruhe.`,
          bossMob: biome.dungeonMob,
          bossName: biome.dungeonName,
          mobWave: dungeonWave,
          questionCount: dungeonQuestionCount,
          rewardBonusXp: tier === 'easy' ? 45 : tier === 'medium' ? 105 : 185,
          rewardBonusEmeralds: tier === 'easy' ? 50 : tier === 'medium' ? 105 : 185,
          branchSide,
          parentMainNodeId: stageId,
          requiresNodeId: previousMainId,
        });
      }

      previousMainId = stageId;
    });

    // Tier Boss (Zwischen- / Stufen-Boss) at the end of EVERY difficulty tier -> unlocks 1 Key Shard!
    mainCounter += 1;
    const tierIndex = BIOME_ORDER.indexOf(tier);
    const tierBossId = `${prefix}_${tier}_miniboss`;
    const tierBossName =
      tier === 'hard' ? `Zitadellen-Wächter (${flavor.medium})` : flavor[tier];
    const tierBossMob: BossMobId =
      tier === 'hard'
        ? 'wither'
        : tier === 'medium' &&
            (subjectId === 'deutsch' ||
              subjectId === 'religion' ||
              subjectId === 'geschichte' ||
              subjectId === 'politik')
          ? 'skeleton'
          : biome.bossMob;

    const tierBossWave: BattleMobEntry[] =
      tier === 'hard'
        ? [
            makeHordeMob(stageMobPool[0].mob, `Vorhut-${stageMobPool[0].name}`, 1, 'fragile'),
            makeHordeMob(stageMobPool[1].mob, stageMobPool[1].name, 2, 'normal'),
            makeHordeMob(stageMobPool[2].mob, `Elite-${stageMobPool[2].name}`, 2, 'robust'),
            makeHordeMob(tierBossMob, tierBossName, 4, 'boss', true),
          ]
        : tier === 'medium'
          ? [
              makeHordeMob(stageMobPool[0].mob, `Vorhut-${stageMobPool[0].name}`, 1, 'fragile'),
              makeHordeMob(stageMobPool[1].mob, stageMobPool[1].name, 2, 'normal'),
              makeHordeMob(stageMobPool[2].mob, stageMobPool[2].name, 1, 'fragile'),
              makeHordeMob(tierBossMob, tierBossName, 4, 'boss', true),
            ]
          : [
              makeHordeMob(stageMobPool[0].mob, stageMobPool[0].name, 1, 'fragile'),
              makeHordeMob(stageMobPool[1].mob, stageMobPool[1].name, 1, 'fragile'),
              makeHordeMob(tierBossMob, tierBossName, 3, 'boss', true),
            ];

    const tierBossQuestionCount = tierBossWave.reduce((acc, m) => acc + m.hp, 0);

    nodes.push({
      id: tierBossId,
      subjectId,
      tier,
      kind: 'miniboss',
      orderIndex: mainCounter,
      topicId: undefined,
      title: `Stufen-Boss (${biome.label}): ${tierBossName}`,
      shortLabel: `BOSS: ${tierBossName}`,
      description: `Meistere alle Steine in ${biome.label} (Ø 2,0 ★) und erhalte Schlüsselteil ${tierIndex + 1}/${BIOME_ORDER.length}!`,
      bossMob: tierBossMob,
      bossName: tierBossName,
      mobWave: tierBossWave,
      questionCount: tierBossQuestionCount,
      rewardBonusXp: tier === 'hard' ? 175 : tier === 'medium' ? 125 : 60,
      rewardBonusEmeralds: tier === 'hard' ? 165 : tier === 'medium' ? 120 : 55,
      requiresNodeId: previousMainId,
    });

    previousMainId = tierBossId;
  }

  // Dedicated Final Boss Sanctum Node (unlocked ONLY once all N Key Shards are collected & assembled!)
  if (subjectHasKeySystem(subjectId)) {
    mainCounter += 1;
    const finalBossId = getFinalBossNodeId(subjectId, g);
    const finalBossName = flavor.hard;
    const hardStagePool = worldTheme.stageMobs.hard;
    const finalBossWave: BattleMobEntry[] = [
      makeHordeMob(hardStagePool[0].mob, `Vorhut-${hardStagePool[0].name}`, 1, 'fragile'),
      makeHordeMob(hardStagePool[1].mob, `Wache-${hardStagePool[1].name}`, 2, 'normal'),
      makeHordeMob(hardStagePool[2].mob, `Elite-${hardStagePool[2].name}`, 2, 'robust'),
      makeHordeMob(hardStagePool[0].mob, hardStagePool[0].name, 1, 'fragile'),
      makeHordeMob('enderdragon', finalBossName, 5, 'boss', true),
    ];

    nodes.push({
      id: finalBossId,
      subjectId,
      tier: 'hard',
      kind: 'finalboss',
      orderIndex: mainCounter,
      topicId: undefined,
      title: `Endboss-Kammer: ${finalBossName}`,
      shortLabel: `ENDBOSS: ${finalBossName}`,
      description: `Setze alle Schlüsselteile zusammen, öffne das Endboss-Tor und bezwinge den ${finalBossName} mit bis zu 3 Monstern!`,
      bossMob: 'enderdragon',
      bossName: finalBossName,
      mobWave: finalBossWave,
      questionCount: finalBossWave.reduce((acc, m) => acc + m.hp, 0),
      rewardBonusXp: 280,
      rewardBonusEmeralds: 260,
      requiresNodeId: previousMainId,
    });
  }

  return nodes;
}

/**
 * Computes stars for a completed node (backward compatible: legacy completed nodes without nodeStars default to 2★ so old progress isn't locked!).
 */
export function getNodeEarnedStars(
  nodeId: string,
  completedNodeIds: string[],
  nodeStars?: Record<string, number>
): number {
  const recorded = nodeStars?.[nodeId];
  if (typeof recorded === 'number' && recorded >= 0) {
    return Math.min(3, Math.max(0, Math.round(recorded)));
  }
  return completedNodeIds.includes(nodeId) ? 2 : 0;
}

export interface TierStarSummary {
  tier: DifficultyTier;
  earnedStars: number;
  maxStars: number;
  avgStars: number;
  completedCount: number;
  totalCount: number;
  allMainCompleted: boolean;
  meetsUnlockRequirement: boolean;
}

export function getTierStarSummary(
  nodes: AdventureMapNode[],
  tier: DifficultyTier,
  completedNodeIds: string[],
  nodeStars?: Record<string, number>
): TierStarSummary {
  // Exclude optional dungeons AND the separate finalboss sanctum from tier shard completion!
  const mainTierNodes = nodes.filter(
    (n) => n.tier === tier && n.kind !== 'dungeon' && n.kind !== 'finalboss'
  );
  const completedSet = new Set(completedNodeIds);
  let earnedStars = 0;
  let completedCount = 0;

  for (const n of mainTierNodes) {
    if (completedSet.has(n.id)) {
      completedCount += 1;
      earnedStars += getNodeEarnedStars(n.id, completedNodeIds, nodeStars);
    }
  }

  const totalCount = mainTierNodes.length;
  const maxStars = totalCount * 3;
  const avgStars = totalCount > 0 ? earnedStars / totalCount : 0;
  const allMainCompleted = totalCount > 0 && completedCount >= totalCount;
  const meetsUnlockRequirement = allMainCompleted && avgStars >= MIN_AVG_STARS_TO_UNLOCK_NEXT_TIER;

  return {
    tier,
    earnedStars,
    maxStars,
    avgStars,
    completedCount,
    totalCount,
    allMainCompleted,
    meetsUnlockRequirement,
  };
}

export interface SubjectKeyPieceInfo {
  id: string;
  tier: DifficultyTier;
  label: string;
  unlocked: boolean;
}

export interface SubjectKeyProgress {
  hasKeySystem: boolean;
  subjectId: SubjectId;
  totalPieces: number;
  unlockedCount: number;
  allPiecesCollected: boolean;
  isAssembled: boolean;
  readyToAssemble: boolean;
  pieces: SubjectKeyPieceInfo[];
}

/**
 * Dynamically computes a subject's Puzzle Key progress matching the exact number of difficulty tiers
 * (never hardcoded to 3!). Legacy profiles that already beat the final boss automatically count as assembled.
 */
export function getSubjectKeyProgress(
  subjectId: SubjectId,
  completedNodeIds: string[],
  nodeStars?: Record<string, number>,
  assembledKeySubjects?: SubjectId[],
  grade = 4,
  precomputedNodes?: AdventureMapNode[]
): SubjectKeyProgress {
  const hasKeySystem = subjectHasKeySystem(subjectId);
  if (!hasKeySystem) {
    return {
      hasKeySystem: false,
      subjectId,
      totalPieces: 0,
      unlockedCount: 0,
      allPiecesCollected: false,
      isAssembled: false,
      readyToAssemble: false,
      pieces: [],
    };
  }

  const tiers = getSubjectDifficultyTiers(subjectId);
  const nodes = precomputedNodes || buildSubjectAdventureMap(subjectId, grade);
  const alreadyBeatFinalBoss = completedNodeIds.includes(getFinalBossNodeId(subjectId, grade));

  const pieces: SubjectKeyPieceInfo[] = tiers.map((tier) => {
    const tierStats = getTierStarSummary(nodes, tier, completedNodeIds, nodeStars);
    return {
      id: `${subjectId}_key_${tier}`,
      tier,
      label: BIOME_TIERS[tier].label,
      unlocked: alreadyBeatFinalBoss || tierStats.meetsUnlockRequirement,
    };
  });

  const totalPieces = pieces.length;
  const unlockedCount = pieces.filter((p) => p.unlocked).length;
  const allPiecesCollected = totalPieces > 0 && unlockedCount >= totalPieces;
  const isAssembled =
    allPiecesCollected &&
    (alreadyBeatFinalBoss || (assembledKeySubjects || []).includes(subjectId));

  return {
    hasKeySystem: true,
    subjectId,
    totalPieces,
    unlockedCount,
    allPiecesCollected,
    isAssembled,
    readyToAssemble: allPiecesCollected && !isAssembled,
    pieces,
  };
}

/**
 * Checks if a node is unlocked:
 * - For Final Boss: requires ALL difficulty-tier key shards to be collected AND assembled!
 * - For Tier i (i > 0): requires Tier i-1 to be completed with avg >= 2.0 ★ (dynamic for any tier count!).
 * - Sequential within its tier via `requiresNodeId`.
 */
export function isNodeUnlocked(
  node: AdventureMapNode,
  completedNodeIds: string[],
  nodeStars?: Record<string, number>,
  allMapNodes?: AdventureMapNode[],
  assembledKeySubjects?: SubjectId[],
  grade = 4
): boolean {
  if (node.kind === 'finalboss') {
    const keyProgress = getSubjectKeyProgress(
      node.subjectId,
      completedNodeIds,
      nodeStars,
      assembledKeySubjects,
      grade,
      allMapNodes
    );
    return keyProgress.isAssembled;
  }

  if (allMapNodes && subjectHasKeySystem(node.subjectId)) {
    const tiers = getSubjectDifficultyTiers(node.subjectId);
    const tierIdx = tiers.indexOf(node.tier);
    if (tierIdx > 0) {
      const prevTier = tiers[tierIdx - 1];
      const prevSummary = getTierStarSummary(allMapNodes, prevTier, completedNodeIds, nodeStars);
      if (!prevSummary.meetsUnlockRequirement) return false;
    }
  }
  if (!node.requiresNodeId) return true;
  return completedNodeIds.includes(node.requiresNodeId);
}

// =========================================================================
// DYNAMIC LERNWÖRTER SUBJECT MAP (GRADES 1–4):
// - Every enabled LernwortGroup automatically creates its own Map Zone!
// - Each Zone has 3 to 5 typed stepping stones (Detektiv, Silben, Groß/Klein, Schreiben, Varianten)
// - No key system; instead dynamic mixed Special Dungeons appear every 2–3 groups!
// =========================================================================

export interface LernwoerterMapZone {
  zoneIndex: number;
  group: LernwortGroup;
  nodes: AdventureMapNode[];
  completedCount: number;
  totalCount: number;
  earnedStars: number;
  maxStars: number;
}

export interface LernwoerterSpecialDungeon {
  id: string;
  afterZoneIndex: number;
  title: string;
  coveredGroupTitles: string[];
  coveredZoneIndices: number[];
  node: AdventureMapNode;
  requiredStonesInCoveredZones: number;
  completedStonesInCoveredZones: number;
  unlocked: boolean;
}

export interface LernwoerterMapStructure {
  zones: LernwoerterMapZone[];
  specialDungeons: LernwoerterSpecialDungeon[];
  allNodes: AdventureMapNode[];
  totalWords: number;
}

export function getEffectiveLernwoerterGroups(
  profileGroups: LernwortGroup[] | undefined,
  grade: number
): LernwortGroup[] {
  if (Array.isArray(profileGroups) && profileGroups.length > 0) {
    return profileGroups;
  }
  return getDefaultLernwoerterForGrade(Math.min(4, Math.max(1, grade)));
}

export function buildLernwoerterAdventureMap(
  groups: LernwortGroup[] | undefined,
  grade: number,
  completedNodeIds: string[] = [],
  nodeStars?: Record<string, number>
): LernwoerterMapStructure {
  const g = Math.min(4, Math.max(1, Math.round(grade || 1)));
  const allGroups = getEffectiveLernwoerterGroups(groups, g);
  const enabledGroups = allGroups.filter(
    (grp) => grp.enabled !== false && Array.isArray(grp.words) && grp.words.length >= 2
  );
  const completedSet = new Set(completedNodeIds);
  const theme = SUBJECT_WORLD_THEMES.lernwoerter;

  const zones: LernwoerterMapZone[] = [];
  const allNodes: AdventureMapNode[] = [];
  const uniqueWordSet = new Set<string>();
  let orderCounter = 0;

  enabledGroups.forEach((group, zoneIdx) => {
    const cleanWords = Array.from(new Set(group.words.map((w) => w.trim()).filter(Boolean)));
    cleanWords.forEach((w) => uniqueWordSet.add(w));

    const taskTypes = getTaskTypesForLernwortGroup(cleanWords);
    const zoneNodes: AdventureMapNode[] = [];
    let prevNodeId: string | undefined = undefined;
    let zoneCompleted = 0;
    let zoneStars = 0;

    taskTypes.forEach((taskType, tIdx) => {
      orderCounter += 1;
      const meta = LERNWORT_TASK_METAS[taskType];
      const tierKey: DifficultyTier = meta.difficulty;
      const mobPool = theme.stageMobs[tierKey];
      const m0 = mobPool[(zoneIdx + tIdx) % mobPool.length];
      const m1 = mobPool[(zoneIdx + tIdx + 1) % mobPool.length];
      const m2 = mobPool[(zoneIdx + tIdx + 2) % mobPool.length];

      const wave: BattleMobEntry[] =
        taskType === 'spelling' || taskType === 'syllables'
          ? [
              makeHordeMob(m0.mob, m0.name, 1, 'fragile'),
              makeHordeMob(m1.mob, m1.name, 1, 'fragile'),
              makeHordeMob(m2.mob, `Starker ${m2.name}`, 2, 'normal'),
            ]
          : taskType === 'casing' || taskType === 'typing'
            ? [
                makeHordeMob(m0.mob, m0.name, 1, 'fragile'),
                makeHordeMob(m1.mob, m1.name, 2, 'normal'),
                makeHordeMob(m2.mob, `Wort-${m2.name}`, 2, 'robust'),
              ]
            : [
                makeHordeMob(m0.mob, m0.name, 1, 'fragile'),
                makeHordeMob(m1.mob, m1.name, 2, 'normal'),
                makeHordeMob(m2.mob, `Meister-${m2.name}`, 3, 'robust', true),
              ];

      const nodeId = `lw_g${g}_${group.id}_${taskType}`;
      const questionCount = wave.reduce((acc, m) => acc + m.hp, 0);

      const node: AdventureMapNode = {
        id: nodeId,
        subjectId: 'lernwoerter',
        tier: tierKey,
        kind: 'stage',
        orderIndex: orderCounter,
        topicId: group.id,
        title: `${group.title} · ${meta.titlePrefix}`,
        shortLabel: `${meta.shortLabel}`,
        description: meta.description,
        bossMob: wave[wave.length - 1].mob,
        bossName: wave[wave.length - 1].name,
        mobWave: wave,
        questionCount,
        rewardBonusXp:
          taskType === 'variants' ? 75 : taskType === 'typing' ? 55 : taskType === 'casing' ? 40 : 28,
        rewardBonusEmeralds:
          taskType === 'variants' ? 70 : taskType === 'typing' ? 50 : taskType === 'casing' ? 38 : 26,
        requiresNodeId: prevNodeId,
        lernwortTaskType: taskType,
        lernwortTaskBadge: meta.badgeLabel,
        lernwortWords: cleanWords,
        lernwortGroupTitle: group.title,
      };

      if (completedSet.has(nodeId)) {
        zoneCompleted += 1;
        zoneStars += getNodeEarnedStars(nodeId, completedNodeIds, nodeStars);
      }

      zoneNodes.push(node);
      allNodes.push(node);
      prevNodeId = nodeId;
    });

    zones.push({
      zoneIndex: zoneIdx,
      group,
      nodes: zoneNodes,
      completedCount: zoneCompleted,
      totalCount: zoneNodes.length,
      earnedStars: zoneStars,
      maxStars: zoneNodes.length * 3,
    });
  });

  // Dynamic Mixed Special Dungeons every 2–3 enabled Lernwörter groups!
  const specialDungeons: LernwoerterSpecialDungeon[] = [];
  let dungeonNum = 0;

  for (let i = 0; i < zones.length; i++) {
    const isPairEnd = (i + 1) % 2 === 0; // After Zone 2, 4, 6, ...
    const isTrailingThird = i === zones.length - 1 && zones.length >= 3 && zones.length % 2 === 1;
    if (!isPairEnd && !isTrailingThird) continue;

    dungeonNum += 1;
    const startIdx = isPairEnd ? i - 1 : Math.max(0, i - 2);
    const coveredZones = zones.slice(startIdx, i + 1);
    const combinedWords = Array.from(
      new Set(coveredZones.flatMap((z) => z.group.words.map((w) => w.trim()).filter(Boolean)))
    );
    const coveredGroupIds = coveredZones.map((z) => z.group.id).join('_');
    const dungeonId = `lw_g${g}_special_${dungeonNum}_${coveredGroupIds.slice(0, 24)}_dungeon`;

    const completedStonesInCoveredZones = coveredZones.reduce((acc, z) => acc + z.completedCount, 0);
    const requiredStones = Math.min(2, coveredZones.reduce((acc, z) => acc + z.totalCount, 0));
    const unlocked = completedStonesInCoveredZones >= requiredStones;

    const dungeonWave: BattleMobEntry[] = [
      makeHordeMob('slime', 'Wort-Mix-Schleim', 1, 'fragile'),
      makeHordeMob('skeleton', 'Silben-Skelett', 2, 'normal'),
      makeHordeMob('witch', 'Rechtschreib-Hexe', 2, 'robust'),
      makeHordeMob('guardian', `Wörter-Wächter #${dungeonNum}`, 3, 'boss', true),
    ];

    const rangeLabel = `Zonen ${startIdx + 1}–${i + 1}`;
    const dungeonNode: AdventureMapNode = {
      id: dungeonId,
      subjectId: 'lernwoerter',
      tier: 'medium',
      kind: 'dungeon',
      orderIndex: 100 + dungeonNum,
      title: `Spezial-Dungeon ${dungeonNum}: Gemischte Lernwörter (${rangeLabel})`,
      shortLabel: `Spezial-Dungeon: ${rangeLabel}`,
      description: `Gemischte Abfrage aus ${coveredZones.length} Lernwort-Gruppen (${combinedWords.length} Wörter) über alle Aufgabentypen!`,
      bossMob: 'guardian',
      bossName: `Wörter-Wächter #${dungeonNum}`,
      mobWave: dungeonWave,
      questionCount: dungeonWave.reduce((acc, m) => acc + m.hp, 0),
      rewardBonusXp: 95 + dungeonNum * 15,
      rewardBonusEmeralds: 95 + dungeonNum * 15,
      lernwortTaskType: 'mixed',
      lernwortTaskBadge: 'Mix-Dungeon',
      lernwortWords: combinedWords,
      lernwortGroupTitle: `Spezial-Dungeon (${rangeLabel})`,
    };

    allNodes.push(dungeonNode);
    specialDungeons.push({
      id: dungeonId,
      afterZoneIndex: i,
      title: `Spezial-Dungeon ${dungeonNum}: Gemischte Wort-Prüfung (${rangeLabel})`,
      coveredGroupTitles: coveredZones.map((z) => z.group.title),
      coveredZoneIndices: coveredZones.map((z) => z.zoneIndex),
      node: dungeonNode,
      requiredStonesInCoveredZones: requiredStones,
      completedStonesInCoveredZones,
      unlocked,
    });
  }

  return {
    zones,
    specialDungeons,
    allNodes,
    totalWords: uniqueWordSet.size,
  };
}

export function getSubjectCampaignSummary(
  subjectId: SubjectId,
  completedNodeIds: string[],
  nodeStars?: Record<string, number>,
  grade = 4,
  lernwoerterGroups?: LernwortGroup[],
  assembledKeySubjects?: SubjectId[]
): {
  mainCompleted: number;
  mainTotal: number;
  dungeonsCompleted: number;
  dungeonsTotal: number;
  bossesDefeated: number;
  bossesTotal: number;
  earnedStars: number;
  maxStars: number;
  avgStars: number;
  isSubjectDefeated: boolean;
  percent: number;
  currentBiome: BiomeTierConfig;
  keyProgress: SubjectKeyProgress;
  lernwoerterZoneCount?: number;
} {
  const completedSet = new Set(completedNodeIds);

  // Dedicated dynamic summary for Lernwörter (no keys, zone-driven!)
  if (subjectId === 'lernwoerter') {
    const lwMap = buildLernwoerterAdventureMap(lernwoerterGroups, grade, completedNodeIds, nodeStars);
    const mainNodes = lwMap.allNodes.filter((n) => n.kind !== 'dungeon');
    const dungeonNodes = lwMap.allNodes.filter((n) => n.kind === 'dungeon');
    const mainCompleted = mainNodes.filter((n) => completedSet.has(n.id)).length;
    const dungeonsCompleted = dungeonNodes.filter((n) => completedSet.has(n.id)).length;
    let earnedStars = 0;
    for (const n of mainNodes) {
      if (completedSet.has(n.id)) {
        earnedStars += getNodeEarnedStars(n.id, completedNodeIds, nodeStars);
      }
    }
    const maxStars = mainNodes.length * 3;
    const avgStars = mainCompleted > 0 ? earnedStars / mainCompleted : 0;
    const percent = Math.round((mainCompleted / Math.max(1, mainNodes.length)) * 100);
    return {
      mainCompleted,
      mainTotal: mainNodes.length,
      dungeonsCompleted,
      dungeonsTotal: dungeonNodes.length,
      bossesDefeated: dungeonsCompleted,
      bossesTotal: dungeonNodes.length,
      earnedStars,
      maxStars,
      avgStars,
      isSubjectDefeated: mainNodes.length > 0 && mainCompleted >= mainNodes.length,
      percent,
      currentBiome: BIOME_TIERS.easy,
      keyProgress: getSubjectKeyProgress('lernwoerter', completedNodeIds, nodeStars, assembledKeySubjects, grade),
      lernwoerterZoneCount: lwMap.zones.length,
    };
  }

  const nodes = buildSubjectAdventureMap(subjectId, grade);
  const mainNodes = nodes.filter((n) => n.kind !== 'dungeon');
  const dungeonNodes = nodes.filter((n) => n.kind === 'dungeon');
  const bossNodes = nodes.filter((n) => n.kind === 'miniboss' || n.kind === 'finalboss');

  const mainCompleted = mainNodes.filter((n) => completedSet.has(n.id)).length;
  const dungeonsCompleted = dungeonNodes.filter((n) => completedSet.has(n.id)).length;
  const bossesDefeated = bossNodes.filter((n) => completedSet.has(n.id)).length;
  const isSubjectDefeated = completedSet.has(getFinalBossNodeId(subjectId, grade));
  const percent = Math.round((mainCompleted / Math.max(1, mainNodes.length)) * 100);

  let earnedStars = 0;
  for (const n of mainNodes) {
    if (completedSet.has(n.id)) {
      earnedStars += getNodeEarnedStars(n.id, completedNodeIds, nodeStars);
    }
  }
  const maxStars = mainNodes.length * 3;
  const avgStars = mainCompleted > 0 ? earnedStars / mainCompleted : 0;

  const easyTier = getTierStarSummary(nodes, 'easy', completedNodeIds, nodeStars);
  const medTier = getTierStarSummary(nodes, 'medium', completedNodeIds, nodeStars);

  let currentBiome = BIOME_TIERS.easy;
  if (medTier.meetsUnlockRequirement) {
    currentBiome = BIOME_TIERS.hard;
  } else if (easyTier.meetsUnlockRequirement) {
    currentBiome = BIOME_TIERS.medium;
  }

  const keyProgress = getSubjectKeyProgress(
    subjectId,
    completedNodeIds,
    nodeStars,
    assembledKeySubjects,
    grade,
    nodes
  );

  return {
    mainCompleted,
    mainTotal: mainNodes.length,
    dungeonsCompleted,
    dungeonsTotal: dungeonNodes.length,
    bossesDefeated,
    bossesTotal: bossNodes.length,
    earnedStars,
    maxStars,
    avgStars,
    isSubjectDefeated,
    percent,
    currentBiome,
    keyProgress,
  };
}

export function createLaunchConfigFromNode(
  node: AdventureMapNode,
  timeLimitEnabled: boolean,
  grade = 4
): QuizLaunchConfig {
  const biome = BIOME_TIERS[node.tier];
  const worldTheme = SUBJECT_WORLD_THEMES[node.subjectId] || SUBJECT_WORLD_THEMES.mathe;
  const subj = getSubjectById(node.subjectId);
  const maxSquadSize =
    node.tier === 'hard' || node.kind === 'finalboss'
      ? 3
      : node.tier === 'medium' || node.kind === 'dungeon'
        ? 2
        : 1;
  const enableMonsterKo = node.tier === 'hard' || node.kind === 'finalboss';

  const subtitle =
    node.subjectId === 'lernwoerter'
      ? `${subj.name} · ${node.lernwortGroupTitle || 'Wörter-Dorf'}`
      : node.kind === 'finalboss'
        ? `${subj.name} · Endboss-Kammer`
        : `${subj.name} · ${worldTheme.tierTitles[node.tier]}`;

  return {
    mode: node.kind,
    grade,
    subjectId: node.subjectId,
    topicId: node.topicId,
    difficulty: node.tier,
    nodeId: node.id,
    title: node.title,
    subtitle,
    description: node.description,
    bossMob: node.bossMob,
    bossName: node.bossName,
    mobWave: node.mobWave,
    questionCount: node.questionCount,
    maxSquadSize,
    enableMonsterKo,
    timeLimitEnabled,
    secondsPerQuestion:
      node.subjectId === 'lernwoerter' && node.lernwortTaskType === 'typing'
        ? 30
        : node.kind === 'dungeon'
          ? Math.max(14, biome.secondsPerQuestion - 4)
          : biome.secondsPerQuestion,
    rewardBonusXp: node.rewardBonusXp,
    rewardBonusEmeralds: node.rewardBonusEmeralds,
    lernwortWords: node.lernwortWords,
    lernwortTaskType: node.lernwortTaskType,
    lernwortGroupTitle: node.lernwortGroupTitle,
  };
}

export function createDailyMixLaunchConfig(
  timeLimitEnabled: boolean,
  subjectId?: SubjectId,
  grade = 4,
  lernwoerterGroups?: LernwortGroup[]
): QuizLaunchConfig {
  const subj = subjectId ? getSubjectById(subjectId) : null;
  const theme = subjectId ? SUBJECT_WORLD_THEMES[subjectId] : null;
  const wave: BattleMobEntry[] = theme
    ? [
        makeHordeMob(theme.stageMobs.easy[0].mob, theme.stageMobs.easy[0].name, 1, 'fragile'),
        makeHordeMob(theme.stageMobs.easy[1].mob, theme.stageMobs.easy[1].name, 1, 'fragile'),
        makeHordeMob(theme.stageMobs.medium[0].mob, theme.stageMobs.medium[0].name, 2, 'normal'),
        makeHordeMob('creeper', `${subj!.shortName}-Creeper`, 2, 'boss', true),
      ]
    : [
        makeHordeMob('slime', 'Wiesen-Schleim', 1, 'fragile'),
        makeHordeMob('zombie', 'Wiesen-Zombie', 1, 'fragile'),
        makeHordeMob('skeleton', 'Bogen-Skelett', 2, 'normal'),
        makeHordeMob('creeper', 'Abenteuer-Creeper', 2, 'boss', true),
      ];

  const lernwortWords =
    subjectId === 'lernwoerter'
      ? Array.from(
          new Set(
            getEffectiveLernwoerterGroups(lernwoerterGroups, grade)
              .filter((g) => g.enabled !== false)
              .flatMap((g) => g.words)
          )
        )
      : undefined;

  return {
    mode: 'daily',
    grade,
    subjectId,
    difficulty: 'easy',
    title: subj ? `${subj.name} · Tages-Mix` : 'Tages-Mix Abenteuer',
    subtitle: subj
      ? `${theme!.worldTitle} · 4-Mob-Horde`
      : 'Deine aktiven Lernziele · 4-Mob-Horde',
    description: subj
      ? `Trainiere gezielt ${subj.name} im Tages-Mix – perfekt zum Aufwärmen mit deinen aktiven Lernzielen!`
      : 'Abwechslungsreicher Mix aus deinen aktiven Lernzielen – oder wähle oben direkt ein einzelnes Fach aus!',
    mobWave: wave,
    questionCount: 6,
    maxSquadSize: 2,
    enableMonsterKo: false,
    timeLimitEnabled,
    secondsPerQuestion: 22,
    rewardBonusXp: 30,
    rewardBonusEmeralds: 28,
    lernwortWords,
    lernwortTaskType: subjectId === 'lernwoerter' ? 'mixed' : undefined,
    lernwortGroupTitle: subjectId === 'lernwoerter' ? 'Alle aktiven Lernwörter' : undefined,
  };
}
