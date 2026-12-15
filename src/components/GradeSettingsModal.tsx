import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, GraduationCap, X } from 'lucide-react';
import { getSubjectsForGrade } from '../data/curriculum';
import { ClassLetter, getProfileGrade, LearnerProfile, SchoolOption } from '../types';
import { playBlockClick, playCorrectSound } from '../utils/sound';
import { GradeClassSchoolPicker } from './GradeClassSchoolPicker';

export interface ClassSettingsUpdate {
  grade: number;
  classLetter?: ClassLetter;
  school?: SchoolOption;
}

interface GradeSettingsModalProps {
  profile: LearnerProfile;
  onSave: (update: ClassSettingsUpdate) => void;
  onClose: () => void;
}

export const GradeSettingsModal: React.FC<GradeSettingsModalProps> = ({
  profile,
  onSave,
  onClose,
}) => {
  const initialGrade = getProfileGrade(profile);
  const [grade, setGrade] = useState<number>(initialGrade);
  const [classLetter, setClassLetter] = useState<ClassLetter | ''>(profile.classLetter || '');
  const [school, setSchool] = useState<SchoolOption>(profile.school || 'Carl-Funke Schule');

  const availableSubjects = useMemo(
    () => (grade >= 1 ? getSubjectsForGrade(grade) : []),
    [grade]
  );

  // Lock background page scroll while dialog is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handleConfirm = () => {
    if (grade < 1 || grade > 10) return;
    playCorrectSound(profile.soundEnabled);
    onSave({
      grade,
      classLetter: classLetter || undefined,
      school: grade <= 4 ? school : 'andere',
    });
    onClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9990] bg-[#120e0a]/82 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Klasse und Schule einstellen"
      onClick={onClose}
    >
      <div
        className="mc-panel max-w-xl w-full max-h-[92vh] overflow-y-auto border-4 border-[#181512] shadow-[0_12px_0_rgba(0,0,0,0.5)] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#211a14] border-b-3 border-[#120e0a] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <GraduationCap className="w-5 h-5 text-[#ffd046] shrink-0" />
            <h2 className="font-pixel text-sm sm:text-base text-white truncate">
              Klasse &amp; Schule einstellen
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              onClose();
            }}
            aria-label="Schließen"
            className="mc-btn mc-btn-stone px-2 py-1 text-xs shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4">
          <p className="text-xs sm:text-sm font-semibold text-[#4b453b]">
            Wähle deine Klassenstufe (1–10), deinen Klassenbuchstaben (a–f) und deine Schule. Dein
            Fortschritt jeder Klassenstufe bleibt separat gespeichert!
          </p>

          <GradeClassSchoolPicker
            grade={grade}
            classLetter={classLetter}
            school={school}
            soundEnabled={profile.soundEnabled}
            onChangeGrade={(next) => {
              const clamped = Math.min(10, Math.max(0, Math.round(next)));
              if (clamped !== grade && clamped >= 1) {
                playBlockClick(profile.soundEnabled);
              }
              setGrade(clamped);
            }}
            onChangeClassLetter={setClassLetter}
            onChangeSchool={setSchool}
          />

          <div className="bg-[#f4ebd4] border-2 border-[#c9bfa8] p-3 min-h-[76px] sm:min-h-[60px] flex items-center text-xs font-bold text-[#4b453b] leading-relaxed">
            {grade >= 1 ? (
              <span>
                Ausgewählt:{' '}
                <strong className="text-[#181512]">
                  {grade}
                  {classLetter ? classLetter : ''}. Klasse · {grade <= 4 ? school : 'andere'}
                </strong>{' '}
                · {availableSubjects.length} Schulfächer:{' '}
                {availableSubjects.map((s) => s.shortName).join(', ')}
              </span>
            ) : (
              <span>Schiebe den Regler auf Klasse 1 bis 10, um deine Fächer anzuzeigen.</span>
            )}
          </div>

          {/* Footer Actions */}
          <div className="pt-1 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                onClose();
              }}
              className="mc-btn mc-btn-stone px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap"
            >
              Abbrechen
            </button>
            <button
              type="button"
              disabled={grade === 0}
              onClick={handleConfirm}
              className={`mc-btn mc-btn-primary px-5 py-2.5 text-xs sm:text-sm whitespace-nowrap ${
                grade === 0 ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Check className="w-4 h-4 shrink-0" />
              Übernehmen
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
