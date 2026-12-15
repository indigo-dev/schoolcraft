import { DifficultyTier, QuizQuestion, SubjectId } from '../types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Anton- & Duolingo-style interactive questions ('order', 'match', 'cloze')
 * spanning all 5 subjects, all 20 topics, and all 3 biome difficulties.
 */
export const EXTRA_INTERACTIVE_QUESTIONS: QuizQuestion[] = [
  // =========================================================================
  // MATHE — Order, Match, Cloze
  // =========================================================================
  {
    id: 'ex_m_rechnen_e_ord1',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'easy',
    kind: 'order',
    prompt: 'Sortiere die Zahlen von der kleinsten zur größten!',
    promptVariants: [
      'Bringe die Zahlen in die richtige Reihenfolge (klein → groß)!',
      'Ordne diese Blöcke der Größe nach – starte mit der kleinsten Zahl!',
    ],
    orderTokens: ['480', '840', '1.040', '1.400'],
    correctAnswer: '480 | 840 | 1.040 | 1.400',
    hint: 'Vergleiche zuerst die Tausender- und Hunderterstellen!',
    explanation: '480 < 840 < 1.040 < 1.400.',
  },
  {
    id: 'ex_m_rechnen_m_cloze1',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Vervollständige die Stellenwert-Aussage!',
    promptVariants: ['Welches Wort passt perfekt in die Lücke?'],
    clozeTemplate: 'Bei der Zahl 47.250 steht die Ziffer 7 an der ___-Stelle.',
    clozeOptions: ['Tausender', 'Zehntausender', 'Hunderter', 'Zehner'],
    correctAnswer: 'Tausender',
    hint: 'Zähle von rechts: Einer (0), Zehner (5), Hunderter (2), Tausender (7).',
    explanation: 'In 47.250 steht die 7 an der Tausenderstelle (= 7.000).',
  },
  {
    id: 'ex_m_rechnen_h_ord1',
    subjectId: 'mathe',
    topicId: 'mathe_rechnen',
    difficulty: 'hard',
    kind: 'order',
    prompt: 'Sortiere die großen Zahlen von klein nach groß!',
    promptVariants: ['Ordne diese Millionen-Zahlen aufsteigend!'],
    orderTokens: ['98.500', '105.000', '150.000', '510.000'],
    correctAnswer: '98.500 | 105.000 | 150.000 | 510.000',
    hint: '98.500 hat nur 5 Stellen – alle anderen haben 6 Stellen!',
    explanation: '98.500 < 105.000 < 150.000 < 510.000.',
  },
  {
    id: 'ex_m_einmaleins_e_match1',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Verbinde jede Mal-Aufgabe mit dem richtigen Ergebnis!',
    promptVariants: ['Finde die 3 passenden Rechen-Paare!'],
    matchPairs: [
      { left: '6 × 7', right: '42' },
      { left: '8 × 9', right: '72' },
      { left: '7 × 8', right: '56' },
    ],
    correctAnswer: 'matched',
    hint: 'Rechne eine Aufgabe nach der anderen in Ruhe im Kopf!',
    explanation: '6 × 7 = 42, 8 × 9 = 72 und 7 × 8 = 56.',
  },
  {
    id: 'ex_m_einmaleins_m_cloze1',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Welche Zahl fehlt in der Multiplikation?',
    clozeTemplate: 'Wenn 6 × 8 = 48 ist, dann ist 60 × 80 = ___.',
    clozeOptions: ['4.800', '480', '48.000', '840'],
    correctAnswer: '4.800',
    hint: 'Zähle die Nullen beider Faktoren: 1 Null + 1 Null = 2 Nullen anhängen!',
    explanation: '6 × 8 = 48, plus zwei Nullen ergibt 4.800.',
  },
  {
    id: 'ex_m_einmaleins_h_match1',
    subjectId: 'mathe',
    topicId: 'mathe_einmaleins',
    difficulty: 'hard',
    kind: 'match',
    prompt: 'Ordne jede Geteilt-Aufgabe ihrem Ergebnis zu!',
    matchPairs: [
      { left: '360 : 9', right: '40' },
      { left: '420 : 6', right: '70' },
      { left: '640 : 8', right: '80' },
    ],
    correctAnswer: 'matched',
    hint: 'Denke ans kleine Einmaleins und hänge eine Null an!',
    explanation: '360:9 = 40, 420:6 = 70 und 640:8 = 80.',
  },
  {
    id: 'ex_m_geo_e_match1',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Verbinde jeden Körper oder jede Form mit der passenden Eigenschaft!',
    matchPairs: [
      { left: 'Würfel', right: '6 gleich große Quadrate' },
      { left: 'Dreieck', right: '3 Ecken und 3 Seiten' },
      { left: 'Kugel', right: '0 Ecken und 0 Kanten' },
    ],
    correctAnswer: 'matched',
    hint: 'Stell dir einen Bauklotz (Würfel) und einen Ball (Kugel) vor!',
    explanation: 'Ein Würfel hat 6 Quadrate, ein Dreieck 3 Ecken, eine Kugel 0 Ecken.',
  },
  {
    id: 'ex_m_geo_m_cloze1',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Ergänze den Merksatz zur Geometrie!',
    clozeTemplate: 'Zwei Geraden, die immer genau denselben Abstand haben, heißen ___.',
    clozeOptions: ['parallel', 'senkrecht', 'diagonal', 'rund'],
    correctAnswer: 'parallel',
    hint: 'Denke an Eisenbahnschienen – sie treffen sich nie!',
    explanation: 'Parallele Linien schneiden sich nie und haben überall denselben Abstand.',
  },
  {
    id: 'ex_m_geo_h_cloze1',
    subjectId: 'mathe',
    topicId: 'mathe_geometrie',
    difficulty: 'hard',
    kind: 'cloze',
    prompt: 'Berechne den Flächeninhalt des Block-Felds!',
    clozeTemplate: 'Ein rechteckiges Feld ist 8 m lang und 5 m breit. Seine Fläche beträgt ___ m².',
    clozeOptions: ['40', '26', '13', '80'],
    correctAnswer: '40',
    hint: 'Flächeninhalt = Länge × Breite!',
    explanation: '8 m × 5 m = 40 m².',
  },
  {
    id: 'ex_m_groessen_e_ord1',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'easy',
    kind: 'order',
    prompt: 'Ordne die Längen von der kürzesten zur längsten!',
    orderTokens: ['50 cm', '1 m', '250 cm', '1 km'],
    correctAnswer: '50 cm | 1 m | 250 cm | 1 km',
    hint: '1 m = 100 cm und 1 km = 1.000 m!',
    explanation: '50 cm < 1 m (100 cm) < 250 cm (2,5 m) < 1 km (1.000 m).',
  },
  {
    id: 'ex_m_groessen_m_match1',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'medium',
    kind: 'match',
    prompt: 'Verbinde die passenden Größen-Paare!',
    matchPairs: [
      { left: '1 kg', right: '1.000 g' },
      { left: '1 Stunde', right: '60 Minuten' },
      { left: '1 Tonne (t)', right: '1.000 kg' },
    ],
    correctAnswer: 'matched',
    hint: 'Kilo bedeutet immer 1.000!',
    explanation: '1 kg = 1.000 g, 1 h = 60 min, 1 t = 1.000 kg.',
  },
  {
    id: 'ex_m_groessen_h_ord1',
    subjectId: 'mathe',
    topicId: 'mathe_groessen',
    difficulty: 'hard',
    kind: 'order',
    prompt: 'Sortiere die Gewichte vom leichtesten zum schwersten!',
    orderTokens: ['750 g', '1,5 kg', '2.200 g', '0,5 t'],
    correctAnswer: '750 g | 1,5 kg | 2.200 g | 0,5 t',
    hint: 'Wandle alles im Kopf in Gramm oder Kilogramm um: 1,5 kg = 1.500 g, 0,5 t = 500 kg!',
    explanation: '750 g < 1.500 g (1,5 kg) < 2.200 g < 500.000 g (0,5 t).',
  },

  // =========================================================================
  // DEUTSCH — Order, Match, Cloze
  // =========================================================================
  {
    id: 'ex_d_wort_e_match1',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Ordne jedes Wort der richtigen Wortart zu!',
    promptVariants: ['Verbinde die Wörter mit ihrer passenden Wortart!'],
    matchPairs: [
      { left: 'der Diamant', right: 'Nomen' },
      { left: 'springen', right: 'Verb' },
      { left: 'mutig', right: 'Adjektiv' },
    ],
    correctAnswer: 'matched',
    hint: 'Nomen haben Begleiter (der/die/das), Verben sind Tuwörter, Adjektive sind Wiewörter.',
    explanation: 'Diamant = Nomen, springen = Verb, mutig = Adjektiv.',
  },
  {
    id: 'ex_d_wort_m_ord1',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'medium',
    kind: 'order',
    prompt: 'Baue aus den Satzgliedern einen richtigen Aussagesatz!',
    orderTokens: ['Wuschel', 'findet', 'heute', 'einen Schatz.'],
    correctAnswer: 'Wuschel | findet | heute | einen Schatz.',
    hint: 'Im Aussagesatz steht das Verb (Prädikat) immer an 2. Stelle!',
    explanation: '„Wuschel findet heute einen Schatz.“ – Subjekt, Prädikat, Zeitangabe, Objekt.',
  },
  {
    id: 'ex_d_wort_h_cloze1',
    subjectId: 'deutsch',
    topicId: 'deutsch_wortarten',
    difficulty: 'hard',
    kind: 'cloze',
    prompt: 'Bestimme das Satzglied in der Lücke!',
    clozeTemplate: 'Nach dem Dativobjekt fragt man immer mit „___?“.',
    clozeOptions: ['Wem', 'Wen oder was', 'Wer oder was', 'Wessen'],
    correctAnswer: 'Wem',
    hint: 'Beispiel: Ich helfe WEM? – meinem Freund!',
    explanation: 'Die Frage nach dem 3. Fall (Dativ) lautet „Wem?“. ',
  },
  {
    id: 'ex_d_zeit_e_match1',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Verbinde jedes Verb in der Gegenwart mit der 1. Vergangenheit (Präteritum)!',
    matchPairs: [
      { left: 'ich gehe', right: 'ich ging' },
      { left: 'ich sehe', right: 'ich sah' },
      { left: 'ich laufe', right: 'ich lief' },
    ],
    correctAnswer: 'matched',
    hint: 'Denke: Gestern ... ich!',
    explanation: 'gehen → ging, sehen → sah, laufen → lief.',
  },
  {
    id: 'ex_d_zeit_m_cloze1',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Setze die richtige Präteritum-Form ein!',
    clozeTemplate: 'Gestern ___ wir eine geheime Höhle im Wald.',
    clozeOptions: ['entdeckten', 'entdecken', 'werden entdecken', 'entdeckt'],
    correctAnswer: 'entdeckten',
    hint: 'Das Signalwort „Gestern“ zeigt die Vergangenheit (Präteritum)!',
    explanation: '„Gestern entdeckten wir...“ steht im Präteritum.',
  },
  {
    id: 'ex_d_zeit_h_ord1',
    subjectId: 'deutsch',
    topicId: 'deutsch_zeiten',
    difficulty: 'hard',
    kind: 'order',
    prompt: 'Bilde einen Satz im Futur (Zukunft)!',
    orderTokens: ['Morgen', 'werden', 'wir', 'den Drachen', 'besiegen.'],
    correctAnswer: 'Morgen | werden | wir | den Drachen | besiegen.',
    hint: 'Das Futur braucht „werden“ + Grundform am Satzende!',
    explanation: '„Morgen werden wir den Drachen besiegen.“ steht im Futur.',
  },
  {
    id: 'ex_d_recht_e_cloze1',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'easy',
    kind: 'cloze',
    prompt: 'Wähle die richtige Schreibweise (ck oder k)!',
    clozeTemplate: 'Der Bäcker backt einen leckeren ___.',
    clozeOptions: ['Kuchen', 'Kucken', 'Kukhen', 'Kuhchen'],
    correctAnswer: 'Kuchen',
    hint: 'Das „u“ klingt lang – danach steht ein „ch“, kein „ck“!',
    explanation: 'Man schreibt „Kuchen“ mit einfachem u und ch.',
  },
  {
    id: 'ex_d_recht_m_match1',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'medium',
    kind: 'match',
    prompt: 'Ordne die Wörter der passenden Rechtschreib-Regel zu!',
    matchPairs: [
      { left: 'Straße', right: 'Langer Vokal → ß' },
      { left: 'Wasser', right: 'Kurzer Vokal → ss' },
      { left: 'Katze', right: 'Kurzer Vokal → tz' },
    ],
    correctAnswer: 'matched',
    hint: 'Sprich die Wörter langsam vor: langes a bei Straße, kurzes a bei Wasser & Katze!',
    explanation: 'Nach langem Vokal steht ß (Straße), nach kurzem Vokal ss (Wasser) oder tz (Katze).',
  },
  {
    id: 'ex_d_recht_h_cloze1',
    subjectId: 'deutsch',
    topicId: 'deutsch_rechtschreibung',
    difficulty: 'hard',
    kind: 'cloze',
    prompt: 'Achte auf Groß- und Kleinschreibung!',
    clozeTemplate: 'Beim ___ im Park sahen wir zwei Eichhörnchen.',
    clozeOptions: ['Spielen', 'spielen', 'spielt', 'gespielt'],
    correctAnswer: 'Spielen',
    hint: '„Beim“ = „bei dem“ – danach wird das Verb zum Nomen (groß)!',
    explanation: 'Nach „beim“ (bei dem) schreibt man das nominalisierte Verb groß: „Beim Spielen“.',
  },
  {
    id: 'ex_d_lesen_e_match1',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Finde die passenden Gegenteile!',
    matchPairs: [
      { left: 'mutig', right: 'ängstlich' },
      { left: 'riesig', right: 'winzig' },
      { left: 'leise', right: 'laut' },
    ],
    correctAnswer: 'matched',
    hint: 'Was ist immer genau das Gegenteil?',
    explanation: 'mutig ↔ ängstlich, riesig ↔ winzig, leise ↔ laut.',
  },
  {
    id: 'ex_d_lesen_m_cloze1',
    subjectId: 'deutsch',
    topicId: 'deutsch_lesen',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Welches Wort gehört zur Wortfamilie „fahren“?',
    clozeTemplate: 'Zur Wortfamilie „fahren“ gehört das Nomen die ___.',
    clozeOptions: ['Fahrt', 'Farbe', 'Falle', 'Fahne'],
    correctAnswer: 'Fahrt',
    hint: 'Suche den gleichen Wortstamm „fahr-“!',
    explanation: '„Fahrt“ hat denselben Wortstamm „fahr-“ wie „fahren“.',
  },

  // =========================================================================
  // ENGLISCH (inkl. Directions!) — Order, Match, Cloze
  // =========================================================================
  {
    id: 'ex_e_dir_e_match1',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Verbinde die englischen Wegbeschreibungen (Directions) mit Deutsch!',
    promptVariants: ['Finde die 3 richtigen Directions-Paare!'],
    matchPairs: [
      { left: 'turn left', right: 'links abbiegen' },
      { left: 'turn right', right: 'rechts abbiegen' },
      { left: 'go straight on', right: 'geradeaus gehen' },
    ],
    correctAnswer: 'matched',
    hint: 'Left = links, right = rechts, straight on = geradeaus!',
    explanation: 'turn left = links abbiegen, turn right = rechts abbiegen, go straight on = geradeaus gehen.',
  },
  {
    id: 'ex_e_dir_e_ord1',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'easy',
    kind: 'order',
    prompt: 'Baue den englischen Wegweiser-Satz: „Geh geradeaus!“',
    orderTokens: ['Go', 'straight', 'on!'],
    correctAnswer: 'Go | straight | on!',
    hint: 'Starte mit dem Verb „Go“!',
    explanation: '„Go straight on!“ bedeutet „Geh geradeaus!“.',
  },
  {
    id: 'ex_e_dir_m_ord1',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'medium',
    kind: 'order',
    prompt: 'Ordne die Wörter zur höflichen Frage nach der Schule!',
    promptVariants: ['Baue den englischen Satz: „Wo ist die Schule?“'],
    orderTokens: ['Excuse me,', 'where', 'is', 'the school?'],
    correctAnswer: 'Excuse me, | where | is | the school?',
    hint: 'Starte höflich mit „Excuse me,“!',
    explanation: '„Excuse me, where is the school?“ = „Entschuldigung, wo ist die Schule?“',
  },
  {
    id: 'ex_e_dir_m_cloze1',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Vervollständige die englische Wegbeschreibung!',
    clozeTemplate: 'The bakery is ___ the supermarket. (gegenüber)',
    clozeOptions: ['opposite', 'under', 'inside', 'behind'],
    correctAnswer: 'opposite',
    hint: 'Wie heißt „gegenüber“ auf Englisch?',
    explanation: '„opposite“ bedeutet „gegenüber“.',
  },
  {
    id: 'ex_e_dir_h_ord1',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'hard',
    kind: 'order',
    prompt: 'Baue die komplette Wegbeschreibung zusammen!',
    orderTokens: ['Turn', 'right', 'at the', 'traffic lights.'],
    correctAnswer: 'Turn | right | at the | traffic lights.',
    hint: 'Zuerst die Richtung („Turn right“), dann der Ort („at the traffic lights“)!',
    explanation: '„Turn right at the traffic lights.“ = „Biege an der Ampel rechts ab.“',
  },
  {
    id: 'ex_e_dir_h_match1',
    subjectId: 'englisch',
    topicId: 'englisch_directions',
    difficulty: 'hard',
    kind: 'match',
    prompt: 'Verbinde die fortgeschrittenen Navigations-Wörter!',
    matchPairs: [
      { left: 'next to', right: 'neben' },
      { left: 'between', right: 'zwischen' },
      { left: 'cross the street', right: 'die Straße überqueren' },
    ],
    correctAnswer: 'matched',
    hint: '„Cross“ erinnert an ein Kreuz / Überqueren!',
    explanation: 'next to = neben, between = zwischen, cross the street = die Straße überqueren.',
  },
  {
    id: 'ex_e_vok_e_match1',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Ordne die englischen Schulwörter den deutschen Bedeutungen zu!',
    matchPairs: [
      { left: 'pencil case', right: 'Federmäppchen' },
      { left: 'ruler', right: 'Lineal' },
      { left: 'schoolbag', right: 'Schulranzen' },
    ],
    correctAnswer: 'matched',
    hint: 'Pencil = Bleistift, bag = Tasche!',
    explanation: 'pencil case = Federmäppchen, ruler = Lineal, schoolbag = Schulranzen.',
  },
  {
    id: 'ex_e_vok_m_cloze1',
    subjectId: 'englisch',
    topicId: 'englisch_vokabeln',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Welches englische Wort passt in den Satz?',
    clozeTemplate: 'My favourite ___ is a cute little dog.',
    clozeOptions: ['pet', 'chair', 'window', 'bridge'],
    correctAnswer: 'pet',
    hint: 'Wie nennt man ein Haustier auf Englisch?',
    explanation: '„pet“ heißt Haustier: „My favourite pet is a cute little dog.“',
  },
  {
    id: 'ex_e_saetze_e_ord1',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'easy',
    kind: 'order',
    prompt: 'Baue den englischen Begrüßungssatz!',
    orderTokens: ['Hello,', 'my name', 'is', 'Wuschel!'],
    correctAnswer: 'Hello, | my name | is | Wuschel!',
    hint: 'Starte mit „Hello,“!',
    explanation: '„Hello, my name is Wuschel!“ = „Hallo, mein Name ist Wuschel!“',
  },
  {
    id: 'ex_e_saetze_m_cloze1',
    subjectId: 'englisch',
    topicId: 'englisch_saetze',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Wie fragt man auf Englisch nach der Uhrzeit?',
    clozeTemplate: 'What ___ is it? – It is half past three.',
    clozeOptions: ['time', 'weather', 'colour', 'animal'],
    correctAnswer: 'time',
    hint: 'Die Antwort lautet „half past three“ (halb vier).',
    explanation: '„What time is it?“ bedeutet „Wie spät ist es?“',
  },
  {
    id: 'ex_e_zahlen_e_ord1',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'easy',
    kind: 'order',
    prompt: 'Ordne die englischen Wochentage in der richtigen Reihenfolge!',
    orderTokens: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    correctAnswer: 'Monday | Tuesday | Wednesday | Thursday',
    hint: 'Montag → Dienstag → Mittwoch → Donnerstag!',
    explanation: 'Monday, Tuesday, Wednesday, Thursday.',
  },
  {
    id: 'ex_e_zahlen_m_match1',
    subjectId: 'englisch',
    topicId: 'englisch_zahlen',
    difficulty: 'medium',
    kind: 'match',
    prompt: 'Verbinde das englische Wetter-Wort mit Deutsch!',
    matchPairs: [
      { left: 'sunny', right: 'sonnig' },
      { left: 'windy', right: 'windig' },
      { left: 'snowy', right: 'verschneit' },
    ],
    correctAnswer: 'matched',
    hint: 'Sun = Sonne, wind = Wind, snow = Schnee!',
    explanation: 'sunny = sonnig, windy = windig, snowy = verschneit.',
  },

  // =========================================================================
  // SACHUNTERRICHT — Order, Match, Cloze
  // =========================================================================
  {
    id: 'ex_s_de_e_match1',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Verbinde jedes Bundesland mit seiner Landeshauptstadt!',
    matchPairs: [
      { left: 'Bayern', right: 'München' },
      { left: 'Hessen', right: 'Wiesbaden' },
      { left: 'Sachsen', right: 'Dresden' },
    ],
    correctAnswer: 'matched',
    hint: 'Achtung bei Hessen: Frankfurt ist groß, aber Wiesbaden ist Hauptstadt!',
    explanation: 'Bayern → München, Hessen → Wiesbaden, Sachsen → Dresden.',
  },
  {
    id: 'ex_s_de_m_ord1',
    subjectId: 'sachunterricht',
    topicId: 'sach_deutschland',
    difficulty: 'medium',
    kind: 'order',
    prompt: 'Ordne die 4 Himmelsrichtungen im Uhrzeigersinn (starte oben bei Norden)!',
    orderTokens: ['Norden', 'Osten', 'Süden', 'Westen'],
    correctAnswer: 'Norden | Osten | Süden | Westen',
    hint: 'Merksatz: Nie Ohne Seife Waschen!',
    explanation: 'Im Uhrzeigersinn: Norden → Osten → Süden → Westen.',
  },
  {
    id: 'ex_s_natur_e_ord1',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'easy',
    kind: 'order',
    prompt: 'Bringe den Wasserkreislauf in die richtige Reihenfolge!',
    orderTokens: ['Sonne wärmt Wasser', 'Wasser verdunstet', 'Wolken entstehen', 'Es regnet'],
    correctAnswer: 'Sonne wärmt Wasser | Wasser verdunstet | Wolken entstehen | Es regnet',
    hint: 'Erst wärmt die Sonne das Wasser, dann steigt Dampf nach oben!',
    explanation: 'Erwärmen → Verdunsten → Wolkenbildung → Regen (Niederschlag).',
  },
  {
    id: 'ex_s_natur_m_match1',
    subjectId: 'sachunterricht',
    topicId: 'sach_natur',
    difficulty: 'medium',
    kind: 'match',
    prompt: 'Was leitet elektrischen Strom und was nicht?',
    matchPairs: [
      { left: 'Kupferdraht', right: 'Stromleiter' },
      { left: 'Gummi', right: 'Isolator (Nichtleiter)' },
      { left: 'Alufolie', right: 'Metall-Leiter' },
    ],
    correctAnswer: 'matched',
    hint: 'Metalle leiten Strom, Gummi und Plastik isolieren!',
    explanation: 'Kupfer und Alu sind Leiter; Gummi ist ein Isolator.',
  },
  {
    id: 'ex_s_verkehr_e_cloze1',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'easy',
    kind: 'cloze',
    prompt: 'Wichtige Regel für die Fahrradprüfung!',
    clozeTemplate: 'An einer Kreuzung ohne Schilder und Ampel gilt immer „___ vor Links“.',
    clozeOptions: ['Rechts', 'Links', 'Schnell', 'Groß'],
    correctAnswer: 'Rechts',
    hint: 'Wer von rechts kommt, darf zuerst fahren!',
    explanation: 'Ohne Schilder und Ampel gilt „Rechts vor Links“.',
  },
  {
    id: 'ex_s_verkehr_m_ord1',
    subjectId: 'sachunterricht',
    topicId: 'sach_verkehr',
    difficulty: 'medium',
    kind: 'order',
    prompt: 'Bringe die Schritte beim Linksabbiegen mit dem Fahrrad in die richtige Reihenfolge!',
    orderTokens: ['1. Umschauen', '2. Handzeichen links', '3. Einordnen', '4. Nochmals schauen & abbiegen'],
    correctAnswer: '1. Umschauen | 2. Handzeichen links | 3. Einordnen | 4. Nochmals schauen & abbiegen',
    hint: 'Erst schauen, dann Hand raus, dann zur Mitte einordnen!',
    explanation: 'Sicher links abbiegen: Umschauen → Handzeichen → Einordnen → 2. Schulterblick & abbiegen.',
  },
  {
    id: 'ex_s_koerper_e_match1',
    subjectId: 'sachunterricht',
    topicId: 'sach_koerper',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Verbinde jedes Sinnesorgan mit seinem Sinn!',
    matchPairs: [
      { left: 'Augen', right: 'Sehen' },
      { left: 'Ohren', right: 'Hören' },
      { left: 'Nase', right: 'Riechen' },
    ],
    correctAnswer: 'matched',
    hint: 'Womit siehst, hörst und riechst du?',
    explanation: 'Augen sehen, Ohren hören, die Nase riecht.',
  },

  // =========================================================================
  // RELIGION — Order, Match, Cloze
  // =========================================================================
  {
    id: 'ex_r_feste_e_match1',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Ordne jede Weltreligion ihrem Gotteshaus zu!',
    matchPairs: [
      { left: 'Christentum', right: 'Kirche' },
      { left: 'Judentum', right: 'Synagoge' },
      { left: 'Islam', right: 'Moschee' },
    ],
    correctAnswer: 'matched',
    hint: 'Christen gehen in die Kirche, Juden in die Synagoge, Muslime in die Moschee.',
    explanation: 'Kirche (Christentum), Synagoge (Judentum), Moschee (Islam).',
  },
  {
    id: 'ex_r_feste_m_cloze1',
    subjectId: 'religion',
    topicId: 'religion_feste',
    difficulty: 'medium',
    kind: 'cloze',
    prompt: 'Vervollständige den Satz über das jüdische Lichterfest!',
    clozeTemplate: 'Beim jüdischen Fest ___ zündet man an acht Abenden Kerzen am Leuchter an.',
    clozeOptions: ['Chanukka', 'Ostern', 'Erntedank', 'Pfingsten'],
    correctAnswer: 'Chanukka',
    hint: 'Es ist das berühmte 8-tägige Lichterfest!',
    explanation: 'Chanukka ist das jüdische Lichterfest.',
  },
  {
    id: 'ex_r_gesch_e_ord1',
    subjectId: 'religion',
    topicId: 'religion_geschichten',
    difficulty: 'easy',
    kind: 'order',
    prompt: 'Bringe die Geschichte vom Barmherzigen Samariter in die richtige Reihenfolge!',
    orderTokens: ['Ein Reisender wird überfallen', 'Zwei Menschen gehen vorbei', 'Der Samariter hilft ihm', 'Er bringt ihn in eine Herberge'],
    correctAnswer: 'Ein Reisender wird überfallen | Zwei Menschen gehen vorbei | Der Samariter hilft ihm | Er bringt ihn in eine Herberge',
    hint: 'Erst passiert der Überfall, am Ende versorgt der Samariter ihn sicher!',
    explanation: 'Der Samariter zeigt echte Nächstenliebe, als andere wegschauen.',
  },
  {
    id: 'ex_r_werte_e_cloze1',
    subjectId: 'religion',
    topicId: 'religion_werte',
    difficulty: 'easy',
    kind: 'cloze',
    prompt: 'Ergänze die Goldene Regel!',
    clozeTemplate: 'Behandle andere immer so, wie du selbst ___ werden möchtest.',
    clozeOptions: ['behandelt', 'vergessen', 'ausgelacht', 'versteckt'],
    correctAnswer: 'behandelt',
    hint: 'Die Goldene Regel steht für Respekt und Fairness!',
    explanation: '„Behandle andere so, wie du selbst behandelt werden möchtest.“',
  },
  {
    id: 'ex_r_schoepf_e_match1',
    subjectId: 'religion',
    topicId: 'religion_schoepfung',
    difficulty: 'easy',
    kind: 'match',
    prompt: 'Wie können wir im Alltag die Schöpfung (Natur) schützen?',
    matchPairs: [
      { left: 'Licht ausschalten', right: 'Strom sparen' },
      { left: 'Müll trennen', right: 'Rohstoffe recyceln' },
      { left: 'Blumenwiese säen', right: 'Bienen helfen' },
    ],
    correctAnswer: 'matched',
    hint: 'Jeder kleine Schritt hilft unserer Erde!',
    explanation: 'Strom sparen, Müll trennen und Bienen schützen bewahren die Schöpfung.',
  },
];

// Pools for fresh procedural Match/Order/Cloze generators across all subjects!
const ENGLISH_DIR_PAIRS = [
  { left: 'turn left', right: 'links abbiegen' },
  { left: 'turn right', right: 'rechts abbiegen' },
  { left: 'go straight on', right: 'geradeaus gehen' },
  { left: 'opposite', right: 'gegenüber' },
  { left: 'next to', right: 'neben' },
  { left: 'traffic lights', right: 'Ampel' },
  { left: 'on the corner', right: 'an der Ecke' },
  { left: 'between', right: 'zwischen' },
];

const ENGLISH_VOCAB_PAIRS = [
  { left: 'library', right: 'Bibliothek' },
  { left: 'bakery', right: 'Bäckerei' },
  { left: 'bridge', right: 'Brücke' },
  { left: 'playground', right: 'Spielplatz' },
  { left: 'train station', right: 'Bahnhof' },
  { left: 'squirrel', right: 'Eichhörnchen' },
  { left: 'backpack', right: 'Rucksack' },
  { left: 'compass', right: 'Kompass' },
];

const BUNDESLAND_PAIRS = [
  { left: 'Bayern', right: 'München' },
  { left: 'Nordrhein-Westfalen', right: 'Düsseldorf' },
  { left: 'Baden-Württemberg', right: 'Stuttgart' },
  { left: 'Niedersachsen', right: 'Hannover' },
  { left: 'Hessen', right: 'Wiesbaden' },
  { left: 'Sachsen', right: 'Dresden' },
  { left: 'Brandenburg', right: 'Potsdam' },
  { left: 'Schleswig-Holstein', right: 'Kiel' },
];

const DEUTSCH_PRAET_PAIRS = [
  { left: 'schwimmen', right: 'schwamm' },
  { left: 'fliegen', right: 'flog' },
  { left: 'schreiben', right: 'schrieb' },
  { left: 'lesen', right: 'las' },
  { left: 'essen', right: 'aß' },
  { left: 'trinken', right: 'trank' },
  { left: 'helfen', right: 'half' },
  { left: 'kommen', right: 'kam' },
];

export function generateDynamicInteractiveQuestions(
  subjectId: SubjectId | undefined,
  topicId: string | undefined,
  difficulty: DifficultyTier
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const uid = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  // 1. Dynamic Math Match & Order & Geometry/Units
  if (!subjectId || subjectId === 'mathe') {
    if (!topicId || topicId === 'mathe_rechnen') {
      const base = difficulty === 'easy' ? 200 : difficulty === 'medium' ? 2500 : 25000;
      const step = difficulty === 'easy' ? 140 : difficulty === 'medium' ? 1200 : 18000;
      const nums = [
        base + randInt(10, step),
        base + step + randInt(20, step),
        base + step * 2 + randInt(20, step),
        base + step * 3 + randInt(20, step),
      ];
      const formatted = nums.map((n) => n.toLocaleString('de-DE'));
      out.push({
        id: `dyn_m_ord_${uid}`,
        subjectId: 'mathe',
        topicId: 'mathe_rechnen',
        difficulty,
        kind: 'order',
        prompt: pickRandom([
          'Sortiere diese 4 Zahlen von der kleinsten zur größten!',
          'Bringe die Zahlen-Blöcke in aufsteigende Reihenfolge!',
        ]),
        orderTokens: formatted,
        correctAnswer: formatted.join(' | '),
        hint: 'Vergleiche immer zuerst die linke Ziffer!',
        explanation: `Richtige Reihenfolge: ${formatted.join(' < ')}.`,
      });
    }

    if (!topicId || topicId === 'mathe_einmaleins') {
      const pairs: Array<{ left: string; right: string }> = [];
      const usedResults = new Set<number>();
      let safety = 0;
      while (pairs.length < 3 && safety < 25) {
        safety++;
        const a = difficulty === 'easy' ? randInt(3, 9) : randInt(4, 9);
        const b =
          difficulty === 'easy'
            ? randInt(3, 9)
            : difficulty === 'medium'
              ? randInt(3, 9) * 10
              : randInt(11, 16);
        const res = a * b;
        if (!usedResults.has(res)) {
          usedResults.add(res);
          pairs.push({ left: `${a} × ${b}`, right: res.toLocaleString('de-DE') });
        }
      }
      if (pairs.length === 3) {
        out.push({
          id: `dyn_m_match_${uid}`,
          subjectId: 'mathe',
          topicId: 'mathe_einmaleins',
          difficulty,
          kind: 'match',
          prompt: pickRandom([
            'Verbinde jede Rechenaufgabe mit dem passenden Ergebnis!',
            'Finde die 3 richtigen Mal-Paare im Diamant-Schacht!',
          ]),
          matchPairs: pairs,
          correctAnswer: 'matched',
          hint: 'Rechne zuerst die leichteste Aufgabe aus!',
          explanation: pairs.map((p) => `${p.left} = ${p.right}`).join(', ') + '.',
        });
      }
    }

    if (!topicId || topicId === 'mathe_geometrie') {
      const l = difficulty === 'easy' ? randInt(3, 8) : randInt(5, 12);
      const w = difficulty === 'easy' ? randInt(2, 6) : randInt(3, 9);
      const isArea = difficulty !== 'easy';
      const ans = isArea ? l * w : 2 * (l + w);
      const distractors = Array.from(
        new Set([ans, ans + 2, Math.max(4, ans - 2), isArea ? 2 * (l + w) : l * w, ans + l])
      )
        .filter((v) => v !== ans)
        .slice(0, 3);
      out.push({
        id: `dyn_m_geo_${uid}`,
        subjectId: 'mathe',
        topicId: 'mathe_geometrie',
        difficulty,
        kind: 'cloze',
        prompt: isArea ? 'Berechne die Fläche!' : 'Berechne den Umfang!',
        clozeTemplate: isArea
          ? `Ein Rechteck ist ${l} cm lang und ${w} cm breit. Der Flächeninhalt ist ___ cm².`
          : `Ein Rechteck ist ${l} cm lang und ${w} cm breit. Sein Umfang beträgt ___ cm.`,
        clozeOptions: shuffle([String(ans), ...distractors.map(String)]),
        correctAnswer: String(ans),
        hint: isArea ? 'Fläche = Länge × Breite!' : 'Umfang = alle 4 Seiten zusammenzählen!',
        explanation: isArea
          ? `${l} × ${w} = ${ans} cm².`
          : `${l} + ${w} + ${l} + ${w} = ${ans} cm.`,
      });
    }
  }

  // 2. Dynamic Englisch Directions & Vocab Matcher
  if (!subjectId || subjectId === 'englisch') {
    if (!topicId || topicId === 'englisch_directions') {
      const chosen = shuffle(ENGLISH_DIR_PAIRS).slice(0, 3);
      out.push({
        id: `dyn_e_dir_${uid}`,
        subjectId: 'englisch',
        topicId: 'englisch_directions',
        difficulty,
        kind: 'match',
        prompt: pickRandom([
          'Verbinde die englischen Richtungs-Wörter (Directions) mit Deutsch!',
          'Kompass-Check: Welche Directions gehören zusammen?',
        ]),
        matchPairs: chosen,
        correctAnswer: 'matched',
        hint: 'Achte auf Signalwörter wie left (links), right (rechts) oder straight (geradeaus)!',
        explanation: chosen.map((p) => `${p.left} = ${p.right}`).join(' · '),
      });
    }
    if (!topicId || topicId === 'englisch_vokabeln') {
      const chosen = shuffle(ENGLISH_VOCAB_PAIRS).slice(0, 3);
      out.push({
        id: `dyn_e_vok_${uid}`,
        subjectId: 'englisch',
        topicId: 'englisch_vokabeln',
        difficulty,
        kind: 'match',
        prompt: 'Verbinde jedes englische Wort mit der deutschen Übersetzung!',
        matchPairs: chosen,
        correctAnswer: 'matched',
        hint: 'Manche Wörter klingen ähnlich wie im Deutschen (z. B. compass)!',
        explanation: chosen.map((p) => `${p.left} = ${p.right}`).join(' · '),
      });
    }
  }

  // 3. Dynamic Deutsch Präteritum Matcher
  if ((!subjectId || subjectId === 'deutsch') && (!topicId || topicId === 'deutsch_zeiten')) {
    const chosen = shuffle(DEUTSCH_PRAET_PAIRS).slice(0, 3);
    out.push({
      id: `dyn_d_zeit_${uid}`,
      subjectId: 'deutsch',
      topicId: 'deutsch_zeiten',
      difficulty,
      kind: 'match',
      prompt: 'Ordne jede Grundform ihrer Vergangenheit (Präteritum) zu!',
      matchPairs: chosen,
      correctAnswer: 'matched',
      hint: 'Setze „Gestern er/sie ...“ davor!',
      explanation: chosen.map((p) => `${p.left} → ${p.right}`).join(' · '),
    });
  }

  // 4. Dynamic Sachunterricht Bundesländer Matcher
  if (
    (!subjectId || subjectId === 'sachunterricht') &&
    (!topicId || topicId === 'sach_deutschland')
  ) {
    const chosen = shuffle(BUNDESLAND_PAIRS).slice(0, 3);
    out.push({
      id: `dyn_s_de_${uid}`,
      subjectId: 'sachunterricht',
      topicId: 'sach_deutschland',
      difficulty,
      kind: 'match',
      prompt: 'Deutschland-Karte: Verbinde Bundesland und Landeshauptstadt!',
      matchPairs: chosen,
      correctAnswer: 'matched',
      hint: 'Starte mit dem Bundesland, das du am sichersten kennst!',
      explanation: chosen.map((p) => `${p.left} → ${p.right}`).join(' · '),
    });
  }

  return out;
}
