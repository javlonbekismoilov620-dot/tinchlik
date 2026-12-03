/**
 * SUKUN generative sound engine.
 *
 * Every soundscape is synthesised live with the Web Audio API from filtered
 * noise, oscillators and gentle randomness. Nothing is sampled, so there are
 * no licensing concerns and nothing to download. If a licensed recording is
 * configured for a sound (see content/sounds.ts), it is used instead.
 */

import type { SoundId } from "@/content/sounds";

type NoiseKind = "white" | "pink" | "brown";

type Layer = {
  out: GainNode;
  stop: () => void;
};

type Voice = {
  /** schedule events between `from` and `to` (AudioContext seconds) */
  schedule?: (from: number, to: number) => void;
  stop: () => void;
};

const LOOKAHEAD = 1.4; // seconds scheduled ahead (survives background-tab timer throttling)
const TICK_MS = 250;

export const perceptual = (v: number) => Math.max(0, Math.min(1, v)) ** 2;

export class SoundEngine {
  ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  analyser: AnalyserNode | null = null;
  private noiseCache = new Map<NoiseKind, AudioBuffer>();
  private layers = new Map<SoundId, Layer>();
  private masterLevel = 0.8;

  get supported() {
    return typeof window !== "undefined" && ("AudioContext" in window || "webkitAudioContext" in window);
  }

  /** Must be called from a user gesture the first time (autoplay policies). */
  ensure(): AudioContext | null {
    if (!this.supported) return null;
    if (!this.ctx) {
      const Ctor: typeof AudioContext =
        window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctor({ latencyHint: "playback" });
      // iOS: let the sound play even when the ring/silent switch is on
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      try {
        if (nav.audioSession) nav.audioSession.type = "playback";
      } catch {
        /* not supported */
      }
      const bus = ctx.createGain();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 12;
      comp.ratio.value = 3;
      comp.attack.value = 0.02;
      comp.release.value = 0.4;
      const master = ctx.createGain();
      master.gain.value = perceptual(this.masterLevel);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.86;
      bus.connect(comp).connect(master).connect(analyser).connect(ctx.destination);
      this.ctx = ctx;
      this.bus = bus;
      this.master = master;
      this.analyser = analyser;
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  isPlaying(id: SoundId) {
    return this.layers.has(id);
  }

  setMasterVolume(v: number) {
    this.masterLevel = v;
    if (this.ctx && this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(perceptual(v), this.ctx.currentTime, 0.08);
    }
  }

  setLayerVolume(id: SoundId, v: number) {
    const layer = this.layers.get(id);
    if (layer && this.ctx) layer.out.gain.setTargetAtTime(perceptual(v), this.ctx.currentTime, 0.1);
  }

  async suspend() {
    if (this.ctx && this.ctx.state === "running") await this.ctx.suspend();
  }

  async resume() {
    if (this.ctx && this.ctx.state === "suspended") await this.ctx.resume();
  }

  start(id: SoundId, volume: number, file?: string) {
    const ctx = this.ensure();
    if (!ctx || !this.bus || this.layers.has(id)) return;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(this.bus);
    // slow, breath-like fade in
    out.gain.setTargetAtTime(perceptual(volume), ctx.currentTime, 1.1);

    let voice: Voice;
    if (file) {
      voice = this.filePlayer(ctx, out, file, id, volume);
    } else {
      voice = this.build(id, ctx, out);
    }

    let timer: ReturnType<typeof setInterval> | null = null;
    if (voice.schedule) {
      let scheduledUntil = ctx.currentTime + 0.05;
      const tick = () => {
        const horizon = ctx.currentTime + LOOKAHEAD;
        if (horizon > scheduledUntil) {
          voice.schedule!(Math.max(scheduledUntil, ctx.currentTime), horizon);
          scheduledUntil = horizon;
        }
      };
      tick();
      timer = setInterval(tick, TICK_MS);
    }

    this.layers.set(id, {
      out,
      stop: () => {
        if (timer) clearInterval(timer);
        const now = ctx.currentTime;
        out.gain.cancelScheduledValues(now);
        out.gain.setValueAtTime(out.gain.value, now);
        out.gain.setTargetAtTime(0, now, 0.45);
        setTimeout(() => {
          voice.stop();
          out.disconnect();
        }, 2600);
      },
    });
  }

  stop(id: SoundId) {
    const layer = this.layers.get(id);
    if (!layer) return;
    this.layers.delete(id);
    layer.stop();
  }

  stopAll() {
    for (const id of [...this.layers.keys()]) this.stop(id);
  }

  /** Gradually lower the whole mix, then stop everything (sleep timer). */
  fadeOutAll(seconds: number, done?: () => void) {
    if (!this.ctx || !this.master) {
      done?.();
      return;
    }
    const now = this.ctx.currentTime;
    const g = this.master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0.0001, now + seconds);
    setTimeout(() => {
      this.stopAll();
      setTimeout(() => {
        if (this.ctx && this.master) {
          this.master.gain.cancelScheduledValues(this.ctx.currentTime);
          this.master.gain.setValueAtTime(perceptual(this.masterLevel), this.ctx.currentTime + 0.1);
        }
        done?.();
      }, 2800);
    }, seconds * 1000);
  }

  /** A soft singing-bowl tone, used as an optional breathing cue. */
  bell(freq = 432, level = 0.18) {
    const ctx = this.ensure();
    if (!ctx || !this.bus) return;
    const now = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, now);
    out.gain.linearRampToValueAtTime(level, now + 0.04);
    out.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
    out.connect(this.bus);
    const partials: Array<[number, number]> = [
      [1, 1],
      [2.01, 0.32],
      [2.76, 0.18],
      [5.4, 0.05],
    ];
    for (const [ratio, amp] of partials) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq * ratio;
      g.gain.value = amp;
      o.connect(g).connect(out);
      o.start(now);
      o.stop(now + 4.4);
      o.onended = () => g.disconnect();
    }
    setTimeout(() => out.disconnect(), 4800);
  }

  /* ── building blocks ─────────────────────────────────────── */

  private noise(ctx: AudioContext, kind: NoiseKind): AudioBuffer {
    const cached = this.noiseCache.get(kind);
    if (cached) return cached;
    const seconds = 6;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        b6 = 0,
        last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        if (kind === "white") d[i] = white * 0.5;
        else if (kind === "pink") {
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
        } else {
          last = (last + 0.02 * white) / 1.02;
          d[i] = last * 3.2;
        }
      }
      // crossfade the loop seam so it never clicks
      const fade = Math.floor(ctx.sampleRate * 0.05);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        d[len - fade + i] = d[len - fade + i] * (1 - t) + d[i] * t;
      }
    }
    this.noiseCache.set(kind, buf);
    return buf;
  }

  private loop(ctx: AudioContext, kind: NoiseKind) {
    const src = ctx.createBufferSource();
    src.buffer = this.noise(ctx, kind);
    src.loop = true;
    src.loopStart = 0.05;
    src.loopEnd = src.buffer.duration - 0.05;
    src.start(ctx.currentTime, Math.random() * (src.buffer.duration - 0.2));
    return src;
  }

  private filter(ctx: AudioContext, type: BiquadFilterType, freq: number, q = 0.7) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }

  private gain(ctx: AudioContext, value: number) {
    const g = ctx.createGain();
    g.gain.value = value;
    return g;
  }

  private pan(ctx: AudioContext, value: number): AudioNode {
    if (typeof ctx.createStereoPanner === "function") {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, value));
      return p;
    }
    return ctx.createGain();
  }

  /** slow drifting automation (random walk) on an AudioParam */
  private wander(param: AudioParam, from: number, to: number, min: number, max: number, every: [number, number], tau: number) {
    let t = from;
    while (t < to) {
      param.setTargetAtTime(min + Math.random() * (max - min), t, tau);
      t += every[0] + Math.random() * (every[1] - every[0]);
    }
    return t;
  }

  /** a short filtered noise "tick" — raindrops, splashes, rustles */
  private burst(ctx: AudioContext, dest: AudioNode, at: number, freq: number, q: number, level: number, decay: number, panValue: number) {
    const src = ctx.createBufferSource();
    src.buffer = this.noise(ctx, "white");
    const bp = this.filter(ctx, "bandpass", freq, q);
    const g = ctx.createGain();
    const p = this.pan(ctx, panValue);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    src.connect(bp).connect(g).connect(p).connect(dest);
    src.start(at, Math.random() * 5, decay + 0.05);
    src.onended = () => {
      src.disconnect();
      p.disconnect();
    };
  }

  /** one bird phrase made of gliding sine notes */
  private birdPhrase(ctx: AudioContext, dest: AudioNode, at: number, level: number, panValue: number, distance = 0) {
    const p = this.pan(ctx, panValue);
    const lp = this.filter(ctx, "lowpass", 9000 - distance * 5000, 0.5);
    p.connect(lp).connect(dest);
    const kind = Math.random();
    let t = at;
    const notes: Array<{ f0: number; f1: number; dur: number; gap: number; amp: number }> = [];
    if (kind < 0.45) {
      // quick chirps
      const base = 2600 + Math.random() * 1500;
      const n = 3 + Math.floor(Math.random() * 5);
      for (let i = 0; i < n; i++)
        notes.push({ f0: base * (0.95 + Math.random() * 0.1), f1: base * (1.25 + Math.random() * 0.2), dur: 0.05 + Math.random() * 0.04, gap: 0.05 + Math.random() * 0.07, amp: 1 });
    } else if (kind < 0.8) {
      // melodic whistle
      const base = 1700 + Math.random() * 900;
      const n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const up = Math.random() < 0.5;
        notes.push({ f0: base * (up ? 0.92 : 1.12), f1: base * (up ? 1.12 : 0.9), dur: 0.16 + Math.random() * 0.2, gap: 0.08 + Math.random() * 0.15, amp: 0.8 });
      }
    } else {
      // soft trill
      const base = 3200 + Math.random() * 1200;
      for (let i = 0; i < 10 + Math.floor(Math.random() * 8); i++)
        notes.push({ f0: base, f1: base * 1.04, dur: 0.025, gap: 0.018, amp: 0.6 });
    }
    for (const n of notes) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(n.f0, t);
      o.frequency.exponentialRampToValueAtTime(n.f1, t + n.dur);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level * n.amp, t + Math.min(0.015, n.dur / 3));
      g.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);
      o.connect(g).connect(p);
      o.start(t);
      o.stop(t + n.dur + 0.02);
      o.onended = () => g.disconnect();
      t += n.dur + n.gap;
    }
    setTimeout(() => {
      p.disconnect();
      lp.disconnect();
    }, (t - ctx.currentTime + 1) * 1000);
    return t - at;
  }

  /* ── soundscapes ─────────────────────────────────────────── */

  private build(id: SoundId, ctx: AudioContext, out: GainNode): Voice {
    switch (id) {
      case "yomgir":
        return this.rain(ctx, out);
      case "ormon":
        return this.forest(ctx, out);
      case "dengiz":
        return this.sea(ctx, out);
      case "qushlar":
        return this.birds(ctx, out);
      case "shamol":
        return this.wind(ctx, out);
      case "daryo":
        return this.river(ctx, out);
      case "tun":
        return this.night(ctx, out);
    }
  }

  private rain(ctx: AudioContext, out: GainNode): Voice {
    const bed = this.loop(ctx, "pink");
    const bedHp = this.filter(ctx, "highpass", 450);
    const bedLp = this.filter(ctx, "lowpass", 6800);
    const bedG = this.gain(ctx, 0.55);
    bed.connect(bedHp).connect(bedLp).connect(bedG).connect(out);

    const body = this.loop(ctx, "brown");
    const bodyLp = this.filter(ctx, "lowpass", 700);
    const bodyG = this.gain(ctx, 0.3);
    body.connect(bodyLp).connect(bodyG).connect(out);

    const drops = this.gain(ctx, 1);
    drops.connect(out);

    return {
      schedule: (from, to) => {
        this.wander(bedG.gain, from, to, 0.42, 0.62, [2, 5], 1.5);
        let t = from;
        while (t < to) {
          t += 0.03 + Math.random() * 0.09;
          const near = Math.random() < 0.18;
          this.burst(
            ctx,
            drops,
            t,
            near ? 1200 + Math.random() * 1600 : 2400 + Math.random() * 3800,
            near ? 3 : 6 + Math.random() * 6,
            near ? 0.22 : 0.05 + Math.random() * 0.08,
            near ? 0.09 : 0.03 + Math.random() * 0.04,
            Math.random() * 1.6 - 0.8,
          );
        }
      },
      stop: () => {
        bed.stop();
        body.stop();
        drops.disconnect();
      },
    };
  }

  private forest(ctx: AudioContext, out: GainNode): Voice {
    const leaves = this.loop(ctx, "pink");
    const bp = this.filter(ctx, "bandpass", 1700, 0.45);
    const leavesG = this.gain(ctx, 0.3);
    leaves.connect(bp).connect(leavesG).connect(out);

    const air = this.loop(ctx, "brown");
    const airLp = this.filter(ctx, "lowpass", 380);
    const airG = this.gain(ctx, 0.22);
    air.connect(airLp).connect(airG).connect(out);

    const events = this.gain(ctx, 1);
    events.connect(out);
    let nextBird = ctx.currentTime + 2 + Math.random() * 4;
    let nextRustle = ctx.currentTime + 1;

    return {
      schedule: (from, to) => {
        this.wander(leavesG.gain, from, to, 0.14, 0.48, [1.6, 3.8], 1.2);
        this.wander(bp.frequency, from, to, 1200, 2400, [2, 4], 1.6);
        while (nextBird < to) {
          if (nextBird >= from - 0.5) this.birdPhrase(ctx, events, Math.max(nextBird, ctx.currentTime), 0.035, Math.random() * 1.6 - 0.8, 0.7);
          nextBird += 5 + Math.random() * 11;
        }
        while (nextRustle < to) {
          if (nextRustle >= from - 0.5)
            this.burst(ctx, events, Math.max(nextRustle, ctx.currentTime), 3000 + Math.random() * 3000, 1.2, 0.035, 0.25, Math.random() * 2 - 1);
          nextRustle += 0.4 + Math.random() * 2.2;
        }
      },
      stop: () => {
        leaves.stop();
        air.stop();
        events.disconnect();
      },
    };
  }

  private sea(ctx: AudioContext, out: GainNode): Voice {
    const makeWave = (panValue: number) => {
      const src = this.loop(ctx, "pink");
      const brown = this.loop(ctx, "brown");
      const mix = this.gain(ctx, 1);
      const bgain = this.gain(ctx, 0.6);
      src.connect(mix);
      brown.connect(bgain).connect(mix);
      const lp = this.filter(ctx, "lowpass", 400, 0.3);
      const g = this.gain(ctx, 0.05);
      const p = this.pan(ctx, panValue);
      mix.connect(lp).connect(g).connect(p).connect(out);
      return { src, brown, lp, g, p, next: ctx.currentTime + Math.random() * 3 };
    };
    const waves = [makeWave(-0.35), makeWave(0.35)];
    const foam = this.loop(ctx, "white");
    const foamHp = this.filter(ctx, "highpass", 2800);
    const foamG = this.gain(ctx, 0);
    foam.connect(foamHp).connect(foamG).connect(out);

    return {
      schedule: (_from, to) => {
        for (const w of waves) {
          while (w.next < to) {
            const t = Math.max(w.next, ctx.currentTime);
            const dur = 6.5 + Math.random() * 5;
            const peak = 0.55 + Math.random() * 0.4;
            const rise = dur * (0.38 + Math.random() * 0.1);
            w.g.gain.setTargetAtTime(peak, t, rise / 3);
            w.lp.frequency.setTargetAtTime(1600 + Math.random() * 1400, t, rise / 3);
            w.g.gain.setTargetAtTime(0.06, t + rise, (dur - rise) / 3.2);
            w.lp.frequency.setTargetAtTime(320, t + rise, (dur - rise) / 3);
            foamG.gain.setTargetAtTime(0.05 * peak, t + rise * 0.9, 0.6);
            foamG.gain.setTargetAtTime(0.004, t + rise + 1.2, 1.4);
            w.next = t + dur * (0.75 + Math.random() * 0.25);
          }
        }
      },
      stop: () => {
        for (const w of waves) {
          w.src.stop();
          w.brown.stop();
          w.p.disconnect();
        }
        foam.stop();
      },
    };
  }

  private birds(ctx: AudioContext, out: GainNode): Voice {
    const air = this.loop(ctx, "pink");
    const hp = this.filter(ctx, "highpass", 1800);
    const airG = this.gain(ctx, 0.05);
    air.connect(hp).connect(airG).connect(out);
    const events = this.gain(ctx, 1);
    events.connect(out);
    // a few "individual" birds with their own place in the stereo field
    const birds = Array.from({ length: 4 }, (_, i) => ({
      pan: -0.8 + (i / 3) * 1.6 + (Math.random() - 0.5) * 0.2,
      distance: Math.random() * 0.6,
      next: ctx.currentTime + 0.5 + Math.random() * 4,
    }));
    return {
      schedule: (_from, to) => {
        for (const b of birds) {
          while (b.next < to) {
            const t = Math.max(b.next, ctx.currentTime + 0.02);
            const len = this.birdPhrase(ctx, events, t, 0.09 * (1 - b.distance * 0.6), b.pan, b.distance);
            b.next = t + len + 1.5 + Math.random() * 6;
          }
        }
      },
      stop: () => {
        air.stop();
        events.disconnect();
      },
    };
  }

  private wind(ctx: AudioContext, out: GainNode): Voice {
    const src = this.loop(ctx, "pink");
    const bp = this.filter(ctx, "bandpass", 520, 0.9);
    const g = this.gain(ctx, 0.3);
    src.connect(bp).connect(g).connect(out);

    const body = this.loop(ctx, "brown");
    const lp = this.filter(ctx, "lowpass", 260);
    const bodyG = this.gain(ctx, 0.35);
    body.connect(lp).connect(bodyG).connect(out);

    const whistle = this.loop(ctx, "white");
    const wbp = this.filter(ctx, "bandpass", 1100, 14);
    const wG = this.gain(ctx, 0.0);
    whistle.connect(wbp).connect(wG).connect(out);

    return {
      schedule: (from, to) => {
        this.wander(g.gain, from, to, 0.12, 0.62, [1.8, 4.5], 1.4);
        this.wander(bp.frequency, from, to, 300, 950, [2, 5], 1.8);
        this.wander(bodyG.gain, from, to, 0.18, 0.42, [3, 6], 2);
        this.wander(wG.gain, from, to, 0, 0.16, [3, 7], 2.2);
        this.wander(wbp.frequency, from, to, 800, 1500, [3, 6], 2.5);
      },
      stop: () => {
        src.stop();
        body.stop();
        whistle.stop();
      },
    };
  }

  private river(ctx: AudioContext, out: GainNode): Voice {
    const rush = this.loop(ctx, "pink");
    const rushLp = this.filter(ctx, "lowpass", 1100);
    const rushG = this.gain(ctx, 0.36);
    rush.connect(rushLp).connect(rushG).connect(out);

    const spray = this.loop(ctx, "white");
    const sprayHp = this.filter(ctx, "highpass", 4200);
    const sprayG = this.gain(ctx, 0.04);
    spray.connect(sprayHp).connect(sprayG).connect(out);

    // babbling: resonant band-passes whose centre jumps around quickly
    const voices = Array.from({ length: 4 }, (_, i) => {
      const src = this.loop(ctx, "white");
      const bp = this.filter(ctx, "bandpass", 700, 9 + Math.random() * 6);
      const g = this.gain(ctx, 0.22);
      const p = this.pan(ctx, -0.6 + i * 0.4);
      src.connect(bp).connect(g).connect(p).connect(out);
      return { src, bp, g, p };
    });

    return {
      schedule: (from, to) => {
        for (const v of voices) {
          let t = from;
          while (t < to) {
            v.bp.frequency.setTargetAtTime(380 + Math.random() * 1300, t, 0.018);
            v.g.gain.setTargetAtTime(0.08 + Math.random() * 0.3, t, 0.03);
            t += 0.05 + Math.random() * 0.13;
          }
        }
        this.wander(rushG.gain, from, to, 0.3, 0.42, [2, 5], 1.5);
      },
      stop: () => {
        rush.stop();
        spray.stop();
        for (const v of voices) {
          v.src.stop();
          v.p.disconnect();
        }
      },
    };
  }

  private night(ctx: AudioContext, out: GainNode): Voice {
    const bed = this.loop(ctx, "brown");
    const lp = this.filter(ctx, "lowpass", 340);
    const bedG = this.gain(ctx, 0.16);
    bed.connect(lp).connect(bedG).connect(out);
    const air = this.loop(ctx, "pink");
    const bp = this.filter(ctx, "bandpass", 1300, 0.6);
    const airG = this.gain(ctx, 0.05);
    air.connect(bp).connect(airG).connect(out);

    const crickets = Array.from({ length: 3 }, (_, i) => {
      const o = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const f = 4300 + i * 380 + Math.random() * 200;
      o.frequency.value = f;
      o2.frequency.value = f * 1.004;
      o.type = "sine";
      o2.type = "sine";
      const env = this.gain(ctx, 0);
      const level = this.gain(ctx, 0.05 - i * 0.012);
      const p = this.pan(ctx, [-0.55, 0.6, 0.05][i]);
      o.connect(env);
      o2.connect(env);
      env.connect(level).connect(p).connect(out);
      o.start();
      o2.start();
      return {
        o,
        o2,
        env,
        p,
        next: ctx.currentTime + Math.random(),
        period: 0.55 + Math.random() * 0.6,
        pulses: 3 + Math.floor(Math.random() * 2),
      };
    });

    const events = this.gain(ctx, 1);
    events.connect(out);
    let nextOwl = ctx.currentTime + 14 + Math.random() * 20;

    return {
      schedule: (_from, to) => {
        for (const c of crickets) {
          while (c.next < to) {
            let t = Math.max(c.next, ctx.currentTime + 0.01);
            for (let k = 0; k < c.pulses; k++) {
              c.env.gain.setValueAtTime(0, t);
              c.env.gain.linearRampToValueAtTime(1, t + 0.006);
              c.env.gain.setValueAtTime(1, t + 0.014);
              c.env.gain.linearRampToValueAtTime(0, t + 0.022);
              t += 0.038;
            }
            // occasional pauses make it feel alive
            c.next = t + c.period * (Math.random() < 0.08 ? 4 + Math.random() * 4 : 0.85 + Math.random() * 0.3);
          }
        }
        while (nextOwl < to) {
          const t = Math.max(nextOwl, ctx.currentTime);
          for (let k = 0; k < 2; k++) {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            const start = t + k * 0.55;
            o.type = "sine";
            o.frequency.setValueAtTime(410, start);
            o.frequency.linearRampToValueAtTime(360, start + 0.38);
            g.gain.setValueAtTime(0, start);
            g.gain.linearRampToValueAtTime(0.03, start + 0.08);
            g.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
            o.connect(g).connect(events);
            o.start(start);
            o.stop(start + 0.45);
            o.onended = () => g.disconnect();
          }
          nextOwl = t + 25 + Math.random() * 35;
        }
      },
      stop: () => {
        bed.stop();
        air.stop();
        for (const c of crickets) {
          c.o.stop();
          c.o2.stop();
          c.p.disconnect();
        }
        events.disconnect();
      },
    };
  }

  /** Licensed recording support: loops an audio file through the same mix. */
  private filePlayer(ctx: AudioContext, out: GainNode, file: string, id: SoundId, volume: number): Voice {
    const el = new Audio();
    el.src = file;
    el.loop = true;
    el.crossOrigin = "anonymous";
    el.preload = "auto";
    let fallback: Voice | null = null;
    let node: MediaElementAudioSourceNode | null = null;
    try {
      node = ctx.createMediaElementSource(el);
      node.connect(out);
    } catch {
      node = null;
    }
    const useSynthesis = () => {
      if (fallback) return;
      node?.disconnect();
      fallback = this.build(id, ctx, out);
      out.gain.setTargetAtTime(perceptual(volume), ctx.currentTime, 1);
    };
    el.addEventListener("error", useSynthesis, { once: true });
    el.play().catch(useSynthesis);
    return {
      schedule: (from, to) => {
        const fb = fallback as Voice | null;
        fb?.schedule?.(from, to);
      },
      stop: () => {
        el.pause();
        el.removeAttribute("src");
        node?.disconnect();
        const fb = fallback as Voice | null;
        fb?.stop();
      },
    };
  }
}

let singleton: SoundEngine | null = null;
export function getEngine() {
  if (!singleton) singleton = new SoundEngine();
  return singleton;
}
