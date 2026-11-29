// Lantern Brawl — all sound is synthesized with WebAudio, no audio files.
// Short oscillator/noise bursts for hits, blocks, jumps, lantern throws
// and the K.O. fanfare. M toggles mute; the context is created lazily
// on the first user gesture so browsers never block it.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return false;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol, lowpass) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  hit() { this.noise(0.09, 0.9, 1800); this.tone(180, 0.08, 'square', 0.35, 70); }
  sweep() { this.noise(0.14, 0.8, 900); this.tone(120, 0.12, 'sawtooth', 0.3, 55); }
  block() { this.tone(320, 0.07, 'triangle', 0.5, 240); this.noise(0.05, 0.4, 3200); }
  jump() { this.tone(280, 0.12, 'sine', 0.35, 560); }
  lantern() { this.tone(660, 0.16, 'sine', 0.4, 990); this.noise(0.08, 0.25, 5000); }
  whiff() { this.noise(0.07, 0.3, 2400); }
  roundStart() { this.tone(523, 0.12, 'square', 0.3); this.tone(784, 0.2, 'square', 0.3); }
  ko() {
    this.noise(0.4, 0.9, 1200);
    this.tone(220, 0.5, 'sawtooth', 0.4, 55);
    setTimeout(() => this.tone(523, 0.25, 'square', 0.3), 120);
    setTimeout(() => this.tone(659, 0.25, 'square', 0.3), 260);
    setTimeout(() => this.tone(784, 0.4, 'square', 0.3), 400);
  }
  click() { this.tone(880, 0.05, 'square', 0.25); }
}
