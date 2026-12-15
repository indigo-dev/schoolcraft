import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Crown,
  KeyRound,
  Lock,
  Map as MapIcon,
  Play,
  Sparkles,
  Star,
  Swords,
} from 'lucide-react';
import {
  AdventureMapNode,
  BIOME_TIERS,
  buildLernwoerterAdventureMap,
  buildSubjectAdventureMap,
  createLaunchConfigFromNode,
  getNodeEarnedStars,
  getSubjectCampaignSummary,
  getSubjectDifficultyTiers,
  getSubjectKeyProgress,
  getTierStarSummary,
  isNodeUnlocked,
  MIN_AVG_STARS_TO_UNLOCK_NEXT_TIER,
  SUBJECT_WORLD_THEMES,
  subjectHasKeySystem,
} from '../data/adventures';
import {
  getSubjectById,
  getSubjectsForGrade,
  getTopicsForGradeAndSubject,
} from '../data/curriculum';
import { getProfileGrade, LearnerProfile, QuizLaunchConfig, SubjectId } from '../types';
import { playBlockClick, playKeyAssembleSound, playWrongSound } from '../utils/sound';
import { MinecraftMobSprite, PixelChestIcon } from './MinecraftMobSprite';
import { PixelCubeBadge, PixelEmeraldIcon } from './PixelIcons';
import { SubjectKeyGraphic } from './SubjectKeyGraphic';

interface SubjectMapViewProps {
  profile: LearnerProfile;
  selectedSubjectId: SubjectId | null;
  onSelectSubject: (subjectId: SubjectId | null) => void;
  onStartSubjectMix: (subjectId: SubjectId) => void;
  onOpenGoals: () => void;
  onLaunchQuest: (config: QuizLaunchConfig) => void;
  onAssembleKey: (subjectId: SubjectId) => void;
  onOpenLernwoerter: () => void;
}

function getPatternStyle(
  kind: 'grid' | 'diagonal' | 'waves' | 'dots' | 'stars',
  accentHex: string
): React.CSSProperties {
  if (kind === 'diagonal') {
    return {
      backgroundImage: `repeating-linear-gradient(45deg, ${accentHex}26 0px, ${accentHex}26 2px, transparent 2px, transparent 22px)`,
    };
  }
  if (kind === 'waves') {
    return {
      backgroundImage: `repeating-linear-gradient(0deg, ${accentHex}24 0px, ${accentHex}24 3px, transparent 3px, transparent 26px), repeating-linear-gradient(90deg, ${accentHex}16 0px, ${accentHex}16 2px, transparent 2px, transparent 42px)`,
    };
  }
  if (kind === 'dots') {
    return {
      backgroundImage: `radial-gradient(${accentHex}38 2px, transparent 2px)`,
      backgroundSize: '22px 22px',
    };
  }
  if (kind === 'stars') {
    return {
      backgroundImage: `radial-gradient(rgba(255,232,140,0.45) 2px, transparent 2px), radial-gradient(${accentHex}30 1.5px, transparent 1.5px)`,
      backgroundSize: '34px 34px',
      backgroundPosition: '0 0, 17px 17px',
    };
  }
  return {
    backgroundImage: `linear-gradient(to right, ${accentHex}28 1px, transparent 1px), linear-gradient(to bottom, ${accentHex}28 1px, transparent 1px)`,
    backgroundSize: '28px 28px',
  };
}

export const SubjectMapView: React.FC<SubjectMapViewProps> = ({
  profile,
  selectedSubjectId,
  onSelectSubject,
  onStartSubjectMix,
  onOpenGoals,
  onLaunchQuest,
  onAssembleKey,
  onOpenLernwoerter,
}) => {
  const grade = getProfileGrade(profile);
  const gradeSubjects = useMemo(() => getSubjectsForGrade(grade), [grade]);

  const resolvedSelectedSubject: SubjectId | null =
    selectedSubjectId && gradeSubjects.some((s) => s.id === selectedSubjectId)
      ? selectedSubjectId
      : null;

  // Always resolve a valid fallback SubjectId so all hooks below run unconditionally
  const activeSubjectId: SubjectId = resolvedSelectedSubject || gradeSubjects[0]?.id || 'mathe';
  const [lockNotice, setLockNotice] = useState<string | null>(null);
  const [assemblingFlash, setAssemblingFlash] = useState(false);

  const completedIds = profile.completedNodeIds || [];
  const nodeStars = profile.nodeStars || {};
  const assembledKeys = profile.assembledKeySubjects || [];
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const subject = getSubjectById(activeSubjectId);
  const worldTheme = SUBJECT_WORLD_THEMES[activeSubjectId] || SUBJECT_WORLD_THEMES.mathe;
  const isLernwoerter = activeSubjectId === 'lernwoerter';
  const hasKeySystem = subjectHasKeySystem(activeSubjectId);
  const subjectTiers = useMemo(() => getSubjectDifficultyTiers(activeSubjectId), [activeSubjectId]);

  const mapNodes = useMemo(
    () => (isLernwoerter ? [] : buildSubjectAdventureMap(activeSubjectId, grade)),
    [activeSubjectId, grade, isLernwoerter]
  );

  const lwMap = useMemo(
    () =>
      isLernwoerter
        ? buildLernwoerterAdventureMap(profile.lernwoerterGroups, grade, completedIds, nodeStars)
        : null,
    [isLernwoerter, profile.lernwoerterGroups, grade, completedIds, nodeStars]
  );

  const summary = useMemo(
    () =>
      getSubjectCampaignSummary(
        activeSubjectId,
        completedIds,
        nodeStars,
        grade,
        profile.lernwoerterGroups,
        assembledKeys
      ),
    [activeSubjectId, completedIds, nodeStars, grade, profile.lernwoerterGroups, assembledKeys]
  );

  const keyProgress = useMemo(
    () =>
      getSubjectKeyProgress(
        activeSubjectId,
        completedIds,
        nodeStars,
        assembledKeys,
        grade,
        mapNodes
      ),
    [activeSubjectId, completedIds, nodeStars, assembledKeys, grade, mapNodes]
  );

  const finalBossNode = useMemo(
    () => mapNodes.find((n) => n.kind === 'finalboss') || null,
    [mapNodes]
  );

  const handleOpenWorld = (id: SubjectId) => {
    playBlockClick(profile.soundEnabled);
    setLockNotice(null);
    onSelectSubject(id);
  };

  const handleBackToWorlds = () => {
    playBlockClick(profile.soundEnabled);
    setLockNotice(null);
    onSelectSubject(null);
  };

  const handleTriggerKeyAssembly = () => {
    if (!keyProgress.readyToAssemble) return;
    playKeyAssembleSound(profile.soundEnabled);
    setAssemblingFlash(true);
    onAssembleKey(activeSubjectId);
    setLockNotice(null);
    window.setTimeout(() => setAssemblingFlash(false), 950);
  };

  const handleNodeClick = (node: AdventureMapNode) => {
    if (isLernwoerter) {
      const unlocked = !node.requiresNodeId || completedIds.includes(node.requiresNodeId);
      if (!unlocked) {
        playWrongSound(profile.soundEnabled);
        setLockNotice('Schließe zuerst die Aufgabe davor in dieser Lernwörter-Zone ab!');
        return;
      }
      setLockNotice(null);
      playBlockClick(profile.soundEnabled);
      onLaunchQuest(createLaunchConfigFromNode(node, profile.timerModeEnabled, grade));
      return;
    }

    const unlocked = isNodeUnlocked(node, completedIds, nodeStars, mapNodes, assembledKeys, grade);
    if (!unlocked) {
      playWrongSound(profile.soundEnabled);
      if (node.kind === 'finalboss') {
        if (keyProgress.readyToAssemble) {
          setLockNotice(
            `Du hast alle ${keyProgress.totalPieces}/${keyProgress.totalPieces} Schlüsselteile! Klicke auf „Schlüssel zusammensetzen!“, um das Endboss-Tor zu öffnen!`
          );
        } else {
          setLockNotice(
            `Sammle zuerst alle ${keyProgress.totalPieces} Schlüsselteile (aktuell ${keyProgress.unlockedCount}/${keyProgress.totalPieces}) und setze den Schlüssel zusammen!`
          );
        }
        return;
      }

      const tierIdx = subjectTiers.indexOf(node.tier);
      if (tierIdx > 0) {
        const prevTier = subjectTiers[tierIdx - 1];
        const prevStats = getTierStarSummary(mapNodes, prevTier, completedIds, nodeStars);
        if (!prevStats.allMainCompleted) {
          setLockNotice(
            `Meistere zuerst alle Steine & den Boss in ${BIOME_TIERS[prevTier].label} für Schlüsselteil ${tierIdx}/${subjectTiers.length}!`
          );
          return;
        }
        if (!prevStats.meetsUnlockRequirement) {
          setLockNotice(
            `Für ${BIOME_TIERS[node.tier].label} & Schlüsselteil ${tierIdx}/${subjectTiers.length} brauchst du Ø ${MIN_AVG_STARS_TO_UNLOCK_NEXT_TIER.toFixed(1).replace('.', ',')} ★ in ${BIOME_TIERS[prevTier].label} (aktuell Ø ${prevStats.avgStars.toFixed(1).replace('.', ',')} ★).`
          );
          return;
        }
      }

      setLockNotice('Besiege zuerst den Stein davor, um diesen Weg freizuschalten!');
      return;
    }

    setLockNotice(null);
    playBlockClick(profile.soundEnabled);
    onLaunchQuest(createLaunchConfigFromNode(node, profile.timerModeEnabled, grade));
  };

  // ==================== TOP-LEVEL KARTE OVERVIEW: ABENTEUER-WELTEN (FULL-CARD CLICKABLE) ====================
  if (!resolvedSelectedSubject) {
    return (
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="font-pixel text-lg sm:text-xl text-[#181512]">
              Abenteuer-Welten ({gradeSubjects.length} Fächer · {grade}
              {profile.classLetter || ''}. Klasse)
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-[#4b453b] mt-0.5">
              Tippe auf eine Welt, um alle Etappen, Biome und den Fach-Mix zu öffnen.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              onOpenGoals();
            }}
            className="mc-pressable text-xs sm:text-sm font-extrabold text-[#0b84b8] hover:underline bg-transparent border-0 cursor-pointer"
          >
            Lernziele anpassen →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {gradeSubjects.map((subj) => {
            const subjectTopics = getTopicsForGradeAndSubject(grade, subj.id);
            const subjSummary = getSubjectCampaignSummary(
              subj.id,
              completedIds,
              nodeStars,
              grade,
              profile.lernwoerterGroups,
              assembledKeys
            );
            const isLw = subj.id === 'lernwoerter';

            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => handleOpenWorld(subj.id)}
                className="group mc-panel mc-card-pressable overflow-hidden flex flex-col justify-between text-left w-full hover:-translate-y-0.5 hover:border-[#ffd046] active:border-[#ffd046] focus-visible:outline-2 focus-visible:outline-[#ffd046]"
              >
                <div className="relative h-32 w-full border-b-2 border-[#1c1915] bg-[#281f18] overflow-hidden">
                  <img
                    src={subj.artworkUrl}
                    alt={`${subj.name} – ${subj.blockLabel}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#18130f]/92 via-[#18130f]/35 to-transparent" />

                  {subjSummary.isSubjectDefeated ? (
                    <div className="absolute top-2 right-2 bg-[#ffd046] border-2 border-[#181512] px-2 py-0.5 flex items-center gap-1">
                      <Crown className="w-3 h-3 text-[#181512]" />
                      <span className="font-pixel text-[9px] text-[#181512]">
                        {isLw ? 'MEISTER!' : 'BESIEGT!'}
                      </span>
                    </div>
                  ) : !isLw && subjSummary.keyProgress.hasKeySystem ? (
                    <div className="absolute top-2 right-2 bg-[#18120d]/90 border border-[#ffd046]/80 px-2 py-0.5 flex items-center gap-1">
                      <KeyRound
                        className="w-3 h-3"
                        style={{
                          color: subjSummary.keyProgress.isAssembled
                            ? '#ffd046'
                            : subjSummary.keyProgress.unlockedCount > 0
                              ? subj.blockLight
                              : '#9c9282',
                        }}
                      />
                      <span className="font-pixel text-[9px] text-[#f7f1e3] tabular-nums">
                        {subjSummary.keyProgress.unlockedCount}/{subjSummary.keyProgress.totalPieces}
                      </span>
                    </div>
                  ) : null}

                  <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <PixelCubeBadge
                        topColor={subj.blockLight}
                        leftColor={subj.blockColor}
                        rightColor={subj.blockDark}
                        size={26}
                      />
                      <div className="min-w-0">
                        <h2 className="font-pixel text-base text-white drop-shadow-[0_2px_0_#000] truncate">
                          {subj.name}
                        </h2>
                        <p className="text-[11px] font-bold text-[#f5e6c8] truncate">
                          {isLw
                            ? `${subjSummary.lernwoerterZoneCount || 0} aktive Wort-Zonen`
                            : subjSummary.currentBiome.biomeName}
                        </p>
                      </div>
                    </div>
                    <span className="px-1.5 py-0.5 bg-[#18120d]/90 border border-[#ffd046] font-pixel text-[10px] text-[#ffd046] flex items-center gap-0.5 shrink-0 tabular-nums">
                      <Star className="w-3 h-3 fill-[#ffd046] text-[#ffd046]" />
                      {subjSummary.earnedStars}/{subjSummary.maxStars}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 w-full flex-1 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-extrabold text-[#181512] tabular-nums">
                      <span>
                        {isLw
                          ? `${subjSummary.mainCompleted}/${subjSummary.mainTotal} Steine · ${subjSummary.dungeonsTotal} Mix-Dungeons`
                          : `${subjSummary.mainCompleted}/${subjSummary.mainTotal} Steine · ${subjectTopics.length} Themen`}
                      </span>
                      <span className="text-[#186b2a]">{subjSummary.percent}%</span>
                    </div>
                    <div className="mc-slot h-2.5 w-full p-0.5">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${subjSummary.percent}%`,
                          backgroundColor: subjSummary.isSubjectDefeated ? '#cf7f00' : subj.blockColor,
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-extrabold text-[#0b84b8] pt-0.5">
                    <span className="text-[#5a5448] font-bold truncate">{subj.blockLabel}</span>
                    <span className="inline-flex items-center gap-0.5 shrink-0 group-hover:translate-x-0.5 transition-transform">
                      Welt öffnen
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // ==================== SINGLE-SUBJECT LEVEL MAP (NO TOP SUBJECT TABS, BACK + MIX AT TOP!) ====================
  return (
    <div className="space-y-4">
      <section
        className="mc-panel-dark overflow-hidden border-4"
        style={{ borderColor: worldTheme.accentHex }}
      >
        {/* Top Subject Action Bar: Back to All Worlds + Prominent Fach-Mix Start Button */}
        <div className="px-3.5 py-2.5 bg-[#17120d] border-b-2 border-[#3d3024] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleBackToWorlds}
            className="mc-btn mc-btn-stone px-3 py-2 text-xs sm:text-sm whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Alle Welten
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {isLernwoerter && (
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  onOpenLernwoerter();
                }}
                className="mc-btn mc-btn-gold px-3 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                Listen &amp; Wörter
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playBlockClick(profile.soundEnabled);
                onStartSubjectMix(activeSubjectId);
              }}
              className="mc-btn mc-btn-diamond px-3.5 py-2 text-xs sm:text-sm whitespace-nowrap"
            >
              <Play className="w-4 h-4 shrink-0" />
              {subject.shortName}-Mix starten
            </button>
          </div>
        </div>

        {/* Always-Visible Active Subject Header Banner */}
        <div className="relative w-full overflow-hidden">
          <img
            src={subject.artworkUrl}
            alt={worldTheme.worldTitle}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(95deg, rgba(16,13,10,0.95) 0%, ${worldTheme.darkHex}d6 58%, rgba(16,13,10,0.72) 100%)`,
            }}
          />
          <div className="relative z-10 px-4 py-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p
                  className="text-[11px] font-extrabold uppercase tracking-wider"
                  style={{ color: worldTheme.lightHex }}
                >
                  {subject.name} · Klasse {grade} ·{' '}
                  {isLernwoerter
                    ? 'Tippe auf eine Zone zum Starten!'
                    : 'Etappe wählen – Lernziele & Thema im Start-Screen einstellbar!'}
                </p>
                <h1 className="font-pixel text-base sm:text-xl text-white flex items-center gap-2 mt-0.5">
                  <MapIcon
                    className="w-4 h-4 sm:w-5 sm:h-5 shrink-0"
                    style={{ color: worldTheme.lightHex }}
                  />
                  {worldTheme.worldTitle}
                </h1>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap w-full sm:w-auto min-w-0 max-w-full">
                <span className="px-2 sm:px-2.5 py-1 bg-[#18120d]/90 border-2 border-[#ffd046] font-pixel text-[11px] sm:text-xs text-[#ffd046] inline-flex items-center gap-1 tabular-nums max-w-full">
                  <Star className="w-3.5 h-3.5 fill-[#ffd046] text-[#ffd046] shrink-0" />
                  {summary.earnedStars}/{summary.maxStars} ★
                </span>
                <span className="px-2 sm:px-2.5 py-1 bg-[#18120d]/90 border-2 border-[#5be074] font-pixel text-[11px] sm:text-xs text-[#5be074] tabular-nums max-w-full">
                  {summary.mainCompleted}/{summary.mainTotal} Aufgaben ({summary.percent}%)
                </span>
              </div>
            </div>

            {/* DYNAMIC PUZZLE KEY BAR — Always visible at the top of every Key-System Subject! */}
            {hasKeySystem && keyProgress.totalPieces > 0 && (
              <div
                className={`bg-[#15110d]/92 border-3 p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-all duration-300 ${
                  assemblingFlash ? 'scale-[1.01]' : ''
                }`}
                style={{
                  borderColor: keyProgress.isAssembled
                    ? '#ffd046'
                    : keyProgress.readyToAssemble
                      ? worldTheme.lightHex
                      : '#47382b',
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
                  <div className="shrink-0 flex items-center justify-center bg-[#0f0c09] border-2 border-[#3a2f25] px-3 py-1.5">
                    <SubjectKeyGraphic
                      subjectId={activeSubjectId}
                      accentHex={worldTheme.accentHex}
                      lightHex={worldTheme.lightHex}
                      pieces={keyProgress.pieces}
                      assembled={keyProgress.isAssembled}
                      size="header"
                    />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <span
                        className="font-pixel text-xs sm:text-sm flex items-center gap-1.5"
                        style={{ color: keyProgress.isAssembled ? '#ffd046' : worldTheme.lightHex }}
                      >
                        <KeyRound className="w-3.5 h-3.5 shrink-0" />
                        {keyProgress.isAssembled
                          ? `Meister-Schlüssel vereint (${keyProgress.totalPieces}/${keyProgress.totalPieces})`
                          : `Endboss-Schlüssel: ${keyProgress.unlockedCount} von ${keyProgress.totalPieces} Teilen`}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#e6dfd1] leading-snug">
                      {keyProgress.isAssembled
                        ? `Alle ${keyProgress.totalPieces} Hieroglyphen leuchten! Das Endboss-Tor ganz unten auf der Karte ist geöffnet.`
                        : keyProgress.readyToAssemble
                          ? `Alle ${keyProgress.totalPieces} Puzzleteile gesammelt! Setze sie jetzt zusammen, um den Endboss freizuschalten!`
                          : `Schließe jede Schwierigkeitsstufe (Ø 2,0 ★) ab, um das nächste leuchtende Schlüsselteil freizuschalten.`}
                    </p>
                  </div>
                </div>

                {keyProgress.readyToAssemble && (
                  <button
                    type="button"
                    onClick={handleTriggerKeyAssembly}
                    className="mc-btn mc-btn-gold px-4 py-2.5 text-xs sm:text-sm shrink-0 whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    Schlüssel zusammensetzen!
                  </button>
                )}
              </div>
            )}

            <div className="h-3 w-full bg-[#15100c] border-2 border-[#120e0a] p-0.5">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${summary.percent}%`, backgroundColor: worldTheme.lightHex }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Lock Feedback Banner */}
      {lockNotice && (
        <div className="mc-panel-oak px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#181512] flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#9e1d17] shrink-0" />
            {lockNotice}
          </span>
          <button
            type="button"
            onClick={() => setLockNotice(null)}
            className="mc-pressable text-xs font-pixel text-[#181512] bg-transparent border-0 cursor-pointer shrink-0"
          >
            OK
          </button>
        </div>
      )}

      {/* Subject Conquered Banner (Regular Subjects) */}
      {!isLernwoerter && summary.isSubjectDefeated && (
        <div
          className="border-4 border-[#120e0a] p-4 text-white flex flex-wrap items-center justify-between gap-3 shadow-[0_5px_0_rgba(0,0,0,0.3)]"
          style={{ backgroundColor: worldTheme.darkHex }}
        >
          <div className="flex items-center gap-3">
            <Crown className="w-7 h-7 text-[#ffd046] shrink-0" />
            <div>
              <p className="font-pixel text-base text-[#ffd046]">
                FACH BESIEGT! {subject.name}-Meister!
              </p>
              <p className="text-xs text-[#eef9f0]">
                Alle {keyProgress.totalPieces} Schlüsselteile vereint und den Endboss in {subject.name} bezwungen!
              </p>
            </div>
          </div>
          <span className="font-pixel text-xs text-[#86f79d] tabular-nums">
            {summary.earnedStars}/{summary.maxStars} ★ · {summary.dungeonsCompleted}/
            {summary.dungeonsTotal} Dungeons
          </span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE A: DYNAMIC LERNWÖRTER SUBJECT MAP (GRADES 1–4, NO KEYS, DYNAMIC ZONES + SPECIAL DUNGEONS) */}
      {/* ========================================================================= */}
      {isLernwoerter && lwMap && (
        <div className="space-y-5">
          {lwMap.zones.length === 0 ? (
            <section className="mc-panel p-6 text-center space-y-3 border-4 border-[#c2255c]">
              <BookOpen className="w-10 h-10 text-[#c2255c] mx-auto" />
              <h2 className="font-pixel text-base sm:text-lg text-[#181512]">
                Noch keine Lernwörter-Liste freigeschaltet!
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#4b453b] max-w-md mx-auto">
                Schalte mindestens eine Lernwörter-Liste mit mindestens 2 Wörtern frei — dann erscheint hier automatisch deine erste Abenteuer-Zone!
              </p>
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  onOpenLernwoerter();
                }}
                className="mc-btn mc-btn-gold px-5 py-2.5 text-xs sm:text-sm"
              >
                <BookOpen className="w-4 h-4" />
                Lernwörter-Listen öffnen
              </button>
            </section>
          ) : (
            lwMap.zones.map((zone) => {
              const zoneDone = zone.totalCount > 0 && zone.completedCount >= zone.totalCount;
              const surfaceIdx = zone.zoneIndex % 3;
              const surfaceClass =
                surfaceIdx === 0
                  ? worldTheme.tierSurfaces.easy
                  : surfaceIdx === 1
                    ? worldTheme.tierSurfaces.medium
                    : worldTheme.tierSurfaces.hard;
              const matchingSpecialDungeon = lwMap.specialDungeons.find(
                (sd) => sd.afterZoneIndex === zone.zoneIndex
              );

              return (
                <React.Fragment key={zone.group.id}>
                  <section
                    className="mc-panel overflow-hidden border-4"
                    style={{ borderColor: zoneDone ? '#269c3f' : worldTheme.accentHex }}
                  >
                    {/* Zone Header */}
                    <div className="relative min-h-[5.8rem] w-full border-b-4 border-[#181512] overflow-hidden bg-[#1e1711]">
                      <img
                        src={subject.artworkUrl}
                        alt={zone.group.title}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover object-center"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(95deg, rgba(16,13,10,0.93) 0%, ${worldTheme.darkHex}cc 58%, rgba(16,13,10,0.48) 100%)`,
                        }}
                      />
                      <div className="relative z-10 p-3 sm:p-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
                        <div className="min-w-0 max-w-full">
                          <p
                            className="text-[11px] font-extrabold drop-shadow-[0_1px_0_#000]"
                            style={{ color: worldTheme.lightHex }}
                          >
                            Lernwort-Zone {zone.zoneIndex + 1} · {zone.group.words.length} Wörter ·{' '}
                            {zone.totalCount} Aufgabentypen
                          </p>
                          <h2 className="font-pixel text-base sm:text-lg text-white drop-shadow-[0_2px_0_#000] mt-0.5 break-words">
                            {zone.group.title}
                          </h2>
                          <p className="text-[11px] font-semibold text-[#f3e1e8] mt-0.5 truncate max-w-full sm:max-w-2xl">
                            Wörter: {zone.group.words.slice(0, 8).join(', ')}
                            {zone.group.words.length > 8 ? ` (+${zone.group.words.length - 8} weitere)` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap min-w-0 max-w-full">
                          <span className="px-2 sm:px-2.5 py-1 bg-[#18120d]/90 border-2 border-[#ffd046] font-pixel text-[10px] sm:text-[11px] text-[#ffd046] tabular-nums max-w-full">
                            {zone.earnedStars}/{zone.maxStars} ★
                          </span>
                          <span className="px-2 sm:px-2.5 py-1 bg-[#18120d]/90 border-2 border-[#5be074] font-pixel text-[10px] sm:text-[11px] text-[#5be074] tabular-nums max-w-full">
                            {zone.completedCount}/{zone.totalCount} Aufgaben
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Zone Stepping Stones (3 to 5 distinct task types!) */}
                    <div className={`relative px-3 sm:px-8 py-6 ${surfaceClass}`}>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={getPatternStyle(worldTheme.patternKind, worldTheme.accentHex)}
                      />

                      <div className="relative z-10 flex flex-col items-center">
                        {zone.nodes.map((node, idx) => {
                          const unlocked =
                            !node.requiresNodeId || completedSet.has(node.requiresNodeId);
                          const completed = completedSet.has(node.id);
                          const stars = getNodeEarnedStars(node.id, completedIds, nodeStars);
                          const isCurrentTarget = unlocked && !completed;
                          const alignClass =
                            worldTheme.pathOffsets[idx % worldTheme.pathOffsets.length];

                          return (
                            <React.Fragment key={node.id}>
                              {idx > 0 && (
                                <div
                                  aria-hidden="true"
                                  className="flex flex-col items-center gap-1 my-1"
                                >
                                  <span
                                    className="w-3 h-3 border-2 border-[#181512]"
                                    style={{
                                      backgroundColor: unlocked ? worldTheme.lightHex : '#6e6a62',
                                    }}
                                  />
                                  <span
                                    className="w-3 h-3 border-2 border-[#181512]"
                                    style={{
                                      backgroundColor: unlocked ? worldTheme.accentHex : '#6e6a62',
                                    }}
                                  />
                                </div>
                              )}

                              <button
                                type="button"
                                onClick={() => handleNodeClick(node)}
                                className={`relative group border-4 text-left w-full max-w-sm p-3 ${alignClass} ${
                                  unlocked
                                    ? 'mc-card-pressable border-[#181512] shadow-[0_5px_0_#120e0a] hover:-translate-y-0.5 hover:border-[#ffd046] active:border-[#ffd046]'
                                    : 'cursor-not-allowed touch-manipulation border-[#181512] opacity-85 shadow-[0_3px_0_#120e0a] transition-transform duration-90 active:translate-y-[1px] active:brightness-95'
                                } ${
                                  completed
                                    ? 'bg-[#217a34] text-white'
                                    : unlocked
                                      ? 'bg-[#fffdf7] text-[#181512]'
                                      : 'bg-[#5c554c] text-[#d4cec3]'
                                }`}
                              >
                                {unlocked && !completed && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute inset-x-0 top-0 h-1.5"
                                    style={{ backgroundColor: worldTheme.accentHex }}
                                  />
                                )}

                                <div className="flex items-center gap-3">
                                  <div
                                    className={`w-13 h-13 border-3 border-[#181512] flex items-center justify-center shrink-0 ${
                                      completed
                                        ? 'bg-[#145421]'
                                        : unlocked
                                          ? 'bg-[#fce7f3]'
                                          : 'bg-[#3f3a34]'
                                    }`}
                                  >
                                    {node.bossMob && unlocked ? (
                                      <MinecraftMobSprite mob={node.bossMob} size={38} />
                                    ) : completed ? (
                                      <Check className="w-6 h-6 text-[#86f79d]" />
                                    ) : (
                                      <Lock className="w-5 h-5 text-[#b8b0a4]" />
                                    )}
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span
                                        className="text-[10px] font-extrabold uppercase truncate"
                                        style={{
                                          color: completed
                                            ? '#d5fce0'
                                            : unlocked
                                              ? worldTheme.darkHex
                                              : '#bdb6aa',
                                        }}
                                      >
                                        Aufgabe {idx + 1}/{zone.totalCount} · {node.lernwortTaskBadge}
                                      </span>

                                      {completed ? (
                                        <span className="flex items-center gap-0.5 shrink-0">
                                          {[1, 2, 3].map((s) => (
                                            <Star
                                              key={s}
                                              className={`w-3.5 h-3.5 ${
                                                s <= stars
                                                  ? 'fill-[#ffd046] text-[#ffd046]'
                                                  : 'fill-[#143d1c] text-[#4a7c52]'
                                              }`}
                                            />
                                          ))}
                                        </span>
                                      ) : isCurrentTarget ? (
                                        <span className="font-pixel text-[9px] bg-[#ffd046] text-[#181512] px-1.5 py-0.5 border border-[#181512] flex items-center gap-0.5 shrink-0">
                                          <Play className="w-2.5 h-2.5 fill-current" />
                                          START
                                        </span>
                                      ) : null}
                                    </div>

                                    <p className="font-pixel text-sm leading-snug truncate mt-0.5">
                                      {node.shortLabel}
                                    </p>

                                    <div
                                      className={`flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px] font-bold tabular-nums mt-0.5 ${
                                        completed || !unlocked ? 'opacity-95' : 'text-[#4b453b]'
                                      }`}
                                    >
                                      <span className="inline-flex items-center gap-0.5">
                                        <Swords className="w-3 h-3" />
                                        {node.mobWave.length} Mobs
                                      </span>
                                      <span>· +{node.rewardBonusXp} XP</span>
                                      <span className="inline-flex items-center gap-0.5">
                                        · <PixelEmeraldIcon size={11} />+{node.rewardBonusEmeralds}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </button>
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  </section>

                  {/* Dynamic Mixed Special Dungeon every 2–3 Lernwörter Zones! */}
                  {matchingSpecialDungeon && (() => {
                    const sd = matchingSpecialDungeon;
                    const sdDone = completedSet.has(sd.node.id);
                    const sdStars = getNodeEarnedStars(sd.node.id, completedIds, nodeStars);

                    return (
                      <section className="mc-panel-dark border-4 border-[#d9ae4e] p-4 sm:p-5 bg-gradient-to-r from-[#2c190c] via-[#3d2110] to-[#26140c] shadow-[0_6px_0_#120e0a]">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div className="w-14 h-14 bg-[#18100a] border-3 border-[#ffd046] flex items-center justify-center shrink-0">
                              {sd.unlocked ? (
                                <PixelChestIcon size={34} opened={sdDone} />
                              ) : (
                                <Lock className="w-6 h-6 text-[#a89d8b]" />
                              )}
                            </div>
                            <div className="min-w-0 space-y-1">
                              <p className="font-pixel text-[10px] text-[#ffd046] uppercase flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                                Dynamischer Spezial-Dungeon · Gemischte Abfrage
                              </p>
                              <h3 className="font-pixel text-sm sm:text-base text-white">
                                {sd.title}
                              </h3>
                              <p className="text-xs font-semibold text-[#ecdcc6] leading-snug">
                                Kombiniert {sd.coveredGroupTitles.join(' + ')} (
                                {sd.node.lernwortWords?.length || 0} Wörter) quer durch alle Aufgabentypen!
                              </p>
                              <p className="text-[11px] font-bold text-[#ffd046] tabular-nums flex items-center gap-2 flex-wrap">
                                <span>+{sd.node.rewardBonusXp} XP</span>
                                <span className="inline-flex items-center gap-0.5">
                                  · <PixelEmeraldIcon size={11} />+{sd.node.rewardBonusEmeralds}
                                </span>
                                {sdDone && (
                                  <span className="inline-flex items-center gap-0.5 ml-1">
                                    {[1, 2, 3].map((s) => (
                                      <Star
                                        key={s}
                                        className={`w-3.5 h-3.5 ${
                                          s <= sdStars
                                            ? 'fill-[#ffd046] text-[#ffd046]'
                                            : 'text-[#5b4e3e]'
                                        }`}
                                      />
                                    ))}
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0">
                            {sd.unlocked ? (
                              <button
                                type="button"
                                onClick={() => {
                                  playBlockClick(profile.soundEnabled);
                                  onLaunchQuest(
                                    createLaunchConfigFromNode(
                                      sd.node,
                                      profile.timerModeEnabled,
                                      grade
                                    )
                                  );
                                }}
                                className="mc-btn mc-btn-gold w-full sm:w-auto px-5 py-2.5 text-xs sm:text-sm whitespace-nowrap"
                              >
                                <Swords className="w-4 h-4 shrink-0" />
                                {sdDone ? 'Erneut spielen' : 'Spezial-Dungeon starten!'}
                              </button>
                            ) : (
                              <div className="px-3 py-2 bg-[#1a120c] border-2 border-[#5c4836] text-[11px] font-pixel text-[#d6ccb8] text-center">
                                Noch {sd.requiredStonesInCoveredZones - sd.completedStonesInCoveredZones}{' '}
                                {sd.requiredStonesInCoveredZones - sd.completedStonesInCoveredZones === 1
                                  ? 'Aufgabe'
                                  : 'Aufgaben'}{' '}
                                davor lösen
                              </div>
                            )}
                          </div>
                        </div>
                      </section>
                    );
                  })()}
                </React.Fragment>
              );
            })
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE B: REGULAR SUBJECT MAP (DYNAMIC N TIERS -> KEY SHARDS -> ENDBOSS GATE) */}
      {/* ========================================================================= */}
      {!isLernwoerter && (
        <div className="space-y-5">
          {subjectTiers.map((tier, tierIdx) => {
            const biome = BIOME_TIERS[tier];
            const tierMainNodes = mapNodes.filter(
              (n) => n.tier === tier && n.kind !== 'dungeon' && n.kind !== 'finalboss'
            );
            const tierDungeons = mapNodes.filter((n) => n.tier === tier && n.kind === 'dungeon');
            const tierStats = getTierStarSummary(mapNodes, tier, completedIds, nodeStars);
            const tierLandmarks = worldTheme.landmarks[tier];
            const pieceState = keyProgress.pieces[tierIdx];
            const shardUnlocked = Boolean(pieceState?.unlocked);

            const prevTier = tierIdx > 0 ? subjectTiers[tierIdx - 1] : null;
            const prevStats = prevTier
              ? getTierStarSummary(mapNodes, prevTier, completedIds, nodeStars)
              : null;
            const tierLockedByStars = Boolean(prevStats && !prevStats.meetsUnlockRequirement);

            return (
              <section
                key={tier}
                className="mc-panel overflow-hidden border-4"
                style={{
                  borderColor: shardUnlocked
                    ? '#269c3f'
                    : tierIdx === 0
                      ? worldTheme.accentHex
                      : '#181512',
                }}
              >
                {/* Biome Header with Star Average & Key Shard Status */}
                <div className="relative min-h-[6.2rem] w-full border-b-4 border-[#181512] overflow-hidden bg-[#1e1711]">
                  <img
                    src={tier === 'easy' ? subject.artworkUrl : biome.artworkUrl}
                    alt={worldTheme.tierTitles[tier]}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(95deg, rgba(16,13,10,0.93) 0%, ${worldTheme.darkHex}bb 58%, rgba(16,13,10,0.45) 100%)`,
                    }}
                  />
                  <div className="relative z-10 p-3 sm:p-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
                    <div className="min-w-0 max-w-full">
                      <p
                        className="text-[11px] font-extrabold drop-shadow-[0_1px_0_#000]"
                        style={{ color: worldTheme.lightHex }}
                      >
                        Stufe {tierIdx + 1}/{subjectTiers.length} · {biome.biomeName} ·{' '}
                        {biome.xpMultiplierLabel}
                      </p>
                      <h2 className="font-pixel text-base sm:text-lg text-white drop-shadow-[0_2px_0_#000] mt-0.5 break-words">
                        {worldTheme.tierTitles[tier]}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap w-full sm:w-auto min-w-0 max-w-full">
                      {tierLockedByStars && prevStats ? (
                        <span className="px-2 sm:px-2.5 py-1 bg-[#3a1618] border-2 border-[#ef4444] font-pixel text-[10px] text-[#ffd4d4] inline-flex items-center gap-1.5 max-w-full leading-snug">
                          <Lock className="w-3.5 h-3.5 text-[#ef4444] shrink-0" />
                          <span className="min-w-0 break-words">
                            {prevStats.allMainCompleted
                              ? `Ø 2,0 ★ in ${BIOME_TIERS[prevTier!].label} nötig (aktuell Ø ${prevStats.avgStars.toFixed(1).replace('.', ',')} ★)`
                              : `Erst ${BIOME_TIERS[prevTier!].label} abschließen (Ø 2,0 ★)`}
                          </span>
                        </span>
                      ) : (
                        <>
                          <span
                            className="px-2 sm:px-2.5 py-1 border-2 font-pixel text-[10px] sm:text-[11px] inline-flex items-center gap-1.5 max-w-full leading-tight"
                            style={
                              shardUnlocked
                                ? {
                                    backgroundColor: '#164522',
                                    borderColor: '#5be074',
                                    color: '#86f79d',
                                  }
                                : {
                                    backgroundColor: '#18120d',
                                    borderColor: worldTheme.lightHex,
                                    color: worldTheme.lightHex,
                                  }
                            }
                          >
                            <KeyRound className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {shardUnlocked
                                ? `Schlüsselteil ${tierIdx + 1}/${subjectTiers.length} ✓`
                                : `Belohnung: Schlüsselteil ${tierIdx + 1}/${subjectTiers.length}`}
                            </span>
                          </span>
                          <span className="px-2 sm:px-2.5 py-1 bg-[#18120d]/90 border-2 border-[#ffd046] font-pixel text-[10px] sm:text-[11px] text-[#ffd046] tabular-nums max-w-full leading-tight">
                            Ø {tierStats.avgStars.toFixed(1).replace('.', ',')} ★ ({tierStats.earnedStars}/
                            {tierStats.maxStars})
                          </span>
                          <span className="px-2 sm:px-2.5 py-1 bg-[#18120d]/90 border-2 border-[#5be074] font-pixel text-[10px] sm:text-[11px] text-[#5be074] tabular-nums max-w-full leading-tight">
                            {tierStats.completedCount}/{tierStats.totalCount} Steine
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stepping-Stone Map Canvas */}
                <div className={`relative px-3 sm:px-8 py-6 ${worldTheme.tierSurfaces[tier]}`}>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={getPatternStyle(worldTheme.patternKind, worldTheme.accentHex)}
                  />

                  {/* Edge Landmarks (desktop) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden md:flex flex-col justify-between absolute inset-y-6 left-3 z-0 opacity-80"
                  >
                    <span
                      className="px-2 py-1 text-[10px] font-pixel border-2 border-[#181512] text-white"
                      style={{ backgroundColor: worldTheme.darkHex }}
                    >
                      {tierLandmarks[0]}
                    </span>
                    <span
                      className="px-2 py-1 text-[10px] font-pixel border-2 border-[#181512] text-white"
                      style={{ backgroundColor: worldTheme.accentHex }}
                    >
                      {tierLandmarks[2]}
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden md:flex flex-col justify-center absolute inset-y-6 right-3 z-0 opacity-80"
                  >
                    <span
                      className="px-2 py-1 text-[10px] font-pixel border-2 border-[#181512] text-white"
                      style={{ backgroundColor: worldTheme.darkHex }}
                    >
                      {tierLandmarks[1]}
                    </span>
                  </div>

                  <div className="relative z-10 flex flex-col items-center">
                    {tierMainNodes.map((node, idx) => {
                      const unlocked = isNodeUnlocked(
                        node,
                        completedIds,
                        nodeStars,
                        mapNodes,
                        assembledKeys,
                        grade
                      );
                      const completed = completedSet.has(node.id);
                      const stars = getNodeEarnedStars(node.id, completedIds, nodeStars);
                      const isBoss = node.kind === 'miniboss';
                      const isCurrentTarget = unlocked && !completed;
                      const attachedDungeon = tierDungeons.find(
                        (d) => d.parentMainNodeId === node.id
                      );
                      const alignClass = isBoss
                        ? ''
                        : worldTheme.pathOffsets[idx % worldTheme.pathOffsets.length];

                      return (
                        <React.Fragment key={node.id}>
                          {idx > 0 && (
                            <div
                              aria-hidden="true"
                              className="flex flex-col items-center gap-1 my-1"
                            >
                              <span
                                className="w-3 h-3 border-2 border-[#181512]"
                                style={{
                                  backgroundColor: unlocked ? worldTheme.lightHex : '#6e6a62',
                                }}
                              />
                              <span
                                className="w-3 h-3 border-2 border-[#181512]"
                                style={{
                                  backgroundColor: unlocked ? worldTheme.accentHex : '#6e6a62',
                                }}
                              />
                            </div>
                          )}

                          <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3 relative">
                            {attachedDungeon && attachedDungeon.branchSide === 'left' && (
                              <DungeonBranchNode
                                dungeon={attachedDungeon}
                                unlocked={isNodeUnlocked(
                                  attachedDungeon,
                                  completedIds,
                                  nodeStars,
                                  mapNodes,
                                  assembledKeys,
                                  grade
                                )}
                                completed={completedSet.has(attachedDungeon.id)}
                                stars={getNodeEarnedStars(
                                  attachedDungeon.id,
                                  completedIds,
                                  nodeStars
                                )}
                                accentHex={worldTheme.lightHex}
                                onLaunch={() => handleNodeClick(attachedDungeon)}
                              />
                            )}

                            {/* DIRECT-LAUNCH STEPPING STONE */}
                            <button
                              type="button"
                              onClick={() => handleNodeClick(node)}
                              className={`relative group border-4 text-left ${alignClass} ${
                                isBoss ? 'w-full max-w-md p-3.5' : 'w-full max-w-sm p-3'
                              } ${
                                unlocked
                                  ? 'mc-card-pressable border-[#181512] shadow-[0_5px_0_#120e0a] hover:-translate-y-0.5 hover:border-[#ffd046] active:border-[#ffd046]'
                                  : 'cursor-not-allowed touch-manipulation border-[#181512] opacity-85 shadow-[0_3px_0_#120e0a] transition-transform duration-90 active:translate-y-[1px] active:brightness-95'
                              } ${
                                completed
                                  ? 'bg-[#217a34] text-white'
                                  : isBoss
                                    ? unlocked
                                      ? 'bg-[#b91c1c] text-white'
                                      : 'bg-[#3d3733] text-[#c7c0b5]'
                                    : unlocked
                                      ? 'bg-[#fffdf7] text-[#181512]'
                                      : 'bg-[#5c554c] text-[#d4cec3]'
                              }`}
                            >
                              {unlocked && !completed && !isBoss && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-x-0 top-0 h-1.5"
                                  style={{ backgroundColor: worldTheme.accentHex }}
                                />
                              )}

                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-13 h-13 border-3 border-[#181512] flex items-center justify-center shrink-0 ${
                                    completed
                                      ? 'bg-[#145421]'
                                      : isBoss
                                        ? 'bg-[#1c141d]'
                                        : unlocked
                                          ? 'bg-[#f4ebd4]'
                                          : 'bg-[#3f3a34]'
                                  }`}
                                >
                                  {node.bossMob && (isBoss || unlocked) ? (
                                    <MinecraftMobSprite mob={node.bossMob} size={38} />
                                  ) : completed ? (
                                    <Check className="w-6 h-6 text-[#86f79d]" />
                                  ) : !unlocked ? (
                                    <Lock className="w-5 h-5 text-[#b8b0a4]" />
                                  ) : (
                                    <span className="font-pixel text-base text-[#181512] tabular-nums">
                                      {node.orderIndex}
                                    </span>
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span
                                      className="text-[10px] font-extrabold uppercase truncate"
                                      style={{
                                        color: completed
                                          ? '#d5fce0'
                                          : isBoss
                                            ? '#ffd046'
                                            : unlocked
                                              ? worldTheme.darkHex
                                              : '#bdb6aa',
                                      }}
                                    >
                                      {isBoss
                                        ? `STUFEN-BOSS · SCHLÜSSELTEIL ${tierIdx + 1}/${subjectTiers.length}`
                                        : `Stein ${node.orderIndex} · ${biome.label}`}
                                    </span>

                                    {completed ? (
                                      <span className="flex items-center gap-0.5 shrink-0">
                                        {[1, 2, 3].map((s) => (
                                          <Star
                                            key={s}
                                            className={`w-3.5 h-3.5 ${
                                              s <= stars
                                                ? 'fill-[#ffd046] text-[#ffd046]'
                                                : 'fill-[#143d1c] text-[#4a7c52]'
                                            }`}
                                          />
                                        ))}
                                      </span>
                                    ) : isCurrentTarget ? (
                                      <span className="font-pixel text-[9px] bg-[#ffd046] text-[#181512] px-1.5 py-0.5 border border-[#181512] flex items-center gap-0.5 shrink-0">
                                        <Play className="w-2.5 h-2.5 fill-current" />
                                        START
                                      </span>
                                    ) : null}
                                  </div>

                                  <p className="font-pixel text-sm leading-snug truncate mt-0.5">
                                    {node.shortLabel}
                                  </p>

                                  <div
                                    className={`flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px] font-bold tabular-nums mt-0.5 ${
                                      completed || isBoss || !unlocked
                                        ? 'opacity-95'
                                        : 'text-[#4b453b]'
                                    }`}
                                  >
                                    <span className="inline-flex items-center gap-0.5">
                                      <Swords className="w-3 h-3" />
                                      {node.mobWave.length}{' '}
                                      {node.mobWave.length === 1 ? 'Mob' : 'Mobs'}
                                    </span>
                                    <span>· +{node.rewardBonusXp} XP</span>
                                    <span className="inline-flex items-center gap-0.5">
                                      · <PixelEmeraldIcon size={11} />+{node.rewardBonusEmeralds}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </button>

                            {attachedDungeon && attachedDungeon.branchSide === 'right' && (
                              <DungeonBranchNode
                                dungeon={attachedDungeon}
                                unlocked={isNodeUnlocked(
                                  attachedDungeon,
                                  completedIds,
                                  nodeStars,
                                  mapNodes,
                                  assembledKeys,
                                  grade
                                )}
                                completed={completedSet.has(attachedDungeon.id)}
                                stars={getNodeEarnedStars(
                                  attachedDungeon.id,
                                  completedIds,
                                  nodeStars
                                )}
                                accentHex={worldTheme.lightHex}
                                onLaunch={() => handleNodeClick(attachedDungeon)}
                              />
                            )}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}

          {/* DEDICATED ENDBOSS SANCTUM GATE (Unlocked by Assembling ALL N Key Shards!) */}
          {finalBossNode && (
            <section
              className="mc-panel-dark overflow-hidden border-4 shadow-[0_8px_0_#0c0907]"
              style={{
                borderColor: keyProgress.isAssembled
                  ? '#ffd046'
                  : keyProgress.readyToAssemble
                    ? worldTheme.lightHex
                    : '#4a3d31',
              }}
            >
              <div className="relative p-5 sm:p-6 bg-gradient-to-br from-[#1d112b] via-[#17111e] to-[#0f0c14]">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`w-16 h-16 border-4 flex items-center justify-center shrink-0 ${
                        keyProgress.isAssembled
                          ? 'bg-[#3b196b] border-[#ffd046]'
                          : 'bg-[#211b18] border-[#52453a]'
                      }`}
                    >
                      {keyProgress.isAssembled ? (
                        <MinecraftMobSprite mob="enderdragon" size={48} />
                      ) : (
                        <Lock className="w-7 h-7 text-[#9c8f80]" />
                      )}
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <p
                        className="font-pixel text-[10px] sm:text-xs uppercase flex items-center gap-1.5"
                        style={{ color: keyProgress.isAssembled ? '#ffd046' : worldTheme.lightHex }}
                      >
                        <KeyRound className="w-3.5 h-3.5 shrink-0" />
                        {keyProgress.isAssembled
                          ? 'Endboss-Kammer entriegelt!'
                          : keyProgress.readyToAssemble
                            ? `Alle ${keyProgress.totalPieces}/${keyProgress.totalPieces} Schlüsselteile bereit!`
                            : `Versiegelt · ${keyProgress.unlockedCount}/${keyProgress.totalPieces} Schlüsselteile`}
                      </p>
                      <h2 className="font-pixel text-lg sm:text-xl text-white">
                        {finalBossNode.shortLabel}
                      </h2>
                      <p className="text-xs sm:text-sm font-semibold text-[#e6dfd1] max-w-xl leading-relaxed">
                        {keyProgress.isAssembled
                          ? finalBossNode.description
                          : keyProgress.readyToAssemble
                            ? `Alle ${keyProgress.totalPieces} Puzzleteile leuchten! Setze den Schlüssel zusammen, um die Kammer des ${finalBossNode.bossName} zu öffnen!`
                            : `Erobere alle ${keyProgress.totalPieces} Schlüsselteile aus den Schwierigkeitsstufen und setze sie zusammen, um den Endboss herauszufordern!`}
                      </p>
                      <p className="text-xs font-bold text-[#ffd046] tabular-nums flex items-center gap-2 flex-wrap">
                        <span>+{finalBossNode.rewardBonusXp} XP</span>
                        <span className="inline-flex items-center gap-0.5">
                          · <PixelEmeraldIcon size={12} />+{finalBossNode.rewardBonusEmeralds}
                        </span>
                        <span>· Bis zu 3 Kampf-Monster</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-center lg:items-end gap-3 shrink-0">
                    <div className="px-3 py-2 bg-[#120e0c] border-2 border-[#3f3227]">
                      <SubjectKeyGraphic
                        subjectId={activeSubjectId}
                        accentHex={worldTheme.accentHex}
                        lightHex={worldTheme.lightHex}
                        pieces={keyProgress.pieces}
                        assembled={keyProgress.isAssembled}
                        size="compact"
                      />
                    </div>

                    {keyProgress.readyToAssemble ? (
                      <button
                        type="button"
                        onClick={handleTriggerKeyAssembly}
                        className="mc-btn mc-btn-gold w-full lg:w-auto px-5 py-3 text-xs sm:text-sm whitespace-nowrap"
                      >
                        <KeyRound className="w-4 h-4 shrink-0" />
                        Schlüssel zusammensetzen!
                      </button>
                    ) : keyProgress.isAssembled ? (
                      <button
                        type="button"
                        onClick={() => handleNodeClick(finalBossNode)}
                        className="mc-btn mc-btn-danger w-full lg:w-auto px-6 py-3 text-xs sm:text-sm whitespace-nowrap"
                      >
                        <Swords className="w-4 h-4 shrink-0" />
                        {completedSet.has(finalBossNode.id)
                          ? 'Endboss erneut fordern!'
                          : 'Endboss herausfordern!'}
                      </button>
                    ) : (
                      <span className="px-4 py-2 bg-[#231d19] border-2 border-[#4d4036] font-pixel text-xs text-[#b8afa2]">
                        Noch {keyProgress.totalPieces - keyProgress.unlockedCount}{' '}
                        {keyProgress.totalPieces - keyProgress.unlockedCount === 1
                          ? 'Schlüsselteil'
                          : 'Schlüsselteile'}{' '}
                        fehlen
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

interface DungeonBranchNodeProps {
  dungeon: AdventureMapNode;
  unlocked: boolean;
  completed: boolean;
  stars: number;
  accentHex: string;
  onLaunch: () => void;
}

const DungeonBranchNode: React.FC<DungeonBranchNodeProps> = ({
  dungeon,
  unlocked,
  completed,
  stars,
  accentHex,
  onLaunch,
}) => {
  return (
    <div className="flex items-center gap-1.5">
      {dungeon.branchSide === 'right' && (
        <div aria-hidden="true" className="hidden sm:flex items-center gap-1">
          <span
            className="w-2.5 h-2.5 border border-[#181512]"
            style={{ backgroundColor: accentHex }}
          />
          <span
            className="w-2.5 h-2.5 border border-[#181512]"
            style={{ backgroundColor: accentHex }}
          />
        </div>
      )}

      <button
        type="button"
        onClick={onLaunch}
        className={`p-2.5 border-3 text-left flex items-center gap-2 max-w-[225px] ${
          unlocked
            ? 'mc-card-pressable hover:-translate-y-0.5 hover:border-[#ffd046] active:border-[#ffd046]'
            : 'cursor-not-allowed touch-manipulation opacity-80 transition-transform duration-90 active:translate-y-[1px] active:brightness-95'
        } ${
          completed
            ? 'border-[#181512] bg-[#1e5c2c] text-white shadow-[0_4px_0_#120e0a]'
            : unlocked
              ? 'border-[#181512] bg-[#523514] text-[#fff6df] shadow-[0_4px_0_#120e0a]'
              : 'border-[#181512] bg-[#3b3630] text-[#b8b0a4]'
        }`}
      >
        <div className="w-10 h-10 bg-[#1a130b] border-2 border-[#ffd046] flex items-center justify-center shrink-0">
          {unlocked ? (
            <PixelChestIcon size={24} opened={completed} />
          ) : (
            <Lock className="w-4 h-4 text-[#a89d8b]" />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-1">
            <p className="text-[9px] font-extrabold text-[#ffd046] uppercase">Bonus-Dungeon</p>
            {completed && (
              <span className="flex items-center gap-0.5">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-2.5 h-2.5 ${
                      s <= stars ? 'fill-[#ffd046] text-[#ffd046]' : 'text-[#5b7a5e]'
                    }`}
                  />
                ))}
              </span>
            )}
          </div>
          <p className="font-pixel text-[11px] leading-tight truncate">{dungeon.shortLabel}</p>
          <p className="text-[10px] font-bold text-[#e6dfd1] tabular-nums flex items-center gap-1">
            +{dungeon.rewardBonusXp} XP · <PixelEmeraldIcon size={10} />+
            {dungeon.rewardBonusEmeralds}
          </p>
        </div>
      </button>

      {dungeon.branchSide === 'left' && (
        <div aria-hidden="true" className="hidden sm:flex items-center gap-1">
          <span
            className="w-2.5 h-2.5 border border-[#181512]"
            style={{ backgroundColor: accentHex }}
          />
          <span
            className="w-2.5 h-2.5 border border-[#181512]"
            style={{ backgroundColor: accentHex }}
          />
        </div>
      )}
    </div>
  );
};
