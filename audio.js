(function (global) {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.ambientGain = null;
      this.ambientNode = null;
      this.ambientFilter = null;
      this.volume = 0.7;
      this.sfxEnabled = true;
      this.ambientEnabled = true;
      this.initialized = false;
    }

    init() {
      if (this.initialized) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.ctx.destination);

        this.setupOceanAmbience();
        this.initialized = true;
      } catch (e) {
        // Audio gracefully disabled if blocked
      }
    }

    setupOceanAmbience() {
      if (!this.ctx) return;
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.06;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      this.ambientFilter = this.ctx.createBiquadFilter();
      this.ambientFilter.type = 'lowpass';
      this.ambientFilter.frequency.value = 420;

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = this.ambientEnabled ? 0.16 : 0;

      noise.connect(this.ambientFilter);
      this.ambientFilter.connect(this.ambientGain);
      this.ambientGain.connect(this.masterGain);
      noise.start();
      this.ambientNode = noise;
    }

    setVolume(val01) {
      this.volume = Math.max(0, Math.min(1, val01));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
      }
    }

    setSfxEnabled(enabled) {
      this.sfxEnabled = !!enabled;
    }

    setAmbientEnabled(enabled) {
      this.ambientEnabled = !!enabled;
      if (this.ambientGain && this.ctx) {
        this.ambientGain.gain.setTargetAtTime(this.ambientEnabled ? 0.16 : 0, this.ctx.currentTime, 0.08);
      }
    }

    modulateAmbience(intensity01) {
      if (!this.ambientFilter || !this.ctx || !this.ambientEnabled) return;
      const freq = 320 + Math.max(0, Math.min(1, intensity01)) * 680;
      this.ambientFilter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.1);
    }

    setPaused(paused) {
      if (!this.ctx) return;
      if (paused && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      } else if (!paused && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    tone(freq, endFreq, duration, type = 'sine', gainVal = 0.2, delay = 0) {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    noiseBurst(duration = 0.2, filterFreq = 900, gainVal = 0.18) {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const len = Math.floor(this.ctx.sampleRate * duration);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;
      const gain = this.ctx.createGain();
      gain.gain.value = gainVal;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start();
    }

    playMarker(combo = 1) {
      const base = 520 + Math.min(combo, 10) * 55;
      this.tone(base, base * 1.35, 0.14, 'triangle', 0.22);
      this.tone(base * 1.5, base * 1.8, 0.16, 'sine', 0.15, 0.05);
    }

    playJump() {
      this.tone(240, 560, 0.16, 'sine', 0.18);
      this.noiseBurst(0.12, 1200, 0.1);
    }

    playSplash() {
      this.noiseBurst(0.24, 650, 0.2);
      this.tone(180, 90, 0.15, 'sine', 0.12);
    }

    playRecover() {
      this.tone(360, 720, 0.2, 'triangle', 0.2);
      this.tone(540, 880, 0.18, 'sine', 0.15, 0.06);
    }

    playSwitch() {
      this.tone(440, 880, 0.18, 'square', 0.12);
      this.tone(660, 1180, 0.25, 'triangle', 0.18, 0.07);
    }

    playEnergy() {
      this.tone(480, 960, 0.14, 'sine', 0.18);
      this.tone(720, 1240, 0.18, 'triangle', 0.16, 0.08);
    }

    playCheckpoint() {
      this.tone(523.25, 523.25, 0.12, 'triangle', 0.18, 0);
      this.tone(659.25, 659.25, 0.12, 'triangle', 0.18, 0.09);
      this.tone(783.99, 783.99, 0.2, 'triangle', 0.2, 0.18);
    }

    playHit() {
      this.tone(160, 55, 0.22, 'sawtooth', 0.24);
      this.noiseBurst(0.22, 420, 0.25);
    }

    playWipeout() {
      this.tone(300, 70, 0.45, 'sawtooth', 0.24);
      this.noiseBurst(0.5, 520, 0.3);
    }

    playLowEnergy() {
      this.tone(220, 180, 0.12, 'square', 0.14);
    }

    playCarve() {
      this.noiseBurst(0.28, 1450, 0.14);
      this.tone(320, 680, 0.22, 'triangle', 0.16);
      this.tone(640, 1020, 0.18, 'sine', 0.12, 0.05);
    }

    playCountdownTick(urgent = false) {
      const freq = urgent ? 880 : 660;
      this.tone(freq, freq * 0.96, 0.08, 'sine', 0.14);
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.tone(n, n * 1.02, 0.22, 'triangle', 0.2, idx * 0.1);
      });
    }

    playChampion() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        this.tone(n, n * 1.03, 0.28, 'triangle', 0.22, idx * 0.11);
      });
    }
  }

  global.WaveAudio = new SoundEngine();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SoundEngine, WaveAudio: global.WaveAudio };
  }
})(typeof window !== 'undefined' ? window : globalThis);
