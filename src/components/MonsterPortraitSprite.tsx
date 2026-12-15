import React from 'react';
import { PetId } from '../types';

interface MonsterPortraitSpriteProps {
  monsterId: PetId;
  evolutionStage?: 1 | 2 | 3;
  size?: number;
  className?: string;
}

const BACKDROP_COLORS: Record<Exclude<PetId, 'none'>, { bg: string; inner: string; glow: string }> = {
  bee: { bg: '#213f60', inner: '#2c547f', glow: '#fde047' },
  axolotl: { bg: '#123a4a', inner: '#195066', glow: '#f472b6' },
  turtle: { bg: '#133745', inner: '#1c4d61', glow: '#4ade80' },
  allay: { bg: '#141f3d', inner: '#1e2f5c', glow: '#67e8f9' },
  emerald_parrot: { bg: '#143225', inner: '#1d4936', glow: '#4ade80' },
  wolf_knight: { bg: '#1a2336', inner: '#26344f', glow: '#38bdf8' },
  ice_fox: { bg: '#13273e', inner: '#1d3b5c', glow: '#7dd3fc' },
  flame_owl: { bg: '#2e1511', inner: '#472017', glow: '#fbbf24' },
  mini_golem: { bg: '#21252d', inner: '#313743', glow: '#ef4444' },
  ender_cat: { bg: '#1c102e', inner: '#2b1947', glow: '#e879f9' },
  crystal_deer: { bg: '#13223b', inner: '#1d3459', glow: '#67e8f9' },
  phoenix_dragon: { bg: '#2c1114', inner: '#471a1e', glow: '#fbbf24' },
};

/**
 * Crisp 24x24 voxel-style individual monster portraits matching each 3D model in voxelBuilders.ts.
 * Used in Monster Shop list cards and Battle Squad selectors so players immediately recognize
 * every monster before opening the 3D detail showcase.
 */
export const MonsterPortraitSprite: React.FC<MonsterPortraitSpriteProps> = ({
  monsterId,
  evolutionStage = 1,
  size = 52,
  className = '',
}) => {
  const effectiveId: Exclude<PetId, 'none'> = monsterId === 'none' ? 'bee' : monsterId;
  const backdrop = BACKDROP_COLORS[effectiveId];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      className={`select-none shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Framed pixel backdrop */}
      <rect width="24" height="24" fill={backdrop.bg} />
      <rect x="1" y="1" width="22" height="22" fill={backdrop.inner} />
      <rect x="2" y="2" width="20" height="10" fill={backdrop.bg} opacity="0.35" />

      {/* Subtle ambient corner sparkles for Evolution Stage 2 & 3 */}
      {evolutionStage >= 2 && (
        <>
          <rect x="2" y="2" width="1" height="1" fill={backdrop.glow} />
          <rect x="21" y="2" width="1" height="1" fill={backdrop.glow} />
          <rect x="2" y="21" width="1" height="1" fill={backdrop.glow} opacity="0.7" />
          <rect x="21" y="21" width="1" height="1" fill={backdrop.glow} opacity="0.7" />
        </>
      )}

      {/* ==================== 1. BEE (BRUMMI) ==================== */}
      {effectiveId === 'bee' && (
        <>
          {/* Translucent wings */}
          <rect x="2" y="6" width="5" height="4" fill="#d8f2ff" />
          <rect x="3" y="5" width="3" height="1" fill="#ffffff" />
          <rect x="17" y="6" width="5" height="4" fill="#d8f2ff" />
          <rect x="18" y="5" width="3" height="1" fill="#ffffff" />
          {/* Antennae */}
          <rect x="8" y="4" width="2" height="4" fill="#241c14" />
          <rect x="14" y="4" width="2" height="4" fill="#241c14" />
          <rect x="7" y="4" width="1" height="2" fill="#241c14" />
          <rect x="16" y="4" width="1" height="2" fill="#241c14" />
          {/* Plump striped yellow bee body/head */}
          <rect x="5" y="8" width="14" height="12" fill="#e8b525" />
          <rect x="6" y="7" width="12" height="1" fill="#f7cf48" />
          {/* Dark honey stripes along top & sides */}
          <rect x="5" y="8" width="14" height="2" fill="#241c14" />
          <rect x="5" y="10" width="2" height="10" fill="#d49b16" />
          <rect x="17" y="10" width="2" height="10" fill="#d49b16" />
          <rect x="5" y="18" width="14" height="2" fill="#241c14" />
          {/* Cute blocky blue-shined bee eyes */}
          <rect x="6" y="12" width="4" height="5" fill="#1d1814" />
          <rect x="14" y="12" width="4" height="5" fill="#1d1814" />
          <rect x="6" y="12" width="2" height="2" fill="#7dd3fc" />
          <rect x="14" y="12" width="2" height="2" fill="#7dd3fc" />
          {/* Warm honey cheeks & tiny legs */}
          <rect x="10" y="16" width="4" height="1" fill="#b8780f" />
          <rect x="8" y="20" width="2" height="2" fill="#241c14" />
          <rect x="14" y="20" width="2" height="2" fill="#241c14" />
        </>
      )}

      {/* ==================== 2. AXOLOTL (BLUBBI) ==================== */}
      {effectiveId === 'axolotl' && (
        <>
          {/* Top magenta frilly gills */}
          <rect x="8" y="4" width="2" height="4" fill="#e62e7c" />
          <rect x="11" y="3" width="2" height="5" fill="#ff4d98" />
          <rect x="14" y="4" width="2" height="4" fill="#e62e7c" />
          {/* Left frilly gills */}
          <rect x="2" y="8" width="4" height="2" fill="#e62e7c" />
          <rect x="1" y="11" width="5" height="2" fill="#ff4d98" />
          <rect x="2" y="14" width="4" height="2" fill="#e62e7c" />
          {/* Right frilly gills */}
          <rect x="18" y="8" width="4" height="2" fill="#e62e7c" />
          <rect x="18" y="11" width="5" height="2" fill="#ff4d98" />
          <rect x="18" y="14" width="4" height="2" fill="#e62e7c" />
          {/* Soft pink blocky axolotl face */}
          <rect x="6" y="8" width="12" height="11" fill="#f28ab8" />
          <rect x="7" y="7" width="10" height="1" fill="#f7a9cc" />
          {/* Pale belly/chin */}
          <rect x="7" y="19" width="10" height="3" fill="#f7c6db" />
          {/* Cute rosy cheeks */}
          <rect x="6" y="15" width="2" height="2" fill="#ff5ca3" />
          <rect x="16" y="15" width="2" height="2" fill="#ff5ca3" />
          {/* Big dark eyes with cute white pixel gleam */}
          <rect x="8" y="11" width="2" height="3" fill="#1f1224" />
          <rect x="14" y="11" width="2" height="3" fill="#1f1224" />
          <rect x="8" y="11" width="1" height="1" fill="#ffffff" />
          <rect x="14" y="11" width="1" height="1" fill="#ffffff" />
          {/* Sweet Axolotl smile */}
          <rect x="10" y="16" width="4" height="1" fill="#8f1d51" />
          <rect x="9" y="15" width="1" height="1" fill="#8f1d51" />
          <rect x="14" y="15" width="1" height="1" fill="#8f1d51" />
        </>
      )}

      {/* ==================== 3. TURTLE (PANZI) ==================== */}
      {effectiveId === 'turtle' && (
        <>
          {/* Coral reef crest atop shell */}
          <rect x="9" y="3" width="6" height="3" fill="#f97316" />
          <rect x="10" y="2" width="4" height="1" fill="#fb923c" />
          {/* Layered emerald turtle shell dome behind head */}
          <rect x="5" y="6" width="14" height="5" fill="#268a52" />
          <rect x="7" y="6" width="10" height="2" fill="#34a867" />
          <rect x="3" y="10" width="18" height="7" fill="#175734" />
          <rect x="5" y="10" width="14" height="4" fill="#268a52" />
          {/* Flippers peeking below */}
          <rect x="3" y="17" width="4" height="4" fill="#46ab6b" />
          <rect x="17" y="17" width="4" height="4" fill="#46ab6b" />
          {/* Friendly light-green voxel turtle head */}
          <rect x="7" y="11" width="10" height="9" fill="#5dc984" />
          <rect x="8" y="10" width="8" height="1" fill="#7be09f" />
          <rect x="7" y="19" width="10" height="2" fill="#46ab6b" />
          {/* Turtle eyes & gentle smile */}
          <rect x="8" y="13" width="2" height="3" fill="#111827" />
          <rect x="14" y="13" width="2" height="3" fill="#111827" />
          <rect x="8" y="13" width="1" height="1" fill="#ffffff" />
          <rect x="14" y="13" width="1" height="1" fill="#ffffff" />
          <rect x="10" y="17" width="4" height="1" fill="#14532d" />
        </>
      )}

      {/* ==================== 4. ALLAY (FLITZI) ==================== */}
      {effectiveId === 'allay' && (
        <>
          {/* Shimmering fairy wings */}
          <rect x="1" y="7" width="5" height="8" fill="#bae6fd" opacity="0.85" />
          <rect x="2" y="6" width="4" height="2" fill="#e0f2fe" />
          <rect x="18" y="7" width="5" height="8" fill="#bae6fd" opacity="0.85" />
          <rect x="18" y="6" width="4" height="2" fill="#e0f2fe" />
          {/* Floating tunic body */}
          <rect x="8" y="17" width="8" height="5" fill="#2aa8e0" />
          <rect x="9" y="18" width="6" height="4" fill="#38bdf8" />
          {/* Mini arms */}
          <rect x="5" y="17" width="3" height="3" fill="#48d2eb" />
          <rect x="16" y="17" width="3" height="3" fill="#48d2eb" />
          {/* Glowing cyan Allay head */}
          <rect x="6" y="6" width="12" height="11" fill="#48d2eb" />
          <rect x="7" y="5" width="10" height="1" fill="#7dd3fc" />
          <rect x="6" y="15" width="12" height="2" fill="#2aa8e0" />
          {/* Radiant glowing Allay eyes */}
          <rect x="8" y="9" width="2" height="5" fill="#ffffff" />
          <rect x="14" y="9" width="2" height="5" fill="#ffffff" />
          <rect x="8" y="13" width="2" height="1" fill="#bae6fd" />
          <rect x="14" y="13" width="2" height="1" fill="#bae6fd" />
          {/* Forehead light gleam */}
          <rect x="10" y="7" width="4" height="1" fill="#e0f2fe" opacity="0.7" />
        </>
      )}

      {/* ==================== 5. EMERALD PARROT (KIKI) ==================== */}
      {effectiveId === 'emerald_parrot' && (
        <>
          {/* Scarlet red parrot crest */}
          <rect x="10" y="2" width="4" height="5" fill="#dc3b3b" />
          <rect x="11" y="1" width="3" height="2" fill="#ef4444" />
          <rect x="9" y="4" width="1" height="3" fill="#b91c1c" />
          {/* Golden yellow wing shoulders */}
          <rect x="4" y="16" width="4" height="6" fill="#f2be24" />
          <rect x="16" y="16" width="4" height="6" fill="#f2be24" />
          {/* Emerald body & head */}
          <rect x="7" y="16" width="10" height="6" fill="#1e943a" />
          <rect x="6" y="6" width="12" height="11" fill="#27b547" />
          <rect x="7" y="5" width="10" height="1" fill="#34d358" />
          {/* White parrot eye rings + dark eyes */}
          <rect x="6" y="9" width="4" height="4" fill="#ecfdf5" />
          <rect x="14" y="9" width="4" height="4" fill="#ecfdf5" />
          <rect x="7" y="10" width="2" height="2" fill="#111827" />
          <rect x="15" y="10" width="2" height="2" fill="#111827" />
          <rect x="7" y="10" width="1" height="1" fill="#ffffff" />
          <rect x="15" y="10" width="1" height="1" fill="#ffffff" />
          {/* Curved dark parrot beak */}
          <rect x="10" y="11" width="4" height="4" fill="#24201f" />
          <rect x="11" y="15" width="2" height="2" fill="#171413" />
          <rect x="11" y="11" width="2" height="1" fill="#52525b" />
        </>
      )}

      {/* ==================== 6. WOLF KNIGHT (BELLO) ==================== */}
      {effectiveId === 'wolf_knight' && (
        <>
          {/* Dark slate pointed wolf ears */}
          <rect x="5" y="3" width="4" height="5" fill="#475569" />
          <rect x="15" y="3" width="4" height="5" fill="#475569" />
          <rect x="6" y="5" width="2" height="3" fill="#94a3b8" />
          <rect x="16" y="5" width="2" height="3" fill="#94a3b8" />
          {/* Silver wolf head */}
          <rect x="5" y="7" width="14" height="11" fill="#cbd5e1" />
          <rect x="6" y="6" width="12" height="1" fill="#e2e8f0" />
          {/* Darker silver cheek fluff */}
          <rect x="5" y="12" width="2" height="5" fill="#94a3b8" />
          <rect x="17" y="12" width="2" height="5" fill="#94a3b8" />
          {/* Snout & dark wolf nose */}
          <rect x="8" y="13" width="8" height="5" fill="#f1f5f9" />
          <rect x="10" y="13" width="4" height="2" fill="#1e293b" />
          <rect x="11" y="16" width="2" height="1" fill="#475569" />
          {/* Heroic glowing sky-blue knight eyes */}
          <rect x="7" y="10" width="3" height="2" fill="#0284c7" />
          <rect x="14" y="10" width="3" height="2" fill="#0284c7" />
          <rect x="8" y="10" width="2" height="2" fill="#38bdf8" />
          <rect x="14" y="10" width="2" height="2" fill="#38bdf8" />
          {/* Royal blue knight collar + gold crest badge */}
          <rect x="5" y="18" width="14" height="4" fill="#2563eb" />
          <rect x="10" y="19" width="4" height="3" fill="#ffd046" />
        </>
      )}

      {/* ==================== 7. ICE FOX (FLOCKE) ==================== */}
      {effectiveId === 'ice_fox' && (
        <>
          {/* Tall pointed icy-blue fox ears */}
          <rect x="4" y="3" width="4" height="6" fill="#55b8f0" />
          <rect x="16" y="3" width="4" height="6" fill="#55b8f0" />
          <rect x="5" y="4" width="2" height="4" fill="#e0f2fe" />
          <rect x="17" y="4" width="2" height="4" fill="#e0f2fe" />
          {/* Snow-white blocky fox face */}
          <rect x="5" y="8" width="14" height="10" fill="#dceaf7" />
          <rect x="6" y="7" width="12" height="1" fill="#f8fafc" />
          <rect x="4" y="12" width="2" height="4" fill="#b8dbf5" />
          <rect x="18" y="12" width="2" height="4" fill="#b8dbf5" />
          {/* Pointed pale-blue fox snout & nose */}
          <rect x="8" y="13" width="8" height="5" fill="#b8dbf5" />
          <rect x="9" y="14" width="6" height="3" fill="#ffffff" />
          <rect x="11" y="14" width="2" height="2" fill="#0f172a" />
          {/* Crisp dark tundra fox eyes */}
          <rect x="7" y="10" width="3" height="3" fill="#0f172a" />
          <rect x="14" y="10" width="3" height="3" fill="#0f172a" />
          <rect x="7" y="10" width="1" height="1" fill="#7dd3fc" />
          <rect x="14" y="10" width="1" height="1" fill="#7dd3fc" />
          {/* Ocean-blue collar + golden clasp */}
          <rect x="6" y="18" width="12" height="4" fill="#0284c7" />
          <rect x="11" y="19" width="2" height="2" fill="#ffd046" />
        </>
      )}

      {/* ==================== 8. FLAME OWL (FÜNKCHEN) ==================== */}
      {effectiveId === 'flame_owl' && (
        <>
          {/* Blazing golden owl ear tufts */}
          <rect x="4" y="3" width="4" height="5" fill="#facc15" />
          <rect x="16" y="3" width="4" height="5" fill="#facc15" />
          <rect x="5" y="2" width="2" height="2" fill="#fef08a" />
          <rect x="17" y="2" width="2" height="2" fill="#fef08a" />
          {/* Fiery orange owl head & round torso */}
          <rect x="5" y="7" width="14" height="11" fill="#ea580c" />
          <rect x="6" y="6" width="12" height="1" fill="#f97316" />
          <rect x="4" y="15" width="3" height="7" fill="#c2410c" />
          <rect x="17" y="15" width="3" height="7" fill="#c2410c" />
          {/* Cream belly feathers */}
          <rect x="7" y="17" width="10" height="5" fill="#fed7aa" />
          <rect x="9" y="19" width="2" height="1" fill="#ea580c" />
          <rect x="13" y="19" width="2" height="1" fill="#ea580c" />
          {/* Huge glowing golden owl eyes */}
          <rect x="6" y="9" width="5" height="5" fill="#facc15" />
          <rect x="13" y="9" width="5" height="5" fill="#facc15" />
          <rect x="8" y="10" width="2" height="3" fill="#1f1208" />
          <rect x="14" y="10" width="2" height="3" fill="#1f1208" />
          <rect x="8" y="10" width="1" height="1" fill="#ffffff" />
          <rect x="14" y="10" width="1" height="1" fill="#ffffff" />
          {/* Sharp amber owl beak */}
          <rect x="11" y="13" width="2" height="3" fill="#f59e0b" />
          <rect x="11" y="16" width="2" height="1" fill="#d97706" />
        </>
      )}

      {/* ==================== 9. MINI GOLEM (KLOTZ) ==================== */}
      {effectiveId === 'mini_golem' && (
        <>
          {/* Broad forged iron shoulders */}
          <rect x="3" y="17" width="18" height="5" fill="#9aa8b8" />
          <rect x="4" y="18" width="16" height="4" fill="#c4ced9" />
          {/* Blocky Iron Golem Head */}
          <rect x="6" y="5" width="12" height="13" fill="#c4ced9" />
          <rect x="7" y="4" width="10" height="1" fill="#e2e8f0" />
          {/* Heavy metallic brow ridge */}
          <rect x="6" y="8" width="12" height="2" fill="#8b98a8" />
          {/* Glowing red golem eyes */}
          <rect x="7" y="10" width="3" height="2" fill="#7f1d1d" />
          <rect x="14" y="10" width="3" height="2" fill="#7f1d1d" />
          <rect x="8" y="10" width="2" height="2" fill="#ef4444" />
          <rect x="14" y="10" width="2" height="2" fill="#ef4444" />
          {/* Iconic blocky golem nose */}
          <rect x="10" y="10" width="4" height="6" fill="#aebbc9" />
          <rect x="10" y="15" width="4" height="1" fill="#7e8b99" />
          {/* Green vine creeping over right temple & shoulder + red poppy */}
          <rect x="15" y="5" width="3" height="3" fill="#2f943e" />
          <rect x="16" y="17" width="3" height="5" fill="#2f943e" />
          <rect x="18" y="14" width="3" height="3" fill="#ef4444" />
          <rect x="19" y="15" width="1" height="1" fill="#fde047" />
        </>
      )}

      {/* ==================== 10. ENDER CAT (LUNA) ==================== */}
      {effectiveId === 'ender_cat' && (
        <>
          {/* Cosmic starlight dots */}
          <rect x="3" y="4" width="1" height="1" fill="#f0abfc" />
          <rect x="20" y="5" width="1" height="1" fill="#c084fc" />
          {/* Royal purple pointed cat ears */}
          <rect x="5" y="3" width="4" height="5" fill="#5b21b6" />
          <rect x="15" y="3" width="4" height="5" fill="#5b21b6" />
          <rect x="6" y="5" width="2" height="3" fill="#a855f7" />
          <rect x="16" y="5" width="2" height="3" fill="#a855f7" />
          {/* Dark obsidian-violet cat face */}
          <rect x="5" y="7" width="14" height="11" fill="#22192e" />
          <rect x="6" y="6" width="12" height="1" fill="#342647" />
          {/* Soft twilight cat muzzle & pink nose */}
          <rect x="8" y="13" width="8" height="4" fill="#342647" />
          <rect x="11" y="14" width="2" height="1" fill="#f472b6" />
          {/* Glowing neon magenta-lavender cat eyes */}
          <rect x="7" y="10" width="3" height="3" fill="#c084fc" />
          <rect x="14" y="10" width="3" height="3" fill="#c084fc" />
          <rect x="8" y="10" width="2" height="2" fill="#f0abfc" />
          <rect x="14" y="10" width="2" height="2" fill="#f0abfc" />
          {/* Amethyst collar & gold star charm */}
          <rect x="6" y="18" width="12" height="4" fill="#a855f7" />
          <rect x="11" y="19" width="2" height="2" fill="#ffd046" />
        </>
      )}

      {/* ==================== 11. CRYSTAL DEER (AURELIA) ==================== */}
      {effectiveId === 'crystal_deer' && (
        <>
          {/* Branching glowing cyan & violet crystal antlers */}
          <rect x="4" y="2" width="2" height="4" fill="#a78bfa" />
          <rect x="6" y="4" width="3" height="2" fill="#22d3ee" />
          <rect x="7" y="2" width="2" height="6" fill="#22d3ee" />
          <rect x="18" y="2" width="2" height="4" fill="#a78bfa" />
          <rect x="15" y="4" width="3" height="2" fill="#22d3ee" />
          <rect x="15" y="2" width="2" height="6" fill="#22d3ee" />
          {/* Pale ice-blue ears */}
          <rect x="4" y="8" width="3" height="3" fill="#93c5fd" />
          <rect x="17" y="8" width="3" height="3" fill="#93c5fd" />
          {/* Graceful ice-blue deer head */}
          <rect x="6" y="8" width="12" height="10" fill="#bae6fd" />
          <rect x="7" y="7" width="10" height="1" fill="#e0f2fe" />
          {/* Frosty white muzzle & tiny nose */}
          <rect x="8" y="13" width="8" height="5" fill="#f0f9ff" />
          <rect x="11" y="14" width="2" height="2" fill="#334155" />
          {/* Luminous amethyst eyes */}
          <rect x="7" y="10" width="3" height="3" fill="#7c3aed" />
          <rect x="14" y="10" width="3" height="3" fill="#7c3aed" />
          <rect x="8" y="10" width="2" height="2" fill="#c4b5fd" />
          <rect x="14" y="10" width="2" height="2" fill="#c4b5fd" />
          {/* Slender neck + glowing chest crystal */}
          <rect x="8" y="18" width="8" height="4" fill="#bae6fd" />
          <rect x="10" y="19" width="4" height="3" fill="#22d3ee" />
          <rect x="11" y="20" width="2" height="1" fill="#f0f9ff" />
        </>
      )}

      {/* ==================== 12. PHOENIX DRAGON (IGNIS) ==================== */}
      {effectiveId === 'phoenix_dragon' && (
        <>
          {/* Swept-back golden phoenix horns */}
          <rect x="4" y="2" width="3" height="5" fill="#fbbf24" />
          <rect x="17" y="2" width="3" height="5" fill="#fbbf24" />
          <rect x="6" y="5" width="2" height="3" fill="#f59e0b" />
          <rect x="16" y="5" width="2" height="3" fill="#f59e0b" />
          {/* Golden-tipped dragon wing shoulders */}
          <rect x="2" y="15" width="4" height="6" fill="#b91c1c" />
          <rect x="2" y="15" width="2" height="4" fill="#fbbf24" />
          <rect x="18" y="15" width="4" height="6" fill="#b91c1c" />
          <rect x="20" y="15" width="2" height="4" fill="#fbbf24" />
          {/* Crimson dragon head + golden crest */}
          <rect x="11" y="4" width="2" height="4" fill="#fbbf24" />
          <rect x="6" y="7" width="12" height="11" fill="#dc2626" />
          <rect x="7" y="6" width="10" height="1" fill="#ef4444" />
          {/* Blazing solar-yellow dragon eyes */}
          <rect x="7" y="10" width="3" height="3" fill="#f59e0b" />
          <rect x="14" y="10" width="3" height="3" fill="#f59e0b" />
          <rect x="8" y="10" width="2" height="2" fill="#fef08a" />
          <rect x="14" y="10" width="2" height="2" fill="#fef08a" />
          {/* Snout, nostrils & golden belly throat */}
          <rect x="8" y="14" width="8" height="4" fill="#b91c1c" />
          <rect x="9" y="15" width="1" height="1" fill="#450a0a" />
          <rect x="14" y="15" width="1" height="1" fill="#450a0a" />
          <rect x="8" y="18" width="8" height="4" fill="#fde68a" />
          <rect x="8" y="20" width="8" height="1" fill="#f59e0b" />
        </>
      )}

      {/* Stage 3 Master Crown emblem in top-right pixel corner */}
      {evolutionStage === 3 && (
        <>
          <rect x="17" y="1" width="6" height="4" fill="#181512" opacity="0.65" />
          <rect x="18" y="2" width="1" height="2" fill="#ffd046" />
          <rect x="20" y="1" width="1" height="3" fill="#fef08a" />
          <rect x="22" y="2" width="1" height="2" fill="#ffd046" />
          <rect x="18" y="3" width="5" height="1" fill="#f59e0b" />
        </>
      )}
    </svg>
  );
};
