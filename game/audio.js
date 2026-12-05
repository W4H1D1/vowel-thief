// audio.js — tiny synthesized sound effects with WebAudio. No audio files, no network.

const SoundKit = {
  context: null,
  muted: false,

  ensureContext() {
    if (!this.context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context && this.context.state === "suspended") this.context.resume();
    return this.context;
  },

  tone(frequency, seconds, type = "sine", volume = 0.12, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds);
  },

  slotCorrect() { this.tone(880, 0.12, "sine", 0.1); this.tone(1318, 0.14, "sine", 0.07, 0.05); },
  slotWrong() { this.tone(196, 0.16, "square", 0.05); },
  slotCleared() { this.tone(523, 0.07, "triangle", 0.06); },
  roundCleared() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, "triangle", 0.1, i * 0.07)); },
  timeBonus() { this.tone(1174, 0.1, "sine", 0.08); },
  tick() { this.tone(1046, 0.05, "square", 0.04); },
  gameOver() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.22, "triangle", 0.09, i * 0.13)); },
  caseClosed() { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.2, "triangle", 0.1, i * 0.09)); },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
