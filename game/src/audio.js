// Sunpatch Garden — every sound is synthesized with WebAudio.
// No audio files, no network: a few oscillators and a noise buffer.

let ctx = null;
let master = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureCtx() {
  try {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch (error) {
    return null;
  }
}

function tone(freq, dur, type, when, slideTo) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const start = ac.currentTime + (when || 0);
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.9, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  } catch (error) {
    // Sound is garnish: never let it break the game.
  }
}

function noise(dur, when, lowpass) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  try {
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = lowpass || 1200;
    const gain = ac.createGain();
    gain.gain.value = 0.5;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(ac.currentTime + (when || 0));
  } catch (error) {
    // Sound is garnish: never let it break the game.
  }
}

export function unlockAudio() {
  ensureCtx();
}

export const sfx = {
  plant() {
    tone(520, 0.09, "sine", 0, 780);
  },
  till() {
    noise(0.12, 0, 500);
    tone(140, 0.1, "triangle", 0, 90);
  },
  water() {
    noise(0.45, 0, 1600);
    tone(300, 0.3, "sine", 0.05, 520);
  },
  harvest() {
    tone(660, 0.1, "sine", 0);
    tone(880, 0.14, "sine", 0.09);
  },
  coin() {
    tone(988, 0.08, "square", 0);
    tone(1319, 0.12, "square", 0.07);
  },
  buy() {
    tone(740, 0.08, "triangle", 0);
    tone(554, 0.1, "triangle", 0.07);
  },
  error() {
    tone(160, 0.16, "sawtooth", 0, 110);
  },
  click() {
    tone(440, 0.05, "sine", 0);
  },
  day() {
    tone(392, 0.12, "sine", 0);
    tone(523, 0.12, "sine", 0.1);
    tone(659, 0.18, "sine", 0.2);
  },
  win() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((freq, i) => tone(freq, 0.22, "triangle", i * 0.13));
  },
  lose() {
    const notes = [392, 330, 262];
    notes.forEach((freq, i) => tone(freq, 0.3, "sine", i * 0.18));
  },
};
