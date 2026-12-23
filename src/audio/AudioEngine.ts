/** Local, explicitly user-started synthesis. No remote audio or fabricated recordings. */
export class AudioEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private engineBus: GainNode | null = null;
  private rainBus: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private rainSource: AudioBufferSourceNode | null = null;
  private started = false;
  private silenceTimer: ReturnType<typeof setTimeout> | null = null;

  async start() {
    if (this.silenceTimer) clearTimeout(this.silenceTimer);
    this.silenceTimer = null;
    if (!this.context) this.createGraph();
    if (!this.context || !this.master) return;
    await this.context.resume();
    this.started = true;
    this.master.gain.cancelScheduledValues(this.context.currentTime);
    this.master.gain.setTargetAtTime(0.22, this.context.currentTime, 0.18);
  }

  private createGraph() {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    this.context = context;
    this.master = context.createGain();
    this.master.gain.value = 0;
    this.master.connect(context.destination);

    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.ratio.value = 5;
    compressor.connect(this.master);

    this.engineBus = context.createGain();
    this.engineBus.gain.value = 0.12;
    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 850;
    lowpass.Q.value = 0.7;
    this.engineBus.connect(lowpass).connect(compressor);

    [0.5, 1, 2, 3].forEach((harmonic, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = index === 0 ? "sine" : index === 1 ? "triangle" : "sawtooth";
      oscillator.frequency.value = 45 * harmonic;
      gain.gain.value = [0.22, 0.12, 0.025, 0.012][index];
      oscillator.connect(gain).connect(this.engineBus!);
      oscillator.start();
      this.oscillators.push(oscillator);
    });

    const seconds = 2;
    const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
    const data = buffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      previous = previous * 0.985 + white * 0.015;
      data[i] = previous * 2.2;
    }
    this.rainSource = context.createBufferSource();
    this.rainSource.buffer = buffer;
    this.rainSource.loop = true;
    const rainFilter = context.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 1450;
    rainFilter.Q.value = 0.35;
    this.rainBus = context.createGain();
    this.rainBus.gain.value = 0.08;
    this.rainSource.connect(rainFilter).connect(this.rainBus).connect(compressor);
    this.rainSource.start();
    this.updateEngine(900, 0);
  }

  updateEngine(rpm: number, throttle: number) {
    if (!this.context || !this.engineBus || !this.started) return;
    const now = this.context.currentTime;
    const firingFrequency = Math.max(20, (rpm / 60) * 3);
    this.oscillators.forEach((oscillator, index) => {
      const harmonic = [0.5, 1, 2, 3][index];
      oscillator.frequency.setTargetAtTime(firingFrequency * harmonic, now, 0.035);
    });
    const level = rpm < 100 ? 0 : 0.075 + throttle * 0.14;
    this.engineBus.gain.setTargetAtTime(level, now, 0.08);
  }

  setAtmosphere(amount: number) {
    if (!this.context || !this.rainBus || !this.started) return;
    this.rainBus.gain.setTargetAtTime(0.02 + amount * 0.08, this.context.currentTime, 0.25);
  }

  relay() {
    if (!this.context || !this.master || !this.started) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    const now = this.context.currentTime;
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(160, now);
    oscillator.frequency.exponentialRampToValueAtTime(70, now + 0.035);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    oscillator.connect(gain).connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + 0.05);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  }

  async stop() {
    if (!this.context || !this.master) return;
    this.started = false;
    this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.08);
    const context = this.context;
    this.silenceTimer = setTimeout(() => {
      if (!this.started && context.state === "running") void context.suspend();
      this.silenceTimer = null;
    }, 240);
  }

  async dispose() {
    if (this.silenceTimer) clearTimeout(this.silenceTimer);
    this.silenceTimer = null;
    this.oscillators.forEach((oscillator) => {
      try { oscillator.stop(); } catch { /* already stopped */ }
      oscillator.disconnect();
    });
    this.oscillators = [];
    try { this.rainSource?.stop(); } catch { /* already stopped */ }
    this.rainSource?.disconnect();
    if (this.context && this.context.state !== "closed") await this.context.close();
    this.context = null;
    this.started = false;
  }
}
