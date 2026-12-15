import { DifficultyTier, QuizQuestion, SubjectId, SubjectInfo, TopicDefinition } from '../types';
import { EXTRA_CURATED_GRADE_BANK } from './curriculumGradesExtra';
import { generateProceduralQuestionsForSubject } from './proceduralGeneratorsHumanities';

/**
 * Official German KMK Curriculum Subjects across Grades 1 to 10 (Grundschule + Sekundarstufe I).
 * Grade availability follows standard German Bundesländer curricula:
 * - Kl. 1–2: Mathe, Deutsch, Sachunterricht, Religion/Ethik
 * - Kl. 3–4: Mathe, Deutsch, Englisch, Sachunterricht, Religion/Ethik
 * - Kl. 5: Mathe, Deutsch, Englisch, Biologie, Geografie, Geschichte, Religion/Ethik
 * - Kl. 6: + Physik
 * - Kl. 7–10: Mathe, Deutsch, Englisch, Biologie, Physik, Chemie, Geschichte, Geografie, Politik, Informatik, Religion/Ethik
 */
export const ALL_SUBJECTS: SubjectInfo[] = [
  {
    id: 'mathe',
    name: 'Mathematik',
    shortName: 'Mathe',
    description: 'Zahlen, Rechnen, Algebra, Geometrie, Funktionen & Stochastik',
    blockColor: '#0e87b8',
    blockLight: '#49bee9',
    blockDark: '#085b7d',
    accentText: '#085b7d',
    blockLabel: 'Diamant-Mine',
    artworkUrl: '/src/assets/images/art_mathe_blocks_1797007380374.jpg',
    minGrade: 1,
    maxGrade: 10,
  },
  {
    id: 'deutsch',
    name: 'Deutsch',
    shortName: 'Deutsch',
    description: 'Lesen, Rechtschreibung, Grammatik, Aufsatz & Literatur',
    blockColor: '#c97d00',
    blockLight: '#f3b740',
    blockDark: '#8b5500',
    accentText: '#8b5500',
    blockLabel: 'Zauber-Bibliothek',
    artworkUrl: '/src/assets/images/art_deutsch_library_1797007381547.jpg',
    minGrade: 1,
    maxGrade: 10,
  },
  {
    id: 'lernwoerter',
    name: 'Lernwörter',
    shortName: 'Lernwörter',
    description: 'Eigene Grundschul-Wortlisten als Zonen: Rechtschreibung, Silben, Groß/Klein, Schreiben & Mehrzahl',
    blockColor: '#c2255c',
    blockLight: '#f783ac',
    blockDark: '#7a1539',
    accentText: '#7a1539',
    blockLabel: 'Wörter-Dorf',
    artworkUrl: '/src/assets/images/art_lernwoerter_village_1797158392703.jpg',
    minGrade: 1,
    maxGrade: 4,
  },
  {
    id: 'englisch',
    name: 'Englisch',
    shortName: 'Englisch',
    description: 'Vokabeln, Directions, Zeiten, Grammatik & Reading Comprehension',
    blockColor: '#c95c22',
    blockLight: '#ee925e',
    blockDark: '#8a3b12',
    accentText: '#8a3b12',
    blockLabel: 'Kompass-Hafen',
    artworkUrl: '/src/assets/images/art_englisch_world_1797008301659.jpg',
    minGrade: 3,
    maxGrade: 10,
  },
  {
    id: 'sachunterricht',
    name: 'Sachunterricht',
    shortName: 'Sachunterricht',
    description: 'Natur, Jahreszeiten, Tiere, Verkehr, Heimat & Experimente',
    blockColor: '#2d9a43',
    blockLight: '#5fd074',
    blockDark: '#1c692b',
    accentText: '#1c692b',
    blockLabel: 'Wasserfall-Biom',
    artworkUrl: '/src/assets/images/art_sach_nature_1797007382068.jpg',
    minGrade: 1,
    maxGrade: 4,
  },
  {
    id: 'biologie',
    name: 'Biologie',
    shortName: 'Biologie',
    description: 'Zellen, Ökosysteme, Menschlicher Körper, Genetik & Evolution',
    blockColor: '#228b44',
    blockLight: '#57cc7c',
    blockDark: '#135729',
    accentText: '#135729',
    blockLabel: 'Dschungel-Labor',
    artworkUrl: '/src/assets/images/art_sach_nature_1797007382068.jpg',
    minGrade: 5,
    maxGrade: 10,
  },
  {
    id: 'physik',
    name: 'Physik',
    shortName: 'Physik',
    description: 'Optik, Mechanik, Elektrizität, Energie & Radioaktivität',
    blockColor: '#2563eb',
    blockLight: '#60a5fa',
    blockDark: '#1d4ed8',
    accentText: '#1e40af',
    blockLabel: 'Redstone-Labor',
    artworkUrl: '/src/assets/images/art_mathe_blocks_1797007380374.jpg',
    minGrade: 6,
    maxGrade: 10,
  },
  {
    id: 'chemie',
    name: 'Chemie',
    shortName: 'Chemie',
    description: 'Stoffe, Periodensystem, Reaktionen, Säuren & Organik',
    blockColor: '#0d9488',
    blockLight: '#5eead4',
    blockDark: '#115e59',
    accentText: '#115e59',
    blockLabel: 'Braustand-Turm',
    artworkUrl: '/src/assets/images/biome_end_citadel_1797066672561.jpg',
    minGrade: 7,
    maxGrade: 10,
  },
  {
    id: 'geschichte',
    name: 'Geschichte',
    shortName: 'Geschichte',
    description: 'Steinzeit, Antike, Mittelalter, Neuzeit & 20. Jahrhundert',
    blockColor: '#9a4f23',
    blockLight: '#d98c5f',
    blockDark: '#632e10',
    accentText: '#632e10',
    blockLabel: 'Tempel-Ruine',
    artworkUrl: '/src/assets/images/biome_nether_fortress_1797066674646.jpg',
    minGrade: 5,
    maxGrade: 10,
  },
  {
    id: 'geografie',
    name: 'Erdkunde',
    shortName: 'Erdkunde',
    description: 'Deutschland, Europa, Klimazonen, Plattentektonik & Globalisierung',
    blockColor: '#3f7d20',
    blockLight: '#7ac74f',
    blockDark: '#264f12',
    accentText: '#264f12',
    blockLabel: 'Karten-Gipfel',
    artworkUrl: '/src/assets/images/minecraft_meadow_backdrop_1797005959662.jpg',
    minGrade: 5,
    maxGrade: 10,
  },
  {
    id: 'politik',
    name: 'Politik & Gesellschaft',
    shortName: 'Politik',
    description: 'Demokratie, Grundgesetz, Wirtschaft, EU & Internationale Politik',
    blockColor: '#b91c1c',
    blockLight: '#f87171',
    blockDark: '#7f1d1d',
    accentText: '#7f1d1d',
    blockLabel: 'Rats-Festung',
    artworkUrl: '/src/assets/images/minecraft_trophy_hall_1797005959205.jpg',
    minGrade: 7,
    maxGrade: 10,
  },
  {
    id: 'informatik',
    name: 'Informatik',
    shortName: 'Informatik',
    description: 'Binärzahlen, Algorithmen, Netzwerke, Datenbanken & Programmieren',
    blockColor: '#4f46e5',
    blockLight: '#818cf8',
    blockDark: '#312e81',
    accentText: '#312e81',
    blockLabel: 'Command-Kern',
    artworkUrl: '/src/assets/images/biome_end_citadel_1797066672561.jpg',
    minGrade: 7,
    maxGrade: 10,
  },
  {
    id: 'religion',
    name: 'Religion & Ethik',
    shortName: 'Religion',
    description: 'Weltreligionen, Werte, Gerechtigkeit, Ethik & Philosophie',
    blockColor: '#844ca8',
    blockLight: '#b982dc',
    blockDark: '#572c73',
    accentText: '#572c73',
    blockLabel: 'Laternen-Garten',
    artworkUrl: '/src/assets/images/art_religion_garden_1797007383409.jpg',
    minGrade: 1,
    maxGrade: 10,
  },
];

export function getSubjectsForGrade(grade: number): SubjectInfo[] {
  const g = Math.min(10, Math.max(1, Math.round(grade || 4)));
  return ALL_SUBJECTS.filter((s) => g >= (s.minGrade ?? 1) && g <= (s.maxGrade ?? 10));
}

export function getSubjectByIdAny(id: SubjectId): SubjectInfo {
  return ALL_SUBJECTS.find((s) => s.id === id) || ALL_SUBJECTS[0];
}

// =========================================================================
// AUTHENTIC GERMAN KMK LEHRPLAN TOPICS FOR GRADES 1–3 & 5–10
// (Grade 4 keeps its existing 20 hand-crafted topics in curriculum.ts!)
// Natural topic counts vary realistically per subject (3 to 6 topics!)
// =========================================================================

interface GradeTopicSeed {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
}

const GRADE_TOPICS_TABLE: Record<number, Partial<Record<SubjectId, GradeTopicSeed[]>>> = {
  // ===== KLASSE 1 =====
  1: {
    mathe: [
      { slug: 'zr10', title: 'Zahlen & Zählen bis 10', shortTitle: 'Bis 10', description: 'Zahlen erkennen, Vorgänger, Nachfolger und Verliebte Zahlen' },
      { slug: 'zr20_plus', title: 'Plus & Minus bis 20', shortTitle: 'Plus & Minus', description: 'Addieren und Subtrahieren im Zahlenraum bis 20' },
      { slug: 'formen', title: 'Formen & Muster', shortTitle: 'Formen', description: 'Kreis, Dreieck, Quadrat, Rechteck und Muster fortsetzen' },
      { slug: 'geld_zeit', title: 'Euro, Cent & Uhrzeit', shortTitle: 'Geld & Uhr', description: 'Volle Stunden lesen und einfache Beträge in Euro rechnen' },
    ],
    deutsch: [
      { slug: 'laute', title: 'Buchstaben & Anlaute', shortTitle: 'Anlaute', description: 'Selbstlaute (Vokale), Mitlaute und Silben klatschen' },
      { slug: 'lesen', title: 'Erste Wörter & Sätze lesen', shortTitle: 'Erstlesen', description: 'Kurze Sätze verstehen und Reimwörter finden' },
      { slug: 'artikel', title: 'Begleiter: der, die, das', shortTitle: 'der/die/das', description: 'Nomen großschreiben und den richtigen Artikel finden' },
    ],
    sachunterricht: [
      { slug: 'jahreszeiten', title: 'Jahreszeiten & Wetter', shortTitle: 'Jahreszeiten', description: 'Frühling, Sommer, Herbst, Winter und Monate' },
      { slug: 'tiere', title: 'Haustiere & Waldtiere', shortTitle: 'Tiere', description: 'Wie Tiere leben, fressen und überwintern' },
      { slug: 'verkehr', title: 'Sicher auf dem Schulweg', shortTitle: 'Schulweg', description: 'Ampel, Zebrastreifen und sicher über die Straße gehen' },
    ],
    religion: [
      { slug: 'freundschaft', title: 'Freundschaft & Teilen', shortTitle: 'Freundschaft', description: 'Gut zusammenleben, helfen und fair teilen' },
      { slug: 'feste', title: 'Feste im Jahreskreis', shortTitle: 'Feste', description: 'St. Martin, Weihnachten, Ostern und Erntedank' },
      { slug: 'schoepfung', title: 'Unsere bunte Erde', shortTitle: 'Schöpfung', description: 'Achtsam mit Natur, Tieren und Pflanzen umgehen' },
    ],
  },

  // ===== KLASSE 2 =====
  2: {
    mathe: [
      { slug: 'zr100', title: 'Rechnen bis 100', shortTitle: 'Bis 100', description: 'Zehner und Einer, Plus und Minus mit Zehnerübergang' },
      { slug: 'kleines1x1', title: 'Das kleine Einmaleins', shortTitle: 'Kleines 1×1', description: 'Malaufgaben und Geteiltaufgaben der Reihen 1 bis 10' },
      { slug: 'laengen', title: 'Zentimeter, Meter & Uhrzeit', shortTitle: 'Längen & Uhr', description: 'Messen mit Lineal, halbe und Viertelstunden lesen' },
      { slug: 'koerper', title: 'Flächen, Körper & Symmetrie', shortTitle: 'Geometrie', description: 'Würfel, Kugel, Zylinder und Spiegelbilder erkennen' },
    ],
    deutsch: [
      { slug: 'wortarten', title: 'Nomen, Verben & Adjektive', shortTitle: 'Wortarten', description: 'Namenwörter, Tunwörter und Wiewörter sicher unterscheiden' },
      { slug: 'abc', title: 'Das ABC & Wörterbuch', shortTitle: 'ABC', description: 'Wörter nach dem Alphabet ordnen und Mehrzahl bilden' },
      { slug: 'satzzeichen', title: 'Satzarten & Satzzeichen', shortTitle: 'Satzzeichen', description: 'Aussagesatz (.), Fragesatz (?) und Ausrufesatz (!)' },
      { slug: 'rechtschreibung', title: 'Umlaute & Doppel-Mitlaute', shortTitle: 'Rechtschreibung', description: 'ä/ö/ü, ie, Sp/St und kurze Selbstlaute erkennen' },
    ],
    sachunterricht: [
      { slug: 'pflanzen', title: 'Pflanzen & Wiese', shortTitle: 'Pflanzen', description: 'Wurzel, Stängel, Blüte und Wachstum von Pflanzen' },
      { slug: 'gesundheit', title: 'Gesund essen & Zähne', shortTitle: 'Gesundheit', description: 'Ernährungspyramide, Vitamine und Zahnpflege' },
      { slug: 'zeit', title: 'Kalender, Wochen & Monate', shortTitle: 'Kalender', description: 'Tage, Wochen, Monate und Jahreszeiten sicher kennen' },
    ],
    religion: [
      { slug: 'miteinander', title: 'Streiten & Versöhnen', shortTitle: 'Versöhnung', description: 'Gefühle verstehen, um Entschuldigung bitten und verzeihen' },
      { slug: 'bibel', title: 'Geschichten aus der Bibel', shortTitle: 'Bibel', description: 'Arche Noah, David und Goliath und Gleichnisse' },
      { slug: 'gemeinschaft', title: 'Füreinander da sein', shortTitle: 'Helfen', description: 'Nächstenliebe im Alltag und in der Klasse' },
    ],
  },

  // ===== KLASSE 3 =====
  3: {
    mathe: [
      { slug: 'zr1000', title: 'Zahlenraum bis 1.000', shortTitle: 'Bis 1.000', description: 'Hunderter, Zehner, Einer, Runden und Nachbarzahlen' },
      { slug: 'schriftlich', title: 'Schriftlich Addieren & Subtrahieren', shortTitle: 'Schriftlich', description: 'Stellengerecht untereinander rechnen mit Übertrag' },
      { slug: 'mal_geteilt', title: 'Einmaleins & Teilen mit Rest', shortTitle: 'Mal & Rest', description: 'Zehner-Einmaleins, Halbschriftliches Rechnen und Rest' },
      { slug: 'gewichte', title: 'Gewichte, Längen & Zeitspannen', shortTitle: 'Größen', description: 'Gramm/Kilogramm, Millimeter/Kilometer und Fahrpläne' },
      { slug: 'geometrie3', title: 'Würfelnetze & Rechte Winkel', shortTitle: 'Geometrie', description: 'Körpernetze, parallele Linien und rechte Winkel' },
    ],
    deutsch: [
      { slug: 'zeiten3', title: 'Gegenwart & Vergangenheit', shortTitle: 'Zeitformen', description: 'Präsens, Präteritum und Perfekt sicher unterscheiden' },
      { slug: 'wortfamilien', title: 'Wortfamilien & Zusammengesetzte Nomen', shortTitle: 'Wortfamilien', description: 'Wortstämme, Vorsilben und Nomen-Zusammensetzungen' },
      { slug: 'rechtschreibung3', title: 'ck, tz, ie & Dehnungs-h', shortTitle: 'Rechtschreibung', description: 'Kurze und lange Vokale richtig schreiben' },
      { slug: 'satzglieder3', title: 'Subjekt & Prädikat', shortTitle: 'Satzglieder', description: 'Wer oder was? Was tut jemand? Sätze umstellen' },
    ],
    englisch: [
      { slug: 'greetings', title: 'Greetings, Numbers & Colours', shortTitle: 'Basics', description: 'Begrüßungen, Zahlen bis 20 und Farben auf Englisch' },
      { slug: 'animals_school', title: 'Animals, School & Family', shortTitle: 'Vokabeln', description: 'Tiere, Schulsachen und Familienmitglieder benennen' },
      { slug: 'food_body', title: 'Food, Body & Clothes', shortTitle: 'Alltag', description: 'Essen, Körperteile und Kleidung verstehen' },
    ],
    sachunterricht: [
      { slug: 'wasser', title: 'Wasserkreislauf & Aggregatzustände', shortTitle: 'Wasser', description: 'Fest, flüssig, gasförmig und der Kreislauf des Wassers' },
      { slug: 'feuer', title: 'Feuer & Feuerwehr', shortTitle: 'Feuer', description: 'Verbrennungsdreieck, Brandschutz und Notruf 112' },
      { slug: 'wald', title: 'Lebensraum Wald', shortTitle: 'Wald', description: 'Stockwerke des Waldes, Laub- und Nadelbäume' },
      { slug: 'heimat', title: 'Gemeinde, Karten & Kompass', shortTitle: 'Karten', description: 'Himmelsrichtungen, Legende und Orientierung im Ort' },
    ],
    religion: [
      { slug: 'weltreligionen3', title: 'Kirchen, Synagogen & Moscheen', shortTitle: 'Gotteshäuser', description: 'Orte des Glaubens und gemeinsame Symbole entdecken' },
      { slug: 'regeln', title: 'Goldene Regel & Gerechtigkeit', shortTitle: 'Werte', description: 'Fairness, Mut und Zivilcourage im Alltag' },
      { slug: 'vorbilder', title: 'Mutige Vorbilder', shortTitle: 'Vorbilder', description: 'Menschen, die anderen geholfen haben' },
    ],
  },

  // ===== KLASSE 5 =====
  5: {
    mathe: [
      { slug: 'natuerliche', title: 'Natürliche Zahlen & Potenzen', shortTitle: 'Große Zahlen', description: 'Millionen, Milliarden, Runden, Zweierpotenzen & Rechengesetze' },
      { slug: 'schriftlich_mult', title: 'Schriftlich Multiplizieren & Dividieren', shortTitle: 'Mal & Geteilt', description: 'Punkt-vor-Strich, Klammern und schriftliche Division' },
      { slug: 'koordinaten', title: 'Koordinatensystem, Winkel & Flächen', shortTitle: 'Geometrie', description: 'Achsensymmetrie, Umfang & Flächeninhalt von Rechtecken' },
      { slug: 'groessen5', title: 'Größen, Maßstab & Sachrechnen', shortTitle: 'Maßstab', description: 'Umrechnen von Einheiten und Kartenmaßstäbe berechnen' },
      { slug: 'brueche_start', title: 'Erste Brüche & Anteile', shortTitle: 'Brüche-Start', description: 'Zähler, Nenner und einfache Bruchteile bestimmen' },
    ],
    deutsch: [
      { slug: 'wortarten5', title: 'Alle Wortarten sicher bestimmen', shortTitle: 'Wortarten', description: 'Nomen, Verben, Adjektive, Pronomen, Präpositionen & Konjunktionen' },
      { slug: 'satzglieder5', title: 'Satzglieder & 4 Fälle (Kasus)', shortTitle: '4 Fälle', description: 'Nominativ, Genitiv, Dativ, Akkusativ und Adverbiale' },
      { slug: 'rechtschreibung5', title: 's/ss/ß, Groß- & Kleinschreibung', shortTitle: 'Rechtschreibung', description: 'Nominalisierung, Dehnung, Schärfung und Kommaregeln' },
      { slug: 'maerchen', title: 'Märchen, Fabeln & Erzählungen', shortTitle: 'Literatur', description: 'Aufbau von Erzählungen, Merkmale von Märchen und Fabeln' },
    ],
    englisch: [
      { slug: 'present_simple', title: 'Simple Present & to be', shortTitle: 'Simple Present', description: 'Bejahte Sätze, Verneinung mit don’t/doesn’t und Fragen mit do/does' },
      { slug: 'present_prog', title: 'Present Progressive & Everyday Life', shortTitle: 'Progressive', description: 'Gerade ablaufende Handlungen (-ing) und Freizeit-Vokabeln' },
      { slug: 'directions5', title: 'Directions, Town & Prepositions', shortTitle: 'Directions', description: 'Wegbeschreibungen, Orte in der Stadt und Präpositionen' },
      { slug: 'pronouns5', title: 'Pronouns, have got & Plurals', shortTitle: 'Grammatik', description: 'Personal- und Possessivpronomen, Mehrzahl und Uhrzeiten' },
    ],
    biologie: [
      { slug: 'kennzeichen', title: 'Kennzeichen des Lebens & Wirbeltiere', shortTitle: 'Wirbeltiere', description: 'Die 5 Wirbeltierklassen: Säugetiere, Vögel, Reptilien, Amphibien, Fische' },
      { slug: 'skelett', title: 'Menschlicher Körper: Skelett & Muskeln', shortTitle: 'Körper', description: 'Knochen, Gelenke, Wirbelsäule und Atmung' },
      { slug: 'bluetenpflanzen', title: 'Blütenpflanzen & Bestäubung', shortTitle: 'Pflanzen', description: 'Aufbau einer Blüte, Bestäubung und Samenverbreitung' },
    ],
    geografie: [
      { slug: 'planet_erde', title: 'Planet Erde, Kontinente & Ozeane', shortTitle: 'Erde', description: 'Die 7 Kontinente, Weltmeere, Äquator und Gradnetz' },
      { slug: 'deutschland5', title: 'Deutschland: Großlandschaften & Flüsse', shortTitle: 'Deutschland', description: 'Nordsee bis Alpen, Bundesländer und große Flüsse' },
      { slug: 'landwirtschaft', title: 'Landwirtschaft & Ernährung', shortTitle: 'Landwirtschaft', description: 'Ackerbau, Viehhaltung und ökologische Landwirtschaft' },
    ],
    geschichte: [
      { slug: 'steinzeit', title: 'Alt- & Jungsteinzeit', shortTitle: 'Steinzeit', description: 'Jäger und Sammler, Sesshaftwerdung, Feuer und Werkzeuge' },
      { slug: 'aegypten', title: 'Das Alte Ägypten & der Nil', shortTitle: 'Ägypten', description: 'Pharaonen, Pyramiden, Hieroglyphen und Nilschwemme' },
      { slug: 'griechenland', title: 'Antikes Griechenland', shortTitle: 'Griechenland', description: 'Polis, Athener Demokratie, Sparta und Olympische Spiele' },
    ],
    religion: [
      { slug: 'weltreligionen5', title: 'Judentum, Christentum & Islam', shortTitle: 'Religionen', description: 'Gemeinsame Wurzeln, heilige Schriften und Feste' },
      { slug: 'gemeinschaft5', title: 'Miteinander, Respekt & Verantwortung', shortTitle: 'Ethik', description: 'Vorurteile abbauen und Verantwortung übernehmen' },
      { slug: 'bibel5', title: 'Entstehung der Bibel', shortTitle: 'Bibelkunde', description: 'Altes und Neues Testament und ihre Geschichten' },
    ],
  },

  // ===== KLASSE 6 =====
  6: {
    mathe: [
      { slug: 'teilbarkeit', title: 'Teilbarkeit, Primzahlen, ggT & kgV', shortTitle: 'Teilbarkeit', description: 'Teilbarkeitsregeln, Primfaktorzerlegung, ggT und kgV' },
      { slug: 'brueche', title: 'Bruchrechnung: Kürzen, Erweitern & Rechnen', shortTitle: 'Brüche', description: 'Brüche addieren, subtrahieren, multiplizieren und dividieren' },
      { slug: 'dezimal', title: 'Dezimalzahlen & Umwandlungen', shortTitle: 'Dezimalzahlen', description: 'Kommazahlen vergleichen, runden und mit ihnen rechnen' },
      { slug: 'winkel_kreis', title: 'Winkel, Kreise & Symmetrie', shortTitle: 'Winkel & Kreis', description: 'Winkelarten, Winkel messen und Dreh-/Punktsymmetrie' },
      { slug: 'volumen6', title: 'Volumen & Oberfläche von Quadern', shortTitle: 'Volumen', description: 'Rauminhalte in cm³/dm³/Liter berechnen' },
    ],
    deutsch: [
      { slug: 'satzarten6', title: 'Hauptsatz, Nebensatz & Kommas', shortTitle: 'Satzbau', description: 'Satzreihe, Satzgefüge, Relativsätze und Zeichensetzung' },
      { slug: 'zeiten6', title: 'Alle 6 Zeitformen des Verbs', shortTitle: '6 Zeitformen', description: 'Präsens, Präteritum, Perfekt, Plusquamperfekt, Futur I & II' },
      { slug: 'berichten', title: 'Berichten, Beschreiben & Fabeln', shortTitle: 'Textsorten', description: 'Sachlicher Bericht, Vorgangsbeschreibung und Sagen/Fabeln' },
      { slug: 'rechtschreibung6', title: 'das/dass & Fremdwörter', shortTitle: 'das / dass', description: 'Konjunktion dass vs. Artikel/Pronomen das sicher unterscheiden' },
    ],
    englisch: [
      { slug: 'simple_past', title: 'Simple Past (regular & irregular)', shortTitle: 'Simple Past', description: 'Vergangenheit bilden, did/didn’t und unregelmäßige Verben' },
      { slug: 'future6', title: 'going-to & will-Future', shortTitle: 'Future', description: 'Pläne und Vorhersagen auf Englisch ausdrücken' },
      { slug: 'comparison', title: 'Adjectives: Comparison & Adverbs', shortTitle: 'Steigerung', description: 'bigger/biggest, more/most interesting und Adverbien' },
      { slug: 'some_any', title: 'some/any, Modal Verbs & UK', shortTitle: 'some / any', description: 'some/any, must/mustn’t/needn’t und Landeskunde Großbritannien' },
    ],
    biologie: [
      { slug: 'sinnesorgane', title: 'Sinnesorgane: Auge & Ohr', shortTitle: 'Sinne', description: 'Wie wir sehen, hören und Reize im Gehirn verarbeiten' },
      { slug: 'ernaehrung6', title: 'Nährstoffe & Verdauung', shortTitle: 'Verdauung', description: 'Kohlenhydrate, Fette, Eiweiße und Weg der Nahrung' },
      { slug: 'oekosystem_wiese', title: 'Ökosystem Wald & Wiese', shortTitle: 'Ökosystem', description: 'Nahrungsketten, Fotosynthese-Grundlagen und Bodenlebewesen' },
    ],
    physik: [
      { slug: 'optik', title: 'Optik: Licht, Schatten & Reflexion', shortTitle: 'Optik', description: 'Lichtausbreitung, Schattenbildung, Spiegel und Mondphasen' },
      { slug: 'akustik', title: 'Akustik: Schall, Tonhöhe & Lautstärke', shortTitle: 'Akustik', description: 'Schwingungen, Frequenz (Hz), Dezibel und Schallgeschwindigkeit' },
      { slug: 'magnetismus', title: 'Magnetismus & einfacher Stromkreis', shortTitle: 'Magnet & Strom', description: 'Magnetpole, Kompass, Leiter, Nichtleiter und Schaltkreise' },
      { slug: 'waerme', title: 'Wärmelehre & Temperatur', shortTitle: 'Wärme', description: 'Thermometer, Ausdehnung bei Wärme und Aggregatzustände' },
    ],
    geschichte: [
      { slug: 'rom', title: 'Das Römische Reich', shortTitle: 'Römer', description: 'Republik, Kaiserzeit, Limes, Alltag und Untergang Roms' },
      { slug: 'mittelalter', title: 'Leben im Mittelalter', shortTitle: 'Mittelalter', description: 'Ständegesellschaft, Ritter, Burgen, Klöster und Städte' },
      { slug: 'entdecker', title: 'Entdeckungen & Buchdruck', shortTitle: 'Neuzeit', description: 'Gutenberg, Kolumbus und der Beginn der Neuzeit' },
    ],
    geografie: [
      { slug: 'europa', title: 'Europa: Länder, Hauptstädte & Gebirge', shortTitle: 'Europa', description: 'Topografie Europas, Alpen, Meere und EU-Grundlagen' },
      { slug: 'klima_europa', title: 'Wetter, Klima & Tourismus', shortTitle: 'Klima', description: 'Klimadiagramme lesen, See- vs. Landklima und Tourismus' },
      { slug: 'stadt_land', title: 'Stadt, Land & Verkehr', shortTitle: 'Stadt & Land', description: 'Struktur von Städten, Infrastruktur und Nachhaltigkeit' },
    ],
    religion: [
      { slug: 'islam_buddhismus', title: 'Weltreligionen im Überblick', shortTitle: 'Weltreligionen', description: 'Die fünf großen Weltreligionen und ihre Grundgedanken' },
      { slug: 'gewissen', title: 'Gewissen, Freiheit & Verantwortung', shortTitle: 'Gewissen', description: 'Ethische Entscheidungen im Alltag treffen' },
      { slug: 'gleichnisse', title: 'Gleichnisse & Symbole', shortTitle: 'Symbole', description: 'Bildhafte Sprache verstehen und deuten' },
    ],
  },

  // ===== KLASSE 7 =====
  7: {
    mathe: [
      { slug: 'rationale', title: 'Rationale Zahlen (Plus & Minus)', shortTitle: 'Rationale Zahlen', description: 'Negative Zahlen ordnen, addieren, subtrahieren, multiplizieren' },
      { slug: 'zuordnungen', title: 'Proportionale & Antiproportionale Zuordnungen', shortTitle: 'Dreisatz', description: 'Dreisatz sicher anwenden und Graphen lesen' },
      { slug: 'prozent', title: 'Prozentrechnung & Zinsen', shortTitle: 'Prozent', description: 'Grundwert, Prozentwert, Prozentsatz, Rabatt und Zinsen' },
      { slug: 'terme7', title: 'Terme & lineare Gleichungen', shortTitle: 'Terme', description: 'Variablen zusammenfassen, Klammern auflösen und x bestimmen' },
      { slug: 'dreiecke', title: 'Dreiecke, Winkelsätze & Kongruenz', shortTitle: 'Dreiecke', description: 'Innenwinkelsumme 180°, Neben-/Scheitelwinkel und SSS/SWS' },
    ],
    deutsch: [
      { slug: 'aktiv_passiv', title: 'Aktiv, Passiv & Konjunktiv I', shortTitle: 'Aktiv/Passiv', description: 'Vorgangspassiv bilden und indirekte Rede erkennen' },
      { slug: 'balladen', title: 'Balladen, Lyrik & Stilmittel', shortTitle: 'Balladen', description: 'Reimschema, Metapher, Vergleich und Personifikation' },
      { slug: 'inhaltsangabe', title: 'Inhaltsangabe & Argumentieren', shortTitle: 'Aufsatz', description: 'Präsens, sachlicher Stil, These-Argument-Beispiel' },
      { slug: 'zeichensetzung7', title: 'Kommasetzung & Rechtschreibung', shortTitle: 'Kommas', description: 'Infinitivgruppen, Nebensätze und Getrennt-/Zusammenschreibung' },
    ],
    englisch: [
      { slug: 'present_perfect', title: 'Present Perfect vs. Simple Past', shortTitle: 'Pres. Perfect', description: 'since/for, signal words und Partizipformen (3. Form)' },
      { slug: 'if_clauses1', title: 'Conditional Sentences (If-Clauses I & II)', shortTitle: 'If-Clauses', description: 'Bedingungssätze Typ 1 und Typ 2 sicher anwenden' },
      { slug: 'relative_clauses', title: 'Relative Clauses & Contact Clauses', shortTitle: 'Relativsätze', description: 'who, which, whose, that richtig verwenden' },
      { slug: 'passive7', title: 'Passive Voice & UK/USA Landeskunde', shortTitle: 'Passive', description: 'Passiv im Present/Past und englischsprachige Kultur' },
    ],
    biologie: [
      { slug: 'zellen', title: 'Zellbiologie & Mikroskopie', shortTitle: 'Zellen', description: 'Tier- und Pflanzenzelle, Zellkern, Chloroplasten und Zellwand' },
      { slug: 'fotosynthese', title: 'Fotosynthese & Zellatmung', shortTitle: 'Fotosynthese', description: 'Wie Pflanzen aus Licht, Wasser und CO₂ Glucose und O₂ bilden' },
      { slug: 'oekosystem_see', title: 'Ökosystem Wald, See & Stoffkreisläufe', shortTitle: 'Ökologie', description: 'Produzenten, Konsumenten, Destruenten und Nahrungsnetze' },
    ],
    physik: [
      { slug: 'mechanik', title: 'Mechanik: Kraft, Masse & Dichte', shortTitle: 'Mechanik', description: 'Newton (N), Gewichtskraft F=m·g, Hebelgesetz und Dichte ρ=m/V' },
      { slug: 'geschwindigkeit', title: 'Bewegung & Geschwindigkeit', shortTitle: 'Geschwindigkeit', description: 'v = s / t, Einheiten m/s und km/h umrechnen' },
      { slug: 'optik_linsen', title: 'Brechung, Linsen & Farben', shortTitle: 'Linsen', description: 'Sammellinse, Zerstreuungslinse, Spektrum und Prisma' },
    ],
    chemie: [
      { slug: 'stoffe', title: 'Stoffeigenschaften & Trennverfahren', shortTitle: 'Stoffe', description: 'Gemische, Reinstoffe, Filtrieren, Destillieren & Chromatografie' },
      { slug: 'teilchen', title: 'Teilchenmodell & Aggregatzustände', shortTitle: 'Teilchen', description: 'Diffusion, Schmelzen, Verdampfen und Brownsche Bewegung' },
      { slug: 'reaktion', title: 'Chemische Reaktionen & Verbrennung', shortTitle: 'Reaktionen', description: 'Edukte, Produkte, exotherm/endotherm, Oxidation und Massenerhaltung' },
    ],
    geschichte: [
      { slug: 'reformation', title: 'Reformation & Dreißigjähriger Krieg', shortTitle: 'Reformation', description: 'Martin Luther, 95 Thesen und Glaubensspaltung in Europa' },
      { slug: 'absolutismus', title: 'Absolutismus & Aufklärung', shortTitle: 'Aufklärung', description: 'Ludwig XIV., Gewaltenteilung nach Montesquieu und Menschenrechte' },
      { slug: 'franz_rev', title: 'Französische Revolution', shortTitle: 'Revolution', description: 'Sturm auf die Bastille 1789, Freiheit-Gleichheit-Brüderlichkeit' },
    ],
    geografie: [
      { slug: 'klimazonen', title: 'Klimazonen & Vegetationszonen', shortTitle: 'Klimazonen', description: 'Tropen, Subtropen, Gemäßigte Zone und Polarzone' },
      { slug: 'regenwald', title: 'Tropischer Regenwald & Wüsten', shortTitle: 'Regenwald', description: 'Nährstoffkreislauf, Abholzung und Trockengebiete' },
      { slug: 'tektonik', title: 'Plattentektonik, Vulkane & Erdbeben', shortTitle: 'Tektonik', description: 'Kontinentalverschiebung, Schalenbau der Erde und Vulkanismus' },
    ],
    politik: [
      { slug: 'rechte_jugend', title: 'Kinder- & Jugendrechte (JuSchG)', shortTitle: 'Jugendrechte', description: 'Rechte, Pflichten, Strafmündigkeit ab 14 und Geschäftsfähigkeit' },
      { slug: 'medien', title: 'Medien, Fake News & Datenschutz', shortTitle: 'Medien', description: 'Quellen prüfen, Urheberrecht und sicher im Netz' },
      { slug: 'kommune', title: 'Demokratie in Schule & Gemeinde', shortTitle: 'Kommune', description: 'Gemeinderat, Bürgermeister und Mitbestimmung' },
    ],
    informatik: [
      { slug: 'binaer', title: 'Binärzahlen & Codierung', shortTitle: 'Binärsystem', description: 'Bits, Bytes, Dualzahlen umrechnen und ASCII-Code' },
      { slug: 'algorithmen7', title: 'Algorithmen, Schleifen & Bedingungen', shortTitle: 'Algorithmen', description: 'Wenn-Dann-Sonst, Zählschleifen und Variablen' },
      { slug: 'netzwerke7', title: 'Computer, Internet & Sicherheit', shortTitle: 'Internet', description: 'EVA-Prinzip, IP-Adresse, Passwortsicherheit und Phishing' },
    ],
    religion: [
      { slug: 'propheten', title: 'Gerechtigkeit & Menschenwürde', shortTitle: 'Menschenwürde', description: 'Einsatz für Schwächere, Zivilcourage und Menschenrechte' },
      { slug: 'buddhismus_hindu', title: 'Hinduismus & Buddhismus', shortTitle: 'Fernost', description: 'Karma, Wiedergeburt, Vier Edle Wahrheiten und Achtfacher Pfad' },
      { slug: 'identitaet', title: 'Wer bin ich? Werte & Vorbilder', shortTitle: 'Identität', description: 'Selbstbild, Gruppendruck und eigene Entscheidungen' },
    ],
  },

  // ===== KLASSE 8 =====
  8: {
    mathe: [
      { slug: 'terme_binome', title: 'Terme, Ausmultiplizieren & Binomische Formeln', shortTitle: 'Binome', description: '(a+b)², (a-b)², (a+b)(a-b) und Faktorisieren' },
      { slug: 'lineare_funk', title: 'Lineare Funktionen (y = m·x + b)', shortTitle: 'Lin. Funktionen', description: 'Steigung m, y-Achsenabschnitt b und Nullstellen berechnen' },
      { slug: 'lgs', title: 'Lineare Gleichungssysteme (LGS)', shortTitle: 'LGS', description: 'Einsetzungs-, Gleichsetzungs- und Additionsverfahren' },
      { slug: 'flaechen8', title: 'Flächeninhalt: Dreieck, Parallelogramm, Trapez', shortTitle: 'Flächen', description: 'Flächenformeln und Prismen berechnen' },
      { slug: 'wahrscheinlichkeit8', title: 'Wahrscheinlichkeit & Laplace', shortTitle: 'Stochastik', description: 'Baumdiagramme, Pfadregeln und Laplace-Versuche' },
    ],
    deutsch: [
      { slug: 'eroerterung', title: 'Lineare & Dialektische Erörterung', shortTitle: 'Erörterung', description: 'Pro- und Kontra-Argumente gliedern und überzeugend schreiben' },
      { slug: 'konjunktiv', title: 'Indirekte Rede (Konjunktiv I & II)', shortTitle: 'Konjunktiv', description: 'Aussagen korrekt wiedergeben und Irrealis bilden' },
      { slug: 'kurzgeschichten', title: 'Kurzgeschichten & Novellen analysieren', shortTitle: 'Textanalyse', description: 'Erzählperspektive, offener Anfang/Schluss und Wendepunkt' },
      { slug: 'zeitung', title: 'Medien, Reportage & Kommentar', shortTitle: 'Medien', description: 'Nachricht vs. Meinung unterscheiden und Quellen bewerten' },
    ],
    englisch: [
      { slug: 'past_perfect', title: 'Past Perfect & Past Progressive', shortTitle: 'Past Tenses', description: 'Vorvergangenheit (had + 3. Form) und Verlaufsform' },
      { slug: 'reported_speech', title: 'Reported Speech (Indirekte Rede)', shortTitle: 'Reported Speech', description: 'Backshift of tenses, Pronomen- und Ortsanpassung' },
      { slug: 'if_clauses3', title: 'If-Clauses Typ I, II & III', shortTitle: 'If-Clauses', description: 'Alle drei Bedingungssätze sicher unterscheiden' },
      { slug: 'usa', title: 'USA: History, Geography & Vocab', shortTitle: 'USA', description: 'Landeskunde Vereinigte Staaten und erweiterter Wortschatz' },
    ],
    biologie: [
      { slug: 'immunsystem', title: 'Immunsystem, Bakterien & Viren', shortTitle: 'Immunsystem', description: 'Antikörper, Impfungen, Antibiotika vs. Viren' },
      { slug: 'blutkreislauf', title: 'Herz, Blutkreislauf & Atmung', shortTitle: 'Herz & Blut', description: 'Arterien, Venen, rote/weiße Blutkörperchen und Gasaustausch' },
      { slug: 'nervensystem', title: 'Nervensystem & Hormone', shortTitle: 'Nerven', description: 'Neuron, Synapse, Reflexbogen und Blutzuckerregulation' },
    ],
    physik: [
      { slug: 'elektrizitaet', title: 'Elektrizität: U, I, R & Ohmsches Gesetz', shortTitle: 'Strom (U=R·I)', description: 'Spannung (V), Stromstärke (A), Widerstand (Ω), Reihen-/Parallelschaltung' },
      { slug: 'energie', title: 'Energie, Arbeit & Leistung', shortTitle: 'Energie', description: 'Joule, Watt, Energieerhaltung, Lage- und Bewegungsenergie' },
      { slug: 'druck', title: 'Druck in Flüssigkeiten & Gasen', shortTitle: 'Druck', description: 'p = F / A, Pascal, Auftrieb und Luftdruck' },
    ],
    chemie: [
      { slug: 'atombau', title: 'Atombau & Periodensystem (PSE)', shortTitle: 'Atome & PSE', description: 'Protonen, Neutronen, Elektronen, Hauptgruppen und Perioden' },
      { slug: 'bindungen', title: 'Ionenbindung, Salze & Elektronenpaarbindung', shortTitle: 'Bindungen', description: 'Edelgasregel, NaCl, Moleküle und Wertigkeit' },
      { slug: 'gleichungen', title: 'Reaktionsgleichungen ausgleichen', shortTitle: 'Gleichungen', description: 'Gesetz der Erhaltung der Masse und Stöchiometrie' },
    ],
    geschichte: [
      { slug: 'industrialisierung', title: 'Industrielle Revolution & Soziale Frage', shortTitle: 'Industrie', description: 'Dampfmaschine, Fabrikarbeit, Eisenbahn und Sozialgesetze' },
      { slug: 'kaiserreich', title: '1848 & Deutsches Kaiserreich 1871', shortTitle: 'Kaiserreich', description: 'Paulskirche, Bismarck und Reichsgründung' },
      { slug: 'imperialismus', title: 'Imperialismus & Erster Weltkrieg', shortTitle: '1. Weltkrieg', description: 'Kolonialismus, Julikrise 1914 und Folgen des Krieges' },
    ],
    geografie: [
      { slug: 'bevoelkerung', title: 'Weltbevölkerung & Megastädte', shortTitle: 'Bevölkerung', description: 'Alterspyramiden, Urbanisierung und Migration' },
      { slug: 'wirtschaft8', title: 'Wirtschaftssektoren & Strukturwandel', shortTitle: 'Wirtschaft', description: 'Primärer, sekundärer und tertiärer Sektor' },
      { slug: 'klimawandel8', title: 'Treibhauseffekt & Klimawandel', shortTitle: 'Klimawandel', description: 'Natürlicher vs. anthropogener Treibhauseffekt und Folgen' },
    ],
    politik: [
      { slug: 'grundgesetz', title: 'Grundgesetz & Grundrechte', shortTitle: 'Grundgesetz', description: 'Artikel 1–19 GG, Menschenwürde, Meinungs- und Pressefreiheit' },
      { slug: 'gewaltenteilung', title: 'Gewaltenteilung & Bundestag', shortTitle: 'Gewalten', description: 'Legislative, Exekutive, Judikative und Gesetzgebung' },
      { slug: 'marktwirtschaft', title: 'Soziale Marktwirtschaft', shortTitle: 'Wirtschaft', description: 'Angebot, Nachfrage, Wettbewerb und Sozialstaat' },
    ],
    informatik: [
      { slug: 'datenbanken', title: 'Tabellen, Daten & SQL-Grundlagen', shortTitle: 'Datenbanken', description: 'Primärschlüssel, SELECT-Abfragen und Datentypen' },
      { slug: 'web_html', title: 'Webtechnologien: HTML, CSS & URLs', shortTitle: 'HTML & Web', description: 'Aufbau einer Webseite, HTTP/HTTPS und Client-Server' },
      { slug: 'krypto8', title: 'Verschlüsselung & Cybersicherheit', shortTitle: 'Kryptografie', description: 'Caesar-Chiffre, symmetrische vs. asymmetrische Verschlüsselung' },
    ],
    religion: [
      { slug: 'ethik_dilemma', title: 'Ethische Dilemmata & Gewissen', shortTitle: 'Ethik', description: 'Utilitarismus vs. Pflichtethik an Alltagsbeispielen' },
      { slug: 'sekten_glaube', title: 'Glaube, Wissenschaft & Weltbilder', shortTitle: 'Weltbilder', description: 'Wie Religion und Naturwissenschaft verschiedene Fragen stellen' },
      { slug: 'frieden', title: 'Frieden, Gewaltfreiheit & Zivilcourage', shortTitle: 'Frieden', description: 'Gandhi, Martin Luther King und friedlicher Protest' },
    ],
  },

  // ===== KLASSE 9 =====
  9: {
    mathe: [
      { slug: 'wurzeln', title: 'Quadratwurzeln & Reelle Zahlen', shortTitle: 'Wurzeln', description: 'Irrationale Zahlen, Wurzelgesetze und teilweise Wurzelziehen' },
      { slug: 'quadratisch', title: 'Quadratische Funktionen & p-q-Formel', shortTitle: 'Parabeln', description: 'Scheitelpunktform, Normalparabel und Nullstellen mit p-q-Formel' },
      { slug: 'pythagoras', title: 'Satz des Pythagoras & Strahlensätze', shortTitle: 'Pythagoras', description: 'a² + b² = c², Kathetensatz, Höhensatz und Ähnlichkeit' },
      { slug: 'potenzen9', title: 'Potenzen & Zehnerpotenzen', shortTitle: 'Potenzen', description: 'Potenzgesetze, negative Exponenten und wissenschaftliche Schreibweise' },
      { slug: 'kreis_koerper', title: 'Kreis, Zylinder, Kegel & Kugel', shortTitle: 'Körper (π)', description: 'Umfang 2πr, Fläche πr² und Volumen runder Körper' },
    ],
    deutsch: [
      { slug: 'gedichtanalyse', title: 'Gedichtanalyse: Metrum, Reim & Deutung', shortTitle: 'Lyrik', description: 'Jambus, Trochäus, Stilmittel und Epochenmerkmale' },
      { slug: 'drama', title: 'Drama & Episches Theater', shortTitle: 'Drama', description: '5 Akte (Exposition bis Katastrophe), Monolog und Regieanweisung' },
      { slug: 'bewerbung', title: 'Bewerbung, Lebenslauf & Sachtexte', shortTitle: 'Sachtexte', description: 'Argumentationsstruktur, Sprachfunktionen und formelle Texte' },
      { slug: 'sprachwandel', title: 'Sprachkritik, Fremdwörter & Stil', shortTitle: 'Sprache', description: 'Rhetorische Mittel, Ironie, Euphemismus und Syntax' },
    ],
    englisch: [
      { slug: 'gerund_infinitive', title: 'Gerund vs. Infinitive & Participles', shortTitle: 'Gerund', description: 'Verb + -ing vs. to-infinitive und Partizipialkonstruktionen' },
      { slug: 'tenses_review', title: 'All Tenses & Passive Review', shortTitle: 'All Tenses', description: 'Present/Past/Future Simple, Progressive & Perfect sicher kombinieren' },
      { slug: 'linking_writing', title: 'Comment Writing & Linking Words', shortTitle: 'Linking Words', description: 'however, although, furthermore, despite und Textstruktur' },
      { slug: 'global_english', title: 'Australia, India & Global English', shortTitle: 'Global English', description: 'Commonwealth, Medien und globaler Wortschatz' },
    ],
    biologie: [
      { slug: 'genetik', title: 'Genetik: DNA, Mitose & Meiose', shortTitle: 'Genetik', description: 'Chromosomen, Basenpaarung A-T/G-C und Zellteilung' },
      { slug: 'mendel', title: 'Mendelsche Regeln & Vererbung', shortTitle: 'Vererbung', description: 'Dominant-rezessiv, Genotyp, Phänotyp und Stammbaumanalyse' },
      { slug: 'evolution9', title: 'Evolution: Darwin, Selektion & Fossilien', shortTitle: 'Evolution', description: 'Mutation, Rekombination, natürliche Auslese und Anpassung' },
    ],
    physik: [
      { slug: 'elektromag', title: 'Elektromagnetismus, Induktion & Trafo', shortTitle: 'Induktion', description: 'Elektromotor, Generator, Lorentzkraft und Transformator' },
      { slug: 'kernphysik', title: 'Atom- & Kernphysik (Radioaktivität)', shortTitle: 'Kernphysik', description: 'Alpha-, Beta-, Gammastrahlung, Halbwertszeit und Kernspaltung' },
      { slug: 'kinematik9', title: 'Gleichmäßig beschleunigte Bewegung', shortTitle: 'Kinematik', description: 'Beschleunigung a = Δv/Δt, freier Fall g ≈ 9,81 m/s²' },
    ],
    chemie: [
      { slug: 'saeuren_basen', title: 'Säuren, Laugen & pH-Wert', shortTitle: 'Säuren & pH', description: 'H⁺/OH⁻-Ionen, Indikatoren, Neutralisation und pH-Skala 0–14' },
      { slug: 'redox', title: 'Redoxreaktionen & Metalle', shortTitle: 'Redox', description: 'Oxidation als Elektronenabgabe, Reduktion, Hochofenprozess' },
      { slug: 'alkane', title: 'Organische Chemie: Alkane & Alkohole', shortTitle: 'Organik', description: 'Methan bis Decan, homologe Reihe, Ethanol und Verbrennung' },
    ],
    geschichte: [
      { slug: 'weimar', title: 'Weimarer Republik (1918–1933)', shortTitle: 'Weimar', description: 'Verfassung, Goldene Zwanziger, Weltwirtschaftskrise und Scheitern' },
      { slug: 'ns_zeit', title: 'Nationalsozialismus & Zweiter Weltkrieg', shortTitle: 'NS-Zeit', description: 'Machtergreifung 1933, Diktatur, Holocaust, Widerstand und 1945' },
      { slug: 'kalter_krieg', title: 'Teilung Deutschlands & Kalter Krieg', shortTitle: 'Kalter Krieg', description: 'BRD & DDR, Berliner Mauer 1961 und Ost-West-Konflikt' },
    ],
    geografie: [
      { slug: 'globalisierung', title: 'Globalisierung & Welthandel', shortTitle: 'Globalisierung', description: 'Lieferketten, Fair Trade, Schwellen- und Entwicklungsländer' },
      { slug: 'ressourcen', title: 'Energie, Rohstoffe & Nachhaltigkeit', shortTitle: 'Ressourcen', description: 'Erneuerbare vs. fossile Energien und ökologischer Fußabdruck' },
      { slug: 'raumordnung', title: 'Wirtschaftsräume USA, China & Europa', shortTitle: 'Wirtschaftsräume', description: 'Standortfaktoren und globale Machtzentren' },
    ],
    politik: [
      { slug: 'wahlen', title: 'Wahlen, Parteien & Demokratie', shortTitle: 'Wahlen', description: 'Erst- und Zweitstimme, 5-%-Hürde und Wahlgrundsätze' },
      { slug: 'europa_eu', title: 'Die Europäische Union (EU)', shortTitle: 'EU', description: 'EU-Parlament, Kommission, Binnenmarkt und Euro' },
      { slug: 'sozialstaat', title: 'Sozialversicherungen & Arbeitsmarkt', shortTitle: 'Sozialstaat', description: 'Die 5 Säulen der Sozialversicherung und Tarifautonomie' },
    ],
    informatik: [
      { slug: 'programmieren9', title: 'Funktionen, Arrays & Kontrollstrukturen', shortTitle: 'Coding', description: 'Parameter, Rückgabewerte, Listen und Komplexität' },
      { slug: 'netzwerke9', title: 'TCP/IP, DNS & Routing im Internet', shortTitle: 'Netzwerke', description: 'Paketvermittlung, DNS-Auflösung, Ports und Protokolle' },
      { slug: 'ki_daten', title: 'Künstliche Intelligenz & Datenschutz', shortTitle: 'KI & Daten', description: 'Trainingsdaten, Bias, DSGVO und maschinelles Lernen' },
    ],
    religion: [
      { slug: 'kants_ethik', title: 'Menschenwürde & Kategorischer Imperativ', shortTitle: 'Philosophie', description: 'Kant, Verantwortungsethik und Menschenrechte' },
      { slug: 'bioethik', title: 'Wissenschafts- & Medizinethik', shortTitle: 'Bioethik', description: 'Chancen und Grenzen moderner Medizin und Technik' },
      { slug: 'weltethos', title: 'Dialog der Religionen & Weltethos', shortTitle: 'Weltethos', description: 'Toleranz, Religionsfreiheit und globale Werte' },
    ],
  },

  // ===== KLASSE 10 =====
  10: {
    mathe: [
      { slug: 'trigonometrie', title: 'Trigonometrie: Sinus, Kosinus & Tangens', shortTitle: 'Trigonometrie', description: 'Rechtwinklige Dreiecke, Sinussatz, Kosinussatz & Sinusfunktion' },
      { slug: 'exponential', title: 'Exponentialfunktionen & Logarithmus', shortTitle: 'Exponential', description: 'Exponentielles Wachstum/Zerfall, Zinseszins & Halbwertszeit' },
      { slug: 'potenzfunk', title: 'Potenzfunktionen & Ganzrationale Funktionen', shortTitle: 'Funktionen', description: 'Symmetrie, Globalverhalten, Nullstellen und Schnittpunkte' },
      { slug: 'stochastik10', title: 'Stochastik: Vierfeldertafel & Bedingte W.', shortTitle: 'Stochastik', description: 'Erwartungswert, Vierfeldertafel und Unabhängigkeit' },
      { slug: 'abschluss_mix', title: 'MSA / Realschul-Abschluss-Training', shortTitle: 'Abschluss-Fit', description: 'Gemischte Prüfungsaufgaben aus Algebra, Geometrie & Funktionen' },
    ],
    deutsch: [
      { slug: 'epochen', title: 'Literaturepochen im Überblick', shortTitle: 'Epochen', description: 'Aufklärung, Sturm und Drang, Klassik, Romantik, Realismus & Moderne' },
      { slug: 'textgebunden', title: 'Textgebundene Erörterung & Analyse', shortTitle: 'Textanalyse', description: 'Sachtexte, Reden und literarische Texte strukturiert analysieren' },
      { slug: 'rhetorik', title: 'Rhetorische Mittel & Kommunikationsmodelle', shortTitle: 'Kommunikation', description: 'Schulz von Thun (4 Ohren), Watzlawick und Stilmittel' },
      { slug: 'norm_rechtschr', title: 'Prüfungssichere Rechtschreibung & Grammatik', shortTitle: 'Prüfungs-Fit', description: 'Zitiertechnik, Konjunktiv, Nominalstil und Zeichensetzung' },
    ],
    englisch: [
      { slug: 'mediation', title: 'Mediation, Essay & Academic Vocab', shortTitle: 'Essay & Vocab', description: 'Formelles Englisch, Argumentieren und Sprachmittlung' },
      { slug: 'advanced_grammar', title: 'Complex Grammar: Inversion, Modals & Passive', shortTitle: 'Grammar Pro', description: 'Past Modals (should have), Passive mit 2 Objekten und Participles' },
      { slug: 'global_challenges', title: 'Global Challenges, Science & Future', shortTitle: 'Global Issues', description: 'Klimawandel, KI, Demokratie und moderne Medienwelt' },
      { slug: 'literature_en', title: 'Short Stories, Poetry & Shakespeare Basics', shortTitle: 'Literature', description: 'Stylistic devices (metaphor, irony, alliteration) und Narrators' },
    ],
    biologie: [
      { slug: 'molekulargenetik', title: 'Proteinbiosynthese: Transkription & Translation', shortTitle: 'DNA & RNA', description: 'mRNA, Ribosomen, Codons, Mutationen und Gentechnik (CRISPR)' },
      { slug: 'evolution10', title: 'Evolutionstheorien & Stammesgeschichte', shortTitle: 'Evolution', description: 'Homologie vs. Analogie, Artbildung und Evolution des Menschen' },
      { slug: 'neuro_oeko', title: 'Ökologie, Nachhaltigkeit & Neurobiologie', shortTitle: 'Öko & Neuro', description: 'Räuber-Beute-Beziehung (Lotka-Volterra) und Synapsengifte' },
    ],
    physik: [
      { slug: 'schwingungen', title: 'Schwingungen, Wellen & Elektromagnetisches Spektrum', shortTitle: 'Wellen', description: 'Amplitude, Wellenlänge λ = c/f, Resonanz und Lichtspektrum' },
      { slug: 'energie10', title: 'Kraftwerke, Energiewende & Wirkungsgrad', shortTitle: 'Energiewende', description: 'Wirkungsgrad η, Photovoltaik, Windkraft und Wärmekraftmaschinen' },
      { slug: 'astrophysik', title: 'Astrophysik & Kosmologie', shortTitle: 'Astrophysik', description: 'Sonnensystem, Gravitation, Lebenszyklus von Sternen und Urknall' },
    ],
    chemie: [
      { slug: 'organik_funk', title: 'Funktionelle Gruppen: Alkohole, Carbonsäuren, Ester', shortTitle: 'Organik Pro', description: 'Hydroxyl-, Carboxylgruppe, Veresterung und Seifen' },
      { slug: 'kunststoffe', title: 'Kunststoffe & Biomoleküle', shortTitle: 'Makromoleküle', description: 'Polymerisation, Thermoplaste, Kohlenhydrate und Proteine' },
      { slug: 'gleichgewicht', title: 'Chemisches Gleichgewicht, Mol & Stöchiometrie', shortTitle: 'Mol & Gleichg.', description: 'Stoffmenge n in Mol, Avogadro-Konstante und Katalysatoren' },
    ],
    geschichte: [
      { slug: 'mauerfall', title: 'Friedliche Revolution 1989 & Wiedervereinigung', shortTitle: '1989/1990', description: 'Montagsdemonstrationen, Mauerfall und 2+4-Vertrag' },
      { slug: 'europa_hist', title: 'Europäische Einigung seit 1945', shortTitle: 'Europa-Weg', description: 'Vom Montanvertrag über Maastricht bis zur EU heute' },
      { slug: 'konflikte21', title: 'Weltpolitik seit 1990 & Demokratiegeschichte', shortTitle: 'Gegenwart', description: 'UNO, Menschenrechte und Erinnerungskultur' },
    ],
    geografie: [
      { slug: 'nachhaltigkeit10', title: 'Nachhaltige Entwicklung & Nachhaltigkeitsdreieck', shortTitle: 'Nachhaltigkeit', description: 'Ökologie, Ökonomie, Soziales und SDG-Ziele' },
      { slug: 'stadtentwicklung', title: 'Moderne Stadtentwicklung & Demografie', shortTitle: 'Stadtplanung', description: 'Gentrifizierung, Smart Cities und demografischer Wandel' },
      { slug: 'klima_geopolitik', title: 'Globale Disparitäten & Klimapolitik', shortTitle: 'Globalpolitik', description: 'HDI-Index, Pariser Klimaabkommen und Welternährung' },
    ],
    politik: [
      { slug: 'internat', title: 'Internationale Politik: UNO, NATO & Frieden', shortTitle: 'Weltpolitik', description: 'UN-Sicherheitsrat, Völkerrecht und Friedenssicherung' },
      { slug: 'konjunktur', title: 'Wirtschaftspolitik, Inflation & Konjunktur', shortTitle: 'Konjunktur', description: 'BIP, Magisches Viereck, EZB und Preisstabilität' },
      { slug: 'verfassung', title: 'Wehrhafte Demokratie & Extremismus', shortTitle: 'Demokratie', description: 'Verfassungsorgane, Bundesverfassungsgericht und Zivilgesellschaft' },
    ],
    informatik: [
      { slug: 'oop', title: 'Objektorientierte Programmierung (OOP)', shortTitle: 'OOP', description: 'Klassen, Objekte, Attribute, Methoden und Vererbung' },
      { slug: 'automaten', title: 'Endliche Automaten, Logik & Graphen', shortTitle: 'Automaten', description: 'Boolesche Logik (AND/OR/NOT), Zustandsdiagramme und Kürzeste Wege' },
      { slug: 'sortieren', title: 'Sortier- & Suchalgorithmen', shortTitle: 'Sortieren', description: 'Binäre Suche, Bubble Sort, Quicksort und Laufzeit O(n)' },
    ],
    religion: [
      { slug: 'sinn_tod', title: 'Sinnfragen, Freiheit & Zukunft', shortTitle: 'Sinnfragen', description: 'Freier Wille, Menschenbild und Verantwortung für kommende Generationen' },
      { slug: 'gerechtigkeit10', title: 'Globale Gerechtigkeit & Klimaethik', shortTitle: 'Klimaethik', description: 'Generationengerechtigkeit, Menschenrechte und globale Solidarität' },
      { slug: 'philosophie10', title: 'Große Denker: Sokrates, Aristoteles & Kant', shortTitle: 'Denker', description: 'Tugendethik, Aufklärung und kritisches Denken' },
    ],
  },
};

export function getNonGrade4Topics(grade: number, subjectId?: SubjectId): TopicDefinition[] {
  const g = Math.min(10, Math.max(1, Math.round(grade || 4)));
  const entry = GRADE_TOPICS_TABLE[g];
  if (!entry) return [];
  const result: TopicDefinition[] = [];
  const subjects = subjectId ? [subjectId] : (Object.keys(entry) as SubjectId[]);
  for (const sId of subjects) {
    const list = entry[sId];
    if (!list) continue;
    for (const t of list) {
      result.push({
        id: `g${g}_${sId}_${t.slug}`,
        subjectId: sId,
        title: t.title,
        shortTitle: t.shortTitle,
        description: t.description,
        gradeTag: `${g}. Klasse`,
        grade: g,
      });
    }
  }
  return result;
}

export function getAllNonGrade4Topics(): TopicDefinition[] {
  const all: TopicDefinition[] = [];
  for (const g of [1, 2, 3, 5, 6, 7, 8, 9, 10]) {
    all.push(...getNonGrade4Topics(g));
  }
  return all;
}

// =========================================================================
// PROCEDURAL GRADE-CALIBRATED MATH GENERATOR (GRADES 1–10)
// Guarantees infinite fresh variety across all 10 German grades!
// =========================================================================

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeNumericChoiceOptions(answer: number, spread = 4): string[] {
  const set = new Set<number>([answer]);
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard += 1;
    const offset = randInt(-spread, spread);
    const candidate = answer + (offset === 0 ? 1 : offset);
    if (answer >= 0 && candidate < 0) continue;
    set.add(candidate);
  }
  while (set.size < 4) set.add(answer + set.size + 1);
  return Array.from(set).map(String);
}

export function generateGradeMathQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number
): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const g = Math.min(10, Math.max(1, Math.round(grade)));
  const scale = difficulty === 'easy' ? 0 : difficulty === 'medium' ? 1 : 2;

  for (let i = 0; i < count; i += 1) {
    const id = `dyn_g${g}_${topicId}_${difficulty}_${Date.now()}_${i}_${Math.floor(Math.random() * 9999)}`;
    const asInput = i % 3 === 1;

    if (g === 1) {
      const maxN = scale === 0 ? 10 : scale === 1 ? 15 : 20;
      const isPlus = Math.random() < 0.65;
      const a = randInt(2, Math.max(4, maxN - 2));
      const b = isPlus ? randInt(1, Math.max(2, maxN - a)) : randInt(1, a - 1);
      const ans = isPlus ? a + b : a - b;
      questions.push({
        id,
        subjectId: 'mathe',
        topicId,
        difficulty,
        kind: asInput ? 'input' : 'choice',
        prompt: `Rechne aus: ${a} ${isPlus ? '+' : '−'} ${b} = ?`,
        options: asInput ? undefined : makeNumericChoiceOptions(ans, 3),
        correctAnswer: String(ans),
        hint: isPlus ? `Starte bei ${a} und zähle ${b} weiter.` : `Starte bei ${a} und gehe ${b} zurück.`,
        explanation: `${a} ${isPlus ? '+' : '−'} ${b} = ${ans}.`,
        placeholder: 'Zahl eingeben',
      });
    } else if (g === 2) {
      if (topicId.includes('kleines1x1') || i % 2 === 0) {
        const a = randInt(2, scale === 0 ? 5 : scale === 1 ? 8 : 10);
        const b = randInt(2, scale === 0 ? 6 : 10);
        const ans = a * b;
        questions.push({
          id,
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: asInput ? 'input' : 'choice',
          prompt: `Kleines Einmaleins: ${a} · ${b} = ?`,
          options: asInput ? undefined : makeNumericChoiceOptions(ans, Math.max(4, a)),
          correctAnswer: String(ans),
          hint: `Rechne ${a}-mal die ${b} zusammen.`,
          explanation: `${a} · ${b} = ${ans}.`,
          placeholder: 'Ergebnis',
        });
      } else {
        const a = randInt(15, 75);
        const b = randInt(6, scale === 0 ? 15 : 24);
        const isPlus = a + b <= 100 && Math.random() < 0.6;
        const ans = isPlus ? a + b : a - b;
        questions.push({
          id,
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: asInput ? 'input' : 'choice',
          prompt: `Bis 100 rechnen: ${a} ${isPlus ? '+' : '−'} ${b} = ?`,
          options: asInput ? undefined : makeNumericChoiceOptions(ans, 6),
          correctAnswer: String(ans),
          hint: 'Rechne erst die Zehner, dann die Einer.',
          explanation: `${a} ${isPlus ? '+' : '−'} ${b} = ${ans}.`,
          placeholder: 'Zahl',
        });
      }
    } else if (g === 3) {
      const a = randInt(120, 650);
      const b = randInt(35, scale === 0 ? 140 : 290);
      const isPlus = Math.random() < 0.6;
      const ans = isPlus ? a + b : a - b;
      questions.push({
        id,
        subjectId: 'mathe',
        topicId,
        difficulty,
        kind: asInput ? 'input' : 'choice',
        prompt: `Zahlenraum bis 1.000: ${a} ${isPlus ? '+' : '−'} ${b} = ?`,
        options: asInput ? undefined : makeNumericChoiceOptions(ans, 15),
        correctAnswer: String(ans),
        hint: 'Rechne Hunderter, Zehner und Einer Schritt für Schritt.',
        explanation: `${a} ${isPlus ? '+' : '−'} ${b} = ${ans}.`,
        placeholder: 'Ergebnis',
      });
    } else if (g === 5) {
      const a = randInt(3, 12 + scale * 4);
      const b = randInt(2, 9);
      const c = randInt(4, 25);
      const ans = c + a * b;
      questions.push({
        id,
        subjectId: 'mathe',
        topicId,
        difficulty,
        kind: asInput ? 'input' : 'choice',
        prompt: `Punkt vor Strich: ${c} + ${a} · ${b} = ?`,
        options: asInput ? undefined : makeNumericChoiceOptions(ans, 12),
        correctAnswer: String(ans),
        hint: 'Multiplikation (·) immer zuerst vor Addition (+) rechnen!',
        explanation: `Erst ${a} · ${b} = ${a * b}, dann ${c} + ${a * b} = ${ans}.`,
        placeholder: 'Zahl',
      });
    } else if (g === 6) {
      // Bruchrechnung / Dezimalzahlen / Volumen
      if (i % 2 === 0) {
        const denom = [4, 5, 8, 10][randInt(0, 3)];
        const n1 = randInt(1, denom - 1);
        const n2 = randInt(1, denom - 1);
        const sum = n1 + n2;
        const ans = `${sum}/${denom}`;
        const fracOptSet = new Set<string>([ans]);
        for (const cand of [
          `${sum}/${denom * 2}`,
          `${Math.max(1, sum - 1)}/${denom}`,
          `${sum + 1}/${denom}`,
          `${sum + 2}/${denom}`,
          `${sum}/${denom + 2}`,
        ]) {
          if (fracOptSet.size >= 4) break;
          fracOptSet.add(cand);
        }
        questions.push({
          id,
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Addiere die gleichnamigen Brüche: ${n1}/${denom} + ${n2}/${denom} = ?`,
          options: Array.from(fracOptSet),
          correctAnswer: ans,
          hint: 'Bei gleichem Nenner addierst du nur die Zähler – der Nenner bleibt gleich!',
          explanation: `${n1}/${denom} + ${n2}/${denom} = (${n1}+${n2})/${denom} = ${ans}.`,
        });
      } else {
        const l = randInt(2, 6 + scale);
        const w = randInt(2, 5);
        const h = randInt(2, 5);
        const vol = l * w * h;
        questions.push({
          id,
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: asInput ? 'input' : 'choice',
          prompt: `Ein Quader ist ${l} cm lang, ${w} cm breit und ${h} cm hoch. Wie groß ist sein Volumen (in cm³)?`,
          options: asInput ? undefined : makeNumericChoiceOptions(vol, 12),
          correctAnswer: String(vol),
          hint: 'Volumen eines Quaders: V = Länge · Breite · Höhe.',
          explanation: `V = ${l} · ${w} · ${h} = ${vol} cm³.`,
          placeholder: 'Zahl in cm³',
        });
      }
    } else if (g === 7) {
      // Prozentrechnung & lineare Gleichungen
      if (i % 2 === 0) {
        const pct = [10, 20, 25, 50, 75][randInt(0, scale === 0 ? 3 : 4)];
        const base = [40, 80, 120, 200, 400][randInt(0, 4)];
        const ans = Math.round((base * pct) / 100);
        questions.push({
          id,
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: asInput ? 'input' : 'choice',
          prompt: `Prozentrechnung: Wie viel sind ${pct}% von ${base} €?`,
          options: asInput ? undefined : makeNumericChoiceOptions(ans, 10),
          correctAnswer: String(ans),
          hint: `Prozentwert W = Grundwert · p / 100.`,
          explanation: `${pct}% von ${base} € = ${base} · ${pct}/100 = ${ans} €.`,
          placeholder: 'Euro-Betrag',
        });
      } else {
        const a = randInt(2, 5 + scale);
        const x = randInt(2, 9);
        const b = randInt(3, 15);
        const rhs = a * x + b;
        questions.push({
          id,
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: asInput ? 'input' : 'choice',
          prompt: `Löse die lineare Gleichung nach x auf: ${a}x + ${b} = ${rhs}`,
          options: asInput ? undefined : makeNumericChoiceOptions(x, 4),
          correctAnswer: String(x),
          hint: `Ziehe zuerst ${b} ab und teile dann durch ${a}.`,
          explanation: `${a}x = ${rhs - b} ⇒ x = ${rhs - b} / ${a} = ${x}.`,
          placeholder: 'x = ?',
        });
      }
    } else if (g === 8) {
      // Lineare Funktionen & Binome
      const m = randInt(2, 5 + scale);
      const b = randInt(-6, 9);
      const x = randInt(2, 6);
      const y = m * x + b;
      const bStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
      questions.push({
        id,
        subjectId: 'mathe',
        topicId,
        difficulty,
        kind: asInput ? 'input' : 'choice',
        prompt: `Gegeben ist die lineare Funktion f(x) = ${m}x ${bStr}. Berechne f(${x}):`,
        options: asInput ? undefined : makeNumericChoiceOptions(y, 6),
        correctAnswer: String(y),
        hint: `Setze x = ${x} in ${m} · x ${bStr} ein.`,
        explanation: `f(${x}) = ${m} · ${x} ${bStr} = ${y}.`,
        placeholder: 'f(x) =',
      });
    } else if (g === 9) {
      // Satz des Pythagoras & Quadratwurzeln
      const triples: Array<[number, number, number]> = [
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [9, 12, 15],
        [8, 15, 17],
      ];
      const [a, b, c] = triples[randInt(0, Math.min(triples.length - 1, 2 + scale))];
      questions.push({
        id,
        subjectId: 'mathe',
        topicId,
        difficulty,
        kind: asInput ? 'input' : 'choice',
        prompt: `Rechtwinkliges Dreieck: Katheten a = ${a} cm und b = ${b} cm. Wie lang ist die Hypotenuse c (in cm)?`,
        options: asInput ? undefined : makeNumericChoiceOptions(c, 4),
        correctAnswer: String(c),
        hint: 'Satz des Pythagoras: c = √(a² + b²).',
        explanation: `c² = ${a}² + ${b}² = ${a * a + b * b} ⇒ c = √${a * a + b * b} = ${c} cm.`,
        placeholder: 'c in cm',
      });
    } else {
      // Klasse 10: Exponentialwachstum & Trigonometrie
      const start = [100, 200, 500][randInt(0, 2)];
      const years = randInt(2, 3);
      const ans = start * Math.pow(2, years);
      questions.push({
        id,
        subjectId: 'mathe',
        topicId,
        difficulty,
        kind: asInput ? 'input' : 'choice',
        prompt: `Eine Bakterienkultur startet mit ${start} Zellen und verdoppelt sich jede Stunde. Wie viele Zellen sind es nach ${years} Stunden?`,
        options: asInput ? undefined : makeNumericChoiceOptions(ans, Math.round(ans * 0.25)),
        correctAnswer: String(ans),
        hint: `Nutze die Wachstumsformel N(t) = N₀ · 2ᵗ.`,
        explanation: `N(${years}) = ${start} · 2^${years} = ${start} · ${Math.pow(2, years)} = ${ans}.`,
        placeholder: 'Anzahl',
      });
    }
  }
  return questions;
}

// =========================================================================
// CURATED MULTI-FORMAT QUESTION BANK FOR GRADES 1–3 & 5–10
// Covers EVERY subject with authentic German Lehrplan facts + choice/boolean/cloze/match/order!
// =========================================================================

interface CompactQ {
  grades: number[];
  subjectId: SubjectId;
  slugHint?: string;
  difficulty: DifficultyTier;
  kind?: QuizQuestion['kind'];
  prompt: string;
  options?: string[];
  clozeTemplate?: string;
  clozeOptions?: string[];
  orderTokens?: string[];
  matchPairs?: Array<{ left: string; right: string }>;
  correctAnswer: string;
  hint: string;
  explanation: string;
}

const COMPACT_CURATED_BANK: CompactQ[] = [
  // ---------- KLASSE 1–2 MATHE ----------
  {
    grades: [1, 2],
    subjectId: 'mathe',
    difficulty: 'easy',
    prompt: 'Welche Zahl ist die „Verliebte Zahl“ zu 7 (zusammen ergeben sie 10)?',
    options: ['3', '2', '4', '5'],
    correctAnswer: '3',
    hint: '7 + ? = 10.',
    explanation: '7 + 3 = 10 – 7 und 3 sind Verliebte Zahlen!',
  },
  {
    grades: [1, 2],
    subjectId: 'mathe',
    difficulty: 'easy',
    kind: 'boolean',
    prompt: 'Stimmt das? Ein Quadrat hat 4 genau gleich lange Seiten.',
    options: ['Richtig', 'Falsch'],
    correctAnswer: 'Richtig',
    hint: 'Schau dir einen Voxel-Würfelblock von vorne an!',
    explanation: 'Ja! Ein Quadrat hat 4 gleich lange Seiten und 4 rechte Winkel.',
  },
  {
    grades: [1, 2],
    subjectId: 'mathe',
    difficulty: 'medium',
    prompt: 'Welche Zahl kommt direkt vor 20 (der Vorgänger)?',
    options: ['19', '21', '18', '10'],
    correctAnswer: '19',
    hint: 'Zähle eins zurück von 20.',
    explanation: 'Der Vorgänger von 20 ist 19.',
  },
  {
    grades: [1, 2],
    subjectId: 'mathe',
    difficulty: 'medium',
    kind: 'order',
    prompt: 'Ordne diese Zahlen von der kleinsten zur größten!',
    orderTokens: ['6', '12', '15', '19'],
    correctAnswer: '6 12 15 19',
    hint: 'Beginne mit der kleinsten einstelligen Zahl.',
    explanation: '6 < 12 < 15 < 19.',
  },
  {
    grades: [2, 3],
    subjectId: 'mathe',
    difficulty: 'hard',
    kind: 'match',
    prompt: 'Verbinde jede Malaufgabe mit ihrem Ergebnis!',
    matchPairs: [
      { left: '3 · 4', right: '12' },
      { left: '5 · 6', right: '30' },
      { left: '7 · 3', right: '21' },
    ],
    correctAnswer: 'matched',
    hint: 'Nutze das kleine Einmaleins!',
    explanation: '3·4 = 12, 5·6 = 30 und 7·3 = 21.',
  },

  // ---------- KLASSE 1–3 DEUTSCH ----------
  {
    grades: [1, 2],
    subjectId: 'deutsch',
    difficulty: 'easy',
    prompt: 'Welcher Begleiter (Artikel) gehört zu „___ Hund“?',
    options: ['der', 'die', 'das', 'den'],
    correctAnswer: 'der',
    hint: 'Sprich es laut vor: ___ Hund bellt.',
    explanation: 'Es heißt „der Hund“ (männliches Nomen).',
  },
  {
    grades: [1, 2],
    subjectId: 'deutsch',
    difficulty: 'easy',
    prompt: 'Wie viele Silben hat das Wort „Ba-na-ne“?',
    options: ['3', '2', '4', '1'],
    correctAnswer: '3',
    hint: 'Klatsche beim Sprechen: Ba - na - ne!',
    explanation: 'Ba-na-ne hat 3 Silben.',
  },
  {
    grades: [1, 2, 3],
    subjectId: 'deutsch',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Setze das richtige Satzzeichen ein!',
    clozeTemplate: 'Kommst du heute mit in den Park ___',
    clozeOptions: ['?', '.', '!', ','],
    correctAnswer: '?',
    hint: 'Es ist ein Fragesatz.',
    explanation: 'Am Ende eines Fragesatzes steht ein Fragezeichen (?).',
  },
  {
    grades: [2, 3],
    subjectId: 'deutsch',
    difficulty: 'medium',
    prompt: 'Welches Wort ist ein Verb (Tunwort)?',
    options: ['springen', 'schnell', 'Schule', 'blau'],
    correctAnswer: 'springen',
    hint: 'Ein Verb sagt dir, was jemand tut.',
    explanation: '„springen“ ist ein Verb; „Schule“ ist ein Nomen, „schnell/blau“ sind Adjektive.',
  },
  {
    grades: [2, 3],
    subjectId: 'deutsch',
    difficulty: 'hard',
    kind: 'match',
    prompt: 'Verbinde jedes Wort mit seiner Wortart!',
    matchPairs: [
      { left: 'Apfel', right: 'Nomen' },
      { left: 'laufen', right: 'Verb' },
      { left: 'lustig', right: 'Adjektiv' },
    ],
    correctAnswer: 'matched',
    hint: 'Nomen schreibt man groß, Verben zeigen was man tut, Adjektive beschreiben wie etwas ist.',
    explanation: 'Apfel = Nomen, laufen = Verb, lustig = Adjektiv.',
  },
  {
    grades: [3],
    subjectId: 'deutsch',
    difficulty: 'medium',
    prompt: 'Welche Zeitform ist der Satz: „Gestern spielte Mia im Garten“?',
    options: ['Präteritum (Vergangenheit)', 'Präsens (Gegenwart)', 'Futur (Zukunft)', 'Imperativ'],
    correctAnswer: 'Präteritum (Vergangenheit)',
    hint: '„Gestern“ verrät, dass es schon vorbei ist.',
    explanation: '„spielte“ steht in der 1. Vergangenheit (Präteritum).',
  },

  // ---------- KLASSE 1–3 SACHUNTERRICHT ----------
  {
    grades: [1, 2],
    subjectId: 'sachunterricht',
    difficulty: 'easy',
    prompt: 'Welche Jahreszeit kommt direkt nach dem Sommer?',
    options: ['Herbst', 'Frühling', 'Winter', 'Mai'],
    correctAnswer: 'Herbst',
    hint: 'Dann werden die Blätter bunt und fallen von den Bäumen.',
    explanation: 'Die Reihenfolge ist: Frühling → Sommer → Herbst → Winter.',
  },
  {
    grades: [1, 2],
    subjectId: 'sachunterricht',
    difficulty: 'easy',
    kind: 'boolean',
    prompt: 'Stimmt das? Bei einer roten Fußgängerampel muss man stehen bleiben.',
    options: ['Richtig', 'Falsch'],
    correctAnswer: 'Richtig',
    hint: 'Bei Rot steh, bei Grün geh!',
    explanation: 'Genau! Rot heißt Stopp, Grün heißt sicher gehen.',
  },
  {
    grades: [2, 3],
    subjectId: 'sachunterricht',
    difficulty: 'medium',
    prompt: 'Welche Nummer rufst du in Deutschland bei Feuer oder einem Notfall an?',
    options: ['112', '118', '999', '100'],
    correctAnswer: '112',
    hint: 'Merkspruch: 1+1=2!',
    explanation: '112 ist der europaweite Notruf für Feuerwehr und Rettungsdienst.',
  },
  {
    grades: [2, 3],
    subjectId: 'sachunterricht',
    difficulty: 'hard',
    kind: 'match',
    prompt: 'Verbinde die Zustände von Wasser mit dem Beispiel!',
    matchPairs: [
      { left: 'fest', right: 'Eiswürfel' },
      { left: 'flüssig', right: 'Trinkwasser' },
      { left: 'gasförmig', right: 'Wasserdampf' },
    ],
    correctAnswer: 'matched',
    hint: 'Eis ist hart, Dampf steigt aus dem Kochtopf auf.',
    explanation: 'Wasser gibt es fest (Eis), flüssig (Wasser) und gasförmig (Dampf).',
  },

  // ---------- KLASSE 3 ENGLISCH ----------
  {
    grades: [3],
    subjectId: 'englisch',
    difficulty: 'easy',
    prompt: 'Was bedeutet das englische Wort „butterfly“ auf Deutsch?',
    options: ['Schmetterling', 'Butterbrot', 'Vogel', 'Biene'],
    correctAnswer: 'Schmetterling',
    hint: 'Ein buntes Insekt, das über Blumen fliegt.',
    explanation: '„butterfly“ heißt Schmetterling.',
  },
  {
    grades: [3],
    subjectId: 'englisch',
    difficulty: 'medium',
    kind: 'match',
    prompt: 'Verbinde die englischen Farben mit den deutschen Wörtern!',
    matchPairs: [
      { left: 'yellow', right: 'gelb' },
      { left: 'purple', right: 'lila' },
      { left: 'green', right: 'grün' },
    ],
    correctAnswer: 'matched',
    hint: 'Die Sonne ist yellow, Gras ist green.',
    explanation: 'yellow = gelb, purple = lila, green = grün.',
  },
  {
    grades: [3],
    subjectId: 'englisch',
    difficulty: 'hard',
    kind: 'order',
    prompt: 'Bilde einen englischen Begrüßungssatz!',
    orderTokens: ['Hello,', 'my', 'name', 'is', 'Tom.'],
    correctAnswer: 'Hello, my name is Tom.',
    hint: 'Starte mit „Hello,“.',
    explanation: '„Hello, my name is Tom.“ bedeutet „Hallo, mein Name ist Tom.“',
  },

  // ---------- KLASSE 1–3 RELIGION ----------
  {
    grades: [1, 2, 3],
    subjectId: 'religion',
    difficulty: 'easy',
    prompt: 'Wofür ist Sankt Martin besonders bekannt?',
    options: ['Er teilte seinen Mantel mit einem frierenden Bettler', 'Er baute eine große Burg', 'Er erfand das Fahrrad', 'Er segelte um die Welt'],
    correctAnswer: 'Er teilte seinen Mantel mit einem frierenden Bettler',
    hint: 'Deshalb ziehen wir im November mit Laternen umher.',
    explanation: 'Sankt Martin ist ein Vorbild für Teilen und Hilfsbereitschaft.',
  },
  {
    grades: [1, 2, 3],
    subjectId: 'religion',
    difficulty: 'medium',
    kind: 'boolean',
    prompt: 'Die Goldene Regel sagt: Behandle andere so, wie du selbst behandelt werden möchtest.',
    options: ['Richtig', 'Falsch'],
    correctAnswer: 'Richtig',
    hint: 'Sie gilt in fast allen Religionen der Welt!',
    explanation: 'Richtig! Gegenseitiger Respekt verbindet Menschen überall.',
  },

  // ---------- KLASSE 5–6 DEUTSCH ----------
  {
    grades: [5, 6],
    subjectId: 'deutsch',
    difficulty: 'easy',
    prompt: 'Mit welcher Frage erfragt man den Dativ (3. Fall)?',
    options: ['Wem?', 'Wessen?', 'Wen oder was?', 'Wer oder was?'],
    correctAnswer: 'Wem?',
    hint: '1. Wer/Was · 2. Wessen · 3. Wem · 4. Wen/Was.',
    explanation: 'Den Dativ erfragt man mit „Wem?“ (z. B. Ich helfe dem Freund).',
  },
  {
    grades: [5, 6],
    subjectId: 'deutsch',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Entscheide richtig: „das“ oder „dass“?',
    clozeTemplate: 'Ich freue mich, ___ du heute Zeit hast.',
    clozeOptions: ['dass', 'das'],
    correctAnswer: 'dass',
    hint: 'Kann man es durch „dieses/welches“ ersetzen? Wenn nein, dann „dass“!',
    explanation: 'Hier leitet die Konjunktion „dass“ einen Nebensatz ein.',
  },
  {
    grades: [5, 6],
    subjectId: 'deutsch',
    difficulty: 'medium',
    prompt: 'Was ist typisch für eine Fabel?',
    options: [
      'Tiere handeln und sprechen wie Menschen und es gibt eine Lehre (Moral)',
      'Es geht immer um echte Nachrichten von gestern',
      'Ein Gedicht ohne Reime über das Wetter',
      'Eine Bedienungsanleitung für Geräte',
    ],
    correctAnswer: 'Tiere handeln und sprechen wie Menschen und es gibt eine Lehre (Moral)',
    hint: 'Denk an den schlauen Fuchs und den Raben!',
    explanation: 'Fabeln nutzen sprechende Tiere, um menschliche Eigenschaften zu zeigen.',
  },
  {
    grades: [5, 6],
    subjectId: 'deutsch',
    difficulty: 'hard',
    kind: 'match',
    prompt: 'Verbinde die 4 Fälle (Kasus) mit ihrer Frage!',
    matchPairs: [
      { left: 'Nominativ', right: 'Wer oder was?' },
      { left: 'Genitiv', right: 'Wessen?' },
      { left: 'Dativ', right: 'Wem?' },
      { left: 'Akkusativ', right: 'Wen oder was?' },
    ],
    correctAnswer: 'matched',
    hint: 'Die klassische Reihenfolge der 4 Fälle im Deutschen.',
    explanation: 'Nominativ (Wer/Was), Genitiv (Wessen), Dativ (Wem), Akkusativ (Wen/Was).',
  },

  // ---------- KLASSE 5–6 ENGLISCH ----------
  {
    grades: [5, 6],
    subjectId: 'englisch',
    difficulty: 'easy',
    kind: 'cloze',
    prompt: 'Ergänze das richtige Verb im Simple Present! (He, she, it...)',
    clozeTemplate: 'My sister ___ football every Saturday.',
    clozeOptions: ['plays', 'play', 'playing', 'played'],
    correctAnswer: 'plays',
    hint: 'He, she, it – das „s“ muss mit!',
    explanation: 'Bei 3. Person Singular (my sister = she) hängt man ein -s an: plays.',
  },
  {
    grades: [5, 6],
    subjectId: 'englisch',
    difficulty: 'medium',
    prompt: 'Was ist die Simple-Past-Form (Vergangenheit) von „go“?',
    options: ['went', 'goed', 'gone', 'going'],
    correctAnswer: 'went',
    hint: '„go“ ist ein unregelmäßiges Verb!',
    explanation: 'go – went – gone. Im Simple Past heißt es „went“.',
  },
  {
    grades: [5, 6],
    subjectId: 'englisch',
    difficulty: 'medium',
    kind: 'order',
    prompt: 'Bilde eine höfliche Frage nach dem Weg (Directions)!',
    orderTokens: ['Excuse', 'me,', 'where', 'is', 'the', 'station?'],
    correctAnswer: 'Excuse me, where is the station?',
    hint: 'Beginne höflich mit „Excuse me,“.',
    explanation: '„Excuse me, where is the station?“ = Entschuldigung, wo ist der Bahnhof?',
  },
  {
    grades: [6],
    subjectId: 'englisch',
    difficulty: 'hard',
    kind: 'cloze',
    prompt: 'Setze „some“ oder „any“ richtig ein!',
    clozeTemplate: 'Have you got ___ apples in your bag?',
    clozeOptions: ['any', 'some', 'a', 'an'],
    correctAnswer: 'any',
    hint: 'In normalen Fragen und Verneinungen benutzt man „any“.',
    explanation: 'In Fragen heißt es: „Have you got any apples?“',
  },

  // ---------- KLASSE 5–6 BIOLOGIE ----------
  {
    grades: [5, 6],
    subjectId: 'biologie',
    difficulty: 'easy',
    prompt: 'Welches Tier gehört zu den Säugetieren?',
    options: ['Delfin', 'Hai', 'Frosch', 'Krokodil'],
    correctAnswer: 'Delfin',
    hint: 'Es atmet mit Lungen und säugt seine Jungen mit Milch!',
    explanation: 'Delfine und Wale sind Meeressäugetiere – keine Fische!',
  },
  {
    grades: [5, 6],
    subjectId: 'biologie',
    difficulty: 'medium',
    kind: 'match',
    prompt: 'Ordne die Tiere ihrer Wirbeltierklasse zu!',
    matchPairs: [
      { left: 'Frosch', right: 'Amphibie' },
      { left: 'Eidechse', right: 'Reptil' },
      { left: 'Adler', right: 'Vogel' },
    ],
    correctAnswer: 'matched',
    hint: 'Frösche leben an Land und im Wasser (Amphibien), Eidechsen haben Schuppen.',
    explanation: 'Frosch = Amphibie, Eidechse = Reptil, Adler = Vogel.',
  },
  {
    grades: [5, 6],
    subjectId: 'biologie',
    difficulty: 'hard',
    kind: 'boolean',
    prompt: 'Bei der Fotosynthese geben grüne Pflanzen Sauerstoff an die Luft ab.',
    options: ['Richtig', 'Falsch'],
    correctAnswer: 'Richtig',
    hint: 'Deshalb sind Wälder so wichtig für unsere Atemluft!',
    explanation: 'Grüne Pflanzen nehmen CO₂ und Wasser auf und produzieren mit Licht Sauerstoff und Zucker.',
  },

  // ---------- KLASSE 6–8 PHYSIK ----------
  {
    grades: [6, 7],
    subjectId: 'physik',
    difficulty: 'easy',
    prompt: 'Welche Pole eines Magneten ziehen sich gegenseitig an?',
    options: ['Nordpol und Südpol', 'Nordpol und Nordpol', 'Südpol und Südpol', 'Keine Pole'],
    correctAnswer: 'Nordpol und Südpol',
    hint: 'Gegensätze ziehen sich an!',
    explanation: 'Ungleichnamige Pole (Nord & Süd) ziehen sich an; gleiche stoßen sich ab.',
  },
  {
    grades: [6, 7],
    subjectId: 'physik',
    difficulty: 'medium',
    prompt: 'In welcher Einheit wird die physikalische Kraft gemessen?',
    options: ['Newton (N)', 'Watt (W)', 'Volt (V)', 'Hertz (Hz)'],
    correctAnswer: 'Newton (N)',
    hint: 'Benannt nach Isaac Newton (dem Forscher mit dem Apfel!).',
    explanation: 'Die Einheit der Kraft ist Newton (N). Auf der Erde wiegt 100 g etwa 1 N.',
  },
  {
    grades: [7, 8],
    subjectId: 'physik',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Vervollständige das Ohmsche Gesetz!',
    clozeTemplate: 'Spannung U = Widerstand R · ___',
    clozeOptions: ['Stromstärke I', 'Zeit t', 'Masse m', 'Frequenz f'],
    correctAnswer: 'Stromstärke I',
    hint: 'Merksatz: U = R · I (URI)!',
    explanation: 'Das Ohmsche Gesetz lautet U = R · I (Volt = Ohm · Ampere).',
  },
  {
    grades: [8, 9, 10],
    subjectId: 'physik',
    difficulty: 'hard',
    kind: 'match',
    prompt: 'Verbinde jede physikalische Größe mit ihrer Einheit!',
    matchPairs: [
      { left: 'Spannung U', right: 'Volt (V)' },
      { left: 'Stromstärke I', right: 'Ampere (A)' },
      { left: 'Leistung P', right: 'Watt (W)' },
    ],
    correctAnswer: 'matched',
    hint: 'Auf Steckdosen steht 230 V, auf Lampen steht Watt.',
    explanation: 'U in Volt, I in Ampere, P in Watt.',
  },

  // ---------- KLASSE 7–10 CHEMIE ----------
  {
    grades: [7, 8],
    subjectId: 'chemie',
    difficulty: 'easy',
    prompt: 'Was ist die chemische Formel von Wasser?',
    options: ['H₂O', 'CO₂', 'NaCl', 'O₂'],
    correctAnswer: 'H₂O',
    hint: 'Zwei Wasserstoffatome (H) und ein Sauerstoffatom (O).',
    explanation: 'Wasser besteht aus zwei Wasserstoff- und einem Sauerstoffatom: H₂O.',
  },
  {
    grades: [7, 8],
    subjectId: 'chemie',
    difficulty: 'medium',
    prompt: 'Welches Trennverfahren nutzt verschiedene Siedetemperaturen (z. B. Alkohol von Wasser trennen)?',
    options: ['Destillation', 'Filtrieren', 'Sieben', 'Magnetscheiden'],
    correctAnswer: 'Destillation',
    hint: 'Eine Flüssigkeit verdampft zuerst und wird dann wieder abgekühlt.',
    explanation: 'Bei der Destillation trennt man Flüssigkeiten über unterschiedliche Siedepunkte.',
  },
  {
    grades: [8, 9, 10],
    subjectId: 'chemie',
    difficulty: 'medium',
    prompt: 'Welchen pH-Wert hat reines, neutrales Wasser?',
    options: ['7', '1', '14', '0'],
    correctAnswer: '7',
    hint: 'Unter 7 = sauer, über 7 = alkalisch (Lauge).',
    explanation: 'Die pH-Skala reicht von 0 bis 14; genau in der Mitte bei pH 7 ist eine Lösung neutral.',
  },
  {
    grades: [9, 10],
    subjectId: 'chemie',
    difficulty: 'hard',
    kind: 'match',
    prompt: 'Ordne die chemischen Formeln den richtigen Stoffen zu!',
    matchPairs: [
      { left: 'NaCl', right: 'Kochsalz' },
      { left: 'CO₂', right: 'Kohlenstoffdioxid' },
      { left: 'CH₄', right: 'Methan' },
    ],
    correctAnswer: 'matched',
    hint: 'Natriumchlorid steht in jeder Küche, Methan ist das einfachste Alkan.',
    explanation: 'NaCl = Kochsalz, CO₂ = Kohlenstoffdioxid, CH₄ = Methan.',
  },

  // ---------- KLASSE 5–10 GESCHICHTE ----------
  {
    grades: [5, 6],
    subjectId: 'geschichte',
    difficulty: 'easy',
    prompt: 'Welcher große Fluss machte das Alte Ägypten fruchtbar?',
    options: ['Der Nil', 'Die Donau', 'Der Rhein', 'Der Amazonas'],
    correctAnswer: 'Der Nil',
    hint: 'Er fließt durch Nordostafrika ins Mittelmeer.',
    explanation: 'Die jährliche Nilschwemme brachte fruchtbaren Schlamm für die Felder.',
  },
  {
    grades: [5, 6],
    subjectId: 'geschichte',
    difficulty: 'medium',
    prompt: 'Wer erfand um 1450 den Buchdruck mit beweglichen Metalllettern in Europa?',
    options: ['Johannes Gutenberg', 'Julius Caesar', 'Karl der Große', 'Christoph Kolumbus'],
    correctAnswer: 'Johannes Gutenberg',
    hint: 'Er stammte aus Mainz.',
    explanation: 'Gutenbergs Buchdruck verbreitete Wissen und Bücher blitzschnell in Europa.',
  },
  {
    grades: [7, 8],
    subjectId: 'geschichte',
    difficulty: 'medium',
    prompt: 'In welchem Jahr begann die Französische Revolution mit dem Sturm auf die Bastille?',
    options: ['1789', '1848', '1914', '1492'],
    correctAnswer: '1789',
    hint: 'Es war am 14. Juli im späten 18. Jahrhundert.',
    explanation: 'Am 14. Juli 1789 stürmten Pariser Bürger die Bastille – heute französischer Nationalfeiertag.',
  },
  {
    grades: [9, 10],
    subjectId: 'geschichte',
    difficulty: 'medium',
    prompt: 'Wann fiel die Berliner Mauer?',
    options: ['9. November 1989', '3. Oktober 1990', '13. August 1961', '8. Mai 1945'],
    correctAnswer: '9. November 1989',
    hint: 'Ein Jahr vor der offiziellen Wiedervereinigung am 3. Oktober 1990.',
    explanation: 'Am 9. November 1989 öffneten sich die Grenzübergänge der Berliner Mauer.',
  },
  {
    grades: [8, 9, 10],
    subjectId: 'geschichte',
    difficulty: 'hard',
    kind: 'order',
    prompt: 'Ordne diese historischen Ereignisse chronologisch (ältestes zuerst)!',
    orderTokens: ['1789 Franz. Revolution', '1914 1. Weltkrieg', '1945 Kriegsende', '1989 Mauerfall'],
    correctAnswer: '1789 Franz. Revolution 1914 1. Weltkrieg 1945 Kriegsende 1989 Mauerfall',
    hint: 'Achte auf die Jahreszahlen von früh nach spät.',
    explanation: '1789 → 1914 → 1945 → 1989.',
  },

  // ---------- KLASSE 5–10 GEOGRAFIE ----------
  {
    grades: [5, 6],
    subjectId: 'geografie',
    difficulty: 'easy',
    prompt: 'Wie viele Bundesländer hat Deutschland?',
    options: ['16', '12', '14', '18'],
    correctAnswer: '16',
    hint: 'Drei davon sind Stadtstaaten: Berlin, Hamburg und Bremen.',
    explanation: 'Deutschland besteht aus 16 Bundesländern.',
  },
  {
    grades: [5, 6, 7],
    subjectId: 'geografie',
    difficulty: 'medium',
    prompt: 'Wie heißt der größte Ozean der Erde?',
    options: ['Pazifischer Ozean', 'Atlantischer Ozean', 'Indischer Ozean', 'Arktischer Ozean'],
    correctAnswer: 'Pazifischer Ozean',
    hint: 'Er liegt zwischen Asien/Australien und Amerika.',
    explanation: 'Der Pazifik (Stiller Ozean) bedeckt rund ein Drittel der gesamten Erdoberfläche.',
  },
  {
    grades: [7, 8, 9, 10],
    subjectId: 'geografie',
    difficulty: 'medium',
    prompt: 'Was sind die drei Säulen des Nachhaltigkeitsdreiecks?',
    options: [
      'Ökologie, Ökonomie und Soziales',
      'Wetter, Klima und Boden',
      'Industrie, Handel und Verkehr',
      'Nord, Süd und West',
    ],
    correctAnswer: 'Ökologie, Ökonomie und Soziales',
    hint: 'Umwelt, Wirtschaft und gerechtes Zusammenleben im Gleichgewicht!',
    explanation: 'Nachhaltigkeit verbindet Umweltschutz (Ökologie), Wirtschaft (Ökonomie) und soziale Gerechtigkeit.',
  },
  {
    grades: [7, 8, 9, 10],
    subjectId: 'geografie',
    difficulty: 'hard',
    kind: 'boolean',
    prompt: 'Die Erdkruste besteht aus großen tektonischen Platten, die sich langsam bewegen.',
    options: ['Richtig', 'Falsch'],
    correctAnswer: 'Richtig',
    hint: 'Daher entstehen Gebirge wie der Himalaya, Erdbeben und Vulkane.',
    explanation: 'Richtig! Durch Plattentektonik verschieben sich Kontinente um wenige Zentimeter pro Jahr.',
  },

  // ---------- KLASSE 7–10 POLITIK ----------
  {
    grades: [7, 8, 9, 10],
    subjectId: 'politik',
    difficulty: 'easy',
    prompt: 'Wie lautet der erste Satz von Artikel 1 des deutschen Grundgesetzes?',
    options: [
      'Die Würde des Menschen ist unantastbar.',
      'Alle Macht geht vom Parlament aus.',
      'Jeder Bürger muss Steuern zahlen.',
      'Deutschland ist ein Königreich.',
    ],
    correctAnswer: 'Die Würde des Menschen ist unantastbar.',
    hint: 'Es ist der wichtigste Satz unserer Verfassung.',
    explanation: 'Artikel 1 Abs. 1 GG schützt die unantastbare Menschenwürde jedes Menschen.',
  },
  {
    grades: [7, 8, 9, 10],
    subjectId: 'politik',
    difficulty: 'medium',
    kind: 'match',
    prompt: 'Ordne die drei Staatsgewalten (Gewaltenteilung) richtig zu!',
    matchPairs: [
      { left: 'Legislative', right: 'Gesetzgebende Gewalt (Bundestag)' },
      { left: 'Exekutive', right: 'Ausführende Gewalt (Regierung/Polizei)' },
      { left: 'Judikative', right: 'Rechtsprechende Gewalt (Gerichte)' },
    ],
    correctAnswer: 'matched',
    hint: 'Lex = Gesetz, Execute = Ausführen, Judex = Richter.',
    explanation: 'Gewaltenteilung verhindert Machtmissbrauch in einer Demokratie.',
  },
  {
    grades: [9, 10],
    subjectId: 'politik',
    difficulty: 'hard',
    prompt: 'Welche Stimme bei der Bundestagswahl entscheidet über die Sitzverteilung der Parteien im Bundestag?',
    options: ['Die Zweitstimme', 'Die Erststimme', 'Die Europastimme', 'Die Kommunalstimme'],
    correctAnswer: 'Die Zweitstimme',
    hint: 'Mit ihr wählt man die Landesliste einer Partei.',
    explanation: 'Die Zweitstimme bestimmt den prozentualen Anteil der Parteien im Deutschen Bundestag.',
  },

  // ---------- KLASSE 7–10 INFORMATIK ----------
  {
    grades: [7, 8, 9, 10],
    subjectId: 'informatik',
    difficulty: 'easy',
    prompt: 'Welche Dezimalzahl entspricht der Binärzahl 1010₂?',
    options: ['10', '8', '12', '6'],
    correctAnswer: '10',
    hint: 'Stellenwerte von rechts nach links: 8 + 0 + 2 + 0.',
    explanation: '1·8 + 0·4 + 1·2 + 0·1 = 10.',
  },
  {
    grades: [7, 8, 9, 10],
    subjectId: 'informatik',
    difficulty: 'medium',
    prompt: 'Wofür steht das EVA-Prinzip in der Informatik?',
    options: [
      'Eingabe – Verarbeitung – Ausgabe',
      'Elektronik – Variable – Algorithmus',
      'Ergebnis – Vergleich – Antwort',
      'Einheit – Version – Anwendung',
    ],
    correctAnswer: 'Eingabe – Verarbeitung – Ausgabe',
    hint: 'Tastatur → CPU → Bildschirm!',
    explanation: 'Jedes Computersystem folgt dem Prinzip Eingabe, Verarbeitung, Ausgabe (EVA).',
  },
  {
    grades: [8, 9, 10],
    subjectId: 'informatik',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Welcher SQL-Befehl liest Daten aus einer Tabelle aus?',
    clozeTemplate: '___ name FROM schueler WHERE klasse = 9;',
    clozeOptions: ['SELECT', 'DELETE', 'CREATE', 'PRINT'],
    correctAnswer: 'SELECT',
    hint: 'Auf Englisch „auswählen“.',
    explanation: 'Mit SELECT fragt man gezielt Spalten aus einer Datenbanktabelle ab.',
  },
  {
    grades: [9, 10],
    subjectId: 'informatik',
    difficulty: 'hard',
    prompt: 'Welchen Vorteil hat die Binäre Suche gegenüber der Linearen Suche in einer sortierten Liste?',
    options: [
      'Sie halbiert den Suchbereich in jedem Schritt (O(log n))',
      'Sie funktioniert auch bei völlig unsortierten Listen',
      'Sie prüft immer jedes Element genau zweimal',
      'Sie benötigt keinen Vergleichsoperator',
    ],
    correctAnswer: 'Sie halbiert den Suchbereich in jedem Schritt (O(log n))',
    hint: 'Wie beim Nachschlagen in einem alphabetischen Wörterbuch!',
    explanation: 'Durch ständiges Halbieren findet die binäre Suche unter 1.000 Einträgen in höchstens 10 Schritten.',
  },

  // ---------- KLASSE 7–10 DEUTSCH ----------
  {
    grades: [7, 8, 9, 10],
    subjectId: 'deutsch',
    difficulty: 'easy',
    prompt: 'Welches sprachliche Mittel liegt bei „Ein Meer aus Tränen“ vor?',
    options: ['Metapher', 'Alliteration', 'Onomatopoesie', 'Ellipse'],
    correctAnswer: 'Metapher',
    hint: 'Ein bildhafter Ausdruck ohne „wie“.',
    explanation: 'Eine Metapher überträgt ein Bild („Meer“) ohne Vergleichswort („wie“) auf etwas anderes.',
  },
  {
    grades: [7, 8, 9, 10],
    subjectId: 'deutsch',
    difficulty: 'medium',
    prompt: 'Wandle ins Vorgangspassiv um: „Der Bäcker backt das Brot.“',
    options: [
      'Das Brot wird vom Bäcker gebacken.',
      'Der Bäcker hat das Brot gebacken.',
      'Das Brot backt den Bäcker.',
      'Der Bäcker würde das Brot backen.',
    ],
    correctAnswer: 'Das Brot wird vom Bäcker gebacken.',
    hint: 'Vorgangspassiv bildet man mit „werden“ + Partizip II.',
    explanation: 'Aus dem Akkusativobjekt („das Brot“) wird im Passiv das Subjekt + „wird gebacken“.',
  },
  {
    grades: [9, 10],
    subjectId: 'deutsch',
    difficulty: 'hard',
    kind: 'match',
    prompt: 'Ordne die vier Seiten einer Nachricht (Schulz von Thun) richtig zu!',
    matchPairs: [
      { left: 'Sachebene', right: 'Fakten & Informationen' },
      { left: 'Appell', right: 'Wunsch / Aufforderung' },
      { left: 'Selbstkundgabe', right: 'Was ich über mich zeige' },
    ],
    correctAnswer: 'matched',
    hint: 'Das berühmte Vier-Ohren-Modell aus der Kommunikationslehre.',
    explanation: 'Jede Nachricht hat Sachinhalt, Selbstkundgabe, Beziehungshinweis und Appell.',
  },

  // ---------- KLASSE 7–10 ENGLISCH ----------
  {
    grades: [7, 8, 9, 10],
    subjectId: 'englisch',
    difficulty: 'easy',
    kind: 'cloze',
    prompt: 'Setze „since“ oder „for“ im Present Perfect ein!',
    clozeTemplate: 'I have lived in Berlin ___ five years.',
    clozeOptions: ['for', 'since', 'from', 'ago'],
    correctAnswer: 'for',
    hint: 'Zeitraum (wie lange?) = for · Zeitpunkt (seit wann?) = since.',
    explanation: '„five years“ ist eine Zeitspanne, deshalb benutzt man „for“.',
  },
  {
    grades: [7, 8, 9, 10],
    subjectId: 'englisch',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Vervollständige den If-Clause Typ 2 (unwahrscheinliche Bedingung)!',
    clozeTemplate: 'If I ___ a million euros, I would travel around the world.',
    clozeOptions: ['had', 'have', 'will have', 'having'],
    correctAnswer: 'had',
    hint: 'If + Simple Past, ... would + Infinitive!',
    explanation: 'Im If-Clause Typ 2 steht im if-Satz das Simple Past („had“).',
  },
  {
    grades: [8, 9, 10],
    subjectId: 'englisch',
    difficulty: 'hard',
    prompt: 'Welche Verknüpfung (Linking Word) drückt einen Gegensatz aus (= „jedoch / allerdings“)?',
    options: ['however', 'furthermore', 'therefore', 'moreover'],
    correctAnswer: 'however',
    hint: '„furthermore“ und „moreover“ bedeuten „außerdem“.',
    explanation: '„however“ leitet einen Gegensatz ein (= jedoch/allerdings).',
  },

  // ---------- KLASSE 7–10 BIOLOGIE ----------
  {
    grades: [7, 8, 9, 10],
    subjectId: 'biologie',
    difficulty: 'easy',
    prompt: 'Welche Organellen kommen in Pflanzenzellen, aber NICHT in Tierzellen vor?',
    options: ['Chloroplasten & Zellwand', 'Zellkern & Zellmembran', 'Mitochondrien', 'Ribosomen'],
    correctAnswer: 'Chloroplasten & Zellwand',
    hint: 'Sie sorgen für die grüne Farbe und Stabilität der Pflanze.',
    explanation: 'Pflanzenzellen besitzen zusätzlich Zellwand, Chloroplasten und eine große Vakuole.',
  },
  {
    grades: [8, 9, 10],
    subjectId: 'biologie',
    difficulty: 'medium',
    kind: 'boolean',
    prompt: 'Antibiotika helfen gegen Bakterien, wirken aber NICHT gegen Viren.',
    options: ['Richtig', 'Falsch'],
    correctAnswer: 'Richtig',
    hint: 'Viren haben keinen eigenen Stoffwechsel und keine Zellwand.',
    explanation: 'Richtig! Antibiotika greifen gezielt Bakterien an, gegen Virusinfektionen wirken sie nicht.',
  },
  {
    grades: [9, 10],
    subjectId: 'biologie',
    difficulty: 'hard',
    prompt: 'Welche Basen paaren sich in der DNA-Doppelhelix immer miteinander?',
    options: ['Adenin–Thymin & Guanin–Cytosin', 'Adenin–Guanin & Thymin–Cytosin', 'Adenin–Uracil & Guanin–Thymin', 'Cytosin–Thymin & Adenin–Adenin'],
    correctAnswer: 'Adenin–Thymin & Guanin–Cytosin',
    hint: 'Merksatz: A–T (ATem) und G–C!',
    explanation: 'In der DNA sind immer A mit T und G mit C über Wasserstoffbrücken verbunden.',
  },

  // ---------- KLASSE 5–10 RELIGION & ETHIK ----------
  {
    grades: [5, 6, 7, 8, 9, 10],
    subjectId: 'religion',
    difficulty: 'easy',
    prompt: 'Wie heißt das heilige Buch des Islam?',
    options: ['Koran', 'Tora', 'Veden', 'Tripitaka'],
    correctAnswer: 'Koran',
    hint: 'Judentum = Tora, Christentum = Bibel, Islam = ...',
    explanation: 'Der Koran ist die heilige Schrift im Islam.',
  },
  {
    grades: [7, 8, 9, 10],
    subjectId: 'religion',
    difficulty: 'medium',
    prompt: 'Welcher Philosoph formulierte den Kategorischen Imperativ („Handle nur nach derjenigen Maxime...“)?',
    options: ['Immanuel Kant', 'Sokrates', 'Karl Marx', 'Isaac Newton'],
    correctAnswer: 'Immanuel Kant',
    hint: 'Ein berühmter deutscher Philosoph der Aufklärung aus Königsberg.',
    explanation: 'Immanuel Kant begründete die Pflichtethik mit dem Kategorischen Imperativ.',
  },
  {
    grades: [5, 6, 7, 8, 9, 10],
    subjectId: 'religion',
    difficulty: 'hard',
    kind: 'match',
    prompt: 'Ordne die Weltreligionen ihren heiligen Schriften zu!',
    matchPairs: [
      { left: 'Judentum', right: 'Tora / Tanach' },
      { left: 'Christentum', right: 'Bibel' },
      { left: 'Islam', right: 'Koran' },
    ],
    correctAnswer: 'matched',
    hint: 'Alle drei gehören zu den abrahamitischen Religionen.',
    explanation: 'Judentum → Tora, Christentum → Bibel, Islam → Koran.',
  },
];

const TOPIC_SLUG_PATTERNS: Record<string, RegExp> = {
  trigonometrie: /trigonometr|sinus|kosinus|tangens|\bsin\b|\bcos\b|\btan\b|gegenkathete|ankathete|hypotenuse/i,
  exponential: /exponential|logarithm|\blog\b|\blog_|wachstum|zerfall|halbwertszeit|zinseszins|verdoppel|bakterien/i,
  potenzfunk: /potenz|ganzrational|polynom|symmetr|nullstelle|scheitel|parabel|x³|x\^/i,
  stochastik10: /stochastik|wahrscheinlichkeit|vierfelder|erwartungswert|bedingt|glücksrad|urne|würfel|laplace|pfadregel|baumdiagramm/i,
  wurzeln: /wurzel|√|irrational|reelle/i,
  quadratisch: /quadratisch|parabel|scheitel|p-q|pq-formel|x²/i,
  pythagoras: /pythagoras|kathete|hypotenuse|strahlensatz|rechtwinklig/i,
  potenzen9: /potenz|exponent|zehnerpotenz|\^/i,
  kreis_koerper: /kreis|zylinder|kegel|kugel|umfang|radius|durchmesser|π|pi\b/i,
  terme_binome: /binom|term|ausmultipliz|faktorisier|\(a/i,
  lineare_funk: /lineare funktion|steigung|achsenabschnitt|f\(x\)|y =/i,
  lgs: /gleichungssystem|lgs|einsetzungs|additionsverfahren/i,
  flaechen8: /flächeninhalt|dreieck|parallelogramm|trapez|prisma|cm²/i,
  wahrscheinlichkeit8: /wahrscheinlichkeit|laplace|urne|würfel|baumdiagramm|pfadregel/i,
  oop: /oop|objektorientiert|klasse|objekt|methode|attribut|vererbung|kapselung|instanz|konstruktor|polymorph/i,
  automaten: /automat|zustand|graph|knoten|kante|boolesch|\band\b|\bor\b|\bnot\b|\bxor\b|wahrheitstafel|logik|dijkstra/i,
  sortieren: /sortier|bubble|quick|merge|binäre suche|suchalgorithmus|laufzeit|o\(n|komplexität/i,
  binaer: /binär|dual|bit|byte|ascii|hexadezimal|0b/i,
  datenbanken: /sql|datenbank|select|primärschlüssel|tabelle|fremdschlüssel|abfrage/i,
  web_html: /html|css|http|https|url|tag|webseite|browser|client|server/i,
  krypto8: /verschlüssel|caesar|krypto|chiffre|asymmetrisch|symmetrisch|passwort|hash/i,
  netzwerke9: /tcp|ip-adresse|dns|routing|paket|port|protokoll|router/i,
  ki_daten: /künstliche intelligenz|\bki\b|trainingsdaten|dsgvo|datenschutz|bias|maschinell/i,
  programmieren9: /funktion|array|liste|schleife|parameter|rückgabewert|variable|rekursion/i,
};

function buildTopicRegex(topic: TopicDefinition): RegExp {
  const slugPart = topic.id.split('_').slice(2).join('_');
  if (TOPIC_SLUG_PATTERNS[slugPart]) {
    return TOPIC_SLUG_PATTERNS[slugPart];
  }
  const tokens = `${topic.title} ${topic.shortTitle} ${topic.description}`
    .toLowerCase()
    .replace(/[^a-zäöüß0-9\s-]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !['und', 'oder', 'sowie', 'über', 'durch', 'nach', 'beim', 'eine', 'einen', 'einer', 'sein', 'haben', 'werden', 'klasse', 'thema', 'themen', 'aufgaben', 'grundlagen'].includes(w));
  if (tokens.length === 0) return /(?!)/;
  const escaped = tokens.slice(0, 10).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(escaped.join('|'), 'i');
}

function filterQuestionsByAllowedTopics(
  questions: QuizQuestion[],
  grade: number,
  subjectId: SubjectId,
  allowedTopicIds: string[]
): QuizQuestion[] {
  const allTopics = getNonGrade4Topics(grade, subjectId);
  if (allTopics.length === 0) return questions;

  const allowedSet = new Set(allowedTopicIds);
  const allowedTopics = allTopics.filter((t) => allowedSet.has(t.id));
  const excludedTopics = allTopics.filter((t) => !allowedSet.has(t.id));

  // If all topics are enabled (or none match), no filtering needed
  if (allowedTopics.length === 0 || excludedTopics.length === 0) {
    return questions;
  }

  const allowedRegexes = allowedTopics.map((t) => ({ id: t.id, re: buildTopicRegex(t) }));
  const excludedRegexes = excludedTopics.map((t) => buildTopicRegex(t));

  const strictMatches: QuizQuestion[] = [];
  const neutralMatches: QuizQuestion[] = [];

  for (const q of questions) {
    // If a procedural generator explicitly tagged this question with an allowed topic AND didn't stamp blindly:
    const text = `${q.prompt} ${q.clozeTemplate || ''} ${q.hint || ''} ${q.explanation || ''}`;
    const matchedAllowed = allowedRegexes.some((entry) => entry.re.test(text));
    const matchedExcluded = excludedRegexes.some((re) => re.test(text));

    if (matchedAllowed) {
      strictMatches.push(q);
    } else if (!matchedExcluded) {
      neutralMatches.push(q);
    }
  }

  // Prefer strictly matching questions; supplement with neutral (non-excluded) questions if needed
  if (strictMatches.length >= 8) {
    return strictMatches;
  }
  if (strictMatches.length + neutralMatches.length > 0) {
    return [...strictMatches, ...neutralMatches];
  }
  return questions;
}

/**
 * Returns curated + procedural questions tailored for any non-Grade-4 grade (1–3 & 5–10).
 */
export function getQuestionsForNonGrade4(
  grade: number,
  subjectId?: SubjectId,
  topicId?: string,
  difficulty?: DifficultyTier,
  recentKeys?: Set<string>,
  allowedTopicIds?: string[]
): QuizQuestion[] {
  const g = Math.min(10, Math.max(1, Math.round(grade)));
  const gradeTopics = getNonGrade4Topics(g, subjectId);
  const effectiveAllowed =
    topicId
      ? [topicId]
      : allowedTopicIds && allowedTopicIds.length > 0
        ? allowedTopicIds
        : undefined;
  const targetTopicId =
    topicId ||
    (effectiveAllowed && gradeTopics.find((t) => effectiveAllowed.includes(t.id))?.id) ||
    gradeTopics[0]?.id ||
    `g${g}_${subjectId || 'mathe'}_core`;

  const curatedMatches: QuizQuestion[] = [];
  const combinedCuratedBank = [...COMPACT_CURATED_BANK, ...EXTRA_CURATED_GRADE_BANK];
  combinedCuratedBank.forEach((item, idx) => {
    if (subjectId && item.subjectId !== subjectId) return;
    if (!item.grades.includes(g)) return;
    // Assign to the requested topicId or first matching topic of that subject/grade
    const assignedTopic =
      topicId && gradeTopics.some((t) => t.id === topicId)
        ? topicId
        : gradeTopics.find((t) => t.subjectId === item.subjectId)?.id || targetTopicId;

    curatedMatches.push({
      id: `g${g}_cur_${item.subjectId}_${idx}`,
      subjectId: item.subjectId,
      topicId: assignedTopic,
      difficulty: item.difficulty,
      kind: item.kind || 'choice',
      prompt: item.prompt,
      options: item.options,
      clozeTemplate: item.clozeTemplate,
      clozeOptions: item.clozeOptions,
      orderTokens: item.orderTokens,
      matchPairs: item.matchPairs,
      correctAnswer: item.correctAnswer,
      hint: item.hint,
      explanation: item.explanation,
    });
  });

  // Always add fresh procedural & matrix-generated questions for ALL subjects across Grades 1–10!
  const proceduralBatch: QuizQuestion[] = [];
  const tiersToGenerate: DifficultyTier[] = difficulty
    ? [difficulty]
    : ['easy', 'medium', 'hard'];

  if (subjectId) {
    const allowedSubjectTopics =
      effectiveAllowed && effectiveAllowed.length > 0
        ? gradeTopics.filter((t) => effectiveAllowed.includes(t.id))
        : gradeTopics;
    const topicsToGenerateFor =
      allowedSubjectTopics.length > 0 ? allowedSubjectTopics : gradeTopics;
    const subjTopicId = topicsToGenerateFor[0]?.id || `g${g}_${subjectId}_core`;

    for (const tier of tiersToGenerate) {
      proceduralBatch.push(
        ...generateProceduralQuestionsForSubject(
          g,
          subjectId,
          subjTopicId,
          tier,
          difficulty ? 40 : 18,
          recentKeys
        )
      );
      if (subjectId === 'mathe') {
        const perTopicMath = Math.max(6, Math.ceil((difficulty ? 20 : 10) / Math.max(1, topicsToGenerateFor.length)));
        for (const t of topicsToGenerateFor) {
          proceduralBatch.push(...generateGradeMathQuestions(g, t.id, tier, perTopicMath));
        }
      }
    }

    const combined = [...curatedMatches, ...proceduralBatch];
    if (effectiveAllowed && effectiveAllowed.length > 0) {
      return filterQuestionsByAllowedTopics(combined, g, subjectId, effectiveAllowed);
    }
    return combined;
  } else {
    // Daily Mix / All-subjects mode: generate balanced fresh questions across this grade's enabled subjects
    const gradeSubjects = getSubjectsForGrade(g).filter((s) => s.id !== 'lernwoerter');
    const targetTier: DifficultyTier = difficulty || 'medium';
    const allResults: QuizQuestion[] = [];
    for (const s of gradeSubjects) {
      const sTopics = getNonGrade4Topics(g, s.id);
      const sAllowed =
        effectiveAllowed && effectiveAllowed.length > 0
          ? sTopics.filter((t) => effectiveAllowed.includes(t.id)).map((t) => t.id)
          : undefined;
      if (effectiveAllowed && effectiveAllowed.length > 0 && (!sAllowed || sAllowed.length === 0)) {
        continue;
      }
      const sTopicId = (sAllowed && sAllowed[0]) || sTopics[0]?.id || `g${g}_${s.id}_core`;
      const sProc: QuizQuestion[] = [
        ...curatedMatches.filter((q) => q.subjectId === s.id),
        ...generateProceduralQuestionsForSubject(g, s.id, sTopicId, targetTier, 10, recentKeys),
      ];
      if (s.id === 'mathe') {
        const mathTopicTargets = sAllowed && sAllowed.length > 0 ? sAllowed : [sTopicId];
        for (const mt of mathTopicTargets) {
          sProc.push(...generateGradeMathQuestions(g, mt, targetTier, 4));
        }
      }
      if (sAllowed && sAllowed.length > 0 && sAllowed.length < sTopics.length) {
        allResults.push(...filterQuestionsByAllowedTopics(sProc, g, s.id, sAllowed));
      } else {
        allResults.push(...sProc);
      }
    }
    return allResults.length > 0 ? allResults : [...curatedMatches, ...proceduralBatch];
  }
}
