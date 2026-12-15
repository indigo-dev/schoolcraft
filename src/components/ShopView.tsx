import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpCircle,
  Check,
  ChevronRight,
  Crown,
  Eye,
  Heart,
  Lock,
  Play,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  getMonsterEffectiveMaxHp,
  getMonsterEvolutionStage,
  getNextEvolutionStage,
  getPetById,
  getPowerUpSlotsForLevel,
  PET_CATALOG,
  PetDefinition,
  POWERUP_CATALOG,
  PowerUpDefinition,
} from '../data/shop';
import { getLevelFromXp, getWuschelEvolution, LearnerProfile, PetId } from '../types';
import {
  playBlockClick,
  playBowShotSound,
  playMagicCastSound,
  playMonsterTapSound,
  playShopBuySound,
  playSwordSlashSound,
  playWrongSound,
} from '../utils/sound';
import { BattleAnimEvent, BattleStage3D } from './BattleStage3D';
import { MonsterPortraitSprite } from './MonsterPortraitSprite';
import { PixelEmeraldIcon } from './PixelIcons';

interface ShopViewProps {
  profile: LearnerProfile;
  initialTab?: 'monsters' | 'powerups';
  onBack?: () => void;
  onBuyOrActivatePet: (pet: PetDefinition) => void;
  onEvolveMonster: (petId: PetId) => void;
  onBuyPowerUp: (powerUp: PowerUpDefinition) => void;
}

export const ShopView: React.FC<ShopViewProps> = ({
  profile,
  initialTab = 'monsters',
  onBack,
  onBuyOrActivatePet,
  onEvolveMonster,
  onBuyPowerUp,
}) => {
  // Top-level Store tab right at the top: Monster vs. Power-Ups
  const [activeTab, setActiveTab] = useState<'monsters' | 'powerups'>(initialTab);
  // Monster list filter: Alle Monster vs. Meine Monster
  const [monsterFilter, setMonsterFilter] = useState<'all' | 'owned'>('all');
  // Master-Detail navigation for Monsters (null = list view, PetId = detail view)
  const [detailMonsterId, setDetailMonsterId] = useState<PetId | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
    setDetailMonsterId(null);
  }, [initialTab]);
  // Preview evolution stage in Detail View (1 | 2 | 3) — works even for locked stages!
  const [previewStage, setPreviewStage] = useState<1 | 2 | 3>(1);
  // Interactive 3D showcase animation trigger in Detail View
  const [showcaseEvent, setShowcaseEvent] = useState<BattleAnimEvent>({
    nonce: 0,
    kind: 'idle',
  });

  useEffect(() => {
    if (document.body.style.position === 'fixed') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [detailMonsterId, activeTab]);

  const { level } = getLevelFromXp(profile.xp);
  const rankEvo = getWuschelEvolution(level);
  const loadoutSlots = getPowerUpSlotsForLevel(level);
  const ownedMonsters = useMemo(
    () =>
      new Set<PetId>([
        'bee',
        ...(profile.ownedPetIds || []).filter((p): p is PetId => p !== 'none'),
      ]),
    [profile.ownedPetIds]
  );
  const activeMonsterId: PetId =
    profile.activePetId && profile.activePetId !== 'none' && ownedMonsters.has(profile.activePetId)
      ? profile.activePetId
      : 'bee';

  const inventory = profile.inventory || {};

  const filteredMonsters = useMemo(() => {
    if (monsterFilter === 'owned') {
      return PET_CATALOG.filter((m) => ownedMonsters.has(m.id));
    }
    return PET_CATALOG;
  }, [monsterFilter, ownedMonsters]);

  const fireShowcaseAnim = (kind: BattleAnimEvent['kind']) => {
    setShowcaseEvent((prev) => ({ nonce: prev.nonce + 1, kind }));
  };

  const openMonsterDetail = (monster: PetDefinition) => {
    playBlockClick(profile.soundEnabled);
    const owned = ownedMonsters.has(monster.id);
    const currentStage = owned ? getMonsterEvolutionStage(profile, monster.id) : 1;
    setDetailMonsterId(monster.id);
    setPreviewStage(currentStage);
    setShowcaseEvent((prev) => ({ nonce: prev.nonce + 1, kind: 'monster_cheer' }));
  };

  const handleMonsterBuyOrActivate = (monster: PetDefinition) => {
    const isOwned = ownedMonsters.has(monster.id);
    if (activeMonsterId === monster.id) {
      playBlockClick(profile.soundEnabled);
      return;
    }
    if (isOwned) {
      playBlockClick(profile.soundEnabled);
      onBuyOrActivatePet(monster);
      fireShowcaseAnim('monster_cheer');
      return;
    }
    if (level < monster.minLevel || profile.emeralds < monster.priceEmeralds) {
      playWrongSound(profile.soundEnabled);
      return;
    }
    playShopBuySound(profile.soundEnabled);
    onBuyOrActivatePet(monster);
    setPreviewStage(1);
    fireShowcaseAnim('monster_cheer');
  };

  const handleEvolveClick = (petId: PetId) => {
    const stage = getMonsterEvolutionStage(profile, petId);
    const next = getNextEvolutionStage(petId, stage);
    if (!next || profile.emeralds < next.upgradeCostEmeralds) {
      playWrongSound(profile.soundEnabled);
      return;
    }
    onEvolveMonster(petId);
    setPreviewStage(next.stage);
    fireShowcaseAnim('monster_cheer');
  };

  const handlePowerUpBuy = (pu: PowerUpDefinition) => {
    const stock = inventory[pu.id] || 0;
    if (level < pu.minLevel || profile.emeralds < pu.priceEmeralds || stock >= pu.maxStack) {
      playWrongSound(profile.soundEnabled);
      return;
    }
    playShopBuySound(profile.soundEnabled);
    onBuyPowerUp(pu);
  };

  const detailMonster = detailMonsterId ? getPetById(detailMonsterId) : null;

  return (
    <div className="space-y-4">
      {/* TOP STORE HEADER: Back to Start + Direct Switch (Monster | Power-Ups) + Emeralds */}
      <section className="mc-panel-dark p-3.5 sm:p-4 border-4 border-[#269c3f] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  onBack();
                }}
                className="mc-btn mc-btn-stone px-2.5 py-2 text-xs whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Start</span>
              </button>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-[#5be074] uppercase truncate">
                Kostenlos mit Smaragden · {rankEvo.title} (Lv. {level})
              </p>
              <h1 className="font-pixel text-lg sm:text-xl text-white flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#ffd046] shrink-0" />
                Monster-Store &amp; Power-Ups
              </h1>
            </div>
          </div>

          <div className="px-3 py-1.5 bg-[#16291a] border-2 border-[#5be074] font-pixel text-sm sm:text-base text-[#5be074] flex items-center gap-1.5 tabular-nums shrink-0">
            <PixelEmeraldIcon size={16} />
            {profile.emeralds.toLocaleString('de-DE')}
            <span className="text-[10px] text-[#a7f3b8] font-sans font-extrabold uppercase ml-0.5">
              Smaragde
            </span>
          </div>
        </div>

        {/* Direct Top-Level Store Switcher: Monster vs. Power-Ups */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              setActiveTab('monsters');
            }}
            className={`mc-btn py-2.5 px-3 text-xs sm:text-sm ${
              activeTab === 'monsters' ? 'mc-btn-gold' : 'mc-btn-stone'
            }`}
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span className="truncate">
              Monster ({ownedMonsters.size}/{PET_CATALOG.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playBlockClick(profile.soundEnabled);
              setActiveTab('powerups');
              setDetailMonsterId(null);
            }}
            className={`mc-btn py-2.5 px-3 text-xs sm:text-sm ${
              activeTab === 'powerups' ? 'mc-btn-gold' : 'mc-btn-stone'
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span className="truncate">Power-Ups ({loadoutSlots} Slots)</span>
          </button>
        </div>
      </section>

      {/* ==================== TAB 1: MONSTER ==================== */}
      {activeTab === 'monsters' && !detailMonster && (
        <section className="mc-panel p-3.5 sm:p-4 space-y-3.5">
          {/* Monster Filter Bar: Alle Monster vs. Meine Monster */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b-2 border-[#d4cab5]">
            <div className="grid grid-cols-2 sm:inline-grid gap-2">
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  setMonsterFilter('all');
                }}
                className={`mc-btn py-2 px-3 text-xs ${
                  monsterFilter === 'all' ? 'mc-btn-primary' : 'mc-btn-stone'
                }`}
              >
                Alle Monster ({PET_CATALOG.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  setMonsterFilter('owned');
                }}
                className={`mc-btn py-2 px-3 text-xs ${
                  monsterFilter === 'owned' ? 'mc-btn-primary' : 'mc-btn-stone'
                }`}
              >
                Meine Monster ({ownedMonsters.size})
              </button>
            </div>
            <p className="text-xs font-bold text-[#4b453b]">
              Tippe ein Monster an für 3D-Ansicht, Animation & Evolutions-Vorschau!
            </p>
          </div>

          {/* Responsive Monster List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredMonsters.map((monster) => {
              const isOwned = ownedMonsters.has(monster.id);
              const isDefault = activeMonsterId === monster.id;
              const levelLocked = !isOwned && level < monster.minLevel;
              const mStage = isOwned ? getMonsterEvolutionStage(profile, monster.id) : 1;
              const mHp = isOwned ? getMonsterEffectiveMaxHp(profile, monster.id) : monster.maxHp;
              const maxPossibleHp = monster.maxHp + monster.evolutions[2].hpBonus;
              const nextEv = isOwned ? getNextEvolutionStage(monster.id, mStage) : null;
              const canEvolveNow = Boolean(nextEv && profile.emeralds >= nextEv.upgradeCostEmeralds);
              const canBuyNow = !isOwned && !levelLocked && profile.emeralds >= monster.priceEmeralds;

              return (
                <button
                  key={monster.id}
                  type="button"
                  onClick={() => openMonsterDetail(monster)}
                  className={`mc-card-pressable w-full text-left p-3.5 border-3 flex flex-col justify-between gap-3 ${
                    isDefault
                      ? 'bg-[#e8f8eb] border-[#1c7d31] shadow-[0_3px_0_#145c23]'
                      : isOwned
                        ? 'bg-[#fffdf7] border-[#181512] hover:bg-[#faf5e6] shadow-[0_3px_0_#181512]'
                        : 'bg-[#f6f2e8] border-[#42392f] hover:bg-[#fffdf7] shadow-[0_3px_0_#42392f]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <div className="relative w-14 h-14 border-2 border-[#181512] shrink-0 overflow-hidden shadow-[0_2px_0_#181512]">
                        <MonsterPortraitSprite
                          monsterId={monster.id}
                          evolutionStage={isOwned ? mStage : 1}
                          size={56}
                          className="w-full h-full block"
                        />
                        <span
                          className={`absolute bottom-0 right-0 px-1 py-0.5 font-pixel text-[8px] leading-none border-t border-l border-[#181512] ${
                            isOwned
                              ? 'bg-[#181512]/90 text-[#ffd046]'
                              : levelLocked
                                ? 'bg-[#3b2824]/95 text-[#ffb4a8]'
                                : 'bg-[#163d23]/95 text-[#9ef0b0]'
                          }`}
                        >
                          {isOwned ? `St.${mStage}` : `Lv.${monster.minLevel}`}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <h2 className="font-pixel text-sm sm:text-base text-[#181512] truncate">
                            {monster.name}
                          </h2>
                          <span className="px-1.5 py-0.5 bg-[#2a1718] border border-[#5c2328] font-pixel text-[10px] text-[#ff9b96] flex items-center gap-1 tabular-nums shrink-0">
                            <Heart className="w-3 h-3 fill-[#ef4444] text-[#ef4444]" />
                            {mHp}
                            {mHp < maxPossibleHp && (
                              <span className="text-[#ffd046]">→{maxPossibleHp}</span>
                            )}
                          </span>
                        </div>
                        <p className="text-[11px] font-bold text-[#5a5448] truncate">
                          {monster.species} · Element {monster.element}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span
                            className="px-1.5 py-0.5 border border-[#181512] font-pixel text-[9px] text-[#181512]"
                            style={{ backgroundColor: monster.combat.colorHex }}
                          >
                            {monster.combat.styleLabel}
                          </span>
                          <span className="text-[11px] font-bold text-[#0e6f99] truncate">
                            {monster.combat.weaponName}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-[#3b352c] leading-snug line-clamp-2">
                      {monster.description}
                    </p>
                  </div>

                  {/* Card Footer Status + Detail Arrow */}
                  <div className="pt-2 border-t-2 border-[#ded5c3] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                      {isDefault ? (
                        <span className="px-2 py-0.5 bg-[#1b6e2c] text-white border border-[#120e0a] font-pixel text-[10px] flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          Starter
                        </span>
                      ) : isOwned ? (
                        <span className="px-2 py-0.5 bg-[#194b78] text-white border border-[#120e0a] font-pixel text-[10px]">
                          Im Team · St.{mStage}/3
                        </span>
                      ) : levelLocked ? (
                        <span className="px-2 py-0.5 bg-[#3d342a] text-[#e6dfd1] border border-[#120e0a] font-pixel text-[10px] flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          Ab Lv. {monster.minLevel}
                        </span>
                      ) : (
                        <span
                          className={`px-2 py-0.5 border border-[#120e0a] font-pixel text-[10px] flex items-center gap-1 tabular-nums ${
                            canBuyNow ? 'bg-[#ffd046] text-[#181512]' : 'bg-[#e6dfd1] text-[#3b352c]'
                          }`}
                        >
                          <PixelEmeraldIcon size={12} />
                          {monster.priceEmeralds}
                        </span>
                      )}

                      {canEvolveNow && (
                        <span className="px-2 py-0.5 bg-[#ffd046] text-[#181512] border border-[#120e0a] font-pixel text-[10px] flex items-center gap-0.5">
                          <ArrowUpCircle className="w-3 h-3" />
                          Evolution!
                        </span>
                      )}
                    </div>

                    <span className="font-pixel text-[10px] text-[#0e6f99] flex items-center gap-0.5 shrink-0">
                      Details
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== TAB 1B: MONSTER DETAIL VIEW ==================== */}
      {activeTab === 'monsters' && detailMonster && (() => {
        const isOwned = ownedMonsters.has(detailMonster.id);
        const isDefault = activeMonsterId === detailMonster.id;
        const ownedStage: 1 | 2 | 3 = isOwned
          ? getMonsterEvolutionStage(profile, detailMonster.id)
          : 1;
        const levelLocked = !isOwned && level < detailMonster.minLevel;
        const canAffordBuy = profile.emeralds >= detailMonster.priceEmeralds;
        const nextEvo = isOwned ? getNextEvolutionStage(detailMonster.id, ownedStage) : null;
        const canAffordEvo = Boolean(nextEvo && profile.emeralds >= nextEvo.upgradeCostEmeralds);

        const inspectedEvo =
          detailMonster.evolutions[previewStage - 1] || detailMonster.evolutions[0];
        const inspectedHp = detailMonster.maxHp + inspectedEvo.hpBonus;
        const currentOwnedHp = isOwned
          ? getMonsterEffectiveMaxHp(profile, detailMonster.id)
          : detailMonster.maxHp;
        const maxPossibleHp = detailMonster.maxHp + detailMonster.evolutions[2].hpBonus;
        const isPreviewLocked = !isOwned || previewStage > ownedStage;

        return (
          <section className="space-y-4">
            {/* Back Navigation Bar */}
            <div className="mc-panel-dark p-3 border-3 border-[#181512] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  playBlockClick(profile.soundEnabled);
                  setDetailMonsterId(null);
                }}
                className="mc-btn mc-btn-stone px-3 py-2 text-xs"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                Zurück zur Monster-Liste
              </button>

              <div className="flex items-center gap-2 flex-wrap">
                {isDefault ? (
                  <span className="px-2.5 py-1 bg-[#1b6e2c] border-2 border-[#5be074] font-pixel text-[10px] text-white flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    Aktiver Starter
                  </span>
                ) : isOwned ? (
                  <span className="px-2.5 py-1 bg-[#194b78] border-2 border-[#4cd0ff] font-pixel text-[10px] text-white">
                    In deinem Team · Stufe {ownedStage}/3
                  </span>
                ) : (
                  <span className="px-2.5 py-1 bg-[#36281c] border-2 border-[#ffd046] font-pixel text-[10px] text-[#ffd046]">
                    Noch nicht im Team
                  </span>
                )}
              </div>
            </div>

            {/* Detail Split: 3D Live Showcase & Evolution Previewer + Full Stats & Clean Action Deck */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* LEFT: 3D MONSTER STAGE + INTERACTIVE ANIMATION + STAGE PREVIEW TABS */}
              <div className="lg:col-span-6 mc-panel-dark overflow-hidden border-4 border-[#181512]">
                <div className="px-3.5 py-2.5 bg-[#18120d] border-b-2 border-[#3d3024] flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold text-[#a89d8b] uppercase">
                      {detailMonster.species} · Element {detailMonster.element}
                    </p>
                    <h2 className="font-pixel text-base sm:text-lg text-[#ffd046] truncate">
                      {inspectedEvo.title}
                    </h2>
                  </div>

                  {isPreviewLocked ? (
                    <span className="px-2 py-1 bg-[#332047] border border-[#c084fc] font-pixel text-[10px] text-[#e9d5ff] flex items-center gap-1 shrink-0">
                      <Eye className="w-3 h-3" />
                      Vorschau St.{previewStage}
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-[#1b3a22] border border-[#5be074] font-pixel text-[10px] text-[#86f79d] flex items-center gap-1 shrink-0">
                      <Check className="w-3 h-3" />
                      Freigeschaltet
                    </span>
                  )}
                </div>

                {/* Live Interactive 3D Stage */}
                <BattleStage3D
                  mode="showcase"
                  monsterId={detailMonster.id}
                  monsterEvolution={previewStage}
                  subjectId="sachunterricht"
                  difficulty="easy"
                  battleEvent={showcaseEvent}
                  onTapMonster={() => playMonsterTapSound(profile.soundEnabled)}
                  className="h-56 sm:h-64 lg:h-72"
                />

                {/* Animation Trigger + Evolution Stage Preview Switcher */}
                <div className="p-3.5 bg-[#1c1712] border-t-2 border-[#3d3024] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-bold text-[#c7bda9]">
                      Wischen zum Drehen · Tippen für Jubel
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (detailMonster.combat.style === 'magic') {
                          playMagicCastSound(profile.soundEnabled);
                        } else if (detailMonster.combat.style === 'ranged') {
                          playBowShotSound(
                            profile.soundEnabled,
                            detailMonster.combat.weaponKind === 'crossbow'
                          );
                        } else {
                          playSwordSlashSound(profile.soundEnabled);
                        }
                        fireShowcaseAnim('player_attack');
                      }}
                      className="mc-btn mc-btn-diamond px-3 py-1.5 text-xs"
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" />
                      {detailMonster.combat.attackName} zeigen
                    </button>
                  </div>

                  {/* Clickable Evolution Stage Preview Selector (ALL 3 stages previewable anytime!) */}
                  <div className="space-y-1.5">
                    <p className="font-pixel text-[10px] text-[#ffd046] uppercase">
                      Evolutions-Vorschau antippen:
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {detailMonster.evolutions.map((ev) => {
                        const stageUnlocked = isOwned && ownedStage >= ev.stage;
                        const isSelectedPreview = previewStage === ev.stage;
                        const stageHp = detailMonster.maxHp + ev.hpBonus;

                        return (
                          <button
                            key={ev.stage}
                            type="button"
                            onClick={() => {
                              playBlockClick(profile.soundEnabled);
                              setPreviewStage(ev.stage);
                              fireShowcaseAnim('monster_cheer');
                            }}
                            className={`mc-card-pressable p-2 border-2 text-center flex flex-col items-center gap-0.5 ${
                              isSelectedPreview
                                ? 'bg-[#3d3024] border-[#ffd046] text-white shadow-[0_2px_0_#120e0a]'
                                : stageUnlocked
                                  ? 'bg-[#1d3320] border-[#5be074] text-[#e6ffe9]'
                                  : 'bg-[#16110d] border-[#423529] text-[#b8ae9e] hover:border-[#8c7a65]'
                            }`}
                          >
                            <span className="font-pixel text-[10px] flex items-center gap-1">
                              {stageUnlocked ? (
                                <Check className="w-3 h-3 text-[#5be074]" />
                              ) : (
                                <Lock className="w-2.5 h-2.5 text-[#c084fc]" />
                              )}
                              Stufe {ev.stage}
                            </span>
                            <span className="text-[11px] font-extrabold text-[#ff9b96] tabular-nums">
                              {stageHp} ❤️
                              {ev.hpBonus > 0 ? ` (+${ev.hpBonus})` : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: COMPLETE MONSTER STATS, EVOLUTION STAT COMPARISON & CLEAN ACTION BUTTONS */}
              <div className="lg:col-span-6 space-y-3.5">
                {/* Description & Combat Profile Card */}
                <div className="mc-panel p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-pixel text-sm sm:text-base text-[#181512]">
                      Steckbrief & Kampfstil
                    </h3>
                    <span
                      className="px-2.5 py-0.5 border-2 border-[#181512] font-pixel text-[10px] text-[#181512]"
                      style={{ backgroundColor: detailMonster.combat.colorHex }}
                    >
                      {detailMonster.combat.styleLabel} · {detailMonster.element}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-medium text-[#363028] leading-relaxed">
                    {detailMonster.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-2.5 bg-[#f4ebd4] border-2 border-[#181512]">
                      <p className="text-[10px] font-extrabold text-[#5a5448] uppercase">Waffe</p>
                      <p className="font-pixel text-xs text-[#181512] flex items-center gap-1.5 mt-0.5">
                        <Swords className="w-3.5 h-3.5 text-[#0e6f99] shrink-0" />
                        <span className="truncate">{detailMonster.combat.weaponName}</span>
                      </p>
                    </div>
                    <div className="p-2.5 bg-[#f4ebd4] border-2 border-[#181512]">
                      <p className="text-[10px] font-extrabold text-[#5a5448] uppercase">
                        Spezial-Attacke
                      </p>
                      <p className="font-pixel text-xs text-[#181512] flex items-center gap-1.5 mt-0.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#b87500] shrink-0" />
                        <span className="truncate">{detailMonster.combat.attackName}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Live Evolution Stats & HP Comparison Card */}
                <div className="mc-panel p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-pixel text-sm text-[#181512]">
                      Werte auf Stufe {previewStage}
                    </h3>
                    <span className="font-pixel text-xs text-[#b52721] flex items-center gap-1 tabular-nums">
                      <Heart className="w-3.5 h-3.5 fill-[#ef4444] text-[#ef4444]" />
                      {inspectedHp} / {maxPossibleHp} Max-HP
                    </span>
                  </div>

                  {/* Visual HP Hearts & Delta */}
                  <div className="p-3 bg-[#fff9ec] border-2 border-[#181512] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#181512]">
                        Lebensenergie (HP):
                      </span>
                      <div className="flex items-center gap-1 flex-wrap">
                        {Array.from({ length: maxPossibleHp }).map((_, idx) => {
                          const isBase = idx < detailMonster.maxHp;
                          const isActiveAtPreview = idx < inspectedHp;
                          return (
                            <Heart
                              key={idx}
                              className={`w-4 h-4 ${
                                isActiveAtPreview
                                  ? isBase
                                    ? 'fill-[#ef4444] text-[#991b1b]'
                                    : 'fill-[#f59e0b] text-[#92400e]'
                                  : 'fill-transparent text-[#c4b9a3]'
                              }`}
                            />
                          );
                        })}
                        <span className="font-pixel text-xs text-[#181512] ml-1 tabular-nums">
                          {inspectedHp} HP
                        </span>
                      </div>
                    </div>

                    {inspectedEvo.hpBonus > 0 ? (
                      <p className="text-xs font-bold text-[#145c23]">
                        +{inspectedEvo.hpBonus}{' '}
                        {inspectedEvo.hpBonus === 1 ? 'Extra-Herz' : 'Extra-Herzen'} im Vergleich zu
                        Stufe 1 ({detailMonster.maxHp} → {inspectedHp} HP)!
                      </p>
                    ) : (
                      <p className="text-xs font-bold text-[#5a5448]">
                        Basis-Stufe: Startet mit {detailMonster.maxHp} Herzen. Durch Evolution bis zu{' '}
                        {maxPossibleHp} Herzen möglich!
                      </p>
                    )}

                    <div className="pt-1.5 border-t border-[#ded5c3]">
                      <p className="text-[11px] font-extrabold text-[#5a5448] uppercase">
                        Aussehen & Bonus auf Stufe {previewStage}:
                      </p>
                      <p className="text-xs font-bold text-[#181512] mt-0.5">
                        {inspectedEvo.visualBonus}
                      </p>
                    </div>
                  </div>

                  {/* Compact 3-Stage Roadmap */}
                  <div className="space-y-1.5">
                    {detailMonster.evolutions.map((ev) => {
                      const stHp = detailMonster.maxHp + ev.hpBonus;
                      const unlocked = isOwned && ownedStage >= ev.stage;
                      const isInspected = previewStage === ev.stage;
                      return (
                        <button
                          key={ev.stage}
                          type="button"
                          onClick={() => {
                            playBlockClick(profile.soundEnabled);
                            setPreviewStage(ev.stage);
                            fireShowcaseAnim('monster_cheer');
                          }}
                          className={`mc-pressable w-full text-left px-2.5 py-2 border-2 flex items-center justify-between gap-2 ${
                            isInspected
                              ? 'bg-[#fff2c6] border-[#b87500]'
                              : unlocked
                                ? 'bg-[#e9f8ec] border-[#1c7d31]'
                                : 'bg-[#f6f1e6] border-[#bdb29c]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-pixel text-[11px] text-[#181512] truncate">
                              St.{ev.stage}: {ev.title}
                            </p>
                            <p className="text-[11px] font-semibold text-[#4b453b] truncate">
                              {ev.visualBonus}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-pixel text-[11px] text-[#b52721] tabular-nums">
                              {stHp} ❤️
                            </p>
                            {ev.upgradeCostEmeralds > 0 && !unlocked && (
                              <p className="text-[10px] font-extrabold text-[#145c23] flex items-center justify-end gap-0.5 tabular-nums">
                                <PixelEmeraldIcon size={11} />
                                {ev.upgradeCostEmeralds}
                              </p>
                            )}
                            {unlocked && (
                              <p className="text-[10px] font-extrabold text-[#145c23]">✓ Aktiv</p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* CLEANLY FORMATTED ACTION DECK (Zero awkward text wrapping or clipped emerald cost!) */}
                <div className="mc-panel p-4 space-y-2.5">
                  {!isOwned ? (
                    <button
                      type="button"
                      disabled={levelLocked || !canAffordBuy}
                      onClick={() => handleMonsterBuyOrActivate(detailMonster)}
                      className={`mc-btn w-full py-3 px-4 flex-col gap-1 ${
                        levelLocked || !canAffordBuy
                          ? 'mc-btn-stone opacity-70 cursor-default'
                          : 'mc-btn-gold'
                      }`}
                    >
                      {levelLocked ? (
                        <>
                          <span className="flex items-center gap-1.5 text-xs sm:text-sm">
                            <Lock className="w-4 h-4 shrink-0" />
                            Freigeschaltet ab Trainer-Level {detailMonster.minLevel}
                          </span>
                          <span className="text-[11px] font-sans font-bold opacity-90">
                            Du bist aktuell Level {level}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-xs sm:text-sm">
                            {detailMonster.name} fürs Team freischalten
                          </span>
                          <span className="inline-flex items-center justify-center gap-1.5 text-xs font-sans font-extrabold">
                            <PixelEmeraldIcon size={14} />
                            <span>{detailMonster.priceEmeralds} Smaragde</span>
                            {!canAffordBuy && (
                              <span>
                                (noch {detailMonster.priceEmeralds - profile.emeralds} fehlen)
                              </span>
                            )}
                          </span>
                        </>
                      )}
                    </button>
                  ) : (
                    <>
                      {/* Primary Evolution Upgrade Button — Clean 2-Line Centered Layout! */}
                      {nextEvo ? (
                        <button
                          type="button"
                          disabled={!canAffordEvo}
                          onClick={() => handleEvolveClick(detailMonster.id)}
                          className={`mc-btn w-full py-3 px-4 flex-col gap-1 whitespace-normal text-center ${
                            canAffordEvo
                              ? 'mc-btn-gold'
                              : 'mc-btn-stone opacity-75 cursor-default'
                          }`}
                        >
                          <span className="flex items-center justify-center gap-1.5 text-xs sm:text-sm leading-snug">
                            <ArrowUpCircle className="w-4 h-4 shrink-0" />
                            <span>
                              Auf Stufe {nextEvo.stage} entwickeln: {nextEvo.stageTitle}
                            </span>
                          </span>
                          <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-sans font-extrabold">
                            <span>
                              HP: {currentOwnedHp} → {detailMonster.maxHp + nextEvo.hpBonus} ❤️
                            </span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <PixelEmeraldIcon size={13} />
                              {nextEvo.upgradeCostEmeralds} Smaragde
                            </span>
                            {!canAffordEvo && (
                              <span>
                                (noch {nextEvo.upgradeCostEmeralds - profile.emeralds} fehlen)
                              </span>
                            )}
                          </span>
                        </button>
                      ) : (
                        <div className="py-2.5 px-3 bg-[#2d1f47] border-2 border-[#c084fc] text-center font-pixel text-xs text-[#e9d5ff] flex items-center justify-center gap-2">
                          <Crown className="w-4 h-4 text-[#ffd046] shrink-0" />
                          <span>
                            Max-Evolution erreicht ({detailMonster.evolutions[2].title})!
                          </span>
                        </div>
                      )}

                      {/* Set as Default Starter Button */}
                      <button
                        type="button"
                        disabled={isDefault}
                        onClick={() => handleMonsterBuyOrActivate(detailMonster)}
                        className={`mc-btn w-full py-2.5 px-4 text-xs sm:text-sm ${
                          isDefault ? 'mc-btn-primary opacity-90 cursor-default' : 'mc-btn-diamond'
                        }`}
                      >
                        {isDefault ? (
                          <>
                            <Check className="w-4 h-4 shrink-0" />
                            Ist dein Standard-Starter-Monster
                          </>
                        ) : (
                          <>
                            <Shield className="w-4 h-4 shrink-0" />
                            Als Standard-Starter festlegen
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* ==================== TAB 2: POWER-UPS (Direct Grid, No Detail Page!) ==================== */}
      {activeTab === 'powerups' && (
        <section className="mc-panel p-3.5 sm:p-4 space-y-3.5">
          <div className="bg-[#f4ebd4] border-2 border-[#181512] p-3 text-xs sm:text-sm font-bold text-[#3a332b] flex flex-wrap items-center justify-between gap-2">
            <span>
              Dein Level ({level}) erlaubt{' '}
              <strong className="text-[#181512]">{loadoutSlots} Power-Up-Plätze</strong> pro Kampf.
            </span>
            <span className="text-xs font-extrabold text-[#145c23]">
              Direkt kaufen & im Kampf einsetzen!
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {POWERUP_CATALOG.map((pu) => {
              const stock = inventory[pu.id] || 0;
              const levelLocked = level < pu.minLevel;
              const isFull = stock >= pu.maxStack;
              const canAfford = profile.emeralds >= pu.priceEmeralds;

              return (
                <div
                  key={pu.id}
                  className="p-3.5 border-3 border-[#181512] bg-[#fffdf7] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-pixel text-xs sm:text-sm text-[#181512] flex items-center gap-1.5 min-w-0">
                        <span
                          className="inline-block w-3 h-3 border border-[#181512] shrink-0"
                          style={{ backgroundColor: pu.colorHex }}
                        />
                        <span className="truncate">{pu.name}</span>
                      </h3>
                      <span className="px-2 py-0.5 bg-[#181512] text-[#ffd046] font-pixel text-[10px] tabular-nums shrink-0">
                        ×{stock}/{pu.maxStack}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#4b453b] leading-snug">
                      {pu.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={levelLocked || isFull || !canAfford}
                    onClick={() => handlePowerUpBuy(pu)}
                    className={`mc-btn w-full py-2 px-3 text-xs ${
                      levelLocked || isFull || !canAfford
                        ? 'mc-btn-stone opacity-65 cursor-default'
                        : 'mc-btn-gold'
                    }`}
                  >
                    {levelLocked ? (
                      <>
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        Ab Level {pu.minLevel}
                      </>
                    ) : isFull ? (
                      'Beutel voll'
                    ) : (
                      <>
                        <PixelEmeraldIcon size={13} />
                        <span>+1 Kaufen · {pu.priceEmeralds}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
