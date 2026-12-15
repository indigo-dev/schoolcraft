import { DifficultyTier, MatchPair, QuizQuestion, SubjectId } from '../types';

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

function uniqueNumberDistractors(correct: number, deltas: number[], allowNegative = false): string[] {
  const set = new Set<string>([String(correct)]);
  for (const d of shuffle(deltas)) {
    if (set.size >= 4) break;
    const cand = correct + d;
    if (!allowNegative && cand < 0) continue;
    set.add(String(cand));
  }
  let bump = 1;
  while (set.size < 4) {
    const cand = correct + bump;
    if (allowNegative || cand >= 0) set.add(String(cand));
    bump = bump > 0 ? -bump : -bump + 1;
  }
  return shuffle(Array.from(set));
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
  recentKeys?: Set<string>
): (q: QuizQuestion, allowRecentFallback?: boolean) => boolean {
  const used = new Set<string>();
  return (q: QuizQuestion, allowRecentFallback = false): boolean => {
    const key = normalizePromptKey(q);
    if (used.has(key)) return false;
    if (!allowRecentFallback && recentKeys && recentKeys.has(key)) return false;
    used.add(key);
    out.push(q);
    return true;
  };
}

// ============================================================================
// 1. INFORMATIK (KLASSE 7–10) — MASSIVE PARAMETRIC + CONCEPT GENERATOR
// ============================================================================

interface ConceptCard {
  minGrade: number;
  difficulty: DifficultyTier;
  prompt: string;
  correct: string;
  wrongs: string[];
  hint: string;
  explanation: string;
}

const INFORMATIK_CONCEPTS: ConceptCard[] = [
  // Easy (Kl. 7–10)
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welche Komponente ist das „Rechenzentrum“ eines Computers und führt Befehle aus?',
    correct: 'CPU (Prozessor)',
    wrongs: ['Monitor', 'Netzteil', 'Maus'],
    hint: 'Central Processing Unit – das Gehirn des Rechners.',
    explanation: 'Die CPU (Central Processing Unit) verarbeitet alle Rechen- und Steuerbefehle.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Was passiert mit Daten im Arbeitsspeicher (RAM), wenn der Computer ausgeschaltet wird?',
    correct: 'Sie gehen verloren (flüchtiger Speicher)',
    wrongs: ['Sie werden dauerhaft auf der SSD gespeichert', 'Sie werden automatisch ausgedruckt', 'Sie verdoppeln sich'],
    hint: 'RAM ist schnell, aber braucht dauerhaft Strom.',
    explanation: 'RAM ist ein flüchtiger Speicher – ohne Strom werden seine Inhalte gelöscht.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welches Gerät ist ein reines Eingabegerät?',
    correct: 'Tastatur',
    wrongs: ['Drucker', 'Lautsprecher', 'Beamer'],
    hint: 'Womit gibst du Daten IN den Computer hinein?',
    explanation: 'Über die Tastatur gelangen Zeichen als Eingabe in den Computer (EVA-Prinzip).',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welches Gerät ist ein reines Ausgabegerät?',
    correct: 'Beamer (Projektor)',
    wrongs: ['Mikrofon', 'Scanner', 'Webcam'],
    hint: 'Welches Gerät gibt Informationen an den Menschen aus?',
    explanation: 'Ein Beamer gibt Bildsignale nach außen aus.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Wie viele verschiedene Zustände kann ein einzelnes Bit speichern?',
    correct: '2 (0 oder 1)',
    wrongs: ['8 (0 bis 7)', '10 (0 bis 9)', '256'],
    hint: 'Strom aus = 0, Strom an = 1.',
    explanation: 'Ein Bit („Binary Digit“) kennt genau zwei Zustände: 0 und 1.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Aus wie vielen Bits besteht genau 1 Byte?',
    correct: '8 Bit',
    wrongs: ['4 Bit', '10 Bit', '16 Bit'],
    hint: 'Eine Zweierpotenz knapp unter 10.',
    explanation: '1 Byte besteht aus genau 8 Bit und kann 256 verschiedene Werte darstellen.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Wofür steht die Abkürzung „HTML“ im Web?',
    correct: 'Hypertext Markup Language',
    wrongs: ['High Transfer Machine Logic', 'Hardware Terminal Memory Link', 'Home Text Media Loader'],
    hint: 'Es ist die Auszeichnungssprache (Markup Language) für Webseiten.',
    explanation: 'HTML (Hypertext Markup Language) beschreibt die Struktur von Webseiten.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welcher HTML-Tag erzeugt die größte Überschrift auf einer Webseite?',
    correct: '<h1>',
    wrongs: ['<h6>', '<p>', '<title>'],
    hint: 'Heading Nummer 1!',
    explanation: '<h1> definiert die Hauptüberschrift der obersten Ebene, <h6> ist die kleinste.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welche Sprache legt im Web das Aussehen (Farben, Schriftarten, Abstände) fest?',
    correct: 'CSS',
    wrongs: ['SQL', 'CSV', 'DNS'],
    hint: 'Cascading Style Sheets!',
    explanation: 'CSS gestaltet die Darstellung von HTML-Dokumenten.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Was ist ein Algorithmus in der Informatik?',
    correct: 'Eine eindeutige, schrittweise Handlungsvorschrift zur Lösung eines Problems',
    wrongs: ['Ein besonders schnelles Netzwerkkabel', 'Ein Computervirus im Browser', 'Eine Festplatte ohne bewegliche Teile'],
    hint: 'Wie ein genaues Kochrezept mit klaren Schritten!',
    explanation: 'Ein Algorithmus löst eine Aufgabe durch endlich viele eindeutige Einzelschritte.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welche Eigenschaft macht ein Passwort besonders sicher?',
    correct: 'Lang (mind. 12 Zeichen) mit Groß-/Kleinbuchstaben, Zahlen und Sonderzeichen',
    wrongs: ['Das eigene Geburtsdatum als Zahlenfolge', 'Ein einzelnes kurzes deutsches Wort', 'Überall genau dasselbe Passwort'],
    hint: 'Je länger und vielfältiger, desto schwerer zu erraten.',
    explanation: 'Lange, zufällige Kombinationen schützen effektiv vor Brute-Force-Angriffen.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Was versteht man unter „Phishing“?',
    correct: 'Betrügerische Nachrichten, um Passwörter oder Bankdaten zu stehlen',
    wrongs: ['Das schnelle Laden großer Dateien', 'Das Komprimieren von Fotos', 'Das Prüfen von Netzwerkkabeln'],
    hint: 'Angreifer „angeln“ nach geheimen Zugangsdaten!',
    explanation: 'Beim Phishing täuschen Betrüger echte Webseiten oder E-Mails vor, um Daten abzugreifen.',
  },
  // Medium (Kl. 7–10)
  {
    minGrade: 7,
    difficulty: 'medium',
    prompt: 'Welche Aufgabe hat das DNS (Domain Name System) im Internet?',
    correct: 'Es übersetzt Domainnamen (z. B. schule.de) in IP-Adressen',
    wrongs: ['Es verschlüsselt E-Mails mit Passwörtern', 'Es speichert alle Bilder einer Webseite', 'Es verstärkt das WLAN-Signal'],
    hint: 'Das „Telefonbuch“ des Internets!',
    explanation: 'DNS löst menschenlesbare Namen in numerische IP-Adressen auf.',
  },
  {
    minGrade: 7,
    difficulty: 'medium',
    prompt: 'Worin unterscheidet sich HTTPS von HTTP?',
    correct: 'HTTPS überträgt Daten verschlüsselt (über TLS)',
    wrongs: ['HTTPS funktioniert nur ohne Internet', 'HTTPS überträgt ausschließlich Bilder', 'HTTPS benötigt keine IP-Adresse'],
    hint: 'Das „S“ steht für „Secure“ (sicher)!',
    explanation: 'HTTPS schützt die Verbindung zwischen Browser und Server per TLS-Verschlüsselung.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Was ist ein Primärschlüssel (Primary Key) in einer relationalen Datenbank?',
    correct: 'Ein Attribut, das jeden Datensatz einer Tabelle eindeutig identifiziert',
    wrongs: ['Das Admin-Passwort des Servers', 'Die erste Überschrift einer HTML-Seite', 'Ein gelöschter Datensatz'],
    hint: 'Z. B. eine eindeutige Schüler-ID, die nie doppelt vorkommt!',
    explanation: 'Ein Primärschlüssel ist eindeutig (UNIQUE) und darf nicht leer (NULL) sein.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welches Datenmodell stellt Entitäten, Attribute und Beziehungen grafisch dar?',
    correct: 'ER-Modell (Entity-Relationship-Modell)',
    wrongs: ['RGB-Farbmodell', 'EVA-Modell', 'ASCII-Tabelle'],
    hint: 'Rechtecke (Entitäten), Ovale (Attribute) und Rauten (Beziehungen)!',
    explanation: 'Mit dem ER-Modell entwirft man die Struktur relationaler Datenbanken.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Was bedeutet der HTTP-Statuscode 404?',
    correct: 'Not Found – die angeforderte Ressource wurde nicht gefunden',
    wrongs: ['OK – Anfrage erfolgreich', 'Server überlastet', 'Weiterleitung auf neue Adresse'],
    hint: 'Der wohl bekannteste Fehlercode im Web!',
    explanation: 'HTTP 404 meldet, dass die angefragte Seite auf dem Server nicht existiert.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welche Schleife prüft ihre Bedingung erst NACH dem ersten Durchlauf (fußgesteuert)?',
    correct: 'do-while-Schleife',
    wrongs: ['while-Schleife', 'for-Schleife', 'if-Verzweigung'],
    hint: 'Sie wird garantiert mindestens einmal ausgeführt.',
    explanation: 'Eine do-while-Schleife führt den Rumpf zuerst aus und prüft die Bedingung am Ende.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welcher Datentyp speichert genau die Wahrheitswerte true oder false?',
    correct: 'Boolean (bool)',
    wrongs: ['Integer (int)', 'Float (double)', 'String'],
    hint: 'Benannt nach dem Mathematiker George Boole.',
    explanation: 'Ein Boolean repräsentiert logische Wahrheitswerte (wahr/falsch).',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welcher Datentyp eignet sich am besten für Kommazahlen wie 3.1415?',
    correct: 'Float / Double (Gleitkommazahl)',
    wrongs: ['Boolean', 'Integer', 'Char'],
    hint: 'Ganze Zahlen sind Integer, Kommazahlen heißen Gleitkommazahlen.',
    explanation: 'Float bzw. Double speichern Zahlen mit Nachkommastellen.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Wie viele Bit lang ist eine klassische IPv4-Adresse (z. B. 192.168.1.1)?',
    correct: '32 Bit (4 Oktette zu je 8 Bit)',
    wrongs: ['8 Bit', '16 Bit', '128 Bit'],
    hint: '4 Zahlen von 0 bis 255 -> 4 × 8 Bit!',
    explanation: 'Eine IPv4-Adresse besteht aus 4 Bytes = 32 Bit (IPv6 hat 128 Bit).',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welcher Zeichencode ordnet den ersten 128 Zeichen (z. B. A = 65) eine 7-Bit-Zahl zu?',
    correct: 'ASCII',
    wrongs: ['JPEG', 'MP3', 'TCP'],
    hint: 'American Standard Code for Information Interchange.',
    explanation: 'ASCII kodiert lateinische Buchstaben, Ziffern und Steuerzeichen als Zahlen von 0 bis 127.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Worin liegt der Hauptvorteil von UTF-8 gegenüber reinem ASCII?',
    correct: 'UTF-8 kann weltweit fast alle Schriftzeichen (Umlaute, Emojis, Kanji) darstellen',
    wrongs: ['UTF-8 benötigt gar keinen Speicherplatz', 'UTF-8 speichert Videos statt Text', 'UTF-8 funktioniert nur auf Druckern'],
    hint: 'Denke an ä, ö, ü, ß und internationale Alphabete!',
    explanation: 'UTF-8 ist rückwärtskompatibel zu ASCII und deckt den gesamten Unicode-Zeichensatz ab.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Was bezeichnet man in der Objektorientierten Programmierung (OOP) als „Klasse“?',
    correct: 'Einen Bauplan für Objekte mit gemeinsamen Attributen und Methoden',
    wrongs: ['Eine einzelne Zahl im Arbeitsspeicher', 'Eine Schleife ohne Abbruchbedingung', 'Einen Fehler beim Kompilieren'],
    hint: 'Aus dem Bauplan „Auto“ können viele konkrete Auto-Objekte erzeugt werden.',
    explanation: 'Eine Klasse definiert Eigenschaften (Attribute) und Verhalten (Methoden) für ihre Instanzen.',
  },
  // Hard (Kl. 8–10)
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Worin besteht der entscheidende Unterschied zwischen symmetrischer und asymmetrischer Verschlüsselung?',
    correct: 'Asymmetrische Verfahren nutzen ein Schlüsselpaar (Public & Private Key), symmetrische denselben Schlüssel',
    wrongs: ['Symmetrische Verfahren brauchen keinen Schlüssel', 'Asymmetrische Verfahren funktionieren nur mit Caesar-Verschiebung', 'Symmetrische Verfahren sind immer langsamer als RSA'],
    hint: 'Denke an öffentliches Vorhängeschloss (Public Key) und privaten Schlüssel!',
    explanation: 'Bei asymmetrischen Verfahren (z. B. RSA) verschlüsselt der Public Key und nur der Private Key kann entschlüsseln.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Warum sollte man Passwörter in einer Datenbank immer als kryptografischen Hash (mit Salt) statt im Klartext speichern?',
    correct: 'Hash-Funktionen sind Einwegfunktionen – selbst bei Datenleck bleibt das Originalpasswort verborgen',
    wrongs: ['Hashes belegen 0 Byte Speicher', 'Hashes lassen sich mit einem Klick zurückrechnen', 'Datenbanken können keine Buchstaben speichern'],
    hint: 'Ein Hash lässt sich nicht einfach umkehren.',
    explanation: 'Ein gesalzener kryptografischer Hash schützt gegen Klartext-Lecks und Rainbow-Tables.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Laufzeitkomplexität hat Bubble Sort im ungünstigsten Fall (Worst Case) bei n Elementen?',
    correct: 'O(n²)',
    wrongs: ['O(1)', 'O(log n)', 'O(n)'],
    hint: 'Zwei ineinander verschachtelte Schleifen über n Elemente!',
    explanation: 'Bubble Sort vergleicht im Worst Case etwa n·(n−1)/2 Paare, also quadratische Laufzeit O(n²).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Laufzeitkomplexität hat der direkte Zugriff auf ein Array-Element per Index a[i]?',
    correct: 'O(1) (konstante Zeit)',
    wrongs: ['O(n)', 'O(n²)', 'O(2^n)'],
    hint: 'Die Speicheradresse wird direkt berechnet: Basis + i · Elementgröße.',
    explanation: 'Arrays erlauben Direktzugriff in konstanter Zeit O(1), unabhängig von der Länge n.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche durchschnittliche Laufzeitkomplexität haben effiziente Sortieralgorithmen wie Merge Sort oder Quicksort?',
    correct: 'O(n · log n)',
    wrongs: ['O(1)', 'O(n³)', 'O(2^n)'],
    hint: 'Teile-und-Herrsche (Divide and Conquer)!',
    explanation: 'Merge Sort teilt die Liste log₂(n)-mal und fügt jeweils n Elemente zusammen → O(n · log n).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welches Prinzip verfolgt ein Stack (Stapel) als abstrakte Datenstruktur?',
    correct: 'LIFO – Last In, First Out',
    wrongs: ['FIFO – First In, First Out', 'Zufälliger Zugriff', 'Sortiert nach Alphabet'],
    hint: 'Wie ein Tellerstapel: Der zuletzt aufgelegte Teller wird zuerst genommen!',
    explanation: 'Ein Stack arbeitet nach dem LIFO-Prinzip (push oben drauf, pop von oben herunter).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welches Prinzip verfolgt eine Queue (Warteschlange) als Datenstruktur?',
    correct: 'FIFO – First In, First Out',
    wrongs: ['LIFO – Last In, First Out', 'Nur das größte Element zuerst', 'Immer von hinten nach vorne'],
    hint: 'Wie an der Supermarktkasse: Wer zuerst da ist, kommt zuerst dran!',
    explanation: 'Eine Warteschlange (Queue) arbeitet streng nach FIFO (First In, First Out).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Was garantiert das Protokoll TCP im Vergleich zu UDP?',
    correct: 'Zuverlässige, geordnete Zustellung aller Pakete mit Empfangsbestätigung',
    wrongs: ['Keine Verbindungsaufnahme, dafür Verlust einzelner Pakete', 'Automatische Bildkompression', 'Direkte Verschlüsselung ohne Zertifikat'],
    hint: 'TCP nutzt den 3-Wege-Handshake und sendet verlorene Pakete erneut.',
    explanation: 'TCP ist verbindungsorientiert und zuverlässig; UDP ist verbindungslos und schneller, aber ungesichert.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Was passiert bei einer fehlenden Abbruchbedingung in einer rekursiven Funktion?',
    correct: 'Endlosrekursion bis zum Stack Overflow (Speicherüberlauf)',
    wrongs: ['Das Programm gibt automatisch 0 zurück', 'Der Computer sortiert die Eingabe', 'Die Funktion wird genau einmal ausgeführt'],
    hint: 'Jeder Aufruf legt einen neuen Rahmen auf den Aufrufstapel (Call Stack)!',
    explanation: 'Ohne Basisfall ruft sich die Funktion unendlich oft auf, bis der Call Stack überläuft.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Was fordert die 1. Normalform (1NF) einer relationalen Datenbanktabelle?',
    correct: 'Jedes Attribut enthält ausschließlich atomare (unteilbare) Werte',
    wrongs: ['Die Tabelle darf maximal 10 Zeilen haben', 'Alle Spalten müssen Zahlen sein', 'Es darf keinen Primärschlüssel geben'],
    hint: 'Nicht „Max, Anna“ zusammen in ein Feld schreiben, sondern einzeln!',
    explanation: 'In der 1. Normalform stehen in jeder Zelle nur einzelne, atomare Werte.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Aussage beschreibt einen deterministischen endlichen Automaten (DEA) korrekt?',
    correct: 'Für jeden Zustand und jedes Eingabezeichen gibt es genau einen eindeutigen Folgezustand',
    wrongs: ['Er besitzt unendlich viele Zustände', 'Er wählt Folgezustände immer zufällig', 'Er kann keine Eingabewörter akzeptieren'],
    hint: '„Deterministisch“ = eindeutig festgelegt!',
    explanation: 'Ein DEA hat endlich viele Zustände und eine eindeutige Übergangsfunktion δ(q, a).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Was bedeutet „Polymorphie“ in der Objektorientierten Programmierung?',
    correct: 'Unterklassen können geerbte Methoden unterschiedlich implementieren und über denselben Typ aufgerufen werden',
    wrongs: ['Variablen dürfen nicht geändert werden', 'Jede Klasse darf nur eine Methode haben', 'Alle Attribute sind öffentlich'],
    hint: 'Griechisch für „Vielgestaltigkeit“!',
    explanation: 'Durch Polymorphie reagieren verschiedene Unterklassen individuell auf denselben Methodenaufruf.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Sicherheitslücke entsteht, wenn Benutzereingaben ungeprüft direkt in SQL-Befehle eingebaut werden?',
    correct: 'SQL-Injection',
    wrongs: ['Buffer-Rendering', 'DNS-Caching', 'Pixel-Shifting'],
    hint: 'Angreifer schleusen eigenen SQL-Code ein – Gegenmittel sind Prepared Statements!',
    explanation: 'Bei SQL-Injection manipulieren Angreifer Datenbankabfragen; parametrisierte Abfragen verhindern dies.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Wie viele Bit umfasst eine IPv6-Adresse?',
    correct: '128 Bit',
    wrongs: ['32 Bit', '64 Bit', '256 Bit'],
    hint: 'Viermal so lang wie IPv4 (32 Bit)!',
    explanation: 'IPv6 nutzt 128 Bit (hexadezimal notiert), um den Adressmangel von IPv4 zu lösen.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welcher Standard-Port gehört zum Protokoll HTTPS?',
    correct: 'Port 443',
    wrongs: ['Port 80', 'Port 21', 'Port 25'],
    hint: 'HTTP nutzt Port 80, verschlüsseltes HTTPS nutzt ...',
    explanation: 'HTTPS läuft standardmäßig auf TCP-Port 443 (HTTP auf 80, SSH auf 22).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Wie lautet das De-Morgan-Gesetz für NOT(A AND B)?',
    correct: '(NOT A) OR (NOT B)',
    wrongs: ['(NOT A) AND (NOT B)', 'A OR B', 'NOT(A OR B)'],
    hint: 'Das Negieren dreht AND zu OR um!',
    explanation: 'Nach De Morgan gilt: ¬(A ∧ B) = ¬A ∨ ¬B und ¬(A ∨ B) = ¬A ∧ ¬B.',
  },
  // Extra Informatics Concepts for rich variety (Kl. 7–10)
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welches Datenformat speichert Daten übersichtlich in Schlüssel-Wert-Paaren mit geschweiften Klammern { }?',
    correct: 'JSON',
    wrongs: ['MP3', 'PNG', 'WAV'],
    hint: 'JavaScript Object Notation – Standard im Web!',
    explanation: 'JSON (JavaScript Object Notation) wird weltweit zum Datenaustausch zwischen Server und App genutzt.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Wofür steht die Abkürzung „URL“ im Browser?',
    correct: 'Uniform Resource Locator (Internetadresse einer Ressource)',
    wrongs: ['Universal RAM Loader', 'User Reset Link', 'Unified Router Line'],
    hint: 'z. B. https://example.org/start',
    explanation: 'Eine URL bezeichnet eindeutig den Standort einer Webseite oder Datei im Internet.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Was ist das Hauptziel von „Phishing“-Angriffen?',
    correct: 'Passwörter oder Bankdaten durch gefälschte E-Mails und Webseiten zu stehlen',
    wrongs: ['Die Bildschirmhelligkeit zu erhöhen', 'Daten schneller zu komprimieren', 'Den Arbeitsspeicher zu vergrößern'],
    hint: 'Angreifer „angeln“ nach deinen geheimen Zugangsdaten!',
    explanation: 'Phishing täuscht seriöse Absender vor, um Opfer zur Eingabe sensibler Daten zu verleiten.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Wofür sorgt eine „Zwei-Faktor-Authentifizierung“ (2FA)?',
    correct: 'Zusätzliche Sicherheit durch einen zweiten Nachweis (z. B. Code auf dem Handy) neben dem Passwort',
    wrongs: ['Dass man zwei verschiedene Browser gleichzeitig öffnen muss', 'Dass Passwörter automatisch kürzer werden', 'Dass Dateien doppelt gespeichert werden'],
    hint: 'Wissen (Passwort) + Besitz (Smartphone/Token)!',
    explanation: 'Selbst wenn das Passwort gestohlen wird, schützt der zweite Faktor das Konto.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welche Dateiendung steht typischerweise für ein verlustfrei gespeichertes Bild mit Transparenz?',
    correct: '.png',
    wrongs: ['.mp4', '.txt', '.exe'],
    hint: 'Portable Network Graphics!',
    explanation: 'PNG komprimiert Bilder verlustfrei und unterstützt transparente Hintergründe.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welchen Zweck hat ein Versionskontrollsystem wie „Git“ in der Softwareentwicklung?',
    correct: 'Änderungen am Quellcode nachvollziehen, zusammenarbeiten und frühere Stände wiederherstellen',
    wrongs: ['Einen Prozessor übertakten', 'Webseiten ohne Internet hosten', 'Passwörter im Klartext verschicken'],
    hint: 'Commits, Branches und Merges!',
    explanation: 'Git protokolliert jede Code-Änderung als Commit und erlaubt paralleles Arbeiten im Team.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Worin unterscheiden sich „Stack“ (Stapel) und „Queue“ (Warteschlange)?',
    correct: 'Stack arbeitet nach LIFO (zuletzt rein, zuerst raus), Queue nach FIFO (zuerst rein, zuerst raus)',
    wrongs: ['Stack speichert nur Buchstaben, Queue nur Zahlen', 'Stack ist langsamer als eine Festplatte', 'Queue hat maximal 3 Elemente'],
    hint: 'Tellerstapel vs. Supermarktkasse!',
    explanation: 'Beim Stack (LIFO) nimmt man das oberste Element; bei der Queue (FIFO) wird das älteste Element zuerst bedient.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Was bedeutet „Open-Source-Software“?',
    correct: 'Der Quellcode ist öffentlich einsehbar und darf unter Lizenzbedingungen geprüft und weiterentwickelt werden',
    wrongs: ['Die Software funktioniert nur ohne Betriebssystem', 'Die Software hat kein Passwort', 'Die Software darf niemals kopiert werden'],
    hint: 'Linux, Firefox und Python sind berühmte Beispiele!',
    explanation: 'Open Source macht den Quellcode transparent und fördert gemeinschaftliche Entwicklung.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Wofür steht die Schnittstelle „API“ in der Informatik?',
    correct: 'Application Programming Interface – definierte Schnittstelle zum Datenaustausch zwischen Programmen',
    wrongs: ['Automatic Pixel Image', 'Active Processor Input', 'Advanced Password Index'],
    hint: 'Wie Apps z. B. Wetterdaten von einem Server abrufen!',
    explanation: 'Über eine API können Anwendungen sauber und standardisiert Funktionen oder Daten austauschen.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Was leistet ein „VPN“ (Virtual Private Network)?',
    correct: 'Es baut einen verschlüsselten Tunnel durch öffentliche Netzwerke auf und schützt den Datenverkehr',
    wrongs: ['Es ersetzt die Grafikkarte', 'Es erhöht die Bildschirmauflösung', 'Es löscht automatisch alle Cookies im Browser'],
    hint: 'Sicherer verschlüsselter Tunnel im öffentlichen WLAN!',
    explanation: 'Ein VPN verschlüsselt Verbindungen über unsichere Netze und verbirgt die eigene IP-Adresse nach außen.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welcher Vorteil macht „UTF-8“ zum dominierenden Zeichensatz im Web?',
    correct: 'Es kann alle internationalen Schriftzeichen, Umlaute und Emojis darstellen und bleibt zu ASCII kompatibel',
    wrongs: ['Es kennt nur Großbuchstaben A–Z', 'Es benötigt immer genau 1 Bit pro Zeichen', 'Es funktioniert nur auf Smartphones'],
    hint: 'Unicode Transformation Format 8-Bit!',
    explanation: 'UTF-8 nutzt 1 bis 4 Bytes pro Zeichen und unterstützt weltweit alle Alphabete und Sonderzeichen.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Was versteht man in der Programmierung unter „Rekursion“?',
    correct: 'Eine Funktion ruft sich selbst mit einem verkleinerten Teilproblem bis zu einer Abbruchbedingung auf',
    wrongs: ['Eine Endlosschleife ohne Bedingung', 'Das Sortieren von Tabellen in SQL', 'Das Umwandeln von Strom in Licht'],
    hint: 'Beispiel: Fakultät n! = n · (n − 1)! mit Abbruch bei n = 0.',
    explanation: 'Rekursion zerlegt Probleme in kleinere Instanzen desselben Problems und braucht zwingend eine Basisfall-Abbruchbedingung.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welches Ziel verfolgt die „Normalisierung“ (1NF, 2NF, 3NF) in relationalen Datenbanken?',
    correct: 'Redundanzen (doppelte Daten) und Änderungsanomalien zu vermeiden',
    wrongs: ['Alle Tabellen in eine einzige riesige Tabelle zusammenzukleben', 'Alle Zahlen auf 0 zu setzen', 'Passwörter unverschlüsselt zu speichern'],
    hint: 'Jede Information soll sauber an genau einer Stelle stehen!',
    explanation: 'Normalisierung trennt Entitäten in saubere Tabellen über Primär- und Fremdschlüssel.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Worin liegt der Unterschied zwischen symmetrischer und asymmetrischer Verschlüsselung?',
    correct: 'Symmetrisch nutzt denselben Schlüssel zum Ver- und Entschlüsseln; asymmetrisch nutzt ein Schlüsselpaar (Public & Private Key)',
    wrongs: ['Asymmetrische Verschlüsselung braucht gar keinen Schlüssel', 'Symmetrische Verschlüsselung funktioniert nur für Bilder', 'Asymmetrische Verfahren sind immer unsicher'],
    hint: 'AES (symmetrisch) vs. RSA (asymmetrisch)!',
    explanation: 'Asymmetrische Verfahren lösen das Schlüsselaustauschproblem über öffentliche und private Schlüssel.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Eigenschaft hat eine kryptografische Hashfunktion (z. B. SHA-256)?',
    correct: 'Einwegfunktion: Aus dem Hash lässt sich der ursprüngliche Text praktisch nicht zurückberechnen',
    wrongs: ['Sie verdoppelt die Dateigröße', 'Sie liefert für jeden Text denselben Hash', 'Sie lässt sich mit einem Klick umkehren'],
    hint: 'Ideal zum sicheren Speichern von Passwort-Prüfsummen!',
    explanation: 'Kryptografische Hashes erzeugen eine feste Prüfsumme und sind kollisionsresistent sowie nicht umkehrbar.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Was beschreibt der „Cache“-Speicher direkt in der CPU?',
    correct: 'Einen extrem schnellen, kleinen Zwischenspeicher für häufig benötigte Daten und Befehle',
    wrongs: ['Den permanenten Cloud-Speicher im Internet', 'Das Kabel zwischen Monitor und PC', 'Eine Art Computervirus'],
    hint: 'L1-, L2- und L3-Cache sind viel schneller als RAM!',
    explanation: 'Der CPU-Cache überbrückt den Geschwindigkeitsunterschied zwischen Prozessor und langsamerem Arbeitsspeicher.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Laufzeitkomplexität hat „Mergesort“ im Worst Case?',
    correct: 'O(n · log n)',
    wrongs: ['O(1)', 'O(n²)', 'O(2ⁿ)'],
    hint: 'Teile-und-Herrsche (Divide & Conquer)!',
    explanation: 'Mergesort halbiert die Liste rekursiv (log n Ebenen) und führt sie in O(n) wieder zusammen → O(n log n).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Was ist beim „SQL-Injection“-Angriff die wirksamste Gegenmaßnahme im Backend?',
    correct: 'Prepared Statements (parametrisierte Abfragen) statt direkter String-Verkettung',
    wrongs: ['Die Schriftfarbe der Webseite ändern', 'Passwörter kürzer als 4 Zeichen machen', 'Alle Tabellen öffentlich freigeben'],
    hint: 'Benutzereingaben strikt von SQL-Befehlen trennen!',
    explanation: 'Parametrisierte Abfragen sorgen dafür, dass Benutzereingaben niemals als ausführbarer SQL-Code interpretiert werden.',
  },
];

export function generateInformatikQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const pushUnique = makeFreshAdder(out, recentKeys);

  // A) Prioritize UNSEEN curated concept cards (max 30% of batch so parametric questions dominate!)
  const eligibleConcepts = INFORMATIK_CONCEPTS.filter(
    (c) => c.minGrade <= grade && c.difficulty === difficulty
  );
  const conceptLimit = Math.min(8, Math.max(3, Math.floor(count * 0.3)));
  let conceptsAdded = 0;
  for (const c of shuffle(eligibleConcepts)) {
    if (conceptsAdded >= conceptLimit) break;
    const added = pushUnique({
      id: uid('inf_con'),
      subjectId: 'informatik',
      topicId,
      difficulty,
      kind: 'choice',
      prompt: c.prompt,
      options: shuffle([c.correct, ...c.wrongs]),
      correctAnswer: c.correct,
      hint: c.hint,
      explanation: c.explanation,
    });
    if (added) conceptsAdded++;
  }

  // B) Parametric generators (binary, hex, logic gates, code trace, data units, Caesar cipher, SQL, match, RGB hex, binary add, modulo/branching)
  let attempts = 0;
  while (out.length < count && attempts < count * 10) {
    attempts++;
    const allowFallback = attempts > count * 7;
    const variant = randInt(0, 11);

    if (variant === 0) {
      // Binary -> Decimal (input or choice!)
      const minV = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 16 : 65;
      const maxV = difficulty === 'easy' ? 15 : difficulty === 'medium' ? 63 : 240;
      const val = randInt(minV, maxV);
      const bits = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 8;
      const bin = val.toString(2).padStart(bits, '0');
      const asInput = Math.random() < 0.45;
      const weights = bin
        .split('')
        .map((b, i) => (b === '1' ? `${1 << (bin.length - 1 - i)}` : null))
        .filter(Boolean)
        .join(' + ');

      pushUnique({
        id: uid('inf_b2d'),
        subjectId: 'informatik',
        topicId,
        difficulty,
        kind: asInput ? 'input' : 'choice',
        prompt: `Welche Dezimalzahl entspricht der Binärzahl ${bin}₂?`,
        options: asInput ? undefined : uniqueNumberDistractors(val, [-8, -4, -2, -1, 1, 2, 4, 8, 16]),
        correctAnswer: String(val),
        acceptedAnswers: [String(val)],
        placeholder: 'Dezimalzahl...',
        hint: `Addiere die Zweierpotenzen von rechts nach links (1, 2, 4, 8${bits > 4 ? ', 16, 32...' : ''}).`,
        explanation: `${bin}₂ = ${weights} = ${val}.`,
      });
    } else if (variant === 1) {
      // Decimal -> Binary (choice)
      const minV = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 17 : 66;
      const maxV = difficulty === 'easy' ? 15 : difficulty === 'medium' ? 62 : 200;
      const val = randInt(minV, maxV);
      const bits = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 8;
      const bin = val.toString(2).padStart(bits, '0');
      const wrongNums = uniqueNumberDistractors(val, [-4, -2, -1, 1, 2, 4, 8])
        .map(Number)
        .filter((n) => n !== val && n >= 0 && n < 1 << bits)
        .slice(0, 3);
      while (wrongNums.length < 3) {
        const cand = randInt(1, (1 << bits) - 1);
        if (cand !== val && !wrongNums.includes(cand)) wrongNums.push(cand);
      }
      pushUnique({
        id: uid('inf_d2b'),
        subjectId: 'informatik',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Wie schreibt man die Dezimalzahl ${val} als ${bits}-Bit-Binärzahl?`,
        options: shuffle([bin, ...wrongNums.map((n) => n.toString(2).padStart(bits, '0'))]),
        correctAnswer: bin,
        hint: 'Teile wiederholt durch 2 und lies die Reste von unten nach oben!',
        explanation: `${val} im Zweiersystem lautet ${bin}₂.`,
      });
    } else if (variant === 2 && (difficulty !== 'easy' || grade >= 8)) {
      // Hexadecimal <-> Decimal
      const val = difficulty === 'hard' ? randInt(32, 255) : randInt(10, 47);
      const hex = val.toString(16).toUpperCase();
      if (Math.random() < 0.5) {
        pushUnique({
          id: uid('inf_h2d'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Welcher Dezimalzahl entspricht die Hexadezimalzahl 0x${hex}?`,
          correctAnswer: String(val),
          acceptedAnswers: [String(val)],
          placeholder: 'Dezimalzahl...',
          hint: 'Im 16er-System gilt A=10, B=11, C=12, D=13, E=14, F=15. Stelle links zählt × 16!',
          explanation: `0x${hex} = ${Math.floor(val / 16)}·16 + ${val % 16} = ${val}.`,
        });
      } else {
        const wrongs = uniqueNumberDistractors(val, [-16, -2, -1, 1, 2, 16])
          .map(Number)
          .filter((n) => n !== val && n >= 10)
          .slice(0, 3)
          .map((n) => `0x${n.toString(16).toUpperCase()}`);
        pushUnique({
          id: uid('inf_d2h'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Wie lautet die Dezimalzahl ${val} im Hexadezimalsystem?`,
          options: shuffle([`0x${hex}`, ...wrongs]),
          correctAnswer: `0x${hex}`,
          hint: `Teile ${val} durch 16: Quotient = linke Ziffer, Rest = rechte Ziffer (10=A ... 15=F).`,
          explanation: `${val} = ${Math.floor(val / 16)}·16 + ${val % 16} → 0x${hex}.`,
        });
      }
    } else if (variant === 3) {
      // Boolean Logic & Gates!
      const a = randInt(0, 1);
      const b = randInt(0, 1);
      const c = randInt(0, 1);
      if (difficulty === 'easy') {
        const op = pick(['AND', 'OR', 'XOR'] as const);
        const res = op === 'AND' ? a & b : op === 'OR' ? a | b : a ^ b;
        pushUnique({
          id: uid('inf_bool'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Welches Ergebnis liefert das Logikgatter: ${a} ${op} ${b} ?`,
          options: ['1 (wahr)', '0 (falsch)'],
          correctAnswer: res === 1 ? '1 (wahr)' : '0 (falsch)',
          hint:
            op === 'AND'
              ? 'AND ist nur 1, wenn beide Eingänge 1 sind.'
              : op === 'OR'
                ? 'OR ist 1, sobald mindestens ein Eingang 1 ist.'
                : 'XOR ist 1, wenn beide Eingänge unterschiedlich sind.',
          explanation: `${a} ${op} ${b} ergibt ${res} (${res === 1 ? 'wahr' : 'falsch'}).`,
        });
      } else if (difficulty === 'medium') {
        const op1 = pick(['AND', 'OR'] as const);
        const op2 = pick(['AND', 'OR', 'XOR'] as const);
        const left = op1 === 'AND' ? a & b : a | b;
        const right = 1 - c;
        const res = op2 === 'AND' ? left & right : op2 === 'OR' ? left | right : left ^ right;
        pushUnique({
          id: uid('inf_boolm'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Werte den booleschen Ausdruck aus: (${a} ${op1} ${b}) ${op2} (NOT ${c})`,
          options: ['1 (wahr)', '0 (falsch)'],
          correctAnswer: res === 1 ? '1 (wahr)' : '0 (falsch)',
          hint: `Rechne erst die Klammern: (${a} ${op1} ${b}) = ${left} und (NOT ${c}) = ${right}.`,
          explanation: `(${a} ${op1} ${b}) = ${left}, NOT ${c} = ${right} → ${left} ${op2} ${right} = ${res}.`,
        });
      } else {
        const op1 = pick(['AND', 'OR'] as const);
        const op2 = pick(['NAND', 'NOR', 'XOR'] as const);
        const left = op1 === 'AND' ? a & b : a | b;
        const res =
          op2 === 'NAND'
            ? 1 - (left & c)
            : op2 === 'NOR'
              ? 1 - (left | c)
              : left ^ c;
        pushUnique({
          id: uid('inf_boolh'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Welchen Wert hat der Ausdruck: (${a} ${op1} ${b}) ${op2} ${c} ?`,
          options: ['1 (wahr)', '0 (falsch)'],
          correctAnswer: res === 1 ? '1 (wahr)' : '0 (falsch)',
          hint: `${op2} bedeutet ${op2 === 'NAND' ? 'NOT(AND)' : op2 === 'NOR' ? 'NOT(OR)' : 'entweder-oder (verschieden)'}.`,
          explanation: `Klammer ergibt ${left}; ${left} ${op2} ${c} = ${res}.`,
        });
      }
    } else if (variant === 4) {
      // Algorithm / Code Tracing (huge variety!)
      if (difficulty === 'easy') {
        const x = randInt(2, 12);
        const y = randInt(2, 9);
        const z = randInt(1, 5);
        const ans = x + y * z;
        pushUnique({
          id: uid('inf_tr_e'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Code-Spur: x = ${x}; y = ${y}; x = x + y * ${z}. Welchen Wert hat x am Ende?`,
          correctAnswer: String(ans),
          acceptedAnswers: [String(ans)],
          placeholder: 'Wert von x...',
          hint: 'Punkt- vor Strichrechnung gilt auch im Programmcode!',
          explanation: `Zuerst ${y} * ${z} = ${y * z}, dann ${x} + ${y * z} = ${ans}.`,
        });
      } else if (difficulty === 'medium') {
        const mode = randInt(0, 2);
        if (mode === 0) {
          // For-loop sum
          const n = randInt(3, 7);
          const step = randInt(1, 3);
          let s = 0;
          for (let i = 1; i <= n; i++) s += i * step;
          pushUnique({
            id: uid('inf_loop'),
            subjectId: 'informatik',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Code-Trace: s = 0; für i von 1 bis ${n}: s = s + ${step === 1 ? 'i' : `${step} * i`}. Welchen Wert hat s danach?`,
            correctAnswer: String(s),
            acceptedAnswers: [String(s)],
            placeholder: 'Wert von s...',
            hint: `Addiere Schritt für Schritt für i = 1, 2, ..., ${n}!`,
            explanation: `Die Schleife summiert alle ${n} Durchläufe und ergibt s = ${s}.`,
          });
        } else if (mode === 1) {
          // Modulo operator
          const a = randInt(17, 65);
          const m = randInt(3, 9);
          const ans = a % m;
          pushUnique({
            id: uid('inf_mod'),
            subjectId: 'informatik',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Was liefert der Modulo-Operator (Divisionsrest): ${a} % ${m} ?`,
            correctAnswer: String(ans),
            acceptedAnswers: [String(ans)],
            placeholder: 'Rest...',
            hint: `Wie oft passt ${m} in ${a}, und wie viel bleibt als Rest übrig?`,
            explanation: `${a} = ${Math.floor(a / m)} · ${m} + ${ans}, also ist ${a} % ${m} = ${ans}.`,
          });
        } else {
          // Array indexing (0-based!)
          const arr = [randInt(3, 15), randInt(16, 30), randInt(31, 45), randInt(46, 60), randInt(61, 75)];
          const idx = randInt(0, 4);
          const ans = arr[idx];
          pushUnique({
            id: uid('inf_arr'),
            subjectId: 'informatik',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Gegeben ist das Array a = [${arr.join(', ')}] (Index ab 0). Welchen Wert hat a[${idx}]?`,
            correctAnswer: String(ans),
            acceptedAnswers: [String(ans)],
            placeholder: 'Wert...',
            hint: 'In den meisten Programmiersprachen startet der Index bei 0!',
            explanation: `Bei 0-basierter Indizierung steht an Index ${idx} der Wert ${ans}.`,
          });
        }
      } else {
        // Hard: while-loop or nested loop count or binary search max steps
        const mode = randInt(0, 2);
        if (mode === 0) {
          const rows = randInt(3, 7);
          const cols = randInt(3, 6);
          const ans = rows * cols;
          pushUnique({
            id: uid('inf_nest'),
            subjectId: 'informatik',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Verschachtelte Schleife: äußere Schleife läuft ${rows}-mal, innere Schleife jeweils ${cols}-mal. Wie oft wird der innere Block insgesamt ausgeführt?`,
            correctAnswer: String(ans),
            acceptedAnswers: [String(ans)],
            placeholder: 'Anzahl...',
            hint: 'Multipliziere äußere und innere Durchlaufzahl!',
            explanation: `Jeder der ${rows} äußeren Durchläufe startet ${cols} innere → ${rows} · ${cols} = ${ans}.`,
          });
        } else if (mode === 1) {
          const exp = randInt(4, 11);
          const n = 1 << exp;
          pushUnique({
            id: uid('inf_bs'),
            subjectId: 'informatik',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Eine sortierte Liste enthält ${n} Einträge. Wie viele Halbierungen (log₂(${n})) braucht die Binäre Suche höchstens?`,
            correctAnswer: String(exp),
            acceptedAnswers: [String(exp)],
            placeholder: 'Schritte...',
            hint: `Welche Zweierpotenz 2^k ergibt ${n}?`,
            explanation: `2^${exp} = ${n}, daher benötigt die binäre Suche maximal ${exp} Halbierungsschritte.`,
          });
        } else {
          const start = randInt(1, 4);
          const limit = randInt(20, 60);
          let v = start;
          let steps = 0;
          while (v < limit) {
            v *= 2;
            steps++;
          }
          pushUnique({
            id: uid('inf_wh'),
            subjectId: 'informatik',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Code-Trace: v = ${start}; while (v < ${limit}) { v = v * 2; }. Welchen Wert hat v direkt nach der Schleife?`,
            correctAnswer: String(v),
            acceptedAnswers: [String(v)],
            placeholder: 'Endwert von v...',
            hint: `Verdopple ${start} so lange, bis der Wert ≥ ${limit} ist!`,
            explanation: `Nach ${steps} Verdopplungen erreicht v den Wert ${v} (≥ ${limit}).`,
          });
        }
      }
    } else if (variant === 5) {
      // Data Storage & Bit Depth
      if (difficulty === 'easy') {
        const bytes = randInt(2, 12);
        const bits = bytes * 8;
        pushUnique({
          id: uid('inf_bit'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Wie viele Bits sind genau ${bytes} Byte?`,
          correctAnswer: String(bits),
          acceptedAnswers: [String(bits)],
          placeholder: 'Anzahl Bits...',
          hint: '1 Byte = 8 Bit.',
          explanation: `${bytes} Byte × 8 Bit/Byte = ${bits} Bit.`,
        });
      } else if (difficulty === 'medium') {
        const bits = randInt(3, 10);
        const states = 1 << bits;
        pushUnique({
          id: uid('inf_pow2'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Wie viele verschiedene Zustände (oder Farben) lassen sich mit genau ${bits} Bit codieren?`,
          options: uniqueNumberDistractors(states, [-(states >> 1), states, bits * 2, bits * bits]),
          correctAnswer: String(states),
          hint: `Rechne 2^${bits}!`,
          explanation: `Mit ${bits} Bit gibt es genau 2^${bits} = ${states} mögliche Bitkombinationen.`,
        });
      } else {
        // File download time: MB at Mbit/s!
        const mb = pick([25, 50, 100, 150, 200, 250, 400, 500]);
        const mbps = pick([8, 16, 40, 80, 100, 200]);
        const totalMbit = mb * 8;
        if (totalMbit % mbps === 0) {
          const secs = totalMbit / mbps;
          pushUnique({
            id: uid('inf_dl'),
            subjectId: 'informatik',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Eine ${mb} MB große Datei wird mit ${mbps} Mbit/s heruntergeladen (1 Byte = 8 Bit). Wie viele Sekunden dauert der Download?`,
            correctAnswer: String(secs),
            acceptedAnswers: [String(secs)],
            placeholder: 'Sekunden...',
            hint: `Wandle zuerst ${mb} MB in Mbit um (× 8) und teile dann durch ${mbps}!`,
            explanation: `${mb} MB = ${totalMbit} Mbit; ${totalMbit} : ${mbps} = ${secs} Sekunden.`,
          });
        }
      }
    } else if (variant === 6) {
      // Caesar Cipher (Kl. 7–10) — guaranteed 4 strictly distinct ciphertexts!
      const words = ['CODE', 'DATA', 'BYTE', 'NETZ', 'HASH', 'LOOP', 'CHIP', 'LINK', 'PORT', 'NODE', 'SAFE', 'TEXT', 'USER', 'PING', 'HOST', 'TREE'];
      const word = pick(words);
      const shift = difficulty === 'easy' ? randInt(1, 3) : difficulty === 'medium' ? randInt(2, 6) : randInt(3, 11);
      const shiftWord = (s: number) =>
        word
          .split('')
          .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + ((s % 26) + 26)) % 26) + 65))
          .join('');
      const enc = shiftWord(shift);
      const wrongShifts = shift === 1 ? [2, 3, 4] : [shift - 1, shift + 1, shift + 2];
      const options = shuffle([enc, ...wrongShifts.map((ws) => shiftWord(ws))]);

      pushUnique(
        {
          id: uid('inf_caesar'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Caesar-Verschlüsselung mit Schlüssel +${shift}: Wie lautet das verschlüsselte Wort für „${word}“?`,
          options,
          correctAnswer: enc,
          hint: `Verschiebe jeden Buchstaben im Alphabet um ${shift} Stellen nach rechts (${word[0]} → ${enc[0]}).`,
          explanation: `Jeder Buchstabe von ${word} um +${shift} verschoben ergibt ${enc}.`,
        },
        allowFallback
      );
    } else if (variant === 7) {
      // SQL Cloze generator across realistic tables!
      const sqlScenarios = [
        {
          diff: 'easy' as DifficultyTier,
          prompt: 'Welches SQL-Schlüsselwort wählt die Tabelle aus?',
          tpl: 'SELECT titel ___ buecher;',
          ans: 'FROM',
          opts: ['FROM', 'WHERE', 'TABLE', 'INTO'],
          hint: 'Englisch für „aus“.',
          exp: 'FROM gibt die Tabelle an, aus der Daten gelesen werden.',
        },
        {
          diff: 'easy' as DifficultyTier,
          prompt: 'Mit welchem SQL-Schlüsselwort filtert man Datensätze nach einer Bedingung?',
          tpl: 'SELECT name FROM schueler ___ alter >= 15;',
          ans: 'WHERE',
          opts: ['WHERE', 'WHEN', 'SORT', 'IF'],
          hint: 'Englisch für „wo“.',
          exp: 'Die WHERE-Klausel filtert Zeilen anhand einer logischen Bedingung.',
        },
        {
          diff: 'medium' as DifficultyTier,
          prompt: 'Wie sortiert man das Ergebnis einer SQL-Abfrage nach dem Preis?',
          tpl: 'SELECT produkt, preis FROM shop ___ preis ASC;',
          ans: 'ORDER BY',
          opts: ['ORDER BY', 'GROUP BY', 'SORT ON', 'FILTER BY'],
          hint: 'Englisch für „ordnen nach“.',
          exp: 'ORDER BY sortiert Zeilen aufsteigend (ASC) oder absteigend (DESC).',
        },
        {
          diff: 'medium' as DifficultyTier,
          prompt: 'Mit welcher Aggregatfunktion zählt man Datensätze in SQL?',
          tpl: 'SELECT ___(id) FROM kunden WHERE land = "DE";',
          ans: 'COUNT',
          opts: ['COUNT', 'SUM', 'LENGTH', 'SIZE'],
          hint: 'Englisch für „zählen“.',
          exp: 'COUNT() zählt die Anzahl der passenden Zeilen.',
        },
        {
          diff: 'medium' as DifficultyTier,
          prompt: 'Mit welchem SQL-Befehl fügt man einen neuen Datensatz in eine Tabelle ein?',
          tpl: '___ INTO kurse (name, raum) VALUES ("Informatik", 204);',
          ans: 'INSERT',
          opts: ['INSERT', 'ADD', 'PUSH', 'APPEND'],
          hint: 'Englisch für „einfügen“.',
          exp: 'INSERT INTO fügt neue Zeilen in eine Datenbanktabelle ein.',
        },
        {
          diff: 'hard' as DifficultyTier,
          prompt: 'Mit welchem SQL-Befehl verknüpft man zwei Tabellen über Fremd- und Primärschlüssel?',
          tpl: 'SELECT s.name, k.titel FROM schueler s ___ kurse k ON s.kurs_id = k.id;',
          ans: 'JOIN',
          opts: ['JOIN', 'MERGE', 'CONNECT', 'LINK'],
          hint: 'Englisch für „verbinden“.',
          exp: 'Mit JOIN (z. B. INNER JOIN) werden zusammengehörige Zeilen aus mehreren Tabellen kombiniert.',
        },
        {
          diff: 'hard' as DifficultyTier,
          prompt: 'Wie gruppiert man Datensätze in SQL, um z. B. den Durchschnitt pro Klasse zu berechnen?',
          tpl: 'SELECT klasse, AVG(punkte) FROM tests ___ klasse;',
          ans: 'GROUP BY',
          opts: ['GROUP BY', 'ORDER BY', 'SPLIT BY', 'COLLECT BY'],
          hint: 'Englisch für „gruppieren nach“.',
          exp: 'GROUP BY fasst Zeilen mit gleichen Werten für Aggregatfunktionen zusammen.',
        },
      ];
      const matchingSql = sqlScenarios.filter((s) => s.diff === difficulty);
      const s = pick(matchingSql.length > 0 ? matchingSql : sqlScenarios);
      pushUnique({
        id: uid('inf_sql'),
        subjectId: 'informatik',
        topicId,
        difficulty,
        kind: 'cloze',
        prompt: s.prompt,
        clozeTemplate: s.tpl,
        clozeOptions: shuffle(s.opts),
        correctAnswer: s.ans,
        hint: s.hint,
        explanation: s.exp,
      });
    } else {
      // Match pairs from Informatics vocabulary!
      const matchPool: MatchPair[] =
        difficulty === 'easy'
          ? [
              { left: 'CPU', right: 'Prozessor / Rechenwerk' },
              { left: 'RAM', right: 'Flüchtiger Arbeitsspeicher' },
              { left: 'SSD', right: 'Dauerhafter Datenspeicher' },
              { left: 'HTML', right: 'Struktur von Webseiten' },
              { left: 'CSS', right: 'Design & Farben im Web' },
              { left: '1 Byte', right: '8 Bit' },
              { left: 'Firewall', right: 'Filtert Netzwerkverkehr' },
            ]
          : difficulty === 'medium'
            ? [
                { left: 'DNS', right: 'Domain → IP-Adresse' },
                { left: 'HTTPS', right: 'Verschlüsselte Webverbindung' },
                { left: 'SQL', right: 'Datenbank-Abfragesprache' },
                { left: 'Boolean', right: 'Wahrheitswert (true/false)' },
                { left: 'Integer', right: 'Ganze Zahl' },
                { left: 'Primary Key', right: 'Eindeutige Zeilen-ID' },
                { left: 'ASCII', right: '7-Bit-Zeichencode' },
              ]
            : [
                { left: 'O(1)', right: 'Konstante Laufzeit' },
                { left: 'O(log n)', right: 'Binäre Suche' },
                { left: 'O(n²)', right: 'Bubble Sort (Worst Case)' },
                { left: 'Stack', right: 'LIFO-Prinzip' },
                { left: 'Queue', right: 'FIFO-Prinzip' },
                { left: 'RSA', right: 'Asymmetrische Verschlüsselung' },
                { left: 'TCP', right: 'Zuverlässige Paketübertragung' },
              ];
      const trio = shuffle(matchPool).slice(0, 3);
      pushUnique(
        {
          id: uid('inf_match'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'match',
          prompt: `Ordne die Informatik-Begriffe richtig zu (${trio.map((p) => p.left).join(', ')})!`,
          matchPairs: trio,
          correctAnswer: 'matched',
          hint: 'Verbinde links den Fachbegriff mit der passenden Erklärung rechts.',
          explanation: trio.map((p) => `${p.left} = ${p.right}`).join(' · '),
        },
        allowFallback
      );
    }

    if (variant === 9) {
      const rgbColors: Array<[string, string]> = [
        ['#FF0000', 'Reines Rot'],
        ['#00FF00', 'Reines Grün'],
        ['#0000FF', 'Reines Blau'],
        ['#FFFFFF', 'Weiß (alle Kanäle voll)'],
        ['#000000', 'Schwarz (alle Kanäle aus)'],
        ['#FFFF00', 'Gelb (Rot + Grün)'],
        ['#00FFFF', 'Cyan (Grün + Blau)'],
        ['#FF00FF', 'Magenta (Rot + Blau)'],
      ];
      const [hex, label] = pick(rgbColors);
      pushUnique(
        {
          id: uid('inf_rgb'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `RGB-Farbmodell: Welche Farbe beschreibt der Hexadezimalcode ${hex}?`,
          options: shuffle([label, ...pickWrongStrings(rgbColors.map((c) => c[1]), label)]),
          correctAnswer: label,
          hint: 'Die 6 Stellen stehen paarweise für Rot (RR), Grün (GG) und Blau (BB) von 00 bis FF!',
          explanation: `${hex} steht im additiven RGB-Farbmodell für ${label}.`,
        },
        allowFallback
      );
    } else if (variant === 10) {
      const a = randInt(difficulty === 'easy' ? 2 : 5, difficulty === 'hard' ? 24 : 12);
      const b = randInt(difficulty === 'easy' ? 1 : 3, difficulty === 'hard' ? 18 : 9);
      const sum = a + b;
      const binA = a.toString(2);
      const binB = b.toString(2);
      const binSum = sum.toString(2);
      const distractors = Array.from(
        new Set([binSum, (sum + 1).toString(2), Math.max(1, sum - 1).toString(2), (sum + 2).toString(2), (sum + 4).toString(2)])
      ).slice(0, 4);
      pushUnique(
        {
          id: uid('inf_badd'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Addiere im Dualsystem: ${binA}₂ + ${binB}₂ = ?`,
          options: shuffle(distractors),
          correctAnswer: binSum,
          hint: `Rechne zur Kontrolle im Dezimalsystem nach: ${a} + ${b} = ${sum}!`,
          explanation: `${binA}₂ (${a}) + ${binB}₂ (${b}) = ${binSum}₂ (${sum}).`,
        },
        allowFallback
      );
    } else if (variant === 11) {
      const n = randInt(11, difficulty === 'hard' ? 89 : 45);
      const mod = pick([3, 4, 5, 6, 7, 8]);
      const rem = n % mod;
      pushUnique(
        {
          id: uid('inf_mod'),
          subjectId: 'informatik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Code-Trace (Modulo-Operator): Welchen Rest liefert „${n} % ${mod}“?`,
          correctAnswer: String(rem),
          acceptedAnswers: [String(rem)],
          placeholder: 'Rest...',
          hint: `Teile ${n} mit Rest durch ${mod} (${Math.floor(n / mod)} · ${mod} = ${Math.floor(n / mod) * mod})!`,
          explanation: `${n} = ${Math.floor(n / mod)} · ${mod} + ${rem} → ${n} % ${mod} = ${rem}.`,
        },
        allowFallback
      );
    }
  }

  return out;
}

// ============================================================================
// 2. PHYSIK (KLASSE 6–10) — PARAMETRIC FORMULAS + CONCEPTS
// ============================================================================

const PHYSIK_CONCEPTS: ConceptCard[] = [
  {
    minGrade: 6,
    difficulty: 'easy',
    prompt: 'In welcher SI-Einheit wird die elektrische Stromstärke I gemessen?',
    correct: 'Ampere (A)',
    wrongs: ['Volt (V)', 'Ohm (Ω)', 'Watt (W)'],
    hint: 'Benannt nach André-Marie Ampère.',
    explanation: 'Stromstärke I → Ampere (A), Spannung U → Volt (V), Widerstand R → Ohm (Ω).',
  },
  {
    minGrade: 6,
    difficulty: 'easy',
    prompt: 'Welcher Stoff ist ein guter elektrischer Leiter?',
    correct: 'Kupfer',
    wrongs: ['Gummi', 'Glas', 'Kunststoff'],
    hint: 'Woraus bestehen die Drähte in Stromkabeln?',
    explanation: 'Metalle wie Kupfer enthalten frei bewegliche Elektronen und leiten Strom hervorragend.',
  },
  {
    minGrade: 6,
    difficulty: 'easy',
    prompt: 'Was passiert, wenn zwei magnetische Nordpole aneinandergehalten werden?',
    correct: 'Sie stoßen sich ab',
    wrongs: ['Sie ziehen sich stark an', 'Sie heben die Schwerkraft auf', 'Sie verlieren sofort ihren Magnetismus'],
    hint: 'Gleichnamige Pole ...',
    explanation: 'Gleichnamige Magnetpole stoßen sich ab, ungleichnamige ziehen sich an.',
  },
  {
    minGrade: 6,
    difficulty: 'easy',
    prompt: 'Welche Aussage beschreibt das Reflexionsgesetz der Optik?',
    correct: 'Einfallswinkel = Ausfallswinkel',
    wrongs: ['Einfallswinkel = 90°', 'Ausfallswinkel ist immer doppelt so groß', 'Licht wird im Spiegel absorbiert'],
    hint: 'Wie eine Billardkugel an der Bande!',
    explanation: 'Beim Spiegel ist der Einfallswinkel α stets gleich dem Reflexionswinkel β.',
  },
  {
    minGrade: 6,
    difficulty: 'easy',
    prompt: 'Kann sich Schall im luftleeren Weltraum (Vakuum) ausbreiten?',
    correct: 'Nein – Schall braucht ein Medium (Gas, Flüssigkeit oder Festkörper)',
    wrongs: ['Ja, sogar schneller als Licht', 'Ja, aber nur tiefe Töne', 'Ja, durch Magnetfelder'],
    hint: 'Schall besteht aus schwingenden Teilchen!',
    explanation: 'Ohne Teilchen gibt es keine Schallwellen – im Vakuum ist es völlig still.',
  },
  {
    minGrade: 7,
    difficulty: 'medium',
    prompt: 'In welcher Einheit wird die physikalische Kraft F gemessen?',
    correct: 'Newton (N)',
    wrongs: ['Joule (J)', 'Watt (W)', 'Pascal (Pa)'],
    hint: 'Benannt nach Sir Isaac Newton!',
    explanation: 'Kräfte werden in Newton (N) angegeben: 1 N = 1 kg·m/s².',
  },
  {
    minGrade: 7,
    difficulty: 'medium',
    prompt: 'Welches Gesetz besagt, dass Energie weder erzeugt noch vernichtet, sondern nur umgewandelt werden kann?',
    correct: 'Energieerhaltungssatz',
    wrongs: ['Ohmsches Gesetz', 'Archimedisches Prinzip', 'Hookesches Gesetz'],
    hint: 'Die Gesamtenergie in einem abgeschlossenen System bleibt immer konstant.',
    explanation: 'Der Energieerhaltungssatz ist eines der wichtigsten Grundgesetze der Physik.',
  },
  {
    minGrade: 7,
    difficulty: 'medium',
    prompt: 'Was passiert mit der Stromstärke in einer Reihenschaltung von Widerständen?',
    correct: 'Sie ist an jeder Stelle des Stromkreises gleich groß',
    wrongs: ['Sie verdoppelt sich nach jedem Widerstand', 'Sie wird am ersten Widerstand null', 'Sie teilt sich auf mehrere Zweige auf'],
    hint: 'Es gibt nur einen einzigen Weg für die Elektronen!',
    explanation: 'In einer unverzweigten Reihenschaltung gilt überall I_ges = I₁ = I₂.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Was passiert mit dem Gesamtwiderstand, wenn man zwei Widerstände parallel schaltet?',
    correct: 'Der Gesamtwiderstand wird kleiner als jeder Einzelwiderstand',
    wrongs: ['Der Gesamtwiderstand wird die Summe beider Widerstände', 'Er bleibt immer exakt 1 Ohm', 'Er wird unendlich groß'],
    hint: 'Es stehen mehr parallele „Fahrspuren“ für den Strom zur Verfügung!',
    explanation: 'Bei Parallelschaltung gilt 1/R_ges = 1/R₁ + 1/R₂, sodass R_ges sinkt.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welche Linse bündelt parallel einfallende Lichtstrahlen in einem Brennpunkt?',
    correct: 'Sammellinse (konvex)',
    wrongs: ['Zerstreuungslinse (konkav)', 'Planparallele Glasplatte', 'Prisma ohne Krümmung'],
    hint: 'In der Mitte dicker als am Rand – wie eine Lupe!',
    explanation: 'Konvexe Sammellinsen brechen parallele Strahlen zum Brennpunkt F.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Art radioaktiver Strahlung besteht aus Helium-4-Atomkernen (2 Protonen + 2 Neutronen)?',
    correct: 'Alpha-Strahlung (α)',
    wrongs: ['Beta-Strahlung (β)', 'Gamma-Strahlung (γ)', 'Röntgenstrahlung'],
    hint: 'Sie lässt sich schon durch ein Blatt Papier abschirmen.',
    explanation: 'Alpha-Strahlung besteht aus relativ schweren ⁴He-Kernen mit geringer Reichweite.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche radioaktive Strahlung ist energiereiche elektromagnetische Wellenstrahlung ohne Masse?',
    correct: 'Gamma-Strahlung (γ)',
    wrongs: ['Alpha-Strahlung (α)', 'Beta-Minus-Strahlung (β⁻)', 'Neutronenstrahlung'],
    hint: 'Zur Abschirmung benötigt man dicke Blei- oder Betonwände!',
    explanation: 'Gamma-Strahlung besteht aus sehr energiereichen Photonen mit höchster Durchdringungskraft.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welches physikalische Prinzip ermöglicht es einem Transformator, Wechselspannung hoch- oder herunterzutransformieren?',
    correct: 'Elektromagnetische Induktion über ein sich änderndes Magnetfeld',
    wrongs: ['Reibungselektrizität', 'Fotoelektrischer Effekt', 'Thermische Konvektion'],
    hint: 'Darum funktioniert ein Transformator nur mit Wechselstrom, nicht mit Gleichstrom!',
    explanation: 'Ein zeitlich veränderliches Magnetfeld in der Primärspule induziert Spannung in der Sekundärspule.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Wie lautet das 2. Newtonsche Gesetz (Grundgleichung der Mechanik)?',
    correct: 'F = m · a (Kraft = Masse × Beschleunigung)',
    wrongs: ['F = m / a', 'F = v · t', 'F = U · I'],
    hint: 'Je größer die Masse oder Beschleunigung, desto größer die nötige Kraft.',
    explanation: 'Das Aktionsprinzip F = m · a verknüpft Kraft, Masse und Beschleunigung.',
  },
  {
    minGrade: 5,
    difficulty: 'easy',
    prompt: 'Wie verhalten sich zwei gleichnamige Magnetpole (z. B. Nordpol und Nordpol)?',
    correct: 'Sie stoßen einander ab',
    wrongs: ['Sie ziehen einander stark an', 'Sie heben sich sofort auf', 'Sie werden flüssig'],
    hint: 'Ungleichnamige Pole ziehen sich an, gleichnamige ...',
    explanation: 'Nord- und Nordpol (bzw. Süd- und Südpol) stoßen sich stets ab.',
  },
  {
    minGrade: 5,
    difficulty: 'easy',
    prompt: 'Wie heißt der Übergang vom festen direkt in den flüssigen Aggregatzustand?',
    correct: 'Schmelzen',
    wrongs: ['Verdampfen', 'Kondensieren', 'Erstarren'],
    hint: 'Was passiert mit Eis in der warmen Sonne?',
    explanation: 'Beim Schmelzen geht ein fester Stoff (z. B. Eis) in den flüssigen Zustand über.',
  },
  {
    minGrade: 6,
    difficulty: 'easy',
    prompt: 'Wie breitet sich Licht in einem homogenen Medium (z. B. Luft) aus?',
    correct: 'Geradlinig',
    wrongs: ['Im Zickzack', 'Nur im Kreis', 'Nur nach unten'],
    hint: 'Darum entstehen hinter Gegenständen scharfe Schatten!',
    explanation: 'Die geradlinige Ausbreitung des Lichts ist die Grundlage für Schattenbildung und Lochkamera.',
  },
  {
    minGrade: 6,
    difficulty: 'medium',
    prompt: 'Warum kann sich Schall im luftleeren Weltraum (Vakuum) nicht ausbreiten?',
    correct: 'Weil Schall ein Medium aus schwingenden Teilchen (Luft, Wasser oder Festkörper) braucht',
    wrongs: ['Weil es im Weltraum zu hell ist', 'Weil Schall nur nach unten fällt', 'Weil Schall schneller als Licht ist'],
    hint: 'Schall ist eine mechanische Druckwelle!',
    explanation: 'Ohne Teilchen können keine Druckschwankungen weitergegeben werden – im Vakuum ist es absolut still.',
  },
  {
    minGrade: 7,
    difficulty: 'medium',
    prompt: 'Welches Phänomen erklärt, warum ein Strohhalm im Wasserglas „abgeknickt“ erscheint?',
    correct: 'Lichtbrechung (Refraktion) beim Übergang zwischen Luft und Wasser',
    wrongs: ['Kernspaltung', 'Magnetische Induktion', 'Schwerelosigkeit'],
    hint: 'Licht ändert an der Grenzfläche seine Geschwindigkeit und Richtung!',
    explanation: 'Beim Übergang in ein optisch dichteres Medium (Wasser) wird der Lichtstrahl zum Lot hin gebrochen.',
  },
  {
    minGrade: 7,
    difficulty: 'medium',
    prompt: 'Welche drei Arten der Wärmeübertragung unterscheidet die Physik?',
    correct: 'Wärmeleitung, Wärmeströmung (Konvektion) und Wärmestrahlung',
    wrongs: ['Schmelzen, Sieden und Sublimieren', 'Reibung, Druck und Zug', 'Spannung, Strom und Widerstand'],
    hint: 'Nur eine davon (Strahlung) funktioniert auch im Vakuum!',
    explanation: 'Wärme gelangt durch Leitung (Festkörper), Konvektion (Flüssigkeiten/Gase) oder Infrarot-Strahlung von warm nach kalt.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Wofür sorgt eine Reihenschaltung von zwei gleichen Glühlampen im Vergleich zu einer Parallelschaltung?',
    correct: 'Fällt eine Lampe aus, erlischt auch die andere, und die Spannung teilt sich auf',
    wrongs: ['Beide Lampen leuchten doppelt so hell', 'Jede Lampe bekommt die volle Gesamtspannung', 'Der Gesamtwiderstand wird kleiner'],
    hint: 'Es gibt nur einen einzigen gemeinsamen Stromweg!',
    explanation: 'In einer Reihenschaltung fließt überall derselbe Strom; bei Unterbrechung ist der gesamte Stromkreis offen.',
  },
  {
    minGrade: 8,
    difficulty: 'hard',
    prompt: 'Was beschreibt der Wirkungsgrad η einer Maschine (z. B. Elektromotor oder Kraftwerk)?',
    correct: 'Das Verhältnis aus genutzter Energie (Nutzenergie) zur insgesamt zugeführten Energie',
    wrongs: ['Die Masse geteilt durch die Zeit', 'Das Produkt aus Spannung und Weg', 'Die Temperatur am Siedepunkt'],
    hint: 'η = E_nutz / E_zu (immer kleiner als 100 %)!',
    explanation: 'Da stets ein Teil der Energie als Wärme verloren geht, liegt der Wirkungsgrad realer Maschinen unter 100 %.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welches Bauteil wandelt Wechselspannung über zwei Spulen auf einem Eisenkern in höhere oder niedrigere Spannung um?',
    correct: 'Transformator',
    wrongs: ['Kondensator', 'Diode', 'Barometer'],
    hint: 'Funktioniert über elektromagnetische Induktion (U₁ / U₂ = N₁ / N₂)!',
    explanation: 'Ein Transformator überträgt Energie über ein wechselndes Magnetfeld zwischen Primär- und Sekundärspule.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Art radioaktiver Strahlung besteht aus schnellen Elektronen und wird bereits durch einige Millimeter Aluminium abgeschirmt?',
    correct: 'Betastrahlung (β-Strahlung)',
    wrongs: ['Alphastrahlung (α)', 'Gammastrahlung (γ)', 'Infrarotstrahlung'],
    hint: 'Alpha = Heliumkern (Papier), Beta = Elektron (Alu), Gamma = elektromagnetische Welle (Blei)!',
    explanation: 'β⁻-Strahlung besteht aus schnellen Elektronen und hat eine mittlere Durchdringungsfähigkeit.',
  },
  {
    minGrade: 8,
    difficulty: 'hard',
    prompt: 'Was besagt das Archimedische Prinzip über den Auftrieb eines Körpers in einer Flüssigkeit?',
    correct: 'Die Auftriebskraft entspricht genau der Gewichtskraft der verdrängten Flüssigkeit',
    wrongs: ['Jeder Körper sinkt im Wasser gleich schnell', 'Auftrieb hängt nur von der Farbe ab', 'Der Druck nimmt mit der Tiefe ab'],
    hint: 'Darum können riesige Stahlschiffe schwimmen!',
    explanation: 'Verdrängt ein Körper mehr Wassergewicht als er selbst wiegt, steigt er auf bzw. schwimmt.',
  },
];

export function generatePhysikQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const add = makeFreshAdder(out, recentKeys);

  const conceptLimit = Math.min(6, Math.max(2, Math.floor(count * 0.3)));
  let conceptsAdded = 0;
  for (const c of shuffle(PHYSIK_CONCEPTS.filter((x) => x.minGrade <= grade && x.difficulty === difficulty))) {
    if (conceptsAdded >= conceptLimit) break;
    if (
      add({
        id: uid('phy_c'),
        subjectId: 'physik',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: c.prompt,
        options: shuffle([c.correct, ...c.wrongs]),
        correctAnswer: c.correct,
        hint: c.hint,
        explanation: c.explanation,
      })
    ) {
      conceptsAdded++;
    }
  }

  let attempts = 0;
  while (out.length < count && attempts < count * 10) {
    attempts++;
    const allowFallback = attempts > count * 7;
    const v = randInt(0, 10);

    if (v === 0) {
      // Speed v = s / t or s = v * t
      const speed = difficulty === 'easy' ? randInt(2, 12) * 5 : randInt(4, 25) * 3;
      const hours = randInt(2, 6);
      const dist = speed * hours;
      if (Math.random() < 0.5) {
        add({
          id: uid('phy_v'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Ein Fahrzeug legt ${dist} km in ${hours} Stunden zurück. Wie groß ist die Durchschnittsgeschwindigkeit in km/h?`,
          correctAnswer: String(speed),
          acceptedAnswers: [String(speed)],
          placeholder: 'km/h...',
          hint: 'Formel: v = s / t (Strecke geteilt durch Zeit).',
          explanation: `v = ${dist} km / ${hours} h = ${speed} km/h.`,
        });
      } else {
        add({
          id: uid('phy_s'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Ein Zug fährt konstant ${speed} km/h. Wie viele Kilometer legt er in ${hours} Stunden zurück?`,
          correctAnswer: String(dist),
          acceptedAnswers: [String(dist)],
          placeholder: 'Kilometer...',
          hint: 'Formel: s = v · t.',
          explanation: `s = ${speed} km/h · ${hours} h = ${dist} km.`,
        });
      }
    } else if (v === 1 && grade >= 7) {
      // Ohm's Law U = R * I
      const i = randInt(2, difficulty === 'easy' ? 6 : 12);
      const r = randInt(3, difficulty === 'hard' ? 25 : 15);
      const u = r * i;
      const ask = pick(['U', 'R', 'I'] as const);
      if (ask === 'U') {
        add({
          id: uid('phy_u'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Ohmsches Gesetz: Durch einen Widerstand von ${r} Ω fließt ein Strom von ${i} A. Wie groß ist die Spannung U in Volt?`,
          correctAnswer: String(u),
          acceptedAnswers: [String(u)],
          placeholder: 'Volt...',
          hint: 'Formel: U = R · I.',
          explanation: `U = ${r} Ω · ${i} A = ${u} V.`,
        });
      } else if (ask === 'R') {
        add({
          id: uid('phy_r'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `An einem Bauteil liegt eine Spannung von ${u} V an und es fließen ${i} A. Wie groß ist der Widerstand R in Ohm (Ω)?`,
          correctAnswer: String(r),
          acceptedAnswers: [String(r)],
          placeholder: 'Ohm...',
          hint: 'Formel: R = U / I.',
          explanation: `R = ${u} V / ${i} A = ${r} Ω.`,
        });
      } else {
        add({
          id: uid('phy_i'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Ein Widerstand von ${r} Ω wird an ${u} V angeschlossen. Wie groß ist die Stromstärke I in Ampere (A)?`,
          correctAnswer: String(i),
          acceptedAnswers: [String(i)],
          placeholder: 'Ampere...',
          hint: 'Formel: I = U / R.',
          explanation: `I = ${u} V / ${r} Ω = ${i} A.`,
        });
      }
    } else if (v === 2 && grade >= 7) {
      // Electric Power P = U * I
      const u = pick([6, 12, 24, 110, 230]);
      const i = randInt(2, 8);
      const p = u * i;
      add({
        id: uid('phy_p'),
        subjectId: 'physik',
        topicId,
        difficulty,
        kind: 'input',
        prompt: `Ein elektrisches Gerät arbeitet bei ${u} V und einer Stromstärke von ${i} A. Wie groß ist seine Leistung P in Watt (W)?`,
        correctAnswer: String(p),
        acceptedAnswers: [String(p)],
        placeholder: 'Watt...',
        hint: 'Formel: P = U · I.',
        explanation: `P = ${u} V · ${i} A = ${p} W.`,
      });
    } else if (v === 3) {
      // Temperature Celsius <-> Kelvin
      const c = randInt(-20, 120);
      const k = c + 273;
      add({
        id: uid('phy_tk'),
        subjectId: 'physik',
        topicId,
        difficulty,
        kind: 'input',
        prompt: `Rechne die Temperatur ${c} °C in Kelvin (K) um (verwende 0 °C ≈ 273 K)!`,
        correctAnswer: String(k),
        acceptedAnswers: [String(k)],
        placeholder: 'Kelvin...',
        hint: 'Addiere einfach 273 zur Celsius-Temperatur!',
        explanation: `${c} °C + 273 = ${k} K.`,
      });
    } else if (v === 4 && grade >= 7) {
      // Weight Force F = m * g (g = 10 N/kg) or Work W = F * s
      if (Math.random() < 0.5) {
        const m = randInt(2, 45);
        const f = m * 10;
        add({
          id: uid('phy_fg'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Wie groß ist die Gewichtskraft F_G (in Newton) eines Gegenstands mit der Masse ${m} kg auf der Erde (g ≈ 10 N/kg)?`,
          correctAnswer: String(f),
          acceptedAnswers: [String(f)],
          placeholder: 'Newton...',
          hint: 'F_G = m · g (Masse mal Ortsfaktor 10 N/kg).',
          explanation: `F_G = ${m} kg · 10 N/kg = ${f} N.`,
        });
      } else {
        const f = randInt(4, 25) * 10;
        const s = randInt(2, 12);
        const w = f * s;
        add({
          id: uid('phy_w'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Eine Kiste wird mit einer Kraft von ${f} N genau ${s} m weit geschoben. Wie viel mechanische Arbeit W (in Joule) wird verrichtet?`,
          correctAnswer: String(w),
          acceptedAnswers: [String(w)],
          placeholder: 'Joule...',
          hint: 'Formel: W = F · s (1 N·m = 1 J).',
          explanation: `W = ${f} N · ${s} m = ${w} J.`,
        });
      }
    } else if (v === 5 && grade >= 8) {
      // m/s <-> km/h conversion
      const ms = pick([5, 10, 15, 20, 25, 30, 35, 40]);
      const kmh = Math.round(ms * 3.6);
      if (Math.random() < 0.5) {
        add({
          id: uid('phy_kmh'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Rechne die Geschwindigkeit ${ms} m/s in km/h um!`,
          correctAnswer: String(kmh),
          acceptedAnswers: [String(kmh)],
          placeholder: 'km/h...',
          hint: 'Von m/s nach km/h multipliziert man mit 3,6!',
          explanation: `${ms} m/s · 3,6 = ${kmh} km/h.`,
        });
      } else {
        add({
          id: uid('phy_ms'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Rechne die Geschwindigkeit ${kmh} km/h in m/s um!`,
          correctAnswer: String(ms),
          acceptedAnswers: [String(ms)],
          placeholder: 'm/s...',
          hint: 'Von km/h nach m/s teilt man durch 3,6!',
          explanation: `${kmh} km/h : 3,6 = ${ms} m/s.`,
        });
      }
    } else if (v === 6 && grade >= 9 && difficulty === 'hard') {
      // Radioactive Half-Life!
      const halfLives = randInt(2, 5);
      const finalN = pick([10, 25, 50, 100]);
      const startN = finalN * (1 << halfLives);
      const tHalf = pick([2, 5, 10, 30]);
      const totalTime = halfLives * tHalf;
      add({
        id: uid('phy_hl'),
        subjectId: 'physik',
        topicId,
        difficulty,
        kind: 'input',
        prompt: `Ein radioaktives Präparat startet mit ${startN} Kernen und hat eine Halbwertszeit von ${tHalf} Tagen. Wie viele Kerne sind nach ${totalTime} Tagen noch vorhanden?`,
        correctAnswer: String(finalN),
        acceptedAnswers: [String(finalN)],
        placeholder: 'Kerne...',
        hint: `Es vergehen ${totalTime} : ${tHalf} = ${halfLives} Halbwertszeiten — halbiere ${startN} genau ${halfLives}-mal!`,
        explanation: `${startN} / 2^${halfLives} = ${finalN} Kerne.`,
      });
    } else {
      // SI Unit matching!
      const pairs: MatchPair[] = [
        { left: 'Kraft F', right: 'Newton (N)' },
        { left: 'Energie / Arbeit', right: 'Joule (J)' },
        { left: 'Leistung P', right: 'Watt (W)' },
        { left: 'Spannung U', right: 'Volt (V)' },
        { left: 'Stromstärke I', right: 'Ampere (A)' },
        { left: 'Widerstand R', right: 'Ohm (Ω)' },
        { left: 'Frequenz f', right: 'Hertz (Hz)' },
        { left: 'Druck p', right: 'Pascal (Pa)' },
      ];
      const trio = shuffle(pairs).slice(0, 3);
      add(
        {
          id: uid('phy_si'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'match',
          prompt: `Ordne die physikalischen Größen ihren SI-Einheiten zu (${trio.map((t) => t.left).join(', ')})!`,
          matchPairs: trio,
          correctAnswer: 'matched',
          hint: 'Ordne jede physikalische Größe der passenden Messeinheit rechts zu.',
          explanation: trio.map((t) => `${t.left} → ${t.right}`).join(' · '),
        },
        allowFallback
      );
    }

    if (v === 8) {
      // Density rho = m / V
      const rho = pick([2, 3, 4, 5, 8, 9]);
      const vol = randInt(3, 14);
      const mass = rho * vol;
      add(
        {
          id: uid('phy_rho'),
          subjectId: 'physik',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Dichte: Ein Körper hat eine Masse von ${mass} g und ein Volumen von ${vol} cm³. Wie groß ist seine Dichte in g/cm³?`,
          correctAnswer: String(rho),
          acceptedAnswers: [String(rho)],
          placeholder: 'g/cm³...',
          hint: 'Formel: Dichte ρ = Masse m / Volumen V!',
          explanation: `ρ = ${mass} g : ${vol} cm³ = ${rho} g/cm³.`,
        },
        allowFallback
      );
    } else if (v === 9) {
      // Lever Law F1 * l1 = F2 * l2
      const f1 = pick([10, 20, 30, 40, 50, 60]);
      const l1 = randInt(2, 6);
      const l2 = pick([2, 3, 4, 5].filter((x) => (f1 * l1) % x === 0));
      if (l2) {
        const f2 = (f1 * l1) / l2;
        add(
          {
            id: uid('phy_lev'),
            subjectId: 'physik',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Hebelgesetz (Gleichgewicht): Links wirkt F₁ = ${f1} N am Hebelarm l₁ = ${l1} m. Welche Kraft F₂ (in N) ist rechts am Hebelarm l₂ = ${l2} m nötig?`,
            correctAnswer: String(f2),
            acceptedAnswers: [String(f2)],
            placeholder: 'Newton...',
            hint: `Im Gleichgewicht gilt F₁ · l₁ = F₂ · l₂ → F₂ = (${f1} · ${l1}) : ${l2}!`,
            explanation: `F₂ = ${f1 * l1} : ${l2} = ${f2} N.`,
          },
          allowFallback
        );
      }
    } else if (v === 10 && grade >= 8) {
      // Wave velocity v = lambda * f OR Acceleration a = dv / dt
      if (Math.random() < 0.5) {
        const freq = randInt(2, 15) * 2;
        const lambda = randInt(2, 9);
        const vel = freq * lambda;
        add(
          {
            id: uid('phy_wav'),
            subjectId: 'physik',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Wellenphysik: Eine Welle hat die Wellenlänge λ = ${lambda} m und die Frequenz f = ${freq} Hz. Wie groß ist ihre Ausbreitungsgeschwindigkeit c (in m/s)?`,
            correctAnswer: String(vel),
            acceptedAnswers: [String(vel)],
            placeholder: 'm/s...',
            hint: 'Formel: c = λ · f!',
            explanation: `c = ${lambda} m · ${freq} Hz = ${vel} m/s.`,
          },
          allowFallback
        );
      } else {
        const acc = randInt(2, 8);
        const dt = randInt(3, 9);
        const dv = acc * dt;
        add(
          {
            id: uid('phy_acc'),
            subjectId: 'physik',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Beschleunigung: Ein Fahrzeug beschleunigt aus dem Stand in ${dt} Sekunden auf ${dv} m/s. Wie groß ist die Beschleunigung a (in m/s²)?`,
            correctAnswer: String(acc),
            acceptedAnswers: [String(acc)],
            placeholder: 'm/s²...',
            hint: 'Formel: a = Δv / Δt!',
            explanation: `a = ${dv} m/s : ${dt} s = ${acc} m/s².`,
          },
          allowFallback
        );
      }
    }
  }

  return out;
}

// ============================================================================
// 3. CHEMIE (KLASSE 7–10) — PERIODIC TABLE + MOLECULES + ORGANIC GENERATOR
// ============================================================================

interface ElementRow {
  z: number;
  mass: number;
  symbol: string;
  name: string;
  group: string;
  kind: 'Metall' | 'Nichtmetall' | 'Edelgas' | 'Halbmetall';
  tier: DifficultyTier;
}

const ELEMENTS: ElementRow[] = [
  { z: 1, mass: 1, symbol: 'H', name: 'Wasserstoff', group: '1. Hauptgruppe', kind: 'Nichtmetall', tier: 'easy' },
  { z: 2, mass: 4, symbol: 'He', name: 'Helium', group: '8. Hauptgruppe', kind: 'Edelgas', tier: 'easy' },
  { z: 3, mass: 7, symbol: 'Li', name: 'Lithium', group: '1. Hauptgruppe', kind: 'Metall', tier: 'medium' },
  { z: 6, mass: 12, symbol: 'C', name: 'Kohlenstoff', group: '4. Hauptgruppe', kind: 'Nichtmetall', tier: 'easy' },
  { z: 7, mass: 14, symbol: 'N', name: 'Stickstoff', group: '5. Hauptgruppe', kind: 'Nichtmetall', tier: 'easy' },
  { z: 8, mass: 16, symbol: 'O', name: 'Sauerstoff', group: '6. Hauptgruppe', kind: 'Nichtmetall', tier: 'easy' },
  { z: 9, mass: 19, symbol: 'F', name: 'Fluor', group: '7. Hauptgruppe', kind: 'Nichtmetall', tier: 'medium' },
  { z: 10, mass: 20, symbol: 'Ne', name: 'Neon', group: '8. Hauptgruppe', kind: 'Edelgas', tier: 'medium' },
  { z: 11, mass: 23, symbol: 'Na', name: 'Natrium', group: '1. Hauptgruppe', kind: 'Metall', tier: 'easy' },
  { z: 12, mass: 24, symbol: 'Mg', name: 'Magnesium', group: '2. Hauptgruppe', kind: 'Metall', tier: 'easy' },
  { z: 13, mass: 27, symbol: 'Al', name: 'Aluminium', group: '3. Hauptgruppe', kind: 'Metall', tier: 'easy' },
  { z: 14, mass: 28, symbol: 'Si', name: 'Silicium', group: '4. Hauptgruppe', kind: 'Halbmetall', tier: 'medium' },
  { z: 15, mass: 31, symbol: 'P', name: 'Phosphor', group: '5. Hauptgruppe', kind: 'Nichtmetall', tier: 'medium' },
  { z: 16, mass: 32, symbol: 'S', name: 'Schwefel', group: '6. Hauptgruppe', kind: 'Nichtmetall', tier: 'easy' },
  { z: 17, mass: 35, symbol: 'Cl', name: 'Chlor', group: '7. Hauptgruppe', kind: 'Nichtmetall', tier: 'easy' },
  { z: 18, mass: 40, symbol: 'Ar', name: 'Argon', group: '8. Hauptgruppe', kind: 'Edelgas', tier: 'hard' },
  { z: 19, mass: 39, symbol: 'K', name: 'Kalium', group: '1. Hauptgruppe', kind: 'Metall', tier: 'medium' },
  { z: 20, mass: 40, symbol: 'Ca', name: 'Calcium', group: '2. Hauptgruppe', kind: 'Metall', tier: 'medium' },
  { z: 26, mass: 56, symbol: 'Fe', name: 'Eisen', group: 'Nebengruppe', kind: 'Metall', tier: 'easy' },
  { z: 29, mass: 64, symbol: 'Cu', name: 'Kupfer', group: 'Nebengruppe', kind: 'Metall', tier: 'easy' },
  { z: 30, mass: 65, symbol: 'Zn', name: 'Zink', group: 'Nebengruppe', kind: 'Metall', tier: 'medium' },
  { z: 35, mass: 80, symbol: 'Br', name: 'Brom', group: '7. Hauptgruppe', kind: 'Nichtmetall', tier: 'hard' },
  { z: 47, mass: 108, symbol: 'Ag', name: 'Silber', group: 'Nebengruppe', kind: 'Metall', tier: 'medium' },
  { z: 53, mass: 127, symbol: 'I', name: 'Iod', group: '7. Hauptgruppe', kind: 'Nichtmetall', tier: 'hard' },
  { z: 79, mass: 197, symbol: 'Au', name: 'Gold', group: 'Nebengruppe', kind: 'Metall', tier: 'easy' },
  { z: 80, mass: 201, symbol: 'Hg', name: 'Quecksilber', group: 'Nebengruppe', kind: 'Metall', tier: 'hard' },
  { z: 82, mass: 207, symbol: 'Pb', name: 'Blei', group: '4. Hauptgruppe', kind: 'Metall', tier: 'hard' },
];

interface MoleculeRow {
  formula: string;
  name: string;
  totalAtoms: number;
  molarMass: number;
  note: string;
}

const MOLECULES: MoleculeRow[] = [
  { formula: 'H₂O', name: 'Wasser', totalAtoms: 3, molarMass: 18, note: '2×H + 1×O' },
  { formula: 'CO₂', name: 'Kohlenstoffdioxid', totalAtoms: 3, molarMass: 44, note: '1×C + 2×O' },
  { formula: 'CH₄', name: 'Methan', totalAtoms: 5, molarMass: 16, note: '1×C + 4×H' },
  { formula: 'NH₃', name: 'Ammoniak', totalAtoms: 4, molarMass: 17, note: '1×N + 3×H' },
  { formula: 'HCl', name: 'Chlorwasserstoff (Salzsäure)', totalAtoms: 2, molarMass: 36, note: '1×H + 1×Cl' },
  { formula: 'NaCl', name: 'Natriumchlorid (Kochsalz)', totalAtoms: 2, molarMass: 58, note: '1×Na + 1×Cl' },
  { formula: 'H₂SO₄', name: 'Schwefelsäure', totalAtoms: 7, molarMass: 98, note: '2×H + 1×S + 4×O' },
  { formula: 'NaOH', name: 'Natriumhydroxid (Natronlauge)', totalAtoms: 3, molarMass: 40, note: '1×Na + 1×O + 1×H' },
  { formula: 'CaCO₃', name: 'Calciumcarbonat (Kalk)', totalAtoms: 5, molarMass: 100, note: '1×Ca + 1×C + 3×O' },
  { formula: 'O₃', name: 'Ozon', totalAtoms: 3, molarMass: 48, note: '3×O' },
  { formula: 'H₂O₂', name: 'Wasserstoffperoxid', totalAtoms: 4, molarMass: 34, note: '2×H + 2×O' },
  { formula: 'C₆H₁₂O₆', name: 'Glucose (Traubenzucker)', totalAtoms: 24, molarMass: 180, note: '6×C + 12×H + 6×O' },
  { formula: 'C₂H₅OH', name: 'Ethanol (Trinkalkohol)', totalAtoms: 9, molarMass: 46, note: '2×C + 6×H + 1×O' },
  { formula: 'HNO₃', name: 'Salpetersäure', totalAtoms: 5, molarMass: 63, note: '1×H + 1×N + 3×O' },
  { formula: 'Fe₂O₃', name: 'Eisen(III)-oxid (Rost)', totalAtoms: 5, molarMass: 160, note: '2×Fe + 3×O' },
];

const ALKANES = [
  { n: 1, name: 'Methan', formula: 'CH₄' },
  { n: 2, name: 'Ethan', formula: 'C₂H₆' },
  { n: 3, name: 'Propan', formula: 'C₃H₈' },
  { n: 4, name: 'Butan', formula: 'C₄H₁₀' },
  { n: 5, name: 'Pentan', formula: 'C₅H₁₂' },
  { n: 6, name: 'Hexan', formula: 'C₆H₁₄' },
  { n: 7, name: 'Heptan', formula: 'C₇H₁₆' },
  { n: 8, name: 'Octan', formula: 'C₈H₁₈' },
  { n: 9, name: 'Nonan', formula: 'C₉H₂₀' },
  { n: 10, name: 'Decan', formula: 'C₁₀H₂₂' },
];

const CHEMIE_CONCEPTS: ConceptCard[] = [
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welches Trennverfahren nutzt unterschiedliche Siedepunkte, um Flüssigkeiten zu trennen?',
    correct: 'Destillation',
    wrongs: ['Filtration', 'Magnetscheiden', 'Sieben'],
    hint: 'Eine Flüssigkeit verdampft früher und wird im Kühler wieder flüssig!',
    explanation: 'Bei der Destillation werden flüssige Gemische anhand ihrer Siedetemperaturen getrennt.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welches Gas macht etwa 78 % unserer Atemluft aus?',
    correct: 'Stickstoff (N₂)',
    wrongs: ['Sauerstoff (O₂)', 'Kohlenstoffdioxid (CO₂)', 'Helium (He)'],
    hint: 'Sauerstoff sind nur ca. 21 %!',
    explanation: 'Luft besteht zu ca. 78 % aus Stickstoff, 21 % Sauerstoff und 1 % Edelgasen/CO₂.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Wie nennt man eine chemische Reaktion, bei der Wärmeenergie an die Umgebung abgegeben wird?',
    correct: 'Exotherme Reaktion',
    wrongs: ['Endotherme Reaktion', 'Sublimation', 'Kondensation'],
    hint: '„exo“ = nach außen!',
    explanation: 'Bei exothermen Reaktionen (z. B. Verbrennung) wird Energie frei.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welche Farbe zeigt Universalindikator in einer stark sauren Lösung (z. B. pH 2)?',
    correct: 'Rot',
    wrongs: ['Blau', 'Grün', 'Violett'],
    hint: 'Sauer = Rot/Orange, Neutral = Grün, Alkalisch = Blau/Violett.',
    explanation: 'Säuren färben Universalindikator rot, Laugen färben ihn blau bis violett.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Was entsteht bei einer Neutralisation aus einer Säure und einer Lauge?',
    correct: 'Ein Salz und Wasser',
    wrongs: ['Reines Metall und Sauerstoff', 'Zucker und Kohlenstoff', 'Nur Wasserstoffgas'],
    hint: 'H⁺-Ionen und OH⁻-Ionen reagieren zu H₂O!',
    explanation: 'Säure + Base (Lauge) → Salz + Wasser (exotherme Neutralisation).',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Warum sind Edelgase (8. Hauptgruppe) extrem reaktionsträge?',
    correct: 'Ihre äußerste Elektronenschale ist vollständig besetzt (Oktettregel)',
    wrongs: ['Sie besitzen keine Protonen', 'Sie sind immer fest', 'Sie bestehen nur aus Neutronen'],
    hint: 'Die Edelgaskonfiguration ist energetisch besonders stabil!',
    explanation: 'Mit voll besetzter Valenzschale haben Edelgase keinen Drang, Elektronen abzugeben oder aufzunehmen.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Was versteht man im erweiterten Redox-Begriff unter einer Oxidation?',
    correct: 'Elektronenabgabe eines Teilchens',
    wrongs: ['Elektronenaufnahme eines Teilchens', 'Protonenabgabe einer Säure', 'Spaltung eines Atomkerns'],
    hint: 'Merksatz: Oxidation = Elektronenabgabe, Reduktion = Elektronenaufnahme!',
    explanation: 'Bei jeder Redoxreaktion gibt das Reduktionsmittel Elektronen ab (Oxidation).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Art der chemischen Bindung liegt zwischen zwei Nichtmetall-Atomen (z. B. in H₂O oder CH₄) vor?',
    correct: 'Elektronenpaarbindung (kovalente Bindung)',
    wrongs: ['Metallbindung', 'Ionenbindung', 'Kernbindung'],
    hint: 'Die Atome teilen sich gemeinsame Valenzelektronen!',
    explanation: 'Nichtmetalle erreichen die Edelgaskonfiguration durch gemeinsame Elektronenpaare.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche funktionelle Gruppe kennzeichnet alle Alkohole (Alkanole wie Ethanol)?',
    correct: 'Hydroxylgruppe (-OH)',
    wrongs: ['Carboxylgruppe (-COOH)', 'Aminogruppe (-NH₂)', 'Aldehydgruppe (-CHO)'],
    hint: 'Schau dir die Formel C₂H₅OH genau an!',
    explanation: 'Alkanole tragen die charakteristische Hydroxylgruppe (-OH).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche funktionelle Gruppe besitzen Carbonsäuren (z. B. Essigsäure)?',
    correct: 'Carboxylgruppe (-COOH)',
    wrongs: ['Hydroxylgruppe (-OH)', 'Estergruppe (-COO-)', 'Methylgruppe (-CH₃)'],
    hint: 'Eine Kombination aus Carbonyl- und Hydroxylgruppe am selben C-Atom.',
    explanation: 'Carbonsäuren enthalten stets die saure -COOH-Gruppe.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Welches Trennverfahren nutzt unterschiedliche Siedetemperaturen, um z. B. Alkohol und Wasser zu trennen?',
    correct: 'Destillation',
    wrongs: ['Filtration', 'Magnetscheidung', 'Sieben'],
    hint: 'Verdampfen und anschließendes Kondensieren im Kühler!',
    explanation: 'Bei der Destillation verdampft der Stoff mit dem niedrigeren Siedepunkt zuerst.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Wie nennt man eine chemische Reaktion, bei der Wärmeenergie an die Umgebung abgegeben wird?',
    correct: 'Exotherme Reaktion',
    wrongs: ['Endotherme Reaktion', 'Katalytische Lösung', 'Osmose'],
    hint: 'Griechisch „exo“ = nach außen (z. B. Verbrennung)!',
    explanation: 'Bei exothermen Reaktionen wird Energie (oft als Wärme oder Licht) freigesetzt.',
  },
  {
    minGrade: 7,
    difficulty: 'easy',
    prompt: 'Woran erkennt man eine chemische Reaktion eindeutig im Gegensatz zu einem rein physikalischen Vorgang?',
    correct: 'Es entstehen neue Stoffe mit neuen Eigenschaften (Stoffumwandlung)',
    wrongs: ['Ein Stoff ändert nur seine Form', 'Wasser wird warm', 'Salz löst sich in Wasser auf'],
    hint: 'Aus Edukten entstehen völlig neue Produkte!',
    explanation: 'Bei jeder chemischen Reaktion werden Bindungen gelöst und neu geknüpft – es entstehen neue Stoffe.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welche Aufgabe erfüllt ein „Katalysator“ bei einer chemischen Reaktion?',
    correct: 'Er senkt die Aktivierungsenergie und beschleunigt die Reaktion, ohne selbst verbraucht zu werden',
    wrongs: ['Er stoppt jede Reaktion dauerhaft', 'Er verdoppelt die Masse der Produkte', 'Er wird vollständig in Wasser umgewandelt'],
    hint: 'Am Ende liegt der Katalysator unverändert wieder vor!',
    explanation: 'Katalysatoren eröffnen einen energetisch günstigeren Reaktionsweg und bleiben unverbraucht.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Was besagt die „Edelgasregel“ (Oktettregel) für Atome der Hauptgruppen?',
    correct: 'Atome streben eine voll besetzte Außenschale mit 8 Valenzelektronen (bei H/He: 2) an',
    wrongs: ['Alle Atome wollen genau 100 Neutronen besitzen', 'Atome geben immer alle Protonen ab', 'Nur Metalle können reagieren'],
    hint: 'Darum sind Edelgase (8. Hauptgruppe) extrem reaktionsträge!',
    explanation: 'Um die stabile Edelgaskonfiguration zu erreichen, bilden Atome Ionen oder Elektronenpaarbindungen.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welche Art chemischer Bindung liegt im Kochsalz (NaCl) vor?',
    correct: 'Ionenbindung (zwischen Na⁺-Kationen und Cl⁻-Anionen)',
    wrongs: ['Metallbindung', 'Unpolare Elektronenpaarbindung', 'Wasserstoffbrücke'],
    hint: 'Metall (Natrium) + Nichtmetall (Chlor) → Elektronenübertragung!',
    explanation: 'Natrium gibt ein Elektron an Chlor ab; die entgegengesetzt geladenen Ionen bilden ein Ionengitter.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Wie nennt man eine Reaktion zwischen einer Säure und einer Lauge, bei der ein Salz und Wasser entstehen?',
    correct: 'Neutralisation',
    wrongs: ['Sublimation', 'Polymerisation', 'Elektrolyse'],
    hint: 'H₃O⁺ + OH⁻ → 2 H₂O!',
    explanation: 'Bei der Neutralisation reagieren Oxonium- und Hydroxid-Ionen zu neutralem Wasser.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Was bedeutet „Oxidation“ im erweiterten Redox-Begriff der Chemie?',
    correct: 'Elektronenabgabe eines Atoms, Ions oder Moleküls',
    wrongs: ['Elektronenaufnahme', 'Protonenabgabe', 'Abkühlung unter 0 °C'],
    hint: 'Merksatz: Oxidation = Elektronenabgabe, Reduktion = Elektronenaufnahme!',
    explanation: 'Bei jeder Redoxreaktion gibt das Reduktionsmittel Elektronen ab (wird oxidiert) und der Partner nimmt sie auf.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche funktionelle Gruppe kennzeichnet Alkohole wie Ethanol (C₂H₅OH)?',
    correct: 'Hydroxylgruppe (-OH)',
    wrongs: ['Carboxylgruppe (-COOH)', 'Aminogruppe (-NH₂)', 'Aldehydgruppe (-CHO)'],
    hint: 'Direkt am Ende der Formel C₂H₅OH sichtbar!',
    explanation: 'Alkanole besitzen die polare Hydroxylgruppe (-OH), die Wasserstoffbrücken ermöglicht.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Stoffklasse entsteht bei der Reaktion einer Carbonsäure mit einem Alkohol (Veresterung)?',
    correct: 'Ester (oft fruchtig riechende Aromastoffe) + Wasser',
    wrongs: ['Alkane + Sauerstoff', 'Edelgase', 'Reine Metalle'],
    hint: 'Typisch für Bananen-, Ananas- oder Birnenaroma!',
    explanation: 'Säure + Alkohol reagieren unter Wasserabspaltung zu einem Ester.',
  },
];

export function generateChemieQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const add = makeFreshAdder(out, recentKeys);

  const conceptLimit = Math.min(6, Math.max(2, Math.floor(count * 0.3)));
  let conceptsAdded = 0;
  for (const c of shuffle(CHEMIE_CONCEPTS.filter((x) => x.minGrade <= grade && x.difficulty === difficulty))) {
    if (conceptsAdded >= conceptLimit) break;
    if (
      add({
        id: uid('ch_c'),
        subjectId: 'chemie',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: c.prompt,
        options: shuffle([c.correct, ...c.wrongs]),
        correctAnswer: c.correct,
        hint: c.hint,
        explanation: c.explanation,
      })
    ) {
      conceptsAdded++;
    }
  }

  let attempts = 0;
  while (out.length < count && attempts < count * 10) {
    attempts++;
    const allowFallback = attempts > count * 7;
    const v = randInt(0, 8);
    const el = pick(ELEMENTS);

    if (v === 0) {
      // Element Symbol <-> Name
      const allNames = ELEMENTS.map((e) => e.name);
      const allSymbols = ELEMENTS.map((e) => e.symbol);
      if (Math.random() < 0.5) {
        add({
          id: uid('ch_sym'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Welches chemische Element hat das Elementsymbol „${el.symbol}“?`,
          options: shuffle([el.name, ...pickWrongStrings(allNames, el.name)]),
          correctAnswer: el.name,
          hint: `Ordnungszahl ${el.z} im Periodensystem (${el.kind}).`,
          explanation: `Das Symbol ${el.symbol} steht für ${el.name} (Ordnungszahl ${el.z}).`,
        });
      } else {
        add({
          id: uid('ch_nam'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Wie lautet das chemische Symbol für das Element ${el.name}?`,
          options: shuffle([el.symbol, ...pickWrongStrings(allSymbols, el.symbol)]),
          correctAnswer: el.symbol,
          hint: `Das Symbol stammt oft vom lateinischen Namen (Ordnungszahl ${el.z}).`,
          explanation: `${el.name} trägt im Periodensystem das Symbol ${el.symbol}.`,
        });
      }
    } else if (v === 1) {
      // Atomic structure: Neutrons = Mass - Z (or Protons = Z)
      if (difficulty === 'easy') {
        add({
          id: uid('ch_pro'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Das Element ${el.name} (${el.symbol}) hat die Ordnungszahl ${el.z}. Wie viele Protonen befinden sich im Atomkern?`,
          correctAnswer: String(el.z),
          acceptedAnswers: [String(el.z)],
          placeholder: 'Protonen...',
          hint: 'Die Ordnungszahl entspricht immer genau der Protonenzahl!',
          explanation: `Ordnungszahl = Protonenzahl = ${el.z}.`,
        });
      } else {
        const neutrons = el.mass - el.z;
        add({
          id: uid('ch_neu'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Ein ${el.name}-Atom (${el.symbol}) hat die Ordnungszahl ${el.z} und die Massenzahl ${el.mass}. Wie viele Neutronen hat sein Kern?`,
          correctAnswer: String(neutrons),
          acceptedAnswers: [String(neutrons)],
          placeholder: 'Neutronen...',
          hint: 'Neutronenzahl = Massenzahl − Ordnungszahl!',
          explanation: `${el.mass} − ${el.z} = ${neutrons} Neutronen.`,
        });
      }
    } else if (v === 2) {
      // Molecular formula <-> Name or Atom count
      const mol = pick(MOLECULES);
      if (difficulty === 'hard' && grade >= 9) {
        add({
          id: uid('ch_molm'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Wie groß ist die ungefähre molare Masse M von ${mol.name} (${mol.formula}) in g/mol?`,
          options: uniqueNumberDistractors(mol.molarMass, [-16, -12, -2, 2, 12, 16, 28]),
          correctAnswer: String(mol.molarMass),
          hint: `Addiere die Atommassen aller Atome in ${mol.formula} (${mol.note}; H=1, C=12, N=14, O=16, Na=23, S=32, Cl=35,5).`,
          explanation: `M(${mol.formula}) ≈ ${mol.molarMass} g/mol.`,
        });
      } else if (Math.random() < 0.5) {
        add({
          id: uid('ch_molf'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Welcher Stoff verbirgt sich hinter der chemischen Formel ${mol.formula}?`,
          options: shuffle([mol.name, ...pickWrongStrings(MOLECULES.map((m) => m.name), mol.name)]),
          correctAnswer: mol.name,
          hint: `Bestandteile: ${mol.note}.`,
          explanation: `${mol.formula} ist die chemische Formel für ${mol.name}.`,
        });
      } else {
        add({
          id: uid('ch_mola'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Aus wie vielen Atomen besteht genau eine Formeleinheit ${mol.formula} (${mol.name}) insgesamt?`,
          correctAnswer: String(mol.totalAtoms),
          acceptedAnswers: [String(mol.totalAtoms)],
          placeholder: 'Anzahl Atome...',
          hint: 'Zähle alle tiefgestellten Zahlen zusammen (steht keine Zahl, zählt das Atom 1-mal)!',
          explanation: `${mol.formula} hat ${mol.note} → insgesamt ${mol.totalAtoms} Atome.`,
        });
      }
    } else if (v === 3) {
      // pH Scale classification!
      const ph = randInt(1, 14);
      const ans = ph < 7 ? 'Sauer' : ph === 7 ? 'Neutral' : 'Alkalisch (basisch)';
      add({
        id: uid('ch_ph'),
        subjectId: 'chemie',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Eine wässrige Lösung hat den pH-Wert ${ph}. Wie reagiert diese Lösung?`,
        options: ['Sauer', 'Neutral', 'Alkalisch (basisch)', 'Edelgasförmig'],
        correctAnswer: ans,
        hint: 'pH < 7 = sauer, pH = 7 = neutral, pH > 7 = alkalisch (basisch).',
        explanation: `Ein pH-Wert von ${ph} ist ${ans.toLowerCase()}.`,
      });
    } else if (v === 4 && grade >= 9) {
      // Alkanes homologous series C_n H_{2n+2}
      const alk = pick(ALKANES);
      if (Math.random() < 0.5) {
        const hCount = 2 * alk.n + 2;
        add({
          id: uid('ch_alkh'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Homologe Reihe der Alkane (CₙH₂ₙ₊₂): Wie viele Wasserstoffatome besitzt ${alk.name} (${alk.n} C-Atome)?`,
          correctAnswer: String(hCount),
          acceptedAnswers: [String(hCount)],
          placeholder: 'H-Atome...',
          hint: `Setze n = ${alk.n} in 2·n + 2 ein!`,
          explanation: `${alk.name} hat die Summenformel ${alk.formula}, also ${hCount} H-Atome.`,
        });
      } else {
        add({
          id: uid('ch_alkn'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Wie heißt das Alkan mit der Summenformel ${alk.formula}?`,
          options: shuffle([alk.name, ...pickWrongStrings(ALKANES.map((a) => a.name), alk.name)]),
          correctAnswer: alk.name,
          hint: 'Methan (1), Ethan (2), Propan (3), Butan (4), Pentan (5), Hexan (6)...',
          explanation: `${alk.formula} (${alk.n} C-Atome) heißt ${alk.name}.`,
        });
      }
    } else {
      // Match 3 random elements <-> symbols
      const trio = shuffle(ELEMENTS).slice(0, 3);
      add(
        {
          id: uid('ch_match'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'match',
          prompt: `Verbinde die chemischen Elemente mit ihrem Symbol (${trio.map((e) => e.name).join(', ')})!`,
          matchPairs: trio.map((e) => ({ left: e.name, right: e.symbol })),
          correctAnswer: 'matched',
          hint: 'Ordne links den Elementnamen dem passenden Symbol rechts zu.',
          explanation: trio.map((e) => `${e.name} = ${e.symbol}`).join(' · '),
        },
        allowFallback
      );
    }

    if (v === 7) {
      // Main group -> Valence electrons (Außenelektronen)
      const mainGroupEl = pick(ELEMENTS.filter((e) => e.group.endsWith('Hauptgruppe') && e.symbol !== 'He'));
      const val = parseInt(mainGroupEl.group, 10);
      if (!Number.isNaN(val)) {
        add(
          {
            id: uid('ch_val'),
            subjectId: 'chemie',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Periodensystem: ${mainGroupEl.name} (${mainGroupEl.symbol}) steht in der ${mainGroupEl.group}. Wie viele Außenelektronen (Valenzelektronen) besitzt ein neutrales Atom?`,
            correctAnswer: String(val),
            acceptedAnswers: [String(val)],
            placeholder: 'Anzahl...',
            hint: 'Bei Hauptgruppenelementen entspricht die Hauptgruppennummer direkt der Zahl der Außenelektronen!',
            explanation: `${mainGroupEl.name} steht in der ${mainGroupEl.group} → genau ${val} Außenelektronen.`,
          },
          allowFallback
        );
      }
    } else if (v === 8) {
      // Conservation of mass (Lavoisier)
      const m1 = randInt(12, 85);
      const m2 = randInt(8, 65);
      const total = m1 + m2;
      add(
        {
          id: uid('ch_mass'),
          subjectId: 'chemie',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Gesetz von der Erhaltung der Masse: In einem geschlossenen Gefäß reagieren ${m1} g eines Metalls vollständig mit ${m2} g Sauerstoff. Wie viel Gramm wiegt das Reaktionsprodukt?`,
          correctAnswer: String(total),
          acceptedAnswers: [String(total)],
          placeholder: 'Gramm...',
          hint: 'Bei chemischen Reaktionen geht keine Masse verloren: m(Edukte) = m(Produkte)!',
          explanation: `${m1} g + ${m2} g = ${total} g Gesamtmasse.`,
        },
        allowFallback
      );
    }
  }

  return out;
}

// ============================================================================
// 4. BIOLOGIE (KLASSE 5–10) — DNA/mRNA GENERATOR + ECOSYSTEMS + ANATOMY
// ============================================================================

const ORGANELLES: Array<{ name: string; role: string; minGrade: number }> = [
  { name: 'Zellkern', role: 'Steuerzentrale mit Erbinformation (DNA)', minGrade: 5 },
  { name: 'Mitochondrien', role: 'Kraftwerke der Zelle (Zellatmung / ATP)', minGrade: 5 },
  { name: 'Chloroplasten', role: 'Ort der Fotosynthese in Pflanzenzellen', minGrade: 5 },
  { name: 'Zellmembran', role: 'Kontrolliert den Stoffaustausch der Zelle', minGrade: 5 },
  { name: 'Zellwand', role: 'Verleiht Pflanzenzellen feste Form & Schutz', minGrade: 5 },
  { name: 'Vakuole', role: 'Speichert Zellsaft und sorgt für Innendruck', minGrade: 5 },
  { name: 'Ribosomen', role: 'Stellen Proteine (Eiweiße) her', minGrade: 7 },
  { name: 'Zellplasma', role: 'Gelartige Grundsubstanz in der Zelle', minGrade: 5 },
  { name: 'Golgi-Apparat', role: 'Verpackt und versendet Proteine in Vesikeln', minGrade: 9 },
];

const VERTEBRATES: Array<{ animal: string; cls: string }> = [
  { animal: 'Delfin', cls: 'Säugetier' },
  { animal: 'Fledermaus', cls: 'Säugetier' },
  { animal: 'Igel', cls: 'Säugetier' },
  { animal: 'Blauwal', cls: 'Säugetier' },
  { animal: 'Pinguin', cls: 'Vogel' },
  { animal: 'Adler', cls: 'Vogel' },
  { animal: 'Strauß', cls: 'Vogel' },
  { animal: 'Krokodil', cls: 'Reptil' },
  { animal: 'Ringelnatter', cls: 'Reptil' },
  { animal: 'Schildkröte', cls: 'Reptil' },
  { animal: 'Zauneidechse', cls: 'Reptil' },
  { animal: 'Grasfrosch', cls: 'Amphibie (Lurch)' },
  { animal: 'Feuersalamander', cls: 'Amphibie (Lurch)' },
  { animal: 'Erdkröte', cls: 'Amphibie (Lurch)' },
  { animal: 'Forelle', cls: 'Fisch' },
  { animal: 'Weißer Hai', cls: 'Fisch' },
  { animal: 'Seepferdchen', cls: 'Fisch' },
];

const ORGANS: Array<{ organ: string; role: string; minGrade: number }> = [
  { organ: 'Herz', role: 'Pumpt Blut durch den gesamten Körperkreislauf', minGrade: 5 },
  { organ: 'Lunge', role: 'Nimmt Sauerstoff auf und gibt CO₂ ab', minGrade: 5 },
  { organ: 'Nieren', role: 'Filtern Abfallstoffe aus dem Blut und bilden Harn', minGrade: 5 },
  { organ: 'Leber', role: 'Entgiftet das Blut und produziert Gallenflüssigkeit', minGrade: 6 },
  { organ: 'Dünndarm', role: 'Nimmt Nährstoffe aus der verdauten Nahrung ins Blut auf', minGrade: 6 },
  { organ: 'Bauchspeicheldrüse', role: 'Bildet Insulin zur Regulierung des Blutzuckers', minGrade: 7 },
  { organ: 'Netzhaut (Retina)', role: 'Wandelt Lichtreize im Auge in Nervenimpulse um', minGrade: 7 },
  { organ: 'Kleinhirn', role: 'Koordiniert Gleichgewicht und feine Bewegungen', minGrade: 8 },
  { organ: 'Rote Blutkörperchen', role: 'Transportieren Sauerstoff mit Hilfe von Hämoglobin', minGrade: 6 },
  { organ: 'Weiße Blutkörperchen', role: 'Wehren Krankheitserreger im Immunsystem ab', minGrade: 7 },
  { organ: 'Blutplättchen', role: 'Sorgen für die Blutgerinnung bei Wunden', minGrade: 7 },
];

const BIO_CONCEPTS: ConceptCard[] = [
  {
    minGrade: 5,
    difficulty: 'easy',
    prompt: 'Welche Stoffe benötigen grüne Pflanzen für die Fotosynthese?',
    correct: 'Wasser, Kohlenstoffdioxid (CO₂) und Lichtenergie',
    wrongs: ['Sauerstoff und Kochsalz', 'Stickstoff und Dunkelheit', 'Zucker und Öl'],
    hint: 'Dabei entstehen Traubenzucker (Glucose) und Sauerstoff!',
    explanation: 'Aus Wasser + CO₂ + Licht stellen Pflanzen Glucose und Sauerstoff her.',
  },
  {
    minGrade: 5,
    difficulty: 'easy',
    prompt: 'Wie nennt man Lebewesen im Ökosystem, die abgestorbene Biomasse zu Mineralstoffen zersetzen (z. B. Pilze, Bakterien)?',
    correct: 'Destruenten (Zersetzer)',
    wrongs: ['Produzenten', 'Primärkonsumenten', 'Raubtiere'],
    hint: 'Sie schließen den Stoffkreislauf im Wald!',
    explanation: 'Destruenten bauen totes organisches Material wieder zu anorganischen Nährsalzen ab.',
  },
  {
    minGrade: 6,
    difficulty: 'medium',
    prompt: 'Welcher Unterschied besteht zwischen gleichwarmen und wechselwarmen Tieren?',
    correct: 'Gleichwarme Tiere halten ihre Körpertemperatur konstant, wechselwarme passen sie der Umgebung an',
    wrongs: ['Wechselwarme Tiere leben nur im Wasser', 'Gleichwarme Tiere haben keine Knochen', 'Wechselwarme Tiere können nicht atmen'],
    hint: 'Säugetiere & Vögel sind gleichwarm; Reptilien, Amphibien & Fische sind wechselwarm.',
    explanation: 'Gleichwarme Tiere sind temperaturunabhängig, brauchen dafür aber mehr Nahrung.',
  },
  {
    minGrade: 7,
    difficulty: 'medium',
    prompt: 'Worin unterscheiden sich Bakterien grundlegend von Viren?',
    correct: 'Bakterien sind echte Lebewesen mit eigenem Stoffwechsel, Viren brauchen zwingend eine Wirtszelle',
    wrongs: ['Viren sind viel größer als Bakterien', 'Bakterien lassen sich nicht mit Antibiotika bekämpfen', 'Viren besitzen Chloroplasten'],
    hint: 'Nur Bakterien besitzen eigene Zellen!',
    explanation: 'Bakterien sind einzellige Prokaryoten; Viren sind keine eigenen Lebewesen.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Wie nennt man die bewusste Gabe abgeschwächter Erreger, damit der Körper selbst Gedächtniszellen bildet?',
    correct: 'Aktive Schutzimpfung',
    wrongs: ['Passive Heilimpfung', 'Antibiotika-Kur', 'Osmose'],
    hint: 'Das Immunsystem wird selbst aktiv!',
    explanation: 'Bei der aktiven Impfung bildet das Immunsystem Antikörper und langfristige Gedächtniszellen.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Wie viele Chromosomen besitzt eine gesunde menschliche Körperzelle (diploider Satz)?',
    correct: '46 Chromosomen (23 Paare)',
    wrongs: ['23 Chromosomen', '12 Chromosomen', '92 Chromosomen'],
    hint: '23 von der Mutter + 23 vom Vater!',
    explanation: 'Körperzellen sind diploid (2n = 46), Keimzellen haploid (n = 23).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welche Art der Zellteilung erzeugt aus einer diploiden Zelle haploide Keimzellen (Ei- oder Samenzellen)?',
    correct: 'Meiose (Reifeteilung)',
    wrongs: ['Mitose', 'Photosynthese', 'Osmose'],
    hint: 'Dabei wird der Chromosomensatz halbiert!',
    explanation: 'Die Meiose halbiert den Chromosomensatz von 2n auf n und ermöglicht genetische Vielfalt.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welcher Evolutionsmechanismus wurde von Charles Darwin beschrieben?',
    correct: 'Natürliche Selektion („Überleben der am besten Angepassten“)',
    wrongs: ['Vererbung gezielt antrainierter Muskeln', 'Unveränderlichkeit aller Arten', 'Spontane Entstehung aus Steinen'],
    hint: 'Variation + Überproduktion + Auslese!',
    explanation: 'Individuen mit vorteilhaften Merkmalen haben im Schnitt mehr Nachkommen (Selektion).',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Wie heißt die Kontaktstelle, an der eine Nervenzelle ein Signal mithilfe von Neurotransmittern auf die nächste Zelle überträgt?',
    correct: 'Synapse',
    wrongs: ['Vakuole', 'Alveole', 'Stomata'],
    hint: 'Hier wird ein elektrisches in ein chemisches Signal umgewandelt.',
    explanation: 'An chemischen Synapsen überbrücken Botenstoffe (Neurotransmitter) den synaptischen Spalt.',
  },
  {
    minGrade: 5,
    difficulty: 'easy',
    prompt: 'Welche Blutgefäße führen das Blut vom Herzen WEG in den Körper?',
    correct: 'Arterien (Schlagadern)',
    wrongs: ['Venen', 'Bronchien', 'Nervenbahnen'],
    hint: 'A wie „Ab“ (weg vom Herzen)!',
    explanation: 'Arterien leiten Blut vom Herzen weg; Venen transportieren es zum Herzen zurück.',
  },
  {
    minGrade: 5,
    difficulty: 'easy',
    prompt: 'Welches Merkmal besitzen NUR Pflanzenzellen (und keine Tierzellen)?',
    correct: 'Zellwand, Chloroplasten und große Zentralvakuole',
    wrongs: ['Zellkern und Zellmembran', 'Mitochondrien', 'Ribosomen'],
    hint: 'Darum können Pflanzen Fotosynthese betreiben und stabil aufrecht stehen!',
    explanation: 'Pflanzenzellen unterscheiden sich durch Zellwand, Vakuole und Chloroplasten von Tierzellen.',
  },
  {
    minGrade: 6,
    difficulty: 'easy',
    prompt: 'Wie nennt man den Prozess, bei dem Insekten Blütenstaub von einer Blüte zur nächsten tragen?',
    correct: 'Bestäubung',
    wrongs: ['Keimung', 'Zellteilung', 'Verdunstung'],
    hint: 'Ohne Bienen gäbe es kaum Äpfel oder Kirschen!',
    explanation: 'Bei der Bestäubung gelangt Pollen auf die Narbe, wodurch Befruchtung und Fruchtbildung möglich werden.',
  },
  {
    minGrade: 7,
    difficulty: 'medium',
    prompt: 'Wie nennt man das Prinzip, nach dem Enzyme jeweils nur zu genau einem passenden Substrat passen?',
    correct: 'Schlüssel-Schloss-Prinzip (Substratspezifität)',
    wrongs: ['Hebelgesetz', 'Treibhauseffekt', 'Zufallsprinzip'],
    hint: 'Das aktive Zentrum des Enzyms passt räumlich exakt zum Substrat!',
    explanation: 'Enzyme sind Biokatalysatoren, die wegen ihrer räumlichen Struktur hochspezifisch arbeiten.',
  },
  {
    minGrade: 7,
    difficulty: 'medium',
    prompt: 'Welche Art der Zellteilung erzeugt zwei genetisch identische Tochterzellen für Wachstum und Heilung?',
    correct: 'Mitose',
    wrongs: ['Meiose', 'Osmose', 'Fotosynthese'],
    hint: 'Körperzellen teilen sich per Mitose; Keimzellen per Meiose!',
    explanation: 'Bei der Mitose bleibt der Chromosomensatz identisch (diploid → diploid).',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welche Form der Zellteilung halbiert den Chromosomensatz zur Bildung von Eizellen und Spermien?',
    correct: 'Meiose (Reifeteilung)',
    wrongs: ['Mitose', 'Plasmolyse', 'Diffusion'],
    hint: 'Aus 46 Chromosomen werden 23 Chromosomen pro Keimzelle!',
    explanation: 'Die Meiose erzeugt haploide Keimzellen und sorgt durch Rekombination für genetische Vielfalt.',
  },
  {
    minGrade: 8,
    difficulty: 'medium',
    prompt: 'Welche Funktion hat das Hormon Insulin aus der Bauchspeicheldrüse?',
    correct: 'Es senkt den Blutzuckerspiegel, indem Zellen Glucose aufnehmen',
    wrongs: ['Es erhöht die Körpertemperatur auf 42 °C', 'Es spaltet Knochen', 'Es färbt das Blut blau'],
    hint: 'Wichtiges Thema bei Diabetes mellitus!',
    explanation: 'Insulin wirkt wie ein Schlüssel, damit Glucose aus dem Blut in Muskel- und Leberzellen gelangt.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Welcher zentrale Mechanismus treibt laut Charles Darwin die Evolution voran?',
    correct: 'Natürliche Selektion (besser angepasste Individuen haben im Schnitt mehr Nachkommen)',
    wrongs: ['Vererbung trainierter Muskeln', 'Zufälliges Verschwinden aller Gene', 'Absichtliche Planung durch Pflanzen'],
    hint: 'Variation + Vererbung + Selektion!',
    explanation: 'Mutation und Rekombination erzeugen Vielfalt; die natürliche Auslese begünstigt vorteilhafte Merkmale.',
  },
  {
    minGrade: 9,
    difficulty: 'hard',
    prompt: 'Wie nennt man eine zufällige, dauerhafte Veränderung in der Basensequenz der DNA?',
    correct: 'Mutation',
    wrongs: ['Transpiration', 'Symbiose', 'Respiration'],
    hint: 'Quelle neuer Allele in der Evolution!',
    explanation: 'Mutationen verändern das Erbgut; sie können neutral, schädlich oder selten vorteilhaft sein.',
  },
  {
    minGrade: 8,
    difficulty: 'hard',
    prompt: 'Was beschreibt eine „Symbiose“ zwischen zwei verschiedenen Arten (z. B. Clownfisch & Seeanemone)?',
    correct: 'Ein Zusammenleben zum gegenseitigen Nutzen beider Partner',
    wrongs: ['Ein Partner schädigt den anderen (Parasitismus)', 'Beide Arten fressen einander auf', 'Die Arten begegnen sich niemals'],
    hint: 'Win-Win in der Natur!',
    explanation: 'In einer Symbiose profitieren beide Arten – etwa durch Schutz und Nahrung.',
  },
];

export function generateBiologieQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const add = makeFreshAdder(out, recentKeys);

  const conceptLimit = Math.min(6, Math.max(2, Math.floor(count * 0.3)));
  let conceptsAdded = 0;
  for (const c of shuffle(BIO_CONCEPTS.filter((x) => x.minGrade <= grade && x.difficulty === difficulty))) {
    if (conceptsAdded >= conceptLimit) break;
    if (
      add({
        id: uid('bio_c'),
        subjectId: 'biologie',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: c.prompt,
        options: shuffle([c.correct, ...c.wrongs]),
        correctAnswer: c.correct,
        hint: c.hint,
        explanation: c.explanation,
      })
    ) {
      conceptsAdded++;
    }
  }

  let attempts = 0;
  while (out.length < count && attempts < count * 10) {
    attempts++;
    const allowFallback = attempts > count * 7;
    const v = randInt(0, 7);

    if (v === 0 && grade >= 9) {
      // Procedural DNA complementary strand OR mRNA transcription!
      const bases = ['A', 'T', 'G', 'C'] as const;
      const len = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6;
      const strand = Array.from({ length: len }, () => pick(bases)).join('');
      const isRna = difficulty === 'hard' && Math.random() < 0.5;
      const comp = strand
        .split('')
        .map((b) =>
          isRna
            ? b === 'A'
              ? 'U'
              : b === 'T'
                ? 'A'
                : b === 'G'
                  ? 'C'
                  : 'G'
            : b === 'A'
              ? 'T'
              : b === 'T'
                ? 'A'
                : b === 'G'
                  ? 'C'
                  : 'G'
        )
        .join('');
      const wrongBases = isRna ? ['A', 'U', 'G', 'C'] : ['A', 'T', 'G', 'C'];
      const mutate = (s: string, pos: number) => {
        const arr = s.split('');
        arr[pos] = wrongBases[(wrongBases.indexOf(arr[pos]) + 1) % 4];
        return arr.join('');
      };
      const wrongs = [mutate(comp, 0), mutate(comp, len - 1), mutate(comp, Math.floor(len / 2))];
      add({
        id: uid('bio_dna'),
        subjectId: 'biologie',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: isRna
          ? `Transkription (DNA → mRNA): Wie lautet der komplementäre mRNA-Strang zur DNA-Vorlage ${strand}?`
          : `DNA-Basenpaarung: Wie lautet der komplementäre DNA-Gegenstrang zu ${strand}?`,
        options: shuffle([comp, ...wrongs]),
        correctAnswer: comp,
        hint: isRna
          ? 'In der mRNA ersetzt Uracil (U) das Thymin: A→U, T→A, G↔C!'
          : 'Komplementäre Basenpaare in der DNA: A↔T und G↔C!',
        explanation: `${strand} paart sich komplementär zu ${comp}.`,
      });
    } else if (v === 1) {
      // Cell organelle function
      const avail = ORGANELLES.filter((o) => o.minGrade <= grade);
      const item = pick(avail);
      add({
        id: uid('bio_org'),
        subjectId: 'biologie',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Welche Aufgabe hat das Zellorganell „${item.name}“?`,
        options: shuffle([item.role, ...pickWrongStrings(avail.map((o) => o.role), item.role)]),
        correctAnswer: item.role,
        hint: `Überlege dir die Rolle von ${item.name} in der Zelle.`,
        explanation: `${item.name}: ${item.role}.`,
      });
    } else if (v === 2) {
      // Vertebrate classification
      const item = pick(VERTEBRATES);
      const classes = ['Säugetier', 'Vogel', 'Reptil', 'Amphibie (Lurch)', 'Fisch'];
      add({
        id: uid('bio_vert'),
        subjectId: 'biologie',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Zu welcher Wirbeltierklasse gehört: ${item.animal}?`,
        options: shuffle([item.cls, ...pickWrongStrings(classes, item.cls)]),
        correctAnswer: item.cls,
        hint: 'Achte auf Atmung, Körperbedeckung (Fell, Federn, Schuppen, feuchte Haut) und Fortpflanzung!',
        explanation: `${item.animal} gehört zur Wirbeltierklasse: ${item.cls}.`,
      });
    } else if (v === 3) {
      // Human organs
      const avail = ORGANS.filter((o) => o.minGrade <= grade);
      const item = pick(avail);
      add({
        id: uid('bio_hum'),
        subjectId: 'biologie',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: `Welche Hauptfunktion erfüllt im menschlichen Körper: ${item.organ}?`,
        options: shuffle([item.role, ...pickWrongStrings(avail.map((o) => o.role), item.role)]),
        correctAnswer: item.role,
        hint: `Denke an das Organsystem von ${item.organ}.`,
        explanation: `${item.organ}: ${item.role}.`,
      });
    } else if (v === 4 && grade >= 8) {
      // Mendel Genetics Crosses!
      const crosses = [
        {
          p: 'Mendel-Genetik (dominant-rezessiv): Zwei reinerbige Eltern AA × aa werden gekreuzt. Wie viel Prozent der F1-Nachkommen zeigen das dominante Merkmal?',
          a: '100 % (alle sind Aa)',
          w: ['50 %', '25 %', '0 %'],
          h: '1. Mendelsche Regel (Uniformitätsregel)!',
          e: 'Alle Nachkommen erhalten A und a (Aa) und zeigen zu 100 % den dominanten Phänotyp.',
        },
        {
          p: 'Mendel-Genetik: Zwei mischerbige Eltern Aa × Aa werden gekreuzt. Wie groß ist die Wahrscheinlichkeit für den rezessiven Phänotyp (aa)?',
          a: '25 % (1 von 4)',
          w: ['50 % (2 von 4)', '75 % (3 von 4)', '100 %'],
          h: '2. Mendelsche Regel (Spaltungsregel 3 : 1)!',
          e: 'Die 4 Kombinationen sind AA, Aa, aA und aa → genau 1/4 = 25 % zeigen das rezessive Merkmal.',
        },
        {
          p: 'Mendel-Rückkreuzung: Ein mischerbiges Individuum Aa wird mit einem rezessiven aa gekreuzt. Wie viel Prozent der Nachkommen sind aa?',
          a: '50 % (2 von 4)',
          w: ['25 % (1 von 4)', '75 % (3 von 4)', '0 %'],
          h: 'Kombinationsquadrat: Aa, Aa, aa, aa.',
          e: 'Bei Aa × aa entstehen im Verhältnis 1 : 1 jeweils 50 % Aa und 50 % aa.',
        },
      ];
      const cr = pick(crosses);
      add({
        id: uid('bio_men'),
        subjectId: 'biologie',
        topicId,
        difficulty,
        kind: 'choice',
        prompt: cr.p,
        options: shuffle([cr.a, ...cr.w]),
        correctAnswer: cr.a,
        hint: cr.h,
        explanation: cr.e,
      });
    } else {
      // Match 3 Organelles or Organs
      const avail = shuffle(ORGANS.filter((o) => o.minGrade <= grade)).slice(0, 3);
      add(
        {
          id: uid('bio_m'),
          subjectId: 'biologie',
          topicId,
          difficulty,
          kind: 'match',
          prompt: `Ordne die Körperteile ihrer Aufgabe zu (${avail.map((a) => a.organ).join(', ')})!`,
          matchPairs: avail.map((a) => ({ left: a.organ, right: a.role })),
          correctAnswer: 'matched',
          hint: 'Verbinde links das Organ mit seiner Hauptfunktion rechts.',
          explanation: avail.map((a) => `${a.organ} → ${a.role}`).join(' · '),
        },
        allowFallback
      );
    }

    if (v === 6) {
      // Food chain ordering!
      const chains = [
        ['Gras (Produzent)', 'Feldmaus', 'Kreuzotter', 'Mäusebussard'],
        ['Eicheln (Produzent)', 'Eichhörnchen', 'Baummarder', 'Uhu'],
        ['Algen (Produzent)', 'Wasserfloh', 'Rotauge (Fisch)', 'Hecht'],
        ['Blütennektar', 'Honigbiene', 'Grasfrosch', 'Weißstorch'],
        ['Kohlblatt', 'Kohlweißling-Raupe', 'Kohlmeise', 'Sperber'],
      ];
      const chain = pick(chains);
      add(
        {
          id: uid('bio_fc'),
          subjectId: 'biologie',
          topicId,
          difficulty,
          kind: 'order',
          prompt: `Ordne diese Nahrungskette richtig vom Produzenten bis zum Endkonsumenten (${chain[0]} zuerst)!`,
          orderTokens: chain,
          correctAnswer: chain.join(' '),
          hint: `Beginne immer mit der Pflanze (${chain[0]})!`,
          explanation: `Nahrungskette: ${chain.join(' → ')}.`,
        },
        allowFallback
      );
    } else if (v === 7) {
      // Heartbeat / breathing calculation!
      const bpm = pick([60, 65, 70, 75, 80, 90, 120]);
      const mins = randInt(2, 6);
      const totalBeats = bpm * mins;
      add(
        {
          id: uid('bio_hr'),
          subjectId: 'biologie',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Herz-Kreislauf: Ein Herz schlägt im Ruhepuls ${bpm}-mal pro Minute. Wie oft schlägt es in ${mins} Minuten?`,
          correctAnswer: String(totalBeats),
          acceptedAnswers: [String(totalBeats)],
          placeholder: 'Schläge...',
          hint: `Multipliziere ${bpm} Schläge/min mit ${mins} Minuten!`,
          explanation: `${bpm} · ${mins} = ${totalBeats} Herzschläge.`,
        },
        allowFallback
      );
    }
  }

  return out;
}

// ============================================================================
// 5. MATHEMATIK (KLASSE 1–10) — SUPERCHARGED GRADE & DIFFICULTY GENERATOR
// ============================================================================

export function generateRichMathQuestions(
  grade: number,
  topicId: string,
  difficulty: DifficultyTier,
  count: number,
  recentKeys?: Set<string>
): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const add = makeFreshAdder(out, recentKeys);

  const g = Math.min(10, Math.max(1, Math.round(grade)));
  let attempts = 0;

  while (out.length < count && attempts < count * 10) {
    attempts++;
    const allowFallback = attempts > count * 7;
    const variant = randInt(0, 7);

    if (g === 1) {
      const maxN = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 16 : 20;
      if (variant === 0) {
        const a = randInt(1, maxN - 1);
        const b = randInt(1, maxN - a);
        const sum = a + b;
        add({
          id: uid('m1_add'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: Math.random() < 0.5 ? 'input' : 'choice',
          prompt: `Rechne aus: ${a} + ${b} = ?`,
          options: uniqueNumberDistractors(sum, [-2, -1, 1, 2, 3]),
          correctAnswer: String(sum),
          acceptedAnswers: [String(sum)],
          placeholder: 'Zahl...',
          hint: `Zähle von ${a} genau ${b} Schritte vorwärts!`,
          explanation: `${a} + ${b} = ${sum}.`,
        });
      } else if (variant === 1) {
        const a = randInt(3, maxN);
        const b = randInt(1, a - 1);
        const diff = a - b;
        add({
          id: uid('m1_sub'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: Math.random() < 0.5 ? 'input' : 'choice',
          prompt: `Rechne aus: ${a} − ${b} = ?`,
          options: uniqueNumberDistractors(diff, [-2, -1, 1, 2, 3]),
          correctAnswer: String(diff),
          acceptedAnswers: [String(diff)],
          placeholder: 'Zahl...',
          hint: `Zähle von ${a} genau ${b} Schritte rückwärts!`,
          explanation: `${a} − ${b} = ${diff}.`,
        });
      } else if (variant === 2) {
        const n = randInt(2, maxN - 1);
        const askNext = Math.random() < 0.5;
        const ans = askNext ? n + 1 : n - 1;
        add({
          id: uid('m1_nb'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Wie heißt der ${askNext ? 'Nachfolger' : 'Vorgänger'} der Zahl ${n}?`,
          correctAnswer: String(ans),
          acceptedAnswers: [String(ans)],
          placeholder: 'Zahl...',
          hint: askNext ? 'Eins mehr!' : 'Eins weniger!',
          explanation: `Der ${askNext ? 'Nachfolger' : 'Vorgänger'} von ${n} ist ${ans}.`,
        });
      } else {
        const n = randInt(1, difficulty === 'easy' ? 5 : 10);
        const dbl = n * 2;
        add({
          id: uid('m1_dbl'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Was ist das Doppelte von ${n}?`,
          options: uniqueNumberDistractors(dbl, [-2, -1, 1, 2, 3]),
          correctAnswer: String(dbl),
          hint: `Rechne ${n} + ${n}!`,
          explanation: `${n} + ${n} = ${dbl}.`,
        });
      }
    } else if (g === 2) {
      if (variant === 0) {
        const max = difficulty === 'easy' ? 50 : 95;
        const a = randInt(12, max - 10);
        const b = randInt(4, Math.min(35, 100 - a));
        add({
          id: uid('m2_add'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: Math.random() < 0.5 ? 'input' : 'choice',
          prompt: `Rechne bis 100: ${a} + ${b} = ?`,
          options: uniqueNumberDistractors(a + b, [-10, -2, -1, 1, 2, 10]),
          correctAnswer: String(a + b),
          acceptedAnswers: [String(a + b)],
          placeholder: 'Ergebnis...',
          hint: 'Erst die Zehner, dann die Einer addieren!',
          explanation: `${a} + ${b} = ${a + b}.`,
        });
      } else if (variant === 1) {
        const a = randInt(25, 99);
        const b = randInt(6, a - 5);
        add({
          id: uid('m2_sub'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Rechne aus: ${a} − ${b} = ?`,
          correctAnswer: String(a - b),
          acceptedAnswers: [String(a - b)],
          placeholder: 'Ergebnis...',
          hint: 'Erst die Zehner abziehen, dann die Einer!',
          explanation: `${a} − ${b} = ${a - b}.`,
        });
      } else if (variant === 2) {
        const a = randInt(2, difficulty === 'easy' ? 5 : 10);
        const b = randInt(2, 10);
        add({
          id: uid('m2_mul'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: Math.random() < 0.5 ? 'input' : 'choice',
          prompt: `Kleines Einmaleins: ${a} × ${b} = ?`,
          options: uniqueNumberDistractors(a * b, [-a, -1, 1, a, b]),
          correctAnswer: String(a * b),
          acceptedAnswers: [String(a * b)],
          placeholder: 'Ergebnis...',
          hint: `Das ist die ${b}er-Reihe, ${a}-mal genommen.`,
          explanation: `${a} × ${b} = ${a * b}.`,
        });
      } else {
        const b = randInt(2, difficulty === 'easy' ? 5 : 9);
        const q = randInt(2, 10);
        const a = b * q;
        add({
          id: uid('m2_div'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Geteiltaufgabe: ${a} : ${b} = ?`,
          correctAnswer: String(q),
          acceptedAnswers: [String(q)],
          placeholder: 'Ergebnis...',
          hint: `Welche Zahl mal ${b} ergibt ${a}?`,
          explanation: `${a} : ${b} = ${q}, denn ${q} × ${b} = ${a}.`,
        });
      }
    } else if (g === 3 || g === 4) {
      const scale = g === 4 ? 10 : 1;
      if (variant === 0) {
        const a = randInt(12, 48) * 10 * scale;
        const b = randInt(11, 45) * 10 * scale;
        add({
          id: uid('m34_add'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Rechne aus: ${a} + ${b} = ?`,
          correctAnswer: String(a + b),
          acceptedAnswers: [String(a + b)],
          placeholder: 'Ergebnis...',
          hint: 'Addiere sauber stellenweise!',
          explanation: `${a} + ${b} = ${a + b}.`,
        });
      } else if (variant === 1) {
        const a = randInt(3, difficulty === 'hard' ? 15 : 9);
        const b = randInt(2, 9) * (difficulty === 'easy' ? 10 : 100);
        add({
          id: uid('m34_mul'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Multipliziere geschickt: ${a} × ${b} = ?`,
          correctAnswer: String(a * b),
          acceptedAnswers: [String(a * b)],
          placeholder: 'Ergebnis...',
          hint: 'Rechne erst ohne die Nullen und hänge sie am Ende wieder an!',
          explanation: `${a} × ${b} = ${a * b}.`,
        });
      } else if (variant === 2) {
        // Rectangle Perimeter or Area
        const l = randInt(4, 18);
        const w = randInt(3, 14);
        const askArea = difficulty !== 'easy' && Math.random() < 0.5;
        const ans = askArea ? l * w : 2 * (l + w);
        add({
          id: uid('m34_geo'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Ein Rechteck ist ${l} cm lang und ${w} cm breit. Wie groß ist ${askArea ? 'der Flächeninhalt in cm²' : 'der Umfang in cm'}?`,
          correctAnswer: String(ans),
          acceptedAnswers: [String(ans)],
          placeholder: askArea ? 'cm²...' : 'cm...',
          hint: askArea ? 'Fläche A = Länge × Breite.' : 'Umfang U = 2 · (Länge + Breite).',
          explanation: askArea ? `${l} × ${w} = ${ans} cm².` : `2 · (${l} + ${w}) = ${ans} cm.`,
        });
      } else {
        // Unit conversion (m -> cm, kg -> g, h -> min)
        const mode = randInt(0, 2);
        if (mode === 0) {
          const m = randInt(2, 18);
          add({
            id: uid('m34_cm'),
            subjectId: 'mathe',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Wandle um: ${m} m = ___ cm`,
            correctAnswer: String(m * 100),
            acceptedAnswers: [String(m * 100)],
            placeholder: 'cm...',
            hint: '1 Meter = 100 Zentimeter.',
            explanation: `${m} m = ${m * 100} cm.`,
          });
        } else if (mode === 1) {
          const kg = randInt(2, 15);
          add({
            id: uid('m34_g'),
            subjectId: 'mathe',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Wandle um: ${kg} kg = ___ g`,
            correctAnswer: String(kg * 1000),
            acceptedAnswers: [String(kg * 1000)],
            placeholder: 'Gramm...',
            hint: '1 Kilogramm = 1.000 Gramm.',
            explanation: `${kg} kg = ${kg * 1000} g.`,
          });
        } else {
          const h = randInt(2, 8);
          add({
            id: uid('m34_min'),
            subjectId: 'mathe',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Wie viele Minuten sind genau ${h} Stunden?`,
            correctAnswer: String(h * 60),
            acceptedAnswers: [String(h * 60)],
            placeholder: 'Minuten...',
            hint: '1 Stunde hat 60 Minuten!',
            explanation: `${h} × 60 = ${h * 60} Minuten.`,
          });
        }
      }
    } else if (g === 5 || g === 6) {
      if (variant === 0) {
        // Fractions of an amount
        const den = pick([2, 3, 4, 5, 6, 8, 10]);
        const num = randInt(1, den - 1);
        const unit = randInt(3, difficulty === 'hard' ? 18 : 10);
        const total = den * unit;
        const ans = num * unit;
        add({
          id: uid('m56_fr'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Wie viel sind ${num}/${den} von ${total}?`,
          correctAnswer: String(ans),
          acceptedAnswers: [String(ans)],
          placeholder: 'Ergebnis...',
          hint: `Teile ${total} durch ${den} (= ${unit}) und multipliziere mit ${num}!`,
          explanation: `${total} : ${den} · ${num} = ${ans}.`,
        });
      } else if (variant === 1) {
        // Cuboid volume V = a * b * c
        const a = randInt(2, 9);
        const b = randInt(2, 8);
        const c = randInt(2, 7);
        const vol = a * b * c;
        add({
          id: uid('m56_vol'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Ein Quader hat die Kantenlängen ${a} cm, ${b} cm und ${c} cm. Wie groß ist sein Volumen in cm³?`,
          correctAnswer: String(vol),
          acceptedAnswers: [String(vol)],
          placeholder: 'cm³...',
          hint: 'Formel: V = a · b · c.',
          explanation: `V = ${a} · ${b} · ${c} = ${vol} cm³.`,
        });
      } else if (variant === 2) {
        // Negative numbers / Integer arithmetic
        const a = randInt(-18, 12);
        const b = randInt(-15, 15);
        const sum = a + b;
        add({
          id: uid('m56_neg'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Rechne mit ganzen Zahlen: (${a}) + (${b}) = ?`,
          correctAnswer: String(sum),
          acceptedAnswers: [String(sum)],
          placeholder: 'Ergebnis...',
          hint: 'Stelle dir die Zahlengerade vor: Plus nach rechts, Minus nach links!',
          explanation: `(${a}) + (${b}) = ${sum}.`,
        });
      } else if (variant === 3) {
        // Angle types
        const deg = randInt(10, 175);
        const ans = deg < 90 ? 'Spitzer Winkel' : deg === 90 ? 'Rechter Winkel' : 'Stumpfer Winkel';
        add({
          id: uid('m56_ang'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'choice',
          prompt: `Wie bezeichnet man einen Winkel mit α = ${deg}°?`,
          options: ['Spitzer Winkel', 'Rechter Winkel', 'Stumpfer Winkel', 'Gestreckter Winkel'],
          correctAnswer: ans,
          hint: '< 90° spitz · 90° recht · 90°–180° stumpf · 180° gestreckt.',
          explanation: `Ein Winkel von ${deg}° ist ein ${ans}.`,
        });
      } else {
        // Powers (a^2 or a^3)
        const base = randInt(2, difficulty === 'hard' ? 15 : 11);
        const exp = difficulty === 'hard' && base <= 6 ? 3 : 2;
        const ans = Math.pow(base, exp);
        add({
          id: uid('m56_pow'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Berechne die Potenz: ${base}${exp === 2 ? '²' : '³'} = ?`,
          correctAnswer: String(ans),
          acceptedAnswers: [String(ans)],
          placeholder: 'Ergebnis...',
          hint: exp === 2 ? `Rechne ${base} · ${base}!` : `Rechne ${base} · ${base} · ${base}!`,
          explanation: `${base}^${exp} = ${ans}.`,
        });
      }
    } else if (g === 7 || g === 8) {
      if (variant === 0) {
        // Percentages: W = G * p / 100
        const p = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]);
        const base = randInt(2, 16) * 20;
        const ans = (base * p) / 100;
        add({
          id: uid('m78_pct'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Prozentrechnung: Wie viel sind ${p} % von ${base} €?`,
          correctAnswer: String(ans),
          acceptedAnswers: [String(ans)],
          placeholder: 'Euro...',
          hint: `W = G · p / 100 = ${base} · ${p} / 100.`,
          explanation: `${p} % von ${base} € sind ${ans} €.`,
        });
      } else if (variant === 1) {
        // Linear equation ax + b = c
        const x = randInt(-9, 14);
        const a = randInt(2, difficulty === 'hard' ? 9 : 6);
        const b = randInt(-18, 22);
        const c = a * x + b;
        add({
          id: uid('m78_eq'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Löse die lineare Gleichung nach x auf: ${a}x ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`} = ${c}`,
          correctAnswer: String(x),
          acceptedAnswers: [String(x)],
          placeholder: 'x = ...',
          hint: `Bringe zuerst ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`} auf die andere Seite und teile dann durch ${a}!`,
          explanation: `${a}x = ${c - b} → x = ${x}.`,
        });
      } else if (variant === 2) {
        // Linear function f(x) = m*x + b
        const m = randInt(-5, 6) || 2;
        const b = randInt(-10, 12);
        const x = randInt(-4, 7);
        const y = m * x + b;
        add({
          id: uid('m78_fn'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Gegeben ist f(x) = ${m}x ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`}. Berechne den Funktionswert f(${x})!`,
          correctAnswer: String(y),
          acceptedAnswers: [String(y)],
          placeholder: 'f(x)...',
          hint: `Setze x = ${x} in den Funktionsterm ein!`,
          explanation: `f(${x}) = ${m} · (${x}) ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`} = ${y}.`,
        });
      } else if (variant === 3) {
        // Triangle missing angle
        const a1 = randInt(25, 95);
        const a2 = randInt(20, Math.min(80, 155 - a1));
        const a3 = 180 - a1 - a2;
        add({
          id: uid('m78_tri'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `In einem Dreieck messen zwei Innenwinkel α = ${a1}° und β = ${a2}°. Wie groß ist der dritte Winkel γ (in °)?`,
          correctAnswer: String(a3),
          acceptedAnswers: [String(a3)],
          placeholder: 'Grad...',
          hint: 'Die Innenwinkelsumme im Dreieck ist immer 180°!',
          explanation: `γ = 180° − ${a1}° − ${a2}° = ${a3}°.`,
        });
      } else {
        // Discount price
        const p = pick([10, 20, 25, 50]);
        const orig = randInt(2, 12) * 20;
        const finalP = orig - (orig * p) / 100;
        add({
          id: uid('m78_rab'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Ein Artikel kostet ${orig} € und wird um ${p} % reduziert. Wie viel Euro kostet er danach?`,
          correctAnswer: String(finalP),
          acceptedAnswers: [String(finalP)],
          placeholder: 'Neuer Preis...',
          hint: `Berechne ${100 - p} % von ${orig} €!`,
          explanation: `${p} % Rabatt sind ${(orig * p) / 100} € → ${orig} − ${(orig * p) / 100} = ${finalP} €.`,
        });
      }
    } else {
      // Grade 9–10: Pythagoras, Quadratic Vertex/Roots, Powers/Roots, Trigonometry, Probability
      if (variant === 0) {
        // Pythagorean triples scaled!
        const triples = [
          [3, 4, 5],
          [5, 12, 13],
          [6, 8, 10],
          [8, 15, 17],
          [9, 12, 15],
          [7, 24, 25],
          [12, 16, 20],
          [15, 20, 25],
        ];
        const [a, b, c] = pick(triples);
        const askHyp = Math.random() < 0.6;
        add({
          id: uid('m910_pyt'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: askHyp
            ? `Satz des Pythagoras: Ein rechtwinkliges Dreieck hat die Katheten a = ${a} cm und b = ${b} cm. Wie lang ist die Hypotenuse c (in cm)?`
            : `Satz des Pythagoras: In einem rechtwinkligen Dreieck gilt c = ${c} cm (Hypotenuse) und a = ${a} cm. Wie lang ist die Kathete b (in cm)?`,
          correctAnswer: String(askHyp ? c : b),
          acceptedAnswers: [String(askHyp ? c : b)],
          placeholder: 'cm...',
          hint: askHyp ? `c = √(${a}² + ${b}²).` : `b = √(${c}² − ${a}²).`,
          explanation: askHyp
            ? `${a}² + ${b}² = ${a * a + b * b} → c = √${c * c} = ${c} cm.`
            : `${c}² − ${a}² = ${b * b} → b = √${b * b} = ${b} cm.`,
        });
      } else if (variant === 1) {
        // Quadratic vertex form f(x) = (x - d)^2 + e -> evaluate f(x)
        const d = randInt(-5, 5);
        const e = randInt(-8, 8);
        const x = randInt(-4, 6);
        const y = (x - d) * (x - d) + e;
        const dStr = d === 0 ? 'x²' : d > 0 ? `(x − ${d})²` : `(x + ${Math.abs(d)})²`;
        const eStr = e === 0 ? '' : e > 0 ? ` + ${e}` : ` − ${Math.abs(e)}`;
        add({
          id: uid('m910_quad'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Quadratische Funktion: f(x) = ${dStr}${eStr}. Berechne f(${x})!`,
          correctAnswer: String(y),
          acceptedAnswers: [String(y)],
          placeholder: 'f(x)...',
          hint: `Setze x = ${x} ein und quadriere zuerst die Klammer!`,
          explanation: `f(${x}) = (${x - d})²${eStr} = ${(x - d) * (x - d)}${eStr} = ${y}.`,
        });
      } else if (variant === 2) {
        // Square roots & power laws
        const r = randInt(4, 22);
        const sq = r * r;
        add({
          id: uid('m910_sqrt'),
          subjectId: 'mathe',
          topicId,
          difficulty,
          kind: 'input',
          prompt: `Ziehe die Quadratwurzel: √${sq} = ?`,
          correctAnswer: String(r),
          acceptedAnswers: [String(r)],
          placeholder: 'Wurzel...',
          hint: `Welche positive Zahl mit sich selbst multipliziert ergibt ${sq}?`,
          explanation: `${r} · ${r} = ${sq}, also √${sq} = ${r}.`,
        });
      } else if (variant === 3) {
        // Exponential growth / Power laws a^m * a^n (guaranteed 4 unique options!)
        const base = randInt(2, 5);
        const m = randInt(2, 6);
        const n = randInt(2, 5);
        const isDiv = difficulty === 'hard' && m > n;
        const resExp = isDiv ? m - n : m + n;
        const ans = `${base}^${resExp}`;
        const optSet = new Set<string>([ans]);
        for (const cand of [
          `${base}^${m * n}`,
          `${base * 2}^${resExp}`,
          `${base}^${resExp + 2}`,
          `${base}^${Math.max(1, resExp - 1)}`,
          `${base}^${resExp + 3}`,
          `${base + 1}^${resExp}`,
        ]) {
          if (optSet.size >= 4) break;
          optSet.add(cand);
        }
        add(
          {
            id: uid('m910_plaw'),
            subjectId: 'mathe',
            topicId,
            difficulty,
            kind: 'choice',
            prompt: `Potenzgesetz: Fasse zusammen: ${base}^${m} ${isDiv ? ':' : '·'} ${base}^${n} = ?`,
            options: shuffle(Array.from(optSet)),
            correctAnswer: ans,
            hint: isDiv
              ? 'Bei gleicher Basis werden Exponenten beim Teilen subtrahiert!'
              : 'Bei gleicher Basis werden Exponenten beim Multiplizieren addiert!',
            explanation: `${base}^${m} ${isDiv ? ':' : '·'} ${base}^${n} = ${base}^(${m}${isDiv ? '−' : '+'}${n}) = ${ans}.`,
          },
          allowFallback
        );
      } else if (variant === 4) {
        // Logarithms log_2(2^k) or log_10(10^k)
        const useBase10 = Math.random() < 0.45;
        const k = useBase10 ? randInt(1, 5) : randInt(2, 8);
        const val = useBase10 ? Math.pow(10, k) : Math.pow(2, k);
        const baseLabel = useBase10 ? '10' : '2';
        add(
          {
            id: uid('m910_log'),
            subjectId: 'mathe',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Logarithmus: Berechne log_${baseLabel}(${val}) = ?`,
            correctAnswer: String(k),
            acceptedAnswers: [String(k)],
            placeholder: 'Exponent...',
            hint: `Frage dich: ${baseLabel} hoch wie viel ergibt ${val}?`,
            explanation: `${baseLabel}^${k} = ${val} → log_${baseLabel}(${val}) = ${k}.`,
          },
          allowFallback
        );
      } else if (variant === 5) {
        // Factored quadratic equation: sum of roots or positive root
        const r1 = randInt(1, 9);
        const r2 = randInt(r1 + 1, 12);
        const sumRoots = r1 + r2;
        add(
          {
            id: uid('m910_roots'),
            subjectId: 'mathe',
            topicId,
            difficulty,
            kind: 'choice',
            prompt: `Nullstellen (Satz vom Nullprodukt): Welche beiden Lösungen hat (x − ${r1}) · (x − ${r2}) = 0?`,
            options: shuffle([
              `x₁ = ${r1} und x₂ = ${r2}`,
              `x₁ = -${r1} und x₂ = -${r2}`,
              `x₁ = ${r1} und x₂ = ${r1 * r2}`,
              `x₁ = 0 und x₂ = ${sumRoots}`,
            ]),
            correctAnswer: `x₁ = ${r1} und x₂ = ${r2}`,
            hint: 'Ein Produkt ist 0, wenn mindestens einer der Faktoren 0 wird!',
            explanation: `x − ${r1} = 0 → x₁ = ${r1}; x − ${r2} = 0 → x₂ = ${r2}.`,
          },
          allowFallback
        );
      } else if (variant === 6) {
        // Laplace probability (colored marbles)
        const total = pick([10, 20, 25, 50]);
        const fav = randInt(1, total - 1);
        const pct = Math.round((fav / total) * 100);
        add(
          {
            id: uid('m910_prob'),
            subjectId: 'mathe',
            topicId,
            difficulty,
            kind: 'input',
            prompt: `Wahrscheinlichkeit: In einer Urne liegen ${total} Kugeln, davon sind ${fav} grün. Wie viel Prozent beträgt die Wahrscheinlichkeit, eine grüne Kugel zu ziehen?`,
            correctAnswer: String(pct),
            acceptedAnswers: [String(pct)],
            placeholder: 'Prozent...',
            hint: `P = günstige / mögliche = ${fav} / ${total} und dann mal 100!`,
            explanation: `${fav} / ${total} = ${pct} %.`,
          },
          allowFallback
        );
      } else {
        // Trigonometry exact standard values & definitions
        const trigQ = pick([
          { p: 'Wie ist der Sinus im rechtwinkligen Dreieck definiert?', a: 'Gegenkathete / Hypotenuse', w: ['Ankathete / Hypotenuse', 'Gegenkathete / Ankathete', 'Hypotenuse / Gegenkathete'], h: 'GAGA-HühnerHof-AG!' },
          { p: 'Wie ist der Kosinus im rechtwinkligen Dreieck definiert?', a: 'Ankathete / Hypotenuse', w: ['Gegenkathete / Hypotenuse', 'Gegenkathete / Ankathete', 'Hypotenuse / Ankathete'], h: 'GAGA-HühnerHof-AG!' },
          { p: 'Wie ist der Tangens im rechtwinkligen Dreieck definiert?', a: 'Gegenkathete / Ankathete', w: ['Ankathete / Hypotenuse', 'Gegenkathete / Hypotenuse', 'Ankathete / Gegenkathete'], h: 'GAGA-HühnerHof-AG!' },
          { p: 'Welchen exakten Wert hat sin(30°)?', a: '0,5 (1/2)', w: ['1', '0', '0,866'], h: 'Im gleichseitigen Dreieck halbiert sich die Seite!' },
          { p: 'Welchen exakten Wert hat cos(0°)?', a: '1', w: ['0', '0,5', '-1'], h: 'Am Einheitskreis bei 0° ist die x-Koordinate gleich 1.' },
          { p: 'Welchen exakten Wert hat tan(45°)?', a: '1', w: ['0', '0,5', '2'], h: 'Bei 45° sind Gegenkathete und Ankathete gleich lang!' },
          { p: 'Welchen exakten Wert hat sin(90°)?', a: '1', w: ['0', '0,5', '-1'], h: 'Am Einheitskreis bei 90° ist die y-Koordinate maximal (= 1)!' },
          { p: 'Welchen exakten Wert hat cos(60°)?', a: '0,5 (1/2)', w: ['1', '0', '0,866'], h: 'cos(60°) = sin(30°)!' },
        ]);
        add(
          {
            id: uid('m910_trig'),
            subjectId: 'mathe',
            topicId,
            difficulty,
            kind: 'choice',
            prompt: trigQ.p,
            options: shuffle([trigQ.a, ...trigQ.w]),
            correctAnswer: trigQ.a,
            hint: trigQ.h,
            explanation: `Richtig: ${trigQ.a}.`,
          },
          allowFallback
        );
      }
    }
  }

  return out;
}
