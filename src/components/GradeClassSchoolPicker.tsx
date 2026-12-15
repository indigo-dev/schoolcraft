import React from 'react';
import { Check, School } from 'lucide-react';
import {
  CLASS_LETTERS,
  ClassLetter,
  SCHOOL_OPTIONS,
  SchoolOption,
} from '../types';
import { playBlockClick } from '../utils/sound';

interface GradeClassSchoolPickerProps {
  grade: number; // 0 = unselected, 1..10 = selected
  classLetter: ClassLetter | '';
  school: SchoolOption;
  soundEnabled?: boolean;
  onChangeGrade: (nextGrade: number) => void;
  onChangeClassLetter: (nextLetter: ClassLetter | '') => void;
  onChangeSchool: (nextSchool: SchoolOption) => void;
}

/**
 * Shared Grade Slider (0..10, never displaying "0"), lowercase a–f class letter selector,
 * and fixed-height School selector ('Carl-Funke Schule' / 'andere' for Grades 1–4,
 * 'andere' for Grades 5–10) to prevent any layout jump when sliding between Grade 4 and 5.
 * Used both in Onboarding Step 1 and in the Header "Klasse" Settings Dialog.
 */
export const GradeClassSchoolPicker: React.FC<GradeClassSchoolPickerProps> = ({
  grade,
  classLetter,
  school,
  soundEnabled = true,
  onChangeGrade,
  onChangeClassLetter,
  onChangeSchool,
}) => {
  const isPrimaryGrade = grade >= 1 && grade <= 4;
  const isSecondaryGrade = grade >= 5;

  return (
    <div className="space-y-4">
      {/* Horizontal Grade Slider + a–f Selector */}
      <div className="bg-[#f8f3e6] border-3 border-[#1c1915] p-4 sm:p-5 space-y-4 shadow-[0_3px_0_#d1c6ad]">
        <div className="min-h-[34px] flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-extrabold uppercase tracking-wide text-[#5a5448]">
            Klassenstufe
          </span>
          {grade === 0 ? (
            <span className="px-2.5 py-1 bg-[#ebe3cf] border-2 border-[#b8aa8c] text-xs font-extrabold text-[#6b5e47]">
              Bitte Regler nach rechts schieben
            </span>
          ) : (
            <span
              className={`px-3 py-1 border-2 border-[#1c1915] font-pixel text-sm sm:text-base text-white shadow-[0_2px_0_#1c1915] ${
                isPrimaryGrade ? 'bg-[#269c3f]' : 'bg-[#0e87b8]'
              }`}
            >
              {grade}
              {classLetter ? classLetter : ''}. Klasse{' '}
              <span className="text-[11px] font-sans font-bold opacity-90">
                ({isPrimaryGrade ? 'Grundschule' : 'Sek. I'})
              </span>
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="px-[4.5%]">
            <div className="relative flex items-center py-2">
              <div className="w-full h-3.5 bg-[#dcd3be] border-2 border-[#1c1915] overflow-hidden pointer-events-none">
                <div
                  className={`h-full transition-all duration-150 ${
                    grade <= 4 ? 'bg-[#269c3f]' : 'bg-[#0e87b8]'
                  }`}
                  style={{ width: `${(grade / 10) * 100}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={grade}
                aria-label="Klassenstufe wählen (1 bis 10)"
                aria-valuetext={grade === 0 ? 'Noch keine Klasse gewählt' : `${grade}. Klasse`}
                onChange={(e) => onChangeGrade(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
              />
              {/* Custom tactile voxel thumb */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 border-3 border-[#1c1915] shadow-[0_3px_0_#1c1915] transition-all duration-150 flex items-center justify-center font-pixel text-xs ${
                  grade === 0
                    ? 'bg-[#c9bfa8] text-[#5a5448]'
                    : isPrimaryGrade
                      ? 'bg-[#ffd046] text-[#181512]'
                      : 'bg-[#4cd0ff] text-[#181512]'
                }`}
                style={{ left: `${(grade / 10) * 100}%` }}
              >
                {grade > 0 ? grade : '▸'}
              </div>
            </div>
          </div>

          {/* Scale ticks: leftmost 0 slot intentionally does NOT show "0", 1..10 clickable */}
          <div className="grid grid-cols-11 items-center text-center pt-1">
            <span aria-hidden="true" className="text-[10px] text-[#b8aa8c] select-none">
              •
            </span>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => onChangeGrade(num)}
                className={`mc-pressable py-1 font-pixel text-xs sm:text-sm bg-transparent border-0 tabular-nums ${
                  grade === num
                    ? num <= 4
                      ? 'text-[#1c7d31] scale-110 font-black'
                      : 'text-[#0b84b8] scale-110 font-black'
                    : 'text-[#6a6050] hover:text-[#181512]'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Lowercase a bis f class letter selector directly under the slider */}
        <div className="pt-3 border-t-2 border-[#ded4bc] space-y-2">
          <p className="text-xs font-extrabold text-[#4b453b]">Klasse (a – f, optional)</p>
          <div className="grid grid-cols-6 gap-2">
            {CLASS_LETTERS.map((letter) => {
              const selected = classLetter === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    playBlockClick(soundEnabled);
                    onChangeClassLetter(selected ? '' : letter);
                  }}
                  className={`mc-btn min-h-[42px] py-2 text-base font-bold lowercase ${
                    selected ? 'mc-btn-gold' : 'mc-btn-stone'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fixed-Height School Selection (Always visible to prevent any layout jump across Grades 1–10!) */}
      <div
        className={`border-3 p-4 space-y-2.5 transition-colors duration-150 ${
          isSecondaryGrade
            ? 'bg-[#edf6fc] border-[#0e87b8]'
            : 'bg-[#eef8f0] border-[#1c7d31]'
        }`}
      >
        <p
          className={`text-xs sm:text-sm font-extrabold flex items-center gap-1.5 ${
            isSecondaryGrade ? 'text-[#0b5c7d]' : 'text-[#145c23]'
          }`}
        >
          <School className="w-4 h-4 shrink-0" />
          Welche Schule besuchst du?
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          {isSecondaryGrade ? (
            <button
              type="button"
              onClick={() => {
                playBlockClick(soundEnabled);
                onChangeSchool('andere');
              }}
              className="mc-btn mc-btn-diamond col-span-2 h-[48px] px-3.5 text-xs sm:text-sm justify-between"
            >
              <span className="truncate">andere</span>
              <Check className="w-4 h-4 shrink-0" />
            </button>
          ) : (
            SCHOOL_OPTIONS.map((option) => {
              const isSelected = grade >= 1 && school === option;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={grade === 0}
                  onClick={() => {
                    playBlockClick(soundEnabled);
                    onChangeSchool(option);
                  }}
                  className={`mc-btn h-[48px] px-2.5 sm:px-3.5 text-xs sm:text-sm justify-between ${
                    grade === 0
                      ? 'mc-btn-stone opacity-55 cursor-not-allowed'
                      : isSelected
                        ? 'mc-btn-primary'
                        : 'mc-btn-stone'
                  }`}
                >
                  <span className="truncate">{option}</span>
                  {isSelected && <Check className="w-4 h-4 shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
