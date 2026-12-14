/**
 * Web Audio API synthesizer + optional external audio player for mobile Chrome.
 * Unlocked safely on the first user gesture (envelope tap/swipe).
 */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.isMelodyPlaying = false;
    this.isWrappedPlaying = false;
    this.activeBgTrack = null; // 'birthday' | 'wrapped' | null
    this.lastFlowAudioUrl = null;
    this.melodyTimer = null;
    this.wrappedTimer = null;
    this.flowAudioEl = null;
    this.listeners = new Set();
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach((fn) =>
      fn({
        isMuted: this.isMuted,
        isMelodyPlaying: this.isMelodyPlaying,
        isWrappedPlaying: this.isWrappedPlaying
      })
    );
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore unlock failures in restricted contexts
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.flowAudioEl) {
      this.flowAudioEl.muted = this.isMuted;
    }
    if (this.isMuted) {
      const savedTrack = this.activeBgTrack;
      this.stopBirthdayMelody(false);
      this.stopWrappedSong(false);
      this.activeBgTrack = savedTrack;
    } else if (this.activeBgTrack === 'birthday') {
      this.startBirthdayMelody(this.lastFlowAudioUrl);
    } else if (this.activeBgTrack === 'wrapped') {
      this.startWrappedSong();
    }
    this.notify();
    return this.isMuted;
  }

  vibrate(pattern = 20) {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch {
      // Safe no-op where vibrate is unsupported
    }
  }

  playTone(freq, duration = 0.25, { type = 'triangle', gain = 0.14, delay = 0, slideTo = null } = {}) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playNoiseBurst(duration = 0.16, { filterFreq = 1400, gain = 0.12, delay = 0 } = {}) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.2;

    const env = ctx.createGain();
    const now = ctx.currentTime + delay;
    env.gain.setValueAtTime(gain, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(env);
    env.connect(ctx.destination);
    source.start(now);
  }

  playEnvelopeOpen() {
    this.playNoiseBurst(0.18, { filterFreq: 1900, gain: 0.11 });
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.playTone(f, 0.38, { type: 'triangle', gain: 0.11, delay: 0.08 + idx * 0.065 });
    });
  }

  playCandleBlow(index = 0) {
    this.playNoiseBurst(0.14, { filterFreq: 950, gain: 0.13 });
    const scale = [523.25, 587.33, 659.25, 783.99, 1046.5];
    const note = scale[index % scale.length];
    this.playTone(note, 0.28, { type: 'sine', gain: 0.13, delay: 0.03 });
  }

  playCakeCut() {
    this.playNoiseBurst(0.12, { filterFreq: 2600, gain: 0.12 });
    const fanfare = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    fanfare.forEach((f, idx) => {
      this.playTone(f, 0.55, { type: 'triangle', gain: 0.12, delay: idx * 0.07 });
    });
  }

  playStationHop() {
    this.playTone(440, 0.18, { type: 'triangle', gain: 0.1, slideTo: 523.25 });
    this.playTone(659.25, 0.24, { type: 'triangle', gain: 0.1, delay: 0.14 });
  }

  playStampThud() {
    this.playTone(150, 0.14, { type: 'sine', gain: 0.24, slideTo: 58 });
    this.playNoiseBurst(0.08, { filterFreq: 700, gain: 0.14 });
    this.playTone(783.99, 0.25, { type: 'triangle', gain: 0.09, delay: 0.1 });
  }

  playScratchReveal() {
    [659.25, 783.99, 987.77, 1318.51].forEach((f, idx) => {
      this.playTone(f, 0.34, { type: 'sine', gain: 0.11, delay: idx * 0.06 });
    });
  }

  startBirthdayMelody(flowAudioUrl = null) {
    this.stopWrappedSong(false);
    this.activeBgTrack = 'birthday';
    this.lastFlowAudioUrl = flowAudioUrl;
    if (this.isMuted) return;
    this.stopBirthdayMelody(false);
    this.activeBgTrack = 'birthday';

    if (flowAudioUrl) {
      try {
        this.flowAudioEl = new Audio(flowAudioUrl);
        this.flowAudioEl.loop = true;
        this.flowAudioEl.volume = 0.7;
        this.flowAudioEl.muted = this.isMuted;
        this.flowAudioEl.play().catch(() => {});
        this.isMelodyPlaying = true;
        this.notify();
        return;
      } catch {
        this.flowAudioEl = null;
      }
    }

    // Playful music-box Happy Birthday in C major
    const notes = [
      [392.0, 0.26], [392.0, 0.18], [440.0, 0.42], [392.0, 0.42], [523.25, 0.42], [493.88, 0.76],
      [392.0, 0.26], [392.0, 0.18], [440.0, 0.42], [392.0, 0.42], [587.33, 0.42], [523.25, 0.76],
      [392.0, 0.26], [392.0, 0.18], [783.99, 0.42], [659.25, 0.42], [523.25, 0.42], [493.88, 0.42], [440.0, 0.72],
      [698.46, 0.26], [698.46, 0.18], [659.25, 0.42], [523.25, 0.42], [587.33, 0.42], [523.25, 0.88]
    ];

    this.isMelodyPlaying = true;
    this.notify();

    let step = 0;
    const tick = () => {
      if (!this.isMelodyPlaying || this.isMuted) return;
      const [freq, dur] = notes[step];
      this.playTone(freq, dur * 0.92, { type: 'triangle', gain: 0.085 });
      this.playTone(freq * 2, dur * 0.55, { type: 'sine', gain: 0.025 });

      step = (step + 1) % notes.length;
      const pauseAfterPhrase = step === 0 ? 1100 : 40;
      this.melodyTimer = window.setTimeout(tick, dur * 1000 + pauseAfterPhrase);
    };

    tick();
  }

  stopBirthdayMelody(shouldNotify = true) {
    this.isMelodyPlaying = false;
    if (this.activeBgTrack === 'birthday') {
      this.activeBgTrack = null;
    }
    if (this.melodyTimer) {
      window.clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
    if (this.flowAudioEl) {
      this.flowAudioEl.pause();
      this.flowAudioEl = null;
    }
    if (shouldNotify) this.notify();
  }

  /**
   * Upbeat, warm Spotify-Wrapped-inspired synth-pop loop across all Wrapped slides.
   * 32 eighth-note steps at ~120 BPM (250ms/step): Fmaj7 -> G6 -> Am7 -> Cmaj7.
   */
  startWrappedSong() {
    this.stopBirthdayMelody(false);
    this.stopWrappedSong(false);
    this.activeBgTrack = 'wrapped';
    if (this.isMuted) return;

    this.isWrappedPlaying = true;
    this.notify();

    const chords = [
      { bass: 174.61, tones: [349.23, 440.0, 523.25, 659.25] }, // Fmaj7
      { bass: 196.0, tones: [392.0, 493.88, 587.33, 659.25] },  // G6
      { bass: 220.0, tones: [440.0, 523.25, 659.25, 783.99] },  // Am7
      { bass: 130.81, tones: [392.0, 493.88, 523.25, 659.25] }  // Cmaj7
    ];

    // Bright celebratory pluck melody across 32 steps
    const melody = [
      659.25, null, 783.99, 880.0, null, 783.99, 659.25, null,
      783.99, null, 880.0, 987.77, null, 880.0, 783.99, 659.25,
      880.0, null, 1046.5, 880.0, null, 783.99, 659.25, null,
      783.99, 880.0, 1046.5, null, 987.77, null, 783.99, null
    ];

    let step = 0;
    const stepMs = 245;

    const tick = () => {
      if (!this.isWrappedPlaying || this.isMuted) return;

      const bar = Math.floor(step / 8);
      const beatInBar = step % 8;
      const chord = chords[bar];

      // Soft warm kick thump on beats 1 & 3 (steps 0 and 4)
      if (beatInBar === 0 || beatInBar === 4) {
        this.playTone(115, 0.14, { type: 'sine', gain: 0.14, slideTo: 52 });
      }
      // Gentle upbeat shaker pulse on off-beats
      if (beatInBar % 2 === 1) {
        this.playNoiseBurst(0.04, { filterFreq: 4200, gain: 0.025 });
      }

      // Bouncing bassline on downbeat + syncopated step 3 & 6
      if (beatInBar === 0 || beatInBar === 3 || beatInBar === 6) {
        this.playTone(chord.bass, 0.24, { type: 'triangle', gain: 0.09 });
      }

      // Warm electric-piano pad chord on bar start and beat 2.5
      if (beatInBar === 0 || beatInBar === 3) {
        chord.tones.forEach((f, idx) => {
          this.playTone(f, 0.55, { type: 'sine', gain: 0.028, delay: idx * 0.012 });
        });
      }

      // Lead sparkle note
      const lead = melody[step];
      if (lead) {
        this.playTone(lead, 0.22, { type: 'triangle', gain: 0.075 });
      }

      step = (step + 1) % 32;
      this.wrappedTimer = window.setTimeout(tick, stepMs);
    };

    tick();
  }

  stopWrappedSong(shouldNotify = true) {
    this.isWrappedPlaying = false;
    if (this.activeBgTrack === 'wrapped') {
      this.activeBgTrack = null;
    }
    if (this.wrappedTimer) {
      window.clearTimeout(this.wrappedTimer);
      this.wrappedTimer = null;
    }
    if (shouldNotify) this.notify();
  }
}

export const audio = new AudioEngine();
