/*
 * Sound for the landing intro, generated with the Web Audio API: no audio
 * files to load. Off until the visitor turns it on (browsers block sound
 * that starts by itself), and the choice is remembered.
 */

export const SOUND_KEY = "ag_sound";

class IntroSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private wind: GainNode | null = null;
  private pad: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  on = false;

  private setup() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    // 2 s of white noise, reused for wind and whooshes
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;

    // warm ambient pad: a low open fifth, slowly breathing
    this.pad = ctx.createGain();
    this.pad.gain.value = 0.05;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 700;
    const lfo = ctx.createOscillator();
    const lfoAmt = ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoAmt.gain.value = 300;
    lfo.connect(lfoAmt).connect(lp.frequency);
    lfo.start();
    for (const [f, detune] of [[110, -6], [110, 5], [164.8, 0], [220, 3]]) {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = f;
      o.detune.value = detune;
      o.connect(lp);
      o.start();
    }
    lp.connect(this.pad).connect(this.master);

    // wind: filtered noise, loudness follows scroll speed
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 500;
    bp.Q.value = 0.6;
    this.wind = ctx.createGain();
    this.wind.gain.value = 0;
    src.connect(bp).connect(this.wind).connect(this.master);
    src.start();
    return ctx;
  }

  enable() {
    const ctx = this.setup();
    void ctx.resume();
    this.on = true;
    this.master!.gain.setTargetAtTime(0.9, ctx.currentTime, 0.4);
  }

  disable() {
    this.on = false;
    if (!this.ctx || !this.master) return;
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
  }

  /** fade the ambience out (or back in) as the intro ends or is rewound */
  ambience(level: number) {
    if (!this.ctx || !this.pad) return;
    this.pad.gain.setTargetAtTime(0.05 * level, this.ctx.currentTime, 0.5);
  }

  /** 0..1, how fast the page is scrolling */
  setWind(v: number) {
    if (!this.ctx || !this.wind) return;
    this.wind.gain.setTargetAtTime(Math.min(0.22, v * 0.25), this.ctx.currentTime, 0.12);
  }

  whoosh(up = true) {
    const ctx = this.ctx;
    if (!this.on || !ctx || !this.noise || !this.master) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(up ? 250 : 2200, t);
    f.frequency.exponentialRampToValueAtTime(up ? 2400 : 260, t + 0.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    src.connect(f).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + 0.8);
  }

  /** a card landing on the stack */
  thud() {
    const ctx = this.ctx;
    if (!this.on || !ctx || !this.master) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.22);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.4);
    // papery tap on top
    if (this.noise) {
      const s = ctx.createBufferSource();
      s.buffer = this.noise;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 2500;
      const gg = ctx.createGain();
      gg.gain.setValueAtTime(0.12, t);
      gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      s.connect(hp).connect(gg).connect(this.master);
      s.start(t);
      s.stop(t + 0.1);
    }
  }

  /** soft bright blip: trees sprouting, pins popping */
  blip(pitch = 1) {
    const ctx = this.ctx;
    if (!this.on || !ctx || !this.master) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(660 * pitch, t);
    o.frequency.exponentialRampToValueAtTime(990 * pitch, t + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.32);
  }

  /** the curtain opening: a rising chord */
  swell() {
    const ctx = this.ctx;
    if (!this.on || !ctx || !this.master) return;
    const t = ctx.currentTime;
    for (const f of [220, 277.2, 329.6, 440]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(300, t);
      lp.frequency.exponentialRampToValueAtTime(2600, t + 1.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.9);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      o.connect(lp).connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 2.7);
    }
    this.whoosh(true);
  }
}

let instance: IntroSound | null = null;
export const introSound = () => (instance ??= new IntroSound());
