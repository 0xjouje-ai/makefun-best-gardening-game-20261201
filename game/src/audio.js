// Tiny synthesized sounds: no audio files, no network — a few oscillator
// blips through the Web Audio API, created on the first player gesture.
let context = null;

function ctx() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    return null;
  }
  return context;
}

function blip(freq, dur, type = 'sine', gain = 0.08) {
  const audio = ctx();
  if (!audio) return;
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, audio.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
  osc.connect(amp);
  amp.connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + dur);
}

const SOUNDS = {
  plant: () => blip(320, 0.12, 'triangle'),
  water: () => {
    blip(520, 0.1, 'sine', 0.05);
    setTimeout(() => blip(420, 0.14, 'sine', 0.05), 90);
  },
  harvest: () => {
    blip(660, 0.1, 'triangle');
    setTimeout(() => blip(880, 0.16, 'triangle'), 90);
  },
  sell: () => {
    blip(740, 0.1, 'square', 0.04);
    setTimeout(() => blip(990, 0.18, 'square', 0.04), 100);
  },
  day: () => blip(440, 0.2, 'sine', 0.05),
};

/** Play a named sound; unknown names and missing audio are silent. */
export function sfx(name) {
  const play = SOUNDS[name];
  if (play) play();
}
