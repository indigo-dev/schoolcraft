import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Award, X } from 'lucide-react';
import { LearnerProfile } from '../types';
import { playBlockClick } from '../utils/sound';
import { TrophiesView } from './TrophiesView';

interface TrophiesModalProps {
  profile: LearnerProfile;
  onClose: () => void;
}

export const TrophiesModal: React.FC<TrophiesModalProps> = ({ profile, onClose }) => {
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
      className="fixed inset-0 z-[9990] bg-[#120e0a]/85 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Block-Erfolge"
      onClick={onClose}
    >
      <div
        className="mc-panel max-w-5xl w-full max-h-[92vh] flex flex-col border-4 border-[#181512] shadow-[0_12px_0_rgba(0,0,0,0.55)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="shrink-0 bg-[#211a14] border-b-3 border-[#120e0a] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-5 h-5 text-[#ffd046] shrink-0" />
            <h2 className="font-pixel text-sm sm:text-base text-white truncate">
              Erfolge &amp; Treffer-Bilanz
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              onClose();
            }}
            aria-label="Dialog schließen"
            className="mc-btn mc-btn-stone px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Schließen</span>
          </button>
        </div>

        {/* Scrollable Trophies Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 bg-[#efe9d8]">
          <TrophiesView profile={profile} />
        </div>
      </div>
    </div>,
    document.body
  );
};
