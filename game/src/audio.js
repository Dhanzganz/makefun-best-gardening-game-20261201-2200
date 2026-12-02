// Sound for Sunpatch Hollow: tiny WebAudio bleeps, no audio files.
// One job: a short, pleasant sound per action. Silent until the first click.
let audioCtx = null;

function ctx() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  } catch {
    return null;
  }
  return audioCtx;
}

function tone(freq, startIn, dur, type, gain) {
  const ac = ctx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    const t = ac.currentTime + startIn;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch {
    // Sound is garnish; a failure never breaks the game.
  }
}

/** Play the sound for a game action. `muted` silences everything. */
export function playSound(action, muted) {
  if (muted) return;
  if (action === 'plant') tone(520, 0, 0.12, 'triangle', 0.1);
  else if (action === 'water') {
    tone(880, 0, 0.08, 'sine', 0.06);
    tone(660, 0.07, 0.1, 'sine', 0.06);
  } else if (action === 'harvest') {
    tone(523, 0, 0.1, 'triangle', 0.1);
    tone(659, 0.08, 0.1, 'triangle', 0.1);
    tone(784, 0.16, 0.16, 'triangle', 0.12);
  } else if (action === 'sell' || action === 'buy') {
    tone(880, 0, 0.09, 'sine', 0.1);
    tone(1318, 0.08, 0.14, 'sine', 0.1);
  } else if (action === 'endday') {
    tone(392, 0, 0.18, 'sine', 0.09);
    tone(330, 0.16, 0.22, 'sine', 0.09);
  } else if (action === 'weed' || action === 'dig') tone(300, 0, 0.08, 'square', 0.05);
  else if (action === 'refill') tone(440, 0, 0.1, 'sine', 0.08);
  else if (action === 'error') tone(160, 0, 0.15, 'square', 0.06);
  else if (action === 'select') tone(700, 0, 0.05, 'sine', 0.05);
}
