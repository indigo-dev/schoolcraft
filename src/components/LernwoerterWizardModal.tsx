import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Palette,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { getWortartMeta, WORTART_DEFINITIONS } from '../data/lernwoerterDefaults';
import { LernwortGroup, WortartId } from '../types';
import { playBlockClick, playCorrectSound, playWrongSound } from '../utils/sound';

interface DraftWordEntry {
  word: string;
  wortart?: WortartId;
}

interface LernwoerterWizardModalProps {
  /** If provided, edits this existing group (starting on a fresh word slot or index 0) */
  initialGroup?: LernwortGroup | null;
  /** When editing an existing group, jump straight to adding a new word at the end */
  startAtNewWord?: boolean;
  soundEnabled: boolean;
  onSave: (group: LernwortGroup) => void;
  onClose: () => void;
}

export const LernwoerterWizardModal: React.FC<LernwoerterWizardModalProps> = ({
  initialGroup = null,
  startAtNewWord = false,
  soundEnabled,
  onSave,
  onClose,
}) => {
  const isEditing = Boolean(initialGroup);

  const [title, setTitle] = useState<string>(initialGroup?.title || '');
  const [entries, setEntries] = useState<DraftWordEntry[]>(() => {
    if (!initialGroup || initialGroup.words.length === 0) return [];
    return initialGroup.words.map((w) => ({
      word: w,
      wortart: initialGroup.wordTypes?.[w],
    }));
  });

  // phase: 'title' -> step 0 (enter list title), 'words' -> word-by-word dialog
  const [phase, setPhase] = useState<'title' | 'words'>(
    initialGroup ? 'words' : 'title'
  );
  // activeIndex can equal entries.length when entering a fresh new word at the end
  const [activeIndex, setActiveIndex] = useState<number>(() => {
    if (!initialGroup) return 0;
    return startAtNewWord ? initialGroup.words.length : 0;
  });

  const [currentWord, setCurrentWord] = useState<string>(() => {
    if (!initialGroup || startAtNewWord) return '';
    return initialGroup.words[0] || '';
  });
  const [currentWortart, setCurrentWortart] = useState<WortartId | undefined>(() => {
    if (!initialGroup || startAtNewWord) return undefined;
    const first = initialGroup.words[0];
    return first ? initialGroup.wordTypes?.[first] : undefined;
  });
  const [error, setError] = useState<string>('');

  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const wordInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (phase === 'title') {
      window.setTimeout(() => titleInputRef.current?.focus(), 40);
    } else {
      window.setTimeout(() => wordInputRef.current?.focus(), 40);
    }
  }, [phase, activeIndex]);

  const loadSlotIntoInputs = (list: DraftWordEntry[], idx: number) => {
    if (idx < list.length) {
      setCurrentWord(list[idx].word);
      setCurrentWortart(list[idx].wortart);
    } else {
      setCurrentWord('');
      setCurrentWortart(undefined);
    }
  };

  /**
   * Commits the current word input into `entries` (returning updated array) if non-empty.
   * Returns null if validation failed (e.g. too short or duplicate).
   */
  const commitCurrentSlot = (requireNonEmpty: boolean): DraftWordEntry[] | null => {
    const cleaned = currentWord.trim();
    if (!cleaned) {
      if (requireNonEmpty) {
        setError('Bitte gib zuerst ein Lernwort ein.');
        playWrongSound(soundEnabled);
        return null;
      }
      // Empty on an existing slot -> remove that empty slot cleanly
      if (activeIndex < entries.length) {
        const next = entries.filter((_, i) => i !== activeIndex);
        setEntries(next);
        return next;
      }
      return entries;
    }

    if (cleaned.length < 2) {
      setError('Ein Lernwort sollte mindestens 2 Buchstaben haben.');
      playWrongSound(soundEnabled);
      return null;
    }

    if (cleaned.length > 42) {
      setError('Das Lernwort darf höchstens 42 Zeichen lang sein.');
      playWrongSound(soundEnabled);
      return null;
    }

    const duplicateIdx = entries.findIndex(
      (item, idx) => idx !== activeIndex && item.word === cleaned
    );
    if (duplicateIdx !== -1) {
      setError(`Das Wort „${cleaned}“ ist bereits als Wort ${duplicateIdx + 1} in dieser Liste.`);
      playWrongSound(soundEnabled);
      return null;
    }

    const updatedEntry: DraftWordEntry = {
      word: cleaned,
      wortart: currentWortart,
    };

    const next = [...entries];
    if (activeIndex < next.length) {
      next[activeIndex] = updatedEntry;
    } else {
      next.push(updatedEntry);
    }
    setEntries(next);
    setError('');
    return next;
  };

  const handleProceedFromTitle = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitle = title.trim();
    if (cleanedTitle.length < 2) {
      setError('Bitte gib deiner Liste einen Namen (z. B. „Woche 1: Herbst“).');
      playWrongSound(soundEnabled);
      return;
    }
    setTitle(cleanedTitle.slice(0, 56));
    setError('');
    playCorrectSound(soundEnabled);
    setPhase('words');
    setActiveIndex(entries.length);
    loadSlotIntoInputs(entries, entries.length);
  };

  const handleNextWord = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const nextEntries = commitCurrentSlot(true);
    if (!nextEntries) return;
    if (nextEntries.length >= 45 && activeIndex >= nextEntries.length - 1) {
      setError('Maximal 45 Wörter pro Liste erreicht – du kannst die Liste jetzt speichern!');
      return;
    }
    playCorrectSound(soundEnabled);
    const nextIdx = activeIndex + 1;
    setActiveIndex(nextIdx);
    loadSlotIntoInputs(nextEntries, nextIdx);
  };

  const handlePrevWord = () => {
    setError('');
    const trimmed = currentWord.trim();
    let working = entries;
    if (trimmed.length >= 2) {
      const committed = commitCurrentSlot(false);
      if (!committed) return;
      working = committed;
    }

    playBlockClick(soundEnabled);
    if (activeIndex === 0) {
      setPhase('title');
      return;
    }
    const prevIdx = Math.max(0, activeIndex - 1);
    setActiveIndex(prevIdx);
    loadSlotIntoInputs(working, prevIdx);
  };

  const handleJumpToWord = (targetIdx: number) => {
    setError('');
    let working = entries;
    if (currentWord.trim().length >= 2) {
      const committed = commitCurrentSlot(false);
      if (!committed) return;
      working = committed;
    }
    playBlockClick(soundEnabled);
    const safeIdx = Math.min(targetIdx, working.length);
    setActiveIndex(safeIdx);
    loadSlotIntoInputs(working, safeIdx);
  };

  const handleDeleteCurrentWord = () => {
    playBlockClick(soundEnabled);
    setError('');
    if (activeIndex >= entries.length) {
      setCurrentWord('');
      setCurrentWortart(undefined);
      return;
    }
    const next = entries.filter((_, i) => i !== activeIndex);
    setEntries(next);
    const nextIdx = Math.min(activeIndex, next.length);
    setActiveIndex(nextIdx);
    loadSlotIntoInputs(next, nextIdx);
  };

  const handleFinishAndSave = () => {
    const cleanedTitle = title.trim();
    if (cleanedTitle.length < 2) {
      setPhase('title');
      setError('Bitte gib deiner Liste noch einen Namen.');
      playWrongSound(soundEnabled);
      return;
    }

    let finalEntries = entries;
    if (currentWord.trim().length > 0) {
      const committed = commitCurrentSlot(true);
      if (!committed) return;
      finalEntries = committed;
    }

    if (finalEntries.length === 0) {
      setError('Gib mindestens ein Lernwort ein, bevor du speicherst.');
      playWrongSound(soundEnabled);
      return;
    }

    const words = finalEntries.map((e) => e.word);
    const wordTypes: Record<string, WortartId> = {};
    for (const item of finalEntries) {
      if (item.wortart) {
        wordTypes[item.word] = item.wortart;
      }
    }

    const savedGroup: LernwortGroup = {
      id:
        initialGroup?.id ||
        `lw_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      title: cleanedTitle.slice(0, 56),
      words: words.slice(0, 45),
      ...(Object.keys(wordTypes).length > 0 ? { wordTypes } : {}),
      enabled: initialGroup ? initialGroup.enabled !== false : true,
      createdAtIso: initialGroup?.createdAtIso || new Date().toISOString(),
    };

    playCorrectSound(soundEnabled);
    onSave(savedGroup);
  };

  const activeMeta = getWortartMeta(currentWortart);
  const totalWordsPreview =
    entries.length + (activeIndex >= entries.length && currentWord.trim().length >= 2 ? 1 : 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lw-wizard-title"
      className="fixed inset-0 z-50 bg-[#120e0a]/85 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
    >
      <div className="mc-panel max-w-xl w-full overflow-hidden border-4 border-[#181512] shadow-[0_12px_0_rgba(0,0,0,0.55)] my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#6e3f00] via-[#b86d00] to-[#6e3f00] px-4 sm:px-5 py-3.5 border-b-4 border-[#181512] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-pixel text-[10px] text-[#ffe380] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              {phase === 'title'
                ? isEditing
                  ? 'Listenname bearbeiten'
                  : 'Neue Lernwörter-Liste'
                : `Wort für Wort · ${title}`}
            </p>
            <h2 id="lw-wizard-title" className="font-pixel text-sm sm:text-lg text-white mt-0.5 truncate">
              {phase === 'title'
                ? 'Wie heißt eure Lernwörter-Liste?'
                : `Wort ${activeIndex + 1} ${activeIndex < entries.length ? 'bearbeiten' : 'eingeben'}`}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              playBlockClick(soundEnabled);
              onClose();
            }}
            aria-label="Dialog schließen"
            className="p-1.5 bg-[#2a1d11] border-2 border-[#ffd046]/60 text-white hover:bg-[#3d2918] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PHASE 0: LIST TITLE */}
        {phase === 'title' && (
          <form onSubmit={handleProceedFromTitle} className="p-4 sm:p-6 space-y-4 bg-[#fbf7ec]">
            <p className="text-xs sm:text-sm font-bold text-[#4a3f31] leading-relaxed">
              Gib deiner neuen Lernwörter-Liste zuerst einen Namen (z. B. nach Woche oder Thema).
              Danach gibst du alle Wörter ganz einfach Schritt für Schritt einzeln ein!
            </p>

            <div>
              <label
                htmlFor="lw-list-title"
                className="block text-xs font-extrabold text-[#473828] mb-1.5"
              >
                Name der Lernwörter-Liste
              </label>
              <input
                ref={titleInputRef}
                id="lw-list-title"
                type="text"
                maxLength={56}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError('');
                }}
                placeholder="z. B. Woche 1: Herbst-Wörter"
                className="mc-input w-full px-3.5 py-3 text-base font-extrabold"
              />
            </div>

            {error && (
              <p className="text-xs font-extrabold text-[#b52721] bg-[#fde9e9] border-2 border-[#b52721] px-3 py-2">
                {error}
              </p>
            )}

            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  playBlockClick(soundEnabled);
                  onClose();
                }}
                className="mc-btn mc-btn-stone px-4 py-2.5 text-xs sm:text-sm"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className="mc-btn mc-btn-primary px-5 py-2.5 text-xs sm:text-sm whitespace-nowrap"
              >
                Weiter zu Wort 1
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </form>
        )}

        {/* PHASE 1: WORD-BY-WORD ENTRY + WORTART COLOR PICKER */}
        {phase === 'words' && (
          <div className="p-4 sm:p-5 space-y-4 bg-[#fbf7ec]">
            {/* Top Step & Quick Overview Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#574939]">
              <span>
                Bereits erfasst: <strong className="text-[#181512] tabular-nums">{entries.length}</strong>{' '}
                {entries.length === 1 ? 'Wort' : 'Wörter'}
              </span>
              <button
                type="button"
                onClick={() => {
                  playBlockClick(soundEnabled);
                  setPhase('title');
                }}
                className="text-xs font-extrabold text-[#0e87b8] underline bg-transparent border-0 cursor-pointer"
              >
                Listennamen ändern
              </button>
            </div>

            {/* Single-Word Form */}
            <form onSubmit={handleNextWord} className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="lw-single-word"
                    className="text-xs font-extrabold text-[#473828]"
                  >
                    Wort {activeIndex + 1} (Groß- und Kleinschreibung beachten!)
                  </label>
                  {(activeIndex < entries.length || currentWord.trim().length > 0) && (
                    <button
                      type="button"
                      onClick={handleDeleteCurrentWord}
                      className="text-[11px] font-extrabold text-[#b52721] hover:underline flex items-center gap-1 bg-transparent border-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Wort löschen
                    </button>
                  )}
                </div>

                <input
                  ref={wordInputRef}
                  id="lw-single-word"
                  type="text"
                  autoComplete="off"
                  autoCorrect="off"
                  maxLength={42}
                  value={currentWord}
                  onChange={(e) => {
                    setCurrentWord(e.target.value);
                    setError('');
                  }}
                  placeholder="Ein einzelnes Lernwort eingeben..."
                  className="mc-input w-full px-4 py-3.5 text-lg sm:text-xl font-extrabold text-center transition-colors"
                  style={
                    activeMeta
                      ? {
                          backgroundColor: activeMeta.bgHex,
                          borderColor: activeMeta.borderHex,
                          color: activeMeta.textHex,
                        }
                      : undefined
                  }
                />
              </div>

              {/* Wortart Color Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-[#473828] flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-[#b86d00]" />
                    Wortart-Farbe wählen (optional):
                  </p>
                  {currentWortart && (
                    <button
                      type="button"
                      onClick={() => {
                        playBlockClick(soundEnabled);
                        setCurrentWortart(undefined);
                      }}
                      className="text-[11px] font-bold text-[#615443] underline bg-transparent border-0 cursor-pointer"
                    >
                      Ohne Farbe
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {WORTART_DEFINITIONS.map((wt) => {
                    const selected = currentWortart === wt.id;
                    return (
                      <button
                        key={wt.id}
                        type="button"
                        onClick={() => {
                          playBlockClick(soundEnabled);
                          setCurrentWortart(selected ? undefined : wt.id);
                        }}
                        className={`mc-card-pressable p-2.5 border-3 text-left flex items-center gap-2.5 ${
                          selected
                            ? 'shadow-[0_3px_0_#181512] scale-[1.01]'
                            : 'opacity-85 hover:opacity-100'
                        }`}
                        style={{
                          backgroundColor: wt.bgHex,
                          borderColor: selected ? '#181512' : wt.borderHex,
                          color: wt.textHex,
                        }}
                      >
                        <span
                          className="w-4 h-4 border-2 border-[#181512] shrink-0 flex items-center justify-center"
                          style={{ backgroundColor: wt.dotHex }}
                        >
                          {selected && <Check className="w-3 h-3 text-white stroke-[3]" />}
                        </span>
                        <div className="min-w-0">
                          <p className="font-pixel text-[11px] leading-tight truncate">
                            {wt.shortLabel}
                          </p>
                          <p className="text-[10px] font-bold opacity-85 truncate">
                            {wt.example}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <p className="text-xs font-extrabold text-[#b52721] bg-[#fde9e9] border-2 border-[#b52721] px-3 py-2">
                  {error}
                </p>
              )}

              {/* Prev / Next Word Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handlePrevWord}
                  className="mc-btn mc-btn-stone px-3.5 py-2.5 text-xs sm:text-sm whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  {activeIndex === 0 ? 'Zum Titel' : `Wort ${activeIndex}`}
                </button>

                <button
                  type="submit"
                  className="mc-btn mc-btn-gold px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap"
                >
                  {activeIndex + 1 < entries.length ? (
                    <>
                      Weiter zu Wort {activeIndex + 2}
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 shrink-0" />
                      Weiter (Wort {activeIndex + 2})
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Clickable Word History Strip (jump back to edit any word!) */}
            {entries.length > 0 && (
              <div className="pt-3 border-t-2 border-[#dfd5be] space-y-1.5">
                <p className="text-[11px] font-extrabold text-[#5c4e3d]">
                  Deine Wörter in dieser Liste (antippen zum Verbessern):
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                  {entries.map((entry, idx) => {
                    const wt = getWortartMeta(entry.wortart);
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={`${entry.word}_${idx}`}
                        type="button"
                        onClick={() => handleJumpToWord(idx)}
                        className={`mc-pressable px-2.5 py-1 border-2 text-xs font-extrabold ${
                          isActive ? 'ring-2 ring-[#181512] scale-[1.03]' : 'hover:brightness-95'
                        }`}
                        style={
                          wt
                            ? {
                                backgroundColor: wt.bgHex,
                                borderColor: isActive ? '#181512' : wt.borderHex,
                                color: wt.textHex,
                              }
                            : {
                                backgroundColor: '#ffffff',
                                borderColor: isActive ? '#181512' : '#968974',
                                color: '#181512',
                              }
                        }
                      >
                        <span className="opacity-65 mr-1 tabular-nums">{idx + 1}.</span>
                        {entry.word}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleJumpToWord(entries.length)}
                    className={`mc-pressable px-2.5 py-1 border-2 border-dashed border-[#8a5200] text-xs font-extrabold ${
                      activeIndex === entries.length
                        ? 'bg-[#fff2b2] text-[#181512]'
                        : 'bg-white text-[#8a5200] hover:bg-[#fff7dc]'
                    }`}
                  >
                    + Neu
                  </button>
                </div>
              </div>
            )}

            {/* Save List Footer */}
            <div className="pt-3 border-t-2 border-[#dfd5be] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  playBlockClick(soundEnabled);
                  onClose();
                }}
                className="mc-btn mc-btn-stone px-3.5 py-2 text-xs"
              >
                Abbrechen
              </button>

              <button
                type="button"
                disabled={totalWordsPreview === 0}
                onClick={handleFinishAndSave}
                className={`mc-btn mc-btn-primary px-5 py-2.5 text-xs sm:text-sm whitespace-nowrap ${
                  totalWordsPreview === 0 ? 'opacity-50 cursor-default' : ''
                }`}
              >
                <Check className="w-4 h-4 shrink-0" />
                Liste speichern ({totalWordsPreview} {totalWordsPreview === 1 ? 'Wort' : 'Wörter'})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
