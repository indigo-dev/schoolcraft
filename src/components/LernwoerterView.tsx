import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckSquare,
  Edit3,
  Eye,
  Flame,
  Headphones,
  Map as MapIcon,
  Play,
  Plus,
  Power,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  buildSpellingDistractors,
  getLernwortStatKey,
  getWortartMeta,
  WORTART_DEFINITIONS,
} from '../data/lernwoerterDefaults';
import {
  getProfileGrade,
  LearnerProfile,
  LernwortGroup,
  LernwortStat,
  WortartId,
} from '../types';
import {
  playBlockClick,
  playCorrectSound,
  playVictorySound,
  playWrongSound,
} from '../utils/sound';
import { LernwoerterWizardModal } from './LernwoerterWizardModal';
import { PixelEmeraldIcon } from './PixelIcons';

export interface LernwoerterSessionResult {
  wordOutcomes: Array<{ word: string; correct: boolean }>;
  earnedXp: number;
  earnedEmeralds: number;
}

interface LernwoerterViewProps {
  profile: LearnerProfile;
  onBack: () => void;
  onOpenLernwoerterMap?: () => void;
  onUpdateGroups: (nextGroups: LernwortGroup[]) => void;
  onCompleteSession: (result: LernwoerterSessionResult) => Promise<void>;
}

type PracticeMode = 'diktat' | 'blitz' | 'detektiv';

interface PracticeItem {
  word: string;
  groupTitle: string;
  wortart?: WortartId;
  options?: string[];
}

function getWordMasteryStatus(stat?: LernwortStat): 'new' | 'weak' | 'mastered' {
  if (!stat || stat.attempts === 0) return 'new';
  const ratio = stat.correct / Math.max(1, stat.attempts);
  if (stat.correct >= 3 && ratio >= 0.8) return 'mastered';
  return 'weak';
}

function speakGermanWord(word: string, slow = false): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = 'de-DE';
    utter.rate = slow ? 0.68 : 0.92;
    utter.pitch = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const deVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('de')) ||
      voices.find((v) => v.name.toLowerCase().includes('german'));
    if (deVoice) utter.voice = deVoice;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const LernwoerterView: React.FC<LernwoerterViewProps> = ({
  profile,
  onBack,
  onOpenLernwoerterMap,
  onUpdateGroups,
  onCompleteSession,
}) => {
  const grade = getProfileGrade(profile);
  const groups: LernwortGroup[] = useMemo(
    () => (Array.isArray(profile.lernwoerterGroups) ? profile.lernwoerterGroups : []),
    [profile.lernwoerterGroups]
  );

  const statsMap = profile.lernwoerterStats || {};

  // Management UI state
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>(() => groups.map((g) => g.id));
  const [weakOnly, setWeakOnly] = useState(false);
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('diktat');
  const [wizardState, setWizardState] = useState<{
    open: boolean;
    group: LernwortGroup | null;
    startAtNewWord: boolean;
  }>({ open: false, group: null, startAtNewWord: false });

  // Keep selectedGroupIds synced when groups are added/removed
  useEffect(() => {
    setSelectedGroupIds((prev) => {
      const validIds = new Set(groups.map((g) => g.id));
      const kept = prev.filter((id) => validIds.has(id));
      return kept.length > 0 ? kept : groups.map((g) => g.id);
    });
  }, [groups]);

  // Active Practice Session State
  const [sessionItems, setSessionItems] = useState<PracticeItem[] | null>(null);
  const [sessionIndex, setSessionIndex] = useState(0);
  const [typedValue, setTypedValue] = useState('');
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [blitzVisible, setBlitzVisible] = useState(false);
  const [verdict, setVerdict] = useState<'none' | 'correct' | 'case_hint' | 'wrong'>('none');
  const [sessionOutcomes, setSessionOutcomes] = useState<Array<{ word: string; correct: boolean }>>([]);
  const [sessionStreak, setSessionStreak] = useState(0);
  const [sessionDone, setSessionDone] = useState<{
    correctCount: number;
    total: number;
    earnedXp: number;
    earnedEmeralds: number;
  } | null>(null);

  const blitzTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const clearBlitzTimer = useCallback(() => {
    if (blitzTimerRef.current !== null) {
      window.clearTimeout(blitzTimerRef.current);
      blitzTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearBlitzTimer();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearBlitzTimer]);

  // Global mastery summary across all groups
  const summaryStats = useMemo(() => {
    const allWords = new Set<string>();
    groups.forEach((g) => g.words.forEach((w) => allWords.add(getLernwortStatKey(w))));
    let mastered = 0;
    let weak = 0;
    let fresh = 0;
    let totalAttempts = 0;
    let totalCorrect = 0;

    allWords.forEach((w) => {
      const st = statsMap[w];
      if (st) {
        totalAttempts += st.attempts;
        totalCorrect += st.correct;
      }
      const status = getWordMasteryStatus(st);
      if (status === 'mastered') mastered += 1;
      else if (status === 'weak') weak += 1;
      else fresh += 1;
    });

    const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    return {
      totalWords: allWords.size,
      mastered,
      weak,
      fresh,
      accuracy,
      totalAttempts,
    };
  }, [groups, statsMap]);

  // Candidate words from selected groups (+ weakOnly filter)
  const selectedPool = useMemo(() => {
    const chosenGroups = groups.filter((g) => selectedGroupIds.includes(g.id));
    const seen = new Set<string>();
    const pool: Array<{ word: string; groupTitle: string; wortart?: WortartId; priority: number }> =
      [];

    chosenGroups.forEach((g) => {
      g.words.forEach((rawW) => {
        const w = getLernwortStatKey(rawW);
        if (!w || seen.has(w)) return;
        const st = statsMap[w];
        const status = getWordMasteryStatus(st);
        if (weakOnly && status === 'mastered') return;
        seen.add(w);
        const ratio = st && st.attempts > 0 ? st.correct / st.attempts : 0.45;
        const priority =
          status === 'weak' ? 0 + ratio : status === 'new' ? 1.2 : 2.5 + ratio;
        pool.push({ word: w, groupTitle: g.title, wortart: g.wordTypes?.[w], priority });
      });
    });
    return pool;
  }, [groups, selectedGroupIds, statsMap, weakOnly]);

  const handleToggleGroupSelect = (groupId: string) => {
    playBlockClick(profile.soundEnabled);
    setSelectedGroupIds((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId]
    );
  };

  const handleSaveWizardGroup = (savedGroup: LernwortGroup) => {
    const exists = groups.some((g) => g.id === savedGroup.id);
    const next = exists
      ? groups.map((g) => (g.id === savedGroup.id ? savedGroup : g))
      : [savedGroup, ...groups];
    onUpdateGroups(next);
    if (!exists) {
      setSelectedGroupIds((prev) => [savedGroup.id, ...prev]);
    }
    setWizardState({ open: false, group: null, startAtNewWord: false });
  };

  const handleToggleGroupMapEnabled = (groupId: string) => {
    playBlockClick(profile.soundEnabled);
    const next = groups.map((g) =>
      g.id === groupId ? { ...g, enabled: g.enabled === false ? true : false } : g
    );
    onUpdateGroups(next);
  };

  const handleRemoveWordFromGroup = (groupId: string, wordToRemove: string) => {
    playBlockClick(profile.soundEnabled);
    const next = groups
      .map((g) => {
        if (g.id !== groupId) return g;
        const nextWords = g.words.filter((w) => w !== wordToRemove);
        const nextTypes = g.wordTypes ? { ...g.wordTypes } : undefined;
        if (nextTypes) delete nextTypes[wordToRemove];
        return { ...g, words: nextWords, ...(nextTypes ? { wordTypes: nextTypes } : {}) };
      })
      .filter((g) => g.words.length > 0);
    onUpdateGroups(next);
  };

  const handleDeleteGroup = (groupId: string) => {
    playBlockClick(profile.soundEnabled);
    const next = groups.filter((g) => g.id !== groupId);
    onUpdateGroups(next);
  };

  const triggerWordCue = useCallback(
    (item: PracticeItem, mode: PracticeMode) => {
      clearBlitzTimer();
      if (mode === 'diktat') {
        speakGermanWord(item.word, false);
        window.setTimeout(() => inputRef.current?.focus(), 60);
      } else if (mode === 'blitz') {
        setBlitzVisible(true);
        blitzTimerRef.current = window.setTimeout(() => {
          setBlitzVisible(false);
          window.setTimeout(() => inputRef.current?.focus(), 40);
        }, 2400);
      }
    },
    [clearBlitzTimer]
  );

  const handleStartPractice = () => {
    if (selectedPool.length === 0) return;
    playBlockClick(profile.soundEnabled);

    // Sort by adaptive priority with subtle randomization within same mastery band
    const prioritized = [...selectedPool]
      .map((entry) => ({ ...entry, sortKey: entry.priority + Math.random() * 0.45 }))
      .sort((a, b) => a.sortKey - b.sortKey)
      .slice(0, Math.min(10, selectedPool.length));

    const items: PracticeItem[] = prioritized.map((entry) => ({
      word: entry.word,
      groupTitle: entry.groupTitle,
      wortart: entry.wortart,
      options:
        practiceMode === 'detektiv'
          ? shuffle([entry.word, ...buildSpellingDistractors(entry.word)])
          : undefined,
    }));

    setSessionItems(items);
    setSessionIndex(0);
    setTypedValue('');
    setPickedOption(null);
    setVerdict('none');
    setSessionOutcomes([]);
    setSessionStreak(0);
    setSessionDone(null);
    triggerWordCue(items[0], practiceMode);
  };

  const currentItem = sessionItems ? sessionItems[sessionIndex] : null;

  const evaluateTypedAnswer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentItem || verdict !== 'none') return;
    const answer = typedValue.trim();
    if (!answer) return;

    if (answer === currentItem.word) {
      const nextStreak = sessionStreak + 1;
      setSessionStreak(nextStreak);
      setVerdict('correct');
      playCorrectSound(profile.soundEnabled, nextStreak);
      setSessionOutcomes((prev) => [...prev, { word: currentItem.word, correct: true }]);
    } else if (answer.toLowerCase() === currentItem.word.toLowerCase()) {
      // Exact letters, only Groß-/Kleinschreibung differed — helpful Grundschule hint!
      setSessionStreak(0);
      setVerdict('case_hint');
      playWrongSound(profile.soundEnabled);
      setSessionOutcomes((prev) => [...prev, { word: currentItem.word, correct: false }]);
    } else {
      setSessionStreak(0);
      setVerdict('wrong');
      playWrongSound(profile.soundEnabled);
      setSessionOutcomes((prev) => [...prev, { word: currentItem.word, correct: false }]);
    }
  };

  const evaluateDetektivChoice = (opt: string) => {
    if (!currentItem || verdict !== 'none') return;
    setPickedOption(opt);
    const isRight = opt === currentItem.word;
    if (isRight) {
      const nextStreak = sessionStreak + 1;
      setSessionStreak(nextStreak);
      setVerdict('correct');
      playCorrectSound(profile.soundEnabled, nextStreak);
    } else {
      setSessionStreak(0);
      setVerdict('wrong');
      playWrongSound(profile.soundEnabled);
    }
    setSessionOutcomes((prev) => [...prev, { word: currentItem.word, correct: isRight }]);
  };

  const handleNextWord = async () => {
    if (!sessionItems) return;
    playBlockClick(profile.soundEnabled);
    if (sessionIndex + 1 < sessionItems.length) {
      const nextIdx = sessionIndex + 1;
      setSessionIndex(nextIdx);
      setTypedValue('');
      setPickedOption(null);
      setVerdict('none');
      triggerWordCue(sessionItems[nextIdx], practiceMode);
    } else {
      // Finish session & reward progressive XP & Emeralds!
      const correctCount = sessionOutcomes.filter((o) => o.correct).length;
      const total = sessionItems.length;
      const perfectBonus = correctCount === total && total >= 4 ? 20 : 0;
      const earnedXp = correctCount * 14 + perfectBonus;
      const earnedEmeralds = correctCount * 7 + (perfectBonus > 0 ? 12 : 0);

      playVictorySound(profile.soundEnabled);
      setSessionDone({ correctCount, total, earnedXp, earnedEmeralds });
      await onCompleteSession({
        wordOutcomes: sessionOutcomes,
        earnedXp,
        earnedEmeralds,
      });
    }
  };

  // =========================================================================
  // VIEW A: SESSION SUMMARY SCREEN
  // =========================================================================
  if (sessionDone && sessionItems) {
    const pct = Math.round((sessionDone.correctCount / Math.max(1, sessionDone.total)) * 100);
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <section className="mc-panel overflow-hidden border-4 border-[#c97d00]">
          <div className="bg-gradient-to-r from-[#8a5200] via-[#c97d00] to-[#8a5200] px-5 py-4 text-center border-b-4 border-[#181512]">
            <p className="font-pixel text-[11px] text-[#fff2b2] uppercase tracking-wider">
              Deutsch · Lernwörter-Training geschafft!
            </p>
            <h2 className="font-pixel text-xl sm:text-2xl text-white mt-1">
              {pct >= 90 ? 'Rechtschreib-Meister!' : pct >= 70 ? 'Stark geübt!' : 'Toll drangeblieben!'}
            </h2>
          </div>

          <div className="p-5 space-y-4 text-center">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#f4ebd4] border-3 border-[#181512] p-3">
                <p className="text-[11px] font-bold text-[#5e5548]">Richtig</p>
                <p className="font-pixel text-lg text-[#181512] tabular-nums">
                  {sessionDone.correctCount}/{sessionDone.total}
                </p>
              </div>
              <div className="bg-[#e8f8eb] border-3 border-[#181512] p-3">
                <p className="text-[11px] font-bold text-[#1c7d31]">XP</p>
                <p className="font-pixel text-lg text-[#1c7d31] tabular-nums">
                  +{sessionDone.earnedXp}
                </p>
              </div>
              <div className="bg-[#fff7dc] border-3 border-[#181512] p-3">
                <p className="text-[11px] font-bold text-[#8a5500]">Smaragde</p>
                <p className="font-pixel text-lg text-[#8a5500] tabular-nums flex items-center justify-center gap-1">
                  <PixelEmeraldIcon size={16} />+{sessionDone.earnedEmeralds}
                </p>
              </div>
            </div>

            {/* Per-word round recap */}
            <div className="bg-[#faf6ea] border-2 border-[#c2b596] p-3 text-left">
              <p className="text-[11px] font-extrabold text-[#5c4e3d] mb-2">
                Ergebnis dieser Übungsrunde:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sessionOutcomes.map((o, idx) => (
                  <span
                    key={`${o.word}_${idx}`}
                    className={`px-2.5 py-1 border-2 text-xs font-extrabold flex items-center gap-1 ${
                      o.correct
                        ? 'bg-[#e4f8e8] border-[#1c7d31] text-[#145923]'
                        : 'bg-[#fde9e9] border-[#b52721] text-[#8a1a15]'
                    }`}
                  >
                    {o.correct ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                    {o.word}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  setSessionItems(null);
                  setSessionDone(null);
                }}
                className="mc-btn mc-btn-primary px-5 py-2.5 text-sm"
              >
                Zur Wort-Übersicht
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleStartPractice}
                className="mc-btn mc-btn-stone px-4 py-2.5 text-xs sm:text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                Noch eine Runde
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // VIEW B: ACTIVE PRACTICE SESSION (AUDIO-DIKTAT / BLITZ-LESEN / DETEKTIV)
  // =========================================================================
  if (sessionItems && currentItem) {
    const stat = statsMap[currentItem.word];
    const progressPct = Math.round(((sessionIndex + (verdict !== 'none' ? 1 : 0)) / sessionItems.length) * 100);

    return (
      <div className="max-w-2xl mx-auto space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              clearBlitzTimer();
              setSessionItems(null);
            }}
            className="mc-btn mc-btn-stone px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Beenden
          </button>

          <div className="flex items-center gap-2">
            {sessionStreak >= 2 && (
              <span className="px-2 py-1 bg-[#d9531e] border-2 border-[#181512] font-pixel text-[10px] text-white flex items-center gap-1">
                <Flame className="w-3 h-3 text-[#ffd046]" />
                {sessionStreak}×
              </span>
            )}
            <span className="px-2.5 py-1 bg-[#c97d00] border-2 border-[#181512] font-pixel text-[10px] text-white">
              Wort {sessionIndex + 1} / {sessionItems.length}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-3 bg-[#241d17] border-2 border-[#181512] p-0.5">
          <div
            className="h-full bg-gradient-to-r from-[#f59e0b] to-[#22c55e] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <section className="mc-panel overflow-hidden border-4 border-[#c97d00]">
          <div className="bg-[#241d17] px-4 py-2.5 border-b-3 border-[#181512] flex items-center justify-between gap-2">
            <span className="font-pixel text-[11px] text-[#ffd046] truncate">
              {currentItem.groupTitle}
            </span>
            <span className="text-[11px] font-extrabold text-[#d6ccb8] shrink-0">
              {stat && stat.attempts > 0
                ? `Bisher: ${stat.correct}/${stat.attempts} richtig`
                : 'Neues Lernwort'}
            </span>
          </div>

          <div className="p-4 sm:p-6 space-y-4">
            {/* MODE 1: AUDIO-DIKTAT */}
            {practiceMode === 'diktat' && (
              <div className="space-y-4 text-center">
                <p className="text-xs sm:text-sm font-extrabold text-[#473828]">
                  Hör genau zu und schreibe das Lernwort richtig (achte auf Groß- und Kleinschreibung!):
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => speakGermanWord(currentItem.word, false)}
                    className="mc-btn mc-btn-gold px-5 py-3 text-sm"
                  >
                    <Volume2 className="w-5 h-5" />
                    Wort vorlesen
                  </button>
                  <button
                    type="button"
                    onClick={() => speakGermanWord(currentItem.word, true)}
                    className="mc-btn mc-btn-stone px-4 py-3 text-xs sm:text-sm"
                  >
                    <Headphones className="w-4 h-4" />
                    Langsam
                  </button>
                </div>

                <form onSubmit={evaluateTypedAnswer} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
                  <input
                    ref={inputRef}
                    type="text"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    disabled={verdict !== 'none'}
                    value={typedValue}
                    onChange={(e) => setTypedValue(e.target.value)}
                    placeholder="Lernwort eintippen..."
                    className="flex-1 px-3.5 py-2.5 bg-[#fffdf7] border-3 border-[#181512] font-extrabold text-base sm:text-lg text-[#181512] text-center focus:outline-none focus:border-[#c97d00]"
                  />
                  <button
                    type="submit"
                    disabled={verdict !== 'none' || !typedValue.trim()}
                    className={`mc-btn mc-btn-primary px-5 py-2.5 text-sm ${
                      verdict !== 'none' || !typedValue.trim() ? 'opacity-60 cursor-default' : ''
                    }`}
                  >
                    Prüfen
                  </button>
                </form>
              </div>
            )}

            {/* MODE 2: BLITZ-LESEN */}
            {practiceMode === 'blitz' && (
              <div className="space-y-4 text-center">
                <p className="text-xs sm:text-sm font-extrabold text-[#473828]">
                  Merke dir die genaue Schreibweise und tippe das Wort aus dem Kopf!
                </p>

                <div className="min-h-[82px] flex items-center justify-center bg-[#241d17] border-3 border-[#181512] px-4 py-4">
                  {blitzVisible || verdict !== 'none' ? (
                    <span className="font-pixel text-2xl sm:text-3xl text-[#ffd046] tracking-wide">
                      {currentItem.word}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => triggerWordCue(currentItem, 'blitz')}
                      className="mc-btn mc-btn-stone px-4 py-2 text-xs"
                    >
                      <Eye className="w-4 h-4" />
                      Noch einmal kurz ansehen
                    </button>
                  )}
                </div>

                <form onSubmit={evaluateTypedAnswer} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
                  <input
                    ref={inputRef}
                    type="text"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    disabled={verdict !== 'none' || blitzVisible}
                    value={typedValue}
                    onChange={(e) => setTypedValue(e.target.value)}
                    placeholder={blitzVisible ? 'Gut merken...' : 'Aus dem Kopf tippen...'}
                    className="flex-1 px-3.5 py-2.5 bg-[#fffdf7] border-3 border-[#181512] font-extrabold text-base sm:text-lg text-[#181512] text-center focus:outline-none focus:border-[#c97d00]"
                  />
                  <button
                    type="submit"
                    disabled={verdict !== 'none' || blitzVisible || !typedValue.trim()}
                    className={`mc-btn mc-btn-primary px-5 py-2.5 text-sm ${
                      verdict !== 'none' || blitzVisible || !typedValue.trim() ? 'opacity-60 cursor-default' : ''
                    }`}
                  >
                    Prüfen
                  </button>
                </form>
              </div>
            )}

            {/* MODE 3: RECHTSCHREIB-DETEKTIV */}
            {practiceMode === 'detektiv' && currentItem.options && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm font-extrabold text-[#473828]">
                    Welches Wort ist <span className="text-[#1c7d31]">genau richtig</span> geschrieben?
                  </p>
                  <button
                    type="button"
                    onClick={() => speakGermanWord(currentItem.word, false)}
                    className="mc-btn mc-btn-stone px-3 py-1.5 text-xs"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Vorlesen
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentItem.options.map((opt) => {
                    const isCorrect = opt === currentItem.word;
                    const isPicked = pickedOption === opt;
                    let cls =
                      'bg-[#fffdf7] border-[#181512] text-[#181512] hover:bg-[#fff4cc] shadow-[0_3px_0_#181512]';
                    if (verdict !== 'none') {
                      if (isCorrect) cls = 'bg-[#269c3f] border-[#120e0a] text-white';
                      else if (isPicked) cls = 'bg-[#cf2e27] border-[#120e0a] text-white';
                      else cls = 'bg-[#e3dccb] border-[#8c8478] text-[#6b6458] opacity-60 shadow-none';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={verdict !== 'none'}
                        onClick={() => evaluateDetektivChoice(opt)}
                        className={`px-4 py-3.5 border-3 font-extrabold text-base sm:text-lg flex items-center justify-between ${
                          verdict === 'none' ? 'mc-card-pressable' : 'cursor-default'
                        } ${cls}`}
                      >
                        <span>{opt}</span>
                        {verdict !== 'none' && isCorrect && <Check className="w-5 h-5" />}
                        {verdict !== 'none' && isPicked && !isCorrect && <X className="w-5 h-5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Inline Verdict + Next Button */}
            {verdict !== 'none' && (
              <div
                className={`p-3.5 border-3 flex flex-wrap items-center justify-between gap-3 ${
                  verdict === 'correct'
                    ? 'bg-[#e4f8e8] border-[#1c7d31] text-[#145923]'
                    : 'bg-[#fde9e9] border-[#b52721] text-[#8a1a15]'
                }`}
              >
                <div className="text-xs sm:text-sm font-extrabold">
                  {verdict === 'correct' && (
                    <span>✓ Perfekt geschrieben: „{currentItem.word}“!</span>
                  )}
                  {verdict === 'case_hint' && (
                    <span>
                      Fast! Achte auf Groß-/Kleinschreibung: Richtig ist{' '}
                      <strong className="underline">{currentItem.word}</strong>.
                    </span>
                  )}
                  {verdict === 'wrong' && (
                    <span>
                      Richtige Schreibweise:{' '}
                      <strong className="underline">{currentItem.word}</strong>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void handleNextWord()}
                  className="mc-btn mc-btn-primary px-4 py-2 text-xs sm:text-sm"
                >
                  {sessionIndex + 1 < sessionItems.length ? 'Nächstes Wort' : 'Ergebnis anzeigen'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // VIEW C: LERNWÖRTER-SAMMLUNG & TRAININGS-AUSWAHL (KLASSE 1–4)
  // =========================================================================
  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playBlockClick(profile.soundEnabled);
            onBack();
          }}
          className="mc-btn mc-btn-stone px-3 py-1.5 text-xs sm:text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Zurück
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenLernwoerterMap && (
            <button
              type="button"
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                onOpenLernwoerterMap();
              }}
              className="mc-btn mc-btn-primary px-3.5 py-1.5 text-xs sm:text-sm"
            >
              <MapIcon className="w-4 h-4" />
              Zur Lernwörter-Karte
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              setWizardState({ open: true, group: null, startAtNewWord: false });
            }}
            className="mc-btn mc-btn-gold px-3.5 py-1.5 text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            Neue Wort-Liste
          </button>
        </div>
      </div>

      {/* Hero Header & Stats */}
      <section className="mc-panel overflow-hidden border-4 border-[#c97d00]">
        <div className="bg-gradient-to-r from-[#6e3f00] via-[#b86d00] to-[#6e3f00] px-4 sm:px-6 py-4 border-b-4 border-[#181512]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-pixel text-[10px] text-[#ffe380] uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Deutsch · Klasse {grade} · Schuljahres-Sammlung
              </p>
              <h1 className="font-pixel text-lg sm:text-2xl text-white mt-1">
                Deine Lernwörter-Werkstatt
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#fff3d1] mt-1">
                Sammle eure Klassen-Lernwörter das ganze Schuljahr lang und übe einzelne Listen, mehrere gemischt oder alle zusammen!
              </p>
            </div>
          </div>
        </div>

        {/* Compact Mastery Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3.5 sm:p-4 bg-[#f7f1e1] border-b-3 border-[#d4c5a3]">
          <div className="bg-white border-2 border-[#181512] px-3 py-2">
            <p className="text-[10px] font-extrabold text-[#6b5e4e] uppercase">Wörter gesamt</p>
            <p className="font-pixel text-base sm:text-lg text-[#181512] tabular-nums">
              {summaryStats.totalWords}
            </p>
          </div>
          <div className="bg-[#e8f8eb] border-2 border-[#1c7d31] px-3 py-2">
            <p className="text-[10px] font-extrabold text-[#1c7d31] uppercase">Sicher (★)</p>
            <p className="font-pixel text-base sm:text-lg text-[#1c7d31] tabular-nums">
              {summaryStats.mastered}
            </p>
          </div>
          <div className="bg-[#fff4db] border-2 border-[#c97d00] px-3 py-2">
            <p className="text-[10px] font-extrabold text-[#9a5c00] uppercase">Noch üben</p>
            <p className="font-pixel text-base sm:text-lg text-[#9a5c00] tabular-nums">
              {summaryStats.weak + summaryStats.fresh}
            </p>
          </div>
          <div className="bg-[#eef6ff] border-2 border-[#0e87b8] px-3 py-2">
            <p className="text-[10px] font-extrabold text-[#0b688f] uppercase">Trefferquote</p>
            <p className="font-pixel text-base sm:text-lg text-[#0b688f] tabular-nums">
              {summaryStats.totalAttempts > 0 ? `${summaryStats.accuracy}%` : '—'}
            </p>
          </div>
        </div>

        {/* Practice Mode + Start Controls */}
        <div className="p-4 space-y-3 bg-[#fbf6ea]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-pixel text-xs text-[#2b2116]">Übungsmodus wählen:</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  setSelectedGroupIds(groups.map((g) => g.id));
                  setWeakOnly(false);
                }}
                className="mc-pressable px-2.5 py-1 border-2 border-[#181512] bg-white text-[11px] font-extrabold text-[#181512] hover:bg-[#fff3cc]"
              >
                Alle Listen ({groups.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  setWeakOnly((v) => !v);
                }}
                className={`mc-pressable px-2.5 py-1 border-2 text-[11px] font-extrabold flex items-center gap-1 ${
                  weakOnly
                    ? 'bg-[#c97d00] border-[#181512] text-white'
                    : 'bg-white border-[#181512] text-[#181512] hover:bg-[#fff3cc]'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                Nur unsichere Wörter
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(
              [
                {
                  id: 'diktat',
                  label: 'Audio-Diktat',
                  desc: 'Anhören & richtig eintippen',
                  icon: Headphones,
                },
                {
                  id: 'blitz',
                  label: 'Blitz-Lesen',
                  desc: 'Kurz merken & aufschreiben',
                  icon: Eye,
                },
                {
                  id: 'detektiv',
                  label: 'Wort-Detektiv',
                  desc: 'Richtige Schreibweise finden',
                  icon: Search,
                },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = practiceMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    setPracticeMode(m.id);
                  }}
                  className={`mc-card-pressable p-3 border-3 text-left flex items-center gap-2.5 ${
                    active
                      ? 'bg-[#241d17] border-[#ffd046] text-white shadow-[0_3px_0_#181512]'
                      : 'bg-white border-[#181512] text-[#181512] hover:bg-[#fff7dc] shadow-[0_3px_0_#181512]'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-[#ffd046]' : 'text-[#c97d00]'}`} />
                  <div className="min-w-0">
                    <p className="font-pixel text-xs">{m.label}</p>
                    <p className={`text-[11px] font-bold ${active ? 'text-[#e3dac7]' : 'text-[#5c5040]'}`}>
                      {m.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs font-extrabold text-[#473828]">
              Ausgewählt:{' '}
              <span className="text-[#c97d00]">
                {selectedGroupIds.length} {selectedGroupIds.length === 1 ? 'Liste' : 'Listen'} ·{' '}
                {selectedPool.length} {selectedPool.length === 1 ? 'Wort' : 'Wörter'}
              </span>
              {weakOnly && ' (Fokus auf unsichere Wörter)'}
            </p>
            <button
              type="button"
              disabled={selectedPool.length === 0}
              onClick={handleStartPractice}
              className={`mc-btn mc-btn-primary px-5 py-2.5 text-sm ${
                selectedPool.length === 0 ? 'opacity-50 cursor-default' : ''
              }`}
            >
              <Play className="w-4 h-4" />
              Lernwörter üben ({Math.min(10, selectedPool.length)} Wörter)
            </button>
          </div>
        </div>
      </section>

      {/* Wortart Color Legend */}
      <div className="bg-[#fffdf7] border-2 border-[#d4c5a3] px-3.5 py-2 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] font-bold text-[#4a3f31]">
        <span className="font-pixel text-[10px] text-[#7a4b00]">Wortart-Farben:</span>
        {WORTART_DEFINITIONS.map((wt) => (
          <span key={wt.id} className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 border border-[#181512] shrink-0"
              style={{ backgroundColor: wt.dotHex }}
              aria-hidden="true"
            />
            <span>{wt.shortLabel}</span>
          </span>
        ))}
      </div>

      {/* Empty State when no lists exist yet */}
      {groups.length === 0 ? (
        <section className="mc-panel p-6 sm:p-8 text-center border-4 border-[#c97d00] bg-[#fffdf7] space-y-3">
          <div className="w-12 h-12 mx-auto bg-[#c97d00] border-3 border-[#181512] flex items-center justify-center shadow-[0_3px_0_#181512]">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <h2 className="font-pixel text-base sm:text-xl text-[#181512]">
            Noch keine Lernwörter angelegt
          </h2>
          <p className="text-xs sm:text-sm font-bold text-[#524432] max-w-md mx-auto leading-relaxed">
            Starte leer und trage eure echten Klassen-Lernwörter ganz einfach Wort für Wort im
            Dialog ein – inklusive eigener Farben für Namenwörter, Tu-Wörter und Wie-Wörter!
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                setWizardState({ open: true, group: null, startAtNewWord: false });
              }}
              className="mc-btn mc-btn-primary px-6 py-3 text-sm"
            >
              <Plus className="w-4 h-4" />
              Erste Lernwörter-Liste anlegen
            </button>
          </div>
        </section>
      ) : (
        /* List of Growing School-Year Word Groups */
        <div className="space-y-3">
          {groups.map((group) => {
            const isSelected = selectedGroupIds.includes(group.id);
            const groupMastered = group.words.filter(
              (w) => getWordMasteryStatus(statsMap[getLernwortStatKey(w)]) === 'mastered'
            ).length;

            return (
              <section
                key={group.id}
                className={`mc-panel p-3.5 sm:p-4 border-3 transition-colors ${
                  isSelected
                    ? 'border-[#c97d00] bg-[#fffdf7]'
                    : 'border-[#8c806c] bg-[#f4efe1] opacity-85'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b-2 border-[#e3d7be]">
                  <button
                    type="button"
                    onClick={() => handleToggleGroupSelect(group.id)}
                    className="mc-pressable flex items-center gap-2 text-left min-w-0 flex-1"
                  >
                    {isSelected ? (
                      <CheckSquare className="w-5 h-5 text-[#269c3f] shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-[#7a6f5d] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <h3 className="font-pixel text-xs sm:text-sm text-[#181512] truncate">
                        {group.title}
                      </h3>
                      <p className="text-[11px] font-bold text-[#615443]">
                        {group.words.length} {group.words.length === 1 ? 'Wort' : 'Wörter'} ·{' '}
                        {groupMastered}/{group.words.length} sicher (★)
                      </p>
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={group.enabled !== false}
                      onClick={() => handleToggleGroupMapEnabled(group.id)}
                      className={`mc-pressable px-2.5 py-1 border-2 text-[11px] font-extrabold flex items-center gap-1 ${
                        group.enabled !== false
                          ? 'bg-[#c2255c] border-[#181512] text-white'
                          : 'bg-[#e5dfd2] border-[#8c806c] text-[#5c5040]'
                      }`}
                      title={
                        group.enabled !== false
                          ? 'Diese Liste ist als Abenteuer-Zone auf der Lernwörter-Karte freigeschaltet'
                          : 'Liste wieder auf der Lernwörter-Karte als Zone freischalten'
                      }
                    >
                      <Power className="w-3 h-3" />
                      Karte: {group.enabled !== false ? 'AN' : 'AUS'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        setSelectedGroupIds([group.id]);
                        setWeakOnly(false);
                      }}
                      className="mc-pressable px-2.5 py-1 bg-[#e8f8eb] border-2 border-[#1c7d31] text-[11px] font-extrabold text-[#145923] hover:brightness-95"
                    >
                      Nur diese
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        setWizardState({ open: true, group, startAtNewWord: false });
                      }}
                      className="mc-pressable px-2.5 py-1 bg-[#eef6ff] border-2 border-[#0e87b8] text-[11px] font-extrabold text-[#0b5e80] flex items-center gap-1"
                      title="Wörter im Dialog bearbeiten oder Farben ändern"
                    >
                      <Edit3 className="w-3 h-3" />
                      Bearbeiten
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playBlockClick(profile.soundEnabled);
                        setWizardState({ open: true, group, startAtNewWord: true });
                      }}
                      className="mc-pressable px-2.5 py-1 bg-[#fff4db] border-2 border-[#c97d00] text-[11px] font-extrabold text-[#8a5200] flex items-center gap-0.5"
                      title="Neues Wort im Dialog hinzufügen"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Wort
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGroup(group.id)}
                      className="mc-pressable p-1.5 bg-[#fde9e9] border-2 border-[#b52721] text-[#8a1a15]"
                      title="Liste löschen"
                      aria-label={`Liste ${group.title} löschen`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Word Chips Colored by Wortart + Mastery Statistics */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {group.words.map((word) => {
                    const key = getLernwortStatKey(word);
                    const st = statsMap[key];
                    const status = getWordMasteryStatus(st);
                    const wortartMeta = getWortartMeta(group.wordTypes?.[word]);

                    const fallbackChipStyle =
                      status === 'mastered'
                        ? 'bg-[#e4f8e8] border-[#1c7d31] text-[#145923]'
                        : status === 'weak'
                          ? 'bg-[#fff4db] border-[#c97d00] text-[#8a4f00]'
                          : 'bg-[#f4efe1] border-[#968974] text-[#3d342a]';

                    return (
                      <span
                        key={word}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 border-2 text-xs font-extrabold ${
                          wortartMeta ? '' : fallbackChipStyle
                        }`}
                        style={
                          wortartMeta
                            ? {
                                backgroundColor: wortartMeta.bgHex,
                                borderColor: wortartMeta.borderHex,
                                color: wortartMeta.textHex,
                              }
                            : undefined
                        }
                        title={
                          wortartMeta ? `${word} · ${wortartMeta.label}` : word
                        }
                      >
                        <button
                          type="button"
                          onClick={() => speakGermanWord(word, false)}
                          className="hover:opacity-75 cursor-pointer"
                          title={`„${word}“ vorlesen`}
                          aria-label={`${word} vorlesen`}
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                        <span>{word}</span>
                        {st && st.attempts > 0 ? (
                          <span className="text-[10px] font-black opacity-85 tabular-nums">
                            {status === 'mastered' ? '★' : ''} {st.correct}/{st.attempts}
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold opacity-70">neu</span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveWordFromGroup(group.id, word)}
                          className="ml-0.5 opacity-60 hover:opacity-100 cursor-pointer"
                          title="Wort entfernen"
                          aria-label={`${word} entfernen`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Word-by-Word Dialog Wizard Modal */}
      {wizardState.open && (
        <LernwoerterWizardModal
          initialGroup={wizardState.group}
          startAtNewWord={wizardState.startAtNewWord}
          soundEnabled={profile.soundEnabled}
          onSave={handleSaveWizardGroup}
          onClose={() => setWizardState({ open: false, group: null, startAtNewWord: false })}
        />
      )}
    </div>
  );
};
