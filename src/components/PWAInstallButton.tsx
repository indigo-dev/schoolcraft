import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { playBlockClick, playCorrectSound } from '../utils/sound';

interface PWAInstallButtonProps {
  soundEnabled?: boolean;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  soundEnabled = true,
  compact = false,
}) => {
  const { canPromptInstall, isIOS, isSafari, isInstalled, promptInstall } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [guideTab, setGuideTab] = useState<'safari' | 'chrome'>('safari');

  useEffect(() => {
    if (isIOS || isSafari) {
      setGuideTab('safari');
    } else {
      setGuideTab('chrome');
    }
  }, [isIOS, isSafari]);

  useEffect(() => {
    if (!showGuideModal) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuideModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showGuideModal]);

  if (isInstalled) return null;

  const handleClick = async () => {
    playBlockClick(soundEnabled);
    if (canPromptInstall) {
      const accepted = await promptInstall();
      if (accepted) {
        playCorrectSound(soundEnabled);
      }
      return;
    }
    setGuideTab(isIOS || isSafari ? 'safari' : 'chrome');
    setShowGuideModal(true);
  };

  const guideModal =
    showGuideModal && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            onClick={() => setShowGuideModal(false)}
            className="fixed inset-0 z-[9999] bg-[#120e0a]/80 backdrop-blur-xs flex items-center justify-center p-4 overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="mc-panel max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="w-5 h-5 text-[#269c3f] shrink-0" />
                  <h3 id="pwa-install-title" className="font-pixel text-lg text-[#181512]">
                    SchoolCraft als App
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  aria-label="Schließen"
                  className="p-1 text-[#4b453b] hover:text-[#181512] cursor-pointer bg-transparent border-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Browser Switcher: Safari vs. Chrome / Edge */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(soundEnabled);
                    setGuideTab('safari');
                  }}
                  className={`mc-btn py-2 px-2.5 text-xs whitespace-nowrap ${
                    guideTab === 'safari' ? 'mc-btn-primary' : 'mc-btn-stone'
                  }`}
                >
                  Safari (iPad / iPhone)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(soundEnabled);
                    setGuideTab('chrome');
                  }}
                  className={`mc-btn py-2 px-2.5 text-xs whitespace-nowrap ${
                    guideTab === 'chrome' ? 'mc-btn-primary' : 'mc-btn-stone'
                  }`}
                >
                  Chrome / Edge
                </button>
              </div>

              {guideTab === 'safari' ? (
                <div className="space-y-3 text-sm text-[#4b453b] leading-relaxed">
                  <div className="bg-[#f8f3e6] border-2 border-[#d4cab5] p-3 space-y-2">
                    <p className="font-bold text-[#181512]">
                      iPad &amp; iPhone (Safari):
                    </p>
                    <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm">
                      <li>
                        Öffne SchoolCraft direkt in <strong className="text-[#181512]">Safari</strong>.
                      </li>
                      <li>
                        Tippe auf das{' '}
                        <span className="inline-flex items-center gap-1 font-bold text-[#0b84b8]">
                          <Share className="w-3.5 h-3.5 inline" /> Teilen-Symbol
                        </span>{' '}
                        (auf dem iPad oben rechts in der Adressleiste, auf dem iPhone unten in der
                        Mitte).
                      </li>
                      <li>
                        Scrolle im Menü etwas nach unten und tippe auf{' '}
                        <strong className="text-[#181512]">„Zum Home-Bildschirm“</strong>.
                      </li>
                      <li>
                        Tippe oben rechts auf <strong className="text-[#181512]">„Hinzufügen“</strong>{' '}
                        – fertig!
                      </li>
                    </ol>
                  </div>

                  <div className="bg-[#f4efe1] border-2 border-[#d4cab5] p-3 space-y-1">
                    <p className="font-bold text-[#181512] text-xs sm:text-sm">
                      Mac (Safari):
                    </p>
                    <p className="text-xs leading-relaxed">
                      Klicke oben in der Menüleiste auf{' '}
                      <strong className="text-[#181512]">Ablage → „Zum Dock hinzufügen…“</strong>{' '}
                      (oder auf das Teilen-Symbol) und bestätige mit{' '}
                      <strong className="text-[#181512]">„Hinzufügen“</strong>.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-[#4b453b] leading-relaxed">
                  <p className="font-semibold text-[#181512]">
                    So installierst du SchoolCraft in Chrome oder Edge (Android, Windows, Chromebook):
                  </p>
                  <ol className="list-decimal list-inside space-y-2">
                    <li>
                      Öffne SchoolCraft in <strong className="text-[#181512]">Chrome</strong> oder{' '}
                      <strong className="text-[#181512]">Edge</strong> im eigenen Browser-Tab.
                    </li>
                    <li>
                      Tippe oben in der Adressleiste auf das{' '}
                      <strong className="text-[#181512]">Installieren-Symbol</strong> oder im
                      3-Punkte-Menü auf{' '}
                      <strong className="text-[#181512]">„App installieren“</strong> bzw.{' '}
                      <strong className="text-[#181512]">„Zum Startbildschirm hinzufügen“</strong>.
                    </li>
                    <li>
                      Danach startet SchoolCraft im Vollbild und funktioniert sogar offline!
                    </li>
                  </ol>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  className="mc-btn mc-btn-primary px-5 py-2.5 text-sm"
                >
                  Alles klar!
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className={`mc-btn mc-btn-primary whitespace-nowrap ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs sm:text-sm'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        {isIOS || isSafari ? 'Als App speichern' : 'App installieren'}
      </button>
      {guideModal}
    </>
  );
};
