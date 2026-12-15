import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, GraduationCap, Map as MapIcon, Play, Power } from 'lucide-react';
import { getEffectiveLernwoerterGroups } from '../data/adventures';
import {
  ALL_SUBJECTS,
  getSubjectById,
  getSubjectsForGrade,
  getTopicsForGrade,
  getTopicsForGradeAndSubject,
} from '../data/curriculum';
import { getGradeLabel, getProfileGrade, LearnerProfile, LernwortGroup, SubjectId } from '../types';
import { playBlockClick, playToggleSound } from '../utils/sound';
import { PixelCubeBadge } from './PixelIcons';

interface GoalsManagerProps {
  profile: LearnerProfile;
  onChangeGrade: (grade: number) => void;
  onToggleTopic: (topicId: string) => void;
  onToggleSubjectAll: (subjectId: SubjectId, enable: boolean) => void;
  onChangeDailyTarget: (target: number) => void;
  onStartDailyQuiz: () => void;
  onOpenLernwoerter?: () => void;
  onOpenLernwoerterMap?: () => void;
  onUpdateLernwoerterGroups?: (nextGroups: LernwortGroup[]) => void;
}

export const GoalsManager: React.FC<GoalsManagerProps> = ({
  profile,
  onChangeGrade,
  onToggleTopic,
  onToggleSubjectAll,
  onChangeDailyTarget,
  onStartDailyQuiz,
  onOpenLernwoerter,
  onOpenLernwoerterMap,
  onUpdateLernwoerterGroups,
}) => {
  const grade = getProfileGrade(profile);
  const gradeSubjects = useMemo(() => getSubjectsForGrade(grade), [grade]);
  const allGradeTopics = useMemo(() => getTopicsForGrade(grade), [grade]);
  const effectiveLwGroups = useMemo(
    () => (grade <= 4 ? getEffectiveLernwoerterGroups(profile.lernwoerterGroups, grade) : []),
    [profile.lernwoerterGroups, grade]
  );

  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId>(
    gradeSubjects[0]?.id || 'mathe'
  );
  const [showAllCurriculumOverview, setShowAllCurriculumOverview] = useState(false);

  useEffect(() => {
    if (!gradeSubjects.some((s) => s.id === activeSubjectId)) {
      setActiveSubjectId(gradeSubjects[0]?.id || 'mathe');
    }
  }, [gradeSubjects, activeSubjectId]);

  const activeGradeTopicIds = new Set(allGradeTopics.map((t) => t.id));
  const activeCount = profile.enabledTopicIds.filter((id) => activeGradeTopicIds.has(id)).length;
  const activeSubjectCount = gradeSubjects.filter((s) => {
    if (s.id === 'lernwoerter') {
      return effectiveLwGroups.some((g) => g.enabled !== false);
    }
    return getTopicsForGradeAndSubject(grade, s.id).some((t) =>
      profile.enabledTopicIds.includes(t.id)
    );
  }).length;

  const currentSubject = getSubjectById(activeSubjectId);
  const isLernwoerterTab = activeSubjectId === 'lernwoerter';
  const subjectTopics = useMemo(
    () => getTopicsForGradeAndSubject(grade, activeSubjectId),
    [grade, activeSubjectId]
  );
  const enabledLwCount = effectiveLwGroups.filter((g) => g.enabled !== false).length;
  const enabledInSubject = isLernwoerterTab
    ? enabledLwCount
    : subjectTopics.filter((t) => profile.enabledTopicIds.includes(t.id)).length;
  const totalInSubject = isLernwoerterTab ? effectiveLwGroups.length : subjectTopics.length;
  const allEnabled = totalInSubject > 0 && enabledInSubject === totalInSubject;

  const handleToggleAllLernwoerter = (enable: boolean) => {
    if (!onUpdateLernwoerterGroups) return;
    onUpdateLernwoerterGroups(effectiveLwGroups.map((g) => ({ ...g, enabled: enable })));
  };

  const handleToggleSingleLernwortGroup = (groupId: string) => {
    if (!onUpdateLernwoerterGroups) return;
    onUpdateLernwoerterGroups(
      effectiveLwGroups.map((g) =>
        g.id === groupId ? { ...g, enabled: g.enabled === false ? true : false } : g
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* 1. LEHRPLAN & KLASSENSTUFEN-KONFIGURATOR (KLASSE 1–10) */}
      <section className="mc-panel-dark p-4 sm:p-5 border-4 border-[#181512] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-extrabold text-[#5be074] uppercase flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              Deutscher KMK-Lehrplan · {getGradeLabel(grade)}
            </p>
            <h1 className="font-pixel text-lg sm:text-2xl text-white">
              Lehrplan, Fächer & Lernziele
            </h1>
            <p className="text-xs sm:text-sm font-bold text-[#ffd046] tabular-nums">
              {activeSubjectCount}/{gradeSubjects.length} Fächer aktiv · {activeCount}/
              {allGradeTopics.length} Themen · Tagesziel: {profile.dailyTarget} Aufgaben
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              {[5, 10, 15].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    onChangeDailyTarget(num);
                  }}
                  className={`mc-btn px-3 py-2 text-xs whitespace-nowrap tabular-nums ${
                    profile.dailyTarget === num ? 'mc-btn-gold' : 'mc-btn-stone'
                  }`}
                >
                  {num}/Tag
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={activeCount === 0}
              onClick={() => onStartDailyQuiz()}
              className="mc-btn mc-btn-primary px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
            >
              <Play className="w-4 h-4 shrink-0" />
              Tages-Mix üben
            </button>
          </div>
        </div>

        {/* Grade 1–10 Quick Picker showing exact number of subjects per grade! */}
        <div className="pt-3 border-t-2 border-[#3a2e23] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-pixel text-[11px] text-[#e6dfd1]">
              Klassenstufe wählen (Klasse 1 bis 10):
            </p>
            <button
              type="button"
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                setShowAllCurriculumOverview((prev) => !prev);
              }}
              className="mc-pressable text-xs font-extrabold text-[#4cd0ff] hover:underline bg-transparent border-0 flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {showAllCurriculumOverview
                ? 'Fächer-Übersicht ausblenden'
                : `Alle ${ALL_SUBJECTS.length} Fächer (Kl. 1–10) anzeigen`}
            </button>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((g) => {
              const count = getSubjectsForGrade(g).length;
              const isSelected = g === grade;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => onChangeGrade(g)}
                  className={`mc-card-pressable py-2 px-1 border-2 text-center flex flex-col items-center ${
                    isSelected
                      ? 'bg-[#269c3f] border-[#86f79d] text-white shadow-[0_2px_0_#120e0a]'
                      : 'bg-[#1b1510] border-[#423529] text-[#d6ccb8] hover:border-[#ffd046]'
                  }`}
                >
                  <span className="font-pixel text-[11px] leading-tight">Kl.{g}</span>
                  <span className="text-[9px] font-bold opacity-85 tabular-nums">
                    {count} Fächer
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] font-semibold text-[#c7bda9]">
            Jede Schulklasse hat ihren eigenen Charakter-Fortschritt (Level, XP, Smaragde & Monster). Wenn du die Klasse wechselst, bleibt dein Stand pro Klasse sicher gespeichert!
          </p>
        </div>

        {/* Optional Complete 12-Subject Curriculum Reference Matrix */}
        {showAllCurriculumOverview && (
          <div className="p-3 bg-[#15100c] border-2 border-[#4d3e31] space-y-2.5">
            <p className="font-pixel text-[11px] text-[#ffd046]">
              Alle {ALL_SUBJECTS.length} Schulfächer im SchoolCraft-Lehrplan (Klasse 1–10):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {ALL_SUBJECTS.map((subj) => {
                const minG = subj.minGrade ?? 1;
                const maxG = subj.maxGrade ?? 10;
                const inCurrentGrade = grade >= minG && grade <= maxG;
                return (
                  <div
                    key={subj.id}
                    className={`p-2 border-2 flex items-center justify-between gap-2 ${
                      inCurrentGrade
                        ? 'bg-[#213825] border-[#5be074] text-white'
                        : 'bg-[#1c1611] border-[#3a2f24] text-[#b8ae9e]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0">
                        <PixelCubeBadge
                          topColor={subj.blockLight}
                          leftColor={subj.blockColor}
                          rightColor={subj.blockDark}
                          size={18}
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="font-pixel text-[11px] truncate">{subj.name}</p>
                        <p className="text-[10px] font-bold opacity-80">
                          Klasse {minG}–{maxG}
                        </p>
                      </div>
                    </div>
                    {inCurrentGrade ? (
                      <span className="px-1.5 py-0.5 bg-[#1b6e2c] border border-[#86f79d] font-pixel text-[9px] text-white shrink-0">
                        Kl.{grade} ✓
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onChangeGrade(minG)}
                        className="mc-pressable px-2 py-0.5 bg-[#2d241b] border border-[#ffd046] font-pixel text-[9px] text-[#ffd046] shrink-0 hover:bg-[#3f3124]"
                      >
                        Ab Kl.{minG} →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {activeCount === 0 && (
        <div className="mc-panel-oak p-3.5 text-sm text-[#181512] font-bold">
          Alle Lernziele sind gerade ausgeschaltet. Schalte mindestens ein Fach oder Thema ein!
        </div>
      )}

      {/* 2. SUBJECT SELECTOR & QUICK SUBJECT ON/OFF TOGGLE (Max 2 columns on phone!) */}
      <div className="mc-panel-dark p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-pixel text-[11px] text-[#ffd046]">
            Fächer für Klasse {grade} ({gradeSubjects.length} Fächer) – Fach antippen oder direkt
            AN/AUS schalten:
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {gradeSubjects.map((subj) => {
            const isLw = subj.id === 'lernwoerter';
            const topics = isLw ? [] : getTopicsForGradeAndSubject(grade, subj.id);
            const onCount = isLw
              ? effectiveLwGroups.filter((g) => g.enabled !== false).length
              : topics.filter((t) => profile.enabledTopicIds.includes(t.id)).length;
            const totalItems = isLw ? effectiveLwGroups.length : topics.length;
            const isSelected = subj.id === activeSubjectId;
            const isSubjectOn = onCount > 0;

            return (
              <div
                key={subj.id}
                className="border-2 transition-all flex items-stretch min-w-0"
                style={
                  isSelected
                    ? {
                        backgroundColor: subj.blockDark,
                        borderColor: subj.blockLight,
                        color: '#ffffff',
                        boxShadow: '0 2px 0 #120e0a',
                      }
                    : {
                        backgroundColor: '#211a14',
                        borderColor: isSubjectOn ? '#544636' : '#332920',
                        color: isSubjectOn ? '#f0e9db' : '#9c9282',
                      }
                }
              >
                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    setActiveSubjectId(subj.id);
                  }}
                  className="mc-pressable flex-1 min-w-0 px-2.5 py-2 text-left bg-transparent border-0 flex items-center gap-2 text-inherit"
                >
                  <span className="shrink-0">
                    <PixelCubeBadge
                      topColor={subj.blockLight}
                      leftColor={subj.blockColor}
                      rightColor={subj.blockDark}
                      size={20}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-pixel text-[11px] sm:text-xs leading-tight truncate">
                      {subj.shortName}
                    </p>
                    <p className="text-[10px] font-bold opacity-85 tabular-nums truncate">
                      {onCount}/{totalItems} {isLw ? 'Zonen' : 'AN'}
                    </p>
                  </div>
                </button>

                {/* 1-Tap Subject AN/AUS Toggle */}
                <button
                  type="button"
                  title={
                    isSubjectOn
                      ? `${subj.name} ausschalten`
                      : `${subj.name} einschalten`
                  }
                  aria-label={`${subj.name} ${isSubjectOn ? 'ausschalten' : 'einschalten'}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    playToggleSound(profile.soundEnabled, !isSubjectOn);
                    if (isLw) {
                      handleToggleAllLernwoerter(!isSubjectOn);
                    } else {
                      onToggleSubjectAll(subj.id, !isSubjectOn);
                    }
                  }}
                  className={`mc-pressable px-2 border-l-2 border-[#120e0a]/60 flex items-center justify-center shrink-0 ${
                    isSubjectOn
                      ? 'bg-[#1b6e2c] text-white hover:bg-[#238a38]'
                      : 'bg-[#2c241d] text-[#9c9282] hover:text-white'
                  }`}
                >
                  {isSubjectOn ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Power className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. ACTIVE SUBJECT PANEL + REAL KMK CURRICULUM TOPICS GRID */}
      <section className="mc-panel overflow-hidden">
        <div className="relative min-h-[5.5rem] w-full border-b-3 border-[#1c1915] bg-[#281f18] overflow-hidden">
          <img
            src={currentSubject.artworkUrl}
            alt={currentSubject.name}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#18130f]/92 via-[#18130f]/65 to-[#18130f]/40" />
          <div className="relative z-10 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <PixelCubeBadge
                topColor={currentSubject.blockLight}
                leftColor={currentSubject.blockColor}
                rightColor={currentSubject.blockDark}
                size={28}
              />
              <div className="min-w-0">
                <h2 className="font-pixel text-base sm:text-lg text-white drop-shadow-[0_2px_0_#000]">
                  {currentSubject.name} (Klasse {grade})
                </h2>
                <p className="text-xs font-semibold text-[#f3e8d2]">
                  {isLernwoerterTab
                    ? `${enabledInSubject} von ${totalInSubject} Wort-Listen als Karten-Zonen freigeschaltet`
                    : `${enabledInSubject} von ${subjectTopics.length} Themen aktiv · ${currentSubject.blockLabel}`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(currentSubject.id === 'deutsch' || currentSubject.id === 'lernwoerter') &&
                grade <= 4 &&
                onOpenLernwoerter && (
                  <button
                    type="button"
                    onClick={() => {
                      playBlockClick(profile.soundEnabled);
                      onOpenLernwoerter();
                    }}
                    className="mc-btn mc-btn-gold px-3 py-1.5 text-xs whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    Listen bearbeiten
                  </button>
                )}
              {isLernwoerterTab && onOpenLernwoerterMap && (
                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(profile.soundEnabled);
                    onOpenLernwoerterMap();
                  }}
                  className="mc-btn mc-btn-primary px-3 py-1.5 text-xs whitespace-nowrap"
                >
                  <MapIcon className="w-3.5 h-3.5 shrink-0" />
                  Zur Karte
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playToggleSound(profile.soundEnabled, !allEnabled);
                  if (isLernwoerterTab) {
                    handleToggleAllLernwoerter(!allEnabled);
                  } else {
                    onToggleSubjectAll(currentSubject.id, !allEnabled);
                  }
                }}
                className="mc-btn mc-btn-stone px-3 py-1.5 text-xs whitespace-nowrap"
              >
                {allEnabled ? 'Alle ausschalten' : 'Alle anmachen'}
              </button>
            </div>
          </div>
        </div>

        {isLernwoerterTab ? (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {effectiveLwGroups.map((group, idx) => {
              const isOn = group.enabled !== false;
              return (
                <div
                  key={group.id}
                  className={`p-3.5 border-3 border-[#1c1915] flex flex-col justify-between gap-3 transition-colors ${
                    isOn ? 'bg-[#fce7f3]' : 'bg-[#ebe5d5]'
                  }`}
                >
                  <div>
                    <p className="text-[11px] font-bold text-[#7a1539] mb-0.5">
                      Karten-Zone {idx + 1} · {group.words.length} Lernwörter
                    </p>
                    <h3 className="font-extrabold text-sm sm:text-base text-[#181512] leading-snug">
                      {group.title}
                    </h3>
                    <p className="text-xs text-[#4b453b] mt-1 leading-relaxed line-clamp-2">
                      {group.words.join(', ')}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    onClick={() => {
                      playToggleSound(profile.soundEnabled, !isOn);
                      handleToggleSingleLernwortGroup(group.id);
                    }}
                    className={`mc-btn w-full py-2 text-xs sm:text-sm whitespace-nowrap ${
                      isOn ? 'mc-btn-primary' : 'mc-btn-stone'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5 shrink-0" />
                    {isOn ? 'Zone freigeschaltet (AN)' : 'Ausgeschaltet'}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {subjectTopics.map((topic) => {
              const isOn = profile.enabledTopicIds.includes(topic.id);
              return (
                <div
                  key={topic.id}
                  className={`p-3.5 border-3 border-[#1c1915] flex flex-col justify-between gap-3 transition-colors ${
                    isOn ? 'bg-[#eafae9]' : 'bg-[#ebe5d5]'
                  }`}
                >
                  <div>
                    <p className="text-[11px] font-bold text-[#4b453b] mb-0.5">
                      {currentSubject.shortName} · {topic.gradeTag}
                    </p>
                    <h3 className="font-extrabold text-sm sm:text-base text-[#181512] leading-snug">
                      {topic.title}
                    </h3>
                    <p className="text-xs text-[#4b453b] mt-1 leading-relaxed">
                      {topic.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    onClick={() => {
                      playToggleSound(profile.soundEnabled, !isOn);
                      onToggleTopic(topic.id);
                    }}
                    className={`mc-btn w-full py-2 text-xs sm:text-sm whitespace-nowrap ${
                      isOn ? 'mc-btn-primary' : 'mc-btn-stone'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5 shrink-0" />
                    {isOn ? 'Aktiv (AN)' : 'Ausgeschaltet'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
