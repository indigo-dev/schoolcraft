import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { getWuschelEvolution, WuschelMood } from '../types';
import { playHappyBark } from '../utils/sound';

interface WuschelDogProps {
  mood?: WuschelMood;
  level?: number;
  size?: 'sm' | 'md' | 'lg';
  soundEnabled?: boolean;
  interactive?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 148, height: 148 },
  md: { width: 220, height: 220 },
  lg: { width: 276, height: 264 },
};

// Detect software WebGL once at module load
const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return true;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

// Procedural crisp pixel-art CanvasTexture generator (Minecraft style)
function createPixelTexture(
  palette: string[],
  gridSize: number,
  seed: number,
  maxAniso: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = gridSize;
  canvas.height = gridSize;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    let s = seed;
    const nextRand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let y = 0; y < gridSize; y += 1) {
      for (let x = 0; x < gridSize; x += 1) {
        const idx = Math.floor(nextRand() * palette.length);
        ctx.fillStyle = palette[idx];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.anisotropy = Math.min(4, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function createGrassSideTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const dirtColors = ['#5e432d', '#523a26', '#6b4d35', '#473120'];
    const grassColors = ['#437535', '#4d823e', '#39662d', '#568f46'];
    for (let y = 0; y < 16; y += 1) {
      for (let x = 0; x < 16; x += 1) {
        const hash = ((x * 73 + y * 137) % 100) / 100;
        const grassDepth = 4 + ((x * 3 + 1) % 3);
        if (y < grassDepth) {
          ctx.fillStyle = grassColors[Math.floor(hash * grassColors.length)];
        } else {
          ctx.fillStyle = dirtColors[Math.floor(hash * dirtColors.length)];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.anisotropy = Math.min(4, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export const WuschelDog: React.FC<WuschelDogProps> = ({
  mood = 'happy',
  level = 1,
  size = 'md',
  soundEnabled = true,
  interactive = true,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const moodRef = useRef<WuschelMood>(mood);
  const levelRef = useRef<number>(level);
  const soundRef = useRef<boolean>(soundEnabled);
  const petTimerRef = useRef<number>(0);
  const spawnBurstRef = useRef<((type: 'heart' | 'emerald' | 'frown') => void) | null>(null);
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragYawRef = useRef<number>(0);
  const dragVelRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const activePointerIdRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number>(0);
  const dragStartYRef = useRef<number>(0);
  const dragLastXRef = useRef<number>(0);
  const dragLastTimeRef = useRef<number>(0);
  const dragStartTimeRef = useRef<number>(0);
  const dragMovedRef = useRef<boolean>(false);

  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const prev = moodRef.current;
    moodRef.current = mood;
    if (prev !== mood && spawnBurstRef.current) {
      if (mood === 'celebrate') spawnBurstRef.current('emerald');
      else if (mood === 'wink') spawnBurstRef.current('heart');
      else if (mood === 'frown') spawnBurstRef.current('frown');
    }
  }, [mood]);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const dims = SIZE_MAP[size];
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(dims.width, dims.height, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    // Scene & Dark Obsidian Dojo Studio Environment (matches Battle Arena contrast)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#171c26');
    scene.fog = new THREE.Fog('#171c26', 8.5, 18);
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;
    pmremGenerator.dispose();

    // Generous framing so ears, crown, jumping hops & grass pedestal NEVER clip
    const camera = new THREE.PerspectiveCamera(36, dims.width / dims.height, 0.1, 40);
    camera.position.set(0.45, 1.72, 5.45);
    camera.lookAt(0, 0.86, 0);

    const syncViewportSize = () => {
      const w = Math.max(1, container.clientWidth || dims.width);
      const h = Math.max(1, container.clientHeight || dims.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    syncViewportSize();
    const ro = new ResizeObserver(syncViewportSize);
    ro.observe(container);

    // High-contrast dark Dojo studio lighting (matching BattleStage3D depth)
    const hemiLight = new THREE.HemisphereLight(0x7ca2cc, 0x261d14, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffebd2, 1.85);
    keyLight.position.set(3.4, 5.6, 4.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.4;
      keyLight.shadow.camera.right = 2.4;
      keyLight.shadow.camera.top = 2.4;
      keyLight.shadow.camera.bottom = -2.4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7cc4f5, 0.85);
    rimLight.position.set(-3.2, 2.8, -2.6);
    scene.add(rimLight);

    // Rich, high-contrast procedural pixel textures (warm chestnut-oak & deep moss)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const furTex = createPixelTexture(
      ['#b88248', '#a8733c', '#c48d52', '#9b6732', '#b37d44'],
      16,
      42,
      maxAniso
    );
    const creamTex = createPixelTexture(
      ['#e0cfa8', '#d4c196', '#e8dab7', '#c7b284'],
      16,
      99,
      maxAniso
    );
    const darkFurTex = createPixelTexture(
      ['#784c24', '#6b421d', '#85562c', '#5e3918'],
      16,
      133,
      maxAniso
    );
    const grassTopTex = createPixelTexture(
      ['#457a37', '#3b6b2f', '#508a40', '#335e28'],
      16,
      77,
      maxAniso
    );
    const grassSideTex = createGrassSideTexture(maxAniso);
    const dirtTex = createPixelTexture(
      ['#5e432d', '#523a26', '#6b4d35', '#473120'],
      16,
      55,
      maxAniso
    );

    const disposablesGeo: THREE.BufferGeometry[] = [];
    const disposablesMat: THREE.Material[] = [];
    const disposablesTex: THREE.Texture[] = [
      furTex,
      creamTex,
      darkFurTex,
      grassTopTex,
      grassSideTex,
      dirtTex,
      envTex,
    ];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposablesGeo.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposablesMat.push(m);
      return m;
    };

    // PBR Materials (muted, harmonious dojo studio tones)
    const furMat = trackMat(new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.86, metalness: 0.02 }));
    const creamMat = trackMat(new THREE.MeshStandardMaterial({ map: creamTex, roughness: 0.88, metalness: 0.02 }));
    const darkFurMat = trackMat(new THREE.MeshStandardMaterial({ map: darkFurTex, roughness: 0.84, metalness: 0.03 }));
    const earInnerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a198, roughness: 0.8 }));
    const collarMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa83b32, roughness: 0.56, metalness: 0.06 }));
    const goldTagMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd4a63a, roughness: 0.28, metalness: 0.78 }));
    const noseMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x26201b, roughness: 0.28, metalness: 0.1 }));
    const scleraMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.35 }));
    const pupilMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1c1815, roughness: 0.18, metalness: 0.1 }));
    const browMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x573920, roughness: 0.82 }));
    const tongueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd96e7d, roughness: 0.42 }));
    const mouthDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2e241e, roughness: 0.65 }));
    const blushMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xdc8c84, roughness: 0.75, transparent: true, opacity: 0.52 })
    );

    const grassTopMat = trackMat(new THREE.MeshStandardMaterial({ map: grassTopTex, roughness: 0.9 }));
    const grassSideMat = trackMat(new THREE.MeshStandardMaterial({ map: grassSideTex, roughness: 0.9 }));
    const dirtMat = trackMat(new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.92 }));

    // Root turntable group (rotates gently with drag)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // === 1. MINECRAFT DOJO GRASS BLOCK + DARK STONE PLINTH ===
    const pedestalGeo = trackGeo(new THREE.BoxGeometry(2.08, 0.42, 2.08));
    const pedestal = new THREE.Mesh(pedestalGeo, [
      grassSideMat,
      grassSideMat,
      grassTopMat,
      dirtMat,
      grassSideMat,
      grassSideMat,
    ]);
    pedestal.position.set(0, -0.21, 0);
    pedestal.receiveShadow = true;
    stageGroup.add(pedestal);

    const dojoStoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262d38, roughness: 0.88, metalness: 0.12 }));
    const dojoLanternMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.65, roughness: 0.3 })
    );
    const stonePlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.58, 0.24, 2.58)), dojoStoneMat);
    stonePlinth.position.set(0, -0.54, 0);
    stonePlinth.receiveShadow = true;
    stageGroup.add(stonePlinth);

    [
      [-1.12, -1.12],
      [1.12, -1.12],
      [-1.12, 1.12],
      [1.12, 1.12],
    ].forEach(([lx, lz]) => {
      const lantern = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.14, 0.18)), dojoLanternMat);
      lantern.position.set(lx, -0.35, lz);
      stageGroup.add(lantern);
    });

    // Soft pixel wildflowers on the grass block
    const stemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b7834, roughness: 0.85 }));
    const redFlowerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc24944, roughness: 0.68 }));
    const yellowFlowerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdcb44c, roughness: 0.68 }));
    const addFlower = (x: number, z: number, petalMat: THREE.Material) => {
      const fGroup = new THREE.Group();
      const stem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.15, 0.06)), stemMat);
      stem.position.y = 0.075;
      const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.11, 0.13)), petalMat);
      head.position.y = 0.16;
      fGroup.add(stem, head);
      fGroup.position.set(x, 0, z);
      stageGroup.add(fGroup);
    };
    addFlower(-0.78, 0.65, redFlowerMat);
    addFlower(0.8, 0.58, yellowFlowerMat);
    addFlower(-0.7, -0.7, yellowFlowerMat);

    // === 2. COMPOSITE 3D MINECRAFT PUPPY (WUSCHEL) ===
    const dogRoot = new THREE.Group();
    // Turn dog slightly 3/4 toward viewer for great 3D silhouette!
    dogRoot.rotation.y = 0.22;
    stageGroup.add(dogRoot);

    const bodyBounceGroup = new THREE.Group();
    dogRoot.add(bodyBounceGroup);

    // Torso (Primary Silhouette)
    const torsoMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.82, 0.62, 1.06)), furMat);
    torsoMesh.position.set(0, 0.66, -0.05);
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    bodyBounceGroup.add(torsoMesh);

    // Fluffy cream chest tuft (Secondary Read)
    const chestTuft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.46, 0.22)), creamMat);
    chestTuft.position.set(0, 0.64, 0.45);
    chestTuft.castShadow = true;
    bodyBounceGroup.add(chestTuft);

    // Red Minecraft Collar + Shiny Gold Tag (Accent Detail)
    const collar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.14, 0.34)), collarMat);
    collar.position.set(0, 0.86, 0.44);
    collar.castShadow = true;
    bodyBounceGroup.add(collar);

    const goldTag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.14, 0.06)), goldTagMat);
    goldTag.position.set(0, 0.74, 0.62);
    bodyBounceGroup.add(goldTag);

    // 4 Articulated Legs (bottom-grounded at y=0)
    const makeLeg = (x: number, z: number) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(x, 0.42, z);
      const upper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.32, 0.24)), furMat);
      upper.position.set(0, -0.16, 0);
      upper.castShadow = true;
      const paw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.25, 0.12, 0.26)), creamMat);
      paw.position.set(0, -0.36, 0.01);
      paw.castShadow = true;
      legPivot.add(upper, paw);
      bodyBounceGroup.add(legPivot);
      return legPivot;
    };

    const legFL = makeLeg(-0.24, 0.34);
    const legFR = makeLeg(0.24, 0.34);
    const legBL = makeLeg(-0.24, -0.4);
    const legBR = makeLeg(0.24, -0.4);

    // Articulated Wagging Tail
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.82, -0.58);
    bodyBounceGroup.add(tailPivot);

    const tailBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.48, 0.22)), darkFurMat);
    tailBase.position.set(0, 0.2, -0.08);
    tailBase.rotation.x = -0.42;
    tailBase.castShadow = true;
    tailPivot.add(tailBase);

    const tailTip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.22, 0.24)), creamMat);
    tailTip.position.set(0, 0.46, -0.2);
    tailTip.rotation.x = -0.42;
    tailTip.castShadow = true;
    tailPivot.add(tailTip);

    // === ARTICULATED HEAD GROUP (Turns smoothly toward cursor & expresses emotions!) ===
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.02, 0.48);
    bodyBounceGroup.add(headPivot);

    // Main Head Cube
    const headCube = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.78, 0.8)), furMat);
    headCube.position.set(0, 0.32, 0.04);
    headCube.castShadow = true;
    headPivot.add(headCube);

    // Cute Fluffy Voxel Tuft on top of head
    const tuft1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.14, 0.26)), creamMat);
    tuft1.position.set(0, 0.76, 0.12);
    const tuft2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.1, 0.18)), furMat);
    tuft2.position.set(-0.14, 0.74, 0.02);
    headPivot.add(tuft1, tuft2);

    // Articulated Ears
    const makeEar = (side: -1 | 1) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.34, 0.68, 0.02);
      const earOuter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.34, 0.18)), darkFurMat);
      earOuter.position.set(0, 0.16, 0);
      earOuter.castShadow = true;
      const earInner = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.22, 0.04)), earInnerMat);
      earInner.position.set(0, 0.15, 0.085);
      earPivot.add(earOuter, earInner);
      headPivot.add(earPivot);
      return earPivot;
    };
    const leftEar = makeEar(-1);
    const rightEar = makeEar(1);

    // Expressive Eyes (each in its own group so blinking and winking work cleanly!)
    const makeEye = (side: -1 | 1) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.21, 0.39, 0.45);
      const sclera = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.18, 0.04)), scleraMat);
      const pupil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.16, 0.05)), pupilMat);
      pupil.position.set(-side * 0.02, -0.005, 0.012);
      const glint = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.05, 0.06)), scleraMat);
      glint.position.set(-side * 0.045, 0.035, 0.018);
      eyeGroup.add(sclera, pupil, glint);
      headPivot.add(eyeGroup);
      return eyeGroup;
    };
    const leftEye = makeEye(-1);
    const rightEye = makeEye(1);

    // Happy Wink Bar (shown on right eye when winking)
    const winkBarGroup = new THREE.Group();
    winkBarGroup.position.set(0.21, 0.38, 0.46);
    const winkTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.055, 0.04)), pupilMat);
    winkTop.rotation.z = 0.25;
    winkTop.position.set(0, 0.02, 0);
    const winkBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.05, 0.04)), pupilMat);
    winkBot.rotation.z = -0.25;
    winkBot.position.set(0, -0.02, 0);
    winkBarGroup.add(winkTop, winkBot);
    winkBarGroup.visible = false;
    headPivot.add(winkBarGroup);

    // Articulated 3D Eyebrows (Furrowed V-brow when frowning!)
    const leftBrow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.075, 0.08)), browMat);
    leftBrow.position.set(-0.21, 0.54, 0.46);
    const rightBrow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.075, 0.08)), browMat);
    rightBrow.position.set(0.21, 0.54, 0.46);
    headPivot.add(leftBrow, rightBrow);

    // Forehead wrinkle crease (visible on frown!)
    const frownCrease = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.12, 0.05)), darkFurMat);
    frownCrease.position.set(0, 0.53, 0.455);
    frownCrease.visible = false;
    headPivot.add(frownCrease);

    // Rosy happy cheeks
    const leftCheek = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.07, 0.03)), blushMat);
    leftCheek.position.set(-0.31, 0.24, 0.445);
    const rightCheek = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.07, 0.03)), blushMat);
    rightCheek.position.set(0.31, 0.24, 0.445);
    headPivot.add(leftCheek, rightCheek);

    // Snout, Nose, Mouth & Panting Tongue
    const snout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.3, 0.34)), creamMat);
    snout.position.set(0, 0.16, 0.52);
    snout.castShadow = true;
    headPivot.add(snout);

    const nose = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.11, 0.09)), noseMat);
    nose.position.set(0, 0.25, 0.69);
    headPivot.add(nose);

    const mouthHappy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.055, 0.04)), mouthDarkMat);
    mouthHappy.position.set(0, 0.11, 0.685);
    headPivot.add(mouthHappy);

    const tongue = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.14, 0.05)), tongueMat);
    tongue.position.set(0, 0.04, 0.7);
    headPivot.add(tongue);

    // Frown mouth corners (visible when mood === 'frown')
    const frownMouthGroup = new THREE.Group();
    const fCenter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.048, 0.04)), mouthDarkMat);
    fCenter.position.set(0, 0.11, 0.69);
    const fLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.06, 0.04)), mouthDarkMat);
    fLeft.position.set(-0.11, 0.08, 0.69);
    const fRight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.06, 0.04)), mouthDarkMat);
    fRight.position.set(0.11, 0.08, 0.69);
    frownMouthGroup.add(fCenter, fLeft, fRight);
    frownMouthGroup.visible = false;
    headPivot.add(frownMouthGroup);

    // === 2B. KARATE-SENSEI HEADBAND + PROGRESSIVE EVOLUTION GEAR (5 TIERS) ===
    const senseiBandMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa83b32, roughness: 0.7 }));
    const senseiBandGroup = new THREE.Group();
    const hBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.12, 0.84)), senseiBandMat);
    hBand.position.set(0, 0.63, 0.04);
    const hKnot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.14, 0.1)), senseiBandMat);
    hKnot.position.set(0, 0.62, -0.4);
    const hTailLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.28, 0.06)), senseiBandMat);
    hTailLeft.position.set(-0.08, 0.46, -0.44);
    hTailLeft.rotation.z = 0.22;
    hTailLeft.rotation.x = 0.25;
    const hTailRight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.24, 0.06)), senseiBandMat);
    hTailRight.position.set(0.08, 0.48, -0.44);
    hTailRight.rotation.z = -0.22;
    hTailRight.rotation.x = 0.25;
    senseiBandGroup.add(hBand, hKnot, hTailLeft, hTailRight);
    headPivot.add(senseiBandGroup);

    const scoutScarfMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b7fa3, roughness: 0.72 }));
    const leatherMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x734d2e, roughness: 0.86 }));
    const emeraldGemMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x459e5c, emissive: 0x164a24, roughness: 0.28, metalness: 0.2 })
    );
    const rubyGemMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb83c42, emissive: 0x451215, roughness: 0.28, metalness: 0.2 })
    );
    const ironArmorMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xbac4cf, roughness: 0.34, metalness: 0.74 }));
    const ironDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7b8794, roughness: 0.4, metalness: 0.68 }));
    const goldArmorMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd4a63a, emissive: 0x332100, roughness: 0.26, metalness: 0.82 })
    );
    const diamondArmorMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5baec7, emissive: 0x11495c, roughness: 0.22, metalness: 0.52 })
    );
    const heroCapeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9c3330, roughness: 0.76 }));
    const royalCapeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5d418c, roughness: 0.72 }));

    // --- TIER 2 (Lv 3-4): Smaragd-Späher (Blue Scarf + Emerald Gem + Leather Backpack) ---
    const tier2BodyGroup = new THREE.Group();
    const scarfNeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.15, 0.38)), scoutScarfMat);
    scarfNeck.position.set(0, 0.87, 0.43);
    const scarfTriangle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.24, 0.08)), scoutScarfMat);
    scarfTriangle.position.set(0, 0.72, 0.61);
    const emeraldCollarGem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.14, 0.08)), emeraldGemMat);
    emeraldCollarGem.position.set(0, 0.75, 0.65);
    const backpackMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.34, 0.46)), leatherMat);
    backpackMain.position.set(0, 1.06, -0.14);
    backpackMain.castShadow = true;
    const backpackFlap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.09, 0.48)), darkFurMat);
    backpackFlap.position.set(0, 1.22, -0.14);
    const backpackBuckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.1, 0.06)), goldTagMat);
    backpackBuckle.position.set(0, 1.12, -0.39);
    tier2BodyGroup.add(scarfNeck, scarfTriangle, emeraldCollarGem, backpackMain, backpackFlap, backpackBuckle);
    bodyBounceGroup.add(tier2BodyGroup);

    // --- TIER 3 (Lv 5-7): Eisen-Ritter (Iron Helmet Crest + Chestplate + Red Cape) ---
    const tier3HeadGroup = new THREE.Group();
    const ironBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.2, 0.86)), ironArmorMat);
    ironBand.position.set(0, 0.64, 0.04);
    const ironNoseGuard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.18, 0.08)), ironDarkMat);
    ironNoseGuard.position.set(0, 0.54, 0.47);
    const ironCrest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.12, 0.22)), emeraldGemMat);
    ironCrest.position.set(0, 0.66, 0.47);
    tier3HeadGroup.add(ironBand, ironNoseGuard, ironCrest);
    headPivot.add(tier3HeadGroup);

    const tier3BodyGroup = new THREE.Group();
    const ironChest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.88, 0.42, 0.46)), ironArmorMat);
    ironChest.position.set(0, 0.72, 0.34);
    const ironSaddle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.88, 0.14, 0.72)), ironDarkMat);
    ironSaddle.position.set(0, 0.96, -0.08);
    tier3BodyGroup.add(ironChest, ironSaddle);
    bodyBounceGroup.add(tier3BodyGroup);

    const capePivot = new THREE.Group();
    capePivot.position.set(0, 0.98, 0.12);
    bodyBounceGroup.add(capePivot);

    const redCapeMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.08, 0.96)), heroCapeMat);
    redCapeMesh.position.set(0, 0.02, -0.46);
    redCapeMesh.rotation.x = 0.22;
    const redCapeGoldTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, 0.09, 0.14)), goldArmorMat);
    redCapeGoldTrim.position.set(0, -0.08, -0.92);
    redCapeGoldTrim.rotation.x = 0.22;
    const royalCapeMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.8, 0.09, 1.02)), royalCapeMat);
    royalCapeMesh.position.set(0, 0.02, -0.49);
    royalCapeMesh.rotation.x = 0.22;
    const royalCapeDiamondTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.82, 0.1, 0.16)), diamondArmorMat);
    royalCapeDiamondTrim.position.set(0, -0.09, -0.98);
    royalCapeDiamondTrim.rotation.x = 0.22;
    capePivot.add(redCapeMesh, redCapeGoldTrim, royalCapeMesh, royalCapeDiamondTrim);

    // --- TIER 4 (Lv 8-10): Gold-Champion (3D Minecraft Golden Crown + Gold Pauldrons) ---
    const tier4HeadGroup = new THREE.Group();
    const crownBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.14, 0.62)), goldArmorMat);
    crownBase.position.set(0, 0.78, 0.06);
    const prongPositions: Array<[number, number]> = [
      [-0.26, 0.32],
      [0, 0.34],
      [0.26, 0.32],
      [-0.26, -0.2],
      [0.26, -0.2],
    ];
    prongPositions.forEach(([px, pz], idx) => {
      const h = idx === 1 ? 0.2 : 0.14;
      const prong = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, h, 0.12)), goldArmorMat);
      prong.position.set(px, 0.85 + h / 2, pz);
      tier4HeadGroup.add(prong);
    });
    const crownFrontGem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.12, 0.08)), rubyGemMat);
    crownFrontGem.position.set(0, 0.82, 0.38);
    const crownSideGemL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.1, 0.08)), emeraldGemMat);
    crownSideGemL.position.set(-0.22, 0.8, 0.38);
    const crownSideGemR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.1, 0.08)), emeraldGemMat);
    crownSideGemR.position.set(0.22, 0.8, 0.38);
    tier4HeadGroup.add(crownBase, crownFrontGem, crownSideGemL, crownSideGemR);
    headPivot.add(tier4HeadGroup);

    const tier4BodyGroup = new THREE.Group();
    const goldChest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.44, 0.48)), goldArmorMat);
    goldChest.position.set(0, 0.72, 0.34);
    const goldPauldronL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.24, 0.36)), goldArmorMat);
    goldPauldronL.position.set(-0.46, 0.82, 0.26);
    const goldPauldronR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.24, 0.36)), goldArmorMat);
    goldPauldronR.position.set(0.46, 0.82, 0.26);
    const goldChestRuby = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.16, 0.08)), rubyGemMat);
    goldChestRuby.position.set(0, 0.74, 0.6);
    tier4BodyGroup.add(goldChest, goldPauldronL, goldPauldronR, goldChestRuby);
    bodyBounceGroup.add(tier4BodyGroup);

    // --- TIER 5 (Lv 11+): Diamant-Legende (Diamond Armor, Diamond Crown Jewels & Orbiting Crystals) ---
    const tier5BodyGroup = new THREE.Group();
    const diaChest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.46, 0.5)), diamondArmorMat);
    diaChest.position.set(0, 0.72, 0.34);
    const diaPauldronL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.26, 0.38)), diamondArmorMat);
    diaPauldronL.position.set(-0.47, 0.83, 0.26);
    const diaPauldronR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.26, 0.38)), diamondArmorMat);
    diaPauldronR.position.set(0.47, 0.83, 0.26);
    const diaChestCrest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.18, 0.09)), goldArmorMat);
    diaChestCrest.position.set(0, 0.74, 0.61);
    tier5BodyGroup.add(diaChest, diaPauldronL, diaPauldronR, diaChestCrest);
    bodyBounceGroup.add(tier5BodyGroup);

    // Orbiting Glowing Diamond & Emerald Voxel Crystals (Tier 5 Legend Aura!)
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, 1.05, 0.05);
    const orbitCrystals: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i += 1) {
      const crystal = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.15, 0.15, 0.15)),
        i % 2 === 0 ? diamondArmorMat : emeraldGemMat
      );
      orbitGroup.add(crystal);
      orbitCrystals.push(crystal);
    }
    stageGroup.add(orbitGroup);

    // === 3D REACTION PARTICLES ===
    const particles: BurstParticle[] = [];
    const particleGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.12, 0.12));
    const heartParticleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf03e4d, emissive: 0x6b1018, roughness: 0.3 }));
    const emeraldParticleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x38d95b, emissive: 0x0f5c20, roughness: 0.2, metalness: 0.2 }));
    const goldParticleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffc833, emissive: 0x704800, roughness: 0.2, metalness: 0.6 }));
    const frownParticleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6c7582, roughness: 0.7 }));

    const spawnBurst = (type: 'heart' | 'emerald' | 'frown') => {
      const count = type === 'frown' ? 4 : 8;
      for (let i = 0; i < count; i += 1) {
        const mat =
          type === 'frown'
            ? frownParticleMat
            : type === 'emerald'
              ? i % 2 === 0
                ? emeraldParticleMat
                : goldParticleMat
              : i % 2 === 0
                ? heartParticleMat
                : goldParticleMat;
        const m = new THREE.Mesh(particleGeo, mat);
        m.position.set(
          (Math.random() - 0.5) * 0.7,
          1.45 + Math.random() * 0.35,
          0.25 + (Math.random() - 0.5) * 0.5
        );
        stageGroup.add(m);
        particles.push({
          mesh: m,
          vx: (Math.random() - 0.5) * 1.4,
          vy: type === 'frown' ? 0.6 + Math.random() * 0.4 : 1.5 + Math.random() * 1.1,
          vz: (Math.random() - 0.5) * 1.1,
          life: 0,
          maxLife: 0.85 + Math.random() * 0.45,
        });
      }
    };
    spawnBurstRef.current = spawnBurst;

    // Global gentle cursor look-tracking (so Wuschel turns his head toward wherever you move!)
    const handleGlobalPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = THREE.MathUtils.clamp((e.clientX - cx) / 380, -1, 1);
      const ny = THREE.MathUtils.clamp((e.clientY - cy) / 320, -1, 1);
      pointerTargetRef.current.x = nx;
      pointerTargetRef.current.y = ny;
    };
    window.addEventListener('pointermove', handleGlobalPointer, { passive: true });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation Loop with Software-WebGL Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let blinkTimer = 2.6;
    let blinkDuration = 0;
    let lookWanderTimer = 2.0;
    let wanderYaw = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      if (petTimerRef.current > 0) {
        petTimerRef.current = Math.max(0, petTimerRef.current - delta);
      }

      const activeMood: WuschelMood = petTimerRef.current > 0 ? 'celebrate' : moodRef.current;

      // Idle playful head glance every few seconds
      lookWanderTimer -= delta;
      if (lookWanderTimer <= 0) {
        lookWanderTimer = 2.4 + Math.random() * 2.2;
        wanderYaw = (Math.random() - 0.5) * 0.34;
      }

      // Natural blinking
      blinkTimer -= delta;
      if (blinkTimer <= 0) {
        blinkDuration = 0.14;
        blinkTimer = 2.6 + Math.random() * 2.5;
      }
      if (blinkDuration > 0) {
        blinkDuration = Math.max(0, blinkDuration - delta);
      }
      const isBlinking = blinkDuration > 0 && activeMood !== 'celebrate';

      // Physics rotational momentum / inertia after flick-release, then gentle settle!
      if (!isDraggingRef.current) {
        if (Math.abs(dragVelRef.current) > 0.08) {
          dragYawRef.current += dragVelRef.current * delta;
          dragVelRef.current *= Math.exp(-3.4 * delta);
        } else {
          dragVelRef.current = 0;
          // Normalize angle to [-PI, PI] before gently easing toward front
          const wrapped = Math.atan2(Math.sin(dragYawRef.current), Math.cos(dragYawRef.current));
          dragYawRef.current = THREE.MathUtils.damp(wrapped, 0, 1.4, delta);
        }
      }
      stageGroup.rotation.y = dragYawRef.current;

      // === BODY JUMP & BREATHE KINEMATICS ===
      let targetBodyY = Math.sin(elapsed * 2.6) * 0.025;
      let targetDogSpin = 0.22;
      if (activeMood === 'celebrate') {
        const hop = Math.abs(Math.sin(elapsed * 7.2));
        targetBodyY = hop * 0.34;
        // Cute joyful wiggle / spin on pet!
        if (petTimerRef.current > 0) {
          targetDogSpin = 0.22 + (1 - petTimerRef.current / 1.15) * Math.PI * 2;
        } else {
          targetDogSpin = 0.22 + Math.sin(elapsed * 5) * 0.18;
        }
      } else if (activeMood === 'frown') {
        targetBodyY = -0.04;
      }

      bodyBounceGroup.position.y = THREE.MathUtils.damp(bodyBounceGroup.position.y, targetBodyY, 12, delta);
      dogRoot.rotation.y =
        petTimerRef.current > 0
          ? targetDogSpin
          : THREE.MathUtils.damp(dogRoot.rotation.y, targetDogSpin, 8, delta);

      // Leg trot / bounce pose during jumps
      const legSwing = activeMood === 'celebrate' ? Math.sin(elapsed * 14.4) * 0.38 : 0;
      legFL.rotation.x = THREE.MathUtils.damp(legFL.rotation.x, legSwing, 12, delta);
      legBR.rotation.x = THREE.MathUtils.damp(legBR.rotation.x, legSwing, 12, delta);
      legFR.rotation.x = THREE.MathUtils.damp(legFR.rotation.x, -legSwing, 12, delta);
      legBL.rotation.x = THREE.MathUtils.damp(legBL.rotation.x, -legSwing, 12, delta);

      // === TAIL WAGGING ===
      if (activeMood === 'frown') {
        tailPivot.rotation.z = THREE.MathUtils.damp(tailPivot.rotation.z, 0, 8, delta);
        tailPivot.rotation.x = THREE.MathUtils.damp(tailPivot.rotation.x, -0.75, 8, delta);
      } else {
        const wagSpeed = activeMood === 'celebrate' || activeMood === 'wink' ? 17 : activeMood === 'curious' ? 7 : 11;
        const wagAmp = activeMood === 'celebrate' ? 0.65 : activeMood === 'wink' ? 0.55 : 0.42;
        tailPivot.rotation.z = Math.sin(elapsed * wagSpeed) * wagAmp;
        tailPivot.rotation.x = THREE.MathUtils.damp(tailPivot.rotation.x, 0.15, 8, delta);
      }

      // === HEAD TRACKING & EXPRESSIVE TILT ===
      const targetHeadYaw = pointerTargetRef.current.x * 0.45 + wanderYaw * 0.45;
      const targetHeadPitch =
        pointerTargetRef.current.y * 0.22 +
        (activeMood === 'frown' ? 0.14 : activeMood === 'celebrate' ? -0.1 : 0);
      const targetHeadRoll =
        activeMood === 'curious'
          ? 0.24
          : activeMood === 'wink'
            ? -0.14
            : activeMood === 'frown'
              ? -0.09
              : Math.sin(elapsed * 1.9) * 0.04;

      headPivot.rotation.y = THREE.MathUtils.damp(headPivot.rotation.y, targetHeadYaw, 7, delta);
      headPivot.rotation.x = THREE.MathUtils.damp(headPivot.rotation.x, targetHeadPitch, 7, delta);
      headPivot.rotation.z = THREE.MathUtils.damp(headPivot.rotation.z, targetHeadRoll, 8, delta);

      // === EARS ===
      const leftEarTargetZ = activeMood === 'frown' ? 0.52 : activeMood === 'curious' ? -0.12 : 0.06;
      const rightEarTargetZ = activeMood === 'frown' ? -0.52 : activeMood === 'curious' ? -0.25 : -0.06;
      leftEar.rotation.z = THREE.MathUtils.damp(leftEar.rotation.z, leftEarTargetZ, 9, delta);
      rightEar.rotation.z = THREE.MathUtils.damp(rightEar.rotation.z, rightEarTargetZ, 9, delta);

      // === EYEBROWS & FOREHEAD FROWN ===
      const leftBrowRot = activeMood === 'frown' ? -0.34 : activeMood === 'celebrate' ? 0.12 : 0;
      const rightBrowRot = activeMood === 'frown' ? 0.34 : activeMood === 'celebrate' ? -0.12 : 0;
      const leftBrowY =
        activeMood === 'frown' ? 0.51 : activeMood === 'celebrate' || activeMood === 'curious' ? 0.58 : 0.55;
      const rightBrowY =
        activeMood === 'frown' ? 0.51 : activeMood === 'celebrate' || activeMood === 'wink' ? 0.58 : 0.55;

      leftBrow.rotation.z = THREE.MathUtils.damp(leftBrow.rotation.z, leftBrowRot, 12, delta);
      rightBrow.rotation.z = THREE.MathUtils.damp(rightBrow.rotation.z, rightBrowRot, 12, delta);
      leftBrow.position.y = THREE.MathUtils.damp(leftBrow.position.y, leftBrowY, 12, delta);
      rightBrow.position.y = THREE.MathUtils.damp(rightBrow.position.y, rightBrowY, 12, delta);
      frownCrease.visible = activeMood === 'frown';

      // === EYES, WINK & BLINK ===
      const isWinking = activeMood === 'wink';
      leftEye.scale.y = isBlinking ? 0.12 : 1;
      rightEye.visible = !isWinking;
      rightEye.scale.y = isBlinking ? 0.12 : 1;
      winkBarGroup.visible = isWinking;

      // Cheeks
      const showBlush = activeMood === 'happy' || activeMood === 'wink' || activeMood === 'celebrate';
      leftCheek.visible = showBlush;
      rightCheek.visible = showBlush;

      // Mouth & Tongue
      const isFrowning = activeMood === 'frown';
      mouthHappy.visible = !isFrowning;
      frownMouthGroup.visible = isFrowning;
      tongue.visible = !isFrowning && activeMood !== 'curious';
      if (tongue.visible) {
        tongue.position.y = 0.04 + Math.sin(elapsed * 9) * 0.018;
      }

      // === PROGRESSIVE EVOLUTION GEAR VISIBILITY & MOTION ===
      const evoInfo = getWuschelEvolution(levelRef.current);
      const evoTier = evoInfo.tier;
      senseiBandGroup.visible = evoTier <= 2;
      if (senseiBandGroup.visible) {
        senseiBandMat.color.set(evoInfo.beltColor);
      }
      tier2BodyGroup.visible = evoTier === 2;
      tier3HeadGroup.visible = evoTier === 3;
      tier3BodyGroup.visible = evoTier === 3;
      tier4HeadGroup.visible = evoTier >= 4;
      tier4BodyGroup.visible = evoTier === 4;
      tier5BodyGroup.visible = evoTier === 5;

      // Cape visibility & gentle flutter for Tier 3, 4 & 5
      capePivot.visible = evoTier >= 3;
      if (capePivot.visible) {
        redCapeMesh.visible = evoTier === 3 || evoTier === 4;
        redCapeGoldTrim.visible = evoTier === 4;
        royalCapeMesh.visible = evoTier === 5;
        royalCapeDiamondTrim.visible = evoTier === 5;
        const capeFlutter =
          activeMood === 'celebrate'
            ? 0.25 + Math.sin(elapsed * 14) * 0.14
            : Math.sin(elapsed * 3.4) * 0.06;
        capePivot.rotation.x = capeFlutter;
      }

      // Orbiting Legend Crystals (Tier 5)
      orbitGroup.visible = evoTier === 5;
      if (orbitGroup.visible) {
        orbitCrystals.forEach((crystal, idx) => {
          const angle = elapsed * 1.65 + (idx * Math.PI) / 2;
          crystal.position.set(
            Math.cos(angle) * 1.0,
            Math.sin(elapsed * 2.8 + idx) * 0.18,
            Math.sin(angle) * 1.0
          );
          crystal.rotation.x = elapsed * 2.1 + idx;
          crystal.rotation.y = elapsed * 2.6 + idx;
        });
      }

      // === UPDATE 3D REACTION PARTICLES ===
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += delta;
        if (p.life >= p.maxLife) {
          stageGroup.remove(p.mesh);
          particles.splice(i, 1);
          continue;
        }
        p.vy -= 2.2 * delta;
        p.mesh.position.x += p.vx * delta;
        p.mesh.position.y += p.vy * delta;
        p.mesh.position.z += p.vz * delta;
        p.mesh.rotation.x += 4 * delta;
        p.mesh.rotation.y += 5 * delta;
        const s = Math.max(0.01, 1 - p.life / p.maxLife);
        p.mesh.scale.setScalar(s);
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      window.removeEventListener('pointermove', handleGlobalPointer);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      particles.forEach((p) => stageGroup.remove(p.mesh));
      disposablesGeo.forEach((g) => g.dispose());
      disposablesMat.forEach((m) => m.dispose());
      disposablesTex.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [size]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    isDraggingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    dragStartXRef.current = e.clientX;
    dragStartYRef.current = e.clientY;
    dragLastXRef.current = e.clientX;
    dragStartTimeRef.current = performance.now();
    dragLastTimeRef.current = dragStartTimeRef.current;
    dragMovedRef.current = false;
    dragVelRef.current = 0;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if unsupported
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return;
    const now = performance.now();
    const dx = e.clientX - dragLastXRef.current;
    const dtSec = Math.max(0.008, (now - dragLastTimeRef.current) / 1000);
    if (Math.hypot(e.clientX - dragStartXRef.current, e.clientY - dragStartYRef.current) > 8) {
      dragMovedRef.current = true;
    }
    const deltaYaw = dx * 0.015;
    dragYawRef.current += deltaYaw;
    const instVel = THREE.MathUtils.clamp(deltaYaw / dtSec, -14, 14);
    dragVelRef.current = dragVelRef.current * 0.35 + instVel * 0.65;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = now;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      if (activePointerIdRef.current !== null && e.currentTarget.hasPointerCapture(activePointerIdRef.current)) {
        e.currentTarget.releasePointerCapture(activePointerIdRef.current);
      }
    } catch {
      // Ignore
    }
    activePointerIdRef.current = null;
    const elapsedMs = performance.now() - dragStartTimeRef.current;
    if (!dragMovedRef.current && elapsedMs < 320 && interactive) {
      // Tapped to pet Wuschel!
      dragVelRef.current = 0;
      playHappyBark(soundRef.current);
      petTimerRef.current = 1.15;
      spawnBurstRef.current?.('heart');
    }
  };

  const dims = SIZE_MAP[size];

  if (webglFailed) {
    return (
      <div
        className={`mc-slot flex items-center justify-center font-pixel text-sm text-[#1e1c18] ${className}`}
        style={{ width: dims.width, height: dims.height }}
      >
        Wuschel
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={interactive ? 0 : -1}
      aria-label="3D-Voxel-Hund Wuschel – antippen zum Streicheln oder wischen zum Drehen"
      title={interactive ? 'Antippen zum Streicheln · Wischen zum Drehen!' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          playHappyBark(soundRef.current);
          petTimerRef.current = 1.15;
          spawnBurstRef.current?.('heart');
        }
      }}
      className={`relative select-none border-3 border-[#3d3024] bg-[#151a23] shadow-[inset_0_2px_0_rgba(255,255,255,0.08),0_4px_0_#0d1017] overflow-hidden max-w-full ${
        interactive ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
      } ${className}`}
      style={{
        width: dims.width,
        maxWidth: '100%',
        aspectRatio: `${dims.width} / ${dims.height}`,
        touchAction: 'none',
      }}
    >
      <div ref={mountRef} className="w-full h-full relative z-10" />
    </div>
  );
};
