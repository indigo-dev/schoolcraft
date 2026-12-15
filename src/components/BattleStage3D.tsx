import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BossMobId, CombatProfile, DifficultyTier, PetId, SubjectId } from '../types';
import { getMobCombatProfile, getPetById } from '../data/shop';
import {
  buildBiomeArena,
  buildVoxelMob,
  buildVoxelPet,
  disposeObjectTree,
  VoxelMobRig,
  VoxelPetRig,
} from '../utils/voxelBuilders';

export type BattleAnimKind =
  | 'idle'
  | 'player_attack'
  | 'mob_attack'
  | 'shield_block'
  | 'heal'
  | 'lightning'
  | 'meteor'
  | 'mob_defeated'
  | 'monster_ko'
  | 'monster_swap'
  | 'monster_cheer'
  | 'monster_frown'
  | 'finisher'
  | 'victory';

export interface BattleAnimEvent {
  nonce: number;
  kind: BattleAnimKind;
}

interface BattleStage3DProps {
  mode: 'battle' | 'showcase';
  monsterId: PetId;
  monsterEvolution?: 1 | 2 | 3;
  mobId?: BossMobId;
  mobIsBoss?: boolean;
  subjectId?: SubjectId;
  difficulty?: DifficultyTier;
  shieldActive?: boolean;
  battleEvent?: BattleAnimEvent;
  onTapMonster?: () => void;
  className?: string;
}

interface ParticlePiece {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface ActiveProjectile {
  group: THREE.Group;
  from: THREE.Vector3;
  to: THREE.Vector3;
  progress: number;
  duration: number;
  arcHeight: number;
  colorHex: string;
  secondaryHex: string;
  isMagic: boolean;
  trailTimer: number;
}

/**
 * High-craft Three.js 3D Minecraft Monster Battle Arena & Monster Showcase.
 * Good Minecraft battle monsters fight for the invisible player against evil mobs,
 * sharing the same dark-contrast studio rendering aesthetic as Sensei Wuschel!
 */
export const BattleStage3D: React.FC<BattleStage3DProps> = ({
  mode,
  monsterId,
  monsterEvolution = 1,
  mobId = 'creeper',
  mobIsBoss = false,
  subjectId,
  difficulty = 'easy',
  shieldActive = false,
  battleEvent,
  onTapMonster,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onTapMonsterRef = useRef(onTapMonster);
  onTapMonsterRef.current = onTapMonster;

  const propsRef = useRef({
    mode,
    monsterId,
    monsterEvolution,
    mobId,
    mobIsBoss,
    subjectId,
    difficulty,
    shieldActive,
  });
  propsRef.current = {
    mode,
    monsterId,
    monsterEvolution,
    mobId,
    mobIsBoss,
    subjectId,
    difficulty,
    shieldActive,
  };

  const eventRef = useRef<BattleAnimEvent>({ nonce: 0, kind: 'idle' });
  const pendingEventRef = useRef<BattleAnimEvent | null>(null);

  useEffect(() => {
    if (battleEvent && battleEvent.nonce !== eventRef.current.nonce) {
      eventRef.current = battleEvent;
      pendingEventRef.current = battleEvent;
    }
  }, [battleEvent]);

  const dirtyFlagsRef = useRef({
    monster: false,
    mob: false,
    arena: false,
  });

  useEffect(() => {
    dirtyFlagsRef.current.monster = true;
  }, [monsterId, monsterEvolution, mode]);

  useEffect(() => {
    dirtyFlagsRef.current.mob = true;
  }, [mobId, mobIsBoss, mode]);

  useEffect(() => {
    dirtyFlagsRef.current.arena = true;
  }, [subjectId, difficulty, mode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl2 = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (gl2) {
        const dbg = gl2.getExtension('WEBGL_debug_renderer_info');
        const rendererStr = dbg
          ? String(gl2.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
          : String(gl2.getParameter(gl2.RENDERER));
        isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(rendererStr);
      }
    } catch {
      isSoftwareGl = false;
    }

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;

    const camera = new THREE.PerspectiveCamera(
      mode === 'showcase' ? 37 : 36,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      65
    );
    let battleCamZ = 7.5;
    let battleCamY = 2.45;
    let battleLookY = 1.0;
    let camSwayAmp = 0.22;
    let monsterBaseX = -1.95;
    let mobBaseX = 2.05;
    let showcaseCamZ = 4.45;
    if (mode === 'showcase') {
      camera.position.set(0.25, 1.85, showcaseCamZ);
      camera.lookAt(0, 0.92, 0);
    } else {
      camera.position.set(0, battleCamY, battleCamZ);
      camera.lookAt(0, battleLookY, 0);
    }

    // Unified dark-contrast 3-point lighting matching Sensei Wuschel!
    const hemiLight = new THREE.HemisphereLight('#7fa5cc', '#261d14', 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffecd2', 1.9);
    keyLight.position.set(4.5, 7.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -3;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7cc4f5', 0.82);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    // Scene Slots
    const arenaHolder = new THREE.Group();
    const monsterHolder = new THREE.Group();
    const mobHolder = new THREE.Group();
    const fxHolder = new THREE.Group();
    scene.add(arenaHolder, monsterHolder, mobHolder, fxHolder);

    // Ice Shield Aura Mesh around the active Good Monster!
    const shieldGeo = new THREE.BoxGeometry(1.72, 2.15, 1.72);
    const shieldMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 0.48,
      transparent: true,
      opacity: 0.28,
      roughness: 0.15,
    });
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    shieldMesh.position.set(0, 1.08, 0);
    shieldMesh.visible = false;
    monsterHolder.add(shieldMesh);

    // Finisher Impact Shockwave Ring + Golden Energy Slash Arc!
    const shockwaveGeo = new THREE.RingGeometry(0.45, 0.85, 24);
    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: '#ffd046',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const shockwaveMesh = new THREE.Mesh(shockwaveGeo, shockwaveMat);
    shockwaveMesh.rotation.x = -Math.PI / 2;
    shockwaveMesh.position.set(1.7, 0.08, 0.15);
    shockwaveMesh.visible = false;
    fxHolder.add(shockwaveMesh);

    const slashGeo = new THREE.BoxGeometry(0.24, 2.5, 0.08);
    const slashMat = new THREE.MeshBasicMaterial({
      color: '#4cd0ff',
      transparent: true,
      opacity: 0,
    });
    const slashMesh = new THREE.Mesh(slashGeo, slashMat);
    slashMesh.position.set(1.7, 1.35, 0.45);
    slashMesh.rotation.z = -0.6;
    slashMesh.visible = false;
    fxHolder.add(slashMesh);

    let monsterRig: VoxelPetRig | null = null;
    let mobRig: VoxelMobRig | null = null;
    let floatingProps: THREE.Object3D[] = [];
    const particles: ParticlePiece[] = [];
    const projectiles: ActiveProjectile[] = [];

    const spawnParticles = (
      origin: THREE.Vector3,
      colorHex: string,
      count: number,
      speed = 3.2,
      size = 0.16
    ) => {
      const geo = new THREE.BoxGeometry(size, size, size);
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.55,
        roughness: 0.3,
      });
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(geo.clone(), mat.clone());
        mesh.position.copy(origin);
        fxHolder.add(mesh);
        particles.push({
          mesh,
          vel: new THREE.Vector3(
            (Math.random() - 0.5) * speed * 1.4,
            Math.random() * speed + 1.2,
            (Math.random() - 0.5) * speed
          ),
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
        });
      }
      geo.dispose();
      mat.dispose();
    };

    const spawnCombatProjectile = (
      fromX: number,
      toX: number,
      combat: CombatProfile
    ) => {
      const dir = toX >= fromX ? 1 : -1;
      const group = new THREE.Group();
      const primaryMat = new THREE.MeshStandardMaterial({
        color: combat.colorHex,
        emissive: combat.colorHex,
        emissiveIntensity: combat.style === 'magic' ? 0.95 : 0.45,
        roughness: 0.25,
      });
      const secondaryMat = new THREE.MeshStandardMaterial({
        color: combat.secondaryHex,
        emissive: combat.secondaryHex,
        emissiveIntensity: combat.style === 'magic' ? 0.8 : 0.35,
        roughness: 0.3,
      });

      if (combat.weaponKind === 'bow') {
        // Crisp 3D Minecraft Arrow flying horizontally across the arena!
        const shaftMat = new THREE.MeshStandardMaterial({ color: '#7a5229', roughness: 0.8 });
        const featherMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.08), shaftMat);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.16), primaryMat);
        head.position.set(dir * 0.46, 0, 0);
        const fletchA = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.05), featherMat);
        fletchA.position.set(-dir * 0.38, 0, 0);
        const fletchB = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.2), featherMat);
        fletchB.position.set(-dir * 0.38, 0, 0);
        group.add(shaft, head, fletchA, fletchB);
      } else if (combat.weaponKind === 'crossbow') {
        // Heavy high-velocity Crossbow Bolt with glowing energy fins!
        const boltMat = new THREE.MeshStandardMaterial({
          color: '#334155',
          metalness: 0.65,
          roughness: 0.35,
        });
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.12), boltMat);
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.18), primaryMat);
        tip.position.set(dir * 0.42, 0, 0);
        const fins = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), secondaryMat);
        fins.position.set(-dir * 0.32, 0, 0);
        fins.rotation.x = Math.PI / 4;
        group.add(shaft, tip, fins);
      } else {
        // Elemental Magic Spell Orb (Water / Light / Ice / Fire / Poison / Ocean / Dragon!)
        const core = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), primaryMat);
        core.rotation.set(0.5, 0.6, 0.3);
        const auraMat = new THREE.MeshStandardMaterial({
          color: combat.secondaryHex,
          emissive: combat.secondaryHex,
          emissiveIntensity: 0.85,
          transparent: true,
          opacity: 0.58,
          roughness: 0.2,
        });
        const aura = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), auraMat);
        aura.rotation.set(0.2, 0.8, 0.6);
        const satA = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), secondaryMat);
        satA.position.set(0, 0.34, 0.18);
        const satB = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), primaryMat);
        satB.position.set(0, -0.32, -0.18);
        group.add(core, aura, satA, satB);
      }

      const from = new THREE.Vector3(fromX, 1.38, 0.22);
      const to = new THREE.Vector3(toX, 1.25, 0.18);
      group.position.copy(from);
      fxHolder.add(group);

      projectiles.push({
        group,
        from,
        to,
        progress: 0,
        duration: combat.weaponKind === 'crossbow' ? 0.26 : combat.weaponKind === 'bow' ? 0.32 : 0.38,
        arcHeight: combat.style === 'magic' ? 0.55 : 0.18,
        colorHex: combat.colorHex,
        secondaryHex: combat.secondaryHex,
        isMagic: combat.style === 'magic',
        trailTimer: 0,
      });
    };

    const rebuildArena = () => {
      while (arenaHolder.children.length > 0) {
        const c = arenaHolder.children[0];
        arenaHolder.remove(c);
        disposeObjectTree(c);
      }
      const p = propsRef.current;
      const built = buildBiomeArena(p.subjectId, p.difficulty);
      arenaHolder.add(built.root);
      floatingProps = built.floatingProps;
      scene.background = new THREE.Color(built.skyHex);
      scene.fog = new THREE.Fog(built.fogHex, 14, 34);
      keyLight.color.set(built.keyLightHex);
      hemiLight.color.set(built.ambientHex);
    };

    const rebuildMonster = () => {
      if (monsterRig) {
        monsterHolder.remove(monsterRig.root);
        disposeObjectTree(monsterRig.root);
        monsterRig = null;
      }
      const p = propsRef.current;
      monsterRig = buildVoxelPet(p.monsterId, p.monsterEvolution);
      monsterHolder.add(monsterRig.root);
      if (p.mode === 'showcase') {
        monsterHolder.position.set(0, 0, 0);
        monsterHolder.rotation.set(0, 0.25, 0);
      } else {
        monsterHolder.position.set(monsterBaseX, 0, 0.2);
        monsterHolder.rotation.set(0, Math.PI * 0.44, 0);
      }
    };

    const rebuildMob = () => {
      if (mobRig) {
        mobHolder.remove(mobRig.root);
        disposeObjectTree(mobRig.root);
        mobRig = null;
      }
      const p = propsRef.current;
      if (p.mode === 'battle') {
        mobRig = buildVoxelMob(p.mobId, p.mobIsBoss);
        mobHolder.add(mobRig.root);
        mobHolder.position.set(mobBaseX, 0, 0.15);
        mobHolder.rotation.y = -Math.PI * 0.42;
        mobHolder.scale.setScalar(0.05);
      }
    };

    rebuildArena();
    rebuildMonster();
    rebuildMob();

    // Touch + Mouse rotational inertia physics + playful short-tap reaction!
    let dragActive = false;
    let activePointerId: number | null = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragLastX = 0;
    let dragLastTime = 0;
    let dragStartTime = 0;
    let totalDragDist = 0;
    let showcaseYaw = 0.22;
    let showcaseYawVel = 0;
    let tapAnimTimer = 0;
    let idlePlayfulTimer = 3.2 + Math.random() * 3.0;
    let idleHopPhase = 0;

    const triggerTapReaction = () => {
      tapAnimTimer = 0.85;
      const origin =
        propsRef.current.mode === 'showcase'
          ? new THREE.Vector3(0, 1.35, 0.2)
          : new THREE.Vector3(monsterBaseX, 1.35, 0.25);
      const col = getPetById(propsRef.current.monsterId).combat.colorHex;
      spawnParticles(origin, col, 10, 3.2, 0.13);
      spawnParticles(origin, '#ffd046', 8, 2.8, 0.12);
      onTapMonsterRef.current?.();
    };

    const onPointerDown = (e: PointerEvent) => {
      dragActive = true;
      activePointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragLastX = e.clientX;
      dragStartTime = performance.now();
      dragLastTime = dragStartTime;
      totalDragDist = 0;
      showcaseYawVel = 0;
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture unsupported
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragActive || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      const now = performance.now();
      const dx = e.clientX - dragLastX;
      const dtSec = Math.max(0.008, (now - dragLastTime) / 1000);
      totalDragDist += Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > totalDragDist
        ? Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) - totalDragDist
        : Math.abs(dx);
      dragLastX = e.clientX;
      dragLastTime = now;
      if (propsRef.current.mode === 'showcase') {
        const deltaYaw = dx * 0.015;
        showcaseYaw += deltaYaw;
        // Blend instantaneous angular velocity for smooth flick momentum!
        const instVel = THREE.MathUtils.clamp(deltaYaw / dtSec, -14, 14);
        showcaseYawVel = showcaseYawVel * 0.35 + instVel * 0.65;
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!dragActive || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      dragActive = false;
      try {
        if (activePointerId !== null && renderer.domElement.hasPointerCapture(activePointerId)) {
          renderer.domElement.releasePointerCapture(activePointerId);
        }
      } catch {
        // Ignore release errors
      }
      activePointerId = null;
      const elapsedMs = performance.now() - dragStartTime;
      const movedDist = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
      if (movedDist < 12 && elapsedMs < 300) {
        showcaseYawVel = 0;
        triggerTapReaction();
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      const tanHalfV = Math.tan(THREE.MathUtils.degToRad(camera.fov) * 0.5);
      if (propsRef.current.mode === 'showcase') {
        const neededShowcaseZ = 1.95 / Math.max(0.32, tanHalfV * aspect) + 0.55;
        showcaseCamZ = THREE.MathUtils.clamp(Math.max(4.45, neededShowcaseZ), 4.45, 7.6);
        camera.position.set(0.25, 1.85 + (showcaseCamZ - 4.45) * 0.12, showcaseCamZ);
        camera.lookAt(0, 0.92, 0);
      } else {
        // On narrow/phone viewports, bring fighters slightly closer and pull camera back
        // so both full silhouettes (weapons, wings, shield & recoil) stay cleanly inside frame!
        const narrowT = THREE.MathUtils.clamp((aspect - 1.0) / 0.95, 0, 1);
        const halfSpan = THREE.MathUtils.lerp(1.48, 1.95, narrowT);
        monsterBaseX = -halfSpan;
        mobBaseX = halfSpan + 0.08;
        const requiredHalfWidth = halfSpan + 1.65;
        const neededZ = requiredHalfWidth / Math.max(0.3, tanHalfV * aspect) + 0.4;
        battleCamZ = THREE.MathUtils.clamp(Math.max(7.5, neededZ), 7.5, 14.5);
        battleCamY = 2.45 + (battleCamZ - 7.5) * 0.14;
        battleLookY = 1.0 + (battleCamZ - 7.5) * 0.03;
        camSwayAmp = aspect < 1.65 ? 0.06 : 0.22;
        shockwaveMesh.position.x = mobBaseX - 0.3;
        slashMesh.position.x = mobBaseX - 0.3;
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let activeAnimKind: BattleAnimKind = 'idle';
    let animProgress = 0;
    let finisherImpactFired = false;
    let mobSpawnScale = 0.05;
    let monsterSpawnScale = 1.0;

    let disposed = false;
    let rafId = 0;
    let timeoutId = 0;
    const clock = new THREE.Clock();

    const afterDraw = (fn: () => void) => {
      if (isSoftwareGl) {
        timeoutId = window.setTimeout(fn, 50);
      } else {
        rafId = window.requestAnimationFrame(fn);
      }
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;

      const monsterCombat = getPetById(propsRef.current.monsterId).combat;
      const mobCombat = getMobCombatProfile(propsRef.current.mobId);

      if (dirtyFlagsRef.current.arena) {
        dirtyFlagsRef.current.arena = false;
        rebuildArena();
      }
      if (dirtyFlagsRef.current.monster) {
        dirtyFlagsRef.current.monster = false;
        monsterSpawnScale = propsRef.current.mode === 'battle' ? 0.12 : 1.0;
        rebuildMonster();
      }
      if (dirtyFlagsRef.current.mob) {
        dirtyFlagsRef.current.mob = false;
        mobSpawnScale = 0.05;
        rebuildMob();
      }

      if (pendingEventRef.current) {
        activeAnimKind = pendingEventRef.current.kind;
        animProgress = 0;
        finisherImpactFired = false;
        pendingEventRef.current = null;

        const isShowcase = propsRef.current.mode === 'showcase';
        if (activeAnimKind === 'player_attack') {
          if (isShowcase) {
            spawnParticles(new THREE.Vector3(0, 1.35, 0.35), monsterCombat.colorHex, 18, 4.0, 0.16);
            spawnParticles(new THREE.Vector3(0, 1.25, 0.35), monsterCombat.secondaryHex, 14, 3.4, 0.14);
          } else if (monsterCombat.style === 'melee') {
            spawnParticles(new THREE.Vector3(mobBaseX - 0.2, 1.35, 0.2), monsterCombat.colorHex, 14, 3.8, 0.16);
            spawnParticles(new THREE.Vector3(mobBaseX - 0.2, 1.25, 0.2), monsterCombat.secondaryHex, 10, 3.2, 0.14);
          } else {
            // Ranged arrow/bolt or Elemental Magic Spell cast from Good Monster -> Evil Mob!
            spawnParticles(new THREE.Vector3(monsterBaseX + 0.55, 1.38, 0.22), monsterCombat.colorHex, 10, 2.4, 0.12);
            spawnCombatProjectile(monsterBaseX + 0.6, mobBaseX - 0.2, monsterCombat);
          }
        } else if (activeAnimKind === 'mob_attack') {
          if (mobCombat.style === 'melee') {
            spawnParticles(new THREE.Vector3(monsterBaseX + 0.15, 1.2, 0.2), mobCombat.colorHex, 12, 3.0, 0.16);
            spawnParticles(new THREE.Vector3(monsterBaseX + 0.15, 1.2, 0.2), '#ef4444', 8, 2.8, 0.14);
          } else {
            // Evil Mob fires Bow Arrow, Crossbow Bolt, or Colored Magic Spell right-to-left!
            spawnParticles(new THREE.Vector3(mobBaseX - 0.6, 1.38, 0.2), mobCombat.colorHex, 10, 2.4, 0.12);
            spawnCombatProjectile(mobBaseX - 0.6, monsterBaseX + 0.15, mobCombat);
          }
        } else if (activeAnimKind === 'shield_block') {
          if (mobCombat.style !== 'melee') {
            spawnCombatProjectile(mobBaseX - 0.6, monsterBaseX + 0.4, mobCombat);
          }
          spawnParticles(new THREE.Vector3(monsterBaseX + 0.25, 1.3, 0.3), '#38bdf8', 18, 3.8, 0.17);
        } else if (activeAnimKind === 'heal') {
          spawnParticles(new THREE.Vector3(isShowcase ? 0 : monsterBaseX, 1.4, 0.2), '#22c55e', 16, 2.8, 0.16);
        } else if (activeAnimKind === 'lightning') {
          spawnParticles(new THREE.Vector3(mobBaseX, 2.2, 0.2), '#fde047', 22, 4.8, 0.18);
        } else if (activeAnimKind === 'meteor') {
          spawnParticles(new THREE.Vector3(mobBaseX, 1.5, 0.2), '#38bdf8', 26, 5.2, 0.2);
          spawnParticles(new THREE.Vector3(mobBaseX, 1.4, 0.2), '#f97316', 14, 4.4, 0.18);
        } else if (activeAnimKind === 'mob_defeated' || activeAnimKind === 'victory') {
          spawnParticles(new THREE.Vector3(isShowcase ? 0 : mobBaseX, 1.2, 0.2), '#5be074', 24, 4.5, 0.18);
          spawnParticles(new THREE.Vector3(isShowcase ? 0 : mobBaseX, 1.4, 0.2), '#ffd046', 16, 4.2, 0.16);
        } else if (activeAnimKind === 'monster_ko') {
          // Dramatic smoke + crimson vanish burst when a monster is K.O.'d in high-level battle!
          spawnParticles(new THREE.Vector3(monsterBaseX, 1.25, 0.2), '#ef4444', 20, 4.0, 0.18);
          spawnParticles(new THREE.Vector3(monsterBaseX, 1.15, 0.2), '#94a3b8', 22, 3.2, 0.2);
        } else if (activeAnimKind === 'monster_swap') {
          monsterSpawnScale = 0.08;
          spawnParticles(new THREE.Vector3(isShowcase ? 0 : monsterBaseX, 1.2, 0.2), '#22c55e', 16, 3.4, 0.15);
          spawnParticles(new THREE.Vector3(isShowcase ? 0 : monsterBaseX, 1.35, 0.2), '#4cd0ff', 12, 3.0, 0.14);
        } else if (activeAnimKind === 'monster_cheer') {
          spawnParticles(new THREE.Vector3(isShowcase ? 0 : monsterBaseX, 1.45, 0.2), '#ffd046', 18, 3.8, 0.16);
          spawnParticles(new THREE.Vector3(isShowcase ? 0 : monsterBaseX, 1.3, 0.2), '#5be074', 14, 3.4, 0.14);
        } else if (activeAnimKind === 'monster_frown') {
          spawnParticles(new THREE.Vector3(isShowcase ? 0 : monsterBaseX, 1.35, 0.2), '#64748b', 10, 2.2, 0.14);
        } else if (activeAnimKind === 'finisher') {
          spawnParticles(new THREE.Vector3(isShowcase ? 0 : monsterBaseX + 0.1, 1.2, 0.2), monsterCombat.colorHex, 16, 3.2, 0.15);
          spawnParticles(new THREE.Vector3(isShowcase ? 0 : monsterBaseX + 0.1, 1.4, 0.2), '#ffd046', 14, 3.4, 0.14);
        }
      }

      shieldMesh.visible = propsRef.current.mode === 'battle' && propsRef.current.shieldActive;
      if (shieldMesh.visible) {
        shieldMat.opacity = 0.22 + Math.sin(t * 4) * 0.08;
      }

      floatingProps.forEach((prop, idx) => {
        prop.rotation.y = t * 1.1 + idx;
        prop.position.y += Math.sin(t * 2.2 + idx) * 0.002;
      });

      if (activeAnimKind !== 'finisher') {
        shockwaveMesh.visible = false;
        slashMesh.visible = false;
      }

      // Active Good Monster Idle, Showcase & Style-Specific Combat Kinematics!
      if (monsterRig) {
        monsterRig.hitMaterials.forEach((m) => {
          m.emissive.set('#000000');
          m.emissiveIntensity = 0;
        });

        if (tapAnimTimer > 0) {
          tapAnimTimer = Math.max(0, tapAnimTimer - dt);
        }
        idlePlayfulTimer -= dt;
        if (idlePlayfulTimer <= 0 && activeAnimKind === 'idle' && tapAnimTimer <= 0) {
          idleHopPhase = 0.55;
          idlePlayfulTimer = 4.2 + Math.random() * 4.5;
        }
        if (idleHopPhase > 0) {
          idleHopPhase = Math.max(0, idleHopPhase - dt);
        }
        const idleMicroHop = idleHopPhase > 0 ? Math.sin((idleHopPhase / 0.55) * Math.PI) * 0.22 : 0;

        if (monsterRig.evoOrbitGroup) {
          monsterRig.evoOrbitGroup.rotation.y = t * 1.95;
          monsterRig.evoOrbitGroup.position.y =
            (monsterRig.hovers ? 0.85 : 0.65) + Math.sin(t * 3.1) * 0.08;
        }

        const baseHoverY = monsterRig.hovers ? 0.18 : 0;
        const excited =
          tapAnimTimer > 0 ||
          activeAnimKind === 'player_attack' ||
          activeAnimKind === 'monster_cheer' ||
          activeAnimKind === 'finisher' ||
          activeAnimKind === 'victory' ||
          activeAnimKind === 'mob_defeated' ||
          activeAnimKind === 'lightning' ||
          activeAnimKind === 'meteor';

        monsterRig.head.rotation.y =
          activeAnimKind === 'monster_frown'
            ? Math.sin(animProgress * Math.PI * 6) * 0.45
            : Math.sin(t * 2.3) * 0.18;
        monsterRig.head.rotation.x = activeAnimKind === 'monster_frown' ? 0.28 : 0;
        if (monsterRig.tail) {
          monsterRig.tail.rotation.y = Math.sin(t * (excited ? 17 : 8)) * 0.48;
        }
        if (monsterRig.leftWing && monsterRig.rightWing) {
          const flap = Math.sin(t * (excited ? 22 : 14)) * 0.65;
          monsterRig.leftWing.rotation.z = flap;
          monsterRig.rightWing.rotation.z = -flap;
        }
        if (monsterRig.weaponGroup) {
          if (monsterCombat.weaponKind === 'orb') {
            monsterRig.weaponGroup.rotation.y = t * 2.8;
            monsterRig.weaponGroup.rotation.x = Math.sin(t * 2.1) * 0.35;
          } else {
            const baseTilt =
              monsterCombat.style === 'ranged'
                ? 0
                : monsterCombat.style === 'magic'
                  ? 0.45
                  : 0.48;
            const swingOffset =
              activeAnimKind === 'player_attack' && monsterCombat.style === 'melee'
                ? Math.sin(animProgress * Math.PI * 1.4) * 1.45
                : activeAnimKind === 'player_attack' && monsterCombat.style === 'magic'
                  ? -Math.sin(animProgress * Math.PI) * 0.7
                  : Math.sin(t * 3.0) * 0.08;
            monsterRig.weaponGroup.rotation.x = baseTilt + swingOffset;
          }
        }

        if (propsRef.current.mode === 'showcase') {
          if (activeAnimKind !== 'idle') {
            animProgress = Math.min(1, animProgress + dt * (activeAnimKind === 'player_attack' ? 1.85 : 1.65));
            if (activeAnimKind === 'player_attack') {
              const glow = Math.sin(animProgress * Math.PI);
              monsterRig.hitMaterials.forEach((m) => {
                m.emissive.set(monsterCombat.colorHex);
                m.emissiveIntensity = 0.42 * glow;
              });
            }
          }
          if (!dragActive) {
            if (Math.abs(showcaseYawVel) > 0.08) {
              showcaseYaw += showcaseYawVel * dt;
              showcaseYawVel *= Math.exp(-3.4 * dt);
            } else {
              showcaseYawVel = 0;
              showcaseYaw += dt * 0.48;
            }
          }
          const tapU = tapAnimTimer > 0 ? 1 - tapAnimTimer / 0.85 : 0;
          const tapHop = tapAnimTimer > 0 ? Math.sin(tapU * Math.PI) * 0.48 : 0;
          const tapSpin = tapAnimTimer > 0 ? tapU * Math.PI * 2 : 0;
          const showcaseAttackHop =
            activeAnimKind === 'player_attack'
              ? Math.sin(animProgress * Math.PI) * 0.52
              : activeAnimKind === 'monster_cheer'
                ? Math.abs(Math.sin(animProgress * Math.PI * 2)) * 0.36
                : 0;
          const showcaseAttackLungeZ =
            activeAnimKind === 'player_attack'
              ? Math.sin(animProgress * Math.PI) * 0.48
              : 0;
          const showcaseScaleBoost =
            activeAnimKind === 'monster_cheer'
              ? 1 + Math.sin(animProgress * Math.PI) * 0.12
              : 1;
          monsterHolder.scale.setScalar(showcaseScaleBoost);
          monsterHolder.rotation.set(
            activeAnimKind === 'player_attack' ? Math.sin(animProgress * Math.PI) * 0.22 : 0,
            showcaseYaw + tapSpin,
            0
          );
          monsterHolder.position.set(
            0,
            baseHoverY +
              Math.abs(Math.sin(t * 2.8)) * (monsterRig.hovers ? 0.14 : 0.06) +
              tapHop +
              showcaseAttackHop +
              idleMicroHop,
            showcaseAttackLungeZ
          );
          if (activeAnimKind !== 'idle' && animProgress >= 1) {
            activeAnimKind = 'idle';
            animProgress = 0;
          }
        } else {
          monsterSpawnScale = Math.min(1, monsterSpawnScale + dt * 4.5);
          let pScale = monsterSpawnScale;
          let ax = monsterBaseX;
          const meleeTravel = Math.max(1.4, mobBaseX - monsterBaseX - 1.62);
          const tapU = tapAnimTimer > 0 ? 1 - tapAnimTimer / 0.85 : 0;
          const tapHop = tapAnimTimer > 0 ? Math.sin(tapU * Math.PI) * 0.42 : 0;
          let ay =
            baseHoverY + Math.abs(Math.sin(t * 3.0)) * (monsterRig.hovers ? 0.14 : 0.05) + tapHop + idleMicroHop;
          let rotX = 0;
          let rotY = Math.PI * 0.44 + (tapAnimTimer > 0 ? tapU * Math.PI * 2 : 0);
          let rotZ = 0;

          if (activeAnimKind === 'player_attack') {
            animProgress = Math.min(1, animProgress + dt * 2.15);
            const curve = Math.sin(animProgress * Math.PI);
            if (monsterCombat.style === 'melee') {
              // Full-arena Melee Charge & Weapon Smash!
              ax = monsterBaseX + curve * meleeTravel;
              ay = baseHoverY + curve * 0.55;
              rotX = curve * 0.28;
            } else if (monsterCombat.style === 'ranged') {
              // Crisp Bow / Crossbow Aim + Recoil Hop!
              ax = monsterBaseX - curve * 0.24;
              ay = baseHoverY + curve * 0.22;
              rotX = -curve * 0.14;
            } else {
              // Levitating Elemental Magic Cast with Glowing Aura!
              ax = monsterBaseX + curve * 0.32;
              ay = baseHoverY + curve * 0.48;
              rotX = -curve * 0.18;
              monsterRig.hitMaterials.forEach((m) => {
                m.emissive.set(monsterCombat.colorHex);
                m.emissiveIntensity = 0.55 * curve;
              });
            }
            if (animProgress >= 1) activeAnimKind = 'idle';
          } else if (activeAnimKind === 'lightning' || activeAnimKind === 'meteor') {
            animProgress = Math.min(1, animProgress + dt * 2.1);
            const curve = Math.sin(animProgress * Math.PI);
            ax = monsterBaseX + curve * 0.5;
            ay = baseHoverY + curve * 0.55;
            monsterRig.hitMaterials.forEach((m) => {
              m.emissive.set(activeAnimKind === 'lightning' ? '#fde047' : '#38bdf8');
              m.emissiveIntensity = 0.55 * curve;
            });
            if (animProgress >= 1) activeAnimKind = 'idle';
          } else if (activeAnimKind === 'finisher') {
            // Epic 1.85-second Good Monster Todesstoß Cinema!
            animProgress = Math.min(1, animProgress + dt / 1.85);
            const strikeX = mobBaseX - 0.85;
            const midX = THREE.MathUtils.lerp(monsterBaseX, strikeX, 0.45);
            if (animProgress < 0.28) {
              const u = animProgress / 0.28;
              ax = THREE.MathUtils.lerp(monsterBaseX, midX, u);
              ay = baseHoverY + Math.sin(u * Math.PI * 0.5) * 1.85;
              rotX = -u * 0.35;
              monsterRig.hitMaterials.forEach((m) => {
                m.emissive.set(monsterCombat.colorHex);
                m.emissiveIntensity = 0.5 * u;
              });
            } else if (animProgress < 0.48) {
              const u = (animProgress - 0.28) / 0.2;
              ax = THREE.MathUtils.lerp(midX, strikeX, u);
              ay = baseHoverY + (1 - u * u) * 1.85;
              rotX = 0.55;
              rotY = Math.PI * 0.44 + u * Math.PI * 2;
              monsterRig.hitMaterials.forEach((m) => {
                m.emissive.set('#4cd0ff');
                m.emissiveIntensity = 0.55;
              });
              if (u >= 0.65 && !finisherImpactFired) {
                finisherImpactFired = true;
                spawnParticles(new THREE.Vector3(mobBaseX, 1.3, 0.2), monsterCombat.colorHex, 28, 6.0, 0.22);
                spawnParticles(new THREE.Vector3(mobBaseX, 1.2, 0.2), '#ffd046', 22, 5.5, 0.19);
                spawnParticles(new THREE.Vector3(mobBaseX, 1.4, 0.2), '#5be074', 20, 4.8, 0.17);
              }
            } else {
              const u = (animProgress - 0.48) / 0.52;
              ax = THREE.MathUtils.lerp(strikeX, monsterBaseX * 0.56, Math.min(1, u * 1.55));
              ay = baseHoverY + Math.abs(Math.sin(u * Math.PI * 3)) * 0.36 * (1 - u * 0.4);
              rotY = Math.PI * 0.44 + (1 - u) * Math.PI * 2;
            }

            if (animProgress >= 0.4 && animProgress <= 0.85) {
              const sU = (animProgress - 0.4) / 0.45;
              shockwaveMesh.visible = true;
              shockwaveMesh.scale.setScalar(1 + sU * 4.2);
              shockwaveMat.opacity = Math.max(0, 0.85 * (1 - sU));
            } else {
              shockwaveMesh.visible = false;
            }

            if (animProgress >= 0.38 && animProgress <= 0.62) {
              const slU = (animProgress - 0.38) / 0.24;
              slashMesh.visible = true;
              slashMesh.scale.set(1 + slU * 1.2, 1 + slU * 0.8, 1);
              slashMat.opacity = Math.max(0, 0.95 * (1 - slU));
            } else {
              slashMesh.visible = false;
            }

            if (animProgress >= 1) {
              activeAnimKind = 'victory';
            }
          } else if (activeAnimKind === 'mob_attack') {
            animProgress = Math.min(1, animProgress + dt * 2.0);
            const hitCurve = Math.sin(animProgress * Math.PI);
            ax = monsterBaseX - hitCurve * 0.42;
            rotZ = hitCurve * 0.22;
            if (animProgress > 0.35 && animProgress < 0.85) {
              monsterRig.hitMaterials.forEach((m) => {
                m.emissive.set('#ef4444');
                m.emissiveIntensity = 0.65;
              });
            }
            if (animProgress >= 1) activeAnimKind = 'idle';
          } else if (activeAnimKind === 'monster_ko') {
            // High-Level K.O.! Good Monster flashes red, topples, and vanishes from the round!
            animProgress = Math.min(1, animProgress + dt * 1.45);
            ax = monsterBaseX - animProgress * 0.45;
            ay = baseHoverY + Math.sin(animProgress * Math.PI) * 0.4;
            rotZ = animProgress * 1.55;
            rotY = Math.PI * 0.44 - animProgress * 2.4;
            pScale = Math.max(0.001, 1 - animProgress);
            monsterRig.hitMaterials.forEach((m) => {
              m.emissive.set('#ef4444');
              m.emissiveIntensity = 0.85;
            });
          } else if (activeAnimKind === 'monster_swap') {
            animProgress = Math.min(1, animProgress + dt * 2.6);
            ay = baseHoverY + Math.sin(animProgress * Math.PI) * 0.42;
            if (animProgress >= 1) activeAnimKind = 'idle';
          } else if (activeAnimKind === 'monster_cheer') {
            animProgress = Math.min(1, animProgress + dt * 1.35);
            ay = baseHoverY + Math.abs(Math.sin(animProgress * Math.PI * 2)) * 0.52;
            rotY = Math.PI * 0.44 + animProgress * Math.PI * 2;
            if (animProgress >= 1) activeAnimKind = 'idle';
          } else if (activeAnimKind === 'monster_frown') {
            animProgress = Math.min(1, animProgress + dt * 1.45);
            ay = baseHoverY - Math.sin(animProgress * Math.PI) * 0.12;
            rotZ = Math.sin(animProgress * Math.PI * 4) * 0.12;
            if (animProgress >= 1) activeAnimKind = 'idle';
          } else if (activeAnimKind === 'victory') {
            ay = baseHoverY + Math.abs(Math.sin(t * 7.2)) * 0.45;
            rotY = Math.PI * 0.44 + Math.sin(t * 4) * 0.25;
          } else if (activeAnimKind === 'heal' || activeAnimKind === 'shield_block') {
            animProgress = Math.min(1, animProgress + dt * 1.8);
            ay = baseHoverY + Math.sin(animProgress * Math.PI) * 0.32;
            if (animProgress >= 1) activeAnimKind = 'idle';
          }

          monsterHolder.scale.setScalar(pScale);
          monsterHolder.position.set(ax, ay, 0.2);
          monsterHolder.rotation.set(rotX, rotY, rotZ);
        }
      }

      // Active Evil Mob idle, spawn-in & style-specific attacks!
      if (mobRig && propsRef.current.mode === 'battle') {
        mobSpawnScale = Math.min(1, mobSpawnScale + dt * 3.8);
        let mScale = mobSpawnScale;
        let mx = mobBaseX;
        const mobMeleeTravel = Math.max(1.4, mobBaseX - monsterBaseX - 1.65);
        let my = mobRig.hovers
          ? 0.22 + Math.sin(t * 2.6) * 0.16
          : mobRig.bounces
            ? Math.abs(Math.sin(t * 3.8)) * 0.28
            : Math.abs(Math.sin(t * 2.0)) * 0.04;
        let mRotZ = 0;
        let mRotY = -Math.PI * 0.42;

        mobRig.hitMaterials.forEach((m) => {
          m.emissive.set('#000000');
          m.emissiveIntensity = 0;
        });

        if (mobRig.weaponGroup) {
          if (mobCombat.weaponKind === 'orb') {
            mobRig.weaponGroup.rotation.y = -t * 3.0;
            mobRig.weaponGroup.rotation.x = Math.cos(t * 2.2) * 0.35;
          } else {
            const baseTilt =
              mobCombat.style === 'ranged' ? 0 : mobCombat.style === 'magic' ? 0.42 : 0.48;
            const swingOffset =
              activeAnimKind === 'mob_attack' && mobCombat.style === 'melee'
                ? Math.sin(animProgress * Math.PI * 1.4) * 1.45
                : activeAnimKind === 'mob_attack' && mobCombat.style === 'magic'
                  ? -Math.sin(animProgress * Math.PI) * 0.7
                  : Math.sin(t * 2.6) * 0.08;
            mobRig.weaponGroup.rotation.x = baseTilt + swingOffset;
          }
        }

        if (
          activeAnimKind === 'player_attack' ||
          activeAnimKind === 'lightning' ||
          activeAnimKind === 'meteor'
        ) {
          const hitDelay =
            activeAnimKind === 'player_attack' && monsterCombat.style !== 'melee' ? 0.32 : 0.15;
          const localHit =
            animProgress > hitDelay
              ? Math.sin(((animProgress - hitDelay) / (1 - hitDelay)) * Math.PI)
              : 0;
          mx = mobBaseX + localHit * 0.45;
          mRotZ = -localHit * 0.24;
          if (animProgress > hitDelay && animProgress < 0.9) {
            mobRig.hitMaterials.forEach((m) => {
              m.emissive.set('#ef4444');
              m.emissiveIntensity = 0.72;
            });
          }
        } else if (activeAnimKind === 'finisher') {
          if (animProgress >= 0.4) {
            const shatterU = Math.min(1, (animProgress - 0.4) / 0.45);
            mx = mobBaseX + shatterU * 1.1;
            my += Math.sin(shatterU * Math.PI) * 0.9;
            mRotZ = -shatterU * 2.4;
            mRotY = -Math.PI * 0.42 + shatterU * Math.PI * 3;
            mScale = Math.max(0.001, 1 - shatterU);
            mobRig.hitMaterials.forEach((m) => {
              m.emissive.set(shatterU < 0.35 ? '#fffbeb' : '#ffd046');
              m.emissiveIntensity = 1.0;
            });
          } else {
            mx = mobBaseX + Math.sin(t * 48) * 0.08;
          }
        } else if (activeAnimKind === 'victory') {
          mScale = 0.001;
        } else if (activeAnimKind === 'mob_attack') {
          const curve = Math.sin(animProgress * Math.PI);
          if (mobCombat.style === 'melee') {
            mx = mobBaseX - curve * mobMeleeTravel;
            my += curve * 0.28;
          } else if (mobCombat.style === 'ranged') {
            mx = mobBaseX + curve * 0.22;
            my += curve * 0.18;
          } else {
            mx = mobBaseX - curve * 0.32;
            my += curve * 0.38;
            mobRig.hitMaterials.forEach((m) => {
              m.emissive.set(mobCombat.colorHex);
              m.emissiveIntensity = 0.55 * curve;
            });
          }
        } else if (activeAnimKind === 'mob_defeated') {
          animProgress = Math.min(1, animProgress + dt * 2.4);
          mScale = Math.max(0.01, 1 - animProgress);
          mRotZ = -animProgress * 1.4;
          if (animProgress >= 1) activeAnimKind = 'idle';
        }

        mobHolder.scale.setScalar(mScale);
        mobHolder.position.set(mx, my, 0.15);
        mobHolder.rotation.z = mRotZ;
        mobHolder.rotation.y = mRotY;

        if (mobRig.orbitGroup) {
          mobRig.orbitGroup.rotation.y = t * 2.6;
        }
        if (mobRig.leftWing && mobRig.rightWing) {
          const flap = Math.sin(t * 5.2) * 0.48;
          mobRig.leftWing.rotation.z = flap;
          mobRig.rightWing.rotation.z = -flap;
        }
      }

      // Active 3D Arrows, Crossbow Bolts & Colored Elemental Spells!
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const proj = projectiles[i];
        proj.progress += dt / proj.duration;
        proj.trailTimer += dt;
        const u = Math.min(1, proj.progress);

        proj.group.position.lerpVectors(proj.from, proj.to, u);
        proj.group.position.y += Math.sin(u * Math.PI) * proj.arcHeight;

        if (proj.isMagic) {
          proj.group.rotation.x += dt * 11;
          proj.group.rotation.y += dt * 9;
        } else {
          const slope = Math.cos(u * Math.PI) * 0.22;
          proj.group.rotation.z = proj.to.x >= proj.from.x ? slope : -slope;
        }

        if (proj.trailTimer >= 0.045) {
          proj.trailTimer = 0;
          spawnParticles(
            proj.group.position.clone(),
            proj.isMagic ? proj.secondaryHex : proj.colorHex,
            proj.isMagic ? 3 : 1,
            1.4,
            proj.isMagic ? 0.13 : 0.09
          );
        }

        if (proj.progress >= 1) {
          // Impact detonation in elemental / weapon colors!
          spawnParticles(proj.to.clone(), proj.colorHex, proj.isMagic ? 18 : 12, 4.2, 0.16);
          spawnParticles(proj.to.clone(), proj.secondaryHex, proj.isMagic ? 14 : 7, 3.4, 0.13);
          fxHolder.remove(proj.group);
          disposeObjectTree(proj.group);
          projectiles.splice(i, 1);
        }
      }

      // Particle Physics & Cleanup
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          fxHolder.remove(pt.mesh);
          pt.mesh.geometry.dispose();
          (pt.mesh.material as THREE.Material).dispose();
          particles.splice(i, 1);
          continue;
        }
        pt.vel.y -= 7.2 * dt;
        pt.mesh.position.addScaledVector(pt.vel, dt);
        pt.mesh.rotation.x += dt * 5;
        pt.mesh.rotation.y += dt * 4;
        const shrink = 1 - pt.life / pt.maxLife;
        pt.mesh.scale.setScalar(Math.max(0.01, shrink));
      }

      // Dynamic Camera: Responsive framing on phones + living sway + dramatic Finisher zoom!
      if (propsRef.current.mode === 'battle') {
        if (activeAnimKind === 'finisher') {
          const zoomCurve = Math.sin(Math.min(1, animProgress) * Math.PI);
          const shake =
            animProgress >= 0.4 && animProgress <= 0.6
              ? Math.sin(t * 90) * 0.16 * (1 - (animProgress - 0.4) / 0.2)
              : 0;
          camera.position.x = 0.4 * zoomCurve + shake;
          camera.position.y = battleCamY - zoomCurve * 0.32 + shake * 0.6;
          camera.position.z = battleCamZ - zoomCurve * 1.65;
          camera.lookAt(0.3 * zoomCurve, battleLookY + 0.08, 0);
        } else {
          camera.position.x = Math.sin(t * 0.55) * camSwayAmp;
          camera.position.y = battleCamY + Math.sin(t * 0.85) * 0.05;
          camera.position.z = battleCamZ;
          camera.lookAt(0, battleLookY, 0);
        }
      }

      renderer.render(scene, camera);
      afterDraw(tick);
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);

      particles.forEach((pt) => {
        pt.mesh.geometry.dispose();
        (pt.mesh.material as THREE.Material).dispose();
      });
      projectiles.forEach((proj) => {
        disposeObjectTree(proj.group);
      });
      disposeObjectTree(arenaHolder);
      disposeObjectTree(monsterHolder);
      disposeObjectTree(mobHolder);
      shieldGeo.dispose();
      shieldMat.dispose();
      shockwaveGeo.dispose();
      shockwaveMat.dispose();
      slashGeo.dispose();
      slashMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [mode]);

  return (
    <div
      ref={containerRef}
      style={{ touchAction: 'none' }}
      className={`relative w-full overflow-hidden select-none touch-none ${
        mode === 'showcase' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      } ${className}`}
      aria-label={
        mode === 'showcase'
          ? '3D-Vorschau deines guten Kampf-Monsters – wischen zum Drehen, antippen für Reaktion'
          : '3D-Monster-Kampfarena'
      }
    />
  );
};
