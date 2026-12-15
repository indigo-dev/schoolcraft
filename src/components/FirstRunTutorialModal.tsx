import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Flame,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { WuschelMood } from '../types';
import { playBlockClick, playCorrectSound, playVictorySound } from '../utils/sound';
import { SchoolCraftLogo } from './WuschelLogo';

interface FirstRunTutorialModalProps {
  soundEnabled?: boolean;
  onClose: () => void;
}

interface TutorialSlide {
  id: string;
  kicker: string;
  title: string;
  wuschelSpeech: string;
  mood: WuschelMood;
  imageUrl: string;
  imageAlt: string;
  accentHex: string;
  highlights: Array<{ label: string; detail: string }>;
  icon: typeof Sparkles;
  privacyBadge?: string;
}

const TUTORIAL_SLIDES: TutorialSlide[] = [
  {
    id: 'wuschel_intro',
    kicker: 'Schritt 1 · Dein Trainer stellt sich vor',
    title: 'Wuff! Ich bin Wuschel, dein Trainer!',
    wuschelSpeech:
      'Hallo und willkommen in SchoolCraft! Ich bin Wuschel, dein treuer Dojo-Trainer. Du bleibst im Hintergrund der schlaue Kommandant – und deine guten Kampf-Monster ziehen für dich in spannende Quiz-Kämpfe! Je weiter du aufsteigst, desto stärker werde auch ich.',
    mood: 'celebrate',
    imageUrl: '/src/assets/images/tutorial_wuschel_trainer_1797166043391.jpg',
    imageAlt: 'Trainer Wuschel mit seinen drei freundlichen Kampf-Monstern Biene, Axolotl und Schildkröte',
    accentHex: '#e59a18',
    icon: Sparkles,
    highlights: [
      { label: 'Wuschel wächst mit', detail: 'Neuer Rang & neuer Look bei höheren Leveln' },
      { label: 'Gute Kampf-Monster', detail: 'Sammeln, im Team wählen & weiterentwickeln' },
      { label: 'Fiese Mobs besiegen', detail: 'Jede richtige Antwort stärkt deinen Angriff' },
    ],
  },
  {
    id: 'school_grade',
    kicker: 'Schritt 2 · Dein echter Lehrplan',
    title: 'Wähle deine Klasse (1. bis 10. Klasse)',
    wuschelSpeech:
      'Gleich am Anfang wählst du einfach deine Klassenstufe – egal ob Grundschule (Klasse 1–4) oder weiterführende Schule (Klasse 5–10). Ich passe sofort alle Fächer und Aufgaben an deinen Lehrplan an. Oben in der Leiste kannst du später jederzeit die Klasse wechseln!',
    mood: 'happy',
    imageUrl: '/src/assets/images/tutorial_school_grades_1797166044105.jpg',
    imageAlt: 'Sonniger Block-Schulcampus mit Grundschule links und großer Akademie rechts',
    accentHex: '#0e87b8',
    icon: GraduationCap,
    highlights: [
      { label: 'Grundschule 1–4', detail: 'Mathe, Deutsch, Lernwörter, Englisch & mehr' },
      { label: 'Klasse 5–10', detail: 'Physik, Chemie, Biologie, Informatik, Geschichte u. v. m.' },
      { label: 'Eigener Spielstand', detail: 'Jede Klassenstufe speichert deinen Fortschritt getrennt' },
    ],
  },
  {
    id: 'learning_goals',
    kicker: 'Schritt 3 · Genau das üben, was dran ist',
    title: 'Lernziele & eigene Lernwörter',
    wuschelSpeech:
      'Unter „Lernziele“ kannst du jedes Fach und jedes Thema einzeln ein- oder ausschalten – perfekt für Klassenarbeiten! In der Grundschule hast du zusätzlich deine eigene Lernwörter-Werkstatt, in der du eure Schul-Wörter Wort für Wort in Wortart-Farben eingibst.',
    mood: 'curious',
    imageUrl: '/src/assets/images/tutorial_learning_goals_1797166045033.jpg',
    imageAlt: 'Gemütlicher Lerntisch mit Schaltern, farbigen Buchstabenwürfeln und offenen Büchern',
    accentHex: '#269c3f',
    icon: BookOpen,
    highlights: [
      { label: 'Themen-Schalter', detail: 'Nur üben, was du gerade wirklich brauchst' },
      { label: 'Wortart-Farben', detail: 'Namenwörter, Tu-Wörter & Wie-Wörter farbig markieren' },
      { label: 'Schlaue Statistik', detail: 'Schwierige Wörter werden automatisch öfter geübt' },
    ],
  },
  {
    id: 'adventures',
    kicker: 'Schritt 4 · Biome, Schlüssel & Bosse',
    title: 'Abenteuer pro Fach & Schlüssel-Suche',
    wuschelSpeech:
      'Jedes Schulfach hat seine eigene Abenteuer-Welt mit verschiedenen Schwierigkeitsstufen! Schaffst du eine Stufe, leuchtet ein neues Schlüsselteil auf. Hast du alle Puzzleteile zusammen, setzt du den Schlüssel zusammen und forderst den großen Fach-Endboss heraus!',
    mood: 'wink',
    imageUrl: '/src/assets/images/tutorial_adventure_map_1797166045653.jpg',
    imageAlt: 'Abenteuer-Karte mit grüner Wiese, Eisberg, Obsidian-Portal und drei goldenen Schlüsselteilen',
    accentHex: '#c95c22',
    icon: Compass,
    highlights: [
      { label: 'Steigender Schwierigkeitsgrad', detail: 'Leicht, Mittel & Schwer mit größeren Monster-Teams' },
      { label: 'Schlüssel-Puzzle', detail: 'Schlüsselteile sammeln & das Boss-Tor öffnen' },
      { label: '3 Sterne pro Level', detail: 'Hol dir alle Sterne und schalte Erfolge frei' },
    ],
  },
  {
    id: 'daily_goals',
    kicker: 'Schritt 5 · Jeden Tag ein Stück stärker',
    title: 'Tagesziele, Tages-Mix & Belohnungen',
    wuschelSpeech:
      'Dein Tagesziel zeigt dir, wie viele Aufgaben du heute schon geschafft hast! Starte einfach den schnellen Tages-Mix quer durch deine aktiven Fächer, kassiere Bonus-XP & Smaragde aus den Tages-Challenges und halte deine tägliche Lern-Serie am Brennen!',
    mood: 'celebrate',
    imageUrl: '/src/assets/images/tutorial_daily_quests_1797166046570.jpg',
    imageAlt: 'Schatztruhe voller Smaragde und Sterne neben einer Aufgaben-Tafel und Hund Wuschel',
    accentHex: '#d97706',
    icon: Flame,
    highlights: [
      { label: 'Persönliches Tagesziel', detail: '5, 10 oder 15 Aufgaben pro Tag frei wählbar' },
      { label: 'Tages-Mix', detail: 'Bunte Mischung aus deinen eingeschalteten Themen' },
      { label: 'Smaragd-Belohnungen', detail: 'Für neue Monster, Evolutionen & Kampf-Power-Ups' },
    ],
  },
  {
    id: 'cloud_highscore',
    kicker: 'Schritt 6 · Online-Liga & Datenschutz',
    title: 'Online-Highscore: Sicher & freiwillig!',
    wuschelSpeech:
      'In der 9-Pokale-Liga kannst du dich mit anderen Spielern messen und Pokale aufsteigen! Das Beste: Die Cloud-Verbindung ist zu 100 % optional – SchoolCraft funktioniert auch komplett offline. In der Online-Highscore werden keine personenbezogenen Daten gespeichert, sondern nur dein gewählter Benutzername und dein Punktestand!',
    mood: 'happy',
    imageUrl: '/src/assets/images/tutorial_cloud_highscore_1797166047869.jpg',
    imageAlt: 'Trophäenhalle in den Wolken mit Siegerpodest und blauem Datenschutz-Schloss',
    accentHex: '#0284c7',
    icon: ShieldCheck,
    privacyBadge:
      'Datenschutz-Versprechen: Keine personenbezogenen Daten (kein echter Name, keine Adresse, keine E-Mail im Highscore) · Nur für die Rangliste · Komplett optional!',
    highlights: [
      { label: '100 % optional', detail: 'Funktioniert auch ohne Anmeldung direkt auf dem Gerät' },
      { label: 'Keine persönlichen Daten', detail: 'Im Highscore steht nur dein Fantasie-Benutzername' },
      { label: '9 Pokale-Liga', detail: 'Sammle XP, erobere Platz 1 und steige in neue Pokale auf' },
    ],
  },
];

export const FirstRunTutorialModal: React.FC<FirstRunTutorialModalProps> = ({
  soundEnabled = true,
  onClose,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const slide = TUTORIAL_SLIDES[stepIdx];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === TUTORIAL_SLIDES.length - 1;
  const SlideIcon = slide.icon;

  // Lock background page scrolling (desktop wheel + mobile touch) while the tutorial is open
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY || html.scrollTop || body.scrollTop || 0;

    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyOverscroll = body.style.overscrollBehavior;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevBodyOverscroll;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
    };
  }, []);

  // Reset modal internal scroll to top whenever advancing/returning between tutorial slides
  useEffect(() => {
    overlayRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [stepIdx]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (stepIdx < TUTORIAL_SLIDES.length - 1) {
          playBlockClick(soundEnabled);
          setStepIdx((i) => i + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (stepIdx > 0) {
          playBlockClick(soundEnabled);
          setStepIdx((i) => i - 1);
        }
      } else if (e.key === 'Escape') {
        playBlockClick(soundEnabled);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepIdx, soundEnabled, onClose]);

  const handleNext = () => {
    if (isLast) {
      playVictorySound(soundEnabled);
      onClose();
      return;
    }
    playCorrectSound(soundEnabled);
    setStepIdx((i) => Math.min(TUTORIAL_SLIDES.length - 1, i + 1));
  };

  const handlePrev = () => {
    if (isFirst) return;
    playBlockClick(soundEnabled);
    setStepIdx((i) => Math.max(0, i - 1));
  };

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      className="fixed inset-0 z-50 bg-[#120e0a]/85 backdrop-blur-xs flex items-start sm:items-center justify-center p-2.5 sm:p-5 overflow-y-auto overscroll-contain"
    >
      <div className="mc-panel max-w-3xl w-full overflow-hidden border-4 border-[#181512] shadow-[0_12px_0_rgba(0,0,0,0.55)] my-auto">
        {/* Top Bar: SchoolCraft Logo + Progress + Skip */}
        <div className="bg-[#1b1510] px-3.5 sm:px-5 py-2.5 border-b-3 border-[#120e0a] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <SchoolCraftLogo size="sm" />
            <span className="hidden sm:inline text-xs font-extrabold text-[#d6ccb8] whitespace-nowrap">
              · Rundgang mit Wuschel
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="font-pixel text-[11px] text-[#ffd046] tabular-nums">
              {stepIdx + 1} / {TUTORIAL_SLIDES.length}
            </span>
            <button
              type="button"
              onClick={() => {
                playBlockClick(soundEnabled);
                onClose();
              }}
              aria-label="Tutorial schließen"
              className="p-1.5 bg-[#2d241b] border-2 border-[#4d3e31] text-[#e6dfd1] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visual Illustration Banner with Scrim & Title */}
        <div className="relative w-full aspect-[16/8.2] sm:aspect-[16/7.4] bg-[#211a14] border-b-4 border-[#181512] overflow-hidden">
          <img
            key={slide.id}
            src={slide.imageUrl}
            alt={slide.imageAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#120e0a]/92 via-[#120e0a]/30 to-transparent" />

          <div className="absolute bottom-0 inset-x-0 p-3.5 sm:p-5 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-extrabold text-[#ffd046] drop-shadow-[0_1px_0_#000000]">
                {slide.kicker}
              </p>
              <h2
                id="tutorial-modal-title"
                className="font-pixel text-base sm:text-2xl text-white leading-snug drop-shadow-[0_2px_0_#000000] text-balance"
              >
                {slide.title}
              </h2>
            </div>
            <div
              className="hidden sm:flex w-11 h-11 border-3 border-[#120e0a] items-center justify-center shrink-0 shadow-[0_3px_0_#120e0a]"
              style={{ backgroundColor: slide.accentHex }}
              aria-hidden="true"
            >
              <SlideIcon className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Wuschel Narration Speech Box + Highlights */}
        <div className="p-4 sm:p-5 space-y-3.5 bg-[#fbf7ec]">
          {/* Wuschel Avatar + Speech Bubble */}
          <div className="flex items-start gap-3 bg-[#fffdf7] border-3 border-[#181512] p-3 sm:p-3.5 shadow-[0_3px_0_#181512]">
            {/* Crisp Voxel Wuschel Dog Portrait Badge */}
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#241c15] border-2 border-[#181512] flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 36 36"
                className="w-11 h-11 sm:w-12 sm:h-12"
                shapeRendering="crispEdges"
                aria-hidden="true"
              >
                <rect x="4" y="6" width="6" height="9" fill="#9c6229" />
                <rect x="26" y="6" width="6" height="9" fill="#9c6229" />
                <rect x="7" y="5" width="22" height="23" fill="#e5b168" />
                <rect x="7" y="5" width="22" height="4" fill="#f5cc87" />
                {/* Red Trainer Headband */}
                <rect x="7" y="9" width="22" height="4" fill="#cf2e27" />
                <rect x="16" y="9" width="4" height="4" fill="#ffd046" />
                {/* Eyes */}
                <rect x="10" y="15" width="5" height="5" fill="#ffffff" />
                <rect x="12" y="16" width="3" height="4" fill="#181512" />
                <rect x="21" y="15" width="5" height="5" fill="#ffffff" />
                <rect x="21" y="16" width="3" height="4" fill="#181512" />
                {/* Muzzle & Happy Tongue */}
                <rect x="12" y="20" width="12" height="7" fill="#fbf0d8" />
                <rect x="16" y="20" width="4" height="3" fill="#231c17" />
                <rect x="17" y="24" width="2" height="3" fill="#f2647d" />
                {/* Collar */}
                <rect x="9" y="28" width="18" height="4" fill="#cf2e27" />
                <rect x="16" y="29" width="4" height="4" fill="#ffd046" />
              </svg>
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-pixel text-[11px] text-[#945b00] mb-1">
                Trainer Wuschel erklärt:
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#181512] leading-relaxed">
                {slide.wuschelSpeech}
              </p>
            </div>
          </div>

          {/* Optional Privacy Trust Callout on Slide 6 */}
          {slide.privacyBadge && (
            <div className="bg-[#e6f6ff] border-2 border-[#0284c7] px-3.5 py-2.5 flex items-start gap-2.5 text-xs font-extrabold text-[#0b4f75]">
              <ShieldCheck className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
              <span>{slide.privacyBadge}</span>
            </div>
          )}

          {/* 3 Compact Visual Takeaways */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {slide.highlights.map((item) => (
              <div
                key={item.label}
                className="bg-[#f2ead6] border-2 border-[#c7ba9c] px-3 py-2"
              >
                <p className="font-pixel text-[11px] text-[#181512] leading-snug">
                  {item.label}
                </p>
                <p className="text-[11px] font-semibold text-[#544a3c] mt-0.5 leading-snug">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Step Dots + Navigation Controls */}
          <div className="pt-2 border-t-2 border-[#dfd5be] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5">
              {TUTORIAL_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    playBlockClick(soundEnabled);
                    setStepIdx(idx);
                  }}
                  aria-label={`Zu Schritt ${idx + 1}: ${s.title}`}
                  className={`h-3 border-2 border-[#181512] transition-all cursor-pointer ${
                    idx === stepIdx
                      ? 'w-7 bg-[#269c3f]'
                      : idx < stepIdx
                        ? 'w-3.5 bg-[#ffd046]'
                        : 'w-3.5 bg-[#d9d0bd]'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {!isFirst ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="mc-btn mc-btn-stone px-3.5 py-2 text-xs sm:text-sm whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  Zurück
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playBlockClick(soundEnabled);
                    onClose();
                  }}
                  className="px-3 py-2 text-xs font-bold text-[#5e5548] hover:text-[#181512] bg-transparent border-0 cursor-pointer whitespace-nowrap"
                >
                  Überspringen
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="mc-btn mc-btn-primary px-5 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                {isLast ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    Los geht’s!
                  </>
                ) : (
                  <>
                    Weiter
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
