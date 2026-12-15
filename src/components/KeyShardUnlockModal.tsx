import React, { useEffect, useState } from 'react';
import { Crown, KeyRound, Sparkles } from 'lucide-react';
import { SubjectId } from '../types';
import { playBlockClick, playKeyAssembleSound, playKeyShardUnlockSound } from '../utils/sound';
import { KeyPieceState, SubjectKeyGraphic } from './SubjectKeyGraphic';

export interface KeyShardCeremonyPayload {
  subjectId: SubjectId;
  subjectName: string;
  accentHex: string;
  lightHex: string;
  darkHex: string;
  tierLabel: string;
  unlockedPieceIndex: number;
  pieces: KeyPieceState[];
  alreadyAssembled: boolean;
}

interface KeyShardUnlockModalProps {
  payload: KeyShardCeremonyPayload;
  soundEnabled: boolean;
  onAssembleKey: (subjectId: SubjectId) => void;
  onContinue: () => void;
}

export const KeyShardUnlockModal: React.FC<KeyShardUnlockModalProps> = ({
  payload,
  soundEnabled,
  onAssembleKey,
  onContinue,
}) => {
  const unlockedCount = payload.pieces.filter((p) => p.unlocked).length;
  const totalCount = payload.pieces.length;
  const allCollected = unlockedCount >= totalCount;
  const [isAssembled, setIsAssembled] = useState<boolean>(payload.alreadyAssembled);
  const [justAssembledFlash, setJustAssembledFlash] = useState(false);

  useEffect(() => {
    playKeyShardUnlockSound(soundEnabled);
  }, [payload.subjectId, payload.unlockedPieceIndex, soundEnabled]);

  const handleAssembleClick = () => {
    playKeyAssembleSound(soundEnabled);
    setIsAssembled(true);
    setJustAssembledFlash(true);
    onAssembleKey(payload.subjectId);
    window.setTimeout(() => setJustAssembledFlash(false), 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b0907]/85 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="key-shard-unlock-title"
    >
      <div
        className="w-full max-w-lg mc-panel-dark border-4 overflow-hidden shadow-[0_14px_0_#070504] animate-[starPopIn_0.38s_cubic-bezier(0.22,1,0.36,1)_both]"
        style={{ borderColor: isAssembled ? '#ffd046' : payload.lightHex }}
      >
        {/* Top Temple Ribbon */}
        <div
          className="px-4 py-3 border-b-3 border-[#120e0a] flex items-center justify-between gap-2"
          style={{
            background: `linear-gradient(90deg, #17120d 0%, ${payload.darkHex} 55%, #17120d 100%)`,
          }}
        >
          <span
            className="font-pixel text-[11px] sm:text-xs flex items-center gap-1.5"
            style={{ color: isAssembled ? '#ffd046' : payload.lightHex }}
          >
            <KeyRound className="w-4 h-4 shrink-0" />
            {isAssembled ? 'MEISTER-SCHLÜSSEL VEREINT!' : 'SCHLÜSSELTEIL FREIGESCHALTET!'}
          </span>
          <span className="font-pixel text-[10px] px-2 py-0.5 bg-[#120e0a]/85 border border-[#47382b] text-[#ffd046] tabular-nums">
            {unlockedCount}/{totalCount} Teile
          </span>
        </div>

        {/* Center Relic Pedestal + Dynamic Multi-Piece Puzzle Key */}
        <div className="p-5 sm:p-6 text-center space-y-4 relative overflow-hidden">
          {/* Radiant Backdrop Aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-40 rounded-full blur-3xl transition-opacity duration-500"
            style={{
              backgroundColor: isAssembled ? '#ffd046' : payload.accentHex,
              opacity: justAssembledFlash ? 0.6 : 0.28,
            }}
          />

          {/* Floating Sparkles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <Sparkles
              className="w-5 h-5 absolute top-5 left-7 animate-pulse"
              style={{ color: payload.lightHex }}
            />
            <Sparkles className="w-4 h-4 absolute top-9 right-8 text-[#ffd046] animate-bounce" />
            <Sparkles
              className="w-4 h-4 absolute bottom-20 left-10 animate-pulse"
              style={{ color: payload.lightHex }}
            />
          </div>

          <div className="relative z-10 flex flex-col items-center gap-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#d6ccb8]">
              {payload.subjectName} · {payload.tierLabel} gemeistert
            </p>

            {/* Key Relic Pedestal */}
            <div
              className={`w-full py-5 px-3 bg-[#15110d] border-3 flex items-center justify-center transition-all duration-500 ${
                justAssembledFlash ? 'scale-[1.03]' : 'scale-100'
              }`}
              style={{
                borderColor: isAssembled ? '#ffd046' : payload.accentHex,
                boxShadow: isAssembled
                  ? `0 0 28px ${payload.accentHex}77`
                  : `0 6px 0 #090705`,
              }}
            >
              <SubjectKeyGraphic
                subjectId={payload.subjectId}
                accentHex={payload.accentHex}
                lightHex={payload.lightHex}
                pieces={payload.pieces}
                assembled={isAssembled}
                highlightIndex={isAssembled ? undefined : payload.unlockedPieceIndex}
                size="modal"
              />
            </div>

            {/* Piece Legend Strip */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {payload.pieces.map((p, idx) => (
                <span
                  key={p.id}
                  className="px-2 py-0.5 border text-[10px] font-pixel"
                  style={
                    p.unlocked
                      ? {
                          backgroundColor: payload.darkHex,
                          borderColor: payload.lightHex,
                          color: '#ffffff',
                        }
                      : {
                          backgroundColor: '#1f1a15',
                          borderColor: '#3b3229',
                          color: '#8f8578',
                        }
                  }
                >
                  {idx + 1}. {p.label} {p.unlocked ? '✓' : '·'}
                </span>
              ))}
            </div>

            <div className="space-y-1.5 pt-1">
              <h2
                id="key-shard-unlock-title"
                className="font-pixel text-lg sm:text-xl text-white"
              >
                {isAssembled
                  ? `Endboss-Tor in ${payload.subjectName} geöffnet!`
                  : allCollected
                    ? `Alle ${totalCount} Schlüsselteile gefunden!`
                    : `Schlüsselteil ${payload.unlockedPieceIndex + 1} von ${totalCount} erobert!`}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#e6dfd1] max-w-md mx-auto leading-relaxed">
                {isAssembled
                  ? `Alle ${totalCount} Hieroglyphen leuchten vereint! Der legendäre Endboss in ${payload.subjectName} wartet jetzt auf der Abenteuer-Karte auf dich!`
                  : allCollected
                    ? `Stark! Du hast alle ${totalCount} Puzzleteile gesammelt. Setze sie jetzt zusammen, um das Endboss-Tor zu öffnen!`
                    : `Die Hieroglyphe leuchtet in den Farben von ${payload.subjectName}! Sammle noch ${totalCount - unlockedCount} ${totalCount - unlockedCount === 1 ? 'weiteres Teil' : 'weitere Teile'}, um den Endboss freizuschalten.`}
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            {allCollected && !isAssembled ? (
              <button
                type="button"
                onClick={handleAssembleClick}
                className="mc-btn mc-btn-gold w-full sm:w-auto px-6 py-3 text-xs sm:text-sm"
              >
                <KeyRound className="w-4 h-4 shrink-0" />
                Schlüssel jetzt zusammensetzen!
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playBlockClick(soundEnabled);
                  onContinue();
                }}
                className="mc-btn mc-btn-primary w-full sm:w-auto px-7 py-3 text-xs sm:text-sm"
              >
                {isAssembled ? (
                  <>
                    <Crown className="w-4 h-4 shrink-0" />
                    Genial! Weiter zum Ergebnis
                  </>
                ) : (
                  'Klasse! Weiter'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
