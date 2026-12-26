// Offline procedural Web Audio API synthesizer: alpine wind bed, bronze gear resonance,
// crystal bridge harmonic chime, discovery brass fanfare, and rover engine purr.

export function createAudio() {
  let ctx = null;
  let windGain = null;
  let engineOsc = null;
  let engineGain = null;
  let started = false;

  function unlock() {
    if (started) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();

      // Continuous filtered pink-ish alpine breeze bed.
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < data.length; i++) {
        b0 = 0.96 * b0 + (Math.random() * 2 - 1) * 0.08;
        data[i] = b0;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;
      windGain = ctx.createGain();
      windGain.gain.value = 0.04;
      noise.connect(filter).connect(windGain).connect(ctx.destination);
      noise.start();

      // Soft brass rover engine purr oscillator.
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'triangle';
      engineOsc.frequency.value = 54;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0.0;
      engineOsc.connect(engineGain).connect(ctx.destination);
      engineOsc.start();
      started = true;
    } catch {
      started = false;
    }
  }

  function tone(freq, dur, gainAmt = 0.08, type = 'sine', delay = 0) {
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainAmt, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function playChime(kind) {
    if (!ctx) return;
    if (kind === 'rotate') {
      tone(146, 0.35, 0.09, 'triangle', 0);
      tone(220, 0.45, 0.05, 'sine', 0.08);
    } else if (kind === 'bridge' || kind === 'align') {
      tone(293.66, 0.85, 0.08, 'sine', 0);
      tone(440, 0.95, 0.07, 'sine', 0.14);
      tone(587.33, 1.15, 0.06, 'triangle', 0.28);
    } else if (kind === 'fanfare') {
      [261.63, 329.63, 392.0, 523.25].forEach((f, i) => tone(f, 1.1, 0.07, 'triangle', i * 0.16));
    } else if (kind === 'cairn') {
      tone(523.25, 0.45, 0.06, 'sine', 0);
      tone(783.99, 0.65, 0.05, 'sine', 0.1);
    } else if (kind === 'discover') {
      tone(349.23, 0.55, 0.06, 'sine', 0);
      tone(523.25, 0.8, 0.06, 'sine', 0.14);
    }
  }

  function update(isDriving, speed, isGliding) {
    if (!ctx || !windGain || !engineGain || !engineOsc) return;
    const t = ctx.currentTime;
    windGain.gain.setTargetAtTime(isGliding ? 0.11 : 0.035, t, 0.15);
    engineGain.gain.setTargetAtTime(isDriving ? 0.045 : 0.0, t, 0.12);
    engineOsc.frequency.setTargetAtTime(48 + Math.min(90, Math.abs(speed) * 2.8), t, 0.08);
  }

  return { unlock, playChime, update };
}
