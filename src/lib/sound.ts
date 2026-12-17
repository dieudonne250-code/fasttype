let ctx: AudioContext | null = null;

/** A short, soft click. Mistakes get a lower, duller tone. */
export function playKeySound(error: boolean) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = error ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(error ? 160 : 620, t);
    gain.gain.setValueAtTime(error ? 0.05 : 0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (error ? 0.09 : 0.04));
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  } catch {
    // Web Audio unavailable – stay silent.
  }
}
