import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronRight,
  Cloud,
  GraduationCap,
  HelpCircle,
  LogOut,
  Music,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getProfileGrade, LearnerProfile } from '../types';
import { playBlockClick } from '../utils/sound';

interface HeaderMenuDrawerProps {
  profile: LearnerProfile;
  musicEnabled: boolean;
  cloudUserEmail: string | null;
  cloudIsAnonymous?: boolean;
  cloudBusy: boolean;
  onClose: () => void;
  onOpenGradeSettings: () => void;
  onToggleMusic: () => void;
  onToggleSound: () => void;
  onOpenTutorial: () => void;
  onConnectCloud: () => void;
  onLogout: () => void;
}

export const HeaderMenuDrawer: React.FC<HeaderMenuDrawerProps> = ({
  profile,
  musicEnabled,
  cloudUserEmail,
  cloudIsAnonymous = false,
  cloudBusy,
  onClose,
  onOpenGradeSettings,
  onToggleMusic,
  onToggleSound,
  onOpenTutorial,
  onConnectCloud,
  onLogout,
}) => {
  const grade = getProfileGrade(profile);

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

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9980] bg-[#120e0a]/75 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Menü & Einstellungen"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-xs sm:max-w-sm h-full bg-[#221b15] text-white border-l-4 border-[#120e0a] shadow-[-8px_0_24px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-4 py-3.5 bg-[#17120d] border-b-3 border-[#3d3024] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold text-[#ffd046] uppercase tracking-wider truncate">
              {profile.username}
            </p>
            <h2 className="font-pixel text-base text-white truncate">Menü &amp; Einstellungen</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              onClose();
            }}
            aria-label="Menü schließen"
            className="mc-btn mc-btn-stone px-2.5 py-2 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Items */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 space-y-2.5">
          {/* 1. Klasse xy -> opens Grade/Class/School Slider Dialog */}
          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              onClose();
              onOpenGradeSettings();
            }}
            className="mc-pressable w-full min-h-[54px] px-3.5 py-3 bg-[#2e241b] hover:bg-[#3a2e22] border-2 border-[#ffd046] text-left flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 bg-[#1b1510] border-2 border-[#ffd046] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-[#ffd046]" />
              </div>
              <div className="min-w-0">
                <p className="font-pixel text-xs sm:text-sm text-[#ffd046] truncate">
                  Klasse {grade}
                  {profile.classLetter || ''}
                </p>
                <p className="text-[11px] font-semibold text-[#d6ccb8] truncate">
                  {profile.school ? profile.school : 'Klasse, Buchstabe & Schule'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#ffd046] shrink-0" />
          </button>

          {/* 2. Musik Toggle */}
          <button
            type="button"
            onClick={onToggleMusic}
            className="mc-pressable w-full min-h-[50px] px-3.5 py-2.5 bg-[#2a2119] hover:bg-[#352a20] border-2 border-[#4d3e31] text-left flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 border-2 flex items-center justify-center shrink-0 ${
                  musicEnabled
                    ? 'bg-[#1b3a22] border-[#5be074] text-[#5be074]'
                    : 'bg-[#1a140f] border-[#5c4c3c] text-[#a89d8b]'
                }`}
              >
                <Music className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-pixel text-xs sm:text-sm text-white truncate">Musik</p>
                <p className="text-[11px] font-semibold text-[#bdb29c] truncate">
                  Ruhige Lern-Hintergrundmusik
                </p>
              </div>
            </div>
            <span
              className={`px-2 py-1 border-2 font-pixel text-[10px] shrink-0 ${
                musicEnabled
                  ? 'bg-[#1c7d31] border-[#5be074] text-white'
                  : 'bg-[#1a140f] border-[#5c4c3c] text-[#a89d8b]'
              }`}
            >
              {musicEnabled ? 'AN' : 'AUS'}
            </span>
          </button>

          {/* 3. Sound-Effekte Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            className="mc-pressable w-full min-h-[50px] px-3.5 py-2.5 bg-[#2a2119] hover:bg-[#352a20] border-2 border-[#4d3e31] text-left flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 border-2 flex items-center justify-center shrink-0 ${
                  profile.soundEnabled
                    ? 'bg-[#1b3a22] border-[#5be074] text-[#5be074]'
                    : 'bg-[#3b1c1c] border-[#ef4444] text-[#fca5a5]'
                }`}
              >
                {profile.soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-pixel text-xs sm:text-sm text-white truncate">Sound</p>
                <p className="text-[11px] font-semibold text-[#bdb29c] truncate">
                  Klick-, Kampf- &amp; Jubel-Effekte
                </p>
              </div>
            </div>
            <span
              className={`px-2 py-1 border-2 font-pixel text-[10px] shrink-0 ${
                profile.soundEnabled
                  ? 'bg-[#1c7d31] border-[#5be074] text-white'
                  : 'bg-[#7f1d1d] border-[#ef4444] text-[#fee2e2]'
              }`}
            >
              {profile.soundEnabled ? 'AN' : 'AUS'}
            </span>
          </button>

          {/* 4. Fragezeichen / Anleitung */}
          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              onClose();
              onOpenTutorial();
            }}
            className="mc-pressable w-full min-h-[50px] px-3.5 py-2.5 bg-[#2a2119] hover:bg-[#352a20] border-2 border-[#4d3e31] text-left flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 bg-[#1a140f] border-2 border-[#4cd0ff] text-[#4cd0ff] flex items-center justify-center shrink-0">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-pixel text-xs sm:text-sm text-white truncate">
                  Hilfe &amp; Anleitung
                </p>
                <p className="text-[11px] font-semibold text-[#bdb29c] truncate">
                  Rundgang mit Trainer Wuschel
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#bdb29c] shrink-0" />
          </button>

          {/* 5. Cloud-Highscore (rein anonym, ohne Google-Konto) */}
          {cloudIsAnonymous || cloudUserEmail ? (
            <div className="w-full min-h-[50px] px-3.5 py-2.5 bg-[#16291a] border-2 border-[#5be074] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 bg-[#102114] border-2 border-[#5be074] text-[#5be074] flex items-center justify-center shrink-0">
                  <Cloud className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-pixel text-xs sm:text-sm text-[#86f79d] truncate">
                    Cloud-Highscore aktiv
                  </p>
                  <p className="text-[11px] font-semibold text-[#c7f9d2] truncate">
                    Automatisch verbunden · ohne Konto
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={cloudBusy}
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                onConnectCloud();
              }}
              className="mc-pressable w-full min-h-[50px] px-3.5 py-2.5 bg-[#142a3a] hover:bg-[#1a374c] border-2 border-[#4cd0ff] text-left flex items-center justify-between gap-3 disabled:opacity-60"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 bg-[#0e1f2b] border-2 border-[#4cd0ff] text-[#4cd0ff] flex items-center justify-center shrink-0">
                  <Cloud className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-pixel text-xs sm:text-sm text-[#8de0ff] truncate">
                    {cloudBusy ? 'Verbinde Cloud...' : 'Cloud-Highscore verbinden'}
                  </p>
                  <p className="text-[11px] font-semibold text-[#c9eeff] truncate">
                    Automatisch &amp; anonym verbinden
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#4cd0ff] shrink-0" />
            </button>
          )}
        </div>

        {/* 6. Abmelden Footer */}
        <div className="p-3.5 bg-[#17120d] border-t-3 border-[#3d3024] shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="mc-btn mc-btn-danger w-full py-2.5 px-4 text-xs sm:text-sm justify-center"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Abmelden
          </button>
        </div>
      </aside>
    </div>,
    document.body
  );
};
