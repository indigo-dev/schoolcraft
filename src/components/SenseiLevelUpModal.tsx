import React, { useEffect } from 'react';
import { Award, ShoppingBag, Sparkles, X } from 'lucide-react';
import { getSenseiLevelUpQuote, getWuschelEvolution } from '../types';
import { playBlockClick, playLevelUpSenseiSound } from '../utils/sound';
import { WuschelDog } from './WuschelDog';

interface SenseiLevelUpModalProps {
  oldLevel: number;
  newLevel: number;
  displayName: string;
  soundEnabled: boolean;
  onClose: () => void;
  onOpenShop?: () => void;
}

export const SenseiLevelUpModal: React.FC<SenseiLevelUpModalProps> = ({
  oldLevel,
  newLevel,
  displayName,
  soundEnabled,
  onClose,
  onOpenShop,
}) => {
  const prevEvo = getWuschelEvolution(oldLevel);
  const nextEvo = getWuschelEvolution(newLevel);
  const earnedNewBelt = nextEvo.tier > prevEvo.tier;
  const quote = getSenseiLevelUpQuote(newLevel, displayName);
  const showShopAction = Boolean(onOpenShop && quote.unlockHint && quote.unlockHint.toLowerCase().includes('shop'));

  useEffect(() => {
    playLevelUpSenseiSound(soundEnabled);
  }, [newLevel, soundEnabled]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f0c09]/82"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sensei-levelup-title"
    >
      <div className="w-full max-w-lg mc-panel-dark border-4 border-[#d9ae4e] shadow-[0_14px_0_#0a0806] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Dojo Ribbon */}
        <div className="bg-[#18120d] border-b-3 border-[#3d3024] px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 bg-[#c99a36] border-2 border-[#120e0a] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-[#18120d]" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#ffd046]">
                {earnedNewBelt ? 'Neuer Dojo-Gurt verliehen!' : 'Dojo-Aufstieg gemeistert!'}
              </p>
              <h2
                id="sensei-levelup-title"
                className="font-pixel text-base sm:text-lg text-white truncate"
              >
                LEVEL UP! Lv. {oldLevel} → Lv. {newLevel}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playBlockClick(soundEnabled);
              onClose();
            }}
            aria-label="Schließen"
            className="w-8 h-8 bg-[#2c231b] hover:bg-[#3d3024] border-2 border-[#594736] text-[#e6dfd1] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body: 3D Grandmaster Wuschel + Speech Bubble */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Belt & Dojo Title Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1a140f] border-2 border-[#3f3227] px-3.5 py-2">
            <span
              className="font-pixel text-xs flex items-center gap-1.5"
              style={{ color: nextEvo.badgeColor }}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              Dein Rang: {nextEvo.title}
            </span>
            <span className="inline-flex items-center gap-2 text-xs font-extrabold text-[#f2ead9]">
              <span
                className="inline-block w-5 h-2.5 border border-[#0f0c09]"
                style={{ backgroundColor: nextEvo.beltColor }}
              />
              {nextEvo.beltName}
            </span>
          </div>

          {/* 3D Celebrating Grandmaster Wuschel */}
          <div className="flex justify-center">
            <WuschelDog
              mood="celebrate"
              level={newLevel}
              size="md"
              soundEnabled={soundEnabled}
              interactive={true}
            />
          </div>

          {/* Crisp Sensei Speech Bubble */}
          <div className="relative bg-[#fffdf6] border-3 border-[#181512] p-4 text-left shadow-[0_4px_0_#0f0c09]">
            <div
              aria-hidden="true"
              className="w-3.5 h-3.5 bg-[#fffdf6] border-l-3 border-t-3 border-[#181512] rotate-45 absolute -top-2 left-1/2 -translate-x-1/2"
            />
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#8c5200]">
              Großmeister Wuschel sagt:
            </p>
            <p className="font-pixel text-sm sm:text-base text-[#181512] mt-1">
              „{quote.headline}“
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#3a332b] mt-1.5 leading-relaxed">
              {quote.message}
            </p>

            {quote.unlockHint && (
              <div className="mt-3 bg-[#e6f7ea] border-2 border-[#1c7d31] px-3 py-2 text-xs font-extrabold text-[#145c23]">
                {quote.unlockHint}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            {showShopAction && onOpenShop && (
              <button
                type="button"
                onClick={() => {
                  playBlockClick(soundEnabled);
                  onOpenShop();
                }}
                className="mc-btn mc-btn-gold px-4 py-3 text-xs sm:text-sm"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                Im Monster-Shop ansehen
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playBlockClick(soundEnabled);
                onClose();
              }}
              className="mc-btn mc-btn-primary flex-1 sm:flex-none px-5 py-3 text-xs sm:text-sm"
            >
              Danke, Sensei! Weiter geht&apos;s!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
