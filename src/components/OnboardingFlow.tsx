import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Cloud,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { getSubjectsForGrade, getTopicsForGrade } from '../data/curriculum';
import {
  ClassLetter,
  getGradeLabel,
  LearnerProfile,
  SchoolOption,
  SubjectId,
  VALIDATION_CONSTANTS,
  WuschelMood,
} from '../types';
import { generateProfileId, getTodayIsoDate } from '../utils/crypto';
import { playBlockClick, playCorrectSound, playVictorySound, playWrongSound } from '../utils/sound';
import { GradeClassSchoolPicker } from './GradeClassSchoolPicker';
import { PixelCubeBadge } from './PixelIcons';
import { PWAInstallButton } from './PWAInstallButton';
import { ScenicBackdrop } from './ScenicBackdrop';
import { WuschelDog } from './WuschelDog';
import { SchoolCraftLogo } from './WuschelLogo';

const MEADOW_IMAGE = '/src/assets/images/minecraft_meadow_backdrop_1797005959662.jpg';

interface OnboardingFlowProps {
  existingProfiles: LearnerProfile[];
  cloudUserEmail: string | null;
  cloudIsAnonymous?: boolean;
  cloudBusy: boolean;
  onConnectCloud: () => Promise<void>;
  onOpenTutorial?: () => void;
  onProfileCreated: (profile: LearnerProfile) => Promise<void>;
  onProfileLoggedIn: (profile: LearnerProfile) => void;
}

type Mode = 'welcome' | 'register' | 'login';
type RegisterStep = 1 | 2 | 3;

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  existingProfiles,
  cloudUserEmail,
  cloudIsAnonymous = false,
  cloudBusy,
  onConnectCloud,
  onOpenTutorial,
  onProfileCreated,
  onProfileLoggedIn,
}) => {
  const [mode, setMode] = useState<Mode>('welcome');
  const [step, setStep] = useState<RegisterStep>(1);

  // Streamlined 3-step registration: Grade Slider (starts at 0 = unselected) -> Username -> Subjects
  const [grade, setGrade] = useState<number>(0);
  const [classLetter, setClassLetter] = useState<ClassLetter | ''>('');
  const [school, setSchool] = useState<SchoolOption>('Carl-Funke Schule');
  const [username, setUsername] = useState<string>('');
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectId[]>([]);
  const [dailyTarget, setDailyTarget] = useState<number>(10);

  const availableSubjects = useMemo(
    () => (grade >= 1 ? getSubjectsForGrade(grade) : []),
    [grade]
  );

  const handleSelectGrade = (nextGrade: number) => {
    const clamped = Math.min(10, Math.max(0, Math.round(nextGrade)));
    if (clamped !== grade && clamped >= 1) {
      playBlockClick(true);
      triggerWuschelReaction('wink', 900);
    }
    setGrade(clamped);
    setSelectedSubjects(clamped >= 1 ? getSubjectsForGrade(clamped).map((s) => s.id) : []);
    setError('');
  };

  // Login form state (PIN-free)
  const [loginUsername, setLoginUsername] = useState<string>(
    existingProfiles[0]?.username || ''
  );

  const [error, setError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [wuschelMood, setWuschelMood] = useState<WuschelMood>('happy');

  const triggerWuschelReaction = (mood: WuschelMood, durationMs = 1500) => {
    setWuschelMood(mood);
    if (mood === 'wink' || mood === 'celebrate') {
      window.setTimeout(() => {
        setWuschelMood('happy');
      }, durationMs);
    }
  };

  const getSpeechBubble = (): string => {
    if (error) return error;
    if (mode === 'welcome') {
      return 'Wuff! Ich bin Trainer Wuschel für Klasse 1 bis 10! Sammle gute Kampf-Monster, entwickle sie weiter und erobere alle Schulfächer in SchoolCraft!';
    }
    if (mode === 'login') {
      return 'Willkommen zurück! Wähle einfach dein Konto aus oder gib deinen Benutzernamen ein – ganz ohne PIN!';
    }
    switch (step) {
      case 1:
        return grade === 0
          ? 'Hallo neuer Abenteurer! Schiebe den Regler auf deine Klassenstufe (1 bis 10), damit wir starten können!'
          : `Super, ${grade}${classLetter ? classLetter : ''}. Klasse! Ich passe alle Fächer & Themen genau an deinen Lehrplan an!`;
      case 2:
        return `Super, ${getGradeLabel(grade)}${classLetter ? ` (${grade}${classLetter})` : ''}! Welchen Benutzernamen möchtest du dir geben? Am besten einen coolen Fantasienamen ohne echten Nachnamen!`;
      case 3:
        return `Fast fertig, ${username}! Welche Fächer deiner ${grade}. Klasse sollen wir einschalten?`;
    }
  };

  const handleNextStep = () => {
    setError('');
    if (step === 1) {
      if (grade < VALIDATION_CONSTANTS.MIN_GRADE || grade > VALIDATION_CONSTANTS.MAX_GRADE) {
        setError('Bitte wähle eine Klassenstufe von 1 bis 10 aus.');
        setWuschelMood('frown');
        playWrongSound(true);
        return;
      }
      playCorrectSound(true);
      triggerWuschelReaction('wink');
      setStep(2);
      return;
    }

    if (step === 2) {
      const trimmed = username.trim();
      if (trimmed.length < VALIDATION_CONSTANTS.MIN_USERNAME) {
        setError('Dein Benutzername braucht mindestens 3 Zeichen (ohne Leerzeichen).');
        setWuschelMood('frown');
        playWrongSound(true);
        return;
      }
      if (trimmed.length > VALIDATION_CONSTANTS.MAX_USERNAME) {
        setError('Dein Benutzername darf höchstens 24 Zeichen lang sein.');
        setWuschelMood('frown');
        playWrongSound(true);
        return;
      }
      if (!VALIDATION_CONSTANTS.USERNAME_REGEX.test(trimmed)) {
        setError('Bitte benutze nur Buchstaben, Zahlen, _ oder - (keine Leerzeichen).');
        setWuschelMood('frown');
        playWrongSound(true);
        return;
      }
      const duplicate = existingProfiles.some(
        (p) => p.username.toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        setError('Diesen Benutzernamen gibt es schon. Probier einen anderen oder melde dich an!');
        setWuschelMood('frown');
        playWrongSound(true);
        return;
      }
      setUsername(trimmed);
      playCorrectSound(true);
      triggerWuschelReaction('celebrate', 1100);
      setStep(3);
      return;
    }
  };

  const toggleSubjectSelection = (subjectId: SubjectId) => {
    playBlockClick(true);
    setSelectedSubjects((prev) =>
      prev.includes(subjectId) ? prev.filter((id) => id !== subjectId) : [...prev, subjectId]
    );
  };

  const handleFinishRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (selectedSubjects.length === 0) {
      setError('Bitte schalte mindestens ein Lernfach ein, damit wir loslegen können!');
      setWuschelMood('frown');
      playWrongSound(true);
      return;
    }

    setSubmitting(true);
    try {
      const today = getTodayIsoDate();
      const gradeTopics = getTopicsForGrade(grade);
      const enabledTopicIds = gradeTopics
        .filter((t) => selectedSubjects.includes(t.subjectId))
        .map((t) => t.id);
      const cleanUsername = username.trim();

      const newProfile: LearnerProfile = {
        profileId: generateProfileId(cleanUsername),
        username: cleanUsername,
        displayName: cleanUsername,
        age: Math.min(18, Math.max(6, grade + 5)),
        grade,
        ...(classLetter ? { classLetter } : {}),
        school: grade <= 4 ? school : 'andere',
        xp: 0,
        emeralds: 0,
        streakDays: 1,
        lastActiveDate: today,
        dailyTarget,
        completedToday: 0,
        completedDate: today,
        totalCorrect: 0,
        totalAnswered: 0,
        bestRoundStreak: 0,
        enabledTopicIds,
        achievementIds: [],
        subjectStats: {},
        soundEnabled: true,
        currentCup: 1,
        firstPlaceDays: 0,
        firstPlaceLastDate: '',
        completedNodeIds: [],
        nodeStars: {},
        defeatedSubjectIds: [],
        assembledKeySubjects: [],
        timedWins: 0,
        timerModeEnabled: false,
        ownedPetIds: ['bee'],
        activePetId: 'bee',
        monsterEvolutions: { bee: 1 },
        lernwoerterGroups: [],
        lernwoerterStats: {},
        createdAtIso: new Date().toISOString(),
        updatedAtIso: new Date().toISOString(),
      };

      playVictorySound(true);
      setWuschelMood('celebrate');
      await onProfileCreated(newProfile);
    } catch {
      setError('Speichern hat gerade nicht geklappt. Versuch es bitte nochmal!');
      setWuschelMood('frown');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickLogin = (profile: LearnerProfile) => {
    playVictorySound(profile.soundEnabled);
    setWuschelMood('celebrate');
    onProfileLoggedIn(profile);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmedUser = loginUsername.trim().toLowerCase();
    const match = existingProfiles.find((p) => p.username.toLowerCase() === trimmedUser);
    if (!match) {
      setError('Ich konnte diesen Benutzernamen nicht finden. Hast du dich vielleicht vertippt?');
      setWuschelMood('frown');
      playWrongSound(true);
      return;
    }
    handleQuickLogin(match);
  };

  return (
    <div className="min-h-screen mc-world-bg flex flex-col">
      <ScenicBackdrop />

      <div className="relative z-10 mc-grass-bar w-full shrink-0" />

      {/* Hero Backdrop Header with SchoolCraft Peeking-Monster Logo */}
      <div className="relative z-10 w-full border-b-4 border-[#1c1915] overflow-hidden bg-[#1e2e3d]">
        <img
          src={MEADOW_IMAGE}
          alt="Sonnige Block-Wiese mit Bäumen und Blumen"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14100c]/92 via-[#14100c]/55 to-[#14100c]/25" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-4 sm:pb-5 flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="min-w-0">
            <SchoolCraftLogo size="lg" />
            <p className="text-xs sm:text-sm text-[#f4f1e8] font-bold mt-1.5 drop-shadow-[0_1px_0_#000000]">
              Block-Lernabenteuer für Klasse 1–10 · Monster-Evolutionen, Abenteuer-Biome & Boss-Kämpfe
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenTutorial && (
              <button
                type="button"
                onClick={() => {
                  playBlockClick(true);
                  onOpenTutorial();
                }}
                className="mc-btn mc-btn-gold px-3 py-1.5 text-xs whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                Anleitung
              </button>
            )}
            <PWAInstallButton soundEnabled={true} compact />
            {cloudIsAnonymous || cloudUserEmail ? (
              <div className="px-3 py-1.5 bg-[#16291a] border-2 border-[#5be074] text-xs font-bold text-[#86f79d] flex items-center gap-1.5 whitespace-nowrap">
                <Cloud className="w-3.5 h-3.5 shrink-0 text-[#5be074]" />
                Cloud-Highscore aktiv
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void onConnectCloud()}
                disabled={cloudBusy}
                className="mc-btn mc-btn-diamond px-3.5 py-1.5 text-xs whitespace-nowrap"
              >
                <Cloud className="w-3.5 h-3.5 shrink-0" />
                {cloudBusy ? 'Verbinde...' : 'Cloud verbinden'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Stage */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Wuschel Interactive 3D Mascot Stage */}
          <section className="lg:col-span-5 mc-panel-dark p-5 flex flex-col items-center text-center">
            <div className="w-full min-h-[96px] bg-[#fffdf7] border-3 border-[#120e0a] p-3.5 mb-4 text-left relative shadow-[0_4px_0_#120e0a]">
              <p className="text-xs font-pixel text-[#945b00] mb-1">Trainer Wuschel sagt:</p>
              <p className="text-sm leading-relaxed font-bold text-[#181512]">
                {getSpeechBubble()}
              </p>
            </div>

            <div className="my-1">
              <WuschelDog mood={wuschelMood} size="lg" soundEnabled={true} interactive={true} />
            </div>

            <p className="text-xs font-semibold text-[#e6dfd1] mt-2">
              Antippen zum Streicheln oder mit Finger/Maus drehen!
            </p>
          </section>

          {/* Right: Interactive Form / Step Card */}
          <section className="lg:col-span-7 mc-panel p-5 sm:p-7">
            {mode === 'welcome' && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-pixel text-xl sm:text-2xl text-[#1e1c18] text-balance">
                    Bereit für dein Lern-Abenteuer?
                  </h2>
                  <p className="text-[#5a5448] mt-2 text-sm sm:text-base leading-relaxed">
                    Wähle einfach deine Klassenstufe (1. bis 10. Klasse), suche dir einen coolen
                    Benutzernamen aus und erobere mit deinem Monster-Team alle Schulfächer!
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      playBlockClick(true);
                      setError('');
                      setGrade(0);
                      setClassLetter('');
                      setSchool('Carl-Funke Schule');
                      setSelectedSubjects([]);
                      setMode('register');
                      setStep(1);
                      setWuschelMood('curious');
                    }}
                    className="mc-btn mc-btn-primary px-5 py-3.5 text-base whitespace-nowrap"
                  >
                    <UserPlus className="w-5 h-5 shrink-0" />
                    Neu starten
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playBlockClick(true);
                      setError('');
                      setMode('login');
                      setWuschelMood('happy');
                    }}
                    className="mc-btn mc-btn-stone px-5 py-3.5 text-base whitespace-nowrap"
                  >
                    <LogIn className="w-5 h-5 shrink-0" />
                    Anmelden
                  </button>
                </div>

                {existingProfiles.length > 0 && (
                  <div className="pt-3 border-t-2 border-[#d6cfbd]">
                    <p className="text-xs font-semibold text-[#5a5448] mb-2">
                      Direkt weiterspielen ({existingProfiles.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {existingProfiles.map((p) => (
                        <button
                          key={p.profileId}
                          type="button"
                          onClick={() => handleQuickLogin(p)}
                          className="mc-btn mc-btn-stone px-3 py-2 text-xs sm:text-sm whitespace-nowrap"
                        >
                          {p.username} · Kl.{p.grade ?? 4}{p.classLetter || ''} · {p.xp} XP
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t-2 border-[#d6cfbd] grid grid-cols-3 gap-3 text-left">
                  <div>
                    <p className="font-pixel text-xs sm:text-sm text-[#2d9a43]">Kl. 1–10</p>
                    <p className="text-[11px] text-[#5a5448] mt-0.5">Echte Lehrpläne</p>
                  </div>
                  <div>
                    <p className="font-pixel text-xs sm:text-sm text-[#c97d00]">Evolutionen</p>
                    <p className="text-[11px] text-[#5a5448] mt-0.5">3 Monster-Stufen</p>
                  </div>
                  <div>
                    <p className="font-pixel text-xs sm:text-sm text-[#0e87b8]">3-Sterne</p>
                    <p className="text-[11px] text-[#5a5448] mt-0.5">Biome & Boss-Fights</p>
                  </div>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <form
                onSubmit={(e) => {
                  if (step < 3) {
                    e.preventDefault();
                    handleNextStep();
                  } else {
                    void handleFinishRegistration(e);
                  }
                }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      playBlockClick(true);
                      setError('');
                      if (step === 1) {
                        setMode('welcome');
                        setWuschelMood('happy');
                      } else {
                        setStep((prev) => (prev - 1) as RegisterStep);
                        setWuschelMood('curious');
                      }
                    }}
                    className="mc-btn mc-btn-stone px-3 py-1.5 text-xs sm:text-sm whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    Zurück
                  </button>

                  <div className="flex items-center gap-1.5" aria-label={`Schritt ${step} von 3`}>
                    {[1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className={`w-9 h-3 border-2 border-[#3a362e] ${
                          n < step
                            ? 'bg-[#2d9a43]'
                            : n === step
                              ? 'bg-[#f0b429]'
                              : 'bg-[#dcd6c5]'
                        }`}
                      />
                    ))}
                    <span className="text-xs font-semibold text-[#5a5448] tabular-nums ml-1">
                      {step}/3
                    </span>
                  </div>
                </div>

                {/* Step 1: Horizontal Grade Slider (starts at 0 without showing 0) + a–f + Grades 1–4 School */}
                {step === 1 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="font-pixel text-lg sm:text-xl text-[#1e1c18]">
                        1. Welche Klasse besuchst du?
                      </h2>
                      <p className="text-xs sm:text-sm text-[#5a5448] mt-1">
                        Schiebe den Regler auf deine Klassenstufe (1 bis 10).
                      </p>
                    </div>

                    <GradeClassSchoolPicker
                      grade={grade}
                      classLetter={classLetter}
                      school={school}
                      soundEnabled={true}
                      onChangeGrade={handleSelectGrade}
                      onChangeClassLetter={setClassLetter}
                      onChangeSchool={setSchool}
                    />

                    <div className="bg-[#f4ebd4] border-2 border-[#c9bfa8] p-3 min-h-[76px] sm:min-h-[60px] flex items-center text-xs font-bold text-[#4b453b] leading-relaxed">
                      {grade >= 1 ? (
                        <span>
                          Ausgewählt:{' '}
                          <strong className="text-[#181512]">
                            {grade}
                            {classLetter ? classLetter : ''}. Klasse ·{' '}
                            {grade <= 4 ? school : 'andere'}
                          </strong>{' '}
                          · {availableSubjects.length} Schulfächer:{' '}
                          {availableSubjects.map((s) => s.shortName).join(', ')}
                        </span>
                      ) : (
                        <span>
                          Schiebe den Regler auf deine Klassenstufe (1–10), um deine Schulfächer zu
                          sehen.
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 2: Single Username (No redundant displayName!) */}
                {step === 2 && (
                  <div className="space-y-4">
                    <h2 className="font-pixel text-lg sm:text-xl text-[#1e1c18]">
                      2. Welchen Benutzernamen möchtest du?
                    </h2>
                    <p className="text-sm text-[#5a5448] leading-relaxed">
                      Wähle einen coolen Fantasienamen für deine Lernwelt und den optionalen
                      Highscore (ohne Leerzeichen, z. B. BlockHeld9 oder Mia_Craft). Echte
                      Nachnamen brauchst du nicht!
                    </p>
                    <div>
                      <label htmlFor="username-input" className="block text-sm font-semibold text-[#5a5448] mb-1.5">
                        Benutzername
                      </label>
                      <input
                        id="username-input"
                        type="text"
                        autoFocus
                        maxLength={24}
                        placeholder="z. B. BlockProfi10"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setError('');
                          if (wuschelMood === 'frown') setWuschelMood('curious');
                        }}
                        className="mc-input w-full px-4 py-3 text-lg font-bold"
                      />
                    </div>
                  </div>
                )}

                {/* Step 3: Initial Learning Goals for Selected Grade */}
                {step === 3 && (
                  <div className="space-y-4">
                    <div>
                      <h2 className="font-pixel text-lg sm:text-xl text-[#1e1c18]">
                        3. Fächer deiner {grade}. Klasse
                      </h2>
                      <p className="text-xs sm:text-sm text-[#5a5448] mt-1">
                        Tippe die Fächer an, die du üben möchtest. Später kannst du jedes einzelne Thema ein- & ausschalten!
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {availableSubjects.map((subj) => {
                        const active = selectedSubjects.includes(subj.id);
                        return (
                          <button
                            key={subj.id}
                            type="button"
                            onClick={() => toggleSubjectSelection(subj.id)}
                            className={`mc-btn px-3.5 py-2.5 justify-between text-left text-sm ${
                              active ? 'mc-btn-primary' : 'mc-btn-stone'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <PixelCubeBadge
                                topColor={subj.blockLight}
                                leftColor={subj.blockColor}
                                rightColor={subj.blockDark}
                                size={20}
                              />
                              <span className="truncate">{subj.name}</span>
                            </span>
                            <span className="font-pixel text-xs whitespace-nowrap shrink-0">
                              {active ? 'AN' : 'AUS'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-[#5a5448] mb-2">
                        Tägliches Lernziel (Aufgaben pro Tag):
                      </p>
                      <div className="grid grid-cols-3 gap-2.5">
                        {[5, 10, 15].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => {
                              playBlockClick(true);
                              setDailyTarget(num);
                            }}
                            className={`mc-btn py-2.5 text-xs sm:text-sm whitespace-nowrap ${
                              dailyTarget === num ? 'mc-btn-gold' : 'mc-btn-stone'
                            }`}
                          >
                            {num} Aufgaben
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-1 flex justify-end">
                  {step < 3 ? (
                    <button
                      type="submit"
                      disabled={step === 1 && grade === 0}
                      className={`mc-btn mc-btn-primary px-6 py-3 text-sm sm:text-base whitespace-nowrap ${
                        step === 1 && grade === 0 ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      Weiter
                      <ArrowRight className="w-5 h-5 shrink-0" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="mc-btn mc-btn-primary px-6 py-3 text-sm sm:text-base whitespace-nowrap"
                    >
                      <Check className="w-5 h-5 shrink-0" />
                      {submitting ? 'Erstelle Welt...' : 'Konto erstellen & starten'}
                    </button>
                  )}
                </div>
              </form>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      playBlockClick(true);
                      setError('');
                      setMode('welcome');
                      setWuschelMood('happy');
                    }}
                    className="mc-btn mc-btn-stone px-3 py-1.5 text-sm whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    Zurück
                  </button>
                  <span className="font-pixel text-sm text-[#5a5448]">Anmelden</span>
                </div>

                <h2 className="font-pixel text-xl text-[#1e1c18]">Mit Konto anmelden</h2>

                {existingProfiles.length === 0 ? (
                  <div className="mc-slot p-3.5 text-sm text-[#5a5448]">
                    Auf diesem Gerät ist noch kein Konto gespeichert. Verbinde oben die Cloud oder erstelle ein neues Konto!
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#5a5448]">
                      Konto antippen zum direkten Starten:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {existingProfiles.map((p) => (
                        <button
                          key={p.profileId}
                          type="button"
                          onClick={() => handleQuickLogin(p)}
                          className="mc-btn mc-btn-primary px-3.5 py-2 text-xs sm:text-sm whitespace-nowrap"
                        >
                          <LogIn className="w-3.5 h-3.5 shrink-0" />
                          {p.username} · Kl.{p.grade ?? 4}{p.classLetter || ''} · {p.xp} XP
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="login-username" className="block text-sm font-semibold text-[#5a5448] mb-1.5">
                    Oder Benutzername eingeben
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    required
                    value={loginUsername}
                    onChange={(e) => {
                      setLoginUsername(e.target.value);
                      setError('');
                    }}
                    placeholder="Dein Benutzername"
                    className="mc-input w-full px-4 py-3 text-base font-bold"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      playBlockClick(true);
                      setError('');
                      setGrade(0);
                      setClassLetter('');
                      setSchool('Carl-Funke Schule');
                      setSelectedSubjects([]);
                      setMode('register');
                      setStep(1);
                      setWuschelMood('curious');
                    }}
                    className="text-sm font-bold text-[#0e87b8] hover:underline cursor-pointer bg-transparent border-0"
                  >
                    Neues Konto erstellen
                  </button>

                  <button
                    type="submit"
                    className="mc-btn mc-btn-primary px-6 py-3 text-base whitespace-nowrap"
                  >
                    <LogIn className="w-4 h-4 shrink-0" />
                    Starten
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
