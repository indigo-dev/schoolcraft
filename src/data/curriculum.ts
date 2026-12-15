import {
  DifficultyTier,
  LernwortTaskType,
  QuizQuestion,
  SubjectId,
  SubjectInfo,
  TopicDefinition,
} from '../types';
import {
  ALL_SUBJECTS,
  getAllNonGrade4Topics,
  getNonGrade4Topics,
  getQuestionsForNonGrade4,
  getSubjectByIdAny,
  getSubjectsForGrade,
} from './curriculumGrades';
import { getDefaultLernwoerterForGrade } from './lernwoerterDefaults';
import { buildLernwoerterBattleQuestions } from './lernwoerterGenerator';
import {
  EXTRA_INTERACTIVE_QUESTIONS,
  generateDynamicInteractiveQuestions,
} from './questionBankExtra';
import { generateProceduralQuestionsForSubject } from './proceduralGeneratorsHumanities';

export { ALL_SUBJECTS, getSubjectsForGrade };

export const SUBJECTS: SubjectInfo[] = [
  {
    id: 'mathe',
    name: 'Mathematik',
    shortName: 'Mathe',
    description: 'Zahlen bis 1.000.000, Multiplizieren & Dividieren, Geometrie & Sachaufgaben',
    blockColor: '#0e87b8',
    blockLight: '#49bee9',
    blockDark: '#085b7d',
    accentText: '#085b7d',
    blockLabel: 'Diamant-Mine',
    artworkUrl: '/src/assets/images/art_mathe_blocks_1797007380374.jpg',
  },
  {
    id: 'deutsch',
    name: 'Deutsch',
    shortName: 'Deutsch',
    description: 'Wortarten, Zeitformen, Rechtschreibung, Satzglieder & Leseverständnis',
    blockColor: '#c97d00',
    blockLight: '#f3b740',
    blockDark: '#8b5500',
    accentText: '#8b5500',
    blockLabel: 'Zauber-Bibliothek',
    artworkUrl: '/src/assets/images/art_deutsch_library_1797007381547.jpg',
  },
  {
    id: 'englisch',
    name: 'Englisch',
    shortName: 'Englisch',
    description: 'Directions & Navigation, Vokabeln, Dialoge, Uhrzeit & Zahlen bis 100',
    blockColor: '#c95c22',
    blockLight: '#ee925e',
    blockDark: '#8a3b12',
    accentText: '#8a3b12',
    blockLabel: 'Hafenstadt',
    artworkUrl: '/src/assets/images/art_englisch_world_1797008301659.jpg',
  },
  {
    id: 'sachunterricht',
    name: 'Sachunterricht',
    shortName: 'Sachunterricht',
    description: 'Deutschland & Karten, Natur & Strom, Fahrradprüfung & gesunder Körper',
    blockColor: '#2d9a43',
    blockLight: '#5fd074',
    blockDark: '#1c692b',
    accentText: '#1c692b',
    blockLabel: 'Wasserfall-Biom',
    artworkUrl: '/src/assets/images/art_sach_nature_1797007382068.jpg',
  },
  {
    id: 'religion',
    name: 'Religion',
    shortName: 'Religion',
    description: 'Feste & Weltreligionen, biblische Geschichten, Werte & Schöpfung',
    blockColor: '#844ca8',
    blockLight: '#b982dc',
    blockDark: '#572c73',
    accentText: '#572c73',
    blockLabel: 'Regenbogen-Garten',
    artworkUrl: '/src/assets/images/art_religion_garden_1797007383409.jpg',
  },
];

export const TOPICS: TopicDefinition[] = [
  // ==================== MATHE (4 Themen) ====================
  {
    id: 'mathe_rechnen',
    subjectId: 'mathe',
    title: 'Große Zahlen & Rechnen bis 1.000.000',
    shortTitle: 'Große Zahlen',
    description: 'Stellenwerte, Runden, schriftlich Addieren und Subtrahieren bis zur Million',
    gradeTag: '4. Klasse',
  },
  {
    id: 'mathe_einmaleins',
    subjectId: 'mathe',
    title: 'Multiplizieren & Dividieren',
    shortTitle: 'Mal & Geteilt',
    description: 'Großes Einmaleins, Malnehmen mit Zehnern/Hundertern und Teilen mit Rest',
    gradeTag: '4. Klasse',
  },
  {
    id: 'mathe_geometrie',
    subjectId: 'mathe',
    title: 'Geometrie, Flächen & Körper',
    shortTitle: 'Geometrie',
    description: 'Würfel, Quader, Umfang, Flächeninhalt, rechte Winkel & Symmetrie',
    gradeTag: '4. Klasse',
  },
  {
    id: 'mathe_groessen',
    subjectId: 'mathe',
    title: 'Größen, Zeit & Sachaufgaben',
    shortTitle: 'Größen & Zeit',
    description: 'Gewichte (g/kg/t), Längen (mm/cm/m/km), Zeitspannen und knifflige Textaufgaben',
    gradeTag: '4. Klasse',
  },

  // ==================== DEUTSCH (4 Themen) ====================
  {
    id: 'deutsch_wortarten',
    subjectId: 'deutsch',
    title: 'Wortarten & Satzglieder',
    shortTitle: 'Wortarten',
    description: 'Nomen, Verben, Adjektive, Subjekt, Prädikat sowie Dativ- & Akkusativobjekt',
    gradeTag: '4. Klasse',
  },
  {
    id: 'deutsch_zeiten',
    subjectId: 'deutsch',
    title: 'Zeitformen sicher nutzen',
    shortTitle: 'Zeitformen',
    description: 'Präsens, Präteritum, Perfekt und Futur sicher erkennen und bilden',
    gradeTag: '4. Klasse',
  },
  {
    id: 'deutsch_rechtschreibung',
    subjectId: 'deutsch',
    title: 'Rechtschreibung & Zeichensetzung',
    shortTitle: 'Rechtschreibung',
    description: 'ß/ss, ck/tz, Dehnungs-h, Großschreibung und wörtliche Rede',
    gradeTag: '4. Klasse',
  },
  {
    id: 'deutsch_lesen',
    subjectId: 'deutsch',
    title: 'Wortfamilien, Wortfelder & Lesen',
    shortTitle: 'Lesen & Wörter',
    description: 'Wortstämme, zusammengesetzte Nomen, Gegenteile und genaues Textverständnis',
    gradeTag: '4. Klasse',
  },

  // ==================== ENGLISCH (4 Themen inkl. Directions!) ====================
  {
    id: 'englisch_directions',
    subjectId: 'englisch',
    title: 'Directions & Navigation',
    shortTitle: 'Directions',
    description: 'Turn left, turn right, go straight on, opposite, next to, traffic lights & Wegbeschreibungen',
    gradeTag: '4. Klasse',
  },
  {
    id: 'englisch_vokabeln',
    subjectId: 'englisch',
    title: 'Alltags- & Schulvokabeln',
    shortTitle: 'Vokabeln',
    description: 'Tiere, Schule, Essen, Farben, Kleidung und Hobbys auf Englisch',
    gradeTag: '4. Klasse',
  },
  {
    id: 'englisch_saetze',
    subjectId: 'englisch',
    title: 'Sprechen, Fragen & Uhrzeit',
    shortTitle: 'Dialoge & Zeit',
    description: 'Dialoge verstehen, höfliche Fragen stellen und englische Uhrzeiten lesen',
    gradeTag: '4. Klasse',
  },
  {
    id: 'englisch_zahlen',
    subjectId: 'englisch',
    title: 'Zahlen, Tage, Monate & Wetter',
    shortTitle: 'Zahlen & Tage',
    description: 'Englische Zahlen bis 100, Wochentage, Jahreszeiten und Wetter beschreiben',
    gradeTag: '4. Klasse',
  },

  // ==================== SACHUNTERRICHT (4 Themen) ====================
  {
    id: 'sach_deutschland',
    subjectId: 'sachunterricht',
    title: 'Deutschland, Bundesländer & Karten',
    shortTitle: 'Deutschland',
    description: '16 Bundesländer, Hauptstädte, Flüsse, Nachbarländer & Kompass-Himmelsrichtungen',
    gradeTag: '4. Klasse',
  },
  {
    id: 'sach_natur',
    subjectId: 'sachunterricht',
    title: 'Natur, Wasser, Strom & Weltall',
    shortTitle: 'Natur & Strom',
    description: 'Wasserkreislauf, Stromkreise, Leiter/Nichtleiter, Planeten und Wald',
    gradeTag: '4. Klasse',
  },
  {
    id: 'sach_verkehr',
    subjectId: 'sachunterricht',
    title: 'Fahrradprüfung & Verkehr',
    shortTitle: 'Fahrradprüfung',
    description: 'Verkehrszeichen, Rechts vor Links, Linksabbiegen und verkehrssicheres Fahrrad',
    gradeTag: '4. Klasse',
  },
  {
    id: 'sach_koerper',
    subjectId: 'sachunterricht',
    title: 'Körper, Gesundheit & Ernährung',
    shortTitle: 'Gesundheit',
    description: 'Skelett, Organe, Sinnesorgane, Vitamine und gesunde Lebensweise',
    gradeTag: '4. Klasse',
  },

  // ==================== RELIGION (4 Themen) ====================
  {
    id: 'religion_feste',
    subjectId: 'religion',
    title: 'Feste & Weltreligionen',
    shortTitle: 'Weltreligionen',
    description: 'Christliche Feste, Judentum, Islam, Gotteshäuser und heilige Schriften',
    gradeTag: '4. Klasse',
  },
  {
    id: 'religion_geschichten',
    subjectId: 'religion',
    title: 'Biblische Geschichten & Gleichnisse',
    shortTitle: 'Geschichten',
    description: 'Barmherziger Samariter, Zachäus, Arche Noah, David und Mose',
    gradeTag: '4. Klasse',
  },
  {
    id: 'religion_werte',
    subjectId: 'religion',
    title: 'Freundschaft, Mut & Goldene Regel',
    shortTitle: 'Werte & Mut',
    description: 'Faires Miteinander, Streit schlichten, Zivilcourage und Nächstenliebe',
    gradeTag: '4. Klasse',
  },
  {
    id: 'religion_schoepfung',
    subjectId: 'religion',
    title: 'Schöpfung bewahren & Verantwortung',
    shortTitle: 'Schöpfung',
    description: 'Achtsamkeit mit der Erde, Natur schützen, Dankbarkeit und Gemeinschaft',
    gradeTag: '4. Klasse',
  },
];

export const DEFAULT_ENABLED_TOPIC_IDS: string[] = TOPICS.map((t) => t.id);

export const CURATED_QUESTIONS: QuizQuestion[] = [
  // =========================================================================
  // MATHE
  // =========================================================================
  // --- mathe_rechnen ---
  {
    id: 'm_r_e1',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welche Zahl liegt genau zwischen 499 und 501?',
    options: ['500', '490', '510', '505'],
    correctAnswer: '500',
    hint: 'Zähle einfach eins weiter nach 499!',
    explanation: 'Nach 499 kommt genau 500, und danach 501.',
  },
  {
    id: 'm_r_e2',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Runde die Zahl 342 auf volle Hunderter.',
    options: ['300', '400', '340', '350'],
    correctAnswer: '300',
    hint: 'Die Zehnerziffer ist 4 – bei 0 bis 4 wird abgerundet.',
    explanation: '342 liegt näher an 300 als an 400, deshalb rundet man ab auf 300.',
  },
  {
    id: 'm_r_e3',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'easy',
    kind: 'input',
    prompt: 'Rechne im Kopf: 450 + 350 = ?',
    correctAnswer: '800',
    acceptedAnswers: ['800'],
    placeholder: 'Zahl eingeben...',
    hint: '400 + 300 = 700, und 50 + 50 = 100!',
    explanation: '450 + 350 = 800.',
  },
  {
    id: 'm_r_m1',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welche Zahl entsteht aus 4 Zehntausendern, 3 Tausendern, 5 Hunderten und 2 Einern?',
    options: ['43.502', '43.520', '40.352', '435.002'],
    correctAnswer: '43.502',
    hint: 'Achte auf die Zehnerstelle: Es gibt 0 Zehner!',
    explanation: '40.000 + 3.000 + 500 + 0 + 2 ergibt genau 43.502.',
  },
  {
    id: 'm_r_m2',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'medium',
    kind: 'input',
    prompt: 'Rechne genau: 3.450 + 2.350 = ?',
    correctAnswer: '5800',
    acceptedAnswers: ['5800', '5.800'],
    placeholder: 'Zahl eingeben...',
    hint: 'Rechne erst 3.400 + 2.300 = 5.700 und dann 50 + 50 dazu!',
    explanation: '3.450 + 2.350 = 5.800.',
  },
  {
    id: 'm_r_m3',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Runde die Zahl 6.742 auf volle Hunderter.',
    options: ['6.700', '6.800', '7.000', '6.740'],
    correctAnswer: '6.700',
    hint: 'Schau dir die Zehnerstelle (4) an: Ab 5 wird aufgerundet, bei 0 bis 4 abgerundet.',
    explanation: 'Die Zehnerziffer ist 4, deshalb wird auf 6.700 abgerundet.',
  },
  {
    id: 'm_r_h1',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie viele Tausender passen genau in eine Million (1.000.000)?',
    options: ['1.000', '100', '10.000', '10'],
    correctAnswer: '1.000',
    hint: '1.000 × 1.000 hat insgesamt sechs Nullen!',
    explanation: '1.000 mal 1.000 ergibt genau 1.000.000.',
  },
  {
    id: 'm_r_h2',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was ist der Vorgänger von 400.000?',
    options: ['399.999', '399.990', '390.000', '400.001'],
    correctAnswer: '399.999',
    hint: 'Ziehe genau 1 von 400.000 ab!',
    explanation: '400.000 − 1 = 399.999.',
  },
  {
    id: 'm_r_h3',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'hard',
    kind: 'input',
    prompt: 'Meister-Aufgabe: 1.000.000 − 250.000 = ?',
    correctAnswer: '750000',
    acceptedAnswers: ['750000', '750.000'],
    placeholder: 'Zahl eingeben...',
    hint: 'Denke an 100 − 25 = 75 und hänge vier Nullen an!',
    explanation: '1.000.000 − 250.000 = 750.000.',
  },

  // --- mathe_einmaleins ---
  {
    id: 'm_e_e1',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was ergibt 7 × 8?',
    options: ['56', '54', '48', '63'],
    correctAnswer: '56',
    hint: 'Merksatz: 5, 6, 7, 8 → 56 = 7 × 8!',
    explanation: '7 × 8 = 56.',
  },
  {
    id: 'm_e_e2',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Rechne: 54 : 6 = ?',
    options: ['9', '8', '7', '6'],
    correctAnswer: '9',
    hint: 'Welche Zahl mal 6 ergibt 54?',
    explanation: '9 × 6 = 54, also ist 54 : 6 = 9.',
  },
  {
    id: 'm_e_m1',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'medium',
    kind: 'input',
    prompt: 'Rechne aus: 7 × 80 = ?',
    correctAnswer: '560',
    acceptedAnswers: ['560'],
    placeholder: 'Ergebnis...',
    hint: 'Rechne erst 7 × 8 und hänge dann eine Null an!',
    explanation: '7 × 8 = 56, also ist 7 × 80 = 560.',
  },
  {
    id: 'm_e_m2',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was ergibt 420 : 6?',
    options: ['70', '60', '80', '7'],
    correctAnswer: '70',
    hint: 'Denke an die kleine Aufgabe: 42 : 6!',
    explanation: '42 : 6 = 7, deshalb ist 420 : 6 = 70.',
  },
  {
    id: 'm_e_m3',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was ist der Rest bei der Aufgabe 29 : 4?',
    options: ['Rest 1', 'Rest 2', 'Rest 3', 'Kein Rest'],
    correctAnswer: 'Rest 1',
    hint: 'Wie oft passt die 4 in die 29? 7 × 4 = 28.',
    explanation: '28 : 4 = 7, und von 28 bis 29 bleibt genau 1 übrig.',
  },
  {
    id: 'm_e_h1',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welche Aufgabe ergibt genau 144?',
    options: ['12 × 12', '11 × 13', '9 × 15', '8 × 17'],
    correctAnswer: '12 × 12',
    hint: 'Rechne 10 × 12 + 2 × 12.',
    explanation: '10 × 12 = 120 und 2 × 12 = 24. Zusammen sind es 144!',
  },
  {
    id: 'm_e_h2',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Rechne geschickt: 25 × 16 = ?',
    options: ['400', '360', '420', '320'],
    correctAnswer: '400',
    hint: '4 × 25 = 100. Wie oft steckt die 4 in der 16?',
    explanation: '25 × 16 = 25 × 4 × 4 = 100 × 4 = 400.',
  },
  {
    id: 'm_e_h3',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was ergibt 6.400 : 80?',
    options: ['80', '800', '8', '70'],
    correctAnswer: '80',
    hint: 'Streiche bei beiden Zahlen zuerst eine Null weg: 640 : 8!',
    explanation: '640 : 8 = 80, denn 80 × 80 = 6.400.',
  },

  // --- mathe_geometrie ---
  {
    id: 'm_g_e1',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'easy',
    kind: 'boolean',
    prompt: 'Stimmt das? Ein Würfel hat genau 6 gleich große quadratische Flächen.',
    options: ['Richtig', 'Falsch'],
    correctAnswer: 'Richtig',
    hint: 'Denke an einen Spielwürfel mit den Zahlen 1 bis 6!',
    explanation: 'Ja! Ein Würfel (wie ein Spielblock) hat 6 Flächen, 12 Kanten und 8 Ecken.',
  },
  {
    id: 'm_g_e2',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wie viele Ecken hat ein Rechteck?',
    options: ['4 Ecken', '3 Ecken', '6 Ecken', '8 Ecken'],
    correctAnswer: '4 Ecken',
    hint: 'Alle 4 Winkel in einem Rechteck sind rechte Winkel!',
    explanation: 'Ein Rechteck ist ein Viereck mit 4 Ecken und 4 rechten Winkeln.',
  },
  {
    id: 'm_g_e3',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welcher Körper kann rollen und hat keine Ecken?',
    options: ['Die Kugel', 'Der Würfel', 'Der Quader', 'Die Pyramide'],
    correctAnswer: 'Die Kugel',
    hint: 'Denke an einen Fußball!',
    explanation: 'Eine Kugel hat keine Ecken und keine Kanten, deshalb rollt sie in jede Richtung.',
  },
  {
    id: 'm_g_m1',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Ein Block-Garten ist rechteckig: 6 m lang und 4 m breit. Wie groß ist sein Umfang?',
    options: ['20 m', '24 m', '10 m', '16 m'],
    correctAnswer: '20 m',
    hint: 'Beim Umfang läufst du einmal komplett außen herum: 6 + 4 + 6 + 4.',
    explanation: 'Umfang = 2 × 6 m + 2 × 4 m = 12 m + 8 m = 20 m.',
  },
  {
    id: 'm_g_m2',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie viele Kanten hat ein Würfel (oder ein Quader)?',
    options: ['12 Kanten', '6 Kanten', '8 Kanten', '10 Kanten'],
    correctAnswer: '12 Kanten',
    hint: '4 Kanten oben, 4 Kanten unten und 4 senkrechte Kanten an den Seiten!',
    explanation: '4 + 4 + 4 = 12 Kanten.',
  },
  {
    id: 'm_g_m3',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie nennt man zwei Geraden, die überall den gleichen Abstand haben und sich nie schneiden?',
    options: ['Parallel', 'Senkrecht', 'Diagonal', 'Symmetrisch'],
    correctAnswer: 'Parallel',
    hint: 'Denke an die Schienen einer Abenteuer-Lore!',
    explanation: 'Parallele Linien haben immer den gleichen Abstand und treffen sich nie.',
  },
  {
    id: 'm_g_h1',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Ein quadratischer Bauplatz hat einen Umfang von 36 m. Wie lang ist EINE Seite?',
    options: ['9 m', '6 m', '12 m', '18 m'],
    correctAnswer: '9 m',
    hint: 'Alle 4 Seiten eines Quadrats sind gleich lang. Teile 36 durch 4!',
    explanation: '36 m : 4 = 9 m pro Seite.',
  },
  {
    id: 'm_g_h2',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie groß ist der Flächeninhalt eines Rechtecks mit 8 m Länge und 5 m Breite?',
    options: ['40 m²', '26 m²', '13 m²', '35 m²'],
    correctAnswer: '40 m²',
    hint: 'Flächeninhalt = Länge × Breite!',
    explanation: '8 m × 5 m = 40 Quadratmeter (40 m²).',
  },
  {
    id: 'm_g_h3',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie viele Symmetrieachsen (Spiegelachsen) hat ein Quadrat?',
    options: ['4 Symmetrieachsen', '2 Symmetrieachsen', '1 Symmetrieachse', '6 Symmetrieachsen'],
    correctAnswer: '4 Symmetrieachsen',
    hint: 'Waagerecht, senkrecht und die beiden Diagonalen!',
    explanation: 'Ein Quadrat kann man auf 4 verschiedene Arten genau deckungsgleich falten.',
  },

  // --- mathe_groessen ---
  {
    id: 'm_gr_e1',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wie viele Minuten hat eine Stunde?',
    options: ['60 Minuten', '100 Minuten', '30 Minuten', '24 Minuten'],
    correctAnswer: '60 Minuten',
    hint: 'Schau auf eine runde Wanduhr!',
    explanation: '1 Stunde hat genau 60 Minuten.',
  },
  {
    id: 'm_gr_e2',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wie viele Cent sind 2 Euro?',
    options: ['200 Cent', '20 Cent', '100 Cent', '2.000 Cent'],
    correctAnswer: '200 Cent',
    hint: '1 Euro hat 100 Cent.',
    explanation: '2 Euro = 2 × 100 Cent = 200 Cent.',
  },
  {
    id: 'm_gr_e3',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wie viele Zentimeter sind 1 Meter?',
    options: ['100 cm', '10 cm', '1.000 cm', '50 cm'],
    correctAnswer: '100 cm',
    hint: '„Zenti“ bedeutet Hundertstel!',
    explanation: '1 Meter besteht aus genau 100 Zentimetern.',
  },
  {
    id: 'm_gr_m1',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie viele Gramm sind 2,5 Kilogramm (2 kg 500 g)?',
    options: ['2.500 g', '250 g', '25.000 g', '2.050 g'],
    correctAnswer: '2.500 g',
    hint: '1 Kilogramm hat genau 1.000 Gramm.',
    explanation: '2 kg = 2.000 g, plus 500 g ergibt 2.500 g.',
  },
  {
    id: 'm_gr_m2',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie viele Meter sind 3 Kilometer und 45 Meter?',
    options: ['3.045 m', '3.450 m', '345 m', '30.045 m'],
    correctAnswer: '3.045 m',
    hint: '1 Kilometer hat 1.000 Meter. Vergiss die Null bei den Hunderten nicht!',
    explanation: '3 km = 3.000 m, plus 45 m ergibt 3.045 m.',
  },
  {
    id: 'm_gr_m3',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Der Film beginnt um 15:40 Uhr und dauert 1 Stunde und 35 Minuten. Wann ist er zu Ende?',
    options: ['17:15 Uhr', '17:05 Uhr', '16:75 Uhr', '17:25 Uhr'],
    correctAnswer: '17:15 Uhr',
    hint: 'Rechne erst 1 Stunde dazu (16:40), dann 20 Minuten bis 17:00 und noch 15 Minuten.',
    explanation: '15:40 + 1 Std. 35 Min. = 17:15 Uhr.',
  },
  {
    id: 'm_gr_h1',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Ein LKW wiegt leer 3 t 400 kg. Er lädt 1.850 kg Steine auf. Wie schwer ist er jetzt?',
    options: ['5 t 250 kg', '5 t 150 kg', '4 t 250 kg', '5 t 350 kg'],
    correctAnswer: '5 t 250 kg',
    hint: 'Rechne in kg: 3.400 kg + 1.850 kg!',
    explanation: '3.400 kg + 1.850 kg = 5.250 kg = 5 t 250 kg.',
  },
  {
    id: 'm_gr_h2',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Lea kauft 3 Hefte zu je 1,45 € und bezahlt mit einem 10-Euro-Schein. Wie viel Wechselgeld bekommt sie?',
    options: ['5,65 €', '5,55 €', '6,65 €', '4,35 €'],
    correctAnswer: '5,65 €',
    hint: 'Erst 3 × 1,45 € = 4,35 €. Dann 10,00 € − 4,35 €!',
    explanation: '3 × 1,45 € = 4,35 €. Von 10,00 € bleiben genau 5,65 € zurück.',
  },
  {
    id: 'm_gr_h3',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie viele Milliliter (ml) sind 3,75 Liter?',
    options: ['3.750 ml', '375 ml', '37.500 ml', '3.075 ml'],
    correctAnswer: '3.750 ml',
    hint: '1 Liter hat 1.000 Milliliter. 0,75 l sind 750 ml!',
    explanation: '3,75 l = 3.000 ml + 750 ml = 3.750 ml.',
  },

  // =========================================================================
  // DEUTSCH
  // =========================================================================
  // --- deutsch_wortarten ---
  {
    id: 'd_w_e1',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welche Wortart ist das Wort „freundlich“?',
    options: ['Adjektiv (Wiewort)', 'Nomen (Namenwort)', 'Verb (Tunwort)', 'Artikel (Begleiter)'],
    correctAnswer: 'Adjektiv (Wiewort)',
    hint: 'Frage: „Wie ist der kleine Hund?“ – Er ist freundlich!',
    explanation: 'Wörter, die beschreiben, WIE etwas ist, heißen Adjektive.',
  },
  {
    id: 'd_w_e2',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welches Wort ist ein Verb (Tunwort)?',
    options: ['klettern', 'Tisch', 'bunt', 'Freude'],
    correctAnswer: 'klettern',
    hint: 'Verben sagen, was jemand tut, und werden klein geschrieben.',
    explanation: '„klettern“ ist eine Tätigkeit, also ein Verb.',
  },
  {
    id: 'd_w_e3',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welches Wort ist KEIN Nomen?',
    options: ['schnell', 'Freundschaft', 'Abenteuer', 'Glück'],
    correctAnswer: 'schnell',
    hint: 'Vor Nomen kann man der, die oder das setzen – auch bei Gefühlen!',
    explanation: 'Die Freundschaft, das Abenteuer und das Glück sind Nomen. „schnell“ ist ein Adjektiv.',
  },
  {
    id: 'd_w_m1',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was ist das Subjekt im Satz: „Der kleine Hund fängt den roten Ball.“?',
    options: ['Der kleine Hund', 'fängt', 'den roten Ball', 'Ball'],
    correctAnswer: 'Der kleine Hund',
    hint: 'Nach dem Subjekt fragt man mit „Wer oder was?“.',
    explanation: 'Wer oder was fängt den roten Ball? – „Der kleine Hund“ ist das Subjekt!',
  },
  {
    id: 'd_w_m2',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welches Satzglied ist „springt“ im Satz: „Wuschel springt über den Zaun.“?',
    options: ['Prädikat', 'Subjekt', 'Akkusativobjekt', 'Ortsangabe'],
    correctAnswer: 'Prädikat',
    hint: 'Das Prädikat sagt immer, was getan wird (das Verb im Satz).',
    explanation: '„springt“ ist das konjugierte Verb und damit das Prädikat.',
  },
  {
    id: 'd_w_m3',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welche Steigerungsform von „gut“ ist richtig?',
    options: [
      'gut – besser – am besten',
      'gut – guter – am gutesten',
      'gut – mehr gut – am meisten gut',
      'gut – besser – am bessersten',
    ],
    correctAnswer: 'gut – besser – am besten',
    hint: '„gut“ verändert sich beim Steigern besonders.',
    explanation: 'Die richtige Steigerung lautet: gut – besser – am besten.',
  },
  {
    id: 'd_w_h1',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welches Satzglied ist „dem Freund“ im Satz: „Mia schenkt dem Freund ein Buch.“?',
    options: ['Dativobjekt (Wem?)', 'Akkusativobjekt (Wen oder was?)', 'Subjekt (Wer oder was?)', 'Ortsangabe (Wo?)'],
    correctAnswer: 'Dativobjekt (Wem?)',
    hint: 'Stelle die Frage: „WEM schenkt Mia ein Buch?“',
    explanation: 'Die Frage „Wem?“ gehört zum 3. Fall, dem Dativobjekt!',
  },
  {
    id: 'd_w_h2',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welches Satzglied ist „am frühen Morgen“ im Satz: „Am frühen Morgen starten wir.“?',
    options: ['Zeitangabe (Wann?)', 'Ortsangabe (Wo?)', 'Subjekt', 'Akkusativobjekt'],
    correctAnswer: 'Zeitangabe (Wann?)',
    hint: 'Frage: „WANN starten wir?“',
    explanation: '„Am frühen Morgen“ antwortet auf „Wann?“ und ist eine Zeitangabe.',
  },
  {
    id: 'd_w_h3',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was ist das Akkusativobjekt im Satz: „Der Ritter besiegt den wilden Drachen.“?',
    options: ['den wilden Drachen', 'Der Ritter', 'besiegt', 'wilden'],
    correctAnswer: 'den wilden Drachen',
    hint: 'Frage: „WEN oder WAS besiegt der Ritter?“',
    explanation: 'Wen oder was besiegt er? – „den wilden Drachen“ (Akkusativobjekt / 4. Fall).',
  },

  // --- deutsch_zeiten ---
  {
    id: 'd_z_e1',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'In welcher Zeitform steht der Satz: „Heute spiele ich im Garten.“?',
    options: ['Präsens (Gegenwart)', 'Präteritum (Vergangenheit)', 'Futur (Zukunft)', 'Perfekt'],
    correctAnswer: 'Präsens (Gegenwart)',
    hint: 'Das Signalwort „Heute“ zeigt dir: Es passiert gerade jetzt!',
    explanation: 'Was jetzt gerade passiert, steht im Präsens (Gegenwart).',
  },
  {
    id: 'd_z_e2',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welcher Satz steht im Futur (Zukunft)?',
    options: [
      'Morgen werde ich Mathe üben.',
      'Heute übe ich Mathe.',
      'Gestern habe ich Mathe geübt.',
      'Ich übte gestern Mathe.',
    ],
    correctAnswer: 'Morgen werde ich Mathe üben.',
    hint: 'Das Futur braucht das Hilfsverb „werden“ + Grundform!',
    explanation: '„werde ... üben“ drückt aus, was erst noch passiert – das ist Futur.',
  },
  {
    id: 'd_z_e3',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wie heißt „ich spiele“ im Präteritum (1. Vergangenheit)?',
    options: ['ich spielte', 'ich gespiele', 'ich werde spielen', 'ich spalte'],
    correctAnswer: 'ich spielte',
    hint: 'Bei regelmäßigen Verben hängt man einfach „-te“ an!',
    explanation: 'spielen → ich spielte.',
  },
  {
    id: 'd_z_m1',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'In welcher Zeitform steht der Satz: „Gestern baute Leo ein großes Baumhaus.“?',
    options: ['Präteritum (1. Vergangenheit)', 'Präsens (Gegenwart)', 'Perfekt (2. Vergangenheit)', 'Futur (Zukunft)'],
    correctAnswer: 'Präteritum (1. Vergangenheit)',
    hint: '„baute“ steht alleine ohne „hat“ oder „wird“.',
    explanation: '„baute“ ist die Erzähl-Vergangenheit, also das Präteritum.',
  },
  {
    id: 'd_z_m2',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welcher Satz steht im Perfekt (2. Vergangenheit)?',
    options: [
      'Emma hat ein spannendes Buch gelesen.',
      'Emma liest ein spannendes Buch.',
      'Emma las ein spannendes Buch.',
      'Emma wird ein Buch lesen.',
    ],
    correctAnswer: 'Emma hat ein spannendes Buch gelesen.',
    hint: 'Das Perfekt besteht aus „haben“ oder „sein“ + Partizip.',
    explanation: '„hat ... gelesen“ ist die richtige Perfekt-Form!',
  },
  {
    id: 'd_z_m3',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie lautet der Satz „Ich schwimme im See.“ im Präteritum?',
    options: [
      'Ich schwamm im See.',
      'Ich schwimmte im See.',
      'Ich bin im See geschwommen.',
      'Ich werde im See schwimmen.',
    ],
    correctAnswer: 'Ich schwamm im See.',
    hint: '„schwimmen“ ist ein starkes Verb – der Selbstlaut wechselt zu a!',
    explanation: 'Im Präteritum heißt es: ich schwamm.',
  },
  {
    id: 'd_z_h1',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie lautet das Präteritum von „er denkt“?',
    options: ['er dachte', 'er denkte', 'er dachtete', 'er hat gedacht'],
    correctAnswer: 'er dachte',
    hint: '„denken“ ist ein unregelmäßiges Verb: denken – ... – gedacht!',
    explanation: 'Die Stammformen lauten: denken – dachte – gedacht.',
  },
  {
    id: 'd_z_h2',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welcher Satz bildet das Perfekt von „fahren“ richtig?',
    options: [
      'Wir sind mit dem Zug gefahren.',
      'Wir haben mit dem Zug gefahren.',
      'Wir fuhren mit dem Zug.',
      'Wir werden mit dem Zug fahren.',
    ],
    correctAnswer: 'Wir sind mit dem Zug gefahren.',
    hint: 'Bei Verben der Fortbewegung benutzt man im Perfekt das Hilfsverb „sein“!',
    explanation: 'fahren drückt eine Bewegung aus, deshalb: „Wir sind gefahren.“',
  },
  {
    id: 'd_z_h3',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'hard',
    kind: 'input',
    prompt: 'Setze ins Präteritum (1 Wort): „Der Wind bläst stark.“ → „Der Wind ... stark.“',
    correctAnswer: 'blies',
    acceptedAnswers: ['blies'],
    placeholder: 'Präteritum eingeben...',
    hint: 'blasen – er bl...s (mit ie)!',
    explanation: 'Das Präteritum von „blasen“ heißt „blies“.',
  },

  // --- deutsch_rechtschreibung ---
  {
    id: 'd_r_e1',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Warum schreibt man „Hund“ am Ende mit d und nicht mit t?',
    options: [
      'Weil man es verlängern kann: die Hunde',
      'Weil es ein englisches Wort ist',
      'Weil es ein Verb ist',
      'Weil alle Tiere auf d enden',
    ],
    correctAnswer: 'Weil man es verlängern kann: die Hunde',
    hint: 'Bilde die Mehrzahl und höre genau hin!',
    explanation: 'Durch das Verlängern („Hun-de“) hört man das weiche d ganz deutlich.',
  },
  {
    id: 'd_r_e2',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'easy',
    kind: 'input',
    prompt: 'Ergänze das fehlende Wort (Mehrzahl von „Maus“): Viele kleine ...',
    correctAnswer: 'Mäuse',
    acceptedAnswers: ['Mäuse', 'mäuse'],
    placeholder: 'Wort eingeben...',
    hint: 'Aus „au“ wird in der Mehrzahl „äu“!',
    explanation: 'Maus → Mäuse (von au leitet sich äu ab).',
  },
  {
    id: 'd_r_e3',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welches Wort ist richtig geschrieben?',
    options: ['Fahrrad', 'Farrad', 'Farad', 'Fahrat'],
    correctAnswer: 'Fahrrad',
    hint: 'Es besteht aus „fahren“ (mit h!) + „Rad“ (die Räder)!',
    explanation: 'Fahr + Rad = Fahrrad (mit h und doppeltem r).',
  },
  {
    id: 'd_r_m1',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welches Wort ist richtig geschrieben?',
    options: ['Straße', 'Strasse', 'Strase', 'Sthraße'],
    correctAnswer: 'Straße',
    hint: 'Sprich das „a“ lang aus: Nach einem langen Vokal steht „ß“!',
    explanation: 'Nach dem langen „a“ schreibt man „Straße“ mit ß.',
  },
  {
    id: 'd_r_m2',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welches Wort wird mit „ck“ geschrieben?',
    options: ['Brücke', 'Bäncke', 'Schranck', 'Wolcke'],
    correctAnswer: 'Brücke',
    hint: 'Merksatz: Nach l, n, r – das merke ja – steht nie tz und nie ck!',
    explanation: 'Nach dem kurzen ü steht ck (Brücke). Nach l und n steht nur k.',
  },
  {
    id: 'd_r_m3',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welche wörtliche Rede hat die richtigen Satzzeichen?',
    options: [
      'Mia fragt: „Kommst du mit in den Garten?“',
      'Mia fragt „Kommst du mit in den Garten?“',
      'Mia fragt: Kommst du mit in den Garten?',
      'Mia fragt, „Kommst du mit in den Garten“.',
    ],
    correctAnswer: 'Mia fragt: „Kommst du mit in den Garten?“',
    hint: 'Nach dem Begleitsatz steht ein Doppelpunkt!',
    explanation: 'Vorangestellter Begleitsatz: Doppelpunkt, Anführungszeichen unten, Satzzeichen, Anführungszeichen oben.',
  },
  {
    id: 'd_r_h1',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welche wörtliche Rede mit NACHGESTELLTEM Begleitsatz ist richtig?',
    options: [
      '„Das ist mein bester Block!“, ruft Leo.',
      '„Das ist mein bester Block!“ ruft Leo.',
      '„Das ist mein bester Block“, ruft Leo!',
      '„Das ist mein bester Block!“, Ruft Leo.',
    ],
    correctAnswer: '„Das ist mein bester Block!“, ruft Leo.',
    hint: 'Nach dem schließenden Anführungszeichen kommt ein Komma, und das Verb geht klein weiter!',
    explanation: 'Nach Ausrufe- oder Fragezeichen in der wörtlichen Rede folgt ein Komma und der kleingeschriebene Begleitsatz.',
  },
  {
    id: 'd_r_h2',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'In welchem Satz ist „das“ oder „dass“ RICHTIG verwendet?',
    options: [
      'Ich hoffe, dass wir bald gewinnen.',
      'Ich hoffe, das wir bald gewinnen.',
      'Das Buch, dass ich lese, ist toll.',
      'Siehst du dass kleine Haus?',
    ],
    correctAnswer: 'Ich hoffe, dass wir bald gewinnen.',
    hint: 'Ersatzprobe: Kannst du „dieses / jenes / welches“ einsetzen? Wenn NEIN → „dass“!',
    explanation: 'Nach „Ich hoffe,“ passt kein „welches“ – deshalb schreibt man „dass“ mit doppeltem s.',
  },
  {
    id: 'd_r_h3',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welches Wort ist ein richtig geschriebenes Nomen mit Dehnungs-h?',
    options: ['der Fehler', 'die Feler', 'der Fheler', 'die Fehhler'],
    correctAnswer: 'der Fehler',
    hint: 'Das stumme h steht direkt nach dem langen e!',
    explanation: '„der Fehler“ wird mit Dehnungs-h nach dem e geschrieben.',
  },

  // --- deutsch_lesen ---
  {
    id: 'd_l_e1',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welches Wort gehört NICHT zur Wortfamilie „fahren“?',
    options: ['die Farbe', 'das Fahrrad', 'der Fahrer', 'abfahren'],
    correctAnswer: 'die Farbe',
    hint: 'Achte auf den Wortstamm „fahr“!',
    explanation: 'Fahrrad, Fahrer und abfahren teilen den Wortstamm „fahr“. Farbe hat eine andere Bedeutung.',
  },
  {
    id: 'd_l_e2',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was ist das Gegenteil von „mutig“?',
    options: ['ängstlich', 'stark', 'fröhlich', 'schnell'],
    correctAnswer: 'ängstlich',
    hint: 'Wer sich nicht traut, ist ...',
    explanation: 'Das Gegenteil von mutig ist ängstlich (oder feige).',
  },
  {
    id: 'd_l_e3',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welchen Artikel hat das zusammengesetzte Nomen „Garten + Tür“?',
    options: ['die Gartentür', 'der Gartentür', 'das Gartentür', 'dem Gartentür'],
    correctAnswer: 'die Gartentür',
    hint: 'Bei zusammengesetzten Nomen bestimmt immer das LETZTE Wort den Artikel!',
    explanation: 'Es heißt „die Tür“, also auch „die Gartentür“.',
  },
  {
    id: 'd_l_m1',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welches Wort gehört zum Wortfeld „gehen“ und beschreibt ein sehr leises Gehen?',
    options: ['schleichen', 'trampeln', 'rennen', 'stolpern'],
    correctAnswer: 'schleichen',
    hint: 'Wie bewegt sich eine Katze, wenn niemand sie hören soll?',
    explanation: '„schleichen“ bedeutet besonders leise und vorsichtig gehen.',
  },
  {
    id: 'd_l_m2',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Lies genau: „Trotz des Regens nahm Jonas sein Fahrrad, denn der Bus hatte Verspätung.“ Warum fuhr Jonas Fahrrad?',
    options: [
      'Weil der Bus Verspätung hatte.',
      'Weil die Sonne schien.',
      'Weil er Regen besonders mag.',
      'Weil sein Fahrrad neu war.',
    ],
    correctAnswer: 'Weil der Bus Verspätung hatte.',
    hint: 'Das Wort „denn“ nennt immer den Grund!',
    explanation: 'Im Text steht: „denn der Bus hatte Verspätung“ – das ist der Grund.',
  },
  {
    id: 'd_l_m3',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was bedeutet das Sprichwort „Morgenstund hat Gold im Mund“?',
    options: [
      'Wer früh aufsteht und anfängt, schafft besonders viel.',
      'Morgens findet man Gold im Garten.',
      'Man soll morgens lange schlafen.',
      'Gold glänzt nur am Abend.',
    ],
    correctAnswer: 'Wer früh aufsteht und anfängt, schafft besonders viel.',
    hint: 'Es geht um das frühe Starten in den Tag!',
    explanation: 'Das Sprichwort bedeutet, dass frühes Arbeiten sich lohnt.',
  },
  {
    id: 'd_l_h1',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Lies genau: „Alle Kinder außer Paul und Lina trugen blaue Mützen. Lina trug eine grüne, Paul eine rote.“ Wer trug eine blaue Mütze?',
    options: ['Weder Paul noch Lina', 'Nur Paul', 'Nur Lina', 'Paul und Lina'],
    correctAnswer: 'Weder Paul noch Lina',
    hint: 'Achte auf das kleine Wort „außer“!',
    explanation: '„Außer Paul und Lina“ bedeutet: Beide trugen keine blaue Mütze.',
  },
  {
    id: 'd_l_h2',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welches Wort ist ein Oberbegriff für „Eiche, Birke, Buche, Tanne“?',
    options: ['Bäume', 'Blumen', 'Sträucher', 'Früchte'],
    correctAnswer: 'Bäume',
    hint: 'Was sind Eiche, Birke, Buche und Tanne gemeinsam?',
    explanation: 'Alle vier sind Baumarten, der Oberbegriff lautet „Bäume“.',
  },
  {
    id: 'd_l_h3',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welche Wortart entsteht, wenn man an das Adjektiv „freundlich“ die Nachsilbe „-keit“ anhängt (Freundlichkeit)?',
    options: ['Ein Nomen (großgeschrieben)', 'Ein Verb', 'Ein Artikel', 'Ein Pronomen'],
    correctAnswer: 'Ein Nomen (großgeschrieben)',
    hint: 'Wörter mit -heit, -keit, -ung sind immer Nomen (die Freundlichkeit)!',
    explanation: 'Durch „-keit“ wird aus dem Adjektiv das Nomen „die Freundlichkeit“.',
  },

  // =========================================================================
  // ENGLISCH (inkl. DIRECTIONS & NAVIGATION!)
  // =========================================================================
  // --- englisch_directions ---
  {
    id: 'e_dir_e1',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was bedeutet „Turn left!“ auf Deutsch?',
    options: ['Biege links ab!', 'Biege rechts ab!', 'Geh geradeaus!', 'Bleib stehen!'],
    correctAnswer: 'Biege links ab!',
    hint: '„left“ fängt genau wie „links“ mit einem L an!',
    explanation: '„Turn left!“ heißt „Biege links ab!“.',
  },
  {
    id: 'e_dir_e2',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was bedeutet „Turn right!“ auf Deutsch?',
    options: ['Biege rechts ab!', 'Biege links ab!', 'Geh zurück!', 'Geh über die Brücke!'],
    correctAnswer: 'Biege rechts ab!',
    hint: '„right“ fängt genau wie „rechts“ mit einem R an!',
    explanation: '„Turn right!“ heißt „Biege rechts ab!“.',
  },
  {
    id: 'e_dir_e3',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wie sagt man „Geh geradeaus!“ auf Englisch?',
    options: ['Go straight on!', 'Turn around!', 'Stop here!', 'Look up!'],
    correctAnswer: 'Go straight on!',
    hint: '„straight“ bedeutet gerade!',
    explanation: '„Go straight on!“ bedeutet „Geh geradeaus!“.',
  },
  {
    id: 'e_dir_e4',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was bedeutet „next to the park“?',
    options: ['neben dem Park', 'hinter dem Park', 'im Park', 'weit weg vom Park'],
    correctAnswer: 'neben dem Park',
    hint: '„next to“ beschreibt etwas, das direkt daneben liegt!',
    explanation: '„next to“ heißt „neben“ – also neben dem Park.',
  },
  {
    id: 'e_dir_m1',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wo befindet sich die Bäckerei bei: „The bakery is opposite the school.“?',
    options: [
      'Gegenüber von der Schule',
      'Hinter der Schule',
      'In der Schule',
      'Zwischen zwei Schulen',
    ],
    correctAnswer: 'Gegenüber von der Schule',
    hint: '„opposite“ heißt genau auf der anderen Straßenseite!',
    explanation: '„opposite“ bedeutet „gegenüber“.',
  },
  {
    id: 'e_dir_m2',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was sind die „traffic lights“ in einer Wegbeschreibung?',
    options: ['Die Ampel', 'Die Straßenlaternen', 'Der Zebrastreifen', 'Die Bushaltestelle'],
    correctAnswer: 'Die Ampel',
    hint: 'Sie leuchtet rot, gelb und grün!',
    explanation: '„traffic lights“ bedeutet „die Ampel“ (z. B. Turn right at the traffic lights).',
  },
  {
    id: 'e_dir_m3',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was bedeutet „Go past the supermarket“?',
    options: [
      'Geh am Supermarkt vorbei.',
      'Geh in den Supermarkt hinein.',
      'Halte vor dem Supermarkt an.',
      'Dreh am Supermarkt um.',
    ],
    correctAnswer: 'Geh am Supermarkt vorbei.',
    hint: '„go past“ = an etwas vorbeigehen!',
    explanation: '„Go past the supermarket“ heißt „Geh am Supermarkt vorbei“.',
  },
  {
    id: 'e_dir_m4',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'medium',
    kind: 'input',
    prompt: 'Ergänze das fehlende englische Wort für „links“: Turn ... at the corner!',
    correctAnswer: 'left',
    acceptedAnswers: ['left'],
    placeholder: 'Englisches Wort...',
    hint: 'Beginnt mit „l“ und hat 4 Buchstaben!',
    explanation: 'Turn left at the corner = Biege an der Ecke links ab!',
  },
  {
    id: 'e_dir_h1',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Du stehst am Bahnhof und liest: „Go straight on, cross the bridge and take the second street on the right.“ Wohin gehst du?',
    options: [
      'Geradeaus, über die Brücke und dann die zweite Straße rechts.',
      'Sofort links, unter der Brücke durch und die erste Straße rechts.',
      'Geradeaus, an der Brücke vorbei und die zweite Straße links.',
      'Zurück zum Bahnhof und dann die erste Straße rechts.',
    ],
    correctAnswer: 'Geradeaus, über die Brücke und dann die zweite Straße rechts.',
    hint: 'cross the bridge = überquere die Brücke · second = zweite!',
    explanation: 'Go straight on (geradeaus), cross the bridge (über die Brücke), second street on the right (zweite Straße rechts).',
  },
  {
    id: 'e_dir_h2',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie fragst du jemanden höflich nach dem Weg zum Museum?',
    options: [
      'Excuse me, how do I get to the museum?',
      'Hey, where museum go now?',
      'Thank you, I am a museum.',
      'Good morning, what time is the museum?',
    ],
    correctAnswer: 'Excuse me, how do I get to the museum?',
    hint: '„Excuse me“ (Entschuldigung) + „how do I get to ...“ (wie komme ich zu ...)!',
    explanation: '„Excuse me, how do I get to the museum?“ ist die perfekte höfliche Frage nach dem Weg!',
  },
  {
    id: 'e_dir_h3',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Auf einem englischen Kompass steht N, E, S, W. Wofür steht „E“?',
    options: ['East (Osten)', 'End (Ende)', 'Earth (Erde)', 'Edge (Kante)'],
    correctAnswer: 'East (Osten)',
    hint: 'North (Norden), East (?), South (Süden), West (Westen)!',
    explanation: 'N = North, E = East (Osten), S = South, W = West.',
  },

  // --- englisch_vokabeln ---
  {
    id: 'e_v_e1',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was bedeutet das englische Wort „puppy“ auf Deutsch?',
    options: ['Welpe (kleiner Hund)', 'Katze', 'Kaninchen', 'Pferd'],
    correctAnswer: 'Welpe (kleiner Hund)',
    hint: 'Genau wie unser kleiner Freund Wuschel!',
    explanation: 'Ein „puppy“ ist ein kleiner Hund bzw. Welpe.',
  },
  {
    id: 'e_v_e2',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'easy',
    kind: 'input',
    prompt: 'Übersetze ins Englische: „Apfel“ heißt auf Englisch ...',
    correctAnswer: 'apple',
    acceptedAnswers: ['apple', 'an apple'],
    placeholder: 'Englisches Wort...',
    hint: 'Beginnt mit „a“ und hat ein doppeltes p in der Mitte!',
    explanation: 'Apfel heißt auf Englisch „apple“.',
  },
  {
    id: 'e_v_e3',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welche Farbe ist „purple“?',
    options: ['Lila', 'Rosa', 'Braun', 'Grau'],
    correctAnswer: 'Lila',
    hint: 'So wie ein glitzernder Amethyst-Kristall!',
    explanation: 'purple bedeutet Lila / Violett.',
  },
  {
    id: 'e_v_m1',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie heißt „Bleistift“ auf Englisch?',
    options: ['pencil', 'ruler', 'rubber', 'desk'],
    correctAnswer: 'pencil',
    hint: 'In deinem „pencil case“ (Federmäppchen) steckt er drin!',
    explanation: 'pencil = Bleistift (ruler = Lineal, rubber = Radiergummi).',
  },
  {
    id: 'e_v_m2',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was ist ein „butterfly“?',
    options: ['Schmetterling', 'Marienkäfer', 'Biene', 'Vogel'],
    correctAnswer: 'Schmetterling',
    hint: 'Er hat bunte Flügel und fliegt über Blumenwiesen.',
    explanation: 'butterfly heißt auf Deutsch Schmetterling.',
  },
  {
    id: 'e_v_m3',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was bedeutet „trousers“ (oder „pants“)?',
    options: ['Hose', 'Jacke', 'Schuhe', 'Mütze'],
    correctAnswer: 'Hose',
    hint: 'Ein Kleidungsstück für die Beine!',
    explanation: 'trousers (britisches Englisch) / pants bedeutet Hose.',
  },
  {
    id: 'e_v_h1',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welches Wort passt NICHT in die Gruppe „food“ (Essen)?',
    options: ['wardrobe', 'cucumber', 'strawberry', 'sausage'],
    correctAnswer: 'wardrobe',
    hint: 'cucumber (Gurke), strawberry (Erdbeere), sausage (Wurst) – was ist ein Möbelstück?',
    explanation: 'wardrobe ist der Kleiderschrank – die anderen drei sind Lebensmittel!',
  },
  {
    id: 'e_v_h2',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was ist ein „squirrel“ im Wald?',
    options: ['Ein Eichhörnchen', 'Ein Igel', 'Eine Eule', 'Ein Fuchs'],
    correctAnswer: 'Ein Eichhörnchen',
    hint: 'Es hat einen buschigen Schwanz und sammelt Nüsse!',
    explanation: 'squirrel = Eichhörnchen (hedgehog = Igel, owl = Eule, fox = Fuchs).',
  },
  {
    id: 'e_v_h3',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'hard',
    kind: 'input',
    prompt: 'Wie heißt „Bibliothek“ auf Englisch? (Tipp: l_br_ry)',
    correctAnswer: 'library',
    acceptedAnswers: ['library'],
    placeholder: 'Englisches Wort...',
    hint: 'Dort gibt es ganz viele books!',
    explanation: 'Bibliothek heißt auf Englisch „library“.',
  },

  // --- englisch_saetze ---
  {
    id: 'e_s_e1',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Jemand fragt dich: „How old are you?“ – Was ist die passende Antwort?',
    options: ['I am ten years old.', 'My name is Tom.', 'I live in Berlin.', 'Yes, I like pizza.'],
    correctAnswer: 'I am ten years old.',
    hint: '„old“ klingt fast wie das deutsche Wort „alt“!',
    explanation: '„How old are you?“ bedeutet „Wie alt bist du?“.',
  },
  {
    id: 'e_s_e2',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was antwortest du höflich, wenn jemand „Thank you!“ sagt?',
    options: ['You are welcome!', 'Good night!', 'See you yesterday!', 'Excuse me!'],
    correctAnswer: 'You are welcome!',
    hint: 'Das bedeutet „Gern geschehen!“.',
    explanation: 'Auf „Thank you!“ antwortet man mit „You are welcome!“.',
  },
  {
    id: 'e_s_e3',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welcher Satz bedeutet „Ich habe einen kleinen Hund“?',
    options: [
      'I have got a little dog.',
      'I am a little dog.',
      'My dog is blue.',
      'Do you like dogs?',
    ],
    correctAnswer: 'I have got a little dog.',
    hint: '„haben“ heißt auf Englisch „have got“.',
    explanation: '„I have got a little dog.“ = „Ich habe einen kleinen Hund.“',
  },
  {
    id: 'e_s_m1',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie spät ist es bei „It is half past three“?',
    options: [
      '15:30 Uhr (halb vier)',
      '14:30 Uhr (halb drei)',
      '15:15 Uhr (Viertel nach drei)',
      '15:00 Uhr (drei Uhr)',
    ],
    correctAnswer: '15:30 Uhr (halb vier)',
    hint: '„half past three“ heißt wörtlich „eine halbe Stunde NACH drei“!',
    explanation: 'half past three = 3:30 bzw. 15:30 Uhr (auf Deutsch halb vier).',
  },
  {
    id: 'e_s_m2',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welches Wort fehlt: „She ___ got a red bike.“?',
    options: ['has', 'have', 'am', 'are'],
    correctAnswer: 'has',
    hint: 'He, she, it – das „s“ muss mit! Aus „have“ wird „has“!',
    explanation: 'Bei he/she/it benutzt man „has got“: She has got a red bike.',
  },
  {
    id: 'e_s_m3',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie spät ist es bei „It is a quarter to eight“?',
    options: ['07:45 Uhr (Viertel vor acht)', '08:15 Uhr (Viertel nach acht)', '08:30 Uhr', '07:15 Uhr'],
    correctAnswer: '07:45 Uhr (Viertel vor acht)',
    hint: '„quarter to“ bedeutet „Viertel VOR“!',
    explanation: 'a quarter to eight = 15 Minuten vor 8 Uhr = 07:45 Uhr.',
  },
  {
    id: 'e_s_h1',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welche Frage passt zur Antwort: „Yes, I can swim very fast!“?',
    options: [
      'Can you swim?',
      'Are you swimming now?',
      'Have you got a swim?',
      'Where do you swim?',
    ],
    correctAnswer: 'Can you swim?',
    hint: 'Die Antwort startet mit „Yes, I can ...“!',
    explanation: 'Auf „Can you ...?“ antwortet man mit „Yes, I can“ oder „No, I can’t“.',
  },
  {
    id: 'e_s_h2',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welcher englische Satz ist grammatikalisch RICHTIG?',
    options: [
      'My friend likes playing football.',
      'My friend like playing football.',
      'My friend are playing football.',
      'My friend liking football.',
    ],
    correctAnswer: 'My friend likes playing football.',
    hint: '„My friend“ ist Einzahl (he/she) → He, she, it, das s muss mit!',
    explanation: 'In der 3. Person Einzahl bekommt das Verb ein -s: My friend likes...',
  },
  {
    id: 'e_s_h3',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was bedeutet „There are three books on the desk“?',
    options: [
      'Da liegen drei Bücher auf dem Schreibtisch.',
      'Sie haben drei Bücher im Rucksack.',
      'Drei Kinder lesen unter dem Tisch.',
      'Hier sind dreizehn Bücher auf dem Stuhl.',
    ],
    correctAnswer: 'Da liegen drei Bücher auf dem Schreibtisch.',
    hint: '„There are“ = Es gibt / Da sind · „on the desk“ = auf dem Schreibtisch!',
    explanation: 'There are three books on the desk = Auf dem Schreibtisch liegen drei Bücher.',
  },

  // --- englisch_zahlen ---
  {
    id: 'e_z_e1',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'easy',
    kind: 'input',
    prompt: 'Wie heißt die Zahl 12 auf Englisch?',
    correctAnswer: 'twelve',
    acceptedAnswers: ['twelve'],
    placeholder: 'Englische Zahl...',
    hint: 'Eleven (11), ... (12), thirteen (13)!',
    explanation: 'Die Zahl 12 heißt auf Englisch „twelve“.',
  },
  {
    id: 'e_z_e2',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welcher Wochentag kommt direkt nach „Wednesday“?',
    options: ['Thursday', 'Tuesday', 'Friday', 'Monday'],
    correctAnswer: 'Thursday',
    hint: 'Wednesday ist Mittwoch – wie heißt der Donnerstag?',
    explanation: 'Monday, Tuesday, Wednesday, Thursday (Donnerstag), Friday!',
  },
  {
    id: 'e_z_e3',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was bedeutet „It is sunny today“?',
    options: ['Heute ist es sonnig.', 'Heute regnet es.', 'Heute schneit es.', 'Heute ist es windig.'],
    correctAnswer: 'Heute ist es sonnig.',
    hint: '„sun“ = Sonne!',
    explanation: 'sunny = sonnig.',
  },
  {
    id: 'e_z_m1',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welche Zahl ist „forty-seven“?',
    options: ['47', '74', '14', '57'],
    correctAnswer: '47',
    hint: 'Erst die Zehner (forty = 40), dann die Einer (seven = 7)!',
    explanation: 'forty (40) + seven (7) = 47.',
  },
  {
    id: 'e_z_m2',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie heißt die Jahreszeit „Herbst“ auf Englisch?',
    options: ['autumn', 'spring', 'summer', 'winter'],
    correctAnswer: 'autumn',
    hint: 'Frühling heißt spring – welche Jahreszeit bleibt übrig?',
    explanation: 'autumn (oder fall) bedeutet Herbst.',
  },
  {
    id: 'e_z_m3',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was bedeutet „It is foggy and chilly“?',
    options: ['Es ist neblig und kühl.', 'Es ist heiß und trocken.', 'Es gewittert stark.', 'Es ist warm und sonnig.'],
    correctAnswer: 'Es ist neblig und kühl.',
    hint: '„fog“ = Nebel · „chilly“ = frisch/kühl!',
    explanation: 'foggy = neblig, chilly = kühl.',
  },
  {
    id: 'e_z_h1',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welche englische Zahl ergibt die Summe aus „thirty-five“ und „forty-eight“?',
    options: ['eighty-three (83)', 'seventy-three (73)', 'ninety-three (93)', 'eighty-two (82)'],
    correctAnswer: 'eighty-three (83)',
    hint: '35 + 48 = ?',
    explanation: '35 + 48 = 83 = eighty-three!',
  },
  {
    id: 'e_z_h2',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welcher Monat ist der „eighth month“ (8. Monat) des Jahres?',
    options: ['August', 'October', 'July', 'September'],
    correctAnswer: 'August',
    hint: 'Zähle auf Englisch: January (1), February (2), ..., August (8)!',
    explanation: 'August ist der 8. Monat im Jahr.',
  },
  {
    id: 'e_z_h3',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie schreibt man die Zahl 90 auf Englisch richtig?',
    options: ['ninety', 'ninty', 'nineteen', 'ninethy'],
    correctAnswer: 'ninety',
    hint: 'nine + ty (mit „e“!) – nineteen ist 19!',
    explanation: '90 schreibt man „ninety“ (mit e).',
  },

  // =========================================================================
  // SACHUNTERRICHT
  // =========================================================================
  // --- sach_deutschland ---
  {
    id: 's_d_e1',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wie viele Bundesländer hat Deutschland?',
    options: ['16', '12', '14', '18'],
    correctAnswer: '16',
    hint: 'Dazu gehören auch die drei Stadtstaaten Berlin, Hamburg und Bremen.',
    explanation: 'Deutschland besteht aus genau 16 Bundesländern.',
  },
  {
    id: 's_d_e2',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'In welcher Himmelsrichtung geht die Sonne morgens auf?',
    options: ['Im Osten', 'Im Westen', 'Im Norden', 'Im Süden'],
    correctAnswer: 'Im Osten',
    hint: 'Merksatz: Im Osten geht die Sonne auf, im Süden nimmt sie ihren Lauf...',
    explanation: 'Die Sonne geht im Osten auf und im Westen unter.',
  },
  {
    id: 's_d_e3',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wie heißt die Hauptstadt von Deutschland?',
    options: ['Berlin', 'München', 'Frankfurt', 'Hamburg'],
    correctAnswer: 'Berlin',
    hint: 'Dort steht das Brandenburger Tor!',
    explanation: 'Berlin ist die Hauptstadt der Bundesrepublik Deutschland.',
  },
  {
    id: 's_d_m1',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie heißt die Hauptstadt von Bayern?',
    options: ['München', 'Nürnberg', 'Stuttgart', 'Augsburg'],
    correctAnswer: 'München',
    hint: 'Die Stadt liegt an der Isar.',
    explanation: 'München ist die Landeshauptstadt von Bayern.',
  },
  {
    id: 's_d_m2',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welches Land ist KEIN direktes Nachbarland von Deutschland?',
    options: ['Spanien', 'Frankreich', 'Polen', 'Dänemark'],
    correctAnswer: 'Spanien',
    hint: 'Zwischen Deutschland und diesem Land liegt noch Frankreich!',
    explanation: 'Deutschland hat 9 Nachbarländer – Spanien grenzt nicht an Deutschland.',
  },
  {
    id: 's_d_m3',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welcher große Fluss fließt durch Köln und Düsseldorf in Richtung Nordsee?',
    options: ['Der Rhein', 'Die Donau', 'Die Isar', 'Die Spree'],
    correctAnswer: 'Der Rhein',
    hint: 'Er ist der längste Fluss, der durch Deutschland fließt!',
    explanation: 'Der Rhein fließt durch Köln und Düsseldorf und mündet in die Nordsee.',
  },
  {
    id: 's_d_h1',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie heißt der höchste Berg Deutschlands (2.962 m in den Alpen)?',
    options: ['Die Zugspitze', 'Der Brocken', 'Der Feldberg', 'Der Watzmann'],
    correctAnswer: 'Die Zugspitze',
    hint: 'Er liegt ganz im Süden von Bayern an der Grenze zu Österreich!',
    explanation: 'Die Zugspitze ist mit 2.962 m der höchste Berg in Deutschland.',
  },
  {
    id: 's_d_h2',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wofür steht auf einer Landkarte die „Legende“?',
    options: [
      'Sie erklärt die Zeichen, Symbole und Farben auf der Karte.',
      'Sie erzählt eine alte Rittergeschichte.',
      'Sie zeigt nur das Wetter von morgen.',
      'Sie misst die Temperatur.',
    ],
    correctAnswer: 'Sie erklärt die Zeichen, Symbole und Farben auf der Karte.',
    hint: 'In der Legende steht z. B., welche Farbe für Berge oder Flüsse steht!',
    explanation: 'Die Kartenlegende erklärt alle Kartenzeichen, Farben und den Maßstab.',
  },
  {
    id: 's_d_h3',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welche beiden Meere grenzen im Norden an Deutschland?',
    options: ['Nordsee und Ostsee', 'Mittelmeer und Nordsee', 'Atlantik und Schwarzes Meer', 'Ostsee und Adria'],
    correctAnswer: 'Nordsee und Ostsee',
    hint: 'Schleswig-Holstein liegt genau zwischen diesen beiden Meeren!',
    explanation: 'Im Norden grenzt Deutschland an die Nordsee und die Ostsee.',
  },

  // --- sach_natur ---
  {
    id: 's_n_e1',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'easy',
    kind: 'boolean',
    prompt: 'Stimmt das? Die Erde dreht sich in etwa 24 Stunden einmal um ihre eigene Achse.',
    options: ['Richtig', 'Falsch'],
    correctAnswer: 'Richtig',
    hint: 'Genau deshalb wechseln sich bei uns Tag und Nacht ab!',
    explanation: 'Richtig! Eine Drehung der Erde dauert 24 Stunden – einen ganzen Tag.',
  },
  {
    id: 's_n_e2',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welcher Gegenstand leitet elektrischen Strom?',
    options: ['Ein Nagel aus Eisen', 'Ein Radiergummi', 'Ein Stück Holz', 'Ein Plastiklöffel'],
    correctAnswer: 'Ein Nagel aus Eisen',
    hint: 'Metalle sind gute elektrische Leiter!',
    explanation: 'Eisen ist ein Metall und leitet Strom. Gummi, Holz und Plastik sind Nichtleiter.',
  },
  {
    id: 's_n_e3',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welcher Baum behält seine grünen Nadeln auch im Winter?',
    options: ['Die Fichte', 'Die Eiche', 'Die Buche', 'Die Birke'],
    correctAnswer: 'Die Fichte',
    hint: 'Ein typischer Weihnachtsbaum!',
    explanation: 'Die Fichte ist ein immergrüner Nadelbaum; Eiche, Buche und Birke sind Laubbäume.',
  },
  {
    id: 's_n_m1',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was passiert im Wasserkreislauf, wenn die Sonne Wasser aus Seen erwärmt?',
    options: [
      'Das Wasser verdunstet und steigt als Wasserdampf auf.',
      'Das Wasser gefriert sofort zu Eis.',
      'Das Wasser verschwindet für immer.',
      'Das Wasser wird zu Sand.',
    ],
    correctAnswer: 'Das Wasser verdunstet und steigt als Wasserdampf auf.',
    hint: 'So entstehen oben am Himmel neue Wolken!',
    explanation: 'Durch Sonnenwärme verdunstet Wasser, steigt auf, kühlt ab und bildet Wolken.',
  },
  {
    id: 's_n_m2',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welcher ist der größte Planet unseres Sonnensystems?',
    options: ['Jupiter', 'Mars', 'Venus', 'Merkur'],
    correctAnswer: 'Jupiter',
    hint: 'Er ist ein riesiger Gasplanet mit einem großen roten Fleck!',
    explanation: 'Jupiter ist mit Abstand der größte Planet in unserem Sonnensystem.',
  },
  {
    id: 's_n_m3',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wann leuchtet eine Glühbirne in einem einfachen Stromkreis mit Batterie?',
    options: [
      'Nur wenn der Stromkreis komplett geschlossen ist.',
      'Auch wenn ein Kabel in der Luft hängt.',
      'Wenn man nur den Pluspol berührt.',
      'Wenn ein Holzlöffel dazwischen liegt.',
    ],
    correctAnswer: 'Nur wenn der Stromkreis komplett geschlossen ist.',
    hint: 'Der Strom muss im Kreis vom einen Pol zum anderen fließen können!',
    explanation: 'Nur in einem geschlossenen Stromkreis aus Leitern kann Strom fließen.',
  },
  {
    id: 's_n_h1',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie nennt man es im Wasserkreislauf, wenn unsichtbarer Wasserdampf oben in der kalten Luft wieder zu kleinen Wassertröpfchen (Wolken) wird?',
    options: ['Kondensieren', 'Verdunsten', 'Versickern', 'Schmelzen'],
    correctAnswer: 'Kondensieren',
    hint: 'Das passiert auch an einer kalten Fensterscheibe, wenn sie beschlägt!',
    explanation: 'Wenn Wasserdampf abkühlt und wieder flüssig wird, nennt man das Kondensieren.',
  },
  {
    id: 's_n_h2',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Warum haben wir auf der Erde vier verschiedene Jahreszeiten?',
    options: [
      'Weil die Erdachse schräg steht, während die Erde um die Sonne kreist.',
      'Weil die Sonne im Winter ausgeschaltet wird.',
      'Weil der Mond die Sonne im Winter verdeckt.',
      'Weil die Erde im Sommer stehen bleibt.',
    ],
    correctAnswer: 'Weil die Erdachse schräg steht, während die Erde um die Sonne kreist.',
    hint: 'Im Sommer ist unsere Nordhalbkugel zur Sonne geneigt!',
    explanation: 'Durch die schräge Erdachse treffen die Sonnenstrahlen im Sommer steiler und länger auf uns als im Winter.',
  },
  {
    id: 's_n_h3',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welches wichtige Gas produzieren grüne Pflanzen und Bäume für uns Menschen zum Atmen?',
    options: ['Sauerstoff', 'Helium', 'Stickstoffdioxid', 'Wasserdampf'],
    correctAnswer: 'Sauerstoff',
    hint: 'Wälder nennt man deshalb auch „die grüne Lunge der Erde“!',
    explanation: 'Bei der Fotosynthese erzeugen Pflanzen lebenswichtigen Sauerstoff.',
  },

  // --- sach_verkehr ---
  {
    id: 's_v_e1',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welche Form hat das STOP-Schild im Straßenverkehr?',
    options: ['Achteckig (rot mit weißer Schrift)', 'Rund und blau', 'Dreieckig und gelb', 'Quadratisch und grün'],
    correctAnswer: 'Achteckig (rot mit weißer Schrift)',
    hint: 'Man erkennt es sogar von hinten oder wenn Schnee darauf liegt!',
    explanation: 'Das STOP-Schild ist als einziges Verkehrszeichen achteckig – hier musst du immer ganz anhalten.',
  },
  {
    id: 's_v_e2',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was musst du beim Fahrradfahren immer tragen, um deinen Kopf zu schützen?',
    options: ['Einen gut sitzenden Fahrradhelm', 'Eine Sonnenbrille', 'Kopfhörer mit Musik', 'Einen Schal über den Augen'],
    correctAnswer: 'Einen gut sitzenden Fahrradhelm',
    hint: 'Er schützt dein wichtigstes Körperteil bei einem Sturz!',
    explanation: 'Ein richtig eingestellter Helm schützt deinen Kopf im Straßenverkehr.',
  },
  {
    id: 's_v_e3',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was bedeutet ein rundes, blaues Schild mit einem weißen Fahrrad darauf?',
    options: ['Hier ist ein Radweg (du musst ihn benutzen).', 'Hier sind Fahrräder verboten.', 'Hier ist ein Spielplatz.', 'Hier dürfen nur Autos parken.'],
    correctAnswer: 'Hier ist ein Radweg (du musst ihn benutzen).',
    hint: 'Runde blaue Schilder sind Gebotsschilder!',
    explanation: 'Das blaue Fahrrad-Schild zeigt einen benutzungspflichtigen Radweg an.',
  },
  {
    id: 's_v_m1',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was bedeutet bei der Fahrradprüfung die Regel „Rechts vor Links“ an einer Kreuzung ohne Schilder?',
    options: [
      'Wer von rechts kommt, darf zuerst fahren.',
      'Wer schneller fährt, darf zuerst fahren.',
      'Autos dürfen immer vor Fahrrädern fahren.',
      'Wer von links kommt, hat immer Vorfahrt.',
    ],
    correctAnswer: 'Wer von rechts kommt, darf zuerst fahren.',
    hint: 'Schau an jeder gleichberechtigten Kreuzung zuerst nach rechts!',
    explanation: 'Ohne Ampel oder Vorfahrtsschilder hat immer Vorfahrt, wer von rechts kommt.',
  },
  {
    id: 's_v_m2',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was machst du beim Linksabbiegen mit dem Fahrrad zuerst?',
    options: [
      'Umschauen (Schulterblick) und Handzeichen nach links geben',
      'Sofort nach links ziehen ohne zu schauen',
      'Klingeln und schneller treten',
      'Einfach bremsen und absteigen mitten auf der Straße',
    ],
    correctAnswer: 'Umschauen (Schulterblick) und Handzeichen nach links geben',
    hint: 'Erst schauen, dann Zeichen geben, dann einordnen und nochmal umschauen!',
    explanation: 'Der Schulterblick und das deutliche Handzeichen schützen dich vor Fahrzeugen hinter dir.',
  },
  {
    id: 's_v_m3',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welche Farbe hat der Reflektor (Rückstrahler) ganz VORNE am Fahrrad?',
    options: ['Weiß', 'Rot', 'Grün', 'Blau'],
    correctAnswer: 'Weiß',
    hint: 'Hinten leuchtet es rot, vorne strahlt es weiß!',
    explanation: 'Ein verkehrssicheres Fahrrad hat vorne einen weißen Scheinwerfer + weißen Reflektor und hinten ein rotes Rücklicht + roten Reflektor.',
  },
  {
    id: 's_v_h1',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Du fährst mit dem Fahrrad neben einem LKW, der rechts abbiegen möchte. Was ist der „Tote Winkel“?',
    options: [
      'Der Bereich neben dem LKW, den der Fahrer auch in den Spiegeln nicht sehen kann.',
      'Eine besonders enge Kurve im Wald.',
      'Ein Parkplatz für LKWs.',
      'Das Licht hinten am Anhänger.',
    ],
    correctAnswer: 'Der Bereich neben dem LKW, den der Fahrer auch in den Spiegeln nicht sehen kann.',
    hint: 'Deshalb immer hinter dem LKW warten und Blickkontakt suchen!',
    explanation: 'Im Toten Winkel kann der LKW-Fahrer dich nicht sehen – halte immer sicher Abstand hinter dem LKW!',
  },
  {
    id: 's_v_h2',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was bedeutet ein auf der Spitze stehendes gelbes Quadrat mit weißem Rand (Spiegelei-Schild)?',
    options: ['Vorfahrtstraße (du hast Vorfahrt!)', 'Vorfahrt gewähren', 'Sackgasse', 'Spielstraße'],
    correctAnswer: 'Vorfahrtstraße (du hast Vorfahrt!)',
    hint: 'Es wird oft „Spiegelei“ genannt!',
    explanation: 'Das gelbe Rautenschild zeigt eine Vorfahrtstraße an.',
  },
  {
    id: 's_v_h3',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie viele voneinander unabhängige Bremsen braucht ein verkehrssicheres Fahrrad mindestens?',
    options: ['2 Bremsen (Vorder- und Hinterradbremse)', '1 Bremse reicht', '3 Bremsen', 'Keine, man bremst mit den Füßen'],
    correctAnswer: '2 Bremsen (Vorder- und Hinterradbremse)',
    hint: 'Falls eine Bremse ausfällt, muss die zweite dich noch sicher anhalten!',
    explanation: 'Jedes verkehrssichere Fahrrad braucht zwei unabhängig funktionierende Bremsen.',
  },

  // --- sach_koerper ---
  {
    id: 's_k_e1',
    subjectId: 'sachunterricht',
    topicId: 'sach_koerper',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welcher Nährstoff in Obst und Gemüse hilft deinem Körper besonders, gesund gegen Erkältungen zu bleiben?',
    options: ['Vitamine', 'Zucker', 'Salz', 'Kohlensäure'],
    correctAnswer: 'Vitamine',
    hint: 'Zum Beispiel Vitamin C in Orangen, Äpfeln und Paprika!',
    explanation: 'Vitamine stärken dein Immunsystem und halten dich fit.',
  },
  {
    id: 's_k_e2',
    subjectId: 'sachunterricht',
    topicId: 'sach_koerper',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welches Organ pumpt ununterbrochen Blut durch deinen ganzen Körper?',
    options: ['Das Herz', 'Der Magen', 'Die Lunge', 'Das Ohr'],
    correctAnswer: 'Das Herz',
    hint: 'Du kannst es auf der linken Brustseite schlagen fühlen!',
    explanation: 'Das Herz ist ein starker Muskel, der dein Blut durch den Körper pumpt.',
  },
  {
    id: 's_k_e3',
    subjectId: 'sachunterricht',
    topicId: 'sach_koerper',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was solltest du am Tag am meisten trinken, damit dein Körper gut arbeiten kann?',
    options: ['Wasser oder ungesüßten Tee', 'Limonade', 'Energydrinks', 'Eistee mit viel Zucker'],
    correctAnswer: 'Wasser oder ungesüßten Tee',
    hint: 'Es steht ganz unten in der Ernährungspyramide!',
    explanation: 'Wasser löscht den Durst am besten und enthält keinen Zucker.',
  },
  {
    id: 's_k_m1',
    subjectId: 'sachunterricht',
    topicId: 'sach_koerper',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welcher Knochen schützt dein Gehirn wie ein natürlicher Helm?',
    options: ['Der Schädel', 'Der Brustkorb', 'Der Oberschenkelknochen', 'Das Schulterblatt'],
    correctAnswer: 'Der Schädel',
    hint: 'Er sitzt ganz oben auf der Wirbelsäule!',
    explanation: 'Der feste Schädelknochen umschließt und schützt das empfindliche Gehirn.',
  },
  {
    id: 's_k_m2',
    subjectId: 'sachunterricht',
    topicId: 'sach_koerper',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welches ist das größte Sinnesorgan des Menschen?',
    options: ['Die Haut', 'Das Auge', 'Die Nase', 'Die Zunge'],
    correctAnswer: 'Die Haut',
    hint: 'Sie bedeckt deinen gesamten Körper und spürt Wärme, Kälte und Berührungen!',
    explanation: 'Die Haut ist das größte Organ unseres Körpers und unser Tast- und Temperatur-Sinn.',
  },
  {
    id: 's_k_m3',
    subjectId: 'sachunterricht',
    topicId: 'sach_koerper',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welche Aufgabe hat die Lunge beim Atmen?',
    options: [
      'Sie nimmt Sauerstoff aus der Luft auf und gibt verbrauchte Luft wieder ab.',
      'Sie verdaut das Mittagessen.',
      'Sie bewegt die Arme.',
      'Sie bildet Haare und Nägel.',
    ],
    correctAnswer: 'Sie nimmt Sauerstoff aus der Luft auf und gibt verbrauchte Luft wieder ab.',
    hint: 'Beim Einatmen hebt sich dein Brustkorb!',
    explanation: 'In der Lunge gelangt frischer Sauerstoff ins Blut und Kohlenstoffdioxid wird ausgeatmet.',
  },
  {
    id: 's_k_h1',
    subjectId: 'sachunterricht',
    topicId: 'sach_koerper',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was verbindet im menschlichen Körper die Knochen beweglich miteinander (z. B. am Knie oder Ellbogen)?',
    options: ['Die Gelenke', 'Die Zähne', 'Die Rippen', 'Die Lungenflügel'],
    correctAnswer: 'Die Gelenke',
    hint: 'Es gibt Scharniergelenke (Knie) und Kugelgelenke (Schulter)!',
    explanation: 'Gelenke machen unser Skelett beweglich, damit wir laufen, greifen und springen können.',
  },
  {
    id: 's_k_h2',
    subjectId: 'sachunterricht',
    topicId: 'sach_koerper',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'In welcher Reihenfolge wandert deine Nahrung durch den Körper?',
    options: [
      'Mund → Speiseröhre → Magen → Darm',
      'Mund → Lunge → Herz → Magen',
      'Mund → Darm → Magen → Speiseröhre',
      'Nase → Magen → Speiseröhre → Darm',
    ],
    correctAnswer: 'Mund → Speiseröhre → Magen → Darm',
    hint: 'Erst kauen, dann schlucken, dann in den Magen!',
    explanation: 'Die Verdauung beginnt im Mund, geht über die Speiseröhre in den Magen und weiter in den Darm.',
  },
  {
    id: 's_k_h3',
    subjectId: 'sachunterricht',
    topicId: 'sach_koerper',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Warum ist die Wirbelsäule nicht ein einziger gerader Stab, sondern leicht S-förmig aus vielen Wirbeln aufgebaut?',
    options: [
      'Sie federt Stöße beim Laufen und Springen ab und macht den Rücken beweglich.',
      'Damit man nicht nach vorne sehen kann.',
      'Weil sie sonst zu leicht wäre.',
      'Sie bewegt sich gar nicht.',
    ],
    correctAnswer: 'Sie federt Stöße beim Laufen und Springen ab und macht den Rücken beweglich.',
    hint: 'Zwischen den Wirbeln liegen federnde Bandscheiben!',
    explanation: 'Die S-Form und die einzelnen Wirbel federn Erschütterungen ab und lassen uns bücken und drehen.',
  },

  // =========================================================================
  // RELIGION
  // =========================================================================
  // --- religion_feste ---
  {
    id: 'r_f_e1',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welches christliche Fest erinnert daran, dass Sankt Martin seinen Mantel mit einem frierenden Bettler teilte?',
    options: ['Martinstag (11. November)', 'Ostern', 'Pfingsten', 'Himmelfahrt'],
    correctAnswer: 'Martinstag (11. November)',
    hint: 'An diesem Abend ziehen viele Kinder mit bunten Laternen durch die Straßen!',
    explanation: 'Am Martinstag feiern wir das Teilen und Helfen nach dem Vorbild von Sankt Martin.',
  },
  {
    id: 'r_f_e2',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wofür bedanken sich Menschen beim Erntedankfest im Herbst?',
    options: [
      'Für Essen, Obst, Gemüse und die Gaben der Natur',
      'Für den ersten Schnee',
      'Für den Beginn der Sommerferien',
      'Für neue Spielsachen',
    ],
    correctAnswer: 'Für Essen, Obst, Gemüse und die Gaben der Natur',
    hint: 'Schau dir die beiden Wörter im Namen an: „Ernte“ und „Dank“!',
    explanation: 'Beim Erntedankfest danken Menschen für die reiche Ernte und die Schöpfung.',
  },
  {
    id: 'r_f_e3',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was feiern Christinnen und Christen an Weihnachten?',
    options: ['Die Geburt von Jesus', 'Den Beginn des Sommers', 'Den ersten Schultag', 'Das Ende des Herbstes'],
    correctAnswer: 'Die Geburt von Jesus',
    hint: 'Denke an die Krippe in Bethlehem!',
    explanation: 'An Weihnachten feiern Christen die Geburt von Jesus Christus.',
  },
  {
    id: 'r_f_m1',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie heißt das Gotteshaus im Judentum?',
    options: ['Synagoge', 'Moschee', 'Kirche', 'Pagode'],
    correctAnswer: 'Synagoge',
    hint: 'Im Christentum ist es die Kirche, im Islam die Moschee, und im Judentum...',
    explanation: 'Jüdinnen und Juden versammeln sich zum Gebet und Lesen der Tora in der Synagoge.',
  },
  {
    id: 'r_f_m2',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie heißt das heilige Buch im Islam?',
    options: ['Der Koran', 'Die Tora', 'Die Bibel', 'Die Veden'],
    correctAnswer: 'Der Koran',
    hint: 'In der Moschee wird aus diesem Buch auf Arabisch gelesen.',
    explanation: 'Der Koran ist die heilige Schrift der Musliminnen und Muslime.',
  },
  {
    id: 'r_f_m3',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wie heißt der besondere Ruhetag im Judentum, der am Freitagabend beginnt?',
    options: ['Schabbat', 'Advent', 'Ramadan', 'Ostern'],
    correctAnswer: 'Schabbat',
    hint: 'An diesem Tag wird nicht gearbeitet, sondern gemeinsam mit der Familie gefeiert!',
    explanation: 'Der Schabbat ist der wöchentliche Ruhe- und Feiertag im Judentum.',
  },
  {
    id: 'r_f_h1',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welches fröhliche Fest feiern Muslime am Ende des Fastenmonats Ramadan?',
    options: ['Das Zuckerfest (Fest des Fastenbrechens)', 'Chanukka', 'Pfingsten', 'Erntedank'],
    correctAnswer: 'Das Zuckerfest (Fest des Fastenbrechens)',
    hint: 'Kinder bekommen dabei oft Süßigkeiten und Geschenke!',
    explanation: 'Am Ende des Ramadan feiern Muslime das Fest des Fastenbrechens (Eid al-Fitr / Zuckerfest).',
  },
  {
    id: 'r_f_h2',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie heißt das jüdische Lichterfest, bei dem 8 Tage lang Kerzen am neunarmigen Leuchter angezündet werden?',
    options: ['Chanukka', 'Pessach', 'Pfingsten', 'Nikolaus'],
    correctAnswer: 'Chanukka',
    hint: 'Es wird im Winter gefeiert und erinnert an das Öl-Wunder im Tempel!',
    explanation: 'Chanukka ist das jüdische Lichterfest mit der Chanukkia.',
  },
  {
    id: 'r_f_h3',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Warum nennen Fachleute Judentum, Christentum und Islam zusammen „abrahamitische Religionen“?',
    options: [
      'Weil alle drei sich auf den gemeinsamen Stammvater Abraham berufen und an einen Gott glauben.',
      'Weil sie alle in Deutschland entstanden sind.',
      'Weil sie genau dieselben Feiertage am selben Datum haben.',
      'Weil es nur eine einzige Sprache gibt.',
    ],
    correctAnswer: 'Weil alle drei sich auf den gemeinsamen Stammvater Abraham berufen und an einen Gott glauben.',
    hint: 'Schau auf den Namen im Wort: „Abraham“!',
    explanation: 'Alle drei Weltreligionen glauben an einen einzigen Gott und sehen Abraham als wichtiges Vorbild im Glauben.',
  },

  // --- religion_geschichten ---
  {
    id: 'r_g_e1',
    subjectId: 'religion',
    topicId: 'religion_geschichten',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Welches bunte Zeichen erscheint am Himmel am Ende der Geschichte von der Arche Noah?',
    options: ['Ein Regenbogen', 'Eine Sternschnuppe', 'Ein Blitz', 'Ein Nordlicht'],
    correctAnswer: 'Ein Regenbogen',
    hint: 'Er hat viele Farben und gilt als Zeichen des Friedens und der Hoffnung!',
    explanation: 'Der Regenbogen steht als Zeichen der Hoffnung und des Bundes mit der Erde.',
  },
  {
    id: 'r_g_e2',
    subjectId: 'religion',
    topicId: 'religion_geschichten',
    difficulty: 'easy',
    kind: 'boolean',
    prompt: 'Stimmt das? In der Geschichte von David und Goliath war David viel kleiner als Goliath, aber mutig und klug.',
    options: ['Richtig', 'Falsch'],
    correctAnswer: 'Richtig',
    hint: 'Es kommt nicht immer nur auf Körpergröße oder Stärke an!',
    explanation: 'Richtig! David war ein junger Hirte, der mit Mut und Vertrauen eine große Aufgabe meisterte.',
  },
  {
    id: 'r_g_e3',
    subjectId: 'religion',
    topicId: 'religion_geschichten',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Warum kletterte der Zöllner Zachäus in Jericho auf einen Maulbeerfeigenbaum?',
    options: [
      'Weil er klein war und Jesus in der Menschenmenge sehen wollte.',
      'Weil er Obst pflücken wollte.',
      'Weil er sich vor einem Löwen versteckte.',
      'Weil er dort sein Haus gebaut hatte.',
    ],
    correctAnswer: 'Weil er klein war und Jesus in der Menschenmenge sehen wollte.',
    hint: 'Jesus sah ihn oben im Baum und lud sich selbst bei ihm zu Hause ein!',
    explanation: 'Zachäus war klein und kletterte auf den Baum – danach änderte er sein Leben zum Guten.',
  },
  {
    id: 'r_g_m1',
    subjectId: 'religion',
    topicId: 'religion_geschichten',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was tut der barmherzige Samariter in dem berühmten Gleichnis von Jesus?',
    options: [
      'Er hält an, versorgt den verletzten Mann und bringt ihn in Sicherheit.',
      'Er geht schnell weiter, weil er keine Zeit hat.',
      'Er nimmt das Geld des Verletzten mit.',
      'Er baut ein großes Boot.',
    ],
    correctAnswer: 'Er hält an, versorgt den verletzten Mann und bringt ihn in Sicherheit.',
    hint: 'Die Geschichte zeigt, was echte Nächstenliebe bedeutet!',
    explanation: 'Obwohl andere vorbeigingen, half der Samariter dem verletzten Fremden selbstlos.',
  },
  {
    id: 'r_g_m2',
    subjectId: 'religion',
    topicId: 'religion_geschichten',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was tut der gute Hirte im Gleichnis vom verlorenen Schaf, als eines von 100 Schafen fehlt?',
    options: [
      'Er lässt die 99 sicheren Schafe zurück und sucht das eine verlorene, bis er es findet.',
      'Er denkt, 99 Schafe sind genug, und geht schlafen.',
      'Er verkauft die anderen Schafe.',
      'Er baut eine höhere Mauer.',
    ],
    correctAnswer: 'Er lässt die 99 sicheren Schafe zurück und sucht das eine verlorene, bis er es findet.',
    hint: 'Jedes einzelne Wesen ist wertvoll!',
    explanation: 'Das Gleichnis zeigt: Niemand wird vergessen, jeder Einzelne ist wichtig.',
  },
  {
    id: 'r_g_m3',
    subjectId: 'religion',
    topicId: 'religion_geschichten',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Wer führte laut dem Alten Testament das Volk Israel aus der Sklaverei in Ägypten in die Freiheit?',
    options: ['Mose', 'Zachäus', 'Petrus', 'Paulus'],
    correctAnswer: 'Mose',
    hint: 'Er bekam später am Berg Sinai auch die Zehn Gebote!',
    explanation: 'Mose führte die Israeliten aus Ägypten heraus.',
  },
  {
    id: 'r_g_h1',
    subjectId: 'religion',
    topicId: 'religion_geschichten',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Warum war die Tat von Zachäus nach dem Besuch von Jesus so besonders?',
    options: [
      'Er gab den Armen die Hälfte seines Besitzes und zahlte allen, die er betrogen hatte, das Vierfache zurück.',
      'Er wurde der reichste König der Stadt.',
      'Er pflanzte 100 neue Bäume.',
      'Er reiste sofort mit einem Schiff weg.',
    ],
    correctAnswer: 'Er gab den Armen die Hälfte seines Besitzes und zahlte allen, die er betrogen hatte, das Vierfache zurück.',
    hint: 'Die Begegnung veränderte sein Herz und machte ihn gerecht und großzügig!',
    explanation: 'Zachäus machte seine Fehler wieder gut und teilte mit den Armen.',
  },
  {
    id: 'r_g_h2',
    subjectId: 'religion',
    topicId: 'religion_geschichten',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was ist ein „Gleichnis“ in der Bibel?',
    options: [
      'Eine bildhafte Geschichte aus dem Alltag, die eine tiefere Lebensweisheit erklärt.',
      'Eine Rechenaufgabe mit Gleichheitszeichen.',
      'Ein Gesetzbuch mit Paragrafen.',
      'Eine Landkarte von Jerusalem.',
    ],
    correctAnswer: 'Eine bildhafte Geschichte aus dem Alltag, die eine tiefere Lebensweisheit erklärt.',
    hint: 'Jesus erzählte oft Gleichnisse, damit alle Menschen ihn gut verstehen konnten!',
    explanation: 'Gleichnisse vergleichen wichtige Lebensfragen mit verständlichen Alltagsbildern.',
  },
  {
    id: 'r_g_h3',
    subjectId: 'religion',
    topicId: 'religion_geschichten',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wie heißen die beiden großen Teile der christlichen Bibel?',
    options: [
      'Altes Testament und Neues Testament',
      'Erstes Kapitel und Zweites Kapitel',
      'Buch der Lieder und Buch der Spiele',
      'Nord-Bibel und Süd-Bibel',
    ],
    correctAnswer: 'Altes Testament und Neues Testament',
    hint: 'Das Neue Testament beginnt mit dem Leben von Jesus!',
    explanation: 'Die Bibel besteht aus dem Alten Testament und dem Neuen Testament.',
  },

  // --- religion_werte ---
  {
    id: 'r_w_e1',
    subjectId: 'religion',
    topicId: 'religion_werte',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wie lautet die „Goldene Regel“, die in fast allen Weltreligionen vorkommt?',
    options: [
      'Behandle andere so, wie du selbst behandelt werden möchtest.',
      'Sammle so viel Gold wie möglich.',
      'Sei immer der Erste in der Schlange.',
      'Rede nur mit Menschen, die genau gleich sind wie du.',
    ],
    correctAnswer: 'Behandle andere so, wie du selbst behandelt werden möchtest.',
    hint: 'Sie hilft dabei, dass alle fair und freundlich miteinander umgehen!',
    explanation: 'Die Goldene Regel lädt zu Empathie und gegenseitigem Respekt ein.',
  },
  {
    id: 'r_w_e2',
    subjectId: 'religion',
    topicId: 'religion_werte',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Ein neues Kind in deiner Klasse steht in der Pause allein auf dem Schulhof. Was zeigt echte Freundschaft und Mut?',
    options: [
      'Hingehen, es begrüßen und fragen, ob es mitspielen möchte.',
      'Wegschauen und nichts sagen.',
      'Über das Kind tuscheln.',
      'Warten, bis die Pause vorbei ist.',
    ],
    correctAnswer: 'Hingehen, es begrüßen und fragen, ob es mitspielen möchte.',
    hint: 'Überlege, was du dir wünschen würdest, wenn du neu wärst!',
    explanation: 'Auf andere zuzugehen und niemanden auszugrenzen macht eine Klassengemeinschaft stark.',
  },
  {
    id: 'r_w_e3',
    subjectId: 'religion',
    topicId: 'religion_werte',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was hilft am besten, wenn zwei Freunde sich gestritten haben?',
    options: [
      'Zuhören, ehrlich über Gefühle sprechen und sich entschuldigen.',
      'Sich gegenseitig anschreien.',
      'Nie wieder miteinander reden.',
      'Andere Kinder gegen den Freund aufhetzen.',
    ],
    correctAnswer: 'Zuhören, ehrlich über Gefühle sprechen und sich entschuldigen.',
    hint: 'Eine gute Versöhnung beginnt mit Zuhören!',
    explanation: 'Ehrliche Gespräche und Verzeihen heilen einen Streit.',
  },
  {
    id: 'r_w_m1',
    subjectId: 'religion',
    topicId: 'religion_werte',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was versteht man unter „Zivilcourage“ im Alltag?',
    options: [
      'Mutig einzuschreiten oder Hilfe zu holen, wenn jemand ungerecht behandelt wird.',
      'Auf einen sehr hohen Baum zu klettern.',
      'Besonders laut zu schreien.',
      'Immer wegzulaufen, wenn es schwierig wird.',
    ],
    correctAnswer: 'Mutig einzuschreiten oder Hilfe zu holen, wenn jemand ungerecht behandelt wird.',
    hint: 'Courage ist das französische Wort für Mut!',
    explanation: 'Zivilcourage heißt, nicht wegzuschauen, sondern sich mutig für andere einzusetzen.',
  },
  {
    id: 'r_w_m2',
    subjectId: 'religion',
    topicId: 'religion_werte',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was bedeutet „Toleranz“ im Zusammenleben verschiedener Menschen?',
    options: [
      'Andere Meinungen, Kulturen und Glaubensrichtungen respektieren, auch wenn sie anders sind.',
      'Dass alle Menschen genau die gleiche Kleidung tragen müssen.',
      'Dass es überhaupt keine Regeln gibt.',
      'Dass man über andere lacht.',
    ],
    correctAnswer: 'Andere Meinungen, Kulturen und Glaubensrichtungen respektieren, auch wenn sie anders sind.',
    hint: 'Vielfalt macht unsere Welt bunt!',
    explanation: 'Toleranz bedeutet Respekt und Offenheit gegenüber Menschen, die anders leben oder glauben.',
  },
  {
    id: 'r_w_m3',
    subjectId: 'religion',
    topicId: 'religion_werte',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Warum sind „Ich-Botschaften“ (z. B. „Ich bin traurig, wenn ...“) beim Streiten hilfreicher als Vorwürfe?',
    options: [
      'Weil der andere besser versteht, wie es mir geht, ohne sich sofort angegriffen zu fühlen.',
      'Weil man damit immer recht behält.',
      'Weil sie kürzer sind.',
      'Weil der andere dann nichts mehr sagen darf.',
    ],
    correctAnswer: 'Weil der andere besser versteht, wie es mir geht, ohne sich sofort angegriffen zu fühlen.',
    hint: 'Bei Vorwürfen („Du machst immer...“) geht man oft auf Abwehr!',
    explanation: 'Ich-Botschaften öffnen die Tür für ein faires Gespräch und eine gute Lösung.',
  },
  {
    id: 'r_w_h1',
    subjectId: 'religion',
    topicId: 'religion_werte',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was ist der Unterschied zwischen „gleich“ und „gerecht“?',
    options: [
      'Gerecht bedeutet, dass jeder das bekommt, was er wirklich braucht – nicht immer exakt dasselbe.',
      'Es gibt gar keinen Unterschied.',
      'Gerecht bedeutet, dass der Größte alles bekommt.',
      'Gleich bedeutet, dass niemand etwas bekommt.',
    ],
    correctAnswer: 'Gerecht bedeutet, dass jeder das bekommt, was er wirklich braucht – nicht immer exakt dasselbe.',
    hint: 'Denke an drei verschieden große Kinder, die über einen Zaun schauen wollen!',
    explanation: 'Gerechtigkeit berücksichtigt die unterschiedlichen Bedürfnisse von Menschen.',
  },
  {
    id: 'r_w_h2',
    subjectId: 'religion',
    topicId: 'religion_werte',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welche der Zehn Gebote schützt besonders das Vertrauen zwischen Menschen?',
    options: [
      'Du sollst nicht lügen (kein falsches Zeugnis ablegen).',
      'Du sollst jeden Tag Sport machen.',
      'Du sollst immer um 6 Uhr aufstehen.',
      'Du sollst nur im Winter reisen.',
    ],
    correctAnswer: 'Du sollst nicht lügen (kein falsches Zeugnis ablegen).',
    hint: 'Ehrlichkeit ist die Grundlage von Vertrauen!',
    explanation: 'Nicht zu lügen und nicht schlecht über andere zu reden schützt das Vertrauen in einer Gemeinschaft.',
  },
  {
    id: 'r_w_h3',
    subjectId: 'religion',
    topicId: 'religion_werte',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was bedeutet „Empathie“?',
    options: [
      'Sich in die Gefühle und Lage eines anderen Menschen hineinversetzen zu können.',
      'Besonders schnell rechnen zu können.',
      'Nie traurig zu sein.',
      'Alleine zu spielen.',
    ],
    correctAnswer: 'Sich in die Gefühle und Lage eines anderen Menschen hineinversetzen zu können.',
    hint: 'Mitgefühl ist ein anderes schönes Wort dafür!',
    explanation: 'Empathie hilft uns zu spüren, wie es anderen geht, und liebevoll zu handeln.',
  },

  // --- religion_schoepfung ---
  {
    id: 'r_s_e1',
    subjectId: 'religion',
    topicId: 'religion_schoepfung',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Was bedeutet es, die „Schöpfung zu bewahren“?',
    options: [
      'Achtsam mit Natur, Tieren, Wasser und unserer Erde umzugehen.',
      'Möglichst viel Müll in den Wald zu werfen.',
      'Das Licht immer brennen zu lassen.',
      'Alle Bäume abzuholzen.',
    ],
    correctAnswer: 'Achtsam mit Natur, Tieren, Wasser und unserer Erde umzugehen.',
    hint: 'Jeder kann im Alltag helfen – z. B. Müll trennen und Wasser sparen!',
    explanation: 'Die Schöpfung zu bewahren heißt, unsere Erde für Menschen, Tiere und Pflanzen zu schützen.',
  },
  {
    id: 'r_s_e2',
    subjectId: 'religion',
    topicId: 'religion_schoepfung',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Wie kannst du im Alltag ganz einfach Energie und Wasser sparen?',
    options: [
      'Licht ausschalten, wenn man den Raum verlässt, und beim Zähneputzen den Hahn zudrehen.',
      'Alle Fenster im Winter offen lassen, während die Heizung läuft.',
      'Jeden Tag eine neue Plastikflasche wegwerfen.',
      'Den Fernseher die ganze Nacht laufen lassen.',
    ],
    correctAnswer: 'Licht ausschalten, wenn man den Raum verlässt, und beim Zähneputzen den Hahn zudrehen.',
    hint: 'Kleine Gewohnheiten machen zusammen einen großen Unterschied!',
    explanation: 'Bewusstes Ausschalten von Licht und Sparen von Wasser schont die Ressourcen unserer Erde.',
  },
  {
    id: 'r_s_e3',
    subjectId: 'religion',
    topicId: 'religion_schoepfung',
    difficulty: 'easy',
    kind: 'choice',
    prompt: 'Warum sind Bienen und Insekten so wichtig für unsere Welt?',
    options: [
      'Sie bestäuben Blüten, damit Obst, Gemüse und Pflanzen wachsen können.',
      'Sie bauen Straßen.',
      'Sie machen den Winter kälter.',
      'Sie sind nur zum Anschauen da.',
    ],
    correctAnswer: 'Sie bestäuben Blüten, damit Obst, Gemüse und Pflanzen wachsen können.',
    hint: 'Ohne Bienen gäbe es kaum Äpfel, Erdbeeren oder Blumen!',
    explanation: 'Bienen sind unverzichtbare Bestäuber für unsere Pflanzenwelt und Nahrung.',
  },
  {
    id: 'r_s_m1',
    subjectId: 'religion',
    topicId: 'religion_schoepfung',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was bedeutet „Nachhaltigkeit“?',
    options: [
      'Nur so viel von der Natur zu verbrauchen, dass auch zukünftige Kinder gut auf der Erde leben können.',
      'Dinge möglichst schnell kaputt zu machen.',
      'Alles immer neu zu kaufen statt zu reparieren.',
      'Müll im Meer zu versenken.',
    ],
    correctAnswer: 'Nur so viel von der Natur zu verbrauchen, dass auch zukünftige Kinder gut auf der Erde leben können.',
    hint: 'Denke an den Wald: Nur so viele Bäume fällen, wie wieder nachwachsen!',
    explanation: 'Nachhaltig leben heißt, verantwortungsvoll an heute UND morgen zu denken.',
  },
  {
    id: 'r_s_m2',
    subjectId: 'religion',
    topicId: 'religion_schoepfung',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Was passiert laut dem biblischen Schöpfungsbericht am 7. Tag?',
    options: [
      'Gott ruht aus und segnet diesen Tag als Ruhetag.',
      'Die Sonne wird erschaffen.',
      'Die Fische werden erschaffen.',
      'Es regnet 40 Tage.',
    ],
    correctAnswer: 'Gott ruht aus und segnet diesen Tag als Ruhetag.',
    hint: 'Deshalb gibt es in der Woche einen besonderen Ruhetag!',
    explanation: 'Der 7. Tag erinnert daran, dass Menschen und Natur auch Pausen und Ruhe brauchen.',
  },
  {
    id: 'r_s_m3',
    subjectId: 'religion',
    topicId: 'religion_schoepfung',
    difficulty: 'medium',
    kind: 'choice',
    prompt: 'Welcher Weg schützt das Klima am meisten, wenn du deine Freundin im Nachbardorf besuchst?',
    options: [
      'Mit dem Fahrrad fahren oder zu Fuß gehen',
      'Sich einzeln mit dem Flugzeug hinfliegen lassen',
      'Dreimal im Kreis mit dem Auto fahren',
      'Ein großes Motorboot nehmen',
    ],
    correctAnswer: 'Mit dem Fahrrad fahren oder zu Fuß gehen',
    hint: 'Dabei entstehen gar keine Abgase – und gesund ist es auch!',
    explanation: 'Radfahren und Zu-Fuß-Gehen stoßen kein CO₂ aus und halten fit.',
  },
  {
    id: 'r_s_h1',
    subjectId: 'religion',
    topicId: 'religion_schoepfung',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Wer gilt als Schutzpatron der Tiere und der Natur und dichtete den berühmten „Sonnengesang“?',
    options: ['Franz von Assisi', 'Martin Luther', 'Nikolaus von Myra', 'König David'],
    correctAnswer: 'Franz von Assisi',
    hint: 'Er nannte Sonne, Mond und Tiere seine „Brüder und Schwestern“!',
    explanation: 'Franz von Assisi setzte sich für Frieden, Arme und einen liebevollen Umgang mit allen Geschöpfen ein.',
  },
  {
    id: 'r_s_h2',
    subjectId: 'religion',
    topicId: 'religion_schoepfung',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Was bedeutet „Fairer Handel“ (Fairtrade) bei Kakao, Bananen oder Kleidung?',
    options: [
      'Dass die Bäuerinnen und Arbeiter in fernen Ländern gerecht bezahlt werden und Kinder zur Schule gehen dürfen.',
      'Dass Produkte im Laden verschenkt werden.',
      'Dass nur aus einem Land gekauft wird.',
      'Dass Waren ohne Verpackung verkauft werden müssen.',
    ],
    correctAnswer: 'Dass die Bäuerinnen und Arbeiter in fernen Ländern gerecht bezahlt werden und Kinder zur Schule gehen dürfen.',
    hint: '„Fair“ bedeutet gerecht für alle Menschen auf der Welt!',
    explanation: 'Fairer Handel sorgt für gerechte Löhne, sichere Arbeit und Schutz vor Kinderarbeit.',
  },
  {
    id: 'r_s_h3',
    subjectId: 'religion',
    topicId: 'religion_schoepfung',
    difficulty: 'hard',
    kind: 'choice',
    prompt: 'Welche Regel hilft am meisten dabei, weniger Müll zu produzieren?',
    options: [
      'Vermeiden, wiederverwenden, reparieren und richtig recyceln.',
      'Alles in eine einzige große Tüte werfen.',
      'Jedes kaputte Spielzeug sofort wegwerfen.',
      'Möglichst viele Einweg-Becher benutzen.',
    ],
    correctAnswer: 'Vermeiden, wiederverwenden, reparieren und richtig recyceln.',
    hint: 'Der beste Müll ist der, der gar nicht erst entsteht!',
    explanation: 'Müllvermeidung, Reparieren und Recycling schonen wertvolle Rohstoffe unserer Erde.',
  },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateDynamicMathQuestions(
  topicId: string,
  difficulty: DifficultyTier,
  count: number
): QuizQuestion[] {
  const generated: QuizQuestion[] = [];
  for (let i = 0; i < count; i += 1) {
    const uid = `${Date.now()}_${Math.floor(Math.random() * 9999)}_${i}`;
    if (topicId === 'mathe_rechnen') {
      if (difficulty === 'easy') {
        const a = randInt(12, 48) * 10;
        const b = randInt(11, 39) * 10;
        const sum = a + b;
        const options = shuffleArray([
          String(sum),
          String(sum + 10),
          String(Math.max(10, sum - 10)),
          String(sum + 100),
        ]);
        generated.push({
          id: `dyn_add_e_${uid}`,
          subjectId: 'mathe',
          topicId: 'mathe_rechnen',
          difficulty: 'easy',
          kind: 'choice',
          prompt: `Rechne im Kopf: ${a} + ${b} = ?`,
          options,
          correctAnswer: String(sum),
          hint: 'Rechne erst die Hunderter und dann die Zehner zusammen!',
          explanation: `${a} + ${b} = ${sum}.`,
        });
      } else if (difficulty === 'medium') {
        const isAdd = i % 2 === 0;
        if (isAdd) {
          const a = randInt(12, 55) * 100 + randInt(1, 9) * 10;
          const b = randInt(11, 34) * 100 + randInt(1, 9) * 10;
          const sum = a + b;
          const options = shuffleArray([
            String(sum),
            String(sum + 100),
            String(Math.max(10, sum - 100)),
            String(sum + 20),
          ]);
          generated.push({
            id: `dyn_add_m_${uid}`,
            subjectId: 'mathe',
            topicId: 'mathe_rechnen',
            difficulty: 'medium',
            kind: 'choice',
            prompt: `Rechne genau: ${a.toLocaleString('de-DE')} + ${b.toLocaleString('de-DE')} = ?`,
            options,
            correctAnswer: String(sum),
            hint: 'Rechne erst die Tausender und Hunderter zusammen, dann die Zehner!',
            explanation: `${a.toLocaleString('de-DE')} + ${b.toLocaleString('de-DE')} = ${sum.toLocaleString('de-DE')}.`,
          });
        } else {
          const b = randInt(11, 32) * 100 + randInt(1, 8) * 10;
          const diff = randInt(12, 42) * 100 + randInt(1, 8) * 10;
          const a = b + diff;
          const options = shuffleArray([
            String(diff),
            String(diff + 100),
            String(Math.max(10, diff - 100)),
            String(diff + 20),
          ]);
          generated.push({
            id: `dyn_sub_m_${uid}`,
            subjectId: 'mathe',
            topicId: 'mathe_rechnen',
            difficulty: 'medium',
            kind: 'choice',
            prompt: `Wie viel bleibt übrig? ${a.toLocaleString('de-DE')} − ${b.toLocaleString('de-DE')} = ?`,
            options,
            correctAnswer: String(diff),
            hint: 'Ziehe zuerst die vollen Tausender ab, danach Hunderter und Zehner.',
            explanation: `${a.toLocaleString('de-DE')} − ${b.toLocaleString('de-DE')} = ${diff.toLocaleString('de-DE')}.`,
          });
        }
      } else {
        const a = randInt(14, 58) * 1000 + randInt(2, 8) * 100;
        const b = randInt(11, 35) * 1000 + randInt(1, 7) * 100;
        const sum = a + b;
        const options = shuffleArray([
          sum.toLocaleString('de-DE'),
          (sum + 1000).toLocaleString('de-DE'),
          (sum - 1000).toLocaleString('de-DE'),
          (sum + 100).toLocaleString('de-DE'),
        ]);
        generated.push({
          id: `dyn_add_h_${uid}`,
          subjectId: 'mathe',
          topicId: 'mathe_rechnen',
          difficulty: 'hard',
          kind: 'choice',
          prompt: `Große Zahlen: ${a.toLocaleString('de-DE')} + ${b.toLocaleString('de-DE')} = ?`,
          options,
          correctAnswer: sum.toLocaleString('de-DE'),
          acceptedAnswers: [String(sum), sum.toLocaleString('de-DE')],
          hint: 'Addiere erst die Zehntausender und Tausender, dann die Hunderter!',
          explanation: `${a.toLocaleString('de-DE')} + ${b.toLocaleString('de-DE')} = ${sum.toLocaleString('de-DE')}.`,
        });
      }
    } else if (topicId === 'mathe_einmaleins') {
      if (difficulty === 'easy') {
        const a = randInt(3, 9);
        const b = randInt(3, 9);
        const ans = a * b;
        const options = shuffleArray([
          String(ans),
          String(ans + a),
          String(Math.max(2, ans - b)),
          String(ans + 2),
        ]);
        generated.push({
          id: `dyn_mul_e_${uid}`,
          subjectId: 'mathe',
          topicId: 'mathe_einmaleins',
          difficulty: 'easy',
          kind: 'choice',
          prompt: `Kleines Einmaleins: ${a} × ${b} = ?`,
          options,
          correctAnswer: String(ans),
          hint: `Nutze die Einmaleins-Reihe von ${a}!`,
          explanation: `${a} × ${b} = ${ans}.`,
        });
      } else if (difficulty === 'medium') {
        const a = randInt(4, 9);
        const b = randInt(4, 9) * 10;
        const ans = a * b;
        const options = shuffleArray([
          String(ans),
          String(ans + a * 10),
          String(Math.max(10, ans - 10)),
          String(ans + 100),
        ]);
        generated.push({
          id: `dyn_mul_m_${uid}`,
          subjectId: 'mathe',
          topicId: 'mathe_einmaleins',
          difficulty: 'medium',
          kind: 'choice',
          prompt: `Rechne mit Zehnern: ${a} × ${b} = ?`,
          options,
          correctAnswer: String(ans),
          hint: `Rechne erst ${a} × ${b / 10} und hänge eine Null an!`,
          explanation: `${a} × ${b} = ${ans}.`,
        });
      } else {
        const divisor = randInt(4, 9);
        const quotient = randInt(6, 14) * 10;
        const dividend = divisor * quotient;
        generated.push({
          id: `dyn_div_h_${uid}`,
          subjectId: 'mathe',
          topicId: 'mathe_einmaleins',
          difficulty: 'hard',
          kind: 'input',
          prompt: `Teile geschickt: ${dividend} : ${divisor} = ?`,
          correctAnswer: String(quotient),
          acceptedAnswers: [String(quotient)],
          placeholder: 'Ergebnis...',
          hint: `Denke an ${dividend / 10} : ${divisor} und hänge dann eine Null an!`,
          explanation: `${dividend} : ${divisor} = ${quotient}, denn ${quotient} × ${divisor} = ${dividend}.`,
        });
      }
    }
  }
  return generated;
}

const RECENT_QUESTIONS_KEY = 'wuschelblock_recent_qids_v2';

function normalizeQuestionKey(q: Pick<QuizQuestion, 'prompt' | 'clozeTemplate'>): string {
  return `${q.prompt || ''}::${q.clozeTemplate || ''}`
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function loadRecentQuestionKeys(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function recordAskedQuestionKeys(keys: string[]): void {
  try {
    const prev = loadRecentQuestionKeys();
    const combined = [...keys, ...prev.filter((k) => !keys.includes(k))].slice(0, 700);
    window.localStorage.setItem(RECENT_QUESTIONS_KEY, JSON.stringify(combined));
  } catch {
    // Ignore storage errors
  }
}

function normalizeOptionKey(value: string, caseSensitive?: boolean): string {
  const trimmed = value.trim().replace(/\s+/g, ' ');
  return caseSensitive ? trimmed : trimmed.toLowerCase();
}

function buildFallbackDistractor(correct: string, attempt: number): string {
  const trimmed = correct.trim();
  // Pure integer or signed integer
  if (/^-?\d+$/.test(trimmed)) {
    const n = parseInt(trimmed, 10);
    const delta = attempt % 2 === 0 ? Math.floor(attempt / 2) + 1 : -(Math.floor(attempt / 2) + 1);
    const cand = n >= 0 ? Math.max(0, n + delta) : n + delta;
    return cand === n ? String(n + attempt + 2) : String(cand);
  }
  // Fraction like "5/8"
  const fracMatch = trimmed.match(/^(\d+)\/(\d+)$/);
  if (fracMatch) {
    const num = parseInt(fracMatch[1], 10);
    const den = parseInt(fracMatch[2], 10);
    const offsets = [
      `${num + 1}/${den}`,
      `${Math.max(1, num - 1)}/${den}`,
      `${num}/${den + 1}`,
      `${num + 2}/${den}`,
      `${num}/${den * 2}`,
    ];
    return offsets[attempt % offsets.length];
  }
  // Power notation like "3^4"
  const powMatch = trimmed.match(/^(\d+)\^(\d+)$/);
  if (powMatch) {
    const b = parseInt(powMatch[1], 10);
    const e = parseInt(powMatch[2], 10);
    const offsets = [
      `${b}^${e + 1}`,
      `${b}^${Math.max(1, e - 1)}`,
      `${b}^${e + 2}`,
      `${b + 1}^${e}`,
      `${b}^${e + 3}`,
    ];
    return offsets[attempt % offsets.length];
  }
  // Pure uppercase letters (e.g. Caesar cipher / DNA)
  if (/^[A-Z]{2,12}$/.test(trimmed)) {
    const shift = (attempt % 5) + 1;
    return trimmed
      .split('')
      .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65))
      .join('');
  }
  // Binary string like "10110"
  if (/^[01]{2,12}$/.test(trimmed)) {
    const val = parseInt(trimmed, 2);
    return (val + attempt + 1).toString(2);
  }
  return `${trimmed} (${attempt + 2})`;
}

function sanitizeOptionsList(
  rawOptions: string[] | undefined,
  correctAnswer: string,
  caseSensitive?: boolean,
  targetMinCount = 4
): string[] {
  const source = rawOptions ? [...rawOptions] : [];
  const correctTrimmed = correctAnswer.trim();
  const seen = new Set<string>();
  const deduped: string[] = [];

  // Always keep the exact correct answer first so it is guaranteed present exactly once
  if (correctTrimmed) {
    seen.add(normalizeOptionKey(correctTrimmed, caseSensitive));
    deduped.push(correctTrimmed);
  }

  for (const opt of source) {
    const cleaned = String(opt ?? '').trim();
    if (!cleaned) continue;
    const key = normalizeOptionKey(cleaned, caseSensitive);
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(cleaned);
    }
  }

  // If duplicate options were removed and fewer than targetMinCount remain (for 3–4 choice questions),
  // synthesize guaranteed non-colliding fallback distractors
  const desiredCount = Math.min(Math.max(source.length, targetMinCount), 4);
  let attempt = 0;
  while (deduped.length < desiredCount && attempt < 16) {
    const cand = buildFallbackDistractor(correctTrimmed || 'Antwort', attempt);
    const key = normalizeOptionKey(cand, caseSensitive);
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(cand);
    }
    attempt += 1;
  }

  return shuffleArray(deduped);
}

function sanitizeQuestion(q: QuizQuestion): QuizQuestion {
  if (q.kind === 'choice' && q.options) {
    return {
      ...q,
      options: sanitizeOptionsList(q.options, q.correctAnswer, q.caseSensitive, 4),
    };
  }
  if (q.kind === 'cloze' && q.clozeOptions) {
    return {
      ...q,
      clozeOptions: sanitizeOptionsList(q.clozeOptions, q.correctAnswer, q.caseSensitive, 4),
    };
  }
  if (q.kind === 'boolean' && q.options && q.options.length >= 2) {
    const seen = new Set<string>();
    const uniqueBool = q.options.filter((opt) => {
      const k = normalizeOptionKey(opt, q.caseSensitive);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    return { ...q, options: uniqueBool.slice(0, 2) };
  }
  return q;
}

export function getTopicsForGrade(grade: number): TopicDefinition[] {
  const g = Math.min(10, Math.max(1, Math.round(grade || 4)));
  if (g === 4) return TOPICS;
  return getNonGrade4Topics(g);
}

export function getTopicsForGradeAndSubject(grade: number, subjectId: SubjectId): TopicDefinition[] {
  const g = Math.min(10, Math.max(1, Math.round(grade || 4)));
  if (g === 4) return TOPICS.filter((t) => t.subjectId === subjectId);
  return getNonGrade4Topics(g, subjectId);
}

export function getDefaultEnabledTopicIdsForGrade(grade: number): string[] {
  return getTopicsForGrade(grade).map((t) => t.id);
}

export function buildQuizRound(options: {
  grade?: number;
  subjectId?: SubjectId;
  topicId?: string;
  allowedTopicIds?: string[];
  difficulty?: DifficultyTier;
  enabledTopicIds?: string[];
  count?: number;
  excludePrompts?: string[];
  lernwortWords?: string[];
  lernwortTaskType?: LernwortTaskType;
  lernwortGroupTitle?: string;
}): QuizQuestion[] {
  const {
    grade = 4,
    subjectId,
    topicId,
    allowedTopicIds,
    difficulty,
    enabledTopicIds,
    count = 5,
    excludePrompts,
    lernwortWords,
    lernwortTaskType,
    lernwortGroupTitle,
  } = options;
  const effectiveGrade = Math.min(10, Math.max(1, Math.round(grade || 4)));
  const effectiveDiff: DifficultyTier = difficulty || 'medium';
  const excludedKeySet = new Set(
    (excludePrompts || []).map((p) => p.toLowerCase().replace(/\s+/g, ' ').trim())
  );
  const recentSet = new Set(loadRecentQuestionKeys());

  const isExcluded = (q: QuizQuestion): boolean => {
    const promptOnly = q.prompt.toLowerCase().replace(/\s+/g, ' ').trim();
    return excludedKeySet.has(promptOnly) || excludedKeySet.has(normalizeQuestionKey(q));
  };

  // Dedicated dynamic Lernwörter subject generator (Grades 1–4)!
  if (subjectId === 'lernwoerter') {
    const wordsToUse =
      lernwortWords && lernwortWords.length > 0
        ? lernwortWords
        : getDefaultLernwoerterForGrade(Math.min(4, effectiveGrade)).flatMap((g) => g.words);
    return buildLernwoerterBattleQuestions({
      words: wordsToUse,
      taskType: lernwortTaskType || 'mixed',
      count,
      groupTitle: lernwortGroupTitle || 'Lernwörter',
    }).map(sanitizeQuestion);
  }

  // For Grades 1–3 and 5–10, draw from the dedicated German KMK grade bank + rich procedural generators!
  if (effectiveGrade !== 4) {
    const skipKeys = new Set<string>([...recentSet, ...excludedKeySet]);
    const effectiveAllowedForNonG4 = topicId
      ? [topicId]
      : allowedTopicIds && allowedTopicIds.length > 0
        ? allowedTopicIds
        : !subjectId && enabledTopicIds && enabledTopicIds.length > 0
          ? enabledTopicIds
          : undefined;

    let gradePool = getQuestionsForNonGrade4(
      effectiveGrade,
      subjectId,
      topicId,
      effectiveDiff,
      skipKeys,
      effectiveAllowedForNonG4
    );
    if (!subjectId && !topicId && effectiveAllowedForNonG4 && effectiveAllowedForNonG4.length > 0) {
      const enabledSet = new Set(effectiveAllowedForNonG4);
      const gradeTopicsAll = getNonGrade4Topics(effectiveGrade);
      const enabledSubjectsForGrade = new Set(
        gradeTopicsAll.filter((t) => enabledSet.has(t.id)).map((t) => t.subjectId)
      );
      if (enabledSubjectsForGrade.size > 0) {
        const filteredByEnabled = gradePool.filter((q) => enabledSubjectsForGrade.has(q.subjectId));
        if (filteredByEnabled.length > 0) {
          gradePool = filteredByEnabled;
        }
      }
    }

    // Deduplicate strictly by normalized prompt text so no duplicate wording ever enters the round!
    const dedupedPool: QuizQuestion[] = [];
    const poolKeys = new Set<string>();
    for (const q of shuffleArray(gradePool)) {
      const key = normalizeQuestionKey(q);
      if (!poolKeys.has(key)) {
        poolKeys.add(key);
        dedupedPool.push(q);
      }
    }

    const diffMatched = dedupedPool.filter((q) => q.difficulty === effectiveDiff);
    const diffOther = dedupedPool.filter((q) => q.difficulty !== effectiveDiff);

    const ordered = [
      ...shuffleArray(diffMatched.filter((q) => !isExcluded(q) && !recentSet.has(normalizeQuestionKey(q)))),
      ...shuffleArray(diffOther.filter((q) => !isExcluded(q) && !recentSet.has(normalizeQuestionKey(q)))),
      ...shuffleArray(diffMatched.filter((q) => !isExcluded(q) && recentSet.has(normalizeQuestionKey(q)))),
      ...shuffleArray(diffOther.filter((q) => !isExcluded(q) && recentSet.has(normalizeQuestionKey(q)))),
      ...shuffleArray(diffMatched.filter((q) => isExcluded(q))),
      ...shuffleArray(diffOther.filter((q) => isExcluded(q))),
    ];

    const picked: QuizQuestion[] = [];
    const pickedKeys = new Set<string>();
    for (const q of ordered) {
      if (picked.length >= count) break;
      const key = normalizeQuestionKey(q);
      if (!pickedKeys.has(key)) {
        picked.push(q);
        pickedKeys.add(key);
      }
    }

    // If an ultra-long battle still needs more fresh questions, generate another fresh procedural batch!
    if (picked.length < count && subjectId) {
      const fallbackTopic =
        topicId ||
        (effectiveAllowedForNonG4 && effectiveAllowedForNonG4[0]) ||
        getNonGrade4Topics(effectiveGrade, subjectId)[0]?.id ||
        `g${effectiveGrade}_${subjectId}_core`;
      const extraProc = generateProceduralQuestionsForSubject(
        effectiveGrade,
        subjectId,
        fallbackTopic,
        effectiveDiff,
        count - picked.length + 12,
        new Set<string>([...skipKeys, ...pickedKeys])
      );
      for (const q of shuffleArray(extraProc)) {
        if (picked.length >= count) break;
        const key = normalizeQuestionKey(q);
        if (!pickedKeys.has(key)) {
          picked.push(q);
          pickedKeys.add(key);
        }
      }
    }

    let safetyIdx = 0;
    while (picked.length < count && dedupedPool.length > 0 && safetyIdx < 40) {
      const base = dedupedPool[safetyIdx % dedupedPool.length];
      picked.push({ ...base, id: `${base.id}_rep_${safetyIdx}` });
      safetyIdx += 1;
    }

    const finalRound = shuffleArray(picked).map(sanitizeQuestion);
    recordAskedQuestionKeys(finalRound.map((q) => normalizeQuestionKey(q)));
    return finalRound;
  }

  const allCurated = [...CURATED_QUESTIONS, ...EXTRA_INTERACTIVE_QUESTIONS];
  const dynamicInteractive = generateDynamicInteractiveQuestions(
    subjectId,
    topicId,
    effectiveDiff
  );
  const g4SkipKeys = new Set<string>([...recentSet, ...excludedKeySet]);

  const g4SubjectTopics = subjectId
    ? TOPICS.filter((t) => t.subjectId === subjectId).map((t) => t.id)
    : TOPICS.map((t) => t.id);
  const g4AllowedSet = topicId
    ? new Set<string>([topicId])
    : allowedTopicIds && allowedTopicIds.length > 0
      ? new Set<string>(allowedTopicIds.filter((id) => g4SubjectTopics.includes(id)))
      : null;
  const isStrictTopicSubset = Boolean(
    g4AllowedSet && g4AllowedSet.size > 0 && g4AllowedSet.size < g4SubjectTopics.length
  );

  // Only blend generic Grade 4 procedural enrichment when NOT restricting to a strict non-core topic subset
  const extraGrade4Procedural =
    subjectId && !isStrictTopicSubset
      ? generateProceduralQuestionsForSubject(
          4,
          subjectId,
          topicId || TOPICS.find((t) => t.subjectId === subjectId)?.id || 'mathe_rechnen',
          effectiveDiff,
          Math.max(24, count + 14),
          g4SkipKeys
        )
      : [];

  let primaryPool: QuizQuestion[] = [];
  let fallbackPool: QuizQuestion[] = [];

  if (topicId) {
    // Specific Topic Selection!
    const exactTopicQuestions = allCurated.filter((q) => q.topicId === topicId);
    const exactDynamic = dynamicInteractive.filter((q) => q.topicId === topicId);
    if (difficulty) {
      primaryPool = [
        ...exactTopicQuestions.filter((q) => q.difficulty === difficulty),
        ...exactDynamic,
      ];
      fallbackPool = exactTopicQuestions.filter((q) => q.difficulty !== difficulty);
      if (topicId === 'mathe_rechnen' || topicId === 'mathe_einmaleins') {
        primaryPool = [...primaryPool, ...generateDynamicMathQuestions(topicId, difficulty, 4)];
      }
    } else {
      primaryPool = [...exactTopicQuestions, ...exactDynamic];
      if (topicId === 'mathe_rechnen' || topicId === 'mathe_einmaleins') {
        primaryPool = [...primaryPool, ...generateDynamicMathQuestions(topicId, 'medium', 4)];
      }
    }
  } else if (subjectId) {
    // Subject Adventure / Boss / Dungeon / Single-Subject Tages-Mix!
    const activeTopics =
      g4AllowedSet && g4AllowedSet.size > 0
        ? Array.from(g4AllowedSet)
        : g4SubjectTopics;
    const allForSubject = allCurated.filter(
      (q) => q.subjectId === subjectId && activeTopics.includes(q.topicId)
    );
    const subjDynamic = dynamicInteractive.filter(
      (q) => q.subjectId === subjectId && activeTopics.includes(q.topicId)
    );
    if (difficulty) {
      primaryPool = [
        ...allForSubject.filter((q) => q.difficulty === difficulty),
        ...subjDynamic,
      ];
      fallbackPool = allForSubject.filter((q) => q.difficulty !== difficulty);
      if (subjectId === 'mathe') {
        if (activeTopics.includes('mathe_rechnen')) {
          primaryPool = [...primaryPool, ...generateDynamicMathQuestions('mathe_rechnen', difficulty, 3)];
        }
        if (activeTopics.includes('mathe_einmaleins')) {
          primaryPool = [...primaryPool, ...generateDynamicMathQuestions('mathe_einmaleins', difficulty, 3)];
        }
      }
    } else {
      primaryPool = [...allForSubject, ...subjDynamic];
      if (subjectId === 'mathe') {
        if (activeTopics.includes('mathe_rechnen')) {
          primaryPool = [...primaryPool, ...generateDynamicMathQuestions('mathe_rechnen', 'medium', 3)];
        }
        if (activeTopics.includes('mathe_einmaleins')) {
          primaryPool = [...primaryPool, ...generateDynamicMathQuestions('mathe_einmaleins', 'medium', 3)];
        }
      }
    }
  } else {
    // Daily Mix across active learning goals
    const activeTopics =
      allowedTopicIds && allowedTopicIds.length > 0
        ? allowedTopicIds
        : enabledTopicIds && enabledTopicIds.length > 0
          ? enabledTopicIds
          : DEFAULT_ENABLED_TOPIC_IDS;
    primaryPool = [
      ...allCurated.filter((q) => activeTopics.includes(q.topicId)),
      ...dynamicInteractive.filter((q) => activeTopics.includes(q.topicId)),
    ];
    if (activeTopics.includes('mathe_rechnen')) {
      primaryPool = [...primaryPool, ...generateDynamicMathQuestions('mathe_rechnen', 'medium', 2)];
    }
    if (activeTopics.includes('mathe_einmaleins')) {
      primaryPool = [
        ...primaryPool,
        ...generateDynamicMathQuestions('mathe_einmaleins', 'medium', 2),
      ];
    }
  }

  // Anti-repetition: blend Grade 4 procedural enrichment + prioritize fresh & unasked prompts!
  primaryPool = [...primaryPool, ...extraGrade4Procedural];

  const sortFreshFirst = (pool: QuizQuestion[]) => {
    const fresh = shuffleArray(
      pool.filter((q) => !isExcluded(q) && !recentSet.has(normalizeQuestionKey(q)))
    );
    const seen = shuffleArray(
      pool.filter((q) => !isExcluded(q) && recentSet.has(normalizeQuestionKey(q)))
    );
    const excluded = shuffleArray(pool.filter((q) => isExcluded(q)));
    return [...fresh, ...seen, ...excluded];
  };

  const orderedPrimary = sortFreshFirst(primaryPool);
  const orderedFallback = sortFreshFirst(fallbackPool);

  const picked: QuizQuestion[] = [];
  const usedKeys = new Set<string>();
  const specialKinds = new Set(['order', 'match', 'cloze', 'input', 'boolean']);

  // First try to include at least 2 varied Anton/Duolingo formats (order/match/cloze/input/boolean) per round!
  const targetSpecialCount = Math.min(Math.max(2, Math.floor(count / 2)), count - 1);
  const specialCandidates = [...orderedPrimary, ...orderedFallback].filter((q) =>
    specialKinds.has(q.kind)
  );
  const usedKindsInSpecial = new Set<string>();

  for (const q of specialCandidates) {
    if (picked.length >= targetSpecialCount) break;
    const key = normalizeQuestionKey(q);
    if (!usedKeys.has(key) && (!usedKindsInSpecial.has(q.kind) || usedKindsInSpecial.size >= 3)) {
      picked.push(q);
      usedKeys.add(key);
      usedKindsInSpecial.add(q.kind);
    }
  }

  for (const q of orderedPrimary) {
    if (picked.length >= count) break;
    const key = normalizeQuestionKey(q);
    if (!usedKeys.has(key)) {
      picked.push(q);
      usedKeys.add(key);
    }
  }

  if (picked.length < count) {
    for (const q of orderedFallback) {
      if (picked.length >= count) break;
      const key = normalizeQuestionKey(q);
      if (!usedKeys.has(key)) {
        picked.push(q);
        usedKeys.add(key);
      }
    }
  }

  if (picked.length < count && subjectId) {
    for (const q of sortFreshFirst(allCurated.filter((item) => item.subjectId === subjectId))) {
      if (picked.length >= count) break;
      const key = normalizeQuestionKey(q);
      if (!usedKeys.has(key)) {
        picked.push(q);
        usedKeys.add(key);
      }
    }
  }

  // Shuffle final round order and sanitize every question so zero duplicate options can ever appear!
  const finalRound = shuffleArray(picked).map((q) => {
    const prompt =
      q.promptVariants && q.promptVariants.length > 0 && Math.random() < 0.55
        ? q.promptVariants[Math.floor(Math.random() * q.promptVariants.length)]
        : q.prompt;

    return sanitizeQuestion({ ...q, prompt });
  });

  // Record asked question prompt keys so they won't repeat across rounds
  recordAskedQuestionKeys(finalRound.map((q) => normalizeQuestionKey(q)));

  return finalRound;
}

export function getSubjectById(id: SubjectId): SubjectInfo {
  return getSubjectByIdAny(id);
}

export function getTopicById(id: string): TopicDefinition | undefined {
  return TOPICS.find((t) => t.id === id) || getAllNonGrade4Topics().find((t) => t.id === id);
}
