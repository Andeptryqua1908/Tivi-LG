// 100% Procedural Web Audio Engine (No external MP3/WAV assets required)

class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.noteIndex = 0;

    // Traditional Vietnamese Festive Pentatonic Melody (Đàn Tranh inspired: C5, D5, E5, G5, A5, C6)
    this.melody = [
      { freq: 523.25, dur: 0.35 }, // C5
      { freq: 587.33, dur: 0.35 }, // D5
      { freq: 659.25, dur: 0.5 },  // E5
      { freq: 783.99, dur: 0.35 }, // G5
      { freq: 880.00, dur: 0.5 },  // A5
      { freq: 1046.50, dur: 0.65 },// C6
      { freq: 880.00, dur: 0.35 }, // A5
      { freq: 783.99, dur: 0.5 },  // G5
      { freq: 659.25, dur: 0.35 }, // E5
      { freq: 783.99, dur: 0.35 }, // G5
      { freq: 587.33, dur: 0.5 },  // D5
      { freq: 523.25, dur: 0.7 },  // C5
      { freq: 392.00, dur: 0.35 }, // G4
      { freq: 440.00, dur: 0.35 }, // A4
      { freq: 523.25, dur: 0.5 },  // C5
      { freq: 659.25, dur: 0.65 }  // E5
    ];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBGM();
    } else {
      this.init();
      this.startBGM();
    }
    return this.muted;
  }

  playTone(freq, type = 'sine', duration = 0.2, volume = 0.15, delay = 0, slideTo = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPluck(freq, duration = 0.45, volume = 0.045) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Combine triangle + overtone sine for warm zither pluck
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.25, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    osc1.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.03);
    osc2.stop(now + duration + 0.03);
  }

  startBGM() {
    if (this.muted || this.bgmPlaying) return;
    this.init();
    this.bgmPlaying = true;

    const scheduleNext = () => {
      if (!this.bgmPlaying || this.muted) return;
      const note = this.melody[this.noteIndex % this.melody.length];
      this.playPluck(note.freq, note.dur * 1.3, 0.04);
      // Soft bass accompaniment every 4 notes
      if (this.noteIndex % 4 === 0) {
        this.playPluck(note.freq * 0.5, note.dur * 2.2, 0.028);
      }
      this.noteIndex++;
      this.bgmTimer = setTimeout(scheduleNext, note.dur * 1000);
    };

    scheduleNext();
  }

  stopBGM() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playPickup(isQuizItem = false) {
    if (isQuizItem) {
      this.playTone(587.33, 'triangle', 0.14, 0.14, 0);
      this.playTone(783.99, 'triangle', 0.16, 0.15, 0.07);
      this.playTone(1046.5, 'sine', 0.28, 0.16, 0.14);
    } else {
      this.playTone(440, 'sine', 0.12, 0.13, 0, 660);
    }
  }

  playDrop() {
    this.playTone(360, 'sine', 0.1, 0.1, 0, 240);
  }

  playCorrectSort() {
    this.playTone(523.25, 'triangle', 0.15, 0.16, 0);
    this.playTone(659.25, 'triangle', 0.15, 0.16, 0.08);
    this.playTone(783.99, 'triangle', 0.18, 0.16, 0.16);
    this.playTone(1046.5, 'sine', 0.35, 0.18, 0.24);
  }

  playWrongSort() {
    this.playTone(190, 'sawtooth', 0.22, 0.12, 0, 130);
    this.playTone(145, 'sawtooth', 0.3, 0.12, 0.16, 98);
  }

  playQuizCorrect() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', 0.26, 0.15, idx * 0.065);
    });
  }

  playQuizWrong() {
    this.playTone(280, 'triangle', 0.22, 0.14, 0, 240);
    this.playTone(220, 'sawtooth', 0.32, 0.11, 0.18, 165);
  }

  playTick() {
    this.playTone(880, 'sine', 0.06, 0.07, 0);
  }

  playFirework() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.35;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.1));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 + Math.random() * 900, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);

    // Sparkle chime
    this.playTone(1046.5 + Math.random() * 500, 'sine', 0.22, 0.06, 0.05);
  }

  playVictory() {
    const fanfare = [
      { f: 523.25, d: 0.18, t: 0 },
      { f: 659.25, d: 0.18, t: 0.14 },
      { f: 783.99, d: 0.18, t: 0.28 },
      { f: 1046.5, d: 0.35, t: 0.42 },
      { f: 880.00, d: 0.18, t: 0.72 },
      { f: 1046.5, d: 0.55, t: 0.88 }
    ];
    fanfare.forEach((n) => this.playTone(n.f, 'triangle', n.d, 0.18, n.t));
  }

  playGameOver() {
    const notes = [
      { f: 392.0, d: 0.25, t: 0 },
      { f: 349.23, d: 0.25, t: 0.22 },
      { f: 311.13, d: 0.28, t: 0.44 },
      { f: 261.63, d: 0.6, t: 0.68 }
    ];
    notes.forEach((n) => this.playTone(n.f, 'triangle', n.d, 0.15, n.t));
  }
}

export const sound = new SoundManager();
