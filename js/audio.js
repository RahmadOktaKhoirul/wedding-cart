(function (root) {
  'use strict';
  class CozyAudio {
    constructor() {
      this.enabled = true;
      this.volume = 0.6;
      this.paused = false;
      this.context = null;
      this.clock = 0;
      this.note = 0;
      this.master = null;
      this.melody = [523.25, 0, 659.25, 783.99, 0, 659.25, 587.33, 0, 523.25, 659.25, 0, 440, 493.88, 0, 587.33, 0];
      try { this.available = !!(root.AudioContext || root.webkitAudioContext); }
      catch (_) { this.available = false; }
      this._unlockAttached = false;
      this.attachUnlock();
      // Coba langsung; browser yang mengizinkan autoplay langsung berbunyi tanpa sentuhan,
      // browser ketat tetap menunggu sentuhan pertama lewat listener di atas.
      this.ensureContext();
    }
    attachUnlock() {
      if (this._unlockAttached || !root.document) return;
      this._unlockAttached = true;
      const unlock = () => {
        root.document.removeEventListener('pointerdown', unlock);
        root.document.removeEventListener('keydown', unlock);
        root.document.removeEventListener('touchend', unlock);
        if (!this.enabled) return;
        this.ensureContext();
      };
      root.document.addEventListener('pointerdown', unlock);
      root.document.addEventListener('keydown', unlock);
      root.document.addEventListener('touchend', unlock);
    }
    async ensureContext() {
      if (!this.available) return false;
      try {
        if (!this.context) {
          const Context = root.AudioContext || root.webkitAudioContext;
          this.context = new Context();
          this.master = this.context.createGain();
          this.master.gain.value = this.volume;
          this.master.connect(this.context.destination);
        }
        if (this.context.state === 'suspended') await this.context.resume();
        return this.context.state === 'running';
      } catch (_) {
        return false;
      }
    }
    async setEnabled(value) {
      if (value && !this.available) return false;
      this.enabled = !!value;
      if (!this.enabled) {
        if (this.master && this.context) this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.1);
        return false;
      }
      const ready = await this.ensureContext();
      if (!ready) {
        this.enabled = false;
        return false;
      }
      this.master.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.1);
      this.effect('choice');
      return true;
    }
    setPaused(value) { this.paused = !!value; }
    tone(frequency, duration, volume, delay, type) {
      if (!this.enabled || !this.context || this.context.state !== 'running' || !frequency) return;
      const at = this.context.currentTime + (delay || 0);
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type || 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(volume || 0.055, at + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(at);
      oscillator.stop(at + duration + 0.03);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    }
    update(dt) {
      if (!this.enabled || this.paused || !this.context || this.context.state !== 'running') return;
      this.clock += Math.min(Math.max(dt, 0), 0.1);
      if (this.clock >= 0.9) {
        this.clock -= 0.9;
        const frequency = this.melody[this.note % this.melody.length];
        this.tone(frequency, 1.2, 0.12, 0, 'sine');
        if (this.note % 4 === 0) this.tone(261.63, 1.7, 0.06, 0, 'triangle');
        this.note += 1;
      }
    }
    effect(name) {
      if (this.paused) return;
      const patterns = {
        heart: [659.25, 880, 1046.5],
        choice: [523.25, 659.25],
        complete: [523.25, 659.25, 783.99, 1046.5],
        jump: [440, 523.25],
        bump: [220]
      };
      (patterns[name] || patterns.choice).forEach((frequency, index) => this.tone(frequency, name === 'bump' ? 0.13 : 0.28, 0.13, index * 0.085, name === 'bump' ? 'triangle' : 'sine'));
    }
  }
  root.CozyAudio = CozyAudio;
})(window);
