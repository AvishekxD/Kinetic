// Web Audio engine for the Liquid Glass showcase.

export class LiquidGlassSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private pulseBus: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private sfxEnabled = true;
  private pulseEnabled = true;
  private audioEnabled = true;
  private masterVolume = 0.74;
  private isPlaying = false;
  private speed = 1;
  private currentRootHz = 246.94;

  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private nextStepTime = 0;
  private currentStep = 0;

  unlock(): AudioContext | null {
    try {
      if (!this.ctx && typeof window !== 'undefined') {
        const AudioCtx =
          window.AudioContext ||
          (window as Window & { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(14, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(3.0, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.14, this.ctx.currentTime);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.78;
        this.freqData = new Uint8Array(
          new ArrayBuffer(this.analyser.frequencyBinCount)
        );

        this.dryGain = this.ctx.createGain();
        this.dryGain.gain.setValueAtTime(0.84, this.ctx.currentTime);

        this.wetGain = this.ctx.createGain();
        this.wetGain.gain.setValueAtTime(0.16, this.ctx.currentTime);

        this.convolver = this.ctx.createConvolver();
        this.convolver.buffer = this._createRoomIR(0.185);

        const reverbHP = this.ctx.createBiquadFilter();
        reverbHP.type = 'highpass';
        reverbHP.frequency.setValueAtTime(350, this.ctx.currentTime);

        this.pulseBus = this.ctx.createGain();
        this.pulseBus.gain.setValueAtTime(1.0, this.ctx.currentTime);

        this.dryGain.connect(this.compressor);
        this.convolver.connect(reverbHP);
        reverbHP.connect(this.wetGain);
        this.wetGain.connect(this.compressor);

        this.pulseBus.connect(this.dryGain);
        this.pulseBus.connect(this.convolver);

        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);

        this.noiseBuffer = this._createNoiseBuffer(1.0);
      }

      return this.ctx;
    } catch {
      return null;
    }
  }

  private _route(node: AudioNode, pan = 0) {
    if (!this.audioEnabled || !this.dryGain || !this.convolver) return;
    if (
      pan !== 0 &&
      this.ctx &&
      typeof this.ctx.createStereoPanner === 'function'
    ) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(
        Math.max(-1, Math.min(1, pan)),
        this.ctx.currentTime
      );
      node.connect(panner);
      panner.connect(this.dryGain);
      panner.connect(this.convolver);
    } else {
      node.connect(this.dryGain);
      node.connect(this.convolver);
    }
  }

  private _createRoomIR(durationSec: number): AudioBuffer {
    const rate = this.ctx!.sampleRate;
    const len = Math.floor(rate * durationSec);
    const buffer = this.ctx!.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.9);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return buffer;
  }

  private _createNoiseBuffer(durationSec: number): AudioBuffer {
    const rate = this.ctx!.sampleRate;
    const len = Math.floor(rate * durationSec);
    const buffer = this.ctx!.createBuffer(1, len, rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  getMeterBars(): number[] {
    if (
      !this.analyser ||
      !this.freqData ||
      !this.ctx ||
      this.ctx.state !== 'running'
    ) {
      return [0.08, 0.08, 0.08, 0.08];
    }
    this.analyser.getByteFrequencyData(this.freqData);
    const bins = [1, 3, 7, 13];
    return bins.map((b) =>
      Math.max(0.08, Math.min(1, (this.freqData![b] || 0) / 180))
    );
  }

  setConfig({
    sfxEnabled,
    pulseEnabled,
    audioEnabled,
    masterVolume,
    isPlaying,
    speed,
    rootHz,
  }: {
    sfxEnabled: boolean;
    pulseEnabled: boolean;
    audioEnabled: boolean;
    masterVolume: number;
    isPlaying: boolean;
    speed: number;
    rootHz?: number;
  }) {
    this.sfxEnabled = sfxEnabled;
    this.pulseEnabled = pulseEnabled;
    this.audioEnabled = audioEnabled;
    this.masterVolume = masterVolume;
    this.isPlaying = isPlaying;
    this.speed = speed;
    if (rootHz) this.currentRootHz = rootHz;

    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        masterVolume,
        this.ctx.currentTime,
        0.025
      );
    }

    if (
      this.audioEnabled &&
      this.isPlaying &&
      this.pulseEnabled &&
      this.ctx &&
      this.ctx.state === 'running'
    ) {
      this.startPulse();
    } else {
      this.stopPulse();
    }
  }

  setPulseDuck(level = 1.0, tc = 0.1) {
    if (!this.pulseBus || !this.ctx) return;
    try {
      this.pulseBus.gain.setTargetAtTime(level, this.ctx.currentTime, tc);
    } catch {}
  }

  suspend(): Promise<void> {
    this.audioEnabled = false;
    this.stopPulse();
    if (this.ctx?.state === 'running') {
      return this.ctx.suspend();
    }
    return Promise.resolve();
  }

  startPulse() {
    if (this.schedulerTimer) return;
    if (!this.audioEnabled || !this.ctx || this.ctx.state !== 'running') return;

    this.nextStepTime = this.ctx.currentTime + 0.05;
    this.schedulerTimer = setInterval(() => {
      if (
        !this.audioEnabled ||
        !this.ctx ||
        !this.pulseEnabled ||
        !this.isPlaying
      ) {
        return;
      }
      const stepDur =
        60 / (114 * Math.max(0.75, Math.min(1.25, this.speed))) / 2;
      while (this.nextStepTime < this.ctx.currentTime + 0.12) {
        this._schedulePulseStep(this.currentStep, this.nextStepTime);
        this.nextStepTime += stepDur;
        this.currentStep = (this.currentStep + 1) % 8;
      }
    }, 25);
  }

  stopPulse() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private _schedulePulseStep(step: number, time: number) {
    if (!this.audioEnabled || !this.ctx || !this.pulseBus) return;
    try {
      if (step % 2 === 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(this.currentRootHz * 0.5, time);
        osc.frequency.exponentialRampToValueAtTime(
          this.currentRootHz * 0.45,
          time + 0.085
        );
        gain.gain.setValueAtTime(0.0005, time);
        gain.gain.linearRampToValueAtTime(0.05, time + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0005, time + 0.14);
        osc.connect(gain);
        gain.connect(this.pulseBus);
        osc.start(time);
        osc.stop(time + 0.16);
      }

      const intervals = [1, 1.25, 1.5, 1.125, 1.5, 1.875, 1.5, 1.25];
      const freq = this.currentRootHz * intervals[step];
      const osc = this.ctx.createOscillator();
      const lpf = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(1400, time);
      const amp = step === 0 || step === 4 ? 0.032 : 0.016;
      gain.gain.setValueAtTime(0.0004, time);
      gain.gain.linearRampToValueAtTime(amp, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0004, time + 0.15);
      osc.connect(lpf);
      lpf.connect(gain);
      gain.connect(this.pulseBus);
      osc.start(time);
      osc.stop(time + 0.17);
    } catch {}
  }

  playPaperRiffle(index: number, total = 8) {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const pan = -0.65 + (index / Math.max(1, total - 1)) * 1.3;

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(2.6, now);
        bp.frequency.setValueAtTime(1400 + index * 210, now);
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.028, now);
        nGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.022);
        src.connect(bp);
        bp.connect(nGain);
        this._route(nGain, pan);
        src.start(now);
        src.stop(now + 0.026);
      }

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2400 + index * 165, now);
      osc.frequency.exponentialRampToValueAtTime(1600 + index * 110, now + 0.035);
      gain.gain.setValueAtTime(0.018, now);
      gain.gain.exponentialRampToValueAtTime(0.0004, now + 0.04);
      osc.connect(gain);
      this._route(gain, pan);
      osc.start(now);
      osc.stop(now + 0.044);
    } catch {}
  }

  playOpticalShutter() {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      [0, 0.026].forEach((offset, idx) => {
        const t = now + offset;
        const hi = this.ctx!.createOscillator();
        const hGain = this.ctx!.createGain();
        hi.type = 'triangle';
        hi.frequency.setValueAtTime(idx === 0 ? 3100 : 2550, t);
        hi.frequency.exponentialRampToValueAtTime(540, t + 0.009);
        hGain.gain.setValueAtTime(idx === 0 ? 0.045 : 0.036, t);
        hGain.gain.exponentialRampToValueAtTime(0.0005, t + 0.014);
        hi.connect(hGain);
        this._route(hGain);
        hi.start(t);
        hi.stop(t + 0.018);

        const lo = this.ctx!.createOscillator();
        const lGain = this.ctx!.createGain();
        lo.type = 'sine';
        lo.frequency.setValueAtTime(165, t);
        lo.frequency.exponentialRampToValueAtTime(64, t + 0.032);
        lGain.gain.setValueAtTime(0.052, t);
        lGain.gain.exponentialRampToValueAtTime(0.0005, t + 0.038);
        lo.connect(lGain);
        this._route(lGain);
        lo.start(t);
        lo.stop(t + 0.042);
      });
    } catch {}
  }

  playFrostedSlide(direction = 1) {
    if (
      !this.sfxEnabled ||
      !this.ctx ||
      this.ctx.state !== 'running' ||
      !this.noiseBuffer
    ) {
      return;
    }
    try {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(2.1, now);
      const startFreq = direction >= 0 ? 780 : 2100;
      const endFreq = direction >= 0 ? 2350 : 860;
      bp.frequency.setValueAtTime(startFreq, now);
      bp.frequency.exponentialRampToValueAtTime(endFreq, now + 0.18);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.19);
      src.connect(bp);
      bp.connect(gain);
      this._route(gain);
      src.start(now);
      src.stop(now + 0.21);
    } catch {}
  }

  playGlassClink(pitchMultiplier = 1.0, pan = 0) {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const base = 1180 * pitchMultiplier;
      const partials = [
        { ratio: 1.0, amp: 0.032, decay: 0.065 },
        { ratio: 2.76, amp: 0.022, decay: 0.045 },
        { ratio: 5.4, amp: 0.012, decay: 0.028 },
      ];

      partials.forEach((p) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * p.ratio, now);
        gain.gain.setValueAtTime(0.0004, now);
        gain.gain.linearRampToValueAtTime(p.amp, now + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.0004, now + p.decay);
        osc.connect(gain);
        this._route(gain, pan);
        osc.start(now);
        osc.stop(now + p.decay + 0.01);
      });
    } catch {}
  }

  playRotaryDetent(step = 0) {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1950 + step * 90, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.008);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.012);
      osc.connect(gain);
      this._route(gain);
      osc.start(now);
      osc.stop(now + 0.014);
    } catch {}
  }

  playRotaryRatchet(startStep = 2) {
    for (let i = 0; i < 3; i++) {
      setTimeout(() => this.playRotaryDetent(startStep + i), i * 32);
    }
  }

  playMicroSwitch(on = true) {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const hi = this.ctx.createOscillator();
      const hGain = this.ctx.createGain();
      hi.type = 'triangle';
      hi.frequency.setValueAtTime(on ? 3100 : 2500, now);
      hi.frequency.exponentialRampToValueAtTime(680, now + 0.007);
      hGain.gain.setValueAtTime(0.046, now);
      hGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.012);
      hi.connect(hGain);
      this._route(hGain);
      hi.start(now);
      hi.stop(now + 0.015);

      const relTime = now + 0.022;
      const lo = this.ctx.createOscillator();
      const lGain = this.ctx.createGain();
      lo.type = 'sine';
      lo.frequency.setValueAtTime(on ? 155 : 125, relTime);
      lo.frequency.exponentialRampToValueAtTime(58, relTime + 0.034);
      lGain.gain.setValueAtTime(0.052, relTime);
      lGain.gain.exponentialRampToValueAtTime(0.0005, relTime + 0.04);
      lo.connect(lGain);
      this._route(lGain);
      lo.start(relTime);
      lo.stop(relTime + 0.044);
    } catch {}
  }

  playHarmonicChime(rootHz: number) {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const root = rootHz;

      [root, root * 1.5].forEach((freq, i) => {
        const t = now + 0.018 + i * 0.026;
        const osc = this.ctx!.createOscillator();
        const lpf = this.ctx!.createBiquadFilter();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(1500, t);
        gain.gain.setValueAtTime(0.0005, t);
        gain.gain.linearRampToValueAtTime(0.024, t + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0004, t + 0.36);
        osc.connect(lpf);
        lpf.connect(gain);
        this._route(gain);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    } catch {}
  }

  playFinaleCascade(index: number, total = 8) {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const pan = -0.65 + (index / Math.max(1, total - 1)) * 1.3;
      const scale = [
        329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 987.77,
      ];
      const freq = scale[index % scale.length];

      const osc = this.ctx.createOscillator();
      const lpf = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(1550, now);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(0.025, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0004, now + 0.32);
      osc.connect(lpf);
      lpf.connect(gain);
      this._route(gain, pan);
      osc.start(now);
      osc.stop(now + 0.34);
    } catch {}
  }

  destroy() {
    this.stopPulse();
    const ctx = this.ctx;
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.dryGain = null;
    this.wetGain = null;
    this.convolver = null;
    this.pulseBus = null;
    this.analyser = null;
    this.freqData = null;
    this.noiseBuffer = null;
    try {
      if (ctx && ctx.state !== 'closed') {
        ctx.close();
      }
    } catch {}
  }
}

