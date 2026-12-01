// audio.js — tiny WebAudio chirps for Sprout Hollow.
// No sound files: every blip is a short oscillator note made at run time,
// so the game ships no audio assets and makes no network request.

let ctx = null;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip(freq, dur, type, vol, when = 0) {
  const ac = audioCtx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export const sfx = {
  plant() {
    blip(320, 0.12, 'sine', 0.12);
    blip(480, 0.1, 'sine', 0.08, 0.07);
  },
  water() {
    blip(900, 0.08, 'sine', 0.05);
    blip(700, 0.1, 'sine', 0.05, 0.06);
    blip(500, 0.12, 'sine', 0.05, 0.12);
  },
  harvest() {
    blip(523, 0.1, 'triangle', 0.12);
    blip(659, 0.1, 'triangle', 0.12, 0.08);
    blip(784, 0.16, 'triangle', 0.12, 0.16);
  },
  coin() {
    blip(988, 0.09, 'square', 0.05);
    blip(1319, 0.18, 'square', 0.05, 0.08);
  },
  weed() {
    blip(220, 0.1, 'sawtooth', 0.05);
  },
  sleep() {
    blip(392, 0.2, 'sine', 0.08);
    blip(330, 0.25, 'sine', 0.08, 0.15);
    blip(262, 0.35, 'sine', 0.08, 0.3);
  },
  season() {
    // A little dawn arpeggio when a new season begins.
    blip(523, 0.15, 'triangle', 0.09);
    blip(659, 0.15, 'triangle', 0.09, 0.12);
    blip(784, 0.25, 'triangle', 0.09, 0.24);
  },
  error() {
    blip(160, 0.15, 'square', 0.05);
  },
};
