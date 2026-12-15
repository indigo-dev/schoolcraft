import { DifficultyTier, LernwortTaskType, QuizQuestion } from '../types';
import { buildSpellingDistractors } from './lernwoerterDefaults';

interface WordVariantEntry {
  questionPrompt: string;
  correct: string;
  distractors: string[];
  hint: string;
  explanation: string;
}

/**
 * Exact German syllable counts for Grundwortschatz & tricky words
 * (diphthongs, silent h, compound words, etc.).
 */
const EXACT_SYLLABLES: Record<string, { count: number; split: string }> = {
  oma: { count: 2, split: 'O-ma' },
  opa: { count: 2, split: 'O-pa' },
  mama: { count: 2, split: 'Ma-ma' },
  papa: { count: 2, split: 'Pa-pa' },
  hund: { count: 1, split: 'Hund' },
  katze: { count: 2, split: 'Kat-ze' },
  maus: { count: 1, split: 'Maus' },
  fisch: { count: 1, split: 'Fisch' },
  sonne: { count: 2, split: 'Son-ne' },
  mond: { count: 1, split: 'Mond' },
  schule: { count: 2, split: 'Schu-le' },
  buch: { count: 1, split: 'Buch' },
  stift: { count: 1, split: 'Stift' },
  heft: { count: 1, split: 'Heft' },
  tisch: { count: 1, split: 'Tisch' },
  stuhl: { count: 1, split: 'Stuhl' },
  haus: { count: 1, split: 'Haus' },
  baum: { count: 1, split: 'Baum' },
  ball: { count: 1, split: 'Ball' },
  stern: { count: 1, split: 'Stern' },
  schnee: { count: 1, split: 'Schnee' },
  stein: { count: 1, split: 'Stein' },
  straße: { count: 2, split: 'Stra-ße' },
  spiel: { count: 1, split: 'Spiel' },
  spinne: { count: 2, split: 'Spin-ne' },
  sport: { count: 1, split: 'Sport' },
  sprung: { count: 1, split: 'Sprung' },
  biene: { count: 2, split: 'Bie-ne' },
  tier: { count: 1, split: 'Tier' },
  brief: { count: 1, split: 'Brief' },
  wiese: { count: 2, split: 'Wie-se' },
  sommer: { count: 2, split: 'Som-mer' },
  wasser: { count: 2, split: 'Was-ser' },
  mutter: { count: 2, split: 'Mut-ter' },
  klassenraum: { count: 3, split: 'Klas-sen-raum' },
  apfel: { count: 2, split: 'Ap-fel' },
  fahren: { count: 2, split: 'fah-ren' },
  wohnen: { count: 2, split: 'woh-nen' },
  lehrer: { count: 2, split: 'Leh-rer' },
  uhr: { count: 1, split: 'Uhr' },
  zahl: { count: 1, split: 'Zahl' },
  kommen: { count: 2, split: 'kom-men' },
  brennen: { count: 2, split: 'bren-nen' },
  himmel: { count: 2, split: 'Him-mel' },
  treppe: { count: 2, split: 'Trep-pe' },
  wetter: { count: 2, split: 'Wet-ter' },
  brücke: { count: 2, split: 'Brü-cke' },
  bäcker: { count: 2, split: 'Bä-cker' },
  rucksack: { count: 2, split: 'Ruck-sack' },
  platz: { count: 1, split: 'Platz' },
  sitzen: { count: 2, split: 'sit-zen' },
  schützen: { count: 2, split: 'schüt-zen' },
  fliegen: { count: 2, split: 'flie-gen' },
  lachen: { count: 2, split: 'la-chen' },
  rechnen: { count: 2, split: 'rech-nen' },
  vogel: { count: 2, split: 'Vo-gel' },
  vater: { count: 2, split: 'Va-ter' },
  viel: { count: 1, split: 'viel' },
  vielleicht: { count: 2, split: 'viel-leicht' },
  groß: { count: 1, split: 'groß' },
  heißen: { count: 2, split: 'hei-ßen' },
  fleißig: { count: 2, split: 'flei-ßig' },
  schließen: { count: 2, split: 'schlie-ßen' },
  fahrrad: { count: 2, split: 'Fahr-rad' },
  geburtstag: { count: 3, split: 'Ge-burts-tag' },
  freundschaft: { count: 2, split: 'Freund-schaft' },
  abenteuer: { count: 4, split: 'A-ben-teu-er' },
  entdeckung: { count: 3, split: 'Ent-de-ckung' },
  plötzlich: { count: 2, split: 'plötz-lich' },
  natürlich: { count: 3, split: 'na-tür-lich' },
  eigentlich: { count: 3, split: 'ei-gent-lich' },
  gefährlich: { count: 3, split: 'ge-fähr-lich' },
  manchmal: { count: 2, split: 'manch-mal' },
  elefant: { count: 3, split: 'E-le-fant' },
  schmetterling: { count: 3, split: 'Schmet-ter-ling' },
  blume: { count: 2, split: 'Blu-me' },
  garten: { count: 2, split: 'Gar-ten' },
  freund: { count: 1, split: 'Freund' },
  fenster: { count: 2, split: 'Fens-ter' },
  familie: { count: 4, split: 'Fa-mi-li-e' },
};

/**
 * Counts German syllables accurately using exact dictionary overrides plus
 * a German vowel-nucleus / diphthong detector for parent-added words.
 */
export function countGermanSyllables(word: string): { count: number; splitHint?: string } {
  const clean = word.trim();
  const lower = clean.toLowerCase();
  const exact = EXACT_SYLLABLES[lower];
  if (exact) {
    return { count: exact.count, splitHint: exact.split };
  }

  // Replace German diphthongs and doubled vowels with single nucleus markers
  const normalized = lower
    .replace(/qu/g, 'q')
    .replace(/(ei|ie|eu|äu|au|ai|aa|ee|oo|oi|ui)/g, 'V')
    .replace(/[aeiouäöüy]/g, 'V');

  const matches = normalized.match(/V+/g);
  const count = Math.max(1, Math.min(5, matches ? matches.length : 1));
  return { count };
}

/**
 * Curated Grundschule variants (Mehrzahl, Verbformen, Steigerung) for common words.
 */
const WORD_VARIANTS: Record<string, WordVariantEntry> = {
  hund: {
    questionPrompt: 'Wie heißt die Mehrzahl (Plural) von „der Hund“?',
    correct: 'die Hunde',
    distractors: ['die Hünde', 'die Hunden', 'die Hunds'],
    hint: 'Hänge einfach ein -e an!',
    explanation: 'Ein Hund – viele Hunde!',
  },
  katze: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Katze“?',
    correct: 'die Katzen',
    distractors: ['die Katze', 'die Kätzen', 'die Katzes'],
    hint: 'Viele Nomen auf -e bekommen ein -n.',
    explanation: 'Eine Katze – viele Katzen!',
  },
  maus: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Maus“?',
    correct: 'die Mäuse',
    distractors: ['die Mause', 'die Mausen', 'die Meuse'],
    hint: 'Aus „au“ wird in der Mehrzahl „äu“!',
    explanation: 'Eine Maus – viele Mäuse!',
  },
  fisch: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Fisch“?',
    correct: 'die Fische',
    distractors: ['die Fischen', 'die Füsche', 'die Fischs'],
    hint: 'Hänge ein -e an!',
    explanation: 'Ein Fisch – viele Fische!',
  },
  buch: {
    questionPrompt: 'Wie heißt die Mehrzahl von „das Buch“?',
    correct: 'die Bücher',
    distractors: ['die Buche', 'die Bucher', 'die Buchen'],
    hint: 'Aus „u“ wird „ü“ und am Ende steht „-er“!',
    explanation: 'Ein Buch – viele Bücher!',
  },
  stift: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Stift“?',
    correct: 'die Stifte',
    distractors: ['die Stiften', 'die Stifter', 'die Stifts'],
    hint: 'Hänge ein -e an!',
    explanation: 'Ein Stift – viele Stifte!',
  },
  heft: {
    questionPrompt: 'Wie heißt die Mehrzahl von „das Heft“?',
    correct: 'die Hefte',
    distractors: ['die Heften', 'die Hefter', 'die Hefts'],
    hint: 'Hänge ein -e an!',
    explanation: 'Ein Heft – viele Hefte!',
  },
  tisch: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Tisch“?',
    correct: 'die Tische',
    distractors: ['die Tischen', 'die Tischer', 'die Tischs'],
    hint: 'Hänge ein -e an!',
    explanation: 'Ein Tisch – viele Tische!',
  },
  stuhl: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Stuhl“?',
    correct: 'die Stühle',
    distractors: ['die Stuhle', 'die Stühlen', 'die Stühler'],
    hint: 'Aus „u“ wird „ü“!',
    explanation: 'Ein Stuhl – viele Stühle!',
  },
  haus: {
    questionPrompt: 'Wie heißt die Mehrzahl von „das Haus“?',
    correct: 'die Häuser',
    distractors: ['die Hause', 'die Heuser', 'die Häuse'],
    hint: 'Aus „au“ wird „äu“ + „-er“!',
    explanation: 'Ein Haus – viele Häuser!',
  },
  baum: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Baum“?',
    correct: 'die Bäume',
    distractors: ['die Baume', 'die Beume', 'die Bäumen'],
    hint: 'Aus „au“ wird „äu“!',
    explanation: 'Ein Baum – viele Bäume!',
  },
  ball: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Ball“?',
    correct: 'die Bälle',
    distractors: ['die Balle', 'die Belle', 'die Bällen'],
    hint: 'Aus „a“ wird „ä“ (mit doppeltem l)!',
    explanation: 'Ein Ball – viele Bälle!',
  },
  stern: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Stern“?',
    correct: 'die Sterne',
    distractors: ['die Sternen', 'die Sterner', 'die Störne'],
    hint: 'Hänge ein -e an!',
    explanation: 'Ein Stern – viele Sterne!',
  },
  schule: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Schule“?',
    correct: 'die Schulen',
    distractors: ['die Schule', 'die Schüle', 'die Schuler'],
    hint: 'Hänge ein -n an!',
    explanation: 'Eine Schule – viele Schulen!',
  },
  stein: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Stein“?',
    correct: 'die Steine',
    distractors: ['die Steinen', 'die Steiner', 'die Steins'],
    hint: 'Hänge ein -e an!',
    explanation: 'Ein Stein – viele Steine!',
  },
  straße: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Straße“?',
    correct: 'die Straßen',
    distractors: ['die Straße', 'die Sträßen', 'die Strassen'],
    hint: 'Bleibt mit ß und bekommt ein -n!',
    explanation: 'Eine Straße – viele Straßen!',
  },
  spiel: {
    questionPrompt: 'Wie heißt die Mehrzahl von „das Spiel“?',
    correct: 'die Spiele',
    distractors: ['die Spielen', 'die Spieler', 'die Spiels'],
    hint: 'Hänge ein -e an!',
    explanation: 'Ein Spiel – viele Spiele!',
  },
  spinne: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Spinne“?',
    correct: 'die Spinnen',
    distractors: ['die Spinne', 'die Spinner', 'die Spines'],
    hint: 'Hänge ein -n an!',
    explanation: 'Eine Spinne – viele Spinnen!',
  },
  sprung: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Sprung“?',
    correct: 'die Sprünge',
    distractors: ['die Sprunge', 'die Sprüngen', 'die Sprungs'],
    hint: 'Aus „u“ wird „ü“ + „-e“!',
    explanation: 'Ein Sprung – viele Sprünge!',
  },
  biene: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Biene“?',
    correct: 'die Bienen',
    distractors: ['die Biene', 'die Biener', 'die Binen'],
    hint: 'Bleibt mit „ie“ und bekommt ein -n!',
    explanation: 'Eine Biene – viele Bienen!',
  },
  tier: {
    questionPrompt: 'Wie heißt die Mehrzahl von „das Tier“?',
    correct: 'die Tiere',
    distractors: ['die Tieren', 'die Tiers', 'die Tire'],
    hint: 'Mit „ie“ und „-e“ am Ende!',
    explanation: 'Ein Tier – viele Tiere!',
  },
  brief: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Brief“?',
    correct: 'die Briefe',
    distractors: ['die Briefen', 'die Briefer', 'die Brife'],
    hint: 'Hänge ein -e an!',
    explanation: 'Ein Brief – viele Briefe!',
  },
  wiese: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Wiese“?',
    correct: 'die Wiesen',
    distractors: ['die Wiese', 'die Wieser', 'die Wisen'],
    hint: 'Hänge ein -n an!',
    explanation: 'Eine Wiese – viele Wiesen!',
  },
  apfel: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Apfel“?',
    correct: 'die Äpfel',
    distractors: ['die Apfel', 'die Apfeln', 'die Äpfeln'],
    hint: 'Aus „A“ wird „Ä“!',
    explanation: 'Ein Apfel – viele Äpfel!',
  },
  klassenraum: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Klassenraum“?',
    correct: 'die Klassenräume',
    distractors: ['die Klassenraume', 'die Klassenreume', 'die Klassenräumen'],
    hint: 'Denke an Raum → Räume!',
    explanation: 'Ein Klassenraum – viele Klassenräume!',
  },
  uhr: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Uhr“?',
    correct: 'die Uhren',
    distractors: ['die Uhre', 'die Ühren', 'die Uren'],
    hint: 'Mit Dehnungs-h und „-en“ am Ende!',
    explanation: 'Eine Uhr – viele Uhren!',
  },
  zahl: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Zahl“?',
    correct: 'die Zahlen',
    distractors: ['die Zahle', 'die Zählen', 'die Zalen'],
    hint: 'Mit Dehnungs-h und „-en“!',
    explanation: 'Eine Zahl – viele Zahlen!',
  },
  treppe: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Treppe“?',
    correct: 'die Treppen',
    distractors: ['die Treppe', 'die Trepper', 'die Trepen'],
    hint: 'Mit doppeltem p und „-n“!',
    explanation: 'Eine Treppe – viele Treppen!',
  },
  brücke: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Brücke“?',
    correct: 'die Brücken',
    distractors: ['die Brücke', 'die Brücker', 'die Brüken'],
    hint: 'Mit ck und „-n“!',
    explanation: 'Eine Brücke – viele Brücken!',
  },
  rucksack: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Rucksack“?',
    correct: 'die Rucksäcke',
    distractors: ['die Rucksacke', 'die Rucksäcken', 'die Rucksäke'],
    hint: 'Denke an Sack → Säcke!',
    explanation: 'Ein Rucksack – viele Rucksäcke!',
  },
  platz: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Platz“?',
    correct: 'die Plätze',
    distractors: ['die Platze', 'die Plätzen', 'die Pläze'],
    hint: 'Aus „a“ wird „ä“ + „-e“ (mit tz)!',
    explanation: 'Ein Platz – viele Plätze!',
  },
  vogel: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Vogel“?',
    correct: 'die Vögel',
    distractors: ['die Vogel', 'die Vogeln', 'die Fögel'],
    hint: 'Beginnt mit V und aus „o“ wird „ö“!',
    explanation: 'Ein Vogel – viele Vögel!',
  },
  vater: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Vater“?',
    correct: 'die Väter',
    distractors: ['die Vater', 'die Vatern', 'die Fäter'],
    hint: 'Beginnt mit V und aus „a“ wird „ä“!',
    explanation: 'Ein Vater – viele Väter!',
  },
  fahrrad: {
    questionPrompt: 'Wie heißt die Mehrzahl von „das Fahrrad“?',
    correct: 'die Fahrräder',
    distractors: ['die Fahrrade', 'die Farräder', 'die Fahrradern'],
    hint: 'Denke an Rad → Räder (mit h und rr)!',
    explanation: 'Ein Fahrrad – viele Fahrräder!',
  },
  geburtstag: {
    questionPrompt: 'Wie heißt die Mehrzahl von „der Geburtstag“?',
    correct: 'die Geburtstage',
    distractors: ['die Geburtstäge', 'die Geburtstagen', 'die Geburstage'],
    hint: 'Denke an Tag → Tage!',
    explanation: 'Ein Geburtstag – viele Geburtstage!',
  },
  freundschaft: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Freundschaft“?',
    correct: 'die Freundschaften',
    distractors: ['die Freundschafte', 'die Freundschäfte', 'die Freundschafften'],
    hint: 'Nomen auf -schaft bekommen „-en“!',
    explanation: 'Eine Freundschaft – viele Freundschaften!',
  },
  entdeckung: {
    questionPrompt: 'Wie heißt die Mehrzahl von „die Entdeckung“?',
    correct: 'die Entdeckungen',
    distractors: ['die Entdeckunge', 'die Entdekungen', 'die Entdeckungs'],
    hint: 'Nomen auf -ung bekommen „-en“!',
    explanation: 'Eine Entdeckung – viele Entdeckungen!',
  },
  fahren: {
    questionPrompt: 'Welche Form gehört zu „fahren“? – „Er ___ mit dem Rad.“',
    correct: 'fährt',
    distractors: ['fahrt', 'färt', 'fahret'],
    hint: 'Aus „a“ wird „ä“, und das stumme h bleibt!',
    explanation: 'fahren → er fährt (mit ä und h)!',
  },
  wohnen: {
    questionPrompt: 'Welche Form gehört zu „wohnen“? – „Sie ___ in Berlin.“',
    correct: 'wohnt',
    distractors: ['wont', 'wohnet', 'wöhnt'],
    hint: 'Das Dehnungs-h bleibt erhalten!',
    explanation: 'wohnen → sie wohnt!',
  },
  kommen: {
    questionPrompt: 'Welche Form gehört zu „kommen“? – „Er ___ gleich.“',
    correct: 'kommt',
    distractors: ['komt', 'kömmt', 'kommet'],
    hint: 'Das doppelte m bleibt erhalten!',
    explanation: 'kommen → er kommt!',
  },
  sitzen: {
    questionPrompt: 'Welche Form gehört zu „sitzen“? – „Wir haben dort ___.“',
    correct: 'gesessen',
    distractors: ['gesitzt', 'gesesen', 'gesitzen'],
    hint: 'sitzen – saß – ge...!',
    explanation: 'Perfekt von sitzen: wir haben gesessen.',
  },
  fliegen: {
    questionPrompt: 'Welche Form gehört zu „fliegen“? – „Der Vogel ___ hoch.“',
    correct: 'fliegt',
    distractors: ['fligt', 'flieget', 'vliegt'],
    hint: 'Das lange „ie“ bleibt!',
    explanation: 'fliegen → er fliegt!',
  },
  lachen: {
    questionPrompt: 'Welche Form gehört zu „lachen“? – „Gestern ___ alle Kinder.“',
    correct: 'lachten',
    distractors: ['lachen', 'lachtet', 'lagten'],
    hint: 'Präteritum (Vergangenheit) von lachen!',
    explanation: 'lachen → sie lachten!',
  },
  rechnen: {
    questionPrompt: 'Welche Form gehört zu „rechnen“? – „Du ___ sehr genau.“',
    correct: 'rechnest',
    distractors: ['rechnst', 'regnest', 'rechnet'],
    hint: 'Mit einem kleinen „e“ vor -st!',
    explanation: 'rechnen → du rechnest!',
  },
  groß: {
    questionPrompt: 'Wie steigert man „groß“ richtig?',
    correct: 'groß – größer – am größten',
    distractors: [
      'groß – großer – am großten',
      'groß – grösser – am grössten',
      'groß – mehr groß – am meisten groß',
    ],
    hint: 'Aus „o“ wird „ö“, und das „ß“ bleibt!',
    explanation: 'groß – größer – am größten (immer mit ß!).',
  },
  fleißig: {
    questionPrompt: 'Wie steigert man „fleißig“ richtig?',
    correct: 'fleißig – fleißiger – am fleißigsten',
    distractors: [
      'fleißig – fleissiger – am fleissigsten',
      'fleißig – fleißer – am fleißten',
      'fleißig – fleisiger – am fleisigsten',
    ],
    hint: 'Das „ß“ bleibt in allen Formen!',
    explanation: 'fleißig – fleißiger – am fleißigsten.',
  },
  gefährlich: {
    questionPrompt: 'Wie steigert man „gefährlich“ richtig?',
    correct: 'gefährlich – gefährlicher – am gefährlichsten',
    distractors: [
      'gefährlich – gefärlicher – am gefärlichsten',
      'gefährlich – gefahrlicher – am gefahrlichsten',
      'gefährlich – mehr gefährlich – am gefährlichsten',
    ],
    hint: 'Das „ä“ und das stumme „h“ bleiben immer!',
    explanation: 'gefährlich – gefährlicher – am gefährlichsten.',
  },
  heißen: {
    questionPrompt: 'Welche Form gehört zu „heißen“? – „Wie ___ du?“',
    correct: 'heißt',
    distractors: ['heist', 'heißst', 'heisst'],
    hint: 'Nach „ß“ kommt nur noch ein „t“!',
    explanation: 'heißen → wie heißt du?',
  },
  schließen: {
    questionPrompt: 'Welche Form gehört zu „schließen“? – „Er ___ die Tür.“',
    correct: 'schließt',
    distractors: ['schlist', 'schliesst', 'schließst'],
    hint: 'Mit „ie“ und „ß“ + „t“!',
    explanation: 'schließen → er schließt.',
  },
};

/**
 * Returns a rich German morphological variant question (Mehrzahl / Verbform / Steigerung)
 * for any curated word OR recognizable German regular noun/verb added by parents.
 */
export function getWordVariantEntry(word: string): WordVariantEntry | null {
  const clean = word.trim();
  const lower = clean.toLowerCase();
  if (WORD_VARIANTS[lower]) {
    return WORD_VARIANTS[lower];
  }

  const startsUpper =
    clean.length >= 3 &&
    clean[0] === clean[0].toUpperCase() &&
    clean[0] !== clean[0].toLowerCase();

  // Regular German noun plural heuristics for custom user-added words
  if (startsUpper) {
    if (clean.endsWith('ung') || clean.endsWith('heit') || clean.endsWith('keit') || clean.endsWith('schaft')) {
      const plural = `${clean}en`;
      return {
        questionPrompt: `Wie heißt die Mehrzahl von „die ${clean}“?`,
        correct: `die ${plural}`,
        distractors: [`die ${clean}e`, `die ${clean}s`, `die ${clean}er`],
        hint: 'Nomen auf -ung, -heit, -keit oder -schaft bekommen „-en“!',
        explanation: `Eine ${clean} – viele ${plural}!`,
      };
    }
    if (clean.endsWith('e') && clean.length >= 4) {
      const plural = `${clean}n`;
      return {
        questionPrompt: `Wie heißt die Mehrzahl von „${clean}“?`,
        correct: `die ${plural}`,
        distractors: [`die ${clean}s`, `die ${clean}er`, `die ${clean}en`],
        hint: 'Nomen auf -e hängen in der Mehrzahl meist ein -n an!',
        explanation: `${clean} → die ${plural}.`,
      };
    }
  } else if (clean.endsWith('en') && clean.length >= 5) {
    // Regular lowercase German verb
    const stem = clean.slice(0, -2);
    if (!/[td]$/.test(stem) && !stem.endsWith('n')) {
      const third = `${stem}t`;
      return {
        questionPrompt: `Welche Form passt zu „${clean}“? – „Er/Sie ___ heute.“`,
        correct: third,
        distractors: [`${stem}en`, `${stem}te`, `${stem}st`],
        hint: 'Bei er/sie/es endet das Verb im Präsens auf -t!',
        explanation: `${clean} → er/sie ${third}.`,
      };
    }
  }

  return null;
}

export interface LernwortTaskMeta {
  type: Exclude<LernwortTaskType, 'mixed'>;
  shortLabel: string;
  titlePrefix: string;
  badgeLabel: string;
  description: string;
  difficulty: DifficultyTier;
  mobCount: number;
}

export const LERNWORT_TASK_METAS: Record<Exclude<LernwortTaskType, 'mixed'>, LernwortTaskMeta> = {
  spelling: {
    type: 'spelling',
    shortLabel: 'Richtig geschrieben?',
    titlePrefix: 'Rechtschreib-Detektiv',
    badgeLabel: 'Auswahl',
    description: 'Finde unter 4 Schreibweisen das exakt richtig geschriebene Lernwort!',
    difficulty: 'easy',
    mobCount: 3,
  },
  syllables: {
    type: 'syllables',
    shortLabel: 'Silben zählen',
    titlePrefix: 'Silben-Klatscher',
    badgeLabel: 'Silben',
    description: 'Klatsche die Lernwörter mit und bestimme die genaue Silbenanzahl!',
    difficulty: 'easy',
    mobCount: 3,
  },
  casing: {
    type: 'casing',
    shortLabel: 'Groß oder klein?',
    titlePrefix: 'Groß- & Kleinschreibung',
    badgeLabel: 'Groß/Klein',
    description: 'Entscheide sicher: Wird das Lernwort mitten im Satz groß oder klein geschrieben?',
    difficulty: 'medium',
    mobCount: 4,
  },
  typing: {
    type: 'typing',
    shortLabel: 'Selbst schreiben',
    titlePrefix: 'Schreib-Meister',
    badgeLabel: 'Schreiben',
    description: 'Hör dir das Lernwort an und tippe es fehlerfrei mit Groß-/Kleinschreibung!',
    difficulty: 'medium',
    mobCount: 4,
  },
  variants: {
    type: 'variants',
    shortLabel: 'Mehrzahl & Formen',
    titlePrefix: 'Wort-Varianten',
    badgeLabel: 'Varianten',
    description: 'Meistere Mehrzahl, Verbformen und Steigerungen deiner Lernwörter!',
    difficulty: 'hard',
    mobCount: 4,
  },
};

/**
 * Dynamically returns 3 to 5 stepping-stone task types for a Lernwörter group
 * depending on the words contained in the group!
 */
export function getTaskTypesForLernwortGroup(words: string[]): Array<Exclude<LernwortTaskType, 'mixed'>> {
  const cleaned = words.map((w) => w.trim()).filter(Boolean);
  if (cleaned.length <= 2) {
    return ['spelling', 'syllables', 'typing'];
  }
  const tasks: Array<Exclude<LernwortTaskType, 'mixed'>> = [
    'spelling',
    'syllables',
    'casing',
    'typing',
  ];
  const variantCount = cleaned.filter((w) => Boolean(getWordVariantEntry(w))).length;
  if (variantCount >= 2) {
    tasks.push('variants');
  }
  return tasks;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeSingleWordQuestion(
  word: string,
  taskType: Exclude<LernwortTaskType, 'mixed'>,
  idx: number,
  groupTitle: string
): QuizQuestion {
  const w = word.trim();
  const isUpper = w.length > 0 && w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase();

  if (taskType === 'spelling') {
    const distractors = buildSpellingDistractors(w);
    return {
      id: `lw_sp_${idx}_${w}`,
      subjectId: 'lernwoerter',
      topicId: `lw_${groupTitle}`,
      difficulty: 'easy',
      kind: 'choice',
      prompt: 'Welches Lernwort ist genau RICHTIG geschrieben?',
      options: shuffle([w, ...distractors]),
      correctAnswer: w,
      caseSensitive: true,
      speakWord: w,
      lernwortTarget: w,
      hint: `Achte genau auf Groß-/Kleinschreibung und knifflige Buchstaben (${w.length} Buchstaben).`,
      explanation: `Die richtige Schreibweise lautet „${w}“.`,
    };
  }

  if (taskType === 'syllables') {
    const { count, splitHint } = countGermanSyllables(w);
    const label = (n: number) => (n === 1 ? '1 Silbe' : `${n} Silben`);
    const correctLabel = label(count);
    const allChoices = Array.from(
      new Set([
        correctLabel,
        label(1),
        label(2),
        label(3),
        label(Math.max(4, count === 4 ? 5 : 4)),
      ])
    ).slice(0, 4);

    return {
      id: `lw_sy_${idx}_${w}`,
      subjectId: 'lernwoerter',
      topicId: `lw_${groupTitle}`,
      difficulty: 'easy',
      kind: 'choice',
      prompt: `Wie viele Silben hat das Lernwort „${w}“?`,
      options: shuffle(allChoices),
      correctAnswer: correctLabel,
      speakWord: w,
      lernwortTarget: w,
      hint: 'Sprich das Wort langsam vor dich hin und klatsche bei jedem Silbenbogen!',
      explanation: splitHint
        ? `„${w}“ spricht man ${splitHint} – also ${correctLabel}!`
        : `„${w}“ hat genau ${correctLabel}!`,
    };
  }

  if (taskType === 'casing') {
    const neutralWord = w.toLowerCase();
    const correctOption = isUpper ? 'Groß geschrieben' : 'Klein geschrieben';
    return {
      id: `lw_cs_${idx}_${w}`,
      subjectId: 'lernwoerter',
      topicId: `lw_${groupTitle}`,
      difficulty: 'medium',
      kind: 'boolean',
      prompt: `Mitten im Satz: Schreibt man das Wort „${neutralWord}“ GROSS oder KLEIN?`,
      options: ['Groß geschrieben', 'Klein geschrieben'],
      correctAnswer: correctOption,
      speakWord: w,
      lernwortTarget: w,
      hint: isUpper
        ? 'Teste mit einem Begleiter (der, die, das): Kannst du ihn davor setzen?'
        : 'Ist es ein Tunwort (Verb), Wiewort (Adjektiv) oder ein kleines Satzwort?',
      explanation: isUpper
        ? `Richtig! „${w}“ wird groß geschrieben (Nomen / Namenwort).`
        : `Richtig! „${w}“ wird mitten im Satz klein geschrieben.`,
    };
  }

  if (taskType === 'variants') {
    const variant = getWordVariantEntry(w);
    if (variant) {
      return {
        id: `lw_va_${idx}_${w}`,
        subjectId: 'lernwoerter',
        topicId: `lw_${groupTitle}`,
        difficulty: 'hard',
        kind: 'choice',
        prompt: variant.questionPrompt,
        options: shuffle([variant.correct, ...variant.distractors]),
        correctAnswer: variant.correct,
        speakWord: w,
        lernwortTarget: w,
        hint: variant.hint,
        explanation: variant.explanation,
      };
    }
    // Graceful fallback if word had no variant
    return makeSingleWordQuestion(w, 'spelling', idx, groupTitle);
  }

  // Default: 'typing' (Selber schreiben mit Sprachausgabe!)
  const masked = `${w[0]}${'·'.repeat(Math.max(1, w.length - 1))}`;
  return {
    id: `lw_ty_${idx}_${w}`,
    subjectId: 'lernwoerter',
    topicId: `lw_${groupTitle}`,
    difficulty: 'medium',
    kind: 'input',
    prompt: `Hör genau zu (🔊 Vorlesen) und schreibe das Lernwort richtig! (${w.length} Buchstaben)`,
    correctAnswer: w,
    acceptedAnswers: [w],
    caseSensitive: true,
    speakWord: w,
    lernwortTarget: w,
    placeholder: 'Lernwort eintippen...',
    hint: `Anfangsbuchstabe & Länge: ${masked} (${isUpper ? 'groß am Anfang!' : 'klein am Anfang!'})`,
    explanation: `Genau richtig geschrieben: „${w}“!`,
  };
}

/**
 * Generates a battle-ready list of Lernwörter questions for a specific task type
 * OR a dynamic mixed Special Dungeon across multiple Lernwörter groups!
 */
export function buildLernwoerterBattleQuestions(params: {
  words: string[];
  taskType: LernwortTaskType;
  count: number;
  groupTitle?: string;
}): QuizQuestion[] {
  const { words, taskType, count, groupTitle = 'Lernwörter' } = params;
  const uniqueWords = Array.from(
    new Set(words.map((w) => w.trim()).filter((w) => w.length >= 2))
  );
  if (uniqueWords.length === 0) return [];

  const targetCount = Math.max(3, count);
  const picked: QuizQuestion[] = [];

  if (taskType === 'variants') {
    const variantWords = shuffle(uniqueWords.filter((w) => Boolean(getWordVariantEntry(w))));
    const fallbackWords = shuffle(uniqueWords.filter((w) => !getWordVariantEntry(w)));
    const pool = [...variantWords, ...fallbackWords];
    for (let i = 0; i < targetCount; i++) {
      const w = pool[i % pool.length];
      picked.push(makeSingleWordQuestion(w, 'variants', i, groupTitle));
    }
    return picked;
  }

  if (taskType === 'mixed') {
    const shuffled = shuffle(uniqueWords);
    const cycle: Array<Exclude<LernwortTaskType, 'mixed'>> = [
      'spelling',
      'syllables',
      'casing',
      'typing',
      'variants',
    ];
    for (let i = 0; i < targetCount; i++) {
      const w = shuffled[i % shuffled.length];
      let chosenType = cycle[i % cycle.length];
      if (chosenType === 'variants' && !getWordVariantEntry(w)) {
        chosenType = i % 2 === 0 ? 'spelling' : 'typing';
      }
      picked.push(makeSingleWordQuestion(w, chosenType, i, groupTitle));
    }
    return picked;
  }

  const shuffled = shuffle(uniqueWords);
  for (let i = 0; i < targetCount; i++) {
    const w = shuffled[i % shuffled.length];
    picked.push(makeSingleWordQuestion(w, taskType, i, groupTitle));
  }
  return picked;
}
