// Tiny WebAudio synth: no audio files, every sound is an oscillator envelope.
let ctx = null;
export function sound(kind) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const notes = {
      play: [520, 780], hit: [180, 90], block: [300, 240], hurt: [140, 70],
      win: [523, 659, 784, 1046], lose: [392, 330, 262, 196], pick: [660, 880],
      coin: [988, 1319], turn: [440, 440],
    }[kind] || [440];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'hit' || kind === 'hurt' ? 'sawtooth' : 'triangle';
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.09;
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.24);
    });
  } catch (e) { /* audio is decoration; never break the game for it */ }
}
