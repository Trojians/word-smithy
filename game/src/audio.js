// Sound, synthesised live with WebAudio — no audio files, no
// network. A hammer clang for a good forge, a dull thud for a miss,
// a chime for a finished commission, a tick for the last seconds.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  try {
    localStorage.setItem("word-smithy-muted", value ? "1" : "0");
  } catch { /* storage may be unavailable; sound still works */ }
}

export function loadMuted() {
  try {
    return localStorage.getItem("word-smithy-muted") === "1";
  } catch {
    return false;
  }
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export function playClang() {
  if (muted) return;
  tone(1244, 0, 0.35, "triangle", 0.16);
  tone(1866, 0.02, 0.3, "sine", 0.12);
  tone(622, 0, 0.18, "square", 0.05);
}

export function playThud() {
  if (muted) return;
  tone(110, 0, 0.25, "sine", 0.2);
  tone(82, 0.05, 0.3, "sine", 0.14);
}

export function playChime() {
  if (muted) return;
  tone(880, 0, 0.25, "sine", 0.12);
  tone(1174, 0.09, 0.25, "sine", 0.12);
  tone(1568, 0.18, 0.4, "sine", 0.12);
}

export function playTick() {
  if (muted) return;
  tone(990, 0, 0.06, "square", 0.05);
}

export function playFanfare() {
  if (muted) return;
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.35, "triangle", 0.12));
}

export function playClick() {
  if (muted) return;
  tone(660, 0, 0.05, "square", 0.04);
}
