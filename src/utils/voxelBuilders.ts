import * as THREE from 'three';
import {
  BossMobId,
  DifficultyTier,
  PetId,
  SubjectId,
  WeaponKind,
} from '../types';
import { getMobCombatProfile, getPetById } from '../data/shop';

/**
 * Generates a crisp Minecraft-style pixel-art noise CanvasTexture so blocks
 * feel tactile and hand-crafted rather than flat plastic boxes.
 */
export function makePixelNoiseTexture(
  baseHex: string,
  variance = 16,
  gridSize = 8
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = gridSize;
  canvas.height = gridSize;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const base = new THREE.Color(baseHex);
    const br = Math.round(base.r * 255);
    const bg = Math.round(base.g * 255);
    const bb = Math.round(base.b * 255);

    let seed = br * 73 + bg * 131 + bb * 197 + gridSize * 17;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed & 0xffff) / 0xffff;
    };

    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        const delta = Math.round((nextRand() - 0.5) * 2 * variance);
        const r = Math.min(255, Math.max(0, br + delta));
        const g = Math.min(255, Math.max(0, bg + delta));
        const b = Math.min(255, Math.max(0, bb + delta));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return tex;
}

function makeMat(
  color: string,
  opts?: {
    roughness?: number;
    metalness?: number;
    emissive?: string;
    emissiveIntensity?: number;
    transparent?: boolean;
    opacity?: number;
    pixelNoise?: boolean;
  }
): THREE.MeshStandardMaterial {
  const map = opts?.pixelNoise ? makePixelNoiseTexture(color, 18, 8) : undefined;
  return new THREE.MeshStandardMaterial({
    color: map ? '#ffffff' : color,
    map,
    roughness: opts?.roughness ?? 0.72,
    metalness: opts?.metalness ?? 0.06,
    emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts?.emissiveIntensity ?? 0,
    transparent: opts?.transparent ?? false,
    opacity: opts?.opacity ?? 1,
  });
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        m.dispose();
      });
    }
  });
}

// =============================================================================
// 0. 3D VOXEL WEAPON BUILDER (Melee, Ranged Bow/Crossbow & Elemental Magic!)
// =============================================================================
export function buildVoxelWeapon(
  kind: WeaponKind,
  primaryHex: string,
  secondaryHex: string
): THREE.Group {
  const group = new THREE.Group();
  const primaryMat = makeMat(primaryHex, {
    roughness: 0.35,
    metalness: kind === 'sword' || kind === 'axe' || kind === 'hammer' ? 0.52 : 0.18,
    emissive: primaryHex,
    emissiveIntensity: kind === 'wand' || kind === 'staff' || kind === 'orb' ? 0.55 : 0.16,
  });
  const secondaryMat = makeMat(secondaryHex, {
    roughness: 0.32,
    metalness: 0.35,
    emissive: secondaryHex,
    emissiveIntensity: kind === 'wand' || kind === 'staff' || kind === 'orb' ? 0.45 : 0.18,
  });
  const woodMat = makeMat('#6e4726', { roughness: 0.85, pixelNoise: true });
  const darkMetalMat = makeMat('#2b303a', { roughness: 0.45, metalness: 0.55 });
  const stringMat = makeMat('#eef2f6', { roughness: 0.4 });

  if (kind === 'sword') {
    // Grip + Pommel + Crossguard + Voxel Blade pointing up-forward!
    addBox(group, 0.08, 0.24, 0.08, 0, -0.08, 0, woodMat);
    addBox(group, 0.12, 0.08, 0.12, 0, -0.22, 0, secondaryMat);
    addBox(group, 0.3, 0.08, 0.1, 0, 0.06, 0, secondaryMat);
    addBox(group, 0.14, 0.56, 0.06, 0, 0.38, 0, primaryMat);
    addBox(group, 0.09, 0.14, 0.05, 0, 0.72, 0, primaryMat);
    group.rotation.x = 0.55;
    return group;
  }

  if (kind === 'axe') {
    // Long handle + chunky double-stepped Minecraft Battle Axe blade
    addBox(group, 0.08, 0.76, 0.08, 0, 0.2, 0, woodMat);
    addBox(group, 0.12, 0.12, 0.12, 0, 0.58, 0, darkMetalMat);
    addBox(group, 0.08, 0.34, 0.24, 0, 0.46, 0.18, primaryMat);
    addBox(group, 0.09, 0.22, 0.12, 0, 0.46, 0.32, secondaryMat);
    addBox(group, 0.08, 0.22, 0.14, 0, 0.52, -0.1, darkMetalMat);
    group.rotation.x = 0.48;
    return group;
  }

  if (kind === 'hammer') {
    // Heavy warhammer shaft + massive blocky hammer head + glowing side bands
    addBox(group, 0.09, 0.74, 0.09, 0, 0.2, 0, woodMat);
    addBox(group, 0.28, 0.28, 0.46, 0, 0.58, 0.02, primaryMat);
    addBox(group, 0.31, 0.31, 0.09, 0, 0.58, 0.18, secondaryMat);
    addBox(group, 0.31, 0.31, 0.09, 0, 0.58, -0.14, secondaryMat);
    group.rotation.x = 0.45;
    return group;
  }

  if (kind === 'bow') {
    // Curved 5-segment Minecraft Voxel Bow pointing along +Z + taut string + loaded arrow!
    addBox(group, 0.08, 0.22, 0.08, 0, 0, 0.16, woodMat);
    addBox(group, 0.08, 0.22, 0.08, 0, 0.2, 0.1, primaryMat);
    addBox(group, 0.08, 0.22, 0.08, 0, -0.2, 0.1, primaryMat);
    addBox(group, 0.08, 0.18, 0.08, 0, 0.36, -0.02, woodMat);
    addBox(group, 0.08, 0.18, 0.08, 0, -0.36, -0.02, woodMat);
    // Bowstring
    addBox(group, 0.03, 0.72, 0.03, 0, 0, -0.06, stringMat, false);
    // Nocked glowing arrow pointing +Z
    addBox(group, 0.05, 0.05, 0.62, 0, 0, 0.22, woodMat, false);
    addBox(group, 0.1, 0.1, 0.12, 0, 0, 0.54, secondaryMat, false);
    return group;
  }

  if (kind === 'crossbow') {
    // Horizontal Minecraft Crossbow stock + wide front prod limbs + glowing loaded bolt!
    addBox(group, 0.11, 0.1, 0.58, 0, 0, 0.12, woodMat);
    addBox(group, 0.72, 0.08, 0.1, 0, 0.02, 0.34, primaryMat);
    addBox(group, 0.12, 0.08, 0.14, -0.34, 0.02, 0.26, darkMetalMat);
    addBox(group, 0.12, 0.08, 0.14, 0.34, 0.02, 0.26, darkMetalMat);
    // Taut string
    addBox(group, 0.66, 0.025, 0.025, 0, 0.04, 0.16, stringMat, false);
    // Loaded bright bolt pointing +Z
    addBox(group, 0.07, 0.07, 0.5, 0, 0.07, 0.32, secondaryMat, false);
    addBox(group, 0.12, 0.1, 0.12, 0, 0.07, 0.58, primaryMat, false);
    return group;
  }

  if (kind === 'wand') {
    // Slender Enchanted Magic Wand with glowing crystal star tip!
    addBox(group, 0.07, 0.52, 0.07, 0, 0.12, 0, woodMat);
    addBox(group, 0.18, 0.18, 0.18, 0, 0.44, 0, primaryMat);
    const halo = addBox(group, 0.24, 0.06, 0.24, 0, 0.44, 0, secondaryMat, false);
    halo.rotation.y = Math.PI / 4;
    group.rotation.x = 0.62;
    return group;
  }

  if (kind === 'staff') {
    // Tall Ornate Mage Staff with floating glowing diamond crystal!
    addBox(group, 0.08, 0.88, 0.08, 0, 0.26, 0, woodMat);
    addBox(group, 0.26, 0.08, 0.1, 0, 0.7, 0, secondaryMat);
    addBox(group, 0.07, 0.22, 0.08, -0.12, 0.82, 0, secondaryMat);
    addBox(group, 0.07, 0.22, 0.08, 0.12, 0.82, 0, secondaryMat);
    const gem = addBox(group, 0.2, 0.2, 0.2, 0, 0.88, 0, primaryMat);
    gem.rotation.set(0.6, 0.7, 0.4);
    group.rotation.x = 0.36;
    return group;
  }

  // 'orb' — Floating Elemental Crystal Cluster (Ice / Fire / Dragon Magic!)
  const core = addBox(group, 0.26, 0.26, 0.26, 0, 0, 0, primaryMat);
  core.rotation.set(0.5, 0.5, 0.2);
  const shardA = addBox(group, 0.14, 0.14, 0.14, 0.2, 0.14, 0.08, secondaryMat, false);
  shardA.rotation.set(0.3, 0.8, 0.4);
  const shardB = addBox(group, 0.12, 0.12, 0.12, -0.18, -0.12, -0.06, secondaryMat, false);
  shardB.rotation.set(0.6, 0.2, 0.5);
  return group;
}

// =============================================================================
// 1. 3D GOOD BATTLE MONSTERS BUILDER (7 Heroic Minecraft Battle Companions!)
// =============================================================================
export interface VoxelPetRig {
  root: THREE.Group;
  head: THREE.Group;
  hitMaterials: THREE.MeshStandardMaterial[];
  weaponGroup?: THREE.Group;
  tail?: THREE.Group;
  leftWing?: THREE.Group;
  rightWing?: THREE.Group;
  evoOrbitGroup?: THREE.Group;
  hovers?: boolean;
}

function attachEvolutionUpgrades(
  root: THREE.Group,
  head: THREE.Group,
  weaponGroup: THREE.Group,
  primaryHex: string,
  accentHex: string,
  stage: 1 | 2 | 3,
  isQuadrupedOrLow: boolean
): THREE.Group | undefined {
  if (stage <= 1) return undefined;

  const goldMat = makeMat('#f5b82e', {
    metalness: 0.78,
    roughness: 0.24,
    emissive: '#7a4f00',
    emissiveIntensity: 0.28,
  });
  const crystalMat = makeMat(primaryHex, {
    metalness: 0.35,
    roughness: 0.2,
    emissive: primaryHex,
    emissiveIntensity: 0.65,
  });
  const accentGlowMat = makeMat(accentHex, {
    metalness: 0.4,
    roughness: 0.22,
    emissive: accentHex,
    emissiveIntensity: 0.55,
  });

  // Weapon scales up heroically with evolution!
  weaponGroup.scale.multiplyScalar(stage === 3 ? 1.24 : 1.12);

  // Stage 2+: Forged shoulder pauldrons + chest rune gem + brow crest
  const pauldronY = isQuadrupedOrLow ? 0.58 : 0.84;
  addBox(root, 0.18, 0.14, 0.24, -0.34, pauldronY, 0.04, goldMat);
  addBox(root, 0.18, 0.14, 0.24, 0.34, pauldronY, 0.04, goldMat);
  addBox(root, 0.16, 0.16, 0.08, 0, pauldronY - 0.06, 0.34, crystalMat);

  // Stage 2 Headband / Tiara Trim
  const crownBaseY = isQuadrupedOrLow ? 0.34 : 0.36;
  addBox(head, 0.46, 0.08, 0.44, 0, crownBaseY, 0.04, goldMat);
  addBox(head, 0.12, 0.12, 0.08, 0, crownBaseY + 0.02, 0.28, crystalMat);

  if (stage < 3) return undefined;

  // Stage 3: Royal 3D Minecraft Crown + Radiant Orbiting Elemental Crystals!
  const crownProngOffsets: Array<[number, number, number]> = [
    [-0.18, 0.11, 0.18],
    [0, 0.17, 0.2],
    [0.18, 0.11, 0.18],
    [-0.18, 0.1, -0.14],
    [0.18, 0.1, -0.14],
  ];
  crownProngOffsets.forEach(([px, ph, pz]) => {
    addBox(head, 0.09, ph, 0.09, px, crownBaseY + 0.04 + ph / 2, pz, goldMat);
  });
  addBox(head, 0.11, 0.14, 0.09, 0, crownBaseY + 0.12, 0.25, accentGlowMat);

  // Orbiting Stage-3 Elemental Runes!
  const evoOrbitGroup = new THREE.Group();
  evoOrbitGroup.position.set(0, isQuadrupedOrLow ? 0.65 : 0.85, 0);
  for (let i = 0; i < 4; i += 1) {
    const angle = (i * Math.PI) / 2;
    const gem = addBox(
      evoOrbitGroup,
      0.13,
      0.13,
      0.13,
      Math.cos(angle) * 0.68,
      (i % 2 === 0 ? 0.12 : -0.08),
      Math.sin(angle) * 0.68,
      i % 2 === 0 ? crystalMat : goldMat,
      false
    );
    gem.rotation.set(0.5, angle, 0.5);
  }
  root.add(evoOrbitGroup);
  return evoOrbitGroup;
}

export function buildVoxelPet(petId: PetId, evolutionStage: 1 | 2 | 3 = 1): VoxelPetRig {
  const effectiveId: PetId = petId === 'none' ? 'bee' : petId;
  const petDef = getPetById(effectiveId);
  const combat = petDef.combat;
  const root = new THREE.Group();
  const head = new THREE.Group();
  const hitMaterials: THREE.MeshStandardMaterial[] = [];
  const weaponGroup = buildVoxelWeapon(combat.weaponKind, combat.colorHex, combat.secondaryHex);
  const evoScaleMult = evolutionStage === 3 ? 1.15 : evolutionStage === 2 ? 1.07 : 1.0;

  if (effectiveId === 'bee') {
    // Iconic blocky Minecraft Honey Bee (Starter Good Monster — Brummi!)
    const yellowMat = makeMat('#e8b525', { roughness: 0.62, pixelNoise: true });
    const stripeMat = makeMat('#241c14', { roughness: 0.72 });
    const eyeMat = makeMat('#1d1814', { roughness: 0.3 });
    const eyeShineMat = makeMat('#7dd3fc', { emissive: '#38bdf8', emissiveIntensity: 0.5 });
    const wingMat = makeMat('#e0f4ff', {
      roughness: 0.25,
      transparent: true,
      opacity: 0.74,
    });
    hitMaterials.push(yellowMat, stripeMat);

    // Plump striped voxel bee body
    addBox(root, 0.48, 0.46, 0.64, 0, 0.72, 0, yellowMat);
    addBox(root, 0.5, 0.47, 0.11, 0, 0.72, 0.06, stripeMat);
    addBox(root, 0.5, 0.47, 0.11, 0, 0.72, -0.14, stripeMat);
    addBox(root, 0.49, 0.46, 0.1, 0, 0.72, -0.3, stripeMat);
    // Cute tiny legs underneath
    [-0.14, 0.14].forEach((lx) => {
      [-0.16, 0, 0.16].forEach((lz) => {
        addBox(root, 0.06, 0.12, 0.06, lx, 0.44, lz, stripeMat);
      });
    });

    // Face & Antennae attached to head group
    head.position.set(0, 0.72, 0.32);
    addBox(head, 0.11, 0.16, 0.04, -0.14, 0.02, 0.01, eyeMat);
    addBox(head, 0.11, 0.16, 0.04, 0.14, 0.02, 0.01, eyeMat);
    addBox(head, 0.05, 0.07, 0.05, -0.14, 0.05, 0.015, eyeShineMat);
    addBox(head, 0.05, 0.07, 0.05, 0.14, 0.05, 0.015, eyeShineMat);
    // Antennae
    addBox(head, 0.04, 0.12, 0.14, -0.1, 0.16, 0.08, stripeMat);
    addBox(head, 0.04, 0.12, 0.14, 0.1, 0.16, 0.08, stripeMat);
    root.add(head);

    // Flapping translucent Minecraft bee wings
    const leftWing = new THREE.Group();
    leftWing.position.set(-0.18, 0.96, 0.02);
    addBox(leftWing, 0.44, 0.04, 0.28, -0.2, 0.02, 0, wingMat, false);
    root.add(leftWing);

    const rightWing = new THREE.Group();
    rightWing.position.set(0.18, 0.96, 0.02);
    addBox(rightWing, 0.44, 0.04, 0.28, 0.2, 0.02, 0, wingMat, false);
    root.add(rightWing);

    weaponGroup.position.set(0.34, 0.72, 0.24);
    weaponGroup.scale.setScalar(0.72);
    root.add(weaponGroup);

    const evoOrbitGroup = attachEvolutionUpgrades(root, head, weaponGroup, combat.colorHex, combat.secondaryHex, evolutionStage, false);
    root.scale.setScalar(1.48 * evoScaleMult);
    return { root, head, hitMaterials, weaponGroup, leftWing, rightWing, evoOrbitGroup, hovers: true };
  }

  if (effectiveId === 'allay') {
    // Enchanted glowing Minecraft Allay (Licht-Allay Flitzi!)
    const bodyMat = makeMat('#48d2eb', {
      roughness: 0.32,
      emissive: '#0284c7',
      emissiveIntensity: 0.34,
    });
    const trimMat = makeMat('#2aa8e0', {
      roughness: 0.32,
      emissive: '#0369a1',
      emissiveIntensity: 0.3,
    });
    const eyeMat = makeMat('#ffffff', { emissive: '#e0f2fe', emissiveIntensity: 0.85 });
    const wingMat = makeMat('#bae6fd', {
      roughness: 0.2,
      emissive: '#38bdf8',
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.78,
    });
    hitMaterials.push(bodyMat, trimMat);

    // Floating tunic body + outstretched mini arms
    addBox(root, 0.28, 0.36, 0.22, 0, 0.72, 0, trimMat);
    addBox(root, 0.1, 0.24, 0.1, -0.2, 0.78, 0.12, bodyMat).rotation.x = -0.65;
    addBox(root, 0.1, 0.24, 0.1, 0.2, 0.78, 0.12, bodyMat).rotation.x = -0.65;

    // Glowing Allay Head
    head.position.set(0, 0.94, 0);
    addBox(head, 0.38, 0.38, 0.38, 0, 0.19, 0, bodyMat);
    addBox(head, 0.08, 0.14, 0.04, -0.1, 0.19, 0.2, eyeMat);
    addBox(head, 0.08, 0.14, 0.04, 0.1, 0.19, 0.2, eyeMat);
    root.add(head);

    // Glowing Fairy Wings
    const leftWing = new THREE.Group();
    leftWing.position.set(-0.12, 0.84, -0.12);
    addBox(leftWing, 0.42, 0.28, 0.05, -0.2, 0.04, -0.04, wingMat, false);
    root.add(leftWing);

    const rightWing = new THREE.Group();
    rightWing.position.set(0.12, 0.84, -0.12);
    addBox(rightWing, 0.42, 0.28, 0.05, 0.2, 0.04, -0.04, wingMat, false);
    root.add(rightWing);

    weaponGroup.position.set(0.32, 0.78, 0.22);
    weaponGroup.scale.setScalar(0.72);
    root.add(weaponGroup);

    const evoOrbitGroup = attachEvolutionUpgrades(root, head, weaponGroup, combat.colorHex, combat.secondaryHex, evolutionStage, false);
    root.scale.setScalar(1.45 * evoScaleMult);
    return { root, head, hitMaterials, weaponGroup, leftWing, rightWing, evoOrbitGroup, hovers: true };
  }

  if (effectiveId === 'emerald_parrot') {
    const bodyMat = makeMat('#27b547', { roughness: 0.65, pixelNoise: true });
    const wingMat = makeMat('#f2be24', { roughness: 0.6 });
    const crestMat = makeMat('#dc3b3b', { roughness: 0.6 });
    const beakMat = makeMat('#24201f', { roughness: 0.5 });
    hitMaterials.push(bodyMat, wingMat);

    addBox(root, 0.36, 0.48, 0.36, 0, 0.75, 0, bodyMat);
    head.position.set(0, 1.0, 0.04);
    addBox(head, 0.34, 0.32, 0.34, 0, 0.14, 0, bodyMat);
    addBox(head, 0.12, 0.16, 0.22, 0, 0.34, 0.02, crestMat);
    addBox(head, 0.14, 0.14, 0.14, 0, 0.1, 0.2, beakMat);
    addBox(head, 0.07, 0.07, 0.05, -0.14, 0.17, 0.16, makeMat('#111827'));
    addBox(head, 0.07, 0.07, 0.05, 0.14, 0.17, 0.16, makeMat('#111827'));
    root.add(head);

    const leftWing = new THREE.Group();
    leftWing.position.set(-0.2, 0.88, 0);
    addBox(leftWing, 0.1, 0.34, 0.32, -0.05, -0.12, 0, wingMat);
    root.add(leftWing);

    const rightWing = new THREE.Group();
    rightWing.position.set(0.2, 0.88, 0);
    addBox(rightWing, 0.1, 0.34, 0.32, 0.05, -0.12, 0, wingMat);
    root.add(rightWing);

    const tail = new THREE.Group();
    tail.position.set(0, 0.54, -0.18);
    addBox(tail, 0.18, 0.3, 0.08, 0, -0.12, -0.06, makeMat('#2563eb'));
    root.add(tail);

    weaponGroup.position.set(0.34, 0.74, 0.22);
    weaponGroup.scale.setScalar(0.74);
    root.add(weaponGroup);

    const evoOrbitGroup = attachEvolutionUpgrades(root, head, weaponGroup, combat.colorHex, combat.secondaryHex, evolutionStage, false);
    root.scale.setScalar(1.42 * evoScaleMult);
    return { root, head, hitMaterials, weaponGroup, tail, leftWing, rightWing, evoOrbitGroup, hovers: true };
  }

  if (effectiveId === 'mini_golem') {
    const ironMat = makeMat('#c4ced9', { metalness: 0.48, roughness: 0.44, pixelNoise: true });
    const vineMat = makeMat('#2f943e', { roughness: 0.8 });
    const eyeMat = makeMat('#ef4444', { emissive: '#ef4444', emissiveIntensity: 0.45 });
    hitMaterials.push(ironMat, vineMat);
    // Legs
    addBox(root, 0.22, 0.38, 0.24, -0.16, 0.19, 0, ironMat);
    addBox(root, 0.22, 0.38, 0.24, 0.16, 0.19, 0, ironMat);
    // Broad Torso + Vine
    addBox(root, 0.68, 0.52, 0.42, 0, 0.64, 0, ironMat);
    addBox(root, 0.22, 0.26, 0.44, 0.16, 0.66, 0, vineMat);
    // Arms + tiny red poppy
    addBox(root, 0.18, 0.64, 0.2, -0.44, 0.54, 0, ironMat);
    addBox(root, 0.18, 0.64, 0.2, 0.44, 0.54, 0.08, ironMat);
    addBox(root, 0.06, 0.18, 0.06, 0.44, 0.32, 0.26, vineMat);
    addBox(root, 0.12, 0.12, 0.12, 0.44, 0.42, 0.26, makeMat('#ef4444'));
    // Head
    head.position.set(0, 0.9, 0.04);
    addBox(head, 0.4, 0.42, 0.4, 0, 0.21, 0, ironMat);
    addBox(head, 0.1, 0.16, 0.1, 0, 0.14, 0.22, ironMat);
    addBox(head, 0.08, 0.06, 0.04, -0.1, 0.24, 0.2, eyeMat);
    addBox(head, 0.08, 0.06, 0.04, 0.1, 0.24, 0.2, eyeMat);
    root.add(head);

    weaponGroup.position.set(0.48, 0.48, 0.28);
    weaponGroup.scale.setScalar(0.95);
    root.add(weaponGroup);

    const evoOrbitGroup = attachEvolutionUpgrades(root, head, weaponGroup, combat.colorHex, combat.secondaryHex, evolutionStage, false);
    root.scale.setScalar(1.48 * evoScaleMult);
    return { root, head, hitMaterials, weaponGroup, evoOrbitGroup };
  }

  if (effectiveId === 'axolotl') {
    const pinkMat = makeMat('#f28ab8', { roughness: 0.46, pixelNoise: true });
    const gillMat = makeMat('#e62e7c', { roughness: 0.4, emissive: '#db2777', emissiveIntensity: 0.16 });
    const bellyMat = makeMat('#f7c6db', { roughness: 0.5 });
    hitMaterials.push(pinkMat, gillMat);

    addBox(root, 0.48, 0.28, 0.72, 0, 0.28, 0, pinkMat);
    addBox(root, 0.42, 0.08, 0.62, 0, 0.14, 0, bellyMat);
    // 4 cute little feet
    addBox(root, 0.12, 0.14, 0.14, -0.22, 0.07, 0.2, pinkMat);
    addBox(root, 0.12, 0.14, 0.14, 0.22, 0.07, 0.2, pinkMat);
    addBox(root, 0.12, 0.14, 0.14, -0.22, 0.07, -0.2, pinkMat);
    addBox(root, 0.12, 0.14, 0.14, 0.22, 0.07, -0.2, pinkMat);
    // Head + Frilly Gills
    head.position.set(0, 0.34, 0.42);
    addBox(head, 0.52, 0.34, 0.42, 0, 0.06, 0.12, pinkMat);
    addBox(head, 0.18, 0.24, 0.06, -0.34, 0.08, 0.08, gillMat);
    addBox(head, 0.18, 0.24, 0.06, 0.34, 0.08, 0.08, gillMat);
    addBox(head, 0.34, 0.14, 0.06, 0, 0.28, 0.08, gillMat);
    addBox(head, 0.08, 0.08, 0.05, -0.14, 0.08, 0.33, makeMat('#1f1224'));
    addBox(head, 0.08, 0.08, 0.05, 0.14, 0.08, 0.33, makeMat('#1f1224'));
    root.add(head);

    const tail = new THREE.Group();
    tail.position.set(0, 0.28, -0.36);
    addBox(tail, 0.12, 0.26, 0.52, 0, 0.02, -0.24, gillMat);
    root.add(tail);

    weaponGroup.position.set(0.36, 0.44, 0.34);
    weaponGroup.scale.setScalar(0.7);
    root.add(weaponGroup);

    const evoOrbitGroup = attachEvolutionUpgrades(root, head, weaponGroup, combat.colorHex, combat.secondaryHex, evolutionStage, true);
    root.scale.setScalar(1.62 * evoScaleMult);
    return { root, head, hitMaterials, weaponGroup, tail, evoOrbitGroup };
  }

  if (effectiveId === 'turtle') {
    const shellMat = makeMat('#268a52', { roughness: 0.62, pixelNoise: true });
    const shellRimMat = makeMat('#175734', { roughness: 0.7 });
    const skinMat = makeMat('#5dc984', { roughness: 0.68, pixelNoise: true });
    const coralMat = makeMat('#f97316', { emissive: '#ea580c', emissiveIntensity: 0.25, roughness: 0.45 });
    hitMaterials.push(shellMat, skinMat);

    // 4 sturdy turtle flippers grounded at y = 0
    addBox(root, 0.2, 0.14, 0.26, -0.34, 0.07, 0.24, skinMat);
    addBox(root, 0.2, 0.14, 0.26, 0.34, 0.07, 0.24, skinMat);
    addBox(root, 0.18, 0.14, 0.24, -0.32, 0.07, -0.24, skinMat);
    addBox(root, 0.18, 0.14, 0.24, 0.32, 0.07, -0.24, skinMat);

    // Layered Minecraft Turtle Shell + Coral crest
    addBox(root, 0.72, 0.24, 0.78, 0, 0.24, 0, shellRimMat);
    addBox(root, 0.58, 0.22, 0.64, 0, 0.4, 0, shellMat);
    addBox(root, 0.34, 0.12, 0.4, 0, 0.52, -0.02, coralMat);

    // Friendly Head
    head.position.set(0, 0.28, 0.46);
    addBox(head, 0.36, 0.3, 0.34, 0, 0.08, 0.12, skinMat);
    addBox(head, 0.07, 0.08, 0.04, -0.11, 0.12, 0.29, makeMat('#111827'));
    addBox(head, 0.07, 0.08, 0.04, 0.11, 0.12, 0.29, makeMat('#111827'));
    addBox(head, 0.18, 0.04, 0.04, 0, 0.02, 0.29, makeMat('#14532d'));
    root.add(head);

    const tail = new THREE.Group();
    tail.position.set(0, 0.2, -0.4);
    addBox(tail, 0.12, 0.1, 0.18, 0, 0, -0.08, skinMat);
    root.add(tail);

    weaponGroup.position.set(0.46, 0.38, 0.34);
    weaponGroup.scale.setScalar(0.84);
    root.add(weaponGroup);

    const evoOrbitGroup = attachEvolutionUpgrades(root, head, weaponGroup, combat.colorHex, combat.secondaryHex, evolutionStage, true);
    root.scale.setScalar(1.58 * evoScaleMult);
    return { root, head, hitMaterials, weaponGroup, tail, evoOrbitGroup };
  }

  if (effectiveId === 'flame_owl') {
    const bodyMat = makeMat('#ea580c', { roughness: 0.65, pixelNoise: true });
    const bellyMat = makeMat('#fed7aa', { roughness: 0.72 });
    const wingMat = makeMat('#c2410c', { roughness: 0.58, emissive: '#9a3412', emissiveIntensity: 0.18 });
    const goldMat = makeMat('#facc15', { emissive: '#eab308', emissiveIntensity: 0.42, roughness: 0.3 });
    hitMaterials.push(bodyMat, wingMat);

    // Little talons
    addBox(root, 0.1, 0.22, 0.12, -0.13, 0.11, 0.02, goldMat);
    addBox(root, 0.1, 0.22, 0.12, 0.13, 0.11, 0.02, goldMat);
    // Round Owl Torso
    addBox(root, 0.52, 0.54, 0.46, 0, 0.48, 0, bodyMat);
    addBox(root, 0.34, 0.38, 0.1, 0, 0.46, 0.21, bellyMat);
    // Head + Owl Ear Tufts + Glowing Eyes + Beak
    head.position.set(0, 0.78, 0.02);
    addBox(head, 0.48, 0.42, 0.44, 0, 0.18, 0, bodyMat);
    addBox(head, 0.14, 0.18, 0.12, -0.2, 0.44, 0, goldMat);
    addBox(head, 0.14, 0.18, 0.12, 0.2, 0.44, 0, goldMat);
    // Large golden owl eyes
    addBox(head, 0.14, 0.14, 0.05, -0.12, 0.2, 0.22, goldMat);
    addBox(head, 0.14, 0.14, 0.05, 0.12, 0.2, 0.22, goldMat);
    addBox(head, 0.06, 0.07, 0.06, -0.12, 0.2, 0.24, makeMat('#1f1208'));
    addBox(head, 0.06, 0.07, 0.06, 0.12, 0.2, 0.24, makeMat('#1f1208'));
    addBox(head, 0.1, 0.1, 0.14, 0, 0.1, 0.26, makeMat('#f59e0b'));
    root.add(head);

    const leftWing = new THREE.Group();
    leftWing.position.set(-0.28, 0.66, 0);
    addBox(leftWing, 0.12, 0.44, 0.38, -0.06, -0.14, 0, wingMat);
    addBox(leftWing, 0.13, 0.12, 0.34, -0.06, -0.34, -0.02, goldMat);
    root.add(leftWing);

    const rightWing = new THREE.Group();
    rightWing.position.set(0.28, 0.66, 0);
    addBox(rightWing, 0.12, 0.44, 0.38, 0.06, -0.14, 0, wingMat);
    addBox(rightWing, 0.13, 0.12, 0.34, 0.06, -0.34, -0.02, goldMat);
    root.add(rightWing);

    const tail = new THREE.Group();
    tail.position.set(0, 0.34, -0.22);
    addBox(tail, 0.28, 0.24, 0.1, 0, -0.06, -0.08, goldMat);
    root.add(tail);

    weaponGroup.position.set(0.42, 0.56, 0.24);
    weaponGroup.scale.setScalar(0.8);
    root.add(weaponGroup);

    const evoOrbitGroup = attachEvolutionUpgrades(root, head, weaponGroup, combat.colorHex, combat.secondaryHex, evolutionStage, false);
    root.scale.setScalar(1.42 * evoScaleMult);
    return { root, head, hitMaterials, weaponGroup, tail, leftWing, rightWing, evoOrbitGroup, hovers: true };
  }

  if (effectiveId === 'crystal_deer') {
    const coatMat = makeMat('#bae6fd', { roughness: 0.5, pixelNoise: true });
    const chestMat = makeMat('#f0f9ff', { roughness: 0.45 });
    const crystalMat = makeMat('#22d3ee', { emissive: '#06b6d4', emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.3 });
    const violetGemMat = makeMat('#a78bfa', { emissive: '#7c3aed', emissiveIntensity: 0.45, roughness: 0.25 });
    hitMaterials.push(coatMat, crystalMat);

    // 4 slender crystal-hooved legs
    const legPos: Array<[number, number]> = [
      [-0.16, 0.26],
      [0.16, 0.26],
      [-0.16, -0.24],
      [0.16, -0.24],
    ];
    legPos.forEach(([lx, lz]) => {
      addBox(root, 0.11, 0.46, 0.11, lx, 0.23, lz, coatMat);
      addBox(root, 0.12, 0.1, 0.12, lx, 0.05, lz, crystalMat);
    });

    // Graceful Body & Neck
    addBox(root, 0.44, 0.34, 0.72, 0, 0.58, 0, coatMat);
    addBox(root, 0.32, 0.14, 0.5, 0, 0.44, 0.06, chestMat);
    addBox(root, 0.22, 0.36, 0.22, 0, 0.84, 0.28, coatMat);
    addBox(root, 0.14, 0.14, 0.08, 0, 0.74, 0.4, violetGemMat);

    // Head + Glowing Crystal Antlers!
    head.position.set(0, 1.0, 0.34);
    addBox(head, 0.36, 0.32, 0.42, 0, 0.12, 0.08, coatMat);
    addBox(head, 0.2, 0.16, 0.2, 0, 0.05, 0.34, chestMat);
    addBox(head, 0.08, 0.08, 0.05, -0.11, 0.16, 0.29, violetGemMat);
    addBox(head, 0.08, 0.08, 0.05, 0.11, 0.16, 0.29, violetGemMat);
    // Branching Left & Right Crystal Antlers
    addBox(head, 0.07, 0.34, 0.07, -0.15, 0.42, 0.02, crystalMat);
    addBox(head, 0.18, 0.07, 0.07, -0.24, 0.48, 0.02, crystalMat);
    addBox(head, 0.07, 0.22, 0.07, -0.32, 0.58, 0.02, violetGemMat);
    addBox(head, 0.07, 0.34, 0.07, 0.15, 0.42, 0.02, crystalMat);
    addBox(head, 0.18, 0.07, 0.07, 0.24, 0.48, 0.02, crystalMat);
    addBox(head, 0.07, 0.22, 0.07, 0.32, 0.58, 0.02, violetGemMat);
    root.add(head);

    const tail = new THREE.Group();
    tail.position.set(0, 0.66, -0.36);
    addBox(tail, 0.12, 0.16, 0.2, 0, 0.04, -0.08, chestMat);
    root.add(tail);

    weaponGroup.position.set(0.38, 0.72, 0.32);
    weaponGroup.scale.setScalar(0.8);
    root.add(weaponGroup);

    const evoOrbitGroup = attachEvolutionUpgrades(root, head, weaponGroup, combat.colorHex, combat.secondaryHex, evolutionStage, true);
    root.scale.setScalar(1.36 * evoScaleMult);
    return { root, head, hitMaterials, weaponGroup, tail, evoOrbitGroup };
  }

  if (effectiveId === 'phoenix_dragon') {
    const scaleMat = makeMat('#dc2626', { roughness: 0.48, pixelNoise: true });
    const bellyMat = makeMat('#fde68a', { roughness: 0.52 });
    const goldMat = makeMat('#fbbf24', { emissive: '#d97706', emissiveIntensity: 0.38, metalness: 0.55, roughness: 0.28 });
    const fireEyeMat = makeMat('#fef08a', { emissive: '#facc15', emissiveIntensity: 0.95 });
    hitMaterials.push(scaleMat, goldMat);

    // Dragon Body + Golden Belly Plates
    addBox(root, 0.48, 0.4, 0.72, 0, 0.58, 0, scaleMat);
    addBox(root, 0.34, 0.12, 0.6, 0, 0.38, 0.02, bellyMat);
    // Dorsal Golden Spines
    addBox(root, 0.08, 0.14, 0.12, 0, 0.82, 0.14, goldMat);
    addBox(root, 0.08, 0.16, 0.12, 0, 0.84, -0.04, goldMat);
    addBox(root, 0.08, 0.12, 0.12, 0, 0.8, -0.22, goldMat);
    // 4 Dragon Claws
    addBox(root, 0.14, 0.24, 0.16, -0.2, 0.26, 0.22, scaleMat);
    addBox(root, 0.14, 0.24, 0.16, 0.2, 0.26, 0.22, scaleMat);
    addBox(root, 0.14, 0.24, 0.16, -0.2, 0.26, -0.22, scaleMat);
    addBox(root, 0.14, 0.24, 0.16, 0.2, 0.26, -0.22, scaleMat);

    // Neck & Snouted Dragon Head + Golden Horns
    head.position.set(0, 0.8, 0.38);
    addBox(head, 0.42, 0.36, 0.42, 0, 0.12, 0.06, scaleMat);
    addBox(head, 0.28, 0.22, 0.28, 0, 0.06, 0.36, scaleMat);
    addBox(head, 0.09, 0.08, 0.05, -0.14, 0.16, 0.27, fireEyeMat);
    addBox(head, 0.09, 0.08, 0.05, 0.14, 0.16, 0.27, fireEyeMat);
    // Swept-back Golden Phoenix Horns
    addBox(head, 0.08, 0.22, 0.12, -0.15, 0.36, -0.08, goldMat);
    addBox(head, 0.08, 0.22, 0.12, 0.15, 0.36, -0.08, goldMat);
    root.add(head);

    // Sweeping Phoenix-Dragon Wings
    const leftWing = new THREE.Group();
    leftWing.position.set(-0.24, 0.72, 0.02);
    addBox(leftWing, 0.62, 0.08, 0.42, -0.32, 0.06, -0.04, scaleMat);
    addBox(leftWing, 0.26, 0.09, 0.36, -0.58, 0.08, -0.06, goldMat);
    root.add(leftWing);

    const rightWing = new THREE.Group();
    rightWing.position.set(0.24, 0.72, 0.02);
    addBox(rightWing, 0.62, 0.08, 0.42, 0.32, 0.06, -0.04, scaleMat);
    addBox(rightWing, 0.26, 0.09, 0.36, 0.58, 0.08, -0.06, goldMat);
    root.add(rightWing);

    // Blazing Tail
    const tail = new THREE.Group();
    tail.position.set(0, 0.56, -0.36);
    addBox(tail, 0.16, 0.16, 0.44, 0, 0, -0.2, scaleMat);
    addBox(tail, 0.22, 0.22, 0.22, 0, 0.04, -0.46, goldMat);
    root.add(tail);

    weaponGroup.position.set(0.42, 0.64, 0.36);
    weaponGroup.scale.setScalar(0.82);
    root.add(weaponGroup);

    const evoOrbitGroup = attachEvolutionUpgrades(root, head, weaponGroup, combat.colorHex, combat.secondaryHex, evolutionStage, true);
    root.scale.setScalar(1.38 * evoScaleMult);
    return { root, head, hitMaterials, weaponGroup, tail, leftWing, rightWing, evoOrbitGroup, hovers: true };
  }

  // Quadruped Good Battle Monsters: Snow Fox (Flocke), Ender Cat (Luna), & Knight Wolf (Bello)
  const palette =
    effectiveId === 'ender_cat'
      ? {
          fur: '#22192e',
          belly: '#342647',
          ear: '#5b21b6',
          collar: '#a855f7',
          eye: '#e879f9',
          glow: '#c084fc',
        }
      : effectiveId === 'wolf_knight'
        ? {
            fur: '#cbd5e1',
            belly: '#e2e8f0',
            ear: '#475569',
            collar: '#2563eb',
            eye: '#38bdf8',
            glow: '#0284c7',
          }
        : {
            fur: '#dceaf7',
            belly: '#b8dbf5',
            ear: '#55b8f0',
            collar: '#0284c7',
            eye: '#0f172a',
            glow: '#000000',
          };

  const furMat = makeMat(palette.fur, { roughness: 0.78, pixelNoise: true });
  const bellyMat = makeMat(palette.belly, { roughness: 0.8 });
  const earMat = makeMat(palette.ear, { roughness: 0.75 });
  const collarMat = makeMat(palette.collar, { roughness: 0.5 });
  const eyeMat = makeMat(palette.eye, {
    emissive: palette.glow,
    emissiveIntensity: palette.glow !== '#000000' ? 0.8 : 0,
  });
  hitMaterials.push(furMat, bellyMat);

  // 4 Legs grounded at y = 0
  const legPos: Array<[number, number]> = [
    [-0.16, 0.24],
    [0.16, 0.24],
    [-0.16, -0.22],
    [0.16, -0.22],
  ];
  legPos.forEach(([lx, lz]) => {
    addBox(root, 0.14, 0.34, 0.14, lx, 0.17, lz, furMat);
  });

  // Body + Collar
  addBox(root, 0.48, 0.38, 0.68, 0, 0.46, 0, furMat);
  addBox(root, 0.36, 0.1, 0.52, 0, 0.28, 0, bellyMat);
  addBox(root, 0.52, 0.1, 0.14, 0, 0.54, 0.3, collarMat);
  addBox(root, 0.1, 0.1, 0.06, 0, 0.48, 0.38, makeMat('#ffd046', { metalness: 0.8, roughness: 0.2 }));

  // Head + Snout + Ears
  head.position.set(0, 0.68, 0.36);
  addBox(head, 0.48, 0.44, 0.44, 0, 0.14, 0.08, furMat);
  addBox(head, 0.24, 0.16, 0.22, 0, 0.04, 0.34, bellyMat);
  addBox(head, 0.1, 0.07, 0.06, 0, 0.1, 0.45, makeMat('#241c18'));
  // Eyes
  addBox(head, 0.09, 0.09, 0.05, -0.13, 0.18, 0.3, eyeMat);
  addBox(head, 0.09, 0.09, 0.05, 0.13, 0.18, 0.3, eyeMat);
  // Pointed Fox / Cat Ears
  addBox(head, 0.14, 0.22, 0.12, -0.18, 0.44, 0.04, earMat);
  addBox(head, 0.14, 0.22, 0.12, 0.18, 0.44, 0.04, earMat);
  root.add(head);

  // Fluffy Tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.54, -0.34);
  addBox(tail, 0.16, 0.16, 0.44, 0, 0.06, -0.18, effectiveId === 'ice_fox' ? bellyMat : furMat);
  tail.rotation.x = 0.45;
  root.add(tail);

  if (effectiveId === 'ice_fox') {
    weaponGroup.position.set(0.38, 0.94, 0.26);
    weaponGroup.scale.setScalar(0.78);
  } else {
    weaponGroup.position.set(0.36, 0.62, 0.34);
    weaponGroup.scale.setScalar(0.84);
  }
  root.add(weaponGroup);

  const evoOrbitGroup = attachEvolutionUpgrades(root, head, weaponGroup, combat.colorHex, combat.secondaryHex, evolutionStage, true);
  root.scale.setScalar(1.48 * evoScaleMult);
  return { root, head, hitMaterials, weaponGroup, tail, evoOrbitGroup };
}

// =============================================================================
// 3. 3D BIOME-MATCHED MINECRAFT MOBS BUILDER (11 Mobs!)
// =============================================================================
export interface VoxelMobRig {
  root: THREE.Group;
  hitMaterials: THREE.MeshStandardMaterial[];
  weaponGroup?: THREE.Group;
  orbitGroup?: THREE.Group;
  leftWing?: THREE.Group;
  rightWing?: THREE.Group;
  hovers?: boolean;
  bounces?: boolean;
}

export function buildVoxelMob(mobId: BossMobId, isBoss = false): VoxelMobRig {
  const root = new THREE.Group();
  const hitMaterials: THREE.MeshStandardMaterial[] = [];
  const scale = isBoss ? 1.18 : 1.0;
  const combat = getMobCombatProfile(mobId);
  const weaponGroup = buildVoxelWeapon(combat.weaponKind, combat.colorHex, combat.secondaryHex);

  if (mobId === 'slime') {
    const outerMat = makeMat('#72e65e', {
      roughness: 0.25,
      transparent: true,
      opacity: 0.65,
    });
    const coreMat = makeMat('#3ea830', { roughness: 0.55, pixelNoise: true });
    const eyeMat = makeMat('#1a3316', { roughness: 0.4 });
    hitMaterials.push(coreMat, outerMat);

    addBox(root, 1.15, 1.15, 1.15, 0, 0.58, 0, outerMat);
    addBox(root, 0.82, 0.82, 0.82, 0, 0.58, 0, coreMat);
    addBox(root, 0.2, 0.2, 0.08, -0.24, 0.72, 0.42, eyeMat);
    addBox(root, 0.2, 0.2, 0.08, 0.24, 0.72, 0.42, eyeMat);
    addBox(root, 0.14, 0.12, 0.08, 0, 0.46, 0.42, eyeMat);
    weaponGroup.position.set(0.74, 0.72, 0.28);
    weaponGroup.scale.setScalar(0.88);
    root.add(weaponGroup);
    root.scale.setScalar(scale);
    return { root, hitMaterials, weaponGroup, bounces: true };
  }

  if (mobId === 'creeper') {
    const bodyMat = makeMat('#47b83c', { roughness: 0.78, pixelNoise: true });
    const darkFace = makeMat('#121612', { roughness: 0.6 });
    hitMaterials.push(bodyMat);

    // 4 Creeper Feet
    addBox(root, 0.28, 0.42, 0.28, -0.18, 0.21, 0.2, bodyMat);
    addBox(root, 0.28, 0.42, 0.28, 0.18, 0.21, 0.2, bodyMat);
    addBox(root, 0.28, 0.42, 0.28, -0.18, 0.21, -0.2, bodyMat);
    addBox(root, 0.28, 0.42, 0.28, 0.18, 0.21, -0.2, bodyMat);
    // Tall Torso
    addBox(root, 0.54, 0.9, 0.36, 0, 0.87, 0, bodyMat);
    // Iconic Creeper Head
    addBox(root, 0.64, 0.64, 0.64, 0, 1.64, 0, bodyMat);
    addBox(root, 0.14, 0.14, 0.05, -0.16, 1.72, 0.32, darkFace);
    addBox(root, 0.14, 0.14, 0.05, 0.16, 1.72, 0.32, darkFace);
    addBox(root, 0.16, 0.14, 0.05, 0, 1.56, 0.32, darkFace);
    addBox(root, 0.1, 0.22, 0.05, -0.13, 1.48, 0.32, darkFace);
    addBox(root, 0.1, 0.22, 0.05, 0.13, 1.48, 0.32, darkFace);
    weaponGroup.position.set(0.46, 1.05, 0.28);
    weaponGroup.scale.setScalar(0.95);
    root.add(weaponGroup);
    root.scale.setScalar(scale);
    return { root, hitMaterials, weaponGroup };
  }

  if (mobId === 'spider') {
    const bodyMat = makeMat('#2d2833', { roughness: 0.8, pixelNoise: true });
    const eyeMat = makeMat('#ef4444', { emissive: '#ef4444', emissiveIntensity: 0.7 });
    hitMaterials.push(bodyMat);

    // Abdomen + Thorax + Head
    addBox(root, 0.72, 0.48, 0.78, 0, 0.54, -0.42, bodyMat);
    addBox(root, 0.54, 0.4, 0.54, 0, 0.48, 0.22, bodyMat);
    // Glowing red spider eyes
    addBox(root, 0.1, 0.1, 0.05, -0.16, 0.54, 0.5, eyeMat);
    addBox(root, 0.1, 0.1, 0.05, 0.16, 0.54, 0.5, eyeMat);
    addBox(root, 0.08, 0.08, 0.05, -0.06, 0.48, 0.5, eyeMat);
    addBox(root, 0.08, 0.08, 0.05, 0.06, 0.48, 0.5, eyeMat);
    // 6 Angled Spider Legs
    [-0.3, 0, 0.3].forEach((zOff) => {
      const lLeg = addBox(root, 0.72, 0.12, 0.12, -0.58, 0.3, zOff, bodyMat);
      lLeg.rotation.z = 0.42;
      const rLeg = addBox(root, 0.72, 0.12, 0.12, 0.58, 0.3, zOff, bodyMat);
      rLeg.rotation.z = -0.42;
    });
    weaponGroup.position.set(0.48, 0.68, 0.42);
    weaponGroup.scale.setScalar(0.86);
    root.add(weaponGroup);
    root.scale.setScalar(scale);
    return { root, hitMaterials, weaponGroup };
  }

  if (mobId === 'blaze') {
    const headMat = makeMat('#f59e0b', {
      roughness: 0.4,
      emissive: '#f59e0b',
      emissiveIntensity: 0.35,
      pixelNoise: true,
    });
    const rodMat = makeMat('#fde047', {
      roughness: 0.3,
      emissive: '#f97316',
      emissiveIntensity: 0.6,
    });
    const eyeMat = makeMat('#fffbeb', { emissive: '#fef08a', emissiveIntensity: 0.9 });
    hitMaterials.push(headMat, rodMat);

    // Floating Blaze Head + Core Smoke Column
    addBox(root, 0.68, 0.68, 0.68, 0, 1.48, 0, headMat);
    addBox(root, 0.16, 0.12, 0.05, -0.16, 1.5, 0.34, eyeMat);
    addBox(root, 0.16, 0.12, 0.05, 0.16, 1.5, 0.34, eyeMat);
    addBox(root, 0.24, 0.72, 0.24, 0, 0.85, 0, makeMat('#78350f', { roughness: 0.9 }));

    // 4 Orbiting Blaze Rods!
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, 1.05, 0);
    [0, 1, 2, 3].forEach((i) => {
      const angle = (i / 4) * Math.PI * 2;
      addBox(
        orbitGroup,
        0.14,
        0.64,
        0.14,
        Math.cos(angle) * 0.68,
        i % 2 === 0 ? 0.12 : -0.12,
        Math.sin(angle) * 0.68,
        rodMat
      );
    });
    root.add(orbitGroup);
    weaponGroup.position.set(0.56, 1.42, 0.48);
    weaponGroup.scale.setScalar(0.9);
    root.add(weaponGroup);
    root.scale.setScalar(scale);
    return { root, hitMaterials, weaponGroup, orbitGroup, hovers: true };
  }

  if (mobId === 'guardian') {
    const bodyMat = makeMat('#2dd4bf', { roughness: 0.42, pixelNoise: true });
    const spikeMat = makeMat('#f97316', { roughness: 0.45, emissive: '#ea580c', emissiveIntensity: 0.2 });
    const eyeWhite = makeMat('#ffffff', { roughness: 0.25 });
    const eyeRed = makeMat('#dc2626', { emissive: '#ef4444', emissiveIntensity: 0.6 });
    hitMaterials.push(bodyMat, spikeMat);

    addBox(root, 0.96, 0.96, 0.96, 0, 1.12, 0, bodyMat);
    // Spikes on sides & top
    addBox(root, 0.16, 0.36, 0.16, 0, 1.72, 0, spikeMat);
    addBox(root, 0.36, 0.16, 0.16, -0.62, 1.12, 0, spikeMat);
    addBox(root, 0.36, 0.16, 0.16, 0.62, 1.12, 0, spikeMat);
    addBox(root, 0.28, 0.28, 0.5, 0, 1.12, -0.68, bodyMat);
    // Big Eye
    addBox(root, 0.46, 0.3, 0.06, 0, 1.14, 0.49, eyeWhite);
    addBox(root, 0.18, 0.24, 0.08, 0, 1.14, 0.51, eyeRed);
    weaponGroup.position.set(0.76, 1.08, 0.34);
    weaponGroup.scale.setScalar(0.94);
    root.add(weaponGroup);
    root.scale.setScalar(scale);
    return { root, hitMaterials, weaponGroup, hovers: true };
  }

  if (mobId === 'enderdragon') {
    const scaleMat = makeMat('#1e1a29', { roughness: 0.55, metalness: 0.25, pixelNoise: true });
    const spineMat = makeMat('#6b7280', { roughness: 0.45, metalness: 0.4 });
    const eyeMat = makeMat('#e879f9', { emissive: '#d946ef', emissiveIntensity: 0.9 });
    const wingMembrane = makeMat('#2e2542', { roughness: 0.7 });
    hitMaterials.push(scaleMat, wingMembrane);

    // Body + Tail + Neck + Horned Dragon Head
    addBox(root, 0.88, 0.66, 1.32, 0, 1.25, -0.15, scaleMat);
    addBox(root, 0.18, 0.24, 0.24, 0, 1.66, -0.45, spineMat);
    addBox(root, 0.18, 0.24, 0.24, 0, 1.66, 0.0, spineMat);
    addBox(root, 0.32, 0.32, 0.9, 0, 1.25, -1.1, scaleMat);
    // Head + Snout + Horns
    addBox(root, 0.68, 0.58, 0.74, 0, 1.65, 0.72, scaleMat);
    addBox(root, 0.48, 0.3, 0.48, 0, 1.52, 1.22, scaleMat);
    addBox(root, 0.12, 0.32, 0.12, -0.22, 2.04, 0.6, spineMat);
    addBox(root, 0.12, 0.32, 0.12, 0.22, 2.04, 0.6, spineMat);
    addBox(root, 0.18, 0.1, 0.06, -0.22, 1.72, 1.1, eyeMat);
    addBox(root, 0.18, 0.1, 0.06, 0.22, 1.72, 1.1, eyeMat);

    // Articulated Flapping Wings
    const leftWing = new THREE.Group();
    leftWing.position.set(-0.44, 1.48, -0.1);
    addBox(leftWing, 1.25, 0.08, 0.85, -0.62, 0, 0, wingMembrane);
    addBox(leftWing, 1.3, 0.12, 0.12, -0.65, 0.04, 0.38, spineMat);
    root.add(leftWing);

    const rightWing = new THREE.Group();
    rightWing.position.set(0.44, 1.48, -0.1);
    addBox(rightWing, 1.25, 0.08, 0.85, 0.62, 0, 0, wingMembrane);
    addBox(rightWing, 1.3, 0.12, 0.12, 0.65, 0.04, 0.38, spineMat);
    root.add(rightWing);

    weaponGroup.position.set(0.54, 1.56, 1.15);
    weaponGroup.scale.setScalar(0.95);
    root.add(weaponGroup);
    root.scale.setScalar(0.95 * scale);
    return { root, hitMaterials, weaponGroup, leftWing, rightWing, hovers: true };
  }

  if (mobId === 'enderman') {
    const bodyMat = makeMat('#15131c', { roughness: 0.65, pixelNoise: true });
    const eyeMat = makeMat('#e879f9', { emissive: '#c084fc', emissiveIntensity: 0.95 });
    const heldBlockMat = makeMat('#47a83c', { roughness: 0.8, pixelNoise: true });
    hitMaterials.push(bodyMat);

    // Tall skinny legs
    addBox(root, 0.16, 1.1, 0.16, -0.14, 0.55, 0, bodyMat);
    addBox(root, 0.16, 1.1, 0.16, 0.14, 0.55, 0, bodyMat);
    // Torso
    addBox(root, 0.52, 0.78, 0.26, 0, 1.48, 0, bodyMat);
    // Long arms holding a grass block!
    addBox(root, 0.14, 1.05, 0.14, -0.34, 1.35, 0.35, bodyMat).rotation.x = -0.8;
    addBox(root, 0.14, 1.05, 0.14, 0.34, 1.35, 0.35, bodyMat).rotation.x = -0.8;
    addBox(root, 0.38, 0.38, 0.38, 0, 1.1, 0.65, heldBlockMat);
    // Head + Glowing Eyes
    addBox(root, 0.56, 0.56, 0.56, 0, 2.15, 0, bodyMat);
    addBox(root, 0.18, 0.07, 0.04, -0.14, 2.14, 0.29, eyeMat);
    addBox(root, 0.18, 0.07, 0.04, 0.14, 2.14, 0.29, eyeMat);
    weaponGroup.position.set(0.5, 1.32, 0.62);
    weaponGroup.scale.setScalar(1.04);
    root.add(weaponGroup);
    root.scale.setScalar(0.92 * scale);
    return { root, hitMaterials, weaponGroup };
  }

  if (mobId === 'skeleton' || mobId === 'wither') {
    const isWither = mobId === 'wither';
    const boneMat = makeMat(isWither ? '#23202a' : '#e2e5df', { roughness: 0.72, pixelNoise: true });
    const eyeMat = makeMat(isWither ? '#f8fafc' : '#26292e', {
      emissive: isWither ? '#ffffff' : '#ef4444',
      emissiveIntensity: isWither ? 0.65 : 0.35,
    });
    hitMaterials.push(boneMat);

    // Thin skeletal legs
    addBox(root, 0.16, 0.72, 0.16, -0.16, 0.36, 0, boneMat);
    addBox(root, 0.16, 0.72, 0.16, 0.16, 0.36, 0, boneMat);
    // Ribcage Torso
    addBox(root, 0.54, 0.72, 0.26, 0, 1.08, 0, boneMat);
    // Arms + 3D Bow / Crossbow
    addBox(root, 0.14, 0.62, 0.14, -0.36, 1.24, 0.22, boneMat).rotation.x = -1.1;
    addBox(root, 0.14, 0.62, 0.14, 0.36, 1.24, 0.22, boneMat).rotation.x = -1.1;
    weaponGroup.position.set(0.38, 1.28, 0.62);
    weaponGroup.scale.setScalar(0.95);
    root.add(weaponGroup);
    // Skull + Gold mini-crown
    addBox(root, 0.58, 0.58, 0.58, 0, 1.74, 0, boneMat);
    addBox(root, 0.14, 0.1, 0.05, -0.14, 1.76, 0.3, eyeMat);
    addBox(root, 0.14, 0.1, 0.05, 0.14, 0.1 + 1.66, 0.3, eyeMat);
    addBox(root, 0.32, 0.08, 0.05, 0, 1.56, 0.3, makeMat('#1f2328'));
    if (isBoss) {
      addBox(root, 0.62, 0.12, 0.62, 0, 2.08, 0, makeMat('#ffd046', { metalness: 0.8, roughness: 0.2 }));
    }
    root.scale.setScalar(scale);
    return { root, hitMaterials, weaponGroup };
  }

  if (mobId === 'witch') {
    const cloakMat = makeMat('#3b1e54', { roughness: 0.82, pixelNoise: true });
    const skinMat = makeMat('#d8b292', { roughness: 0.78 });
    const hatBand = makeMat('#35c44e', { roughness: 0.5 });
    const potionMat = makeMat('#d946ef', { emissive: '#c026d3', emissiveIntensity: 0.6 });
    hitMaterials.push(cloakMat, skinMat);

    // Robe
    addBox(root, 0.68, 1.38, 0.44, 0, 0.69, 0, cloakMat);
    // Head + Villager Nose + Tall Hat
    addBox(root, 0.56, 0.62, 0.56, 0, 1.68, 0, skinMat);
    addBox(root, 0.14, 0.22, 0.18, 0, 1.56, 0.34, skinMat);
    addBox(root, 0.1, 0.09, 0.04, -0.14, 1.72, 0.29, makeMat('#1e1429'));
    addBox(root, 0.1, 0.09, 0.04, 0.14, 1.72, 0.29, makeMat('#1e1429'));
    // Pointed Witch Hat
    addBox(root, 0.86, 0.08, 0.86, 0, 2.02, 0, cloakMat);
    addBox(root, 0.56, 0.12, 0.56, 0, 2.12, 0, hatBand);
    addBox(root, 0.42, 0.32, 0.42, 0, 2.34, -0.04, cloakMat);
    addBox(root, 0.2, 0.24, 0.2, 0, 2.58, -0.1, cloakMat);
    // Glowing Potion + Magic Wand in hand
    addBox(root, 0.22, 0.26, 0.22, -0.44, 1.15, 0.34, potionMat);
    weaponGroup.position.set(0.48, 1.22, 0.42);
    weaponGroup.scale.setScalar(0.95);
    root.add(weaponGroup);
    root.scale.setScalar(scale);
    return { root, hitMaterials, weaponGroup };
  }

  // Default: Classic Minecraft Zombie!
  const skinMat = makeMat('#5a9445', { roughness: 0.8, pixelNoise: true });
  const shirtMat = makeMat('#1f8fa8', { roughness: 0.78, pixelNoise: true });
  const pantsMat = makeMat('#3b3c75', { roughness: 0.82 });
  const eyeMat = makeMat('#141c12', { roughness: 0.5 });
  hitMaterials.push(skinMat, shirtMat);

  addBox(root, 0.28, 0.72, 0.28, -0.16, 0.36, 0, pantsMat);
  addBox(root, 0.28, 0.72, 0.28, 0.16, 0.36, 0, pantsMat);
  addBox(root, 0.64, 0.74, 0.34, 0, 1.09, 0, shirtMat);
  // Outstretched Zombie Arms + Rust Sword!
  addBox(root, 0.22, 0.24, 0.68, -0.44, 1.32, 0.26, skinMat);
  addBox(root, 0.22, 0.24, 0.68, 0.44, 1.32, 0.26, skinMat);
  weaponGroup.position.set(0.46, 1.32, 0.62);
  weaponGroup.scale.setScalar(0.95);
  root.add(weaponGroup);
  // Zombie Head
  addBox(root, 0.62, 0.62, 0.62, 0, 1.77, 0, skinMat);
  addBox(root, 0.14, 0.1, 0.04, -0.14, 1.78, 0.32, eyeMat);
  addBox(root, 0.14, 0.1, 0.04, 0.14, 1.78, 0.32, eyeMat);
  root.scale.setScalar(scale);
  return { root, hitMaterials, weaponGroup };
}

// =============================================================================
// 4. BIOME- & SUBJECT-MATCHED 3D ARENA ENVIRONMENT BUILDER
// =============================================================================
export interface BiomeArenaScene {
  root: THREE.Group;
  skyHex: string;
  fogHex: string;
  keyLightHex: string;
  ambientHex: string;
  floatingProps: THREE.Object3D[];
}

export function buildBiomeArena(
  subjectId?: SubjectId,
  difficulty: DifficultyTier = 'easy'
): BiomeArenaScene {
  const root = new THREE.Group();
  const floatingProps: THREE.Object3D[] = [];

  // Choose rich dark-contrast atmospheric biome palette matching Wuschel's Dojo studio!
  let skyHex = '#171f2e';
  let fogHex = '#1d2738';
  let groundTop = '#448236';
  let groundSide = '#593f28';
  let accentBlock = '#4cd0ff';
  let keyLightHex = '#ffecd2';
  let ambientHex = '#7fa5cc';

  if (difficulty === 'medium') {
    skyHex = '#2e1110';
    fogHex = '#3f1714';
    groundTop = '#54201c';
    groundSide = '#2e100e';
    accentBlock = '#ff7b1c';
    keyLightHex = '#ffbe7b';
    ambientHex = '#c26946';
  } else if (difficulty === 'hard') {
    skyHex = '#140d24';
    fogHex = '#1e1238';
    groundTop = '#bdb686';
    groundSide = '#241a36';
    accentBlock = '#c084fc';
    keyLightHex = '#e4d0ff';
    ambientHex = '#886cd1';
  } else {
    // Easy (Oberwelt) — deep atmospheric twilight flavored by Subject!
    if (subjectId === 'mathe') {
      skyHex = '#152236';
      fogHex = '#1c2d45';
      groundTop = '#506173';
      groundSide = '#333f4d';
      accentBlock = '#4cd0ff';
    } else if (subjectId === 'deutsch') {
      skyHex = '#291e16';
      fogHex = '#38291d';
      groundTop = '#78522d';
      groundSide = '#4d3117';
      accentBlock = '#ffd046';
    } else if (subjectId === 'englisch') {
      skyHex = '#162638';
      fogHex = '#1d324a';
      groundTop = '#bda66c';
      groundSide = '#8c743f';
      accentBlock = '#e86f33';
    } else if (subjectId === 'religion') {
      skyHex = '#221836';
      fogHex = '#2e2047';
      groundTop = '#4a8c42';
      groundSide = '#543d2b';
      accentBlock = '#e879f9';
    }
  }

  // Main Ground Platform (stepped voxel blocks)
  const topMat = makeMat(groundTop, { roughness: 0.88, pixelNoise: true });
  const sideMat = makeMat(groundSide, { roughness: 0.92, pixelNoise: true });
  const accentMat = makeMat(accentBlock, {
    roughness: 0.3,
    metalness: 0.35,
    emissive: accentBlock,
    emissiveIntensity: 0.32,
  });

  // Ground deck: top surface exactly at y = 0!
  addBox(root, 12.5, 0.3, 6.2, 0, -0.15, 0, topMat, false);
  addBox(root, 12.2, 0.9, 5.9, 0, -0.75, 0, sideMat, false);

  // Arena Center Line & Corner Pillars tailored to Subject/Biome
  addBox(root, 0.16, 0.04, 4.4, 0, 0.02, 0, accentMat, false);

  const pillarX = [-4.6, 4.6];
  pillarX.forEach((px, idx) => {
    const baseH = difficulty === 'hard' ? 3.2 : 2.1;
    addBox(root, 0.85, baseH, 0.85, px, baseH / 2, -2.2, sideMat);
    addBox(root, 0.95, 0.25, 0.95, px, baseH + 0.12, -2.2, topMat);

    // Floating crystal / lantern / torch on top of each pillar!
    const crystal = addBox(
      root,
      0.42,
      0.42,
      0.42,
      px,
      baseH + 0.72,
      -2.2,
      accentMat,
      false
    );
    crystal.rotation.set(0.4, idx * 0.8, 0.4);
    floatingProps.push(crystal);
  });

  // Subject-specific background voxel prop at back-center (z = -2.4)
  if (subjectId === 'deutsch') {
    // Enchanted Bookshelf Stack
    const shelfMat = makeMat('#7d5129', { roughness: 0.85, pixelNoise: true });
    addBox(root, 2.2, 1.6, 0.65, 0, 0.8, -2.5, shelfMat);
    addBox(root, 1.9, 0.28, 0.68, 0, 1.2, -2.5, makeMat('#c83434'));
    addBox(root, 1.9, 0.28, 0.68, 0, 0.65, -2.5, makeMat('#2596be'));
  } else if (subjectId === 'mathe') {
    // Glowing Diamond Ore Rock Cluster
    const stoneMat = makeMat('#5a6470', { roughness: 0.9, pixelNoise: true });
    addBox(root, 1.4, 1.1, 1.0, -1.6, 0.55, -2.4, stoneMat);
    addBox(root, 0.32, 0.32, 0.32, -1.4, 0.8, -1.95, accentMat);
    addBox(root, 1.1, 0.8, 0.9, 1.7, 0.4, -2.3, stoneMat);
    addBox(root, 0.28, 0.28, 0.28, 1.6, 0.55, -1.9, accentMat);
  } else if (subjectId === 'englisch') {
    // Harbor Pier Crate & Water Strip
    addBox(root, 12.5, 0.18, 2.4, 0, -0.05, -3.5, makeMat('#2596be', { roughness: 0.22 }), false);
    addBox(root, 0.85, 0.85, 0.85, -1.9, 0.42, -2.3, makeMat('#a36e3b', { pixelNoise: true }));
    addBox(root, 0.85, 0.85, 0.85, 1.9, 0.42, -2.3, makeMat('#c95c22', { pixelNoise: true }));
  } else if (subjectId === 'religion') {
    // Rainbow Arch Blocks
    const rainbow = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];
    rainbow.forEach((col, i) => {
      addBox(root, 0.45, 0.45, 0.45, (i - 2) * 0.72, 1.35 + Math.sin((i / 4) * Math.PI) * 0.65, -2.6, makeMat(col, { emissive: col, emissiveIntensity: 0.25 }), false);
    });
  } else {
    // Sachunterricht / Default Oberwelt Voxel Tree!
    addBox(root, 0.55, 1.6, 0.55, -2.2, 0.8, -2.4, makeMat('#6b4423', { pixelNoise: true }));
    addBox(root, 1.65, 1.1, 1.65, -2.2, 1.95, -2.4, makeMat('#359e3c', { pixelNoise: true }));
    addBox(root, 0.55, 1.4, 0.55, 2.3, 0.7, -2.4, makeMat('#6b4423', { pixelNoise: true }));
    addBox(root, 1.45, 0.95, 1.45, 2.3, 1.75, -2.4, makeMat('#2b8736', { pixelNoise: true }));
  }

  return { root, skyHex, fogHex, keyLightHex, ambientHex, floatingProps };
}
