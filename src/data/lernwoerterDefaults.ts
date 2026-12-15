import { LernwortGroup, WortartId } from '../types';

export interface WortartMeta {
  id: WortartId;
  label: string;
  shortLabel: string;
  description: string;
  example: string;
  bgHex: string;
  borderHex: string;
  textHex: string;
  dotHex: string;
}

/**
 * Classic German Grundschule color-coded Wortarten (Namenwörter, Tu-Wörter, Wie-Wörter, Sonstige).
 */
export const WORTART_DEFINITIONS: WortartMeta[] = [
  {
    id: 'nomen',
    label: 'Namenwort (Nomen)',
    shortLabel: 'Namenwort',
    description: 'Menschen, Tiere, Pflanzen, Dinge · immer groß!',
    example: 'Hund, Schule',
    bgHex: '#dbeafe',
    borderHex: '#1d4ed8',
    textHex: '#1e3a8a',
    dotHex: '#2563eb',
  },
  {
    id: 'verb',
    label: 'Tu-Wort (Verb)',
    shortLabel: 'Tu-Wort',
    description: 'Was jemand tut oder was passiert',
    example: 'laufen, lesen',
    bgHex: '#fee2e2',
    borderHex: '#dc2626',
    textHex: '#991b1b',
    dotHex: '#ef4444',
  },
  {
    id: 'adjektiv',
    label: 'Wie-Wort (Adjektiv)',
    shortLabel: 'Wie-Wort',
    description: 'Beschreibt, wie etwas ist',
    example: 'schnell, bunt',
    bgHex: '#dcfce7',
    borderHex: '#15803d',
    textHex: '#14532d',
    dotHex: '#22c55e',
  },
  {
    id: 'sonstiges',
    label: 'Sonstiges Wort',
    shortLabel: 'Sonstiges',
    description: 'Begleiter, Zeit- oder Verbindungswörter',
    example: 'heute, aber, und',
    bgHex: '#fef3c7',
    borderHex: '#b45309',
    textHex: '#78350f',
    dotHex: '#f59e0b',
  },
];

export function getWortartMeta(id?: WortartId): WortartMeta | null {
  if (!id) return null;
  return WORTART_DEFINITIONS.find((w) => w.id === id) || null;
}

/**
 * Lernwörter start completely empty — parents & children add their real school word lists
 * step-by-step via the word-by-word dialog wizard!
 */
export function getDefaultLernwoerterForGrade(_grade: number): LernwortGroup[] {
  return [];
}

/**
 * Normalizes a Lernwort key for consistent per-word mastery statistics
 * (preserves German capitalization sensitivity in check, while key trims whitespace).
 */
export function getLernwortStatKey(word: string): string {
  return word.trim();
}

/**
 * Generates plausible German spelling distractors for "Rechtschreib-Detektiv" mode
 * so every user-added word automatically works in multiple-choice detective quizzes!
 */
export function buildSpellingDistractors(correctWord: string): string[] {
  const w = correctWord.trim();
  const candidates = new Set<string>();

  const tryAdd = (variant: string) => {
    const cleaned = variant.trim();
    if (cleaned && cleaned !== w && cleaned.length >= 2) {
      candidates.add(cleaned);
    }
  };

  // 1. Typical German spelling confusions
  if (w.includes('ie')) tryAdd(w.replace('ie', 'i'));
  else if (/[a-zäöü]i[a-zäöü]/.test(w)) tryAdd(w.replace('i', 'ie'));

  if (w.includes('ck')) tryAdd(w.replace('ck', 'k'));
  if (w.includes('tz')) tryAdd(w.replace('tz', 'z'));
  if (w.includes('ß')) tryAdd(w.replace('ß', 'ss'));
  if (w.includes('ss')) tryAdd(w.replace('ss', 's'));
  if (w.includes('mm')) tryAdd(w.replace('mm', 'm'));
  if (w.includes('nn')) tryAdd(w.replace('nn', 'n'));
  if (w.includes('ll')) tryAdd(w.replace('ll', 'l'));
  if (w.includes('tt')) tryAdd(w.replace('tt', 't'));
  if (w.includes('pp')) tryAdd(w.replace('pp', 'p'));
  if (w.includes('sch')) tryAdd(w.replace('sch', 'sh'));
  if (w.startsWith('V')) tryAdd('F' + w.slice(1));
  if (w.startsWith('v')) tryAdd('f' + w.slice(1));
  if (w.startsWith('F')) tryAdd('V' + w.slice(1));
  if (w.includes('äu')) tryAdd(w.replace('äu', 'eu'));
  if (w.includes('eu')) tryAdd(w.replace('eu', 'äu'));
  if (w.includes('ä')) tryAdd(w.replace('ä', 'e'));
  if (/[aeiouäöü]h/.test(w)) tryAdd(w.replace(/([aeiouäöü])h/, '$1'));
  if (w.startsWith('St')) tryAdd('Scht' + w.slice(2));
  if (w.startsWith('Sp')) tryAdd('Schp' + w.slice(2));
  if (w.endsWith('d')) tryAdd(w.slice(0, -1) + 't');
  if (w.endsWith('t')) tryAdd(w.slice(0, -1) + 'd');
  if (w.endsWith('g')) tryAdd(w.slice(0, -1) + 'k');
  if (w.endsWith('ch')) tryAdd(w.slice(0, -2) + 'g');

  // 2. Flip initial capitalization (great Grundschule Groß-/Kleinschreibung check!)
  if (w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase()) {
    tryAdd(w[0].toLowerCase() + w.slice(1));
  } else if (w[0] === w[0].toLowerCase() && w[0] !== w[0].toUpperCase()) {
    tryAdd(w[0].toUpperCase() + w.slice(1));
  }

  // 3. Fallback safe tweaks if word is very short (e.g. "Oma", "Uhr")
  if (candidates.size < 3 && w.length >= 3) {
    const mid = Math.floor(w.length / 2);
    tryAdd(w.slice(0, mid) + w[mid] + w.slice(mid));
    if (w[mid] !== w[mid - 1]) {
      tryAdd(w.slice(0, mid - 1) + w[mid] + w[mid - 1] + w.slice(mid + 1));
    }
    const vowelIdx = w.search(/[aeiouäöü]/i);
    if (vowelIdx >= 0 && vowelIdx < w.length - 1) {
      tryAdd(w.slice(0, vowelIdx + 1) + 'h' + w.slice(vowelIdx + 1));
    }
  }

  // Pick 3 unique distractors
  const picked = Array.from(candidates).slice(0, 3);
  while (picked.length < 3) {
    picked.push(w + (picked.length === 0 ? 'e' : picked.length === 1 ? 'n' : 'h'));
  }
  return picked;
}
