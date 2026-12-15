let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'square',
  gainVal = 0.08,
  delay = 0,
  endFreq?: number
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
    }
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(gainVal, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.025);
  } catch {
    // Ignore autoplay restrictions
  }
}

export function playBlockClick(enabled: boolean): void {
  if (!enabled) return;
  playTone(420, 0.048, 'square', 0.055, 0, 270);
  playTone(195, 0.042, 'triangle', 0.06, 0.01);
}

export function playToggleSound(enabled: boolean, isOn: boolean): void {
  if (!enabled) return;
  if (isOn) {
    playTone(340, 0.055, 'square', 0.06, 0);
    playTone(580, 0.09, 'triangle', 0.08, 0.045);
  } else {
    playTone(430, 0.055, 'square', 0.05, 0);
    playTone(230, 0.09, 'triangle', 0.065, 0.045);
  }
}

export function playRoundStartSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(130.81, 0.28, 'triangle', 0.12, 0);
  playTone(261.63, 0.13, 'square', 0.07, 0.03);
  playTone(329.63, 0.13, 'square', 0.075, 0.11);
  playTone(392.0, 0.14, 'square', 0.08, 0.19);
  playTone(523.25, 0.32, 'triangle', 0.12, 0.27);
  playTone(783.99, 0.26, 'sine', 0.085, 0.31);
  playTone(1046.5, 0.36, 'triangle', 0.095, 0.36);
}

export function playCorrectSound(enabled: boolean, streak = 1): void {
  if (!enabled) return;
  const semitoneBoost = Math.pow(1.06, Math.min(5, Math.max(0, streak - 1)));
  const base = 587.33 * semitoneBoost;
  playTone(base, 0.11, 'triangle', 0.11, 0);
  playTone(base * 1.25, 0.12, 'triangle', 0.115, 0.07);
  playTone(base * 1.5, 0.24, 'sine', 0.12, 0.14);
  playTone(base * 2.0, 0.2, 'triangle', 0.075, 0.19);
}

export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(300, 0.14, 'sawtooth', 0.065, 0, 215);
  playTone(220, 0.18, 'triangle', 0.105, 0.1, 140);
  playTone(135, 0.26, 'sine', 0.1, 0.2, 100);
}

export function playHintSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(660, 0.1, 'sine', 0.08, 0);
  playTone(880, 0.12, 'sine', 0.085, 0.07);
  playTone(1174.66, 0.2, 'triangle', 0.09, 0.14);
}

/**
 * Rich, celebratory Victory Fanfare (bold brass + chord harmony!)
 */
export function playVictorySound(enabled: boolean): void {
  if (!enabled) return;
  // Warm heroic bass foundation
  playTone(130.81, 0.32, 'triangle', 0.13, 0);
  playTone(196.0, 0.28, 'triangle', 0.12, 0.32);
  playTone(261.63, 0.65, 'triangle', 0.14, 0.56);

  // Triumphant brass melody: C5 - E5 - G5 - C6 - G5 - C6!
  playTone(523.25, 0.13, 'square', 0.08, 0);
  playTone(659.25, 0.13, 'square', 0.085, 0.12);
  playTone(783.99, 0.15, 'square', 0.09, 0.24);
  playTone(1046.5, 0.22, 'triangle', 0.13, 0.38);
  playTone(783.99, 0.14, 'square', 0.08, 0.54);
  playTone(1046.5, 0.52, 'triangle', 0.14, 0.66);
  playTone(1318.51, 0.52, 'sine', 0.11, 0.68);
  playTone(1567.98, 0.44, 'triangle', 0.08, 0.74);
}

/**
 * Unmistakable, sympathetic yet expressive Defeat Melody
 */
export function playDefeatSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(146.83, 0.34, 'triangle', 0.12, 0);
  playTone(130.81, 0.34, 'triangle', 0.12, 0.28);
  playTone(110.0, 0.55, 'triangle', 0.13, 0.56, 98.0);

  playTone(392.0, 0.2, 'sawtooth', 0.065, 0, 369.99);
  playTone(349.23, 0.22, 'sawtooth', 0.065, 0.24, 329.63);
  playTone(311.13, 0.26, 'triangle', 0.1, 0.48, 293.66);
  playTone(261.63, 0.48, 'sine', 0.11, 0.72, 220.0);
}

/**
 * Angry Birds-style crisp Star Pop chime (1★, 2★, 3★ ascending excitement!)
 */
export function playStarPopSound(enabled: boolean, starNumber: 1 | 2 | 3): void {
  if (!enabled) return;
  const pitches: Record<1 | 2 | 3, number[]> = {
    1: [523.25, 659.25, 783.99],
    2: [659.25, 783.99, 1046.5],
    3: [783.99, 1046.5, 1318.51, 1567.98],
  };
  const seq = pitches[starNumber];
  seq.forEach((freq, idx) => {
    playTone(freq, 0.2 + idx * 0.04, idx === seq.length - 1 ? 'triangle' : 'sine', 0.11, idx * 0.055);
  });
}

/**
 * Dramatic Pokémon-style Monster Evolution Fanfare!
 */
export function playEvolutionFanfareSound(enabled: boolean): void {
  if (!enabled) return;
  // Swirling build-up
  const rise = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99];
  rise.forEach((f, idx) => {
    playTone(f, 0.1, 'triangle', 0.095, idx * 0.07);
  });
  // Radiant evolution burst chord!
  playTone(261.63, 0.65, 'triangle', 0.14, 0.54);
  playTone(523.25, 0.6, 'square', 0.08, 0.54);
  playTone(659.25, 0.6, 'triangle', 0.12, 0.56);
  playTone(783.99, 0.6, 'sine', 0.12, 0.58);
  playTone(1046.5, 0.68, 'triangle', 0.14, 0.6);
  playTone(1567.98, 0.55, 'sine', 0.09, 0.66);
}

/**
 * Playful creature tap chirp/hop sound when player taps a 3D Monster!
 */
export function playMonsterTapSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(460, 0.09, 'triangle', 0.1, 0, 760);
  playTone(680, 0.12, 'sine', 0.095, 0.075, 980);
}

/**
 * Joyful cheer yip when a monster takes down a tough/boss mob!
 */
export function playMonsterCheerSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.09, 'triangle', 0.1, 0, 698.46);
  playTone(698.46, 0.1, 'triangle', 0.11, 0.09, 880);
  playTone(1046.5, 0.22, 'sine', 0.11, 0.18, 1174.66);
}

export function playHappyBark(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 0.12, 'triangle', 0.105, 0, 760);
  playTone(560, 0.13, 'triangle', 0.1, 0.14, 880);
}

export function playBossIntroSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(110, 0.3, 'sawtooth', 0.08, 0, 95);
  playTone(146.83, 0.26, 'square', 0.07, 0.16);
  playTone(164.81, 0.26, 'square', 0.075, 0.3);
  playTone(220, 0.45, 'sawtooth', 0.095, 0.44, 196);
  playTone(440, 0.38, 'triangle', 0.09, 0.48);
}

export function playBossHitSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(640, 0.08, 'sawtooth', 0.085, 0, 175);
  playTone(240, 0.13, 'square', 0.09, 0.04, 105);
  playTone(900, 0.16, 'triangle', 0.09, 0.09, 1240);
}

export function playChestLootSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.11, 'triangle', 0.1, 0);
  playTone(659.25, 0.11, 'triangle', 0.105, 0.08);
  playTone(783.99, 0.13, 'triangle', 0.11, 0.16);
  playTone(1046.5, 0.16, 'sine', 0.12, 0.24);
  playTone(1318.5, 0.36, 'triangle', 0.125, 0.32);
}

export function playTimerTickSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(820, 0.05, 'square', 0.055, 0, 640);
}

export function playSwordSlashSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(790, 0.07, 'sawtooth', 0.08, 0, 185);
  playTone(340, 0.1, 'square', 0.085, 0.04, 130);
  playTone(980, 0.14, 'triangle', 0.085, 0.08, 1320);
}

export function playMobHitPlayerSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(175, 0.16, 'sawtooth', 0.105, 0, 78);
  playTone(120, 0.2, 'square', 0.085, 0.06, 62);
}

export function playShieldBlockSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(480, 0.09, 'triangle', 0.095, 0, 660);
  playTone(920, 0.18, 'sine', 0.1, 0.06, 1260);
}

export function playPowerUpSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 0.09, 'triangle', 0.095, 0);
  playTone(659.25, 0.1, 'triangle', 0.1, 0.07);
  playTone(880, 0.13, 'sine', 0.11, 0.14);
  playTone(1318.5, 0.26, 'triangle', 0.105, 0.22);
}

export function playWaveClearSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(392, 0.11, 'square', 0.075, 0);
  playTone(523.25, 0.13, 'square', 0.085, 0.09);
  playTone(783.99, 0.24, 'triangle', 0.11, 0.18);
  playTone(1046.5, 0.28, 'sine', 0.105, 0.26);
}

export function playShopBuySound(enabled: boolean): void {
  if (!enabled) return;
  playTone(659.25, 0.09, 'triangle', 0.1, 0);
  playTone(987.77, 0.13, 'triangle', 0.11, 0.075);
  playTone(1318.5, 0.25, 'sine', 0.11, 0.15);
}

export function playFinisherFanfareSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(196.0, 0.15, 'sawtooth', 0.075, 0.0, 246.94);
  playTone(293.66, 0.15, 'sawtooth', 0.08, 0.13, 392.0);
  playTone(440.0, 0.17, 'triangle', 0.095, 0.26, 783.99);

  playTone(110.0, 0.36, 'sawtooth', 0.14, 0.44, 46.0);
  playTone(980.0, 0.15, 'square', 0.09, 0.44, 210.0);
  playTone(1318.5, 0.24, 'triangle', 0.11, 0.48, 1760.0);

  playTone(130.81, 0.44, 'triangle', 0.125, 0.76);
  playTone(196.0, 0.38, 'triangle', 0.12, 1.18);
  playTone(130.81, 0.65, 'triangle', 0.14, 1.46);

  playTone(392.0, 0.16, 'square', 0.085, 0.76);
  playTone(523.25, 0.18, 'square', 0.09, 0.92);
  playTone(587.33, 0.16, 'square', 0.09, 1.1);
  playTone(659.25, 0.19, 'square', 0.095, 1.26);
  playTone(783.99, 0.5, 'triangle', 0.125, 1.46);
  playTone(1046.5, 0.6, 'sine', 0.12, 1.5);
  playTone(1318.5, 0.48, 'triangle', 0.085, 1.56);
}

export function playLevelUpSenseiSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(130.81, 0.58, 'triangle', 0.135, 0, 124);
  playTone(196.0, 0.5, 'sine', 0.1, 0.02);
  playTone(523.25, 0.12, 'triangle', 0.1, 0.1);
  playTone(587.33, 0.12, 'triangle', 0.1, 0.19);
  playTone(659.25, 0.13, 'triangle', 0.105, 0.28);
  playTone(783.99, 0.15, 'triangle', 0.115, 0.38);
  playTone(880.0, 0.15, 'sine', 0.115, 0.48);
  playTone(1046.5, 0.45, 'triangle', 0.13, 0.58);
}

export function playBowShotSound(enabled: boolean, isCrossbow = false): void {
  if (!enabled) return;
  if (isCrossbow) {
    playTone(190, 0.055, 'square', 0.095, 0, 120);
    playTone(640, 0.15, 'sawtooth', 0.075, 0.03, 1440);
    playTone(260, 0.11, 'triangle', 0.11, 0.2, 110);
  } else {
    playTone(320, 0.085, 'triangle', 0.1, 0, 175);
    playTone(880, 0.16, 'sine', 0.065, 0.04, 520);
    playTone(230, 0.1, 'square', 0.085, 0.22, 115);
  }
}

export function playMagicCastSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.1, 'sine', 0.085, 0, 783.99);
  playTone(783.99, 0.12, 'triangle', 0.09, 0.06, 1174.66);
  playTone(1046.5, 0.15, 'sine', 0.095, 0.12, 1567.98);
  playTone(440.0, 0.2, 'triangle', 0.105, 0.24, 220.0);
}

export function playHeavyMeleeSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(420, 0.1, 'sawtooth', 0.09, 0, 130);
  playTone(135, 0.22, 'sawtooth', 0.125, 0.07, 56);
  playTone(240, 0.13, 'square', 0.09, 0.09, 95);
}

export function playMonsterKoSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 0.13, 'sawtooth', 0.1, 0, 260);
  playTone(260, 0.19, 'triangle', 0.115, 0.11, 130);
  playTone(140, 0.32, 'sine', 0.12, 0.24, 62);
}

export function playMonsterSwitchSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(392.0, 0.08, 'triangle', 0.095, 0, 587.33);
  playTone(659.25, 0.11, 'sine', 0.105, 0.06, 987.77);
}

/**
 * Radiant, sparkling Trophy / Achievement Unlock Fanfare!
 */
export function playAchievementUnlockSound(enabled: boolean): void {
  if (!enabled) return;
  // Crisp crystal arpeggio leading into a triumphant golden fanfare chord
  playTone(587.33, 0.1, 'triangle', 0.1, 0);
  playTone(739.99, 0.1, 'triangle', 0.105, 0.075);
  playTone(880.0, 0.12, 'triangle', 0.11, 0.15);
  playTone(1174.66, 0.24, 'sine', 0.12, 0.23);
  // Warm bass & shimmering upper harmonics
  playTone(146.83, 0.56, 'triangle', 0.135, 0.24);
  playTone(293.66, 0.52, 'triangle', 0.12, 0.28);
  playTone(1479.98, 0.42, 'sine', 0.105, 0.34);
  playTone(1760.0, 0.46, 'triangle', 0.09, 0.42);
  playTone(2349.32, 0.36, 'sine', 0.07, 0.5);
}

/**
 * Mystical ancient-stone & glowing-rune chime when a Subject Key Shard is unlocked!
 */
export function playKeyShardUnlockSound(enabled: boolean): void {
  if (!enabled) return;
  // Carved stone clack
  playTone(180.0, 0.09, 'square', 0.09, 0.0, 120.0);
  // Ascending mystical rune arpeggio
  playTone(440.0, 0.14, 'triangle', 0.105, 0.08);
  playTone(554.37, 0.14, 'triangle', 0.11, 0.17);
  playTone(659.25, 0.16, 'triangle', 0.115, 0.26);
  playTone(880.0, 0.36, 'sine', 0.125, 0.36);
  // Shimmering hieroglyph overtone
  playTone(1318.5, 0.42, 'sine', 0.09, 0.42);
  playTone(1760.0, 0.44, 'triangle', 0.075, 0.5);
}

/**
 * Heroic interlocking snap & ancient portal opening fanfare when all Key Shards fuse together!
 */
export function playKeyAssembleSound(enabled: boolean): void {
  if (!enabled) return;
  // Three crisp stone-puzzle interlock clicks
  playTone(220.0, 0.06, 'square', 0.09, 0.0, 300.0);
  playTone(280.0, 0.06, 'square', 0.095, 0.11, 380.0);
  playTone(360.0, 0.08, 'square', 0.105, 0.22, 520.0);
  // Deep portal rumble + triumphant golden brass/crystal chord
  playTone(130.81, 0.72, 'triangle', 0.14, 0.34);
  playTone(261.63, 0.68, 'triangle', 0.125, 0.36);
  playTone(392.0, 0.62, 'triangle', 0.115, 0.4);
  playTone(523.25, 0.55, 'sine', 0.12, 0.44);
  playTone(659.25, 0.55, 'sine', 0.11, 0.5);
  playTone(783.99, 0.6, 'triangle', 0.105, 0.56);
  playTone(1046.5, 0.7, 'sine', 0.115, 0.62);
}

