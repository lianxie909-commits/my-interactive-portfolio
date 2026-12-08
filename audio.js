/* ==========================================================================
   Procedural Web Audio Anime SFX Synthesizer (Zero external assets)
   ========================================================================== */

(function (global) {
  "use strict";

  class AnimeAudio {
    constructor() {
      this.enabled = false;
      this.ctx = null;
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled && !this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.enabled && this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      if (this.enabled) this.playClick();
      return this.enabled;
    }

    _ensureCtx() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    }

    playClick() {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playPower(type) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === "kamehameha" || type === "clash") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.25);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.9);
        sub.type = "sine";
        sub.frequency.setValueAtTime(70, now);
        sub.frequency.exponentialRampToValueAtTime(42, now + 0.9);
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      } else if (type === "hollowPurple") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.75);
        sub.type = "triangle";
        sub.frequency.setValueAtTime(240, now);
        sub.frequency.exponentialRampToValueAtTime(55, now + 0.75);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      } else if (type === "rasenshuriken") {
        osc.type = "square";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(1120, now + 0.4);
        sub.type = "sine";
        sub.frequency.setValueAtTime(180, now);
        sub.frequency.exponentialRampToValueAtTime(360, now + 0.45);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      } else {
        // dragonSlash
        osc.type = "triangle";
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.26);
        sub.type = "sawtooth";
        sub.frequency.setValueAtTime(280, now);
        sub.frequency.exponentialRampToValueAtTime(90, now + 0.3);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      }

      osc.connect(gain);
      sub.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      sub.start(now);
      osc.stop(now + 1.0);
      sub.stop(now + 1.0);
    }
  }

  global.AnimeAudio = AnimeAudio;
})(window);
