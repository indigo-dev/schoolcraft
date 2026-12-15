/**
 * Calm, neutral, focus-enhancing ambient background music synthesized via Web Audio API.
 * Inspired by warm felt-piano / C418-style peaceful study soundscapes:
 * - Zero external audio files (100% offline PWA-ready & instant)
 * - Soft low-pass filtered warm sine/triangle piano voicings & breathing ambient pad
 * - Gentle algorithmic variation across 8 peaceful chord voicings so it never feels repetitive
 * - Auto-pauses when the browser tab is hidden and resumes smoothly on return
 */

const MUSIC_STORAGE_KEY = 'wuschelblock_music_enabled_v1';

// Soft, warm study chord progressions (frequencies in Hz: Fmaj9, Dm9, Bbmaj7, C6/9, Am7, Gm9, Fmaj7/C, C9sus4)
const CHORD_PROGRESSION: Array<{ pad: number[]; piano: number[]; melody: number[] }> = [
  {
    pad: [174.61, 261.63, 329.63], // F3, C4, E4
    piano: [220.0, 261.63, 329.63, 392.0], // A3, C4, E4, G4
    melody: [523.25, 587.33, 659.25, 523.25], // C5, D5, E5, C5
  },
  {
    pad: [146.83, 220.0, 261.63], // D3, A3, C4
    piano: [174.61, 220.0, 261.63, 329.63], // F3, A3, C4, E4
    melody: [440.0, 523.25, 587.33, 440.0], // A4, C5, D5, A4
  },
  {
    pad: [116.54, 174.61, 220.0], // Bb2, F3, A3
    piano: [233.08, 293.66, 349.23, 440.0], // Bb3, D4, F4, A4
    melody: [587.33, 523.25, 440.0, 392.0], // D5, C5, A4, G4
  },
  {
    pad: [130.81, 196.0, 293.66], // C3, G3, D4
    piano: [196.0, 261.63, 293.66, 329.63], // G3, C4, D4, E4
    melody: [523.25, 440.0, 392.0, 440.0], // C5, A4, G4, A4
  },
  {
    pad: [110.0, 164.81, 261.63], // A2, E3, C4
    piano: [220.0, 261.63, 329.63, 392.0], // A3, C4, E4, G4
    melody: [659.25, 587.33, 523.25, 440.0], // E5, D5, C5, A4
  },
  {
    pad: [196.0, 233.08, 293.66], // G3, Bb3, D4
    piano: [174.61, 233.08, 293.66, 349.23], // F3, Bb3, D4, F4
    melody: [440.0, 392.0, 349.23, 392.0], // A4, G4, F4, G4
  },
  {
    pad: [130.81, 174.61, 220.0], // C3, F3, A3
    piano: [220.0, 261.63, 329.63, 349.23], // A3, C4, E4, F4
    melody: [523.25, 587.33, 523.25, 392.0], // C5, D5, C5, G4
  },
  {
    pad: [130.81, 196.0, 233.08], // C3, G3, Bb3
    piano: [196.0, 261.63, 293.66, 349.23], // G3, C4, D4, F4
    melody: [440.0, 466.16, 440.0, 392.0], // A4, Bb4, A4, G4
  },
];

class StudyMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private timerId: number | null = null;
  private barIndex = 0;
  private isPlaying = false;
  private enabled = true;
  private listenersAttached = false;

  constructor() {
    this.enabled = loadMusicEnabledPreference();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 1150;
      this.filterNode.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playWarmPadNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.filterNode) return;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    // Gentle swell in and slow release for peaceful background warmth
    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(peakGain, startTime + duration * 0.35);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(noteGain);
    noteGain.connect(this.filterNode);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.08);
  }

  private playFeltPianoNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.filterNode) return;
    // Blend fundamental triangle + gentle 2nd harmonic sine for soft felt-piano warmth
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    overtoneGain.gain.value = 0.14;

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.055);
    noteGain.gain.exponentialRampToValueAtTime(peakGain * 0.35, startTime + duration * 0.45);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(noteGain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(this.filterNode);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.08);
    osc2.stop(startTime + duration + 0.08);
  }

  private scheduleNextBar() {
    if (!this.isPlaying || !this.enabled || !this.ctx) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

    const chord = CHORD_PROGRESSION[this.barIndex % CHORD_PROGRESSION.length];
    const barDuration = 4.6; // ~52–62 BPM calm spacious study bar
    const now = this.ctx.currentTime + 0.08;

    // 1. Breathing warm pad underneath
    chord.pad.forEach((freq, idx) => {
      this.playWarmPadNote(freq, now + idx * 0.06, barDuration * 1.08, 0.095);
    });

    // 2. Soft staggered felt-piano chord arpeggio (gentle, unhurried)
    chord.piano.forEach((freq, idx) => {
      const offset = 0.25 + idx * 0.52 + (idx % 2 === 1 ? 0.08 : 0);
      this.playFeltPianoNote(freq, now + offset, 2.8, 0.085);
    });

    // 3. Occasional delicate high bell/piano sparkle note (only on ~70% of bars for spaciousness!)
    if (this.barIndex % 3 !== 2) {
      const melIdx = (this.barIndex + Math.floor(Math.random() * 2)) % chord.melody.length;
      const melNote = chord.melody[melIdx];
      this.playFeltPianoNote(melNote, now + 2.35, 2.3, 0.055);
      if (this.barIndex % 2 === 0) {
        const secondNote = chord.melody[(melIdx + 1) % chord.melody.length];
        this.playFeltPianoNote(secondNote, now + 3.45, 2.0, 0.042);
      }
    }

    this.barIndex = (this.barIndex + 1) % CHORD_PROGRESSION.length;
  }

  public start(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(0.32, now + 1.2);

    if (this.isPlaying) return;
    this.isPlaying = true;
    this.scheduleNextBar();
    this.timerId = window.setInterval(() => {
      this.scheduleNextBar();
    }, 4500);
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    saveMusicEnabledPreference(next);
    if (next) {
      this.start();
    } else {
      this.stop();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Attaches once-per-session browser unlock & tab visibility listeners so calm music
   * begins naturally on the user's first interaction when enabled.
   */
  public attachLifecycleListeners(): void {
    if (this.listenersAttached || typeof window === 'undefined') return;
    this.listenersAttached = true;

    const handleFirstGesture = () => {
      if (this.enabled && !this.isPlaying) {
        this.start();
      }
      if (this.ctx && this.ctx.state === 'suspended' && this.enabled) {
        void this.ctx.resume().catch(() => {});
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        if (this.isPlaying) {
          this.stop();
        }
      } else if (this.enabled && this.ctx) {
        this.start();
      }
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
  }
}

export function loadMusicEnabledPreference(): boolean {
  try {
    const raw = window.localStorage.getItem(MUSIC_STORAGE_KEY);
    if (raw === null) return true; // Default ON for peaceful learning ambiance!
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveMusicEnabledPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(MUSIC_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}

export const studyMusic = new StudyMusicEngine();
