// Synthesised sound for Sago Bend: no audio files, everything is Web Audio
// oscillators and filtered noise, created on the first user gesture so the
// browser autoplay policy is respected. A soft two-note river motif loops
// under the action and ducks while a fish is fighting.
export class RiverAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.step = 0;
  }

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.16;
    this.musicGain.connect(this.master);
    this.startWater();
  }

  startWater() {
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 480;
    const gain = this.ctx.createGain(); gain.gain.value = 0.05;
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slide = 0, when = 0, dest = null) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(dest || this.master);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  noise(dur, vol = 0.2, freq = 1200, when = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
    const gain = this.ctx.createGain(); gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t);
  }

  cast() { this.noise(0.35, 0.12, 2400); this.tone(660, 0.3, 'sine', 0.05, -380); }
  splash(big = false) { this.noise(big ? 0.5 : 0.28, big ? 0.3 : 0.16, 900); this.tone(180, 0.25, 'sine', 0.1, -90); }
  nibble() { this.tone(880, 0.07, 'triangle', 0.08); }
  bite() { this.tone(1180, 0.12, 'triangle', 0.16); this.tone(1560, 0.16, 'triangle', 0.14, 0, 0.09); this.splash(); }
  hook() { this.noise(0.18, 0.2, 1800); this.tone(420, 0.2, 'square', 0.05, 260); }
  reelTick() { this.tone(1900, 0.03, 'square', 0.025); }
  snap() { this.noise(0.12, 0.3, 3200); this.tone(1400, 0.3, 'sawtooth', 0.06, -1100); }
  escape() { this.splash(true); this.tone(520, 0.4, 'sine', 0.1, -300, 0.05); }
  catchFish(rare) {
    const notes = rare ? [523, 659, 784, 1046, 1318] : [523, 659, 784, 1046];
    notes.forEach((f, i) => this.tone(f, 0.32, 'triangle', 0.16, 0, i * 0.09));
    this.splash(true);
  }
  coin() { this.tone(1568, 0.12, 'square', 0.07); this.tone(2093, 0.22, 'square', 0.07, 0, 0.08); }
  orderDone() { [659, 784, 988, 1318].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.15, 0, i * 0.1)); }
  click() { this.tone(740, 0.06, 'triangle', 0.08); }
  denied() { this.tone(220, 0.18, 'square', 0.07); this.tone(185, 0.22, 'square', 0.07, 0, 0.12); }
  dayEnd() { [392, 494, 587, 784].forEach((f, i) => this.tone(f, 0.55, 'sine', 0.14, 0, i * 0.16)); }

  // Gentle pentatonic plucks, called from the game loop with dt seconds.
  updateMusic(dt, fighting) {
    if (!this.ctx || this.muted) return;
    this.musicGain.gain.value = fighting ? 0.06 : 0.16;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = 0.62;
    const scale = [262, 294, 330, 392, 440, 523, 587];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 3, 2, 4, 6, 5, 4];
    const note = scale[pattern[this.step % pattern.length]];
    this.step++;
    this.tone(note, 0.9, 'triangle', 0.5, 0, 0, this.musicGain);
    if (this.step % 8 === 0) this.tone(note / 2, 1.8, 'sine', 0.35, 0, 0, this.musicGain);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
}
