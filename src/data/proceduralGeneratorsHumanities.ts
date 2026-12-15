import { DifficultyTier, MatchPair, QuizQuestion, SubjectId } from '../types';
import {
  generateBiologieQuestions,
  generateChemieQuestions,
  generateInformatikQuestions,
  generatePhysikQuestions,
  generateRichMathQuestions,
} from './proceduralGeneratorsStem';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function uid(prefix: string): string {
  return `dyn_${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function pickWrongStrings(pool: readonly string[], correct: string, count = 3): string[] {
  const normCorrect = correct.trim().toLowerCase();
  const seen = new Set<string>([normCorrect]);
  const out: string[] = [];
  for (const item of shuffle(pool)) {
    const k = item.trim().toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      out.push(item);
      if (out.length >= count) break;
    }
  }
  return out;
}

function normalizePromptKey(q: Pick<QuizQuestion, 'prompt' | 'clozeTemplate'>): string {
  return `${q.prompt || ''}::${q.clozeTemplate || ''}`
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function makeFreshAdder(
  out: QuizQuestion[],
  recentKeys?: Set<string>,
  isFallback?: () => boolean
): (q: QuizQuestion, allowRecentFallback?: boolean) => boolean {
  const used = new Set<string>();
  return (q: QuizQuestion, allowRecentFallback = false): boolean => {
    const key = normalizePromptKey(q);
    if (used.has(key)) return false;
    if (!allowRecentFallback && !(isFallback && isFallback()) && recentKeys && recentKeys.has(key)) {
      return false;
    }
    used.add(key);
    out.push(q);
    return true;
  };
}

// ============================================================================
// 1. DEUTSCH (KLASSE 1–10) — GRAMMATIK, RECHTSCHREIBUNG, STILMITTEL & EPOCHEN
// ============================================================================

const NOUNS_G14: Array<{ word: string; art: 'der' | 'die' | 'das'; plural: string; syllables: number }> = [
  { word: 'Hund', art: 'der', plural: 'die Hunde', syllables: 1 },
  { word: 'Katze', art: 'die', plural: 'die Katzen', syllables: 2 },
  { word: 'Haus', art: 'das', plural: 'die Häuser', syllables: 1 },
  { word: 'Blume', art: 'die', plural: 'die Blumen', syllables: 2 },
  { word: 'Apfel', art: 'der', plural: 'die Äpfel', syllables: 2 },
  { word: 'Buch', art: 'das', plural: 'die Bücher', syllables: 1 },
  { word: 'Schule', art: 'die', plural: 'die Schulen', syllables: 2 },
  { word: 'Fenster', art: 'das', plural: 'die Fenster', syllables: 2 },
  { word: 'Bleistift', art: 'der', plural: 'die Bleistifte', syllables: 2 },
  { word: 'Schmetterling', art: 'der', plural: 'die Schmetterlinge', syllables: 3 },
  { word: 'Fahrrad', art: 'das', plural: 'die Fahrräder', syllables: 2 },
  { word: 'Sonne', art: 'die', plural: 'die Sonnen', syllables: 2 },
  { word: 'Regenbogen', art: 'der', plural: 'die Regenbogen', syllables: 4 },
  { word: 'Elefant', art: 'der', plural: 'die Elefanten', syllables: 3 },
  { word: 'Kindergarten', art: 'der', plural: 'die Kindergärten', syllables: 4 },
  { word: 'Mädchen', art: 'das', plural: 'die Mädchen', syllables: 2 },
  { word: 'Freundin', art: 'die', plural: 'die Freundinnen', syllables: 2 },
  { word: 'Gewitter', art: 'das', plural: 'die Gewitter', syllables: 3 },
  { word: 'Tafel', art: 'die', plural: 'die Tafeln', syllables: 2 },
  { word: 'Rucksack', art: 'der', plural: 'die Rucksäcke', syllables: 2 },
  { word: 'Klavier', art: 'das', plural: 'die Klaviere', syllables: 2 },
  { word: 'Schildkröte', art: 'die', plural: 'die Schildkröten', syllables: 3 },
  { word: 'Vogel', art: 'der', plural: 'die Vögel', syllables: 2 },
  { word: 'Wolke', art: 'die', plural: 'die Wolken', syllables: 2 },
  { word: 'Messer', art: 'das', plural: 'die Messer', syllables: 2 },
  { word: 'Gabel', art: 'die', plural: 'die Gabeln', syllables: 2 },
  { word: 'Löffel', art: 'der', plural: 'die Löffel', syllables: 2 },
  { word: 'Abenteuer', art: 'das', plural: 'die Abenteuer', syllables: 4 },
];

const OPPOSITES_DE: MatchPair[] = [
  { left: 'hell', right: 'dunkel' },
  { left: 'schnell', right: 'langsam' },
  { left: 'mutig', right: 'ängstlich' },
  { left: 'fleißig', right: 'faul' },
  { left: 'laut', right: 'leise' },
  { left: 'schwer', right: 'leicht' },
  { left: 'kalt', right: 'heiß' },
  { left: 'trocken', right: 'nass' },
  { left: 'groß', right: 'klein' },
  { left: 'alt', right: 'jung' },
  { left: 'hart', right: 'weich' },
  { left: 'nah', right: 'fern' },
  { left: 'früh', right: 'spät' },
  { left: 'voll', right: 'leer' },
  { left: 'sauber', right: 'schmutzig' },
  { left: 'breit', right: 'schmal' },
];

const SPELLING_CLOZE_DE: Array<{ minGrade: number; maxGrade: number; diff: DifficultyTier; prompt: string; tpl: string; ans: string; opts: string[]; hint: string; exp: string }> = [
  { minGrade: 2, maxGrade: 5, diff: 'easy', prompt: 'Schreibt man das Wort mit „ie“ oder „i“?', tpl: 'Die Kinder sp___len fröhlich im Garten.', ans: 'ie', opts: ['ie', 'i', 'ih', 'ii'], hint: 'Langes i wird meistens mit ie geschrieben!', exp: '„spielen“ hat ein langes i → ie.' },
  { minGrade: 2, maxGrade: 5, diff: 'easy', prompt: 'Schreibt man das Wort mit „ck“ oder „k“?', tpl: 'Der Bä___er schiebt das Brot in den Ofen.', ans: 'ck', opts: ['ck', 'k', 'kk', 'g'], hint: 'Nach kurzem Vokal steht oft ck!', exp: 'Nach dem kurzen ä schreibt man ck: Bäcker.' },
  { minGrade: 2, maxGrade: 5, diff: 'medium', prompt: 'Schreibt man das Wort mit „tz“ oder „z“?', tpl: 'Die Ka___e schleicht über das Dach.', ans: 'tz', opts: ['tz', 'z', 'zz', 'ts'], hint: 'Nach einem kurzen Vokal steht tz statt zz!', exp: 'Nach dem kurzen a folgt tz: Katze.' },
  { minGrade: 3, maxGrade: 7, diff: 'medium', prompt: 'Schreibt man „ss“ oder „ß“?', tpl: 'Auf der großen Stra___e fahren viele Autos.', ans: 'ß', opts: ['ß', 'ss', 's', 'sz'], hint: 'Nach langem Vokal (a in Straße) steht ß!', exp: 'Nach langem Vokal folgt ß: Straße.' },
  { minGrade: 3, maxGrade: 7, diff: 'medium', prompt: 'Schreibt man „ss“ oder „ß“?', tpl: 'Im Flu___ schwimmen heute viele Fische.', ans: 'ss', opts: ['ss', 'ß', 's', 'sz'], hint: 'Das u in Fluss wird kurz gesprochen!', exp: 'Nach kurzem Vokal folgt ss: Fluss.' },
  { minGrade: 5, maxGrade: 10, diff: 'easy', prompt: 'Setze „das“ oder „dass“ richtig ein!', tpl: 'Es ist toll, ___ du pünktlich gekommen bist.', ans: 'dass', opts: ['dass', 'das', 'des', 'daß'], hint: 'Kann man es durch „welches“ ersetzen? Nein → dass!', exp: 'Die Konjunktion „dass“ leitet einen Nebensatz ein.' },
  { minGrade: 5, maxGrade: 10, diff: 'easy', prompt: 'Setze „das“ oder „dass“ richtig ein!', tpl: 'Das Buch, ___ auf dem Tisch liegt, gehört Mia.', ans: 'das', opts: ['das', 'dass', 'des', 'daß'], hint: 'Ersatzprobe mit „welches“ klappt → das!', exp: 'Relativpronomen „das“ lässt sich durch „welches“ ersetzen.' },
  { minGrade: 5, maxGrade: 10, diff: 'easy', prompt: 'Setze „seid“ oder „seit“ richtig ein!', tpl: 'Ich lerne ___ drei Jahren Gitarre.', ans: 'seit', opts: ['seit', 'seid', 'sait', 'sayd'], hint: 'Bei Zeitangaben (ZeiT) steht seiT mit t!', exp: '„seit“ mit t drückt immer eine Zeitangabe aus.' },
  { minGrade: 5, maxGrade: 10, diff: 'easy', prompt: 'Setze „seid“ oder „seit“ richtig ein!', tpl: 'Wo ___ ihr denn so lange gewesen?', ans: 'seid', opts: ['seid', 'seit', 'sait', 'seyd'], hint: 'Verbform von „sein“ (ihr seid) endet auf d!', exp: '„ihr seid“ ist die Verbform von „sein“.' },
  { minGrade: 6, maxGrade: 10, diff: 'medium', prompt: 'Setze „wieder“ oder „wider“ richtig ein!', tpl: 'Der Turm spiegelt sich im klaren See ___.', ans: 'wider', opts: ['wider', 'wieder', 'weder', 'weider'], hint: '„wider“ (ohne e) bedeutet „gegen / zurück“ (Widerschein)!', exp: '„widerspiegeln“ bedeutet zurückwerfen → ohne e.' },
  { minGrade: 6, maxGrade: 10, diff: 'medium', prompt: 'Setze „wieder“ oder „wider“ richtig ein!', tpl: 'Morgen sehen wir uns endlich ___!', ans: 'wieder', opts: ['wieder', 'wider', 'weder', 'weider'], hint: '„wieder“ (mit ie) bedeutet „erneut / noch einmal“!', exp: 'Bei Wiederholung („noch einmal“) schreibt man „wieder“.' },
  { minGrade: 7, maxGrade: 10, diff: 'medium', prompt: 'Groß- oder Kleinschreibung bei Nominalisierung!', tpl: 'Beim ___ lauter Musik vergisst er die Zeit.', ans: 'Hören', opts: ['Hören', 'hören', 'gehört', 'hörte'], hint: '„Beim“ = bei dem → das Verb wird zum Nomen!', exp: 'Versteckte Artikel wie „beim“ (bei dem) machen Verben zu Nomen → Großschreibung.' },
  { minGrade: 7, maxGrade: 10, diff: 'hard', prompt: 'Setze die richtige Konjunktiv-I-Form für die indirekte Rede ein!', tpl: 'Die Forscherin erklärte, das Experiment ___ erfolgreich verlaufen.', ans: 'sei', opts: ['sei', 'ist', 'war', 'bin'], hint: 'Konjunktiv I von „sein“ (3. Person Singular)!', exp: 'In der indirekten Rede nutzt man den Konjunktiv I: „es sei“.' },
  { minGrade: 8, maxGrade: 10, diff: 'hard', prompt: 'Setze das richtige Relativpronomen (Genitiv) ein!', tpl: 'Das ist der Autor, ___ Roman alle begeistert hat.', ans: 'dessen', opts: ['dessen', 'deren', 'dem', 'den'], hint: 'Maskulin Singular im Genitiv (Wessen Roman?)!', exp: 'Für maskuline/neutrale Bezugswörter im Genitiv steht „dessen“.' },
  { minGrade: 8, maxGrade: 10, diff: 'hard', prompt: 'Setze das richtige Relativpronomen (Genitiv feminin/Plural) ein!', tpl: 'Die Sportlerin, ___ Rekord seit Jahren hält, tritt zurück.', ans: 'deren', opts: ['deren', 'dessen', 'der', 'denen'], hint: 'Feminin Singular im Genitiv!', exp: 'Für feminine Bezugswörter und Plural im Genitiv steht „deren“.' },
  { minGrade: 2, maxGrade: 5, diff: 'easy', prompt: 'Schreibt man das Wort mit „ä“ oder „e“?', tpl: 'Viele B___ume stehen im grünen Wald.', ans: 'ä', opts: ['ä', 'e', 'a', 'ö'], hint: 'Leite ab von der Einzahl: ein Baum → viele ...', exp: 'Weil „Baum“ mit a steht, schreibt man „Bäume“ mit ä.' },
  { minGrade: 3, maxGrade: 6, diff: 'easy', prompt: 'Schreibt man das Wort mit „v“ oder „f“?', tpl: 'Der ___ogel baut ein Nest im Apfelbaum.', ans: 'V', opts: ['V', 'F', 'W', 'Pf'], hint: 'Merkwort mit V wie Vater und Vogel!', exp: '„Vogel“ gehört zu den wichtigen V-Wörtern.' },
  { minGrade: 3, maxGrade: 6, diff: 'medium', prompt: 'Dehnungs-h oder kein h?', tpl: 'Der ___rer erklärt eine neue Rechenaufgabe.', ans: 'Leh', opts: ['Leh', 'Le', 'Läh', 'Lie'], hint: 'Lehrer schreibt man mit Dehnungs-h nach dem e!', exp: '„Lehrer“ enthält ein Dehnungs-h.' },
  { minGrade: 5, maxGrade: 9, diff: 'medium', prompt: 'Setze „den“ oder „denn“ richtig ein!', tpl: 'Ich nehme einen Schirm mit, ___ es sieht nach Regen aus.', ans: 'denn', opts: ['denn', 'den', 'dem', 'dessen'], hint: 'Begründung (Konjunktion) → mit doppeltem n!', exp: '„denn“ leitet eine Begründung ein; „den“ ist ein Artikel/Pronomen.' },
  { minGrade: 5, maxGrade: 9, diff: 'medium', prompt: 'Setze „wen“ oder „wenn“ richtig ein!', tpl: 'Wir gehen ins Freibad, ___ morgen die Sonne scheint.', ans: 'wenn', opts: ['wenn', 'wen', 'wem', 'wann'], hint: 'Bedingung („falls“) → mit doppeltem n!', exp: '„wenn“ drückt eine Bedingung oder zeitliche Wiederholung aus.' },
  { minGrade: 6, maxGrade: 10, diff: 'medium', prompt: 'Setze „viel“ oder „fiel“ richtig ein!', tpl: 'Gestern ___ der erste Schnee auf die Dächer.', ans: 'fiel', opts: ['fiel', 'viel', 'vihl', 'fihl'], hint: 'Vergangenheitsform von „fallen“ (mit f)!', exp: '„fiel“ kommt von „fallen“; „viel“ bezeichnet eine große Menge.' },
  { minGrade: 6, maxGrade: 10, diff: 'medium', prompt: 'Setze „leer“ oder „Lehr-“ richtig ein!', tpl: 'Nach der Party war die große Keksdose völlig ___.', ans: 'leer', opts: ['leer', 'lehr', 'ler', 'lär'], hint: 'Wenn nichts mehr drin ist, schreibt man doppel-e (leer)!', exp: '„leer“ = ohne Inhalt; „Lehre“ = Unterricht/Ausbildung.' },
  { minGrade: 7, maxGrade: 10, diff: 'hard', prompt: 'Setze „scheinbar“ oder „anscheinend“ richtig ein!', tpl: 'Der Boden ist nass – es hat ___ heute Nacht geregnet.', ans: 'anscheinend', opts: ['anscheinend', 'scheinbar', 'unscheinbar', 'bescheinigt'], hint: 'Etwas ist vermutlich wirklich passiert → anscheinend!', exp: '„anscheinend“ = vermutlich wirklich so; „scheinbar“ = nur zum Schein, nicht echt.' },
  { minGrade: 8, maxGrade: 10, diff: 'hard', prompt: 'Setze das richtige Verb im Konjunktiv II ein!', tpl: 'Wenn ich mehr Zeit ___, würde ich ein Buch schreiben.', ans: 'hätte', opts: ['hätte', 'habe', 'hatte', 'werde'], hint: 'Irrealer Bedingungssatz → Konjunktiv II von „haben“!', exp: 'Im irrealen Konditionalsatz nutzt man den Konjunktiv II („hätte“).' },
];

const RHETORIC_DE: Array<{ device: string; example: string; def: string; diff: DifficultyTier }> = [
  { device: 'Metapher', example: '„Ein Meer aus Lichtern“', def: 'Bildhafte Übertragung ohne „wie“', diff: 'easy' },
  { device: 'Vergleich', example: '„Stark wie ein Löwe“', def: 'Verknüpfung zweier Bereiche mit „wie“ oder „als“', diff: 'easy' },
  { device: 'Personifikation', example: '„Der Wind flüstert durch die Bäume“', def: 'Vermenschlichung von Dingen oder Natur', diff: 'easy' },
  { device: 'Alliteration', example: '„Milch macht müde Männer munter“', def: 'Gleicher Anfangslaut aufeinanderfolgender Wörter', diff: 'easy' },
  { device: 'Hyperbel', example: '„Ich habe dir das schon tausendmal gesagt!“', def: 'Starke Übertreibung', diff: 'easy' },
  { device: 'Onomatopoesie', example: '„Es zischt, knallt und brummt“', def: 'Lautmalerei – Nachahmung von Geräuschen', diff: 'medium' },
  { device: 'Anapher', example: '„Nie wieder Krieg. Nie wieder Hass.“', def: 'Wiederholung am Satz- oder Versanfang', diff: 'medium' },
  { device: 'Antithese', example: '„Krieg und Frieden, Licht und Schatten“', def: 'Gegenüberstellung gegensätzlicher Begriffe', diff: 'medium' },
  { device: 'Klimax', example: '„Er kam, sah und siegte.“', def: 'Steigerung in Stufen zum Höhepunkt', diff: 'medium' },
  { device: 'Ironie', example: '„Na, das hat ja super geklappt!“ (bei einem Missgeschick)', def: 'Das Gegenteil des wörtlich Gesagten meinen', diff: 'medium' },
  { device: 'Rhetorische Frage', example: '„Wer möchte schon unglücklich sein?“', def: 'Scheinfrage, deren Antwort offensichtlich ist', diff: 'medium' },
  { device: 'Oxymoron', example: '„Alter Knabe“ / „bittersüß“', def: 'Verbindung zweier sich widersprechender Wörter', diff: 'hard' },
  { device: 'Euphemismus', example: '„Freisetzung“ statt „Entlassung“', def: 'Beschönigende Umschreibung für Unangenehmes', diff: 'hard' },
  { device: 'Ellipse', example: '„Je früher, desto besser.“', def: 'Auslassung von Satzteilen (oft des Verbs)', diff: 'hard' },
  { device: 'Enjambement', example: 'Satz läuft ohne Pause über das Versende in die nächste Zeile', def: 'Zeilensprung in der Lyrik', diff: 'hard' },
  { device: 'Chiasmus', example: '„Die Kunst ist lang, und kurz ist unser Leben.“', def: 'Überkreuzstellung von Satzgliedern (A-B-B-A)', diff: 'hard' },
];

const LIT_EPOCHS_DE: Array<{ epoch: string; years: string; feature: string; orderIdx: number }> = [
  { epoch: 'Barock', years: 'ca. 1600–1720', feature: 'Vanitas (Vergänglichkeit), Carpe Diem & Dreißigjähriger Krieg', orderIdx: 1 },
  { epoch: 'Aufklärung', years: 'ca. 1720–1785', feature: 'Vernunft, Toleranz & „Habe Mut, dich deines eigenen Verstandes zu bedienen!“', orderIdx: 2 },
  { epoch: 'Sturm und Drang', years: 'ca. 1765–1785', feature: 'Gefühl, Rebellion, Geniegedanke & Freiheit (junger Goethe/Schiller)', orderIdx: 3 },
  { epoch: 'Weimarer Klassik', years: 'ca. 1786–1832', feature: 'Harmonie, Humanität, Maß & edle Einfalt (Goethe & Schiller)', orderIdx: 4 },
  { epoch: 'Romantik', years: 'ca. 1795–1840', feature: 'Sehnsucht, Blaue Blume, Natur, Nacht & Fantasie', orderIdx: 5 },
  { epoch: 'Realismus', years: 'ca. 1848–1890', feature: 'Nüchterne, wirklichkeitsnahe Darstellung des bürgerlichen Alltags', orderIdx: 6 },
  { epoch: 'Expressionismus', years: 'ca. 1905–1925', feature: 'Großstadtangst, Ich-Zerfall, Kriegserfahrung & kräftige Bildsprache', orderIdx: 7 },
];

const CASES_DE: Array<{ sentence: string; target: string; kas: 'Nominativ' | 'Genitiv' | 'Dativ' | 'Akkusativ'; hint: string }> = [
  { sentence: 'DER HUND bellt laut im Hof.', target: 'Der Hund', kas: 'Nominativ', hint: 'Wer oder was bellt?' },
  { sentence: 'Sie gibt DEM FREUND ein Buch.', target: 'dem Freund', kas: 'Dativ', hint: 'Wem gibt sie ein Buch?' },
  { sentence: 'Ich sehe DEN ADLER am Himmel.', target: 'den Adler', kas: 'Akkusativ', hint: 'Wen oder was sehe ich?' },
  { sentence: 'Das Dach DES HAUSES ist rot.', target: 'des Hauses', kas: 'Genitiv', hint: 'Wessen Dach ist rot?' },
  { sentence: 'Er hilft SEINER SCHWESTER bei Mathe.', target: 'seiner Schwester', kas: 'Dativ', hint: 'Wem hilft er?' },
  { sentence: 'Wir besuchen UNSERE OMA am Sonntag.', target: 'unsere Oma', kas: 'Akkusativ', hint: 'Wen oder was besuchen wir?' },
  { sentence: 'Die Farbe DES MEERES leuchtet blau.', target: 'des Meeres', kas: 'Genitiv', hint: 'Wessen Farbe leuchtet blau?' },
  { sentence: 'EIN SCHNELLER ZUG fährt durch den Tunnel.', target: 'Ein schneller Zug', kas: 'Nominativ', hint: 'Wer oder was fährt?' },
  { sentence: 'Die Lehrerin schenkt DEM GEWINNER eine Urkunde.', target: 'dem Gewinner', kas: 'Dativ', hint: 'Wem schenkt sie eine Urkunde?' },
  { sentence: 'Am Abend liest Jonas EINEN SPANNENDEN KRIMI.', target: 'einen spannenden Krimi', kas: 'Akkusativ', hint: 'Wen oder was liest Jonas?' },
  { sentence: 'Trotz DES STARKEN REGENS spielten alle weiter.', target: 'des starken Regens', kas: 'Genitiv', hint: 'Die Präposition „trotz“ verlangt den Genitiv (Wessen?)!' },
  { sentence: 'Nach dem Sport dankt Mia IHREM TRAINER.', target: 'ihrem Trainer', kas: 'Dativ', hint: 'Wem dankt Mia?' },
];

export function generateDeutschQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const add = makeFreshAdder(out, recentKeys);

  let attempts = 0;
  while (out.length < count && attempts < count * 10) {
    attempts++;
    const allowFallback = attempts > count * 7;
    const v = randInt(0, 6);

    if (grade <= 4) {
      if (v === 0) {
        const n = pick(NOUNS_G14);
        add({
          id: uid('de_art'),
          subjectId: 'deutsch',
          topicId,
          difficulty,
          kind: 'cloze',
          prompt: `Welcher Begleiter (Artikel) passt zu „${n.word}“?`,
          clozeTemplate: `___ ${n.word} ist heute im Mittelpunkt.`,
          clozeOptions: ['Der', 'Die', 'Das', 'Den'],
          correctAnswer: n.art[0].toUpperCase() + n.art.slice(1),
          hint: `Sprich leise vor: der ${n.word}, die ${n.word}, das ${n.word}!`,
          explanation: `Es heißt „${n.art} ${n.word}“.`,
        });
      } else if (v === 1) {
        const n = pick(NOUNS_G14);
        add({
          id: uid('de_syl'),
          subjectId: 'deutsch',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Wie viele Silben hat das Wort „${n.word}“?`,
          options: ['1 Silbe', '2 Silben', '3 Silben', '4 Silben'],
          correctAnswer: n.syllables === 1 ? '1 Silbe' : `${n.syllables} Silben`,
          hint: `Klatsche jede Silbe von „${n.word}“ langsam mit!`,
          explanation: `„${n.word}“ hat genau ${n.syllables} ${n.syllables === 1 ? 'Silbe' : 'Silben'}.`,
        });
      } else if (v === 2) {
        const n = pick(NOUNS_G14);
        const wrongs = pickWrongStrings(NOUNS_G14.map((x) => x.plural), n.plural);
        add({
          id: uid('de_pl'),
          subjectId: 'deutsch',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Wie lautet die richtige Mehrzahl (Plural) von „${n.art} ${n.word}“?`,
          options: shuffle([n.plural, ...wrongs]),
          correctAnswer: n.plural,
          hint: `Eins: ${n.art} ${n.word} – viele: ...`,
          explanation: `Die Mehrzahl von „${n.art} ${n.word}“ lautet „${n.plural}“.`,
        });
      } else if (v === 3) {
        const trio = shuffle(OPPOSITES_DE).slice(0, 3);
        add({
          id: uid('de_opp'),
          subjectId: 'deutsch',
          topicId,
          difficulty,
          kind: 'match',
          prompt: `Finde die passenden Gegenteile (${trio.map((p) => p.left).join(', ')})!`,
          matchPairs: trio,
          correctAnswer: 'matched',
          hint: 'Verbinde jedes Adjektiv links mit seinem Gegenteil rechts.',
          explanation: trio.map((p) => `${p.left} ↔ ${p.right}`).join(' · '),
        });
      } else if (v === 4) {
        const pickedWords = shuffle(NOUNS_G14.map((n) => n.word)).slice(0, 4);
        const sorted = [...pickedWords].sort((a, b) => a.localeCompare(b, 'de'));
        add({
          id: uid('de_abc'),
          subjectId: 'deutsch',
          topicId,
          difficulty,
          kind: 'order',
          prompt: `Ordne diese Wörter nach dem ABC: ${pickedWords.join(', ')}!`,
          orderTokens: sorted,
          correctAnswer: sorted.join(' '),
          hint: 'Schau immer zuerst auf den Anfangsbuchstaben (A bis Z)!',
          explanation: `Im Alphabet lautet die Reihenfolge: ${sorted.join(' → ')}.`,
        });
      } else {
        const sc = pick(SPELLING_CLOZE_DE.filter((x) => x.minGrade <= grade && x.maxGrade >= grade));
        if (sc) {
          add({
            id: uid('de_sp'),
            subjectId: 'deutsch',
            topicId,
            difficulty,
            kind: 'cloze',
            prompt: sc.prompt,
            clozeTemplate: sc.tpl,
            clozeOptions: shuffle(sc.opts),
            correctAnswer: sc.ans,
            hint: sc.hint,
            explanation: sc.exp,
          });
        }
      }
    } else {
      // Grades 5–10 Deutsch
      if (v === 0) {
        const pool = SPELLING_CLOZE_DE.filter((x) => x.minGrade <= grade && x.maxGrade >= grade);
        const sc = pick(pool.length > 0 ? pool : SPELLING_CLOZE_DE);
        add({
          id: uid('de5_sp'),
          subjectId: 'deutsch',
          topicId,
          difficulty,
          kind: 'cloze',
          prompt: sc.prompt,
          clozeTemplate: sc.tpl,
          clozeOptions: shuffle(sc.opts),
          correctAnswer: sc.ans,
          hint: sc.hint,
          explanation: sc.exp,
        });
      } else if (v === 1) {
        // Rhetorical device identification!
        const pool =
          grade >= 8
            ? RHETORIC_DE
            : RHETORIC_DE.filter((r) => r.diff !== 'hard');
        const item = pick(pool);
        if (Math.random() < 0.55) {
          add({
            id: uid('de5_rh1'),
            subjectId: 'deutsch',
            topicId,
            difficulty,
            kind: 'choice',
            prompt: `Welches sprachliche Stilmittel liegt vor: ${item.example}?`,
            options: shuffle([item.device, ...pickWrongStrings(pool.map((r) => r.device), item.device)]),
            correctAnswer: item.device,
            hint: item.def,
            explanation: `${item.device}: ${item.def}.`,
          });
        } else {
          add({
            id: uid('de5_rh2'),
            subjectId: 'deutsch',
            topicId,
            difficulty,
            kind: 'choice',
            prompt: `Was beschreibt das rhetorische Stilmittel „${item.device}“?`,
            options: shuffle([item.def, ...pickWrongStrings(pool.map((r) => r.def), item.def)]),
            correctAnswer: item.def,
            hint: `Beispiel: ${item.example}`,
            explanation: `${item.device} = ${item.def}.`,
          });
        }
      } else if (v === 2) {
        // 4 Cases (Kasus)
        const c = pick(CASES_DE);
        add({
          id: uid('de5_kas'),
          subjectId: 'deutsch',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `In welchem Fall (Kasus) steht „${c.target}“ im Satz: „${c.sentence}“?`,
          options: ['Nominativ', 'Genitiv', 'Dativ', 'Akkusativ'],
          correctAnswer: c.kas,
          hint: c.hint,
          explanation: `„${c.target}“ steht im ${c.kas} (${c.hint}).`,
        });
      } else if (v === 3 && grade >= 8) {
        // Literature Epochs (choice or chronological order!)
        if (Math.random() < 0.65) {
          const ep = pick(LIT_EPOCHS_DE);
          add({
            id: uid('de5_ep'),
            subjectId: 'deutsch',
            topicId,
            difficulty,
            kind: 'choice',
            prompt: `Welche literarische Epoche (${ep.years}) ist geprägt von: ${ep.feature}?`,
            options: shuffle([ep.epoch, ...pickWrongStrings(LIT_EPOCHS_DE.map((e) => e.epoch), ep.epoch)]),
            correctAnswer: ep.epoch,
            hint: `Zeitraum: ${ep.years}.`,
            explanation: `${ep.epoch} (${ep.years}): ${ep.feature}.`,
          });
        } else {
          const four = shuffle(LIT_EPOCHS_DE).slice(0, 4).sort((a, b) => a.orderIdx - b.orderIdx);
          add({
            id: uid('de5_epord'),
            subjectId: 'deutsch',
            topicId,
            difficulty,
            kind: 'order',
            prompt: `Bringe diese literarischen Epochen in die richtige zeitliche Reihenfolge (älteste zuerst)!`,
            orderTokens: four.map((e) => e.epoch),
            correctAnswer: four.map((e) => e.epoch).join(' '),
            hint: `Beginne mit ${four[0].epoch} (${four[0].years})!`,
            explanation: four.map((e) => `${e.epoch} (${e.years})`).join(' → '),
          });
        }
      } else {
        // Match 3 rhetorical devices!
        const pool = grade >= 8 ? RHETORIC_DE : RHETORIC_DE.filter((r) => r.diff !== 'hard');
        const trio = shuffle(pool).slice(0, 3);
        add(
          {
            id: uid('de5_rm'),
            subjectId: 'deutsch',
            topicId,
            difficulty,
            kind: 'match',
            prompt: `Ordne die sprachlichen Mittel ihrer Bedeutung zu (${trio.map((t) => t.device).join(', ')})!`,
            matchPairs: trio.map((t) => ({ left: t.device, right: t.def })),
            correctAnswer: 'matched',
            hint: 'Verbinde links das Stilmittel mit der passenden Erklärung rechts.',
            explanation: trio.map((t) => `${t.device} = ${t.def}`).join(' · '),
          },
          allowFallback
        );
      }

      if (v === 6) {
        // Tempus (6 deutsche Zeitformen) erkennen!
        const tenseItems = [
          { sent: 'Lara schreibt einen Brief.', tense: 'Präsens', hint: 'Gegenwart!' },
          { sent: 'Gestern liefen wir durch den Wald.', tense: 'Präteritum', hint: 'Einfache Vergangenheit (Erzählzeit)!' },
          { sent: 'Tim hat das Buch schon gelesen.', tense: 'Perfekt', hint: 'haben/sein + Partizip II!' },
          { sent: 'Nachdem sie gegessen hatte, ging sie los.', tense: 'Plusquamperfekt', hint: 'Vorvergangenheit (hatte/war + Partizip II)!' },
          { sent: 'Morgen werden wir das Museum besuchen.', tense: 'Futur I', hint: 'werden + Infinitiv!' },
          { sent: 'Bis Freitag wird er das Projekt beendet haben.', tense: 'Futur II', hint: 'Abgeschlossene Zukunft!' },
        ];
        const t = pick(tenseItems);
        add(
          {
            id: uid('de5_temp'),
            subjectId: 'deutsch',
            topicId,
            difficulty,
            kind: 'choice',
            prompt: `In welcher Zeitform (Tempus) steht dieser Satz: „${t.sent}“?`,
            options: shuffle([t.tense, ...pickWrongStrings(tenseItems.map((x) => x.tense), t.tense)]),
            correctAnswer: t.tense,
            hint: t.hint,
            explanation: `„${t.sent}“ steht im ${t.tense}.`,
          },
          allowFallback
        );
      }
    }
  }

  return out;
}

// ============================================================================
// 2. ENGLISCH (KLASSE 3–10) — IRREGULAR VERBS, GRAMMAR, CONDITIONALS & VOCAB
// ============================================================================

const IRREGULAR_VERBS: Array<[string, string, string, string]> = [
  ['go', 'went', 'gone', 'gehen'],
  ['see', 'saw', 'seen', 'sehen'],
  ['eat', 'ate', 'eaten', 'essen'],
  ['drink', 'drank', 'drunk', 'trinken'],
  ['write', 'wrote', 'written', 'schreiben'],
  ['take', 'took', 'taken', 'nehmen'],
  ['give', 'gave', 'given', 'geben'],
  ['buy', 'bought', 'bought', 'kaufen'],
  ['bring', 'brought', 'brought', 'bringen'],
  ['think', 'thought', 'thought', 'denken'],
  ['catch', 'caught', 'caught', 'fangen'],
  ['teach', 'taught', 'taught', 'unterrichten'],
  ['begin', 'began', 'begun', 'beginnen'],
  ['break', 'broke', 'broken', 'brechen'],
  ['choose', 'chose', 'chosen', 'wählen'],
  ['drive', 'drove', 'driven', 'fahren'],
  ['fall', 'fell', 'fallen', 'fallen'],
  ['find', 'found', 'found', 'finden'],
  ['fly', 'flew', 'flown', 'fliegen'],
  ['forget', 'forgot', 'forgotten', 'vergessen'],
  ['know', 'knew', 'known', 'wissen / kennen'],
  ['leave', 'left', 'left', 'verlassen'],
  ['make', 'made', 'made', 'machen'],
  ['meet', 'met', 'met', 'treffen'],
  ['run', 'ran', 'run', 'rennen'],
  ['sing', 'sang', 'sung', 'singen'],
  ['speak', 'spoke', 'spoken', 'sprechen'],
  ['swim', 'swam', 'swum', 'schwimmen'],
  ['understand', 'understood', 'understood', 'verstehen'],
  ['wear', 'wore', 'worn', 'tragen (Kleidung)'],
  ['win', 'won', 'won', 'gewinnen'],
  ['build', 'built', 'built', 'bauen'],
  ['forgive', 'forgave', 'forgiven', 'verzeihen'],
  ['hide', 'hid', 'hidden', 'verstecken'],
  ['draw', 'drew', 'drawn', 'zeichnen'],
  ['grow', 'grew', 'grown', 'wachsen'],
];

const VOCAB_EN: Array<{ en: string; de: string; minGrade: number; maxGrade: number }> = [
  // Kl. 3–5
  { en: 'apple', de: 'Apfel', minGrade: 3, maxGrade: 5 },
  { en: 'window', de: 'Fenster', minGrade: 3, maxGrade: 5 },
  { en: 'schoolbag', de: 'Schultasche', minGrade: 3, maxGrade: 5 },
  { en: 'butterfly', de: 'Schmetterling', minGrade: 3, maxGrade: 6 },
  { en: 'umbrella', de: 'Regenschirm', minGrade: 3, maxGrade: 6 },
  { en: 'breakfast', de: 'Frühstück', minGrade: 3, maxGrade: 6 },
  { en: 'neighbour', de: 'Nachbar', minGrade: 4, maxGrade: 7 },
  { en: 'library', de: 'Bibliothek', minGrade: 4, maxGrade: 8 },
  { en: 'bridge', de: 'Brücke', minGrade: 3, maxGrade: 6 },
  { en: 'kitchen', de: 'Küche', minGrade: 3, maxGrade: 5 },
  { en: 'weather', de: 'Wetter', minGrade: 3, maxGrade: 6 },
  { en: 'bicycle', de: 'Fahrrad', minGrade: 3, maxGrade: 6 },
  // Kl. 6–10
  { en: 'environment', de: 'Umwelt', minGrade: 6, maxGrade: 10 },
  { en: 'renewable energy', de: 'erneuerbare Energie', minGrade: 7, maxGrade: 10 },
  { en: 'opportunity', de: 'Gelegenheit / Chance', minGrade: 7, maxGrade: 10 },
  { en: 'responsibility', de: 'Verantwortung', minGrade: 7, maxGrade: 10 },
  { en: 'achievement', de: 'Erfolg / Errungenschaft', minGrade: 7, maxGrade: 10 },
  { en: 'sustainable', de: 'nachhaltig', minGrade: 8, maxGrade: 10 },
  { en: 'eventually', de: 'schließlich / letztendlich', minGrade: 7, maxGrade: 10 },
  { en: 'actually', de: 'eigentlich / tatsächlich', minGrade: 6, maxGrade: 10 },
  { en: 'sensible', de: 'vernünftig', minGrade: 7, maxGrade: 10 },
  { en: 'consequence', de: 'Folge / Auswirkung', minGrade: 7, maxGrade: 10 },
  { en: 'evidence', de: 'Beweis / Hinweis', minGrade: 8, maxGrade: 10 },
  { en: 'convince', de: 'überzeugen', minGrade: 7, maxGrade: 10 },
  { en: 'curious', de: 'neugierig', minGrade: 6, maxGrade: 10 },
  { en: 'reliable', de: 'zuverlässig', minGrade: 7, maxGrade: 10 },
  { en: 'although', de: 'obwohl', minGrade: 7, maxGrade: 10 },
  { en: 'therefore', de: 'deshalb / folglich', minGrade: 8, maxGrade: 10 },
  { en: 'meanwhile', de: 'inzwischen / währenddessen', minGrade: 7, maxGrade: 10 },
  { en: 'furthermore', de: 'außerdem / darüber hinaus', minGrade: 8, maxGrade: 10 },
  { en: 'citizen', de: 'Bürger / Bürgerin', minGrade: 7, maxGrade: 10 },
  { en: 'democracy', de: 'Demokratie', minGrade: 7, maxGrade: 10 },
  { en: 'artificial intelligence', de: 'Künstliche Intelligenz', minGrade: 8, maxGrade: 10 },
  { en: 'privacy', de: 'Privatsphäre / Datenschutz', minGrade: 8, maxGrade: 10 },
];

const GRAMMAR_CLOZE_EN: Array<{ minGrade: number; maxGrade: number; diff: DifficultyTier; prompt: string; tpl: string; ans: string; opts: string[]; hint: string; exp: string }> = [
  { minGrade: 3, maxGrade: 6, diff: 'easy', prompt: 'Wähle „a“ oder „an“!', tpl: 'Tom eats ___ apple every morning.', ans: 'an', opts: ['an', 'a', 'the', 'two'], hint: 'Vor einem Vokallaut (a, e, i, o, u) steht „an“!', exp: '„apple“ beginnt mit Vokallaut → an apple.' },
  { minGrade: 3, maxGrade: 6, diff: 'easy', prompt: 'Wähle die richtige Form von „to be“!', tpl: 'My friends ___ playing football in the park.', ans: 'are', opts: ['are', 'is', 'am', 'be'], hint: '„My friends“ ist Plural (they)!', exp: 'Im Plural heißt es „they are“.' },
  { minGrade: 4, maxGrade: 7, diff: 'easy', prompt: 'Simple Present: He, she, it – das „s“ muss mit!', tpl: 'Lisa ___ to school by bus every day.', ans: 'goes', opts: ['goes', 'go', 'going', 'went'], hint: 'Lisa = she → 3. Person Singular!', exp: 'Bei „every day“ steht Simple Present: Lisa goes.' },
  { minGrade: 5, maxGrade: 8, diff: 'medium', prompt: 'Present Progressive: Was passiert gerade jetzt?', tpl: 'Look! The dog ___ after the ball right now.', ans: 'is running', opts: ['is running', 'runs', 'ran', 'run'], hint: 'Signalwörter „Look!“ und „right now“ → Present Progressive!', exp: 'Für Handlungen im Moment des Sprechens: is/are + -ing.' },
  { minGrade: 5, maxGrade: 8, diff: 'medium', prompt: 'Simple Past Frage mit „did“!', tpl: '___ you watch the match yesterday evening?', ans: 'Did', opts: ['Did', 'Do', 'Were', 'Have'], hint: 'Signalwort „yesterday“ + Vollverb „watch“!', exp: 'Fragen im Simple Past bildet man mit „Did + Subjekt + Infinitiv“.' },
  { minGrade: 6, maxGrade: 10, diff: 'easy', prompt: 'Setze „since“ oder „for“ ein!', tpl: 'She has played the piano ___ 2020.', ans: 'since', opts: ['since', 'for', 'ago', 'during'], hint: '2020 ist ein fester Zeitpunkt (seit wann?) → since!', exp: 'Vor Zeitpunkten (2020, Monday) steht „since“.' },
  { minGrade: 6, maxGrade: 10, diff: 'medium', prompt: 'Relative Pronouns: „who“ oder „which“?', tpl: 'That is the scientist ___ discovered the new planet.', ans: 'who', opts: ['who', 'which', 'what', 'where'], hint: 'Für Personen verwendet man „who“!', exp: '„scientist“ ist eine Person → Relativpronomen „who“.' },
  { minGrade: 7, maxGrade: 10, diff: 'medium', prompt: 'If-Clause Typ 1 (reale Bedingung)!', tpl: 'If it rains tomorrow, we ___ stay at home.', ans: 'will', opts: ['will', 'would', 'did', 'were'], hint: 'If + Simple Present, ... will + Infinitiv!', exp: 'Im If-Clause Typ 1 steht im Hauptsatz „will + Infinitiv“.' },
  { minGrade: 7, maxGrade: 10, diff: 'medium', prompt: 'If-Clause Typ 2 (unwahrscheinliche Bedingung)!', tpl: 'If I were you, I ___ talk to the teacher.', ans: 'would', opts: ['would', 'will', 'had', 'am'], hint: 'If + Simple Past, ... would + Infinitiv!', exp: 'Typ 2 kombiniert Simple Past im if-Satz mit „would + Infinitiv“.' },
  { minGrade: 8, maxGrade: 10, diff: 'hard', prompt: 'If-Clause Typ 3 (unmögliche Vergangenheit)!', tpl: 'If he had studied harder, he ___ passed the exam.', ans: 'would have', opts: ['would have', 'will have', 'would', 'had'], hint: 'If + Past Perfect, ... would have + 3. Verbform!', exp: 'Typ 3: If + had + Past Participle, ... would have + Past Participle.' },
  { minGrade: 8, maxGrade: 10, diff: 'medium', prompt: 'Passive Voice (Simple Past)!', tpl: 'The smartphone ___ invented in the 21st century.', ans: 'was', opts: ['was', 'is', 'were', 'has'], hint: 'Vergangenheit (Simple Past) + Singular!', exp: 'Passiv im Simple Past Singular: was + 3. Verbform (invented).' },
  { minGrade: 8, maxGrade: 10, diff: 'hard', prompt: 'Reported Speech (Indirekte Rede mit Backshift)!', tpl: 'Maya said that she ___ tired after the trip.', ans: 'was', opts: ['was', 'is', 'will be', 'are'], hint: 'Einleitungsverb im Past („said“) verschiebt „am“ ins Simple Past!', exp: 'Backshift: „I am tired“ → Maya said that she was tired.' },
  { minGrade: 7, maxGrade: 10, diff: 'medium', prompt: 'Adverb vs. Adjective!', tpl: 'The team played really ___ in the final match.', ans: 'well', opts: ['well', 'good', 'betterly', 'goodly'], hint: 'Wie spielten sie? Adverb von „good“ ist unregelmäßig!', exp: 'Das Adverb zu „good“ lautet „well“.' },
  { minGrade: 7, maxGrade: 10, diff: 'hard', prompt: 'Modal Verbs: „mustn’t“ vs. „needn’t“!', tpl: 'You ___ bring any food – everything is already prepared.', ans: "needn't", opts: ["needn't", "mustn't", 'cannot', 'shall'], hint: '„Du brauchst nicht“ (keine Pflicht) vs. „Du darfst nicht“ (Verbot)!', exp: '„needn’t / don’t have to“ = nicht müssen; „mustn’t“ = nicht dürfen!' },
  { minGrade: 5, maxGrade: 8, diff: 'easy', prompt: 'Setze „much“ oder „many“ ein!', tpl: 'How ___ books did you read during the holidays?', ans: 'many', opts: ['many', 'much', 'a lot', 'little'], hint: '„books“ sind zählbar (Plural) → many!', exp: 'Vor zählbaren Substantiven im Plural steht „many“, vor unzählbaren „much“.' },
  { minGrade: 5, maxGrade: 8, diff: 'easy', prompt: 'Setze „some“ oder „any“ ein!', tpl: 'Is there ___ orange juice left in the fridge?', ans: 'any', opts: ['any', 'some', 'a', 'many'], hint: 'In normalen Fragen und Verneinungen steht meist „any“!', exp: 'In Fragen nach Vorhandensein verwendet man „any“.' },
  { minGrade: 6, maxGrade: 9, diff: 'medium', prompt: 'Setze „since“ oder „for“ ein!', tpl: 'We have lived in this town ___ five years.', ans: 'for', opts: ['for', 'since', 'from', 'ago'], hint: '„five years“ ist eine Zeitspanne (wie lange?) → for!', exp: 'Vor Zeiträumen (five years, two hours) steht „for“.' },
  { minGrade: 6, maxGrade: 10, diff: 'medium', prompt: 'Present Perfect vs. Simple Past!', tpl: 'Last summer we ___ to Scotland by ferry.', ans: 'travelled', opts: ['travelled', 'have travelled', 'travelling', 'will travel'], hint: '„Last summer“ ist ein abgeschlossener Zeitpunkt → Simple Past!', exp: 'Bei konkreten Vergangenheitsangaben (yesterday, last summer) steht Simple Past.' },
  { minGrade: 7, maxGrade: 10, diff: 'medium', prompt: 'Passive Voice (Simple Present)!', tpl: 'English ___ spoken in more than 50 countries.', ans: 'is', opts: ['is', 'are', 'be', 'has'], hint: 'Simple Present Passiv Singular: is + 3. Verbform!', exp: '„English is spoken...“ ist Present Simple Passive.' },
  { minGrade: 7, maxGrade: 10, diff: 'medium', prompt: 'Gerund (-ing Form) nach „enjoy“!', tpl: 'My sister really enjoys ___ photos in nature.', ans: 'taking', opts: ['taking', 'to take', 'take', 'took'], hint: 'Nach „enjoy“, „avoid“, „finish“ steht das Gerund (-ing)!', exp: 'Auf „enjoy“ folgt immer das Gerund: enjoying + -ing.' },
  { minGrade: 8, maxGrade: 10, diff: 'hard', prompt: 'Linking Words: Kontrast ausdrücken!', tpl: '___ it was raining heavily, they continued their hike.', ans: 'Although', opts: ['Although', 'Because', 'Therefore', 'Unless'], hint: 'Englisch für „Obwohl“!', exp: '„Although“ leitet einen konzessiven Nebensatz (Gegensatz) ein.' },
  { minGrade: 8, maxGrade: 10, diff: 'hard', prompt: 'Used to (frühere Gewohnheit)!', tpl: 'When I was younger, I ___ ride my bike to school every day.', ans: 'used to', opts: ['used to', 'am using to', 'use', 'was use to'], hint: 'Für vergangene Gewohnheiten, die heute nicht mehr zutreffen!', exp: '„used to + Infinitiv“ beschreibt frühere Gewohnheiten.' },
];

export function generateEnglischQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  let attempts = 0;
  const add = makeFreshAdder(out, recentKeys, () => attempts > count * 7);

  while (out.length < count && attempts < count * 10) {
    attempts++;
    const v = randInt(0, 5);

    if (v === 0 && grade >= 5) {
      // Irregular Verbs (Simple Past or Past Participle!)
      const [inf, past, pp, de] = pick(IRREGULAR_VERBS);
      const askPp = grade >= 6 && (difficulty === 'hard' || Math.random() < 0.45);
      const target = askPp ? pp : past;
      const distractors = pickWrongStrings(
        IRREGULAR_VERBS.map((x) => (askPp ? x[2] : x[1])).concat([`${inf}ed`, `${inf}d`]),
        target
      );
      add({
        id: uid('en_irr'),
        subjectId: 'englisch',
        topicId,
        difficulty,
        kind: Math.random() < 0.35 && difficulty !== 'easy' ? 'input' : 'choice',
        prompt: askPp
          ? `Irregular Verbs: Wie lautet die 3. Form (Past Participle) von „to ${inf}“ (${de})?`
          : `Irregular Verbs: Wie lautet die 2. Form (Simple Past) von „to ${inf}“ (${de})?`,
        options: shuffle([target, ...distractors]),
        correctAnswer: target,
        acceptedAnswers: [target],
        placeholder: 'Verbform...',
        hint: `Stammformen von „to ${inf}“ (${de}): ${inf} – ... – ...`,
        explanation: `to ${inf} – ${past} – ${pp} (${de}).`,
      });
    } else if (v === 1) {
      // Vocabulary DE <-> EN
      const pool = VOCAB_EN.filter((x) => x.minGrade <= grade && x.maxGrade >= grade);
      const item = pick(pool.length >= 4 ? pool : VOCAB_EN);
      const enToDe = Math.random() < 0.55;
      add({
        id: uid('en_voc'),
        subjectId: 'englisch',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: enToDe
          ? `Was bedeutet das englische Wort „${item.en}“ auf Deutsch?`
          : `Wie heißt „${item.de}“ auf Englisch?`,
        options: enToDe
          ? shuffle([item.de, ...pickWrongStrings(VOCAB_EN.map((x) => x.de), item.de)])
          : shuffle([item.en, ...pickWrongStrings(VOCAB_EN.map((x) => x.en), item.en)]),
        correctAnswer: enToDe ? item.de : item.en,
        hint: 'Achte auch auf „False Friends“ (z. B. eventually ≠ eventuell)!',
        explanation: `${item.en} = ${item.de}.`,
      });
    } else if (v === 2) {
      // Grammar Cloze
      const pool = GRAMMAR_CLOZE_EN.filter((x) => x.minGrade <= grade && x.maxGrade >= grade);
      const gq = pick(pool.length > 0 ? pool : GRAMMAR_CLOZE_EN);
      add({
        id: uid('en_gr'),
        subjectId: 'englisch',
        topicId,
        difficulty,
        kind: 'cloze',
        prompt: gq.prompt,
        clozeTemplate: gq.tpl,
        clozeOptions: shuffle(gq.opts),
        correctAnswer: gq.ans,
        hint: gq.hint,
        explanation: gq.exp,
      });
    } else if (v === 3) {
      // Vocab Match 3 pairs!
      const pool = VOCAB_EN.filter((x) => x.minGrade <= grade && x.maxGrade >= grade);
      const trio = shuffle(pool.length >= 3 ? pool : VOCAB_EN).slice(0, 3);
      add({
        id: uid('en_m'),
        subjectId: 'englisch',
        topicId,
        difficulty,
        kind: 'match',
        prompt: `Verbinde die englischen Vokabeln mit ihrer Übersetzung (${trio.map((t) => t.en).join(', ')})!`,
        matchPairs: trio.map((t) => ({ left: t.en, right: t.de })),
        correctAnswer: 'matched',
        hint: 'Ordne jedes englische Wort links seiner deutschen Bedeutung rechts zu.',
        explanation: trio.map((t) => `${t.en} = ${t.de}`).join(' · '),
      });
    } else if (grade >= 5) {
      // Irregular verb Match 3 pairs!
      const trio = shuffle(IRREGULAR_VERBS).slice(0, 3);
      add({
        id: uid('en_im'),
        subjectId: 'englisch',
        topicId,
        difficulty,
        kind: 'match',
        prompt: `Ordne die Grundform dem Simple Past zu (${trio.map((t) => t[0]).join(', ')})!`,
        matchPairs: trio.map((t) => ({ left: `to ${t[0]}`, right: t[1] })),
        correctAnswer: 'matched',
        hint: 'Verbinde links den Infinitiv mit der 2. Verbform rechts.',
        explanation: trio.map((t) => `${t[0]} → ${t[1]}`).join(' · '),
      });
    }
  }

  return out;
}

// ============================================================================
// 3. GESCHICHTE (KLASSE 5–10) — CHRONOLOGIE, EPOCHEN & SCHLÜSSELEREIGNISSE
// ============================================================================

interface HistoryEvent {
  year: number;
  yearLabel: string;
  event: string;
  epoch: string;
  fact: string;
  minGrade: number;
  maxGrade: number;
}

const HISTORY_EVENTS: HistoryEvent[] = [
  { year: -3000, yearLabel: 'ca. 3000 v. Chr.', event: 'Hochkultur im Alten Ägypten (Pyramiden & Hieroglyphen)', epoch: 'Antike', fact: 'Der Nil machte durch seine jährlichen Überschwemmungen fruchtbare Landwirtschaft möglich.', minGrade: 5, maxGrade: 7 },
  { year: -500, yearLabel: 'ca. 500 v. Chr.', event: 'Entstehung der Demokratie in Athen', epoch: 'Antike', fact: 'Freie männliche Bürger stimmten in der Volksversammlung über Gesetze ab.', minGrade: 5, maxGrade: 8 },
  { year: -44, yearLabel: '44 v. Chr.', event: 'Ermordung Julius Caesars im Römischen Senat', epoch: 'Antike', fact: 'Danach endete die Römische Republik und Augustus wurde der erste römische Kaiser.', minGrade: 5, maxGrade: 8 },
  { year: 800, yearLabel: '800 n. Chr.', event: 'Krönung Karls des Großen zum Kaiser', epoch: 'Mittelalter', fact: 'Karl der Große einte große Teile West- und Mitteleuropas im Frankenreich.', minGrade: 5, maxGrade: 8 },
  { year: 1450, yearLabel: 'ca. 1450', event: 'Erfindung des Buchdrucks mit beweglichen Lettern (Gutenberg)', epoch: 'Frühe Neuzeit', fact: 'Johannes Gutenberg ermöglichte die schnelle Verbreitung von Büchern und Wissen.', minGrade: 6, maxGrade: 10 },
  { year: 1492, yearLabel: '1492', event: 'Christoph Kolumbus erreicht Amerika', epoch: 'Frühe Neuzeit', fact: '1492 gilt als wichtiger Wendepunkt vom Mittelalter zur Neuzeit.', minGrade: 6, maxGrade: 10 },
  { year: 1517, yearLabel: '1517', event: 'Beginn der Reformation (Martin Luthers 95 Thesen)', epoch: 'Frühe Neuzeit', fact: 'Luther kritisierte den Ablasshandel und übersetzte die Bibel ins Deutsche.', minGrade: 6, maxGrade: 10 },
  { year: 1618, yearLabel: '1618–1648', event: 'Dreißigjähriger Krieg in Mitteleuropa', epoch: 'Frühe Neuzeit', fact: 'Der Krieg endete 1648 mit dem Westfälischen Frieden.', minGrade: 7, maxGrade: 10 },
  { year: 1789, yearLabel: '1789', event: 'Ausbruch der Französischen Revolution (Sturm auf die Bastille)', epoch: 'Moderne', fact: 'Leitspruch: „Freiheit, Gleichheit, Brüderlichkeit“ und Erklärung der Menschenrechte.', minGrade: 7, maxGrade: 10 },
  { year: 1848, yearLabel: '1848/49', event: 'Märzrevolution & Nationalversammlung in der Frankfurter Paulskirche', epoch: '19. Jahrhundert', fact: 'Erster Versuch einer demokratischen Verfassung und Einheit in Deutschland.', minGrade: 8, maxGrade: 10 },
  { year: 1871, yearLabel: '1871', event: 'Gründung des Deutschen Kaiserreichs', epoch: '19. Jahrhundert', fact: 'Otto von Bismarck wurde der erste Reichskanzler, Wilhelm I. Deutscher Kaiser.', minGrade: 8, maxGrade: 10 },
  { year: 1914, yearLabel: '1914–1918', event: 'Erster Weltkrieg', epoch: '20. Jahrhundert', fact: 'Auslöser war das Attentat von Sarajevo; der Krieg endete mit der Niederlage der Mittelmächte.', minGrade: 8, maxGrade: 10 },
  { year: 1919, yearLabel: '1919', event: 'Gründung der Weimarer Republik', epoch: '20. Jahrhundert', fact: 'Die erste parlamentarische Demokratie auf deutschem Boden mit Frauenwahlrecht.', minGrade: 9, maxGrade: 10 },
  { year: 1933, yearLabel: '30. Jan. 1933', event: 'Machtübertragung an Adolf Hitler & Beginn der NS-Diktatur', epoch: 'NS-Zeit', fact: 'In kurzer Zeit wurden Demokratie, Grundrechte und Parteien abgeschafft.', minGrade: 9, maxGrade: 10 },
  { year: 1939, yearLabel: '1939–1945', event: 'Zweiter Weltkrieg & Holocaust', epoch: 'NS-Zeit', fact: 'Der deutsche Überfall auf Polen löste den verheerendsten Krieg der Menschheitsgeschichte aus.', minGrade: 9, maxGrade: 10 },
  { year: 1949, yearLabel: '1949', event: 'Gründung von Bundesrepublik Deutschland (BRD) und DDR', epoch: 'Kalter Krieg', fact: 'Das Grundgesetz trat am 23. Mai 1949 in Kraft; Deutschland blieb 40 Jahre geteilt.', minGrade: 9, maxGrade: 10 },
  { year: 1961, yearLabel: '13. Aug. 1961', event: 'Bau der Berliner Mauer', epoch: 'Kalter Krieg', fact: 'Die DDR-Führung riegelte West-Berlin ab, um die Massenflucht zu stoppen.', minGrade: 9, maxGrade: 10 },
  { year: 1989, yearLabel: '9. Nov. 1989', event: 'Fall der Berliner Mauer (Friedliche Revolution)', epoch: 'Zeitgeschichte', fact: 'Mutige Bürgerproteste in der DDR öffneten friedlich die innerdeutsche Grenze.', minGrade: 8, maxGrade: 10 },
  { year: 1990, yearLabel: '3. Okt. 1990', event: 'Deutsche Wiedervereinigung', epoch: 'Zeitgeschichte', fact: 'Der 3. Oktober ist seitdem der Tag der Deutschen Einheit.', minGrade: 8, maxGrade: 10 },
  { year: 2002, yearLabel: '2002', event: 'Einführung des Euro als Bargeld', epoch: 'Zeitgeschichte', fact: 'Der Euro löste die D-Mark und elf weitere europäische Währungen als Bargeld ab.', minGrade: 8, maxGrade: 10 },
  { year: -753, yearLabel: '753 v. Chr.', event: 'Sagenhafte Gründung Roms (Romulus & Remus)', epoch: 'Antike', fact: 'Aus einer kleinen Siedlung am Tiber entwickelte sich das Römische Weltreich.', minGrade: 5, maxGrade: 8 },
  { year: 1215, yearLabel: '1215', event: 'Unterzeichnung der Magna Carta in England', epoch: 'Mittelalter', fact: 'Erste wichtige Beschränkung der Königsmacht und frühe Grundlage für Rechtsstaatlichkeit.', minGrade: 6, maxGrade: 10 },
  { year: 1776, yearLabel: '4. Juli 1776', event: 'Unabhängigkeitserklärung der USA', epoch: 'Moderne', fact: 'Die 13 nordamerikanischen Kolonien erklärten ihre Unabhängigkeit von Großbritannien.', minGrade: 7, maxGrade: 10 },
  { year: 1815, yearLabel: '1815', event: 'Wiener Kongress (Neuordnung Europas nach Napoleon)', epoch: '19. Jahrhundert', fact: 'Die europäischen Großmächte gründeten den Deutschen Bund und stellten alte Monarchien wieder her.', minGrade: 8, maxGrade: 10 },
  { year: 1835, yearLabel: '1835', event: 'Erste deutsche Eisenbahn („Adler“ Nürnberg–Fürth)', epoch: 'Industrialisierung', fact: 'Die Eisenbahn beschleunigte die Industrialisierung in Deutschland enorm.', minGrade: 7, maxGrade: 10 },
  { year: 1917, yearLabel: '1917', event: 'Russische Revolution (Oktoberrevolution)', epoch: '20. Jahrhundert', fact: 'Die Bolschewiki unter Lenin stürzten die provisorische Regierung und gründeten später die Sowjetunion.', minGrade: 9, maxGrade: 10 },
  { year: 1929, yearLabel: '1929', event: 'Weltwirtschaftskrise („Schwarzer Freitag“)', epoch: '20. Jahrhundert', fact: 'Der Börsencrash in New York führte weltweit zu Massenarbeitslosigkeit und destabilisierte die Weimarer Republik.', minGrade: 9, maxGrade: 10 },
  { year: 1945, yearLabel: '8. Mai 1945', event: 'Bedingungslose Kapitulation der Wehrmacht & Ende des 2. Weltkriegs in Europa', epoch: 'NS-Zeit', fact: 'Damit endete die nationalsozialistische Gewaltherrschaft in Deutschland.', minGrade: 9, maxGrade: 10 },
  { year: 1957, yearLabel: '1957', event: 'Römische Verträge (Gründung der EWG / Vorläufer der EU)', epoch: 'Kalter Krieg', fact: 'Sechs westeuropäische Staaten legten den Grundstein für den heutigen Europäischen Binnenmarkt.', minGrade: 9, maxGrade: 10 },
  { year: 1962, yearLabel: '1962', event: 'Kubakrise zwischen USA und Sowjetunion', epoch: 'Kalter Krieg', fact: 'Die Welt stand kurz vor einem Atomkrieg, bevor Kennedy und Chruschtschow einlenkten.', minGrade: 9, maxGrade: 10 },
  { year: 1969, yearLabel: '20. Juli 1969', event: 'Erste Mondlandung (Apollo 11)', epoch: 'Kalter Krieg', fact: 'Neil Armstrong betrat als erster Mensch den Mond – Höhepunkt des Wettlaufs im All.', minGrade: 8, maxGrade: 10 },
  { year: 1992, yearLabel: '1992', event: 'Vertrag von Maastricht (Gründung der Europäischen Union)', epoch: 'Zeitgeschichte', fact: 'Die EU wurde offiziell gegründet und der Weg zur gemeinsamen Währung Euro beschlossen.', minGrade: 9, maxGrade: 10 },
];

export function generateGeschichteQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  let attempts = 0;
  const add = makeFreshAdder(out, recentKeys, () => attempts > count * 7);

  const gradeEvents = HISTORY_EVENTS.filter((e) => e.minGrade <= grade && e.maxGrade >= grade);
  const pool = gradeEvents.length >= 6 ? gradeEvents : HISTORY_EVENTS;

  while (out.length < count && attempts < count * 10) {
    attempts++;
    const v = randInt(0, 3);

    if (v === 0) {
      // Event -> Year
      const ev = pick(pool);
      add({
        id: uid('his_yr'),
        subjectId: 'geschichte',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Wann geschah dieses historische Ereignis: ${ev.event}?`,
        options: shuffle([ev.yearLabel, ...pickWrongStrings(pool.map((x) => x.yearLabel), ev.yearLabel)]),
        correctAnswer: ev.yearLabel,
        hint: `Epoche: ${ev.epoch}. ${ev.fact}`,
        explanation: `${ev.event}: ${ev.yearLabel}. ${ev.fact}`,
      });
    } else if (v === 1) {
      // Year/Fact -> Event
      const ev = pick(pool);
      add({
        id: uid('his_ev'),
        subjectId: 'geschichte',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Welches historische Ereignis gehört zu dieser Beschreibung? „${ev.fact}“`,
        options: shuffle([ev.event, ...pickWrongStrings(pool.map((x) => x.event), ev.event)]),
        correctAnswer: ev.event,
        hint: `Zeitliche Einordnung: ${ev.yearLabel} (${ev.epoch}).`,
        explanation: `${ev.event} (${ev.yearLabel}): ${ev.fact}`,
      });
    } else if (v === 2) {
      // Chronological Ordering (hundreds of unique 4-event combos!)
      const four = shuffle(pool).slice(0, 4).sort((a, b) => a.year - b.year);
      add({
        id: uid('his_ord'),
        subjectId: 'geschichte',
        topicId,
        difficulty,
        kind: 'order',
        prompt: `Bringe diese 4 Ereignisse in die richtige zeitliche Reihenfolge (ältestes zuerst)!`,
        orderTokens: four.map((e) => e.event.split(' (')[0]),
        correctAnswer: four.map((e) => e.event.split(' (')[0]).join(' '),
        hint: `Das früheste Ereignis fand ${four[0].yearLabel} statt!`,
        explanation: four.map((e) => `${e.yearLabel}: ${e.event.split(' (')[0]}`).join(' → '),
      });
    } else {
      // Match 3 events <-> years
      const trio = shuffle(pool).slice(0, 3);
      add({
        id: uid('his_m'),
        subjectId: 'geschichte',
        topicId,
        difficulty,
        kind: 'match',
        prompt: `Ordne die historischen Ereignisse ihren Jahreszahlen zu (${trio.map((t) => t.yearLabel).join(', ')})!`,
        matchPairs: trio.map((t) => ({ left: t.event.split(' (')[0], right: t.yearLabel })),
        correctAnswer: 'matched',
        hint: 'Ordne links das Ereignis der passenden Zeitangabe rechts zu.',
        explanation: trio.map((t) => `${t.event.split(' (')[0]} (${t.yearLabel})`).join(' · '),
      });
    }
  }

  return out;
}

// ============================================================================
// 4. GEOGRAFIE / ERDKUNDE (KLASSE 5–10) — ATLAS, MASSSTAB & ZEITZONEN
// ============================================================================

const BUNDESLAENDER: Array<[string, string]> = [
  ['Baden-Württemberg', 'Stuttgart'],
  ['Bayern', 'München'],
  ['Brandenburg', 'Potsdam'],
  ['Hessen', 'Wiesbaden'],
  ['Mecklenburg-Vorpommern', 'Schwerin'],
  ['Niedersachsen', 'Hannover'],
  ['Nordrhein-Westfalen', 'Düsseldorf'],
  ['Rheinland-Pfalz', 'Mainz'],
  ['Saarland', 'Saarbrücken'],
  ['Sachsen', 'Dresden'],
  ['Sachsen-Anhalt', 'Magdeburg'],
  ['Schleswig-Holstein', 'Kiel'],
  ['Thüringen', 'Erfurt'],
];

const WORLD_COUNTRIES: Array<{ country: string; capital: string; continent: string }> = [
  { country: 'Frankreich', capital: 'Paris', continent: 'Europa' },
  { country: 'Italien', capital: 'Rom', continent: 'Europa' },
  { country: 'Spanien', capital: 'Madrid', continent: 'Europa' },
  { country: 'Polen', capital: 'Warschau', continent: 'Europa' },
  { country: 'Österreich', capital: 'Wien', continent: 'Europa' },
  { country: 'Schweiz', capital: 'Bern', continent: 'Europa' },
  { country: 'Niederlande', capital: 'Amsterdam', continent: 'Europa' },
  { country: 'Schweden', capital: 'Stockholm', continent: 'Europa' },
  { country: 'Norwegen', capital: 'Oslo', continent: 'Europa' },
  { country: 'Griechenland', capital: 'Athen', continent: 'Europa' },
  { country: 'Portugal', capital: 'Lissabon', continent: 'Europa' },
  { country: 'Tschechien', capital: 'Prag', continent: 'Europa' },
  { country: 'Japan', capital: 'Tokio', continent: 'Asien' },
  { country: 'China', capital: 'Peking', continent: 'Asien' },
  { country: 'Indien', capital: 'Neu-Delhi', continent: 'Asien' },
  { country: 'Ägypten', capital: 'Kairo', continent: 'Afrika' },
  { country: 'Kenia', capital: 'Nairobi', continent: 'Afrika' },
  { country: 'Kanada', capital: 'Ottawa', continent: 'Nordamerika' },
  { country: 'USA', capital: 'Washington, D.C.', continent: 'Nordamerika' },
  { country: 'Mexiko', capital: 'Mexiko-Stadt', continent: 'Nordamerika' },
  { country: 'Brasilien', capital: 'Brasília', continent: 'Südamerika' },
  { country: 'Argentinien', capital: 'Buenos Aires', continent: 'Südamerika' },
  { country: 'Australien', capital: 'Canberra', continent: 'Australien / Ozeanien' },
  { country: 'Belgien', capital: 'Brüssel', continent: 'Europa' },
  { country: 'Dänemark', capital: 'Kopenhagen', continent: 'Europa' },
  { country: 'Finnland', capital: 'Helsinki', continent: 'Europa' },
  { country: 'Irland', capital: 'Dublin', continent: 'Europa' },
  { country: 'Ungarn', capital: 'Budapest', continent: 'Europa' },
  { country: 'Türkei', capital: 'Ankara', continent: 'Asien' },
  { country: 'Südkorea', capital: 'Seoul', continent: 'Asien' },
  { country: 'Thailand', capital: 'Bangkok', continent: 'Asien' },
  { country: 'Marokko', capital: 'Rabat', continent: 'Afrika' },
  { country: 'Südafrika', capital: 'Pretoria', continent: 'Afrika' },
  { country: 'Chile', capital: 'Santiago de Chile', continent: 'Südamerika' },
  { country: 'Neuseeland', capital: 'Wellington', continent: 'Australien / Ozeanien' },
];

const GEO_FACTS: Array<{ prompt: string; correct: string; wrongs: string[]; hint: string; exp: string }> = [
  { prompt: 'Welche Klimazone liegt direkt rund um den Äquator und kennt ganzjährig hohe Temperaturen?', correct: 'Tropen (Tropische Zone)', wrongs: ['Polarzone', 'Subpolarzone', 'Gemäßigte Zone'], hint: 'Hier wachsen die großen Regenwälder!', exp: 'In den Tropen steht die Sonne ganzjährig hoch am Himmel.' },
  { prompt: 'Wie entstehen Faltengebirge wie der Himalaya oder die Alpen?', correct: 'Durch das Zusammenstoßen von tektonischen Erdplatten', wrongs: ['Durch Gletscherschmelze allein', 'Durch Gezeiten des Mondes', 'Durch Wüstenwinde'], hint: 'Plattentektonik!', exp: 'Kollidierende Kontinentalplatten falten Gesteinsschichten zu Hochgebirgen auf.' },
  { prompt: 'Welcher Ozean ist der größte und tiefste Ozean der Erde?', correct: 'Pazifischer Ozean', wrongs: ['Atlantischer Ozean', 'Indischer Ozean', 'Arktischer Ozean'], hint: 'Hier liegt auch der rund 11 km tiefe Marianengraben!', exp: 'Der Pazifik bedeckt fast ein Drittel der gesamten Erdoberfläche.' },
  { prompt: 'Welcher Fluss ist der längste Fluss, der durch Deutschland fließt?', correct: 'Rhein', wrongs: ['Elbe', 'Weser', 'Isar'], hint: 'Er entspringt in den Schweizer Alpen und mündet in die Nordsee.', exp: 'Der Rhein fließt auf ca. 865 km durch Deutschland.' },
  { prompt: 'Was beschreibt der Begriff „Urbanisierung“ (Verstädterung)?', correct: 'Das starke Wachstum von Städten und den Zuzug vom Land in die Stadt', wrongs: ['Die Aufforstung großer Wälder', 'Den Rückgang des Weltmeeres', 'Das Abschmelzen der Pole'], hint: 'Lateinisch „urbs“ = Stadt!', exp: 'Weltweit leben heute bereits mehr als die Hälfte aller Menschen in Städten.' },
  { prompt: 'Was verursacht den menschgemachten (anthropogenen) Treibhauseffekt hauptsächlich?', correct: 'Den erhöhten Ausstoß von Treibhausgasen wie CO₂ und Methan', wrongs: ['Die Erdrotation um die eigene Achse', 'Die Mondphasen', 'Das Erdmagnetfeld'], hint: 'Verbrennung fossiler Energieträger wie Kohle, Öl und Gas!', exp: 'Treibhausgase halten Wärmestrahlung in der Atmosphäre zurück und lassen die globale Temperatur steigen.' },
  { prompt: 'In welcher Vegetationszone Mitteleuropas liegt Deutschland?', correct: 'Gemäßigte Zone (Laub- und Mischwaldzone)', wrongs: ['Tropischer Regenwald', 'Subtropische Wüste', 'Tundra'], hint: 'Vier deutlich ausgeprägte Jahreszeiten!', exp: 'Deutschland liegt in der kühlgemäßigten Klimazone.' },
  { prompt: 'Welcher Längengrad (0°) verläuft durch London und bildet die Basis für die Weltzeit UTC?', correct: 'Nullmeridian (Greenwich)', wrongs: ['Äquator', 'Nördlicher Wendekreis', 'Polarkreis'], hint: 'Benannt nach der Sternwarte in London!', exp: 'Der Nullmeridian bei Greenwich teilt die Erde in östliche und westliche Länge.' },
  { prompt: 'Welcher Berg ist mit 2.962 Metern der höchste Berg Deutschlands?', correct: 'Zugspitze', wrongs: ['Brocken', 'Feldberg', 'Watzmann'], hint: 'Liegt in den Bayerischen Alpen an der Grenze zu Österreich!', exp: 'Die Zugspitze im Wettersteingebirge ist Deutschlands höchster Gipfel.' },
  { prompt: 'In welches Meer mündet die Donau nach ihrem langen Weg durch Südosteuropa?', correct: 'Schwarzes Meer', wrongs: ['Nordsee', 'Ostsee', 'Mittelmeer'], hint: 'Sie fließt von West nach Ost (im Gegensatz zum Rhein)!', exp: 'Die Donau entspringt im Schwarzwald und mündet im Donaudelta ins Schwarze Meer.' },
  { prompt: 'Welche große Wüste erstreckt sich über fast ganz Nordafrika?', correct: 'Sahara', wrongs: ['Gobi', 'Atacama', 'Kalahari'], hint: 'Die größte Trockenwüste der Erde!', exp: 'Die Sahara bedeckt rund 9 Millionen Quadratkilometer in Nordafrika.' },
  { prompt: 'Welcher Meeresstrom sorgt dafür, dass West- und Nordeuropa ein deutlich milderes Klima haben als Nordamerika auf gleicher Breite?', correct: 'Golfstrom (Nordatlantikstrom)', wrongs: ['Humboldtstrom', 'Monsun', 'Jetstream'], hint: 'Transportiert warmes Wasser aus der Karibik Richtung Europa!', exp: 'Der warme Golfstrom wirkt wie eine riesige Warmwasserheizung für Europa.' },
  { prompt: 'Wie heißt die größte Insel der Erde (die nicht als Kontinent zählt)?', correct: 'Grönland', wrongs: ['Island', 'Madagaskar', 'Sizilien'], hint: 'Liegt im Nordatlantik und ist größtenteils von Eis bedeckt!', exp: 'Grönland ist mit über 2,1 Mio. km² die größte Insel der Erde.' },
  { prompt: 'Was bezeichnet der „tertiäre Sektor“ einer Volkswirtschaft in der Geografie?', correct: 'Den Dienstleistungssektor (Handel, Verkehr, IT, Gesundheit, Bildung)', wrongs: ['Land- und Forstwirtschaft', 'Industrie und Bergbau', 'Nur die Stromerzeugung'], hint: 'Primär = Urproduktion, Sekundär = Industrie, Tertiär = ...', exp: 'In modernen Industrieländern arbeiten über 70 % der Beschäftigten im Dienstleistungssektor.' },
  { prompt: 'Wie entsteht ein Tsunami im Ozean meistens?', correct: 'Durch ein starkes Seebeben (Verschiebung des Meeresbodens an Plattengrenzen)', wrongs: ['Durch normale Sommerwinde', 'Durch Gezeiten (Ebbe & Flut)', 'Durch großen Schiffsverkehr'], hint: 'Plötzliche Verdrängung riesiger Wassermassen am Meeresboden!', exp: 'Seebeben oder unterseeische Vulkanausbrüche lösen extrem schnelle Tsunami-Wellen aus.' },
  { prompt: 'Was zeigt ein Klimadiagramm nach Walter & Lieth auf einen Blick?', correct: 'Den durchschnittlichen Monatsverlauf von Temperatur und Niederschlag an einem Ort', wrongs: ['Die Bevölkerungsdichte einer Stadt', 'Die Höhe aller Berge eines Kontinents', 'Den aktuellen Wetterbericht von morgen'], hint: 'Rote Kurve = Temperatur, blaue Kurve/Balken = Niederschlag!', exp: 'Klimadiagramme machen humide (feuchte) und aride (trockene) Monate sofort erkennbar.' },
];

export function generateGeografieQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  let attempts = 0;
  const add = makeFreshAdder(out, recentKeys, () => attempts > count * 7);

  while (out.length < count && attempts < count * 10) {
    attempts++;
    const v = randInt(0, 5);

    if (v === 0) {
      // Map Scale calculation! (1:50.000, 1:100.000, 1:200.000, 1:500.000)
      const kmPerCm = pick([1, 2, 5, 10]);
      const scaleDen = kmPerCm * 100000;
      const cm = randInt(2, difficulty === 'hard' ? 14 : 9);
      const realKm = cm * kmPerCm;
      add({
        id: uid('geo_sc'),
        subjectId: 'geografie',
        topicId,
        difficulty,
        kind: 'input',
        prompt: `Kartenmaßstab 1 : ${scaleDen.toLocaleString('de-DE')}: Zwei Orte sind auf der Karte ${cm} cm voneinander entfernt. Wie viele Kilometer sind es in Wirklichkeit?`,
        correctAnswer: String(realKm),
        acceptedAnswers: [String(realKm)],
        placeholder: 'Kilometer...',
        hint: `1 cm auf dieser Karte entspricht genau ${kmPerCm} km in der Wirklichkeit!`,
        explanation: `${cm} cm × ${kmPerCm} km/cm = ${realKm} km.`,
      });
    } else if (v === 1 && grade <= 7) {
      // Bundesländer <-> Hauptstädte
      const [land, cap] = pick(BUNDESLAENDER);
      add({
        id: uid('geo_bl'),
        subjectId: 'geografie',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Wie heißt die Landeshauptstadt des Bundeslandes ${land}?`,
        options: shuffle([cap, ...pickWrongStrings(BUNDESLAENDER.map((b) => b[1]), cap)]),
        correctAnswer: cap,
        hint: `Eines der 16 deutschen Bundesländer: ${land}.`,
        explanation: `Die Landeshauptstadt von ${land} ist ${cap}.`,
      });
    } else if (v === 2) {
      // World Countries <-> Capitals
      const item = pick(WORLD_COUNTRIES);
      if (Math.random() < 0.7) {
        add({
          id: uid('geo_cap'),
          subjectId: 'geografie',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Wie heißt die Hauptstadt von ${item.country} (${item.continent})?`,
          options: shuffle([item.capital, ...pickWrongStrings(WORLD_COUNTRIES.map((c) => c.capital), item.capital)]),
          correctAnswer: item.capital,
          hint: `${item.country} liegt auf dem Kontinent ${item.continent}.`,
          explanation: `Die Hauptstadt von ${item.country} ist ${item.capital}.`,
        });
      } else {
        add({
          id: uid('geo_cnt'),
          subjectId: 'geografie',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Auf welchem Kontinent liegt ${item.country} (Hauptstadt: ${item.capital})?`,
          options: shuffle([item.continent, ...pickWrongStrings(['Europa', 'Asien', 'Afrika', 'Nordamerika', 'Südamerika', 'Australien / Ozeanien'], item.continent)]),
          correctAnswer: item.continent,
          hint: `Denke an die Weltkarte und die Lage von ${item.capital}!`,
          explanation: `${item.country} liegt in ${item.continent}.`,
        });
      }
    } else if (v === 3 && grade >= 7) {
      // Time Zones calculation!
      const cities = [
        { name: 'London', utc: 0 },
        { name: 'Berlin', utc: 1 },
        { name: 'New York', utc: -5 },
        { name: 'Tokio', utc: 9 },
        { name: 'Sydney', utc: 10 },
      ];
      const city = pick(cities.filter((c) => c.name !== 'Berlin'));
      const berlinHour = randInt(8, 16);
      const diff = city.utc - 1;
      const targetHour = (berlinHour + diff + 24) % 24;
      add({
        id: uid('geo_tz'),
        subjectId: 'geografie',
        topicId,
        difficulty,
        kind: 'input',
        prompt: `Zeitzonen (Winterzeit): In Berlin (UTC+1) ist es genau ${berlinHour}:00 Uhr. Wie viel Uhr (volle Stunde, 0–23) ist es gleichzeitig in ${city.name} (UTC${city.utc >= 0 ? `+${city.utc}` : city.utc})?`,
        correctAnswer: String(targetHour),
        acceptedAnswers: [String(targetHour), `${targetHour}:00`],
        placeholder: 'Stunde (z. B. 14)...',
        hint: `Zeitunterschied zu Berlin: ${diff >= 0 ? `+${diff}` : diff} Stunden!`,
        explanation: `${berlinHour} Uhr ${diff >= 0 ? `+ ${diff}` : `− ${Math.abs(diff)}`} h = ${targetHour}:00 Uhr in ${city.name}.`,
      });
    } else if (v === 4) {
      const f = pick(GEO_FACTS);
      add({
        id: uid('geo_f'),
        subjectId: 'geografie',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: f.prompt,
        options: shuffle([f.correct, ...f.wrongs]),
        correctAnswer: f.correct,
        hint: f.hint,
        explanation: f.exp,
      });
    } else {
      const trio = shuffle(WORLD_COUNTRIES).slice(0, 3);
      add({
        id: uid('geo_m'),
        subjectId: 'geografie',
        topicId,
        difficulty,
        kind: 'match',
        prompt: `Verbinde Land und Hauptstadt (${trio.map((t) => t.country).join(', ')})!`,
        matchPairs: trio.map((t) => ({ left: t.country, right: t.capital })),
        correctAnswer: 'matched',
        hint: 'Ordne jedes Land links seiner Hauptstadt rechts zu.',
        explanation: trio.map((t) => `${t.country} → ${t.capital}`).join(' · '),
      });
    }
  }

  return out;
}

// ============================================================================
// 5. POLITIK & GESELLSCHAFT (KLASSE 7–10)
// ============================================================================

const POLITIK_BANK: Array<{ diff: DifficultyTier; prompt: string; correct: string; wrongs: string[]; hint: string; exp: string }> = [
  { diff: 'easy', prompt: 'Welcher Artikel des Grundgesetzes beginnt mit „Die Würde des Menschen ist unantastbar“?', correct: 'Artikel 1 GG', wrongs: ['Artikel 20 GG', 'Artikel 5 GG', 'Artikel 146 GG'], hint: 'Der allererste Artikel unserer Verfassung!', exp: 'Artikel 1 des Grundgesetzes schützt die unantastbare Menschenwürde.' },
  { diff: 'easy', prompt: 'Welche drei Staatsgewalten unterscheidet die Gewaltenteilung in der Demokratie?', correct: 'Legislative, Exekutive und Judikative', wrongs: ['Polizei, Feuerwehr und Militär', 'Bundestag, Medien und Wirtschaft', 'Schule, Kirche und Sport'], hint: 'Gesetzgebung, Ausführung und Rechtsprechung!', exp: 'Gewaltenteilung verhindert Machtmissbrauch durch gegenseitige Kontrolle.' },
  { diff: 'easy', prompt: 'Welches Verfassungsorgan wird in Deutschland direkt vom Volk gewählt?', correct: 'Der Deutsche Bundestag', wrongs: ['Der Bundespräsident', 'Das Bundesverfassungsgericht', 'Der Bundesrat'], hint: 'Alle 4 Jahre findet die Bundestagswahl statt!', exp: 'Der Bundestag ist das einzige direkt vom Volk gewählte Verfassungsorgan auf Bundesebene.' },
  { diff: 'easy', prompt: 'Welche Gewalt übernimmt die Rechtsprechung (unabhängige Gerichte)?', correct: 'Judikative', wrongs: ['Legislative', 'Exekutive', 'Administrative'], hint: 'Lateinisch „iudex“ = Richter!', exp: 'Die Judikative prüft Gesetze und spricht Recht.' },
  { diff: 'easy', prompt: 'Welche Gewalt beschließt Gesetze (z. B. der Bundestag)?', correct: 'Legislative', wrongs: ['Exekutive', 'Judikative', 'Föderative'], hint: 'Lateinisch „lex“ = Gesetz!', exp: 'Parlamente bilden die gesetzgebende Gewalt (Legislative).' },
  { diff: 'easy', prompt: 'Welche Gewalt führt Gesetze aus (Regierung, Verwaltung, Polizei)?', correct: 'Exekutive', wrongs: ['Legislative', 'Judikative', 'Kommune'], hint: 'Ausführende Gewalt!', exp: 'Bundesregierung, Behörden und Polizei gehören zur Exekutive.' },
  { diff: 'easy', prompt: 'Welcher Artikel des Grundgesetzes garantiert Meinungs- und Pressefreiheit?', correct: 'Artikel 5 GG', wrongs: ['Artikel 1 GG', 'Artikel 38 GG', 'Artikel 79 GG'], hint: 'Eines der wichtigsten Grundrechte ganz am Anfang des Grundgesetzes (zwischen 3 und 8)!', exp: 'Artikel 5 GG schützt die freie Meinungsäußerung und unabhängige Medien.' },
  { diff: 'medium', prompt: 'Welchen Zweck hat die 5-%-Hürde bei Bundestagswahlen?', correct: 'Sie verhindert eine starke Zersplitterung des Parlaments und fördert stabile Mehrheiten', wrongs: ['Sie erlaubt nur 5 Parteien in Deutschland', 'Sie legt den Steuersatz fest', 'Sie schließt Erstwähler aus'], hint: 'Eine historische Lehre aus der Weimarer Republik!', exp: 'Eine Partei benötigt mind. 5 % der Zweitstimmen (oder 3 Direktmandate), um ins Parlament einzuziehen.' },
  { diff: 'medium', prompt: 'Wofür ist die Erststimme bei der Bundestagswahl zuständig?', correct: 'Sie wählt eine Direktkandidatin bzw. einen Direktkandidaten im Wahlkreis', wrongs: ['Sie bestimmt direkt den Bundespräsidenten', 'Sie entscheidet über das Sitzverhältnis der Parteien', 'Sie wählt das EU-Parlament'], hint: 'Erststimme = Person im Wahlkreis, Zweitstimme = Landesliste der Partei!', exp: 'Mit der Erststimme wird die Wahlkreisvertretung gewählt; die Zweitstimme bestimmt die Sitzverteilung.' },
  { diff: 'medium', prompt: 'Wer vertritt die Interessen der 16 Bundesländer bei der Gesetzgebung des Bundes?', correct: 'Der Bundesrat', wrongs: ['Das Bundesverfassungsgericht', 'Die Bundesversammlung', 'Die Europäische Kommission'], hint: 'Mitglieder sind Vertreter der Landesregierungen!', exp: 'Über den Bundesrat wirken die Länder an Bundesgesetzen mit (Föderalismus).' },
  { diff: 'medium', prompt: 'Was kennzeichnet die Soziale Marktwirtschaft in Deutschland?', correct: 'Freier Wettbewerb verbunden mit sozialem Ausgleich und Schutz der Schwächeren', wrongs: ['Staatliche Planung aller Preise und Löhne', 'Völliger Verzicht auf Steuern und Sozialversicherungen', 'Verbot von Privatunternehmen'], hint: 'Wettbewerb + soziale Sicherheit (z. B. Kranken- und Rentenversicherung)!', exp: 'Die Soziale Marktwirtschaft verbindet wirtschaftliche Freiheit mit sozialer Absicherung.' },
  { diff: 'medium', prompt: 'Was passiert in einer Marktwirtschaft typischerweise mit dem Preis, wenn die Nachfrage stark steigt und das Angebot knapp bleibt?', correct: 'Der Preis steigt', wrongs: ['Der Preis fällt auf null', 'Das Produkt wird sofort verboten', 'Die Inflation verschwindet'], hint: 'Gesetz von Angebot und Nachfrage!', exp: 'Übersteigt die Nachfrage das Angebot, können Anbieter höhere Preise durchsetzen.' },
  { diff: 'medium', prompt: 'Welche fünf Wahlrechtsgrundsätze gelten laut Artikel 38 GG?', correct: 'Allgemein, unmittelbar, frei, gleich und geheim', wrongs: ['Öffentlich, verpflichtend, teuer, indirekt und schnell', 'Regional, geheim, schriftlich, digital und privat', 'Freiwillig, offen, gestaffelt, gebunden und indirekt'], hint: 'Niemand darf sehen, was du ankreuzt, und jede Stimme zählt gleich viel!', exp: 'Alle 5 Wahlrechtsgrundsätze sichern demokratische Wahlen.' },
  { diff: 'hard', prompt: 'Was schützt die „Ewigkeitsklausel“ in Artikel 79 Absatz 3 des Grundgesetzes?', correct: 'Die Menschenwürde (Art. 1) und die Staatsstrukturprinzipien (Art. 20: Demokratie, Rechtsstaat, Sozialstaat, Bundesstaat)', wrongs: ['Die unveränderliche Höhe der Mehrwertsteuer', 'Die Lebenszeit von Abgeordneten', 'Die Anzahl der Ministerien'], hint: 'Diese Grundpfeiler darf nicht einmal eine Zweidrittelmehrheit abschaffen!', exp: 'Art. 79 Abs. 3 GG macht Demokratie, Föderalismus, Rechtsstaat und Menschenwürde unabänderlich.' },
  { diff: 'hard', prompt: 'Welches EU-Organ hat das alleinige Initiativrecht, neue EU-Gesetze vorzuschlagen?', correct: 'Die Europäische Kommission', wrongs: ['Der Europäische Gerichtshof', 'Die Europäische Zentralbank', 'Der Europarat'], hint: 'Sie gilt als „Hüterin der Verträge“ mit Sitz in Brüssel!', exp: 'Die EU-Kommission bringt Gesetzesvorschläge ein, über die EU-Parlament und Ministerrat entscheiden.' },
  { diff: 'hard', prompt: 'Was versteht man in der Volkswirtschaft unter „Inflation“?', correct: 'Einen anhaltenden Anstieg des allgemeinen Preisniveaus (Geld verliert an Kaufkraft)', wrongs: ['Einen allgemeinen Preisverfall', 'Das Wachstum der Bevölkerungszahl', 'Die Senkung aller Zölle'], hint: 'Für 10 € bekommt man im nächsten Jahr weniger Waren!', exp: 'Bei Inflation sinkt die Kaufkraft des Geldes; die EZB strebt mittelfristig ca. 2 % an.' },
  { diff: 'hard', prompt: 'Was misst das Bruttoinlandsprodukt (BIP) eines Landes?', correct: 'Den Gesamtwert aller innerhalb eines Jahres im Inland hergestellten Waren und Dienstleistungen', wrongs: ['Nur die Steuereinnahmen des Staates', 'Die Anzahl aller Arbeitslosen', 'Die Summe aller privaten Sparguthaben'], hint: 'Die wichtigste Kennzahl für die Wirtschaftsleistung einer Volkswirtschaft!', exp: 'Das BIP erfasst die wirtschaftliche Gesamtleistung innerhalb der Landesgrenzen in einem Jahr.' },
  { diff: 'hard', prompt: 'Welches Organ der Vereinten Nationen (UNO) trägt die Hauptverantwortung für den Weltfrieden und besitzt 5 ständige Mitglieder mit Vetorecht?', correct: 'Der UN-Sicherheitsrat', wrongs: ['Die UN-Generalversammlung', 'Der Internationale Gerichtshof', 'Die UNESCO'], hint: 'Ständige Mitglieder: USA, China, Russland, Frankreich, Großbritannien.', exp: 'Der UN-Sicherheitsrat kann völkerrechtlich bindende Resolutionen und Friedensmissionen beschließen.' },
  { diff: 'hard', prompt: 'Wodurch unterscheidet sich ein Rechtsstaat von einer Diktatur?', correct: 'Auch der Staat selbst ist an Verfassung und Gesetze gebunden; Gerichte sind unabhängig', wrongs: ['Im Rechtsstaat gibt es keine Polizei', 'Gesetze gelten nur für Bürger, nicht für Minister', 'Wahlen finden geheim nur im Parlament statt'], hint: 'Bindung aller Staatsgewalt an Recht und Gesetz (Art. 20 Abs. 3 GG)!', exp: 'Im Rechtsstaat schützen Grundrechte und unabhängige Gerichte vor staatlicher Willkür.' },
  { diff: 'easy', prompt: 'Wer wählt in Deutschland den Bundeskanzler bzw. die Bundeskanzlerin?', correct: 'Die Abgeordneten des Deutschen Bundestages', wrongs: ['Alle Bürger direkt per Volksentscheid', 'Der Bundesrat allein', 'Die Europäische Kommission'], hint: 'Das Parlament wählt die Regierungsspitze!', exp: 'Auf Vorschlag des Bundespräsidenten wählt der Bundestag die Bundeskanzlerin bzw. den Bundeskanzler.' },
  { diff: 'easy', prompt: 'Was bedeutet das Prinzip „Föderalismus“ in der Bundesrepublik Deutschland?', correct: 'Die staatliche Macht ist zwischen dem Bund und den 16 eigenständigen Bundesländern aufgeteilt', wrongs: ['Es gibt nur eine einzige zentrale Stadtregierung', 'Jeder Bürger muss Steuern verdoppeln', 'Alle Schulen haben exakt dasselbe Datum für Sommerferien'], hint: 'Darum entscheiden die Länder z. B. über Bildung und Polizei!', exp: 'Deutschland ist ein Bundesstaat aus 16 Ländern mit eigenen Parlamenten und Regierungen.' },
  { diff: 'easy', prompt: 'Welche Aufgabe hat die Opposition im Parlament einer Demokratie?', correct: 'Die Regierung zu kontrollieren, zu kritisieren und politische Alternativen vorzuschlagen', wrongs: ['Alle Gesetze ohne Debatte abzunicken', 'Die Gerichte zu ersetzen', 'Wahlen abzuschaffen'], hint: 'Ohne Kritik und Alternativen funktioniert Demokratie nicht!', exp: 'Die Opposition übernimmt die wichtige Kontroll- und Alternativfunktion im Parlament.' },
  { diff: 'easy', prompt: 'Ab welchem Alter ist man in Deutschland laut Gesetz strafmündig?', correct: 'Ab 14 Jahren (Jugendstrafrecht)', wrongs: ['Ab 7 Jahren', 'Ab 10 Jahren', 'Ab 21 Jahren'], hint: 'Mit dem 14. Geburtstag beginnt das Jugendstrafrecht!', exp: 'Kinder unter 14 sind schuldunfähig; ab 14 greift das Jugendstrafrecht.' },
  { diff: 'medium', prompt: 'Was versteht man unter „Koalition“ in der deutschen Politik?', correct: 'Ein Regierungsbündnis mehrerer Parteien, um gemeinsam eine Mehrheit im Parlament zu bilden', wrongs: ['Ein Verbot neuer Parteien', 'Eine geheime Gerichtsverhandlung', 'Den Austritt aus der EU'], hint: 'Oft schließen zwei oder drei Parteien einen Koalitionsvertrag!', exp: 'Wenn keine Partei allein die absolute Mehrheit erreicht, bilden mehrere Parteien eine Koalition.' },
  { diff: 'medium', prompt: 'Was ist eine „Petition“ gemäß Artikel 17 des Grundgesetzes?', correct: 'Das Recht aller Menschen, sich mit Bitten oder Beschwerden an Behörden oder Parlamente zu wenden', wrongs: ['Eine Geldstrafe bei falschem Parken', 'Eine Pflicht zur Parteimitgliedschaft', 'Ein Handelsvertrag zwischen zwei Staaten'], hint: 'Auch Kinder und Jugendliche dürfen Petitionen einreichen!', exp: 'Artikel 17 GG garantiert das Petitionsrecht als Form direkter Bürgerbeteiligung.' },
  { diff: 'medium', prompt: 'Warum nennt man unabhängige Medien in einer Demokratie oft die „Vierte Gewalt“?', correct: 'Weil sie Politik und Wirtschaft kritisch beobachten, Missstände aufdecken und Meinungsbildung ermöglichen', wrongs: ['Weil Journalisten Gesetze verabschieden dürfen', 'Weil Medien die Polizei befehligen', 'Weil Zeitungen kostenlos sind'], hint: 'Neben Legislative, Exekutive und Judikative!', exp: 'Freie Presse und Journalismus informieren die Öffentlichkeit und kontrollieren Mächtige.' },
  { diff: 'medium', prompt: 'Welches Gericht wacht in Deutschland als höchstes Gericht über die Einhaltung des Grundgesetzes?', correct: 'Das Bundesverfassungsgericht in Karlsruhe', wrongs: ['Das Amtsgericht', 'Der Bundesrat', 'Der UN-Sicherheitsrat'], hint: 'Sitz in Karlsruhe – Hüter der Verfassung!', exp: 'Das Bundesverfassungsgericht kann Gesetze für verfassungswidrig und nichtig erklären.' },
  { diff: 'hard', prompt: 'Was unterscheidet das „Solidaritätsprinzip“ in der deutschen Sozialversicherung von einer privaten Versicherung?', correct: 'Beiträge richten sich nach dem Einkommen, Leistungen aber nach dem individuellen Bedarf', wrongs: ['Jeder zahlt exakt denselben Euro-Betrag', 'Nur Reiche erhalten medizinische Hilfe', 'Es werden überhaupt keine Beiträge erhoben'], hint: 'Starke Schultern tragen mehr als schwache Schultern!', exp: 'In der gesetzlichen Krankenversicherung zahlen Gutverdiener höhere Beiträge, erhalten aber dieselbe Grundversorgung.' },
  { diff: 'hard', prompt: 'Was versteht man unter „Globalisierung“ in Wirtschaft und Gesellschaft?', correct: 'Die weltweit zunehmende Vernetzung von Handel, Produktion, Kommunikation und Kultur', wrongs: ['Die Abschottung aller nationalen Grenzen', 'Das Verbot internationaler Flüge', 'Die Abschaffung digitaler Netzwerke'], hint: 'Globale Lieferketten, Internet und internationaler Handel!', exp: 'Globalisierung bringt Chancen (Wohlstand, Austausch) und Herausforderungen (Klimaschutz, Arbeitsbedingungen).' },
  { diff: 'hard', prompt: 'Welche Hauptaufgabe hat die Europäische Zentralbank (EZB) in Frankfurt am Main?', correct: 'Die Preisstabilität im Euroraum zu sichern und die Geldpolitik (z. B. Leitzins) zu steuern', wrongs: ['Bundesgesetze für Deutschland zu schreiben', 'Die Schulnoten in Europa festzulegen', 'Strafprozesse vor Gericht zu führen'], hint: 'Wächterin über den Euro und die Inflationsrate!', exp: 'Die EZB steuert Geldmenge und Leitzinsen im Euroraum, um die Inflation stabil zu halten.' },
  { diff: 'hard', prompt: 'Woran erkennt man typische „Desinformation / Fake News“ in sozialen Medien?', correct: 'Fehlende oder zweifelhafte Quellen, stark emotionalisierende Überschriften und fehlende Bestätigung durch seriöse Medien', wrongs: ['Sie enthalten immer ein Datum', 'Sie erscheinen nur in gedruckten Büchern', 'Sie sind stets länger als 10 Seiten'], hint: 'Immer Quellen prüfen (Fact-Checking) und Zweitquellen lesen!', exp: 'Gezielte Falschmeldungen setzen auf Empörung statt auf überprüfbare Belege.' },
];

const POLITIK_MATCH_POOL: MatchPair[] = [
  { left: 'Legislative', right: 'Gesetzgebung (Bundestag)' },
  { left: 'Exekutive', right: 'Regierung & Polizei' },
  { left: 'Judikative', right: 'Unabhängige Gerichte' },
  { left: 'Artikel 1 GG', right: 'Menschenwürde unantastbar' },
  { left: 'Artikel 5 GG', right: 'Meinungs- & Pressefreiheit' },
  { left: 'Bundesrat', right: 'Vertretung der 16 Länder' },
  { left: 'Inflation', right: 'Sinkende Kaufkraft / steigende Preise' },
  { left: 'BIP', right: 'Wirtschaftsleistung eines Jahres' },
  { left: 'EU-Kommission', right: 'Schlägt EU-Gesetze vor' },
  { left: 'EZB', right: 'Geldpolitik & Preisstabilität im Euroraum' },
  { left: 'Föderalismus', right: 'Machtteilung zwischen Bund & Ländern' },
  { left: 'Opposition', right: 'Kontrolle & Alternative zur Regierung' },
  { left: 'Petition', right: 'Bürgerbitte an das Parlament' },
];

export function generatePolitikQuestions(
  _grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const add = makeFreshAdder(out, recentKeys);

  const diffMatched = shuffle(POLITIK_BANK.filter((x) => x.diff === difficulty));
  const rest = shuffle(POLITIK_BANK.filter((x) => x.diff !== difficulty));
  const choiceLimit = Math.max(8, count - 5);
  let choiceAdded = 0;
  for (const item of [...diffMatched, ...rest]) {
    if (choiceAdded >= choiceLimit) break;
    if (
      add({
        id: uid('pol_c'),
        subjectId: 'politik',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: item.prompt,
        options: shuffle([item.correct, ...item.wrongs]),
        correctAnswer: item.correct,
        hint: item.hint,
        explanation: item.exp,
      })
    ) {
      choiceAdded++;
    }
  }

  let attempts = 0;
  while (out.length < count && attempts < 36) {
    attempts++;
    const allowFallback = attempts > 24;
    const trio = shuffle(POLITIK_MATCH_POOL).slice(0, 3);
    add(
      {
        id: uid('pol_m'),
        subjectId: 'politik',
        topicId,
        difficulty,
        kind: 'match',
        prompt: `Ordne die Begriffe aus Politik & Wirtschaft richtig zu (${trio.map((t) => t.left).join(', ')})!`,
        matchPairs: trio,
        correctAnswer: 'matched',
        hint: 'Verbinde links den Begriff mit der passenden Erklärung rechts.',
        explanation: trio.map((t) => `${t.left} = ${t.right}`).join(' · '),
      },
      allowFallback
    );
  }

  return out;
}

// ============================================================================
// 6. SACHUNTERRICHT (KLASSE 1–4)
// ============================================================================

const SACH_BANK: Array<{ minGrade: number; diff: DifficultyTier; prompt: string; correct: string; wrongs: string[]; hint: string; exp: string }> = [
  { minGrade: 1, diff: 'easy', prompt: 'Welches Tier hält im Winter einen echten Winterschlaf?', correct: 'Igel', wrongs: ['Hund', 'Fuchs', 'Spatz'], hint: 'Ein stacheliges Tier unter einem Laubhaufen!', exp: 'Igel, Siebenschläfer und Fledermäuse halten Winterschlaf.' },
  { minGrade: 1, diff: 'easy', prompt: 'In welcher Jahreszeit blühen Schneeglöckchen und Tulpen zuerst?', correct: 'Frühling', wrongs: ['Winter', 'Herbst', 'Hochsommer'], hint: 'Die Natur wacht nach dem Winter auf!', exp: 'Im Frühling werden die Tage länger und die ersten Frühblüher wachsen.' },
  { minGrade: 1, diff: 'easy', prompt: 'Wofür steht ein weißes Schild mit roten Streifen (Zebrastreifen) auf der Straße?', correct: 'Fußgänger dürfen hier sicher die Straße überqueren', wrongs: ['Hier dürfen nur Fahrräder parken', 'Autos müssen hier schneller fahren', 'Hier ist eine Baustelle'], hint: 'Autos müssen anhalten, wenn du hinübergehen willst!', exp: 'Am Zebrastreifen haben Fußgänger Vorrang – trotzdem immer erst schauen!' },
  { minGrade: 1, diff: 'medium', prompt: 'Wie viele Monate hat ein ganzes Jahr?', correct: '12 Monate', wrongs: ['10 Monate', '7 Monate', '24 Monate'], hint: 'Januar bis Dezember!', exp: 'Ein Jahr besteht aus genau 12 Monaten.' },
  { minGrade: 1, diff: 'medium', prompt: 'Welcher Monat kommt direkt nach dem Mai?', correct: 'Juni', wrongs: ['April', 'Juli', 'August'], hint: 'Januar, Februar, März, April, Mai, ...', exp: 'Nach dem Mai folgt der Juni.' },
  { minGrade: 2, diff: 'easy', prompt: 'Welches Sinnesorgan nutzen wir zum Hören?', correct: 'Ohr', wrongs: ['Auge', 'Nase', 'Zunge'], hint: 'Schallwellen treffen auf das Trommelfell!', exp: 'Mit unseren Ohren nehmen wir Töne und Geräusche wahr.' },
  { minGrade: 2, diff: 'medium', prompt: 'Welcher Baum behält seine grünen Nadeln auch im Winter?', correct: 'Fichte (Nadelbaum)', wrongs: ['Eiche', 'Buche', 'Birke'], hint: 'Typischer Weihnachtsbaum!', exp: 'Fast alle Nadelbäume (wie Fichte und Kiefer) bleiben im Winter grün (Ausnahme: Lärche).' },
  { minGrade: 2, diff: 'hard', prompt: 'Welche Aufgabe haben Bienen für Obstbäume und Blumen?', correct: 'Sie bestäuben die Blüten, damit Früchte und Samen entstehen', wrongs: ['Sie fressen alle Blätter auf', 'Sie machen die Erde hart', 'Sie vertreiben den Regen'], hint: 'Von Blüte zu Blüte tragen sie Pollen!', exp: 'Ohne Bestäubung durch Bienen und Insekten wachsen kaum Äpfel, Kirschen oder Beeren.' },
  { minGrade: 3, diff: 'easy', prompt: 'Welche Notrufnummer ruft die Polizei in Deutschland?', correct: '110', wrongs: ['112', '118', '999'], hint: '112 = Feuerwehr/Rettung, 110 = ...', exp: '110 ist der Notruf der Polizei, 112 der von Feuerwehr und Rettungsdienst.' },
  { minGrade: 3, diff: 'medium', prompt: 'In welche Richtung zeigt die rote Nadel eines Kompasses immer?', correct: 'Norden', wrongs: ['Süden', 'Osten', 'Westen'], hint: 'Merksatz: Nie Ohne Seife Waschen!', exp: 'Die Magnetnadel richtet sich am Erdmagnetfeld Richtung Norden aus.' },
  { minGrade: 3, diff: 'medium', prompt: 'Welches Material leitet elektrischen Strom im Experiment?', correct: 'Eisennagel (Metall)', wrongs: ['Holzstück', 'Radiergummi', 'Plastiklöffel'], hint: 'Metalle sind gute elektrische Leiter!', exp: 'Metalle wie Eisen, Kupfer und Aluminium leiten Strom.' },
  { minGrade: 3, diff: 'hard', prompt: 'Wie heißt der Vorgang, wenn flüssiges Wasser durch Sonnenwärme zu unsichtbarem Wasserdampf wird?', correct: 'Verdunsten', wrongs: ['Schmelzen', 'Gefrieren', 'Kondensieren'], hint: 'Im Wasserkreislauf steigt Dampf nach oben zu den Wolken!', exp: 'Durch Wärme verdunstet Wasser; kühlt es oben ab, kondensiert es zu Wolken.' },
  { minGrade: 3, diff: 'hard', prompt: 'Welcher Planet ist der nächste Nachbar unserer Sonne?', correct: 'Merkur', wrongs: ['Mars', 'Jupiter', 'Neptun'], hint: 'Mein Vater Erklärt Mir Jeden Sonntag Unsere Nachbarplaneten!', exp: 'Merkur kreist als innerster Planet am nächsten um die Sonne.' },
  { minGrade: 1, diff: 'easy', prompt: 'Welche Farbe hat die Ampel für Fußgänger, wenn man sicher über die Straße gehen darf?', correct: 'Grün', wrongs: ['Rot', 'Blau', 'Lila'], hint: 'Bei Rot bleib stehen, bei ... darfst du gehen!', exp: 'Grün bedeutet: Straße frei – trotzdem kurz nach links und rechts schauen!' },
  { minGrade: 1, diff: 'easy', prompt: 'Welche Jahreszeit ist meistens die kälteste mit Schnee und Eis?', correct: 'Winter', wrongs: ['Sommer', 'Frühling', 'Herbst'], hint: 'Dezember, Januar und Februar!', exp: 'Im Winter sind die Tage am kürzesten und es ist am kältesten.' },
  { minGrade: 1, diff: 'easy', prompt: 'Wie viele Tage hat eine Woche?', correct: '7 Tage', wrongs: ['5 Tage', '10 Tage', '12 Tage'], hint: 'Montag bis Sonntag!', exp: 'Eine Woche hat genau 7 Tage.' },
  { minGrade: 2, diff: 'easy', prompt: 'Welches Tier legt Eier und kann fliegen?', correct: 'Amsel (Vogel)', wrongs: ['Katze', 'Maus', 'Igel'], hint: 'Hat Federn und einen Schnabel!', exp: 'Vögel wie die Amsel legen Eier und haben Federn zum Fliegen.' },
  { minGrade: 2, diff: 'medium', prompt: 'Warum sollen wir Papier, Glas und Verpackungen getrennt im Müll entsorgen?', correct: 'Damit wertvolle Rohstoffe recycelt (wiederverwertet) werden können', wrongs: ['Damit der Müll schwerer wird', 'Damit es schneller regnet', 'Damit die Mülltonnen bunt aussehen'], hint: 'Recycling schützt Umwelt und Ressourcen!', exp: 'Aus Altpapier entsteht neues Papier, aus Altglas neue Flaschen.' },
  { minGrade: 2, diff: 'medium', prompt: 'Welcher Pflanzenteil nimmt Wasser und Mineralstoffe aus der Erde auf?', correct: 'Die Wurzel', wrongs: ['Die Blüte', 'Das Blatt', 'Die Frucht'], hint: 'Sie wächst tief unter der Erde!', exp: 'Wurzeln verankern die Pflanze und saugen Wasser und Nährstoffe aus dem Boden.' },
  { minGrade: 3, diff: 'easy', prompt: 'Welche Notrufnummer gilt in ganz Europa für Feuerwehr und Rettungsdienst?', correct: '112', wrongs: ['110', '115', '123'], hint: '110 = Polizei, 112 = Feuerwehr & Krankenwagen!', exp: 'Unter 112 erreicht man europaweit kostenlos Feuerwehr und Notarzt.' },
  { minGrade: 3, diff: 'medium', prompt: 'Was brauchst du beim Fahrradfahren unbedingt für deine Sicherheit, falls du einmal stürzt?', correct: 'Einen gut sitzenden Fahrradhelm', wrongs: ['Eine Sonnenbrille', 'Kopfhörer mit lauter Musik', 'Einen Regenschirm in der Hand'], hint: 'Er schützt deinen Kopf!', exp: 'Ein richtig eingestellter Helm schützt den Kopf vor schweren Verletzungen.' },
  { minGrade: 3, diff: 'medium', prompt: 'Welche drei Dinge braucht ein Feuer unbedingt, damit es brennen kann (Verbrennungsdreieck)?', correct: 'Brennstoff, Sauerstoff und Zündtemperatur (Wärme)', wrongs: ['Wasser, Sand und Eis', 'Licht, Wind und Schatten', 'Metall, Plastik und Glas'], hint: 'Fehlt eines dieser drei Dinge, geht das Feuer aus!', exp: 'Ohne Brennstoff, Sauerstoff oder genügend Wärme erlischt jedes Feuer.' },
  { minGrade: 3, diff: 'medium', prompt: 'Welche Vorfahrtsregel gilt an einer Kreuzung ohne Ampel und ohne Verkehrsschilder?', correct: 'Rechts vor links', wrongs: ['Links vor rechts', 'Das größte Auto fährt zuerst', 'Wer am schnellsten fährt, hat Vorfahrt'], hint: 'Schau immer zuerst nach rechts!', exp: 'Ohne Schilder und Ampeln gilt im Straßenverkehr stets „Rechts vor links“.' },
  { minGrade: 4, diff: 'medium', prompt: 'Wie viele Bundesländer hat Deutschland insgesamt?', correct: '16 Bundesländer', wrongs: ['12 Bundesländer', '14 Bundesländer', '20 Bundesländer'], hint: 'Dazu gehören auch die drei Stadtstaaten Berlin, Hamburg und Bremen!', exp: 'Deutschland besteht aus genau 16 Bundesländern.' },
  { minGrade: 4, diff: 'hard', prompt: 'Wie heißt die Hauptstadt von Deutschland?', correct: 'Berlin', wrongs: ['München', 'Hamburg', 'Frankfurt am Main'], hint: 'Hier steht das Brandenburger Tor und der Reichstag!', exp: 'Berlin ist die Hauptstadt und zugleich das bevölkerungsreichste Bundesland Deutschlands.' },
  { minGrade: 4, diff: 'hard', prompt: 'Wie lange braucht die Erde für eine vollständige Umdrehung um ihre eigene Achse?', correct: 'Etwa 24 Stunden (1 Tag)', wrongs: ['365 Tage (1 Jahr)', '7 Tage (1 Woche)', '1 Stunde'], hint: 'Dadurch entstehen Tag und Nacht!', exp: 'Die Erdrotation dauert 24 Stunden; der Umlauf um die Sonne dauert 1 Jahr (365 Tage).' },
];

const PLANETS_ORDER = ['Merkur', 'Venus', 'Erde', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptun'];

export function generateSachunterrichtQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  let attempts = 0;
  const add = makeFreshAdder(out, recentKeys, () => attempts > 24);

  const eligible = shuffle(SACH_BANK.filter((x) => x.minGrade <= grade));
  const bankLimit = Math.min(10, Math.max(4, Math.floor(count * 0.55)));
  let bankAdded = 0;
  for (const item of eligible) {
    if (bankAdded >= bankLimit) break;
    if (
      add({
        id: uid('sach_c'),
        subjectId: 'sachunterricht',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: item.prompt,
        options: shuffle([item.correct, ...item.wrongs]),
        correctAnswer: item.correct,
        hint: item.hint,
        explanation: item.exp,
      })
    ) {
      bankAdded++;
    }
  }

  // Parametric Month Ordering & Planet Ordering & Senses Matching
  const months = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  while (out.length < count && attempts < 36) {
    attempts++;
    const v = randInt(0, 3);
    if (v === 0) {
      const startIdx = randInt(0, 8);
      const four = months.slice(startIdx, startIdx + 4);
      add({
        id: uid('sach_mo'),
        subjectId: 'sachunterricht',
        topicId,
        difficulty,
        kind: 'order',
        prompt: `Bringe diese 4 Monate in die richtige Reihenfolge (beginne mit ${four[0]})!`,
        orderTokens: four,
        correctAnswer: four.join(' '),
        hint: `Es startet mit ${four[0]} und endet mit ${four[3]}!`,
        explanation: `Reihenfolge: ${four.join(' → ')}.`,
      });
    } else if (v === 1 && grade >= 3) {
      const start = randInt(0, 4);
      const four = PLANETS_ORDER.slice(start, start + 4);
      add({
        id: uid('sach_pl'),
        subjectId: 'sachunterricht',
        topicId,
        difficulty,
        kind: 'order',
        prompt: `Ordne diese 4 Planeten von innen (sonnennah) nach außen!`,
        orderTokens: four,
        correctAnswer: four.join(' '),
        hint: 'Merksatz: Mein Vater Erklärt Mir Jeden Sonntag Unsere Nachbarplaneten!',
        explanation: `Von der Sonne aus gesehen: ${four.join(' → ')}.`,
      });
    } else if (v === 2) {
      const pairs: MatchPair[] = [
        { left: 'Auge', right: 'Sehen' },
        { left: 'Ohr', right: 'Hören' },
        { left: 'Nase', right: 'Riechen' },
        { left: 'Zunge', right: 'Schmecken' },
        { left: 'Haut', right: 'Fühlen & Tasten' },
      ];
      const trio = shuffle(pairs).slice(0, 3);
      add({
        id: uid('sach_sen'),
        subjectId: 'sachunterricht',
        topicId,
        difficulty,
        kind: 'match',
        prompt: `Verbinde jedes Sinnesorgan mit dem passenden Sinn (${trio.map((t) => t.left).join(', ')})!`,
        matchPairs: trio,
        correctAnswer: 'matched',
        hint: 'Wofür brauchen wir dieses Sinnesorgan?',
        explanation: trio.map((t) => `${t.left} → ${t.right}`).join(' · '),
      });
    } else {
      const mIdx = randInt(0, 10);
      add({
        id: uid('sach_mn'),
        subjectId: 'sachunterricht',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Welcher Monat folgt direkt auf den ${months[mIdx]}?`,
        options: shuffle([months[mIdx + 1], ...pickWrongStrings(months, months[mIdx + 1])]),
        correctAnswer: months[mIdx + 1],
        hint: 'Zähle die Monate des Jahres der Reihe nach auf!',
        explanation: `Nach dem ${months[mIdx]} kommt immer der ${months[mIdx + 1]}.`,
      });
    }
  }

  return out;
}

// ============================================================================
// 7. RELIGION & ETHIK (KLASSE 1–10) — WELTRELIGIONEN, WERTE & PHILOSOPHIE
// ============================================================================

interface WorldReligion {
  name: string;
  book: string;
  house: string;
  festival: string;
  symbol: string;
}

const WORLD_RELIGIONS: WorldReligion[] = [
  { name: 'Christentum', book: 'Bibel', house: 'Kirche', festival: 'Weihnachten & Ostern', symbol: 'Kreuz' },
  { name: 'Judentum', book: 'Tora (Tanach)', house: 'Synagoge', festival: 'Chanukka & Pessach', symbol: 'Davidstern & Menora' },
  { name: 'Islam', book: 'Koran', house: 'Moschee', festival: 'Ramadan & Zuckerfest', symbol: 'Halbmond' },
  { name: 'Buddhismus', book: 'Tipitaka (Dreikorb)', house: 'Tempel / Pagode', festival: 'Vesakh', symbol: 'Rad der Lehre (Dharma)' },
  { name: 'Hinduismus', book: 'Veden & Bhagavad Gita', house: 'Mandir (Tempel)', festival: 'Diwali (Lichterfest)', symbol: 'Om-Zeichen' },
];

const ETHICS_BANK: Array<{ minGrade: number; diff: DifficultyTier; prompt: string; correct: string; wrongs: string[]; hint: string; exp: string }> = [
  { minGrade: 1, diff: 'easy', prompt: 'Woran erinnert das Martinsfest am 11. November?', correct: 'An das Teilen und Helfen (St. Martin teilte seinen Mantel)', wrongs: ['An das Ende der Sommerferien', 'An den ersten Schneemann', 'An einen Wettlauf'], hint: 'Laternenumzug und geteilter Mantel!', exp: 'Martin von Tours teilte seinen Mantel mit einem frierenden Bettler – ein Vorbild für Nächstenliebe.' },
  { minGrade: 1, diff: 'easy', prompt: 'Was bedeutet „Zivilcourage“ im Alltag oder auf dem Schulhof?', correct: 'Mutig eingreifen oder Hilfe holen, wenn jemand ungerecht behandelt wird', wrongs: ['Immer wegschauen', 'Laut über andere lachen', 'Geheimnisse verraten'], hint: 'Mut für andere zeigen!', exp: 'Zivilcourage bedeutet, für Schwächere einzustehen und nicht wegzusehen.' },
  { minGrade: 1, diff: 'medium', prompt: 'Wofür steht das Gleichnis vom Barmherzigen Samariter?', correct: 'Nächstenliebe gilt allen Menschen in Not – egal woher sie kommen', wrongs: ['Nur Freunde verdienen Hilfe', 'Man soll niemals reisen', 'Geld ist das Wichtigste'], hint: 'Ausgerechnet ein Fremder half dem verletzten Reisenden!', exp: 'Das Gleichnis lehrt tätige Hilfsbereitschaft ohne Vorurteile.' },
  { minGrade: 5, diff: 'easy', prompt: 'Welche drei Religionen nennt man „abrahamitische Religionen“?', correct: 'Judentum, Christentum und Islam', wrongs: ['Buddhismus, Hinduismus und Shinto', 'Judentum, Buddhismus und Daoismus', 'Christentum, Hinduismus und Konfuzianismus'], hint: 'Alle drei berufen sich auf den Stammvater Abraham!', exp: 'Judentum, Christentum und Islam sind monotheistische, abrahamitische Religionen.' },
  { minGrade: 5, diff: 'medium', prompt: 'Was bedeutet „Monotheismus“?', correct: 'Der Glaube an einen einzigen Gott', wrongs: ['Der Glaube an viele verschiedene Götter', 'Der Verzicht auf jede Religion', 'Die Verehrung von Naturgeistern'], hint: 'Griechisch „monos“ = eins, „theos“ = Gott!', exp: 'Monotheistische Religionen (z. B. Judentum, Christentum, Islam) glauben an einen Gott.' },
  { minGrade: 5, diff: 'medium', prompt: 'Welche Grundhaltung beschreibt „Toleranz“ im Zusammenleben?', correct: 'Andere Überzeugungen und Lebensweisen respektieren, solange sie niemandem schaden', wrongs: ['Alles gut finden, auch Gewalt', 'Nur die eigene Meinung zulassen', 'Niemals mit anderen sprechen'], hint: 'Respekt vor Vielfalt!', exp: 'Toleranz bedeutet Achtung vor Andersdenkenden auf Basis der Menschenrechte.' },
  { minGrade: 7, diff: 'medium', prompt: 'Welche Ethik bewertet eine Handlung nach ihren Folgen („größtmögliches Glück der größtmöglichen Zahl“)?', correct: 'Utilitarismus', wrongs: ['Pflichtethik (Kant)', 'Nihilismus', 'Fatalismus'], hint: 'Lateinisch „utilis“ = nützlich (Jeremy Bentham / John Stuart Mill)!', exp: 'Der Utilitarismus ist eine folgenorientierte Ethik.' },
  { minGrade: 7, diff: 'hard', prompt: 'Worin liegt der Kern von Immanuel Kants Pflichtethik (Deontologie)?', correct: 'Eine Handlung ist moralisch gut, wenn ihre Grundregel (Maxime) als allgemeines Gesetz für alle gelten könnte', wrongs: ['Nur das eigene Vergnügen zählt', 'Die Mehrheit darf Minderheiten opfern', 'Regeln gelten nur für andere'], hint: 'Der Kategorische Imperativ!', exp: 'Kant prüft die Verallgemeinerbarkeit der Handlungsabsicht (und verbietet, Menschen bloß als Mittel zu benutzen).' },
  { minGrade: 7, diff: 'hard', prompt: 'Wie heißt der wichtige jüdische Ruhetag, der am Freitagabend beginnt?', correct: 'Schabbat', wrongs: ['Ramadan', 'Advent', 'Diwali'], hint: 'Der siebte Tag der Woche als Tag der Ruhe und Familie!', exp: 'Am Schabbat ruht im Judentum die Arbeit von Freitagabend bis Samstagabend.' },
  { minGrade: 7, diff: 'hard', prompt: 'Was sind die „Fünf Säulen des Islam“?', correct: 'Glaubensbekenntnis, Gebet, Almosen (Zakat), Fasten im Ramadan und Pilgerfahrt (Hadsch)', wrongs: ['Die fünf Bücher Mose', 'Fünf weltweite Tempel', 'Fünf Jahreszeiten'], hint: 'Die fünf religiösen Grundpflichten im Islam!', exp: 'Die Fünf Säulen bilden das Fundament der islamischen Glaubenspraxis.' },
  { minGrade: 8, diff: 'hard', prompt: 'Was bezeichnet man in der Ethik als „moralisches Dilemma“?', correct: 'Eine Konfliktsituation, in der zwei wichtige moralische Werte miteinander kollidieren', wrongs: ['Eine einfache Rechenaufgabe', 'Eine klare Straftat ohne Ausweg', 'Ein Missverständnis beim Lesen'], hint: 'Egal wie man entscheidet – ein wichtiger Wert wird verletzt!', exp: 'In einem moralischen Dilemma müssen Werte (z. B. Ehrlichkeit vs. Schutz eines Menschen) sorgfältig abgewogen werden.' },
  { minGrade: 1, diff: 'easy', prompt: 'Was besagt die berühmte „Goldene Regel“, die in fast allen Religionen und Kulturen vorkommt?', correct: 'Behandle andere so, wie du selbst behandelt werden möchtest', wrongs: ['Wer am lautesten ruft, hat immer recht', 'Teile niemals deine Sachen', 'Sammle möglichst viel Gold'], hint: 'Einfühlungsvermögen und gegenseitiger Respekt!', exp: 'Die Goldene Regel bildet weltweit eine gemeinsame Grundlage für faires Zusammenleben.' },
  { minGrade: 1, diff: 'easy', prompt: 'Was feiern Christen am Osterfest?', correct: 'Die Auferstehung Jesu (Fest der Hoffnung und des neuen Lebens)', wrongs: ['Die Geburt Jesu im Stall', 'Das Ende des Winterschlafs', 'Den Beginn des neuen Schuljahres'], hint: 'Im Frühling – nach Karfreitag folgt Ostersonntag!', exp: 'Ostern ist das höchste christliche Fest und feiert die Auferstehung Jesu.' },
  { minGrade: 2, diff: 'easy', prompt: 'Was bedeutet „Empathie“ im Umgang mit anderen Menschen?', correct: 'Sich in die Gefühle und Sichtweise eines anderen Menschen hineinversetzen können', wrongs: ['Immer genau dasselbe anziehen', 'Niemals traurig sein', 'Schneller laufen als andere'], hint: 'Mitgefühl zeigen!', exp: 'Empathie hilft uns zu verstehen, wie es anderen geht, und respektvoll zu handeln.' },
  { minGrade: 3, diff: 'medium', prompt: 'Was bedeutet der Begriff „Nächstenliebe“?', correct: 'Mitmenschen in Not freundlich, respektvoll und hilfsbereit zu begegnen', wrongs: ['Nur seine Nachbarn links und rechts zu grüßen', 'Nur an sich selbst zu denken', 'Alle Gesetze zu ignorieren'], hint: 'Liebe deinen Nächsten wie dich selbst!', exp: 'Nächstenliebe meint tätige Hilfsbereitschaft gegenüber allen Mitmenschen.' },
  { minGrade: 5, diff: 'medium', prompt: 'Was ist der Unterschied zwischen „Polytheismus“ und „Monotheismus“?', correct: 'Polytheismus verehrt viele Götter, Monotheismus glaubt an einen einzigen Gott', wrongs: ['Polytheismus gibt es nur in Europa', 'Monotheismus bedeutet Glaube an drei Götter', 'Beide Begriffe bedeuten exakt dasselbe'], hint: 'Griechisch „poly“ = viel, „mono“ = eins!', exp: 'Antike Griechen und Römer waren polytheistisch; Judentum, Christentum und Islam sind monotheistisch.' },
  { minGrade: 6, diff: 'medium', prompt: 'Was versteht man im Buddhismus und Hinduismus unter „Karma“?', correct: 'Das Prinzip von Ursache und Wirkung: Gute oder schlechte Taten prägen die eigene Zukunft', wrongs: ['Ein heiliges Gebäude', 'Einen bestimmten Feiertag im Dezember', 'Eine Musikrichtung'], hint: 'Jede bewusste Handlung hat Folgen!', exp: 'Nach der Karma-Lehre wirken die eigenen Taten und Absichten auf das weitere Leben zurück.' },
  { minGrade: 7, diff: 'medium', prompt: 'Was sind „Vorurteile“ und warum sind sie im Zusammenleben problematisch?', correct: 'Vorgefasste, ungeprüfte Urteile über Gruppen, die zu Ausgrenzung und Ungerechtigkeit führen können', wrongs: ['Wissenschaftlich bewiesene Gesetze', 'Freundliche Komplimente', 'Regeln im Sportverein'], hint: 'Über jemanden urteilen, bevor man ihn wirklich kennt!', exp: 'Vorurteile verallgemeinern und verhindern eine faire Begegnung auf Augenhöhe.' },
  { minGrade: 8, diff: 'hard', prompt: 'Wofür steht der Begriff „Gewissensfreiheit“?', correct: 'Das Recht jedes Menschen, nach seinen eigenen moralischen und religiösen Überzeugungen zu denken und zu handeln (im Rahmen der Rechte anderer)', wrongs: ['Die Erlaubnis, alle Gesetze zu brechen', 'Die Pflicht, genau einer Weltanschauung zu folgen', 'Das Verbot, eine Meinung zu äußern'], hint: 'Verankert in Artikel 4 des Grundgesetzes!', exp: 'Artikel 4 GG schützt Glaubens-, Gewissens- und Weltanschauungsfreiheit.' },
  { minGrade: 9, diff: 'hard', prompt: 'Was bedeutet „Menschenwürde“ im philosophischen Sinne nach Immanuel Kant?', correct: 'Jeder Mensch besitzt einen unbedingten Eigenwert und darf niemals bloß als Mittel zum Zweck benutzt werden', wrongs: ['Der Wert eines Menschen hängt von seinem Einkommen ab', 'Nur Erwachsene besitzen Menschenwürde', 'Würde lässt sich durch Leistung verdienen oder verlieren'], hint: '„Einen Preis haben Dinge – Würde hat der Mensch“!', exp: 'Kant begründet die unveräußerliche Würde jedes Menschen mit seiner Vernunft und Autonomie.' },
];

export function generateReligionQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  let attempts = 0;
  const add = makeFreshAdder(out, recentKeys, () => attempts > 28);

  const bankLimit = Math.min(8, Math.max(3, Math.floor(count * 0.45)));
  let bankAdded = 0;
  for (const item of shuffle(ETHICS_BANK.filter((x) => x.minGrade <= grade))) {
    if (bankAdded >= bankLimit) break;
    if (
      add({
        id: uid('rel_e'),
        subjectId: 'religion',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: item.prompt,
        options: shuffle([item.correct, ...item.wrongs]),
        correctAnswer: item.correct,
        hint: item.hint,
        explanation: item.exp,
      })
    ) {
      bankAdded++;
    }
  }

  const religionsAvail = grade <= 4 ? WORLD_RELIGIONS.slice(0, 3) : WORLD_RELIGIONS;
  while (out.length < count && attempts < 40) {
    attempts++;
    const v = randInt(0, 4);
    const rel = pick(religionsAvail);

    if (v === 0) {
      add({
        id: uid('rel_house'),
        subjectId: 'religion',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Wie heißt das Gotteshaus im ${rel.name}?`,
        options: shuffle([rel.house, ...pickWrongStrings(WORLD_RELIGIONS.map((r) => r.house), rel.house)]),
        correctAnswer: rel.house,
        hint: `Jede Weltreligion hat ihren eigenen Ort zum Beten und Feiern.`,
        explanation: `Das Gotteshaus im ${rel.name} ist: ${rel.house}.`,
      });
    } else if (v === 1) {
      add({
        id: uid('rel_book'),
        subjectId: 'religion',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Wie heißt die zentrale heilige Schrift im ${rel.name}?`,
        options: shuffle([rel.book, ...pickWrongStrings(WORLD_RELIGIONS.map((r) => r.book), rel.book)]),
        correctAnswer: rel.book,
        hint: `In dieser Schrift sind die wichtigsten Lehren des ${rel.name} festgehalten.`,
        explanation: `Die heilige Schrift im ${rel.name} ist: ${rel.book}.`,
      });
    } else if (v === 2) {
      add({
        id: uid('rel_fest'),
        subjectId: 'religion',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Welche bekannten Feste gehören zum ${rel.name}?`,
        options: shuffle([rel.festival, ...pickWrongStrings(WORLD_RELIGIONS.map((r) => r.festival), rel.festival)]),
        correctAnswer: rel.festival,
        hint: `Denke an die großen Feiertage der Weltreligionen!`,
        explanation: `${rel.festival} werden im ${rel.name} gefeiert.`,
      });
    } else if (v === 3) {
      add({
        id: uid('rel_sym'),
        subjectId: 'religion',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Welches religiöse Symbol ist typisch für den/das ${rel.name}?`,
        options: shuffle([rel.symbol, ...pickWrongStrings(WORLD_RELIGIONS.map((r) => r.symbol), rel.symbol)]),
        correctAnswer: rel.symbol,
        hint: `Ein bekanntes Erkennungszeichen dieser Weltreligion!`,
        explanation: `${rel.symbol} ist das zentrale Symbol für ${rel.name}.`,
      });
    } else {
      const trio = shuffle(religionsAvail).slice(0, 3);
      const askHouse = Math.random() < 0.5;
      add({
        id: uid('rel_m'),
        subjectId: 'religion',
        topicId,
        difficulty,
        kind: 'match',
        prompt: askHouse
          ? `Ordne die Weltreligionen ihren Gotteshäusern zu (${trio.map((t) => t.name).join(', ')})!`
          : `Ordne die Weltreligionen ihren Symbolen zu (${trio.map((t) => t.name).join(', ')})!`,
        matchPairs: trio.map((t) => ({ left: t.name, right: askHouse ? t.house : t.symbol })),
        correctAnswer: 'matched',
        hint: 'Verbinde links die Religion mit dem passenden Begriff rechts.',
        explanation: trio.map((t) => `${t.name} → ${askHouse ? t.house : t.symbol}`).join(' · '),
      });
    }
  }

  return out;
}

// ============================================================================
// UNIFIED DISPATCHER FOR ALL 12 SUBJECTS ACROSS GRADES 1–10!
// ============================================================================

export function generateProceduralQuestionsForSubject(
  grade: number,
  subjectId: SubjectId,
  topicId: string,
  difficulty: DifficultyTier,
  count = 18,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const g = Math.min(10, Math.max(1, Math.round(grade || 4)));
  switch (subjectId) {
    case 'mathe':
      return generateRichMathQuestions(g, topicId, difficulty, count, recentKeys);
    case 'informatik':
      return generateInformatikQuestions(g, topicId, difficulty, count, recentKeys);
    case 'physik':
      return generatePhysikQuestions(g, topicId, difficulty, count, recentKeys);
    case 'chemie':
      return generateChemieQuestions(g, topicId, difficulty, count, recentKeys);
    case 'biologie':
      return generateBiologieQuestions(g, topicId, difficulty, count, recentKeys);
    case 'deutsch':
      return generateDeutschQuestions(g, topicId, difficulty, count, recentKeys);
    case 'englisch':
      return generateEnglischQuestions(g, topicId, difficulty, count, recentKeys);
    case 'geschichte':
      return generateGeschichteQuestions(g, topicId, difficulty, count, recentKeys);
    case 'geografie':
      return generateGeografieQuestions(g, topicId, difficulty, count, recentKeys);
    case 'politik':
      return generatePolitikQuestions(g, topicId, difficulty, count, recentKeys);
    case 'sachunterricht':
      return generateSachunterrichtQuestions(g, topicId, difficulty, count, recentKeys);
    case 'religion':
      return generateReligionQuestions(g, topicId, difficulty, count, recentKeys);
    default:
      return [];
  }
}
