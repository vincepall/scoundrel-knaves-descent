// Borislav Slavov (DOS2 / BG3) Inspired Acoustic Dark-Fantasy Web Audio Engine
// Features: 6/8 Rolling Compound Meter, Fingerpicked Nylon Guitar, Singing Solo Cello,
// Ethereal Formant-Filtered Choir Pad, Stereo Stone-Hall Reverb, and Organic Tabletop Foley

let audioCtx = null;
let noiseBuffer = null;
let hallReverb = null;
let masterBus = null;
let idleSuspendTimer = null;
let audioBatterySaver = false;
let musicVolumeScale = 0.7;
let sfxVolumeScale = 0.85;

export function setMusicVolume(vol = 0.7) {
  musicVolumeScale = Math.max(0, Math.min(1, Number(vol)));
  const target = BG_MUSIC_TARGET_VOL * (musicVolumeScale / 0.7);
  if (bgGainNode && audioCtx) {
    try {
      const now = audioCtx.currentTime;
      bgGainNode.gain.cancelScheduledValues(now);
      bgGainNode.gain.setTargetAtTime(Math.max(0.0001, target), now, 0.05);
    } catch {}
  }
  if (bgAudioEl && !bgSourceNode) {
    try {
      bgAudioEl.volume = Math.max(0, Math.min(1, target));
    } catch {}
  }
}

export function setSfxVolume(vol = 0.85) {
  sfxVolumeScale = Math.max(0, Math.min(1, Number(vol)));
  if (masterBus && masterBus.input) {
    try {
      masterBus.input.gain.value = 0.92 * sfxVolumeScale;
    } catch {}
  }
}

let musicState = {
  playing: false,
  masterGain: null,
  timer: null,
  bar: 0,
  step: 0,
  biome: 'crypt',
};

export function setAudioBatterySaver(enabled) {
  audioBatterySaver = Boolean(enabled);
}

function clearIdleSuspend() {
  if (idleSuspendTimer) {
    clearTimeout(idleSuspendTimer);
    idleSuspendTimer = null;
  }
}

function scheduleIdleSuspend(delayMs = 4200) {
  clearIdleSuspend();
  // Never suspend the shared AudioContext while background music is enabled/playing (even while decoding)
  if (musicState.playing) return;
  idleSuspendTimer = setTimeout(() => {
    idleSuspendTimer = null;
    if (musicState.playing) return;
    if (audioCtx && audioCtx.state === 'running') {
      audioCtx.suspend().catch(() => {});
    }
  }, delayMs);
}

let autoResumeWired = false;
function wireAudioAutoResume() {
  if (autoResumeWired || typeof window === 'undefined') return;
  autoResumeWired = true;
  const kick = () => {
    if (!musicState.playing || document.hidden) return;
    if (audioCtx && audioCtx.state !== 'running') {
      audioCtx.resume().catch(() => {});
    }
    if (bgAudioEl && bgAudioEl.paused && !bgSourceNode) {
      bgAudioEl.play().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', kick, { passive: true, capture: true });
  window.addEventListener('keydown', kick, { passive: true, capture: true });
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  clearIdleSuspend();
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 2.0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buf;
  return buf;
}

// Master Output Bus: 45Hz Sub-Bass Highpass + Brickwall Limiter (prevents speaker clipping/bass blowup!)
function getMasterOutput(ctx) {
  if (masterBus && masterBus.context === ctx) return masterBus.input;
  const input = ctx.createGain();
  input.gain.value = 0.92 * sfxVolumeScale;

  const dcBlock = ctx.createBiquadFilter();
  dcBlock.type = 'highpass';
  dcBlock.frequency.value = 95;
  dcBlock.Q.value = 0.7;

  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.knee.value = 12;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.16;

  input.connect(dcBlock);
  dcBlock.connect(limiter);
  limiter.connect(ctx.destination);
  masterBus = { input, context: ctx };
  return input;
}

function autoDisconnect(triggerNode, ...nodes) {
  if (!triggerNode) return;
  triggerNode.onended = () => {
    for (const n of nodes) {
      try {
        n?.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    }
  };
}

// Zero-FFT Stereo Stone-Hall Delay Reverb (10x lower CPU, zero Android ConvolverNode bass-roar glitches!)
function getHallReverb(ctx) {
  if (hallReverb && hallReverb.context === ctx) return hallReverb;
  const revIn = ctx.createBiquadFilter();
  revIn.type = 'highpass';
  revIn.frequency.value = 240;
  revIn.Q.value = 0.7;

  const damp = ctx.createBiquadFilter();
  damp.type = 'lowpass';
  damp.frequency.value = 2200;
  damp.Q.value = 0.7;

  const delayL = ctx.createDelay(0.5);
  delayL.delayTime.value = 0.137;
  const delayR = ctx.createDelay(0.5);
  delayR.delayTime.value = 0.193;

  const fbL = ctx.createGain();
  fbL.gain.value = 0.34;
  const fbR = ctx.createGain();
  fbR.gain.value = 0.34;

  const merger = ctx.createChannelMerger(2);
  const wetGain = ctx.createGain();
  wetGain.gain.value = 0.28;

  revIn.connect(damp);
  damp.connect(delayL);
  damp.connect(delayR);

  // Cross-fed stereo echoes (stable < 0.35 feedback, never builds sub-bass)
  delayL.connect(fbL);
  fbL.connect(delayR);
  delayR.connect(fbR);
  fbR.connect(delayL);

  delayL.connect(merger, 0, 0);
  delayR.connect(merger, 0, 1);
  merger.connect(wetGain);
  wetGain.connect(getMasterOutput(ctx));

  hallReverb = { input: revIn, context: ctx };
  return hallReverb;
}

function playFilteredNoise({
  duration = 0.12,
  filterType = 'bandpass',
  startFreq = 2000,
  endFreq = 800,
  q = 1.6,
  gain = 0.14,
  delay = 0,
  attack = 0.008,
  reverb = 0.25,
}) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.Q.setValueAtTime(q, now);
  filter.frequency.setValueAtTime(startFreq, now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(getMasterOutput(ctx));

  let send = null;
  if (reverb > 0 && !audioBatterySaver) {
    send = ctx.createGain();
    send.gain.value = reverb;
    amp.connect(send);
    send.connect(getHallReverb(ctx).input);
  }

  autoDisconnect(src, src, filter, amp, send);
  src.start(now, Math.random() * 0.8);
  src.stop(now + duration + 0.04);
  scheduleIdleSuspend();
}

function playTone({
  freq = 440,
  endFreq = null,
  duration = 0.2,
  type = 'triangle',
  gain = 0.08,
  delay = 0,
  attack = 0.012,
  lowpass = 3000,
  reverb = 0.3,
}) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const filt = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), now + duration);
  }

  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(lowpass, now);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filt);
  filt.connect(amp);
  amp.connect(getMasterOutput(ctx));

  let send = null;
  if (reverb > 0 && !audioBatterySaver) {
    send = ctx.createGain();
    send.gain.value = reverb;
    amp.connect(send);
    send.connect(getHallReverb(ctx).input);
  }

  autoDisconnect(osc, osc, filt, amp, send);
  osc.start(now);
  osc.stop(now + duration + 0.04);
  scheduleIdleSuspend();
}

export function playSfx(name, enabled = true) {
  if (!enabled) return;
  try {
    switch (name) {
      case 'card':
        // Organic heavy parchment card snap & wooden table placement
        playFilteredNoise({
          duration: 0.055,
          filterType: 'bandpass',
          startFreq: 1650,
          endFreq: 2450,
          q: 1.1,
          gain: 0.085,
          attack: 0.005,
          reverb: 0.14,
        });
        playFilteredNoise({
          duration: 0.042,
          filterType: 'lowpass',
          startFreq: 340,
          endFreq: 120,
          q: 0.9,
          gain: 0.11,
          delay: 0.014,
          attack: 0.004,
          reverb: 0.1,
        });
        break;

      case 'weapon':
        // Steel blade drawn from leather scabbard
        playFilteredNoise({
          duration: 0.24,
          filterType: 'bandpass',
          startFreq: 1600,
          endFreq: 4800,
          q: 3.8,
          gain: 0.12,
          attack: 0.025,
          reverb: 0.45,
        });
        playTone({ freq: 1760, endFreq: 1840, duration: 0.34, type: 'sine', gain: 0.032, delay: 0.04, lowpass: 4200, reverb: 0.6 });
        playTone({ freq: 2940, endFreq: 2880, duration: 0.26, type: 'sine', gain: 0.02, delay: 0.05, lowpass: 4500, reverb: 0.6 });
        break;

      case 'slash':
        // Crisp forged steel blade slicing through air + metallic ring
        playFilteredNoise({
          duration: 0.16,
          filterType: 'bandpass',
          startFreq: 4600,
          endFreq: 540,
          q: 1.9,
          gain: 0.24,
          attack: 0.008,
          reverb: 0.4,
        });
        playFilteredNoise({
          duration: 0.09,
          filterType: 'highpass',
          startFreq: 2800,
          endFreq: 1200,
          q: 2.2,
          gain: 0.13,
          delay: 0.015,
          reverb: 0.35,
        });
        playTone({ freq: 2280, endFreq: 1620, duration: 0.18, type: 'sine', gain: 0.032, delay: 0.015, lowpass: 4000, reverb: 0.5 });
        playTone({ freq: 148, endFreq: 52, duration: 0.12, type: 'triangle', gain: 0.13, delay: 0.035, lowpass: 380, reverb: 0.25 });
        break;

      case 'hit':
        playTone({ freq: 118, endFreq: 38, duration: 0.22, type: 'triangle', gain: 0.22, attack: 0.006, lowpass: 260, reverb: 0.3 });
        playFilteredNoise({
          duration: 0.13,
          filterType: 'lowpass',
          startFreq: 950,
          endFreq: 160,
          q: 1.2,
          gain: 0.18,
          attack: 0.005,
          reverb: 0.25,
        });
        break;

      case 'potion':
        playFilteredNoise({ duration: 0.04, filterType: 'bandpass', startFreq: 1100, endFreq: 1800, q: 3.5, gain: 0.09, reverb: 0.2 });
        playFilteredNoise({ duration: 0.22, filterType: 'bandpass', startFreq: 600, endFreq: 1600, q: 2.4, gain: 0.065, delay: 0.04, reverb: 0.4 });
        playTone({ freq: 440, duration: 0.45, type: 'triangle', gain: 0.055, delay: 0.06, lowpass: 1800, reverb: 0.65 });
        playTone({ freq: 659.25, duration: 0.55, type: 'sine', gain: 0.045, delay: 0.13, lowpass: 2200, reverb: 0.7 });
        break;

      case 'wasted':
        playFilteredNoise({ duration: 0.06, filterType: 'bandpass', startFreq: 1450, endFreq: 750, q: 4.0, gain: 0.08, reverb: 0.25 });
        playTone({ freq: 260, endFreq: 220, duration: 0.1, type: 'sine', gain: 0.045, lowpass: 700, reverb: 0.2 });
        break;

      case 'flee':
        // Swooping deck shuffle + retreating cloak gust
        playFilteredNoise({ duration: 0.38, filterType: 'bandpass', startFreq: 860, endFreq: 260, q: 1.5, gain: 0.16, attack: 0.04, reverb: 0.5 });
        [0.06, 0.12, 0.18, 0.24].forEach((d) => {
          playFilteredNoise({ duration: 0.045, filterType: 'bandpass', startFreq: 1800, endFreq: 2400, q: 1.4, gain: 0.07, delay: d, reverb: 0.2 });
        });
        break;

      case 'win':
        [293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) => {
          playTone({ freq: f, duration: 1.0, type: 'triangle', gain: 0.055, delay: i * 0.11, lowpass: 1900, reverb: 0.78 });
        });
        break;

      case 'lose':
        playTone({ freq: 146.83, endFreq: 144, duration: 1.9, type: 'triangle', gain: 0.11, attack: 0.02, lowpass: 620, reverb: 0.85 });
        playTone({ freq: 220.0, endFreq: 215, duration: 1.5, type: 'sine', gain: 0.06, delay: 0.06, lowpass: 800, reverb: 0.85 });
        playTone({ freq: 174.61, endFreq: 130.81, duration: 1.4, type: 'triangle', gain: 0.065, delay: 0.25, lowpass: 520, reverb: 0.8 });
        break;

      case 'unlock':
        [440, 587.33, 880].forEach((f, i) => {
          playTone({ freq: f, duration: 0.55, type: 'triangle', gain: 0.05, delay: i * 0.09, lowpass: 2200, reverb: 0.7 });
        });
        break;

      case 'undo':
        // Crisp reverse parchment card-draw snap
        playFilteredNoise({ duration: 0.08, filterType: 'bandpass', startFreq: 950, endFreq: 2100, q: 1.5, gain: 0.09, attack: 0.01, reverb: 0.2 });
        playTone({ freq: 330, endFreq: 440, duration: 0.14, type: 'triangle', gain: 0.04, lowpass: 1400, reverb: 0.35 });
        break;

      case 'boss':
        // Deep ominous brass war-horn + resonant dungeon timpani rumble
        playTone({ freq: 73.42, endFreq: 69.3, duration: 1.9, type: 'sawtooth', gain: 0.11, attack: 0.18, lowpass: 340, reverb: 0.88 });
        playTone({ freq: 110.0, endFreq: 103.83, duration: 1.85, type: 'sawtooth', gain: 0.075, delay: 0.05, attack: 0.22, lowpass: 480, reverb: 0.88 });
        playTone({ freq: 146.83, endFreq: 138.59, duration: 1.65, type: 'triangle', gain: 0.06, delay: 0.12, attack: 0.25, lowpass: 620, reverb: 0.9 });
        playTone({ freq: 92, endFreq: 36, duration: 0.55, type: 'triangle', gain: 0.2, attack: 0.01, lowpass: 190, reverb: 0.5 });
        break;

      default:
        break;
    }
  } catch {
    // Ignore restricted audio context errors
  }
}

// ==========================================================================
// BORISLAV SLAVOV INSPIRED 24-BAR SEAMLESS WORDLESS SYMPHONY (6/8, ~51s loop)
// Chapter I   (Bars  1-4):  "The Dark Descent"  — Eerie, hushed D Minor / Phrygian shadow
// Chapter II  (Bars  5-8):  "Flicker of Hope"   — Sad & tender -> Clouds part into F Major
// Chapter III (Bars  9-12): "Breaking Dawn"     — Radiant D Major pivot! Flute, harp & pulse awaken
// Chapter IV  (Bars 13-16): "Euphoric Triumph"  — Soaring flute, cello, harp & golden choir climax
// Chapter V   (Bars 17-20): "Golden Twilight"   — Warm, glowing sunset exhale as pulse fades
// Chapter VI  (Bars 21-24): "Misty Return"      — Dreamy twilight bridge melting seamlessly into Bar 1
// ==========================================================================
const STORY_BARS = [
  // --- CHAPTER I: THE DARK DESCENT (Scary / Mysterious — Sparse, tense, haunting cello) ---
  {
    // Bar 1: Dm9 (seamless entry from Bar 24's misty open fifth!)
    guitar: [146.83, 220.0, 293.66, 329.63, 293.66, 220.0],
    flute: [],
    cello: [
      { step: 0, freq: 146.83, dur: 1.55 }, // Low ominous D3
      { step: 4, freq: 155.56, dur: 0.72 }, // Eerie Eb3 tension
    ],
    harp: null,
    choir: null,
    bodhran: false,
    bass: 73.42, // D2
    guitarVel: 0.115,
  },
  {
    // Bar 2: EbMaj7 / D (Phrygian shadow)
    guitar: [146.83, 233.08, 293.66, 311.13, 293.66, 233.08],
    flute: [],
    cello: [
      { step: 0, freq: 146.83, dur: 1.2 },  // D3
      { step: 3, freq: 174.61, dur: 0.98 }, // F3 sigh
    ],
    harp: null,
    choir: null,
    bodhran: false,
    bass: 73.42, // D2 pedal
    guitarVel: 0.11,
  },
  {
    // Bar 3: Gm (melancholic ache)
    guitar: [196.0, 233.08, 293.66, 349.23, 293.66, 233.08],
    flute: [],
    cello: [
      { step: 0, freq: 233.08, dur: 1.15 }, // Bb3
      { step: 3, freq: 220.0, dur: 0.98 },  // A3
    ],
    harp: null,
    choir: null,
    bodhran: false,
    bass: 98.0, // G2
    guitarVel: 0.12,
  },
  {
    // Bar 4: A7sus4 -> A7 (dark yearning)
    guitar: [110.0, 164.81, 220.0, 293.66, 277.18, 220.0],
    flute: [],
    cello: [
      { step: 0, freq: 220.0, dur: 1.2 },  // A3
      { step: 3, freq: 277.18, dur: 0.98 }, // C#4 longing
    ],
    harp: null,
    choir: null,
    bodhran: false,
    bass: 55.0, // A1
    guitarVel: 0.12,
  },

  // --- CHAPTER II: FLICKER OF HOPE (Sad -> Bittersweet Warmth -> First Sunbeam) ---
  {
    // Bar 5: BbMaj7 (warm bittersweet sigh)
    guitar: [116.54, 174.61, 233.08, 293.66, 349.23, 293.66],
    flute: [],
    cello: [
      { step: 0, freq: 293.66, dur: 1.25 }, // D4
      { step: 3, freq: 349.23, dur: 0.95 }, // F4
    ],
    harp: null,
    choir: [233.08, 293.66, 349.23], // Soft warm vocal mist
    bodhran: false,
    bass: 58.27, // Bb1
    guitarVel: 0.13,
  },
  {
    // Bar 6: C Major (lifting out of darkness)
    guitar: [130.81, 196.0, 261.63, 329.63, 261.63, 196.0],
    flute: [
      { step: 3, freq: 523.25, dur: 0.88 }, // First gentle C5 flute breath!
    ],
    cello: [
      { step: 0, freq: 329.63, dur: 1.3 }, // E4
      { step: 4, freq: 293.66, dur: 0.72 }, // D4
    ],
    harp: null,
    choir: [261.63, 329.63, 392.0], // C4 E4 G4
    bodhran: false,
    bass: 65.41, // C2
    guitarVel: 0.135,
  },
  {
    // Bar 7: F Major (heart opens)
    guitar: [174.61, 220.0, 261.63, 349.23, 440.0, 349.23],
    flute: [
      { step: 0, freq: 587.33, dur: 0.7 },  // D5
      { step: 2, freq: 659.25, dur: 0.38 }, // E5
      { step: 3, freq: 698.46, dur: 0.95 }, // F5 blooming!
    ],
    cello: [
      { step: 0, freq: 349.23, dur: 1.65 }, // F4
    ],
    harp: [523.25, 659.25, 698.46], // Delicate awakening sparkle
    choir: [261.63, 349.23, 440.0], // F Major glow
    bodhran: false,
    bass: 87.31, // F2
    guitarVel: 0.14,
  },
  {
    // Bar 8: A7sus4 -> A7 (radiant pivot into D Major!)
    guitar: [110.0, 164.81, 220.0, 293.66, 329.63, 277.18],
    flute: [
      { step: 0, freq: 659.25, dur: 0.95 }, // E5
      { step: 3, freq: 698.46, dur: 0.45 }, // F5 ->
      { step: 5, freq: 739.99, dur: 0.44 }, // F#5 SUNRISE!
    ],
    cello: [
      { step: 0, freq: 329.63, dur: 1.0 },  // E4
      { step: 3, freq: 277.18, dur: 0.98 }, // C#4
    ],
    harp: [440.0, 554.37, 659.25], // A4 C#5 E5 bright lift
    choir: null,
    bodhran: false,
    bass: 55.0, // A1
    guitarVel: 0.145,
  },

  // --- CHAPTER III: THE BREAKING DAWN (Happy, Sunlit D Major — Flute, Harp & Pulse Awaken!) ---
  {
    // Bar 9: D Major (bright joyful sunlight!)
    guitar: [146.83, 220.0, 293.66, 369.99, 293.66, 220.0],
    flute: [
      { step: 0, freq: 739.99, dur: 0.68 }, // F#5
      { step: 2, freq: 880.0, dur: 0.38 },  // A5
      { step: 3, freq: 783.99, dur: 0.62 }, // G5
      { step: 5, freq: 739.99, dur: 0.36 }, // F#5
    ],
    cello: [{ step: 0, freq: 293.66, dur: 1.75 }], // Warm D4
    harp: [587.33, 739.99, 880.0], // D5 F#5 A5
    choir: null,
    bodhran: true,
    bass: 73.42, // D2
    guitarVel: 0.16,
  },
  {
    // Bar 10: A/C# (playful soaring lift)
    guitar: [138.59, 220.0, 277.18, 329.63, 277.18, 220.0],
    flute: [
      { step: 0, freq: 659.25, dur: 0.92 }, // E5
      { step: 3, freq: 739.99, dur: 0.55 }, // F#5
      { step: 5, freq: 880.0, dur: 0.38 },  // A5
    ],
    cello: [{ step: 0, freq: 277.18, dur: 1.7 }], // C#4
    harp: null,
    choir: null,
    bodhran: true,
    bass: 69.3, // C#2
    guitarVel: 0.16,
  },
  {
    // Bar 11: Bm7 (warm, heroic adventure)
    guitar: [123.47, 185.0, 246.94, 293.66, 369.99, 293.66],
    flute: [
      { step: 0, freq: 987.77, dur: 0.68 }, // B5
      { step: 2, freq: 880.0, dur: 0.38 },  // A5
      { step: 3, freq: 739.99, dur: 0.88 }, // F#5
    ],
    cello: [
      { step: 0, freq: 293.66, dur: 1.0 },  // D4
      { step: 3, freq: 369.99, dur: 0.95 }, // F#4
    ],
    harp: [587.33, 739.99, 987.77], // D5 F#5 B5
    choir: null,
    bodhran: true,
    bass: 61.74, // B1
    guitarVel: 0.165,
  },
  {
    // Bar 12: G Major 7 (gathering momentum for the euphoric climax!)
    guitar: [98.0, 146.83, 196.0, 246.94, 293.66, 369.99],
    flute: [
      { step: 0, freq: 783.99, dur: 0.65 }, // G5
      { step: 2, freq: 880.0, dur: 0.38 },  // A5
      { step: 3, freq: 987.77, dur: 0.88 }, // B5 rising!
    ],
    cello: [{ step: 0, freq: 392.0, dur: 1.8 }], // G4
    harp: [587.33, 783.99, 987.77], // D5 G5 B5
    choir: [293.66, 392.0, 493.88], // Choir swells in!
    bodhran: true,
    bass: 98.0, // G2
    guitarVel: 0.17,
  },

  // --- CHAPTER IV: EUPHORIC TRIUMPH (Full Soaring Payoff!) ---
  {
    // Bar 13: D Major (EUPHORIC PEAK — high flute + golden choir + harp cascade!)
    guitar: [146.83, 220.0, 293.66, 369.99, 440.0, 369.99],
    flute: [
      { step: 0, freq: 1174.66, dur: 0.72 }, // High radiant D6!!
      { step: 2, freq: 1108.73, dur: 0.38 }, // C#6
      { step: 3, freq: 987.77, dur: 0.65 },  // B5
      { step: 5, freq: 880.0, dur: 0.38 },   // A5
    ],
    cello: [
      { step: 0, freq: 369.99, dur: 1.0 },  // F#4 soaring
      { step: 3, freq: 440.0, dur: 0.98 },  // A4
    ],
    harp: [587.33, 739.99, 880.0, 1174.66], // Full golden D major cascade!
    choir: [293.66, 369.99, 440.0, 587.33], // Rich 4-voice radiant choir!
    bodhran: true,
    bass: 73.42, // D2
    guitarVel: 0.175,
  },
  {
    // Bar 14: G Major -> A Major (joyful dance in the clouds)
    guitar: [98.0, 146.83, 196.0, 220.0, 277.18, 329.63],
    flute: [
      { step: 0, freq: 987.77, dur: 0.62 },  // B5
      { step: 2, freq: 880.0, dur: 0.38 },   // A5
      { step: 3, freq: 987.77, dur: 0.58 },  // B5
      { step: 5, freq: 1108.73, dur: 0.38 }, // C#6!
    ],
    cello: [
      { step: 0, freq: 392.0, dur: 1.0 },  // G4
      { step: 3, freq: 440.0, dur: 0.98 }, // A4
    ],
    harp: [587.33, 783.99, 987.77], // Shimmering G
    choir: [293.66, 392.0, 493.88, 554.37], // Swelling euphoria
    bodhran: true,
    bass: 98.0, // G2
    guitarVel: 0.175,
  },
  {
    // Bar 15: Bm7 -> G Major (soaring second wave)
    guitar: [123.47, 185.0, 246.94, 196.0, 246.94, 293.66],
    flute: [
      { step: 0, freq: 1174.66, dur: 0.85 }, // D6 glow!
      { step: 3, freq: 987.77, dur: 0.58 },  // B5
      { step: 5, freq: 880.0, dur: 0.42 },   // A5
    ],
    cello: [
      { step: 0, freq: 440.0, dur: 1.0 },  // A4
      { step: 3, freq: 392.0, dur: 0.98 }, // G4
    ],
    harp: [587.33, 739.99, 987.77],
    choir: [293.66, 369.99, 493.88],
    bodhran: true,
    bass: 61.74, // B1
    guitarVel: 0.17,
  },
  {
    // Bar 16: A Major -> D Major (warm triumphant crest)
    guitar: [110.0, 164.81, 220.0, 277.18, 329.63, 293.66],
    flute: [
      { step: 0, freq: 739.99, dur: 0.65 }, // F#5
      { step: 2, freq: 880.0, dur: 0.38 },  // A5
      { step: 3, freq: 739.99, dur: 0.92 }, // F#5 warm glow
    ],
    cello: [
      { step: 0, freq: 329.63, dur: 0.95 }, // E4
      { step: 3, freq: 369.99, dur: 0.98 }, // F#4
    ],
    harp: [587.33, 739.99, 880.0],
    choir: [293.66, 369.99, 440.0],
    bodhran: true,
    bass: 55.0, // A1
    guitarVel: 0.16,
  },

  // --- CHAPTER V: GOLDEN TWILIGHT (Warm sunset exhale — pulse softens, melody drifts gently) ---
  {
    // Bar 17: Bm7 (sunset warmth)
    guitar: [123.47, 185.0, 246.94, 293.66, 246.94, 185.0],
    flute: [
      { step: 0, freq: 739.99, dur: 0.85 }, // F#5
      { step: 3, freq: 659.25, dur: 0.88 }, // E5
    ],
    cello: [{ step: 0, freq: 293.66, dur: 1.75 }], // D4
    harp: [587.33, 739.99], // Soft sunset sparkle
    choir: [293.66, 369.99, 493.88],
    bodhran: false, // Heartbeat gently rests
    bass: 61.74, // B1
    guitarVel: 0.145,
  },
  {
    // Bar 18: G Major 7 (peaceful reflection)
    guitar: [98.0, 146.83, 196.0, 246.94, 196.0, 146.83],
    flute: [
      { step: 0, freq: 587.33, dur: 0.9 },  // D5
      { step: 3, freq: 659.25, dur: 0.5 },  // E5
      { step: 5, freq: 587.33, dur: 0.42 }, // D5
    ],
    cello: [{ step: 0, freq: 246.94, dur: 1.75 }], // B3
    harp: null,
    choir: [246.94, 293.66, 392.0],
    bodhran: false,
    bass: 98.0, // G2
    guitarVel: 0.14,
  },
  {
    // Bar 19: Em7 (twilight deepens)
    guitar: [164.81, 196.0, 246.94, 293.66, 246.94, 196.0],
    flute: [
      { step: 0, freq: 587.33, dur: 0.85 }, // D5
      { step: 3, freq: 493.88, dur: 0.92 }, // B4 fading softly
    ],
    cello: [
      { step: 0, freq: 246.94, dur: 1.0 }, // B3
      { step: 3, freq: 220.0, dur: 0.95 }, // A3
    ],
    harp: null,
    choir: [246.94, 293.66, 329.63],
    bodhran: false,
    bass: 82.41, // E2
    guitarVel: 0.135,
  },
  {
    // Bar 20: Dsus2 / A (golden horizon fades to dusk)
    guitar: [110.0, 146.83, 220.0, 293.66, 329.63, 220.0],
    flute: [
      { step: 0, freq: 587.33, dur: 1.2 }, // Last tender D5 flute note
    ],
    cello: [{ step: 0, freq: 220.0, dur: 1.8 }], // A3
    harp: [587.33, 659.25, 880.0], // Open D-E-A twilight chime
    choir: null,
    bodhran: false,
    bass: 55.0, // A1
    guitarVel: 0.13,
  },

  // --- CHAPTER VI: MISTY RETURN (Dreamy modal bridge melting invisibly into Bar 1!) ---
  {
    // Bar 21: C Major 9 (modal shift back toward natural minor)
    guitar: [130.81, 196.0, 261.63, 293.66, 261.63, 196.0],
    flute: [],
    cello: [
      { step: 0, freq: 261.63, dur: 1.25 }, // C4
      { step: 4, freq: 246.94, dur: 0.72 }, // B3 ->
    ],
    harp: null,
    choir: [261.63, 293.66, 392.0], // Misty C-D-G veil
    bodhran: false,
    bass: 65.41, // C2
    guitarVel: 0.125,
  },
  {
    // Bar 22: BbMaj7 (familiar shadow returns warmly)
    guitar: [116.54, 174.61, 233.08, 293.66, 233.08, 174.61],
    flute: [],
    cello: [
      { step: 0, freq: 233.08, dur: 1.3 }, // Bb3
      { step: 4, freq: 220.0, dur: 0.75 }, // A3
    ],
    harp: null,
    choir: [233.08, 293.66, 349.23],
    bodhran: false,
    bass: 58.27, // Bb1
    guitarVel: 0.12,
  },
  {
    // Bar 23: Gm7 (quiet, hushed descent)
    guitar: [196.0, 233.08, 293.66, 349.23, 293.66, 233.08],
    flute: [],
    cello: [
      { step: 0, freq: 196.0, dur: 1.25 }, // G3
      { step: 3, freq: 174.61, dur: 0.95 }, // F3
    ],
    harp: null,
    choir: null,
    bodhran: false,
    bass: 98.0, // G2
    guitarVel: 0.12,
  },
  {
    // Bar 24: Asus4(no3) / D (open misty fifth gliding invisibly into Bar 1's Dm9!)
    guitar: [146.83, 220.0, 293.66, 329.63, 220.0, 164.81],
    flute: [],
    cello: [
      { step: 0, freq: 164.81, dur: 1.15 }, // E3 ->
      { step: 3, freq: 146.83, dur: 1.35 }, // D3 sustains right across into Bar 1!
    ],
    harp: null,
    choir: null,
    bodhran: false,
    bass: 73.42, // D2 pedal — matches Bar 1's exact bass note!
    guitarVel: 0.115,
  },
];

// Bright, Warm Acoustic Folk Guitar Pluck
function triggerNylonGuitar(ctx, master, reverbInput, freq, vel = 0.16, delayOffset = 0) {
  const now = ctx.currentTime + delayOffset;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const bodyFilt = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);

  const g2 = ctx.createGain();
  g2.gain.value = 0.34; // Slightly brighter overtone sparkle

  bodyFilt.type = 'lowpass';
  bodyFilt.frequency.setValueAtTime(2600, now);
  bodyFilt.frequency.exponentialRampToValueAtTime(520, now + 0.85);
  bodyFilt.Q.value = 1.4;

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(vel, now + 0.009);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

  osc1.connect(bodyFilt);
  osc2.connect(g2);
  g2.connect(bodyFilt);
  bodyFilt.connect(amp);
  amp.connect(master);

  const revSend = ctx.createGain();
  revSend.gain.value = 0.48;
  amp.connect(revSend);
  revSend.connect(reverbInput);

  autoDisconnect(osc1, osc1, osc2, g2, bodyFilt, amp, revSend);
  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 1.25);
  osc2.stop(now + 1.25);
}

// Lilting Celtic Wooden Flute / Whistle (Airy, Joyful, Expressive)
function triggerCelticFlute(ctx, master, reverbInput, freq, durSec) {
  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const vib = ctx.createOscillator();
  const vibGain = ctx.createGain();
  const filt = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 2, now);

  const g2 = ctx.createGain();
  g2.gain.value = 0.14;

  // Light, cheerful vibrato
  vib.type = 'sine';
  vib.frequency.setValueAtTime(5.6, now);
  vibGain.gain.setValueAtTime(0.001, now);
  vibGain.gain.linearRampToValueAtTime(3.2, now + Math.min(0.22, durSec * 0.45));
  vib.connect(vibGain);
  vibGain.connect(osc1.frequency);

  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(2400, now);
  filt.Q.value = 0.9;

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(0.088, now + 0.055);
  amp.gain.linearRampToValueAtTime(0.07, now + durSec * 0.78);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.14);

  osc1.connect(filt);
  osc2.connect(g2);
  g2.connect(filt);
  filt.connect(amp);
  amp.connect(master);

  // Subtle airy breath chiff on flute attack
  const breath = ctx.createBufferSource();
  breath.buffer = getNoiseBuffer(ctx);
  const bFilt = ctx.createBiquadFilter();
  bFilt.type = 'bandpass';
  bFilt.frequency.setValueAtTime(Math.min(3400, freq * 2.4), now);
  bFilt.Q.value = 2.8;
  const bAmp = ctx.createGain();
  bAmp.gain.setValueAtTime(0.0001, now);
  bAmp.gain.linearRampToValueAtTime(0.018, now + 0.025);
  bAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
  breath.connect(bFilt);
  bFilt.connect(bAmp);
  bAmp.connect(master);

  const revSend = ctx.createGain();
  revSend.gain.value = 0.65;
  amp.connect(revSend);
  revSend.connect(reverbInput);

  autoDisconnect(osc1, osc1, osc2, vib, vibGain, g2, filt, amp, breath, bFilt, bAmp, revSend);
  osc1.start(now);
  osc2.start(now);
  vib.start(now);
  breath.start(now, Math.random() * 0.5);
  osc1.stop(now + durSec + 0.2);
  osc2.stop(now + durSec + 0.2);
  vib.stop(now + durSec + 0.2);
  breath.stop(now + 0.14);
}

// Sparkling Celtic Harp Rolled Chord Accent
function triggerHarpSparkle(ctx, master, reverbInput, notes) {
  notes.forEach((freq, i) => {
    const now = ctx.currentTime + i * 0.055;
    const osc = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const amp = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(3600, now);
    filt.frequency.exponentialRampToValueAtTime(900, now + 0.9);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(0.052, now + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

    osc.connect(filt);
    filt.connect(amp);
    amp.connect(master);

    const revSend = ctx.createGain();
    revSend.gain.value = 0.72;
    amp.connect(revSend);
    revSend.connect(reverbInput);

    autoDisconnect(osc, osc, filt, amp, revSend);
    osc.start(now);
    osc.stop(now + 1.15);
  });
}

// Gentle Warm Bodhrán Hearth Pulse (Subtle Tavern Groove)
function triggerBodhranTap(ctx, master, reverbInput, accented = false) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(accented ? 128 : 168, now);
  osc.frequency.exponentialRampToValueAtTime(accented ? 62 : 95, now + 0.12);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(accented ? 0.085 : 0.042, now + 0.007);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

  osc.connect(amp);
  amp.connect(master);

  autoDisconnect(osc, osc, amp);
  osc.start(now);
  osc.stop(now + 0.16);
}

// Warm Supportive Harmony Cello (Golden Major Resonance)
function triggerSoloCello(ctx, master, reverbInput, freq, durSec) {
  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const vib = ctx.createOscillator();
  const vibGain = ctx.createGain();
  const filt = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(freq, now);
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq, now);
  osc2.detune.setValueAtTime(4, now);

  vib.type = 'sine';
  vib.frequency.setValueAtTime(4.9, now);
  vibGain.gain.setValueAtTime(0.001, now);
  vibGain.gain.linearRampToValueAtTime(3.0, now + Math.min(0.35, durSec * 0.45));
  vib.connect(vibGain);
  vibGain.connect(osc1.frequency);
  vibGain.connect(osc2.frequency);

  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(540, now);
  filt.frequency.linearRampToValueAtTime(980, now + durSec * 0.45);
  filt.frequency.linearRampToValueAtTime(480, now + durSec);
  filt.Q.value = 1.5;

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(0.072, now + Math.min(0.26, durSec * 0.3));
  amp.gain.linearRampToValueAtTime(0.056, now + durSec * 0.8);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.16);

  osc1.connect(filt);
  osc2.connect(filt);
  filt.connect(amp);
  amp.connect(master);

  const revSend = ctx.createGain();
  revSend.gain.value = 0.65;
  amp.connect(revSend);
  revSend.connect(reverbInput);

  autoDisconnect(osc1, osc1, osc2, vib, vibGain, filt, amp, revSend);
  osc1.start(now);
  osc2.start(now);
  vib.start(now);
  osc1.stop(now + durSec + 0.22);
  osc2.stop(now + durSec + 0.22);
  vib.stop(now + durSec + 0.22);
}

// Golden Ethereal Vocal Choir Pad (Warm, lightweight triangle formant swell — zero sawtooth buzz)
function triggerChoirSwell(ctx, master, reverbInput, notes, barSec) {
  const now = ctx.currentTime;
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.0001, now);
  bus.gain.linearRampToValueAtTime(0.048, now + barSec * 0.38);
  bus.gain.linearRampToValueAtTime(0.036, now + barSec * 0.78);
  bus.gain.exponentialRampToValueAtTime(0.0001, now + barSec + 0.35);

  const f1 = ctx.createBiquadFilter();
  f1.type = 'bandpass';
  f1.frequency.setValueAtTime(720, now);
  f1.Q.value = 2.0;

  const f2 = ctx.createBiquadFilter();
  f2.type = 'bandpass';
  f2.frequency.setValueAtTime(1320, now);
  f2.Q.value = 2.2;

  let lastOsc = null;
  const oscs = [];
  notes.forEach((freq) => {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.connect(f1);
    osc.connect(f2);
    osc.start(now);
    osc.stop(now + barSec + 0.45);
    oscs.push(osc);
    lastOsc = osc;
  });

  f1.connect(bus);
  f2.connect(bus);
  bus.connect(master);

  const revSend = ctx.createGain();
  revSend.gain.value = 0.45;
  bus.connect(revSend);
  revSend.connect(reverbInput);
  autoDisconnect(lastOsc, ...oscs, f1, f2, bus, revSend);
}

function triggerDeepBass(ctx, master, reverbInput, freq, barSec) {
  const now = ctx.currentTime;
  const safeFreq = freq < 95 ? freq * 2 : freq; // Keep above phone-speaker rattle zone
  const osc = ctx.createOscillator();
  const filt = ctx.createBiquadFilter();
  const amp = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(safeFreq, now);
  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(280, now);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(0.075, now + 0.22);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + barSec + 0.15);

  osc.connect(filt);
  filt.connect(amp);
  amp.connect(master);

  autoDisconnect(osc, osc, filt, amp);
  osc.start(now);
  osc.stop(now + barSec + 0.25);
}

// Forged Metallic Anvil Strike (for Ashen Foundry)
function triggerAnvilChime(ctx, master, reverbInput) {
  const now = ctx.currentTime;
  [880, 1480, 2320].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = i === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(i === 0 ? 0.048 : 0.022, now + 0.004);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.55 - i * 0.1);
    osc.connect(amp);
    amp.connect(master);
    const send = ctx.createGain();
    send.gain.value = 0.65;
    amp.connect(send);
    send.connect(reverbInput);
    autoDisconnect(osc, osc, amp, send);
    osc.start(now);
    osc.stop(now + 0.6);
  });
}

// Crystalline Celestial Bell / Glass Harp (for Astral Spire & Sunken Reliquary)
function triggerCelestaChime(ctx, master, reverbInput, notes) {
  notes.forEach((freq, i) => {
    const now = ctx.currentTime + i * 0.08;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(0.042, now + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
    osc.connect(amp);
    amp.connect(master);
    const send = ctx.createGain();
    send.gain.value = 0.85;
    amp.connect(send);
    send.connect(reverbInput);
    osc.start(now);
    osc.stop(now + 1.45);
  });
}

// ==========================================================================
// 6 BESPOKE DUNGEON BIOME SOUNDTRACKS (Seamless Looping 6/8 Scores)
// ==========================================================================
const BIOME_SCORES = {
  crypt: { stepMs: 355, bars: STORY_BARS },
  desert: {
    // Sunscorched Tomb — Exotic D Phrygian Dominant (Hijaz: D Eb F# G A Bb C)
    stepMs: 325,
    bars: [
      { guitar: [146.83, 220.0, 293.66, 369.99, 311.13, 220.0], flute: [{ step: 0, freq: 739.99, dur: 0.72 }, { step: 3, freq: 622.25, dur: 0.65 }, { step: 5, freq: 587.33, dur: 0.36 }], cello: [{ step: 0, freq: 146.83, dur: 1.6 }], harp: [587.33, 739.99, 880.0], choir: null, bodhran: true, bass: 73.42, guitarVel: 0.15 },
      { guitar: [155.56, 233.08, 311.13, 392.0, 311.13, 233.08], flute: [{ step: 0, freq: 622.25, dur: 0.85 }, { step: 3, freq: 739.99, dur: 0.52 }, { step: 5, freq: 783.99, dur: 0.36 }], cello: [{ step: 0, freq: 155.56, dur: 1.6 }], harp: null, choir: [311.13, 392.0, 466.16], bodhran: true, bass: 77.78, guitarVel: 0.15 },
      { guitar: [196.0, 233.08, 293.66, 392.0, 311.13, 233.08], flute: [{ step: 0, freq: 880.0, dur: 0.7 }, { step: 2, freq: 783.99, dur: 0.35 }, { step: 3, freq: 739.99, dur: 0.85 }], cello: [{ step: 0, freq: 196.0, dur: 1.6 }], harp: [587.33, 783.99, 932.33], choir: [293.66, 392.0, 466.16], bodhran: true, bass: 98.0, guitarVel: 0.155 },
      { guitar: [146.83, 220.0, 293.66, 369.99, 311.13, 293.66], flute: [{ step: 0, freq: 622.25, dur: 0.55 }, { step: 2, freq: 587.33, dur: 1.1 }], cello: [{ step: 0, freq: 220.0, dur: 0.9 }, { step: 3, freq: 146.83, dur: 0.95 }], harp: [587.33, 880.0], choir: [293.66, 369.99, 440.0], bodhran: false, bass: 73.42, guitarVel: 0.14 },
      { guitar: [130.81, 196.0, 261.63, 311.13, 261.63, 196.0], flute: [{ step: 0, freq: 783.99, dur: 0.65 }, { step: 3, freq: 932.33, dur: 0.65 }, { step: 5, freq: 880.0, dur: 0.36 }], cello: [{ step: 0, freq: 261.63, dur: 1.6 }], harp: [523.25, 622.25, 783.99], choir: [261.63, 311.13, 392.0], bodhran: true, bass: 65.41, guitarVel: 0.155 },
      { guitar: [116.54, 174.61, 233.08, 293.66, 369.99, 293.66], flute: [{ step: 0, freq: 880.0, dur: 0.72 }, { step: 3, freq: 739.99, dur: 0.85 }], cello: [{ step: 0, freq: 233.08, dur: 1.6 }], harp: null, choir: [233.08, 293.66, 369.99], bodhran: true, bass: 58.27, guitarVel: 0.155 },
      { guitar: [155.56, 233.08, 311.13, 369.99, 311.13, 220.0], flute: [{ step: 0, freq: 622.25, dur: 0.6 }, { step: 2, freq: 739.99, dur: 0.4 }, { step: 3, freq: 622.25, dur: 0.6 }, { step: 5, freq: 587.33, dur: 0.4 }], cello: [{ step: 0, freq: 220.0, dur: 1.6 }], harp: [622.25, 739.99, 880.0], choir: null, bodhran: true, bass: 77.78, guitarVel: 0.145 },
      { guitar: [146.83, 220.0, 293.66, 369.99, 293.66, 220.0], flute: [{ step: 0, freq: 587.33, dur: 1.3 }], cello: [{ step: 0, freq: 146.83, dur: 1.85 }], harp: [587.33, 880.0], choir: [293.66, 440.0], bodhran: false, bass: 73.42, guitarVel: 0.135 },
    ],
  },
  swamp: {
    // Sunken Reliquary — Mysterious Watery E Dorian with Bell-Harp Ripples
    stepMs: 380,
    bars: [
      { guitar: [164.81, 246.94, 329.63, 392.0, 329.63, 246.94], flute: [{ step: 0, freq: 659.25, dur: 0.9 }, { step: 4, freq: 739.99, dur: 0.65 }], cello: [{ step: 0, freq: 164.81, dur: 1.85 }], celesta: [659.25, 783.99, 987.77], choir: [246.94, 329.63, 392.0], bodhran: false, bass: 82.41, guitarVel: 0.125 },
      { guitar: [110.0, 164.81, 220.0, 277.18, 329.63, 220.0], flute: [{ step: 0, freq: 659.25, dur: 0.8 }, { step: 3, freq: 554.37, dur: 0.95 }], cello: [{ step: 0, freq: 220.0, dur: 1.85 }], celesta: null, choir: [220.0, 277.18, 329.63], bodhran: false, bass: 55.0, guitarVel: 0.125 },
      { guitar: [130.81, 196.0, 246.94, 329.63, 246.94, 196.0], flute: [{ step: 0, freq: 587.33, dur: 0.7 }, { step: 2, freq: 659.25, dur: 0.45 }, { step: 3, freq: 783.99, dur: 0.95 }], cello: [{ step: 0, freq: 246.94, dur: 1.85 }], celesta: [523.25, 659.25, 987.77], choir: [246.94, 329.63, 392.0], bodhran: false, bass: 65.41, guitarVel: 0.13 },
      { guitar: [123.47, 185.0, 246.94, 293.66, 246.94, 185.0], flute: [{ step: 0, freq: 739.99, dur: 0.85 }, { step: 3, freq: 659.25, dur: 0.95 }], cello: [{ step: 0, freq: 185.0, dur: 1.85 }], celesta: [587.33, 739.99, 987.77], choir: null, bodhran: false, bass: 61.74, guitarVel: 0.12 },
      { guitar: [164.81, 246.94, 293.66, 392.0, 329.63, 246.94], flute: [{ step: 0, freq: 783.99, dur: 0.85 }, { step: 3, freq: 880.0, dur: 0.7 }, { step: 5, freq: 783.99, dur: 0.4 }], cello: [{ step: 0, freq: 246.94, dur: 1.8 }], celesta: [659.25, 783.99, 1174.66], choir: [246.94, 329.63, 392.0], bodhran: true, bass: 82.41, guitarVel: 0.135 },
      { guitar: [146.83, 220.0, 293.66, 369.99, 293.66, 220.0], flute: [{ step: 0, freq: 739.99, dur: 1.1 }, { step: 4, freq: 659.25, dur: 0.6 }], cello: [{ step: 0, freq: 293.66, dur: 1.85 }], celesta: null, choir: [293.66, 369.99, 440.0], bodhran: true, bass: 73.42, guitarVel: 0.135 },
      { guitar: [130.81, 196.0, 261.63, 329.63, 293.66, 196.0], flute: [{ step: 0, freq: 659.25, dur: 0.85 }, { step: 3, freq: 587.33, dur: 0.9 }], cello: [{ step: 0, freq: 261.63, dur: 1.8 }], celesta: [523.25, 659.25, 783.99], choir: [261.63, 329.63, 392.0], bodhran: false, bass: 65.41, guitarVel: 0.125 },
      { guitar: [123.47, 185.0, 246.94, 329.63, 246.94, 164.81], flute: [{ step: 0, freq: 493.88, dur: 1.3 }], cello: [{ step: 0, freq: 196.0, dur: 0.9 }, { step: 3, freq: 164.81, dur: 1.15 }], celesta: [493.88, 659.25], choir: null, bodhran: false, bass: 82.41, guitarVel: 0.12 },
    ],
  },
  foundry: {
    // Ashen Foundry — Driving Forged C Minor / Dorian with Rhythmic Anvil Chimes
    stepMs: 300,
    bars: [
      { guitar: [130.81, 196.0, 261.63, 311.13, 261.63, 196.0], flute: [], cello: [{ step: 0, freq: 261.63, dur: 0.95 }, { step: 3, freq: 311.13, dur: 0.75 }], anvil: true, choir: null, bodhran: true, bass: 65.41, guitarVel: 0.16 },
      { guitar: [103.83, 155.56, 207.65, 261.63, 207.65, 155.56], flute: [{ step: 0, freq: 622.25, dur: 0.65 }, { step: 3, freq: 587.33, dur: 0.7 }], cello: [{ step: 0, freq: 207.65, dur: 1.5 }], anvil: false, choir: [207.65, 261.63, 311.13], bodhran: true, bass: 51.91, guitarVel: 0.16 },
      { guitar: [116.54, 174.61, 233.08, 293.66, 233.08, 174.61], flute: [{ step: 0, freq: 587.33, dur: 0.65 }, { step: 3, freq: 698.46, dur: 0.7 }], cello: [{ step: 0, freq: 233.08, dur: 1.5 }], anvil: true, choir: [233.08, 293.66, 349.23], bodhran: true, bass: 58.27, guitarVel: 0.165 },
      { guitar: [98.0, 146.83, 196.0, 246.94, 293.66, 196.0], flute: [{ step: 0, freq: 783.99, dur: 0.85 }, { step: 4, freq: 698.46, dur: 0.45 }], cello: [{ step: 0, freq: 246.94, dur: 1.5 }], anvil: false, choir: [196.0, 246.94, 293.66], bodhran: true, bass: 98.0, guitarVel: 0.165 },
      { guitar: [130.81, 196.0, 261.63, 311.13, 392.0, 311.13], flute: [{ step: 0, freq: 783.99, dur: 0.6 }, { step: 2, freq: 880.0, dur: 0.35 }, { step: 3, freq: 783.99, dur: 0.75 }], cello: [{ step: 0, freq: 311.13, dur: 1.5 }], anvil: true, choir: [261.63, 311.13, 392.0], bodhran: true, bass: 65.41, guitarVel: 0.17 },
      { guitar: [174.61, 220.0, 261.63, 349.23, 261.63, 220.0], flute: [{ step: 0, freq: 698.46, dur: 0.7 }, { step: 3, freq: 622.25, dur: 0.7 }], cello: [{ step: 0, freq: 349.23, dur: 1.5 }], anvil: false, choir: [261.63, 349.23, 440.0], bodhran: true, bass: 87.31, guitarVel: 0.165 },
      { guitar: [103.83, 155.56, 207.65, 261.63, 311.13, 261.63], flute: [{ step: 0, freq: 622.25, dur: 0.65 }, { step: 3, freq: 587.33, dur: 0.7 }], cello: [{ step: 0, freq: 311.13, dur: 1.5 }], anvil: true, choir: [207.65, 261.63, 311.13], bodhran: true, bass: 51.91, guitarVel: 0.16 },
      { guitar: [98.0, 146.83, 196.0, 261.63, 246.94, 196.0], flute: [{ step: 0, freq: 523.25, dur: 1.1 }], cello: [{ step: 0, freq: 293.66, dur: 0.75 }, { step: 3, freq: 261.63, dur: 0.9 }], anvil: false, choir: [196.0, 261.63, 293.66], bodhran: true, bass: 65.41, guitarVel: 0.15 },
    ],
  },
  verdant: {
    // Verdant Ossuary — Enchanted G Lydian Celtic Forest Harp & Dancing Flute
    stepMs: 330,
    bars: [
      { guitar: [98.0, 146.83, 196.0, 246.94, 293.66, 246.94], flute: [{ step: 0, freq: 783.99, dur: 0.65 }, { step: 2, freq: 987.77, dur: 0.35 }, { step: 3, freq: 880.0, dur: 0.7 }], cello: [{ step: 0, freq: 246.94, dur: 1.65 }], harp: [493.88, 587.33, 783.99], choir: null, bodhran: true, bass: 98.0, guitarVel: 0.155 },
      { guitar: [110.0, 164.81, 220.0, 277.18, 329.63, 277.18], flute: [{ step: 0, freq: 880.0, dur: 0.65 }, { step: 3, freq: 1108.73, dur: 0.75 }], cello: [{ step: 0, freq: 277.18, dur: 1.65 }], harp: [554.37, 659.25, 880.0], choir: [277.18, 329.63, 440.0], bodhran: true, bass: 98.0, guitarVel: 0.155 },
      { guitar: [123.47, 185.0, 246.94, 293.66, 369.99, 293.66], flute: [{ step: 0, freq: 987.77, dur: 0.65 }, { step: 2, freq: 880.0, dur: 0.35 }, { step: 3, freq: 739.99, dur: 0.75 }], cello: [{ step: 0, freq: 293.66, dur: 1.65 }], harp: [587.33, 739.99, 987.77], choir: [293.66, 369.99, 493.88], bodhran: true, bass: 61.74, guitarVel: 0.16 },
      { guitar: [164.81, 196.0, 246.94, 329.63, 246.94, 196.0], flute: [{ step: 0, freq: 783.99, dur: 0.8 }, { step: 3, freq: 659.25, dur: 0.8 }], cello: [{ step: 0, freq: 246.94, dur: 1.65 }], harp: null, choir: [246.94, 329.63, 392.0], bodhran: false, bass: 82.41, guitarVel: 0.145 },
      { guitar: [130.81, 196.0, 246.94, 329.63, 392.0, 329.63], flute: [{ step: 0, freq: 987.77, dur: 0.65 }, { step: 2, freq: 1174.66, dur: 0.35 }, { step: 3, freq: 987.77, dur: 0.75 }], cello: [{ step: 0, freq: 329.63, dur: 1.65 }], harp: [523.25, 659.25, 987.77], choir: [261.63, 329.63, 493.88], bodhran: true, bass: 65.41, guitarVel: 0.16 },
      { guitar: [146.83, 220.0, 293.66, 369.99, 440.0, 369.99], flute: [{ step: 0, freq: 880.0, dur: 0.65 }, { step: 3, freq: 739.99, dur: 0.75 }], cello: [{ step: 0, freq: 369.99, dur: 1.65 }], harp: [587.33, 739.99, 880.0], choir: [293.66, 369.99, 440.0], bodhran: true, bass: 73.42, guitarVel: 0.16 },
      { guitar: [123.47, 185.0, 246.94, 329.63, 293.66, 246.94], flute: [{ step: 0, freq: 783.99, dur: 0.65 }, { step: 3, freq: 739.99, dur: 0.75 }], cello: [{ step: 0, freq: 293.66, dur: 1.65 }], harp: [587.33, 739.99], choir: null, bodhran: false, bass: 61.74, guitarVel: 0.145 },
      { guitar: [98.0, 146.83, 196.0, 293.66, 246.94, 196.0], flute: [{ step: 0, freq: 783.99, dur: 1.2 }], cello: [{ step: 0, freq: 246.94, dur: 1.75 }], harp: [587.33, 783.99], choir: [293.66, 392.0], bodhran: false, bass: 98.0, guitarVel: 0.14 },
    ],
  },
  astral: {
    // Astral Spire — Shimmering Cosmic F#m9 / Dmaj7#11 Celesta & Starlight Choir
    stepMs: 365,
    bars: [
      { guitar: [185.0, 220.0, 277.18, 329.63, 277.18, 220.0], flute: [{ step: 0, freq: 880.0, dur: 0.95 }, { step: 4, freq: 830.61, dur: 0.65 }], cello: [{ step: 0, freq: 220.0, dur: 1.85 }], celesta: [739.99, 880.0, 1108.73, 1318.51], choir: [277.18, 329.63, 440.0], bodhran: false, bass: 92.5, guitarVel: 0.12 },
      { guitar: [146.83, 220.0, 277.18, 369.99, 277.18, 220.0], flute: [{ step: 0, freq: 739.99, dur: 1.1 }, { step: 4, freq: 880.0, dur: 0.65 }], cello: [{ step: 0, freq: 277.18, dur: 1.85 }], celesta: [587.33, 739.99, 1108.73], choir: [293.66, 369.99, 554.37], bodhran: false, bass: 73.42, guitarVel: 0.125 },
      { guitar: [164.81, 207.65, 246.94, 329.63, 246.94, 207.65], flute: [{ step: 0, freq: 987.77, dur: 0.85 }, { step: 3, freq: 830.61, dur: 0.95 }], cello: [{ step: 0, freq: 246.94, dur: 1.85 }], celesta: [659.25, 830.61, 987.77], choir: [246.94, 329.63, 415.3], bodhran: false, bass: 82.41, guitarVel: 0.125 },
      { guitar: [138.59, 207.65, 246.94, 329.63, 277.18, 207.65], flute: [{ step: 0, freq: 830.61, dur: 0.9 }, { step: 3, freq: 739.99, dur: 0.95 }], cello: [{ step: 0, freq: 207.65, dur: 1.85 }], celesta: [554.37, 830.61, 1108.73], choir: [277.18, 329.63, 415.3], bodhran: false, bass: 69.3, guitarVel: 0.12 },
      { guitar: [123.47, 185.0, 220.0, 293.66, 369.99, 293.66], flute: [{ step: 0, freq: 1108.73, dur: 0.85 }, { step: 3, freq: 987.77, dur: 0.95 }], cello: [{ step: 0, freq: 293.66, dur: 1.85 }], celesta: [739.99, 987.77, 1174.66], choir: [293.66, 369.99, 440.0], bodhran: false, bass: 61.74, guitarVel: 0.13 },
      { guitar: [146.83, 220.0, 277.18, 369.99, 440.0, 369.99], flute: [{ step: 0, freq: 1174.66, dur: 0.85 }, { step: 3, freq: 1108.73, dur: 0.95 }], cello: [{ step: 0, freq: 369.99, dur: 1.85 }], celesta: [739.99, 880.0, 1108.73], choir: [293.66, 369.99, 554.37], bodhran: false, bass: 73.42, guitarVel: 0.13 },
      { guitar: [164.81, 207.65, 246.94, 329.63, 415.3, 329.63], flute: [{ step: 0, freq: 987.77, dur: 0.85 }, { step: 3, freq: 880.0, dur: 0.95 }], cello: [{ step: 0, freq: 329.63, dur: 1.85 }], celesta: [659.25, 830.61, 1318.51], choir: [246.94, 329.63, 415.3], bodhran: false, bass: 82.41, guitarVel: 0.125 },
      { guitar: [185.0, 220.0, 277.18, 369.99, 277.18, 220.0], flute: [{ step: 0, freq: 739.99, dur: 1.35 }], cello: [{ step: 0, freq: 220.0, dur: 1.9 }], celesta: [739.99, 1108.73], choir: [277.18, 369.99], bodhran: false, bass: 92.5, guitarVel: 0.12 },
    ],
  },
  throne: {
    // Obsidian Throne — Imperial C Minor -> Radiant C Major Climax
    stepMs: 340,
    bars: [
      { guitar: [130.81, 196.0, 261.63, 311.13, 261.63, 196.0], flute: [{ step: 0, freq: 783.99, dur: 0.75 }, { step: 3, freq: 622.25, dur: 0.85 }], cello: [{ step: 0, freq: 261.63, dur: 1.7 }], harp: [523.25, 622.25, 783.99], choir: [261.63, 311.13, 392.0], bodhran: true, bass: 65.41, guitarVel: 0.165 },
      { guitar: [103.83, 155.56, 207.65, 261.63, 311.13, 261.63], flute: [{ step: 0, freq: 622.25, dur: 0.75 }, { step: 3, freq: 783.99, dur: 0.85 }], cello: [{ step: 0, freq: 207.65, dur: 1.7 }], harp: null, choir: [207.65, 261.63, 311.13], bodhran: true, bass: 51.91, guitarVel: 0.165 },
      { guitar: [174.61, 207.65, 261.63, 349.23, 261.63, 207.65], flute: [{ step: 0, freq: 830.61, dur: 0.75 }, { step: 3, freq: 783.99, dur: 0.85 }], cello: [{ step: 0, freq: 349.23, dur: 1.7 }], harp: [523.25, 698.46, 830.61], choir: [261.63, 349.23, 415.3], bodhran: true, bass: 87.31, guitarVel: 0.17 },
      { guitar: [98.0, 146.83, 196.0, 246.94, 293.66, 246.94], flute: [{ step: 0, freq: 783.99, dur: 0.85 }, { step: 3, freq: 987.77, dur: 0.85 }], cello: [{ step: 0, freq: 293.66, dur: 1.7 }], harp: [587.33, 783.99, 987.77], choir: [246.94, 293.66, 392.0], bodhran: true, bass: 98.0, guitarVel: 0.17 },
      { guitar: [130.81, 196.0, 261.63, 329.63, 392.0, 329.63], flute: [{ step: 0, freq: 1046.5, dur: 0.75 }, { step: 2, freq: 987.77, dur: 0.35 }, { step: 3, freq: 880.0, dur: 0.75 }], cello: [{ step: 0, freq: 329.63, dur: 1.7 }], harp: [523.25, 659.25, 783.99, 1046.5], choir: [261.63, 329.63, 392.0, 523.25], bodhran: true, bass: 65.41, guitarVel: 0.175 },
      { guitar: [174.61, 220.0, 261.63, 349.23, 440.0, 349.23], flute: [{ step: 0, freq: 880.0, dur: 0.75 }, { step: 3, freq: 1046.5, dur: 0.85 }], cello: [{ step: 0, freq: 349.23, dur: 1.7 }], harp: [523.25, 698.46, 880.0], choir: [261.63, 349.23, 440.0], bodhran: true, bass: 87.31, guitarVel: 0.175 },
      { guitar: [116.54, 174.61, 233.08, 293.66, 349.23, 293.66], flute: [{ step: 0, freq: 932.33, dur: 0.75 }, { step: 3, freq: 783.99, dur: 0.85 }], cello: [{ step: 0, freq: 293.66, dur: 1.7 }], harp: null, choir: [233.08, 293.66, 349.23], bodhran: true, bass: 58.27, guitarVel: 0.165 },
      { guitar: [98.0, 146.83, 196.0, 261.63, 293.66, 196.0], flute: [{ step: 0, freq: 783.99, dur: 0.65 }, { step: 3, freq: 523.25, dur: 1.05 }], cello: [{ step: 0, freq: 293.66, dur: 0.8 }, { step: 3, freq: 261.63, dur: 1.05 }], harp: [523.25, 783.99], choir: [261.63, 392.0], bodhran: false, bass: 65.41, guitarVel: 0.15 },
    ],
  },
  // ==================== CHAPTER 2: 5 BESPOKE DUNGEON SOUNDTRACKS ====================
  oaths: {
    // Gate of Shattered Oaths — Frosty Nordic E Minor -> Resolute G Major
    stepMs: 365,
    bars: [
      { guitar: [164.81, 246.94, 329.63, 293.66, 246.94, 196.0], flute: [{ step: 0, freq: 659.25, dur: 1.0 }, { step: 3, freq: 783.99, dur: 0.9 }], cello: [{ step: 0, freq: 164.81, dur: 1.9 }], harp: [329.63, 493.88, 659.25], choir: [164.81, 246.94, 329.63], bodhran: false, bass: 82.41, guitarVel: 0.15 },
      { guitar: [130.81, 196.0, 261.63, 329.63, 261.63, 196.0], flute: [{ step: 0, freq: 739.99, dur: 0.85 }, { step: 3, freq: 659.25, dur: 0.95 }], cello: [{ step: 0, freq: 196.0, dur: 1.9 }], harp: null, choir: [196.0, 261.63, 329.63], bodhran: true, bass: 65.41, guitarVel: 0.155 },
      { guitar: [146.83, 220.0, 293.66, 369.99, 293.66, 220.0], flute: [{ step: 0, freq: 880.0, dur: 0.85 }, { step: 3, freq: 739.99, dur: 0.95 }], cello: [{ step: 0, freq: 220.0, dur: 1.9 }], harp: [440.0, 587.33, 739.99], choir: [220.0, 293.66, 369.99], bodhran: true, bass: 73.42, guitarVel: 0.16 },
      { guitar: [123.47, 185.0, 246.94, 293.66, 369.99, 293.66], flute: [{ step: 0, freq: 987.77, dur: 0.8 }, { step: 3, freq: 783.99, dur: 1.0 }], cello: [{ step: 0, freq: 246.94, dur: 1.9 }], celesta: [783.99, 987.77], choir: [246.94, 293.66, 392.0], bodhran: true, bass: 61.74, guitarVel: 0.16 },
      { guitar: [196.0, 246.94, 293.66, 392.0, 293.66, 246.94], flute: [{ step: 0, freq: 783.99, dur: 0.85 }, { step: 2, freq: 880.0, dur: 0.4 }, { step: 3, freq: 987.77, dur: 0.85 }], cello: [{ step: 0, freq: 293.66, dur: 1.9 }], harp: [392.0, 587.33, 783.99], choir: [196.0, 293.66, 392.0], bodhran: true, bass: 98.0, guitarVel: 0.165 },
      { guitar: [146.83, 220.0, 293.66, 369.99, 293.66, 220.0], flute: [{ step: 0, freq: 739.99, dur: 0.9 }, { step: 3, freq: 659.25, dur: 1.0 }], cello: [{ step: 0, freq: 220.0, dur: 1.9 }], harp: [440.0, 587.33], choir: [220.0, 293.66, 369.99], bodhran: false, bass: 73.42, guitarVel: 0.145 },
    ],
  },
  causeway: {
    // The Hollowed Causeway — Driving Inquisitor March in B Minor -> D Major
    stepMs: 325,
    bars: [
      { guitar: [123.47, 185.0, 246.94, 293.66, 246.94, 185.0], flute: [{ step: 0, freq: 739.99, dur: 0.7 }, { step: 3, freq: 587.33, dur: 0.8 }], cello: [{ step: 0, freq: 246.94, dur: 1.65 }], harp: null, choir: [246.94, 293.66, 369.99], bodhran: true, bass: 61.74, guitarVel: 0.17 },
      { guitar: [98.0, 146.83, 196.0, 246.94, 293.66, 246.94], flute: [{ step: 0, freq: 587.33, dur: 0.7 }, { step: 3, freq: 659.25, dur: 0.8 }], cello: [{ step: 0, freq: 196.0, dur: 1.65 }], harp: [392.0, 493.88, 587.33], choir: [196.0, 246.94, 293.66], bodhran: true, bass: 49.0, guitarVel: 0.17 },
      { guitar: [146.83, 220.0, 293.66, 369.99, 440.0, 369.99], flute: [{ step: 0, freq: 880.0, dur: 0.7 }, { step: 3, freq: 739.99, dur: 0.85 }], cello: [{ step: 0, freq: 293.66, dur: 1.65 }], harp: [587.33, 739.99, 880.0], choir: [293.66, 369.99, 440.0], bodhran: true, bass: 73.42, guitarVel: 0.175 },
      { guitar: [110.0, 164.81, 220.0, 277.18, 329.63, 277.18], flute: [{ step: 0, freq: 830.61, dur: 0.75 }, { step: 3, freq: 739.99, dur: 0.85 }], cello: [{ step: 0, freq: 220.0, dur: 1.65 }], harp: null, choir: [220.0, 277.18, 329.63], bodhran: true, bass: 55.0, guitarVel: 0.17 },
      { guitar: [123.47, 185.0, 246.94, 369.99, 293.66, 246.94], flute: [{ step: 0, freq: 987.77, dur: 0.7 }, { step: 2, freq: 880.0, dur: 0.35 }, { step: 3, freq: 739.99, dur: 0.8 }], cello: [{ step: 0, freq: 293.66, dur: 1.65 }], harp: [493.88, 587.33, 739.99], choir: [246.94, 293.66, 369.99], bodhran: true, bass: 61.74, guitarVel: 0.175 },
      { guitar: [92.5, 138.59, 185.0, 220.0, 277.18, 185.0], flute: [{ step: 0, freq: 739.99, dur: 0.8 }, { step: 3, freq: 659.25, dur: 0.9 }], cello: [{ step: 0, freq: 185.0, dur: 1.7 }], harp: [369.99, 554.37], choir: [185.0, 277.18, 369.99], bodhran: false, bass: 92.5, guitarVel: 0.155 },
    ],
  },
  belfry: {
    // The Weeping Belfry — Ethereal Silver Bell Chimes & Choir in F# Minor -> A Major
    stepMs: 395,
    bars: [
      { guitar: [185.0, 277.18, 369.99, 329.63, 277.18, 220.0], flute: [{ step: 0, freq: 739.99, dur: 1.15 }, { step: 3, freq: 880.0, dur: 1.05 }], cello: [{ step: 0, freq: 185.0, dur: 2.05 }], celesta: [739.99, 880.0, 1108.73, 1479.98], choir: [185.0, 220.0, 277.18], bodhran: false, bass: 92.5, guitarVel: 0.12 },
      { guitar: [146.83, 220.0, 293.66, 369.99, 293.66, 220.0], flute: [{ step: 0, freq: 987.77, dur: 1.0 }, { step: 3, freq: 880.0, dur: 1.05 }], cello: [{ step: 0, freq: 220.0, dur: 2.05 }], celesta: [587.33, 739.99, 1174.66], choir: [220.0, 293.66, 369.99], bodhran: false, bass: 73.42, guitarVel: 0.12 },
      { guitar: [164.81, 246.94, 329.63, 415.3, 329.63, 246.94], flute: [{ step: 0, freq: 830.61, dur: 1.0 }, { step: 3, freq: 739.99, dur: 1.05 }], cello: [{ step: 0, freq: 246.94, dur: 2.05 }], celesta: [659.25, 830.61, 1318.51], choir: [246.94, 329.63, 415.3], bodhran: false, bass: 82.41, guitarVel: 0.125 },
      { guitar: [110.0, 164.81, 220.0, 277.18, 329.63, 277.18], flute: [{ step: 0, freq: 1108.73, dur: 1.0 }, { step: 3, freq: 880.0, dur: 1.1 }], cello: [{ step: 0, freq: 220.0, dur: 2.05 }], celesta: [880.0, 1108.73, 1318.51], choir: [220.0, 277.18, 329.63], bodhran: false, bass: 55.0, guitarVel: 0.125 },
      { guitar: [146.83, 220.0, 277.18, 369.99, 277.18, 220.0], flute: [{ step: 0, freq: 880.0, dur: 1.0 }, { step: 3, freq: 739.99, dur: 1.15 }], cello: [{ step: 0, freq: 185.0, dur: 2.05 }], celesta: [739.99, 1108.73], choir: [185.0, 277.18, 369.99], bodhran: false, bass: 73.42, guitarVel: 0.12 },
    ],
  },
  vault: {
    // Vault of the Forged Blade — Ancient Royal Anvil Hymn in D Minor -> F Major
    stepMs: 350,
    bars: [
      { guitar: [146.83, 220.0, 293.66, 349.23, 293.66, 220.0], flute: [{ step: 0, freq: 587.33, dur: 0.8 }, { step: 3, freq: 698.46, dur: 0.85 }], cello: [{ step: 0, freq: 146.83, dur: 1.8 }], harp: [293.66, 440.0, 587.33], choir: [146.83, 220.0, 293.66], bodhran: true, bass: 73.42, guitarVel: 0.165 },
      { guitar: [116.54, 174.61, 233.08, 293.66, 233.08, 174.61], flute: [{ step: 0, freq: 698.46, dur: 0.8 }, { step: 3, freq: 659.25, dur: 0.85 }], cello: [{ step: 0, freq: 174.61, dur: 1.8 }], harp: null, choir: [174.61, 233.08, 293.66], bodhran: true, bass: 58.27, guitarVel: 0.165 },
      { guitar: [130.81, 196.0, 261.63, 329.63, 261.63, 196.0], flute: [{ step: 0, freq: 783.99, dur: 0.8 }, { step: 3, freq: 659.25, dur: 0.85 }], cello: [{ step: 0, freq: 196.0, dur: 1.8 }], harp: [392.0, 523.25, 659.25], choir: [196.0, 261.63, 329.63], bodhran: true, bass: 65.41, guitarVel: 0.17 },
      { guitar: [174.61, 220.0, 261.63, 349.23, 440.0, 349.23], flute: [{ step: 0, freq: 880.0, dur: 0.8 }, { step: 3, freq: 698.46, dur: 0.9 }], cello: [{ step: 0, freq: 261.63, dur: 1.8 }], harp: [523.25, 698.46, 880.0], choir: [220.0, 261.63, 349.23], bodhran: true, bass: 87.31, guitarVel: 0.175 },
      { guitar: [110.0, 164.81, 220.0, 277.18, 220.0, 164.81], flute: [{ step: 0, freq: 659.25, dur: 0.85 }, { step: 3, freq: 587.33, dur: 0.95 }], cello: [{ step: 0, freq: 220.0, dur: 1.85 }], harp: [440.0, 554.37], choir: [220.0, 277.18, 329.63], bodhran: false, bass: 55.0, guitarVel: 0.155 },
    ],
  },
  citadel: {
    // Citadel of the First Deal — Grand Eclipse Finale in C# Minor -> Radiant E Major
    stepMs: 330,
    bars: [
      { guitar: [138.59, 207.65, 277.18, 329.63, 277.18, 207.65], flute: [{ step: 0, freq: 830.61, dur: 0.75 }, { step: 3, freq: 659.25, dur: 0.85 }], cello: [{ step: 0, freq: 277.18, dur: 1.7 }], celesta: [554.37, 830.61, 1108.73], choir: [277.18, 329.63, 415.3], bodhran: true, bass: 69.3, guitarVel: 0.17 },
      { guitar: [110.0, 164.81, 220.0, 277.18, 329.63, 277.18], flute: [{ step: 0, freq: 880.0, dur: 0.75 }, { step: 3, freq: 830.61, dur: 0.85 }], cello: [{ step: 0, freq: 220.0, dur: 1.7 }], harp: [440.0, 554.37, 659.25], choir: [220.0, 277.18, 329.63], bodhran: true, bass: 55.0, guitarVel: 0.17 },
      { guitar: [123.47, 185.0, 246.94, 311.13, 369.99, 311.13], flute: [{ step: 0, freq: 987.77, dur: 0.75 }, { step: 3, freq: 830.61, dur: 0.85 }], cello: [{ step: 0, freq: 246.94, dur: 1.7 }], celesta: [739.99, 987.77, 1244.51], choir: [246.94, 311.13, 369.99], bodhran: true, bass: 61.74, guitarVel: 0.175 },
      { guitar: [164.81, 246.94, 329.63, 415.3, 493.88, 415.3], flute: [{ step: 0, freq: 1318.51, dur: 0.75 }, { step: 2, freq: 1244.51, dur: 0.35 }, { step: 3, freq: 987.77, dur: 0.8 }], cello: [{ step: 0, freq: 329.63, dur: 1.7 }], harp: [659.25, 830.61, 987.77, 1318.51], choir: [329.63, 415.3, 493.88], bodhran: true, bass: 82.41, guitarVel: 0.18 },
      { guitar: [110.0, 164.81, 220.0, 329.63, 440.0, 329.63], flute: [{ step: 0, freq: 1108.73, dur: 0.75 }, { step: 3, freq: 987.77, dur: 0.85 }], cello: [{ step: 0, freq: 277.18, dur: 1.7 }], celesta: [880.0, 1108.73], choir: [220.0, 329.63, 440.0], bodhran: true, bass: 55.0, guitarVel: 0.175 },
      { guitar: [103.83, 155.56, 207.65, 246.94, 311.13, 207.65], flute: [{ step: 0, freq: 830.61, dur: 0.7 }, { step: 3, freq: 659.25, dur: 1.0 }], cello: [{ step: 0, freq: 207.65, dur: 1.75 }], harp: [415.3, 622.25], choir: [207.65, 311.13, 415.3], bodhran: false, bass: 51.91, guitarVel: 0.155 },
    ],
  },
};

export const SOUNDTRACKS = [
  { id: 'crypt', name: 'Whispering Crypt', tagline: 'Ch. 1 · Story Symphony (Also Map & Unbound Rift)' },
  { id: 'desert', name: 'Sunscorched Tomb', tagline: 'Ch. 1 · Desert Phrygian Lute & Dune Winds' },
  { id: 'swamp', name: 'Sunken Reliquary', tagline: 'Ch. 1 · Haunted Marsh Cello & Chimes' },
  { id: 'foundry', name: 'Ashen Foundry', tagline: 'Ch. 1 · Volcanic Forge Pulse & Strings' },
  { id: 'verdant', name: 'Verdant Ossuary', tagline: 'Ch. 1 · Celtic Druid Harp & Forest Flute' },
  { id: 'astral', name: 'Astral Spire', tagline: 'Ch. 1 · Starlight Celesta & Void Choir' },
  { id: 'throne', name: 'Obsidian Throne', tagline: 'Ch. 1 Finale · Imperial C Minor Symphony' },
  { id: 'oaths', name: 'Gate of Shattered Oaths', tagline: 'Ch. 2 · Nordic Frost Strings & Resolute Harp' },
  { id: 'causeway', name: 'The Hollowed Causeway', tagline: 'Ch. 2 · Driving Inquisitor March' },
  { id: 'belfry', name: 'The Weeping Belfry', tagline: 'Ch. 2 Special · Silver Bell Chimes & Choir' },
  { id: 'vault', name: 'Vault of the Forged Blade', tagline: 'Ch. 2 Special · Royal Anvil Hymn' },
  { id: 'citadel', name: 'Citadel of the First Deal', tagline: 'Ch. 2 Finale · Grand Eclipse Symphony' },
  { id: 'opera', name: 'Velvet Opera', tagline: 'Ch. 3 · Gothic G Minor Ballroom Waltz' },
  { id: 'mint', name: 'Clockwork Mint', tagline: 'Ch. 3 · Mechanical Brass & Celesta Gears' },
  { id: 'mirror', name: 'Mirror Labyrinth', tagline: 'Ch. 3 · Crystalline Glass Harp & Echoes' },
  { id: 'menagerie', name: 'Amber Menagerie', tagline: 'Ch. 3 · Primal Phrygian Drums & Flute' },
  { id: 'conservatory', name: 'Sanguine Conservatory', tagline: 'Ch. 3 · Crimson Rose-Garden Harp & Cello' },
  { id: 'cathedral', name: 'Cinder Cathedral', tagline: 'Ch. 3 · Solemn Ember Choir & Bells' },
  { id: 'croupier', name: 'The Sovereign’s Table', tagline: 'Ch. 3 Finale · High-Stakes Croupier Duel' },
];

export function getSoundtrackById(id) {
  return SOUNDTRACKS.find((s) => s.id === id) || SOUNDTRACKS[0];
}

let bossTensionActive = false;
let bgAudioEl = null;
let bgFadeTimer = null;
let bgSourceNode = null;
let bgGainNode = null;
let bgActiveTrackId = null;
let bgLoadToken = 0;
const decodedMusicCache = new Map();
const BG_MUSIC_TARGET_VOL = 0.42;

function getTrackUrl(trackId) {
  const valid = SOUNDTRACKS.some((s) => s.id === trackId) ? trackId : 'crypt';
  return `./assets/audio/${valid}.mp3`;
}

function stopWebAudioLoop(fadeSec = 0.25) {
  if (bgGainNode && audioCtx) {
    try {
      const now = audioCtx.currentTime;
      bgGainNode.gain.cancelScheduledValues(now);
      bgGainNode.gain.setValueAtTime(Math.max(0.0001, bgGainNode.gain.value), now);
      bgGainNode.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
    } catch {}
  }
  const srcToStop = bgSourceNode;
  bgSourceNode = null;
  bgActiveTrackId = null;
  if (srcToStop) {
    setTimeout(() => {
      try {
        srcToStop.stop();
        srcToStop.disconnect();
      } catch {}
    }, Math.round(fadeSec * 1000) + 40);
  }
}

function fadeBgVolume(el, targetVol, durationMs = 350, onDone = null) {
  if (bgFadeTimer) {
    clearInterval(bgFadeTimer);
    bgFadeTimer = null;
  }
  if (!el) {
    if (onDone) onDone();
    return;
  }
  const steps = 10;
  const stepMs = Math.max(16, Math.round(durationMs / steps));
  const startVol = el.volume;
  let i = 0;
  bgFadeTimer = setInterval(() => {
    i += 1;
    const t = Math.min(1, i / steps);
    try {
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
    } catch {
      // Ignore volume errors
    }
    if (i >= steps) {
      clearInterval(bgFadeTimer);
      bgFadeTimer = null;
      if (onDone) onDone();
    }
  }, stepMs);
}

export function setBossMusicTension(active) {
  const next = Boolean(active);
  if (bossTensionActive === next) return;
  bossTensionActive = next;
  const rate = bossTensionActive ? 1.06 : 1.0;
  if (bgSourceNode && musicState.playing) {
    try {
      bgSourceNode.playbackRate.value = rate;
    } catch {}
  }
  if (bgAudioEl && musicState.playing) {
    try {
      bgAudioEl.playbackRate = rate;
    } catch {
      // Ignore playbackRate errors on older browsers
    }
  }
}

export function setMusicBiome(biome = 'crypt') {
  const mapped = biome === 'eclipse' ? 'citadel' : biome;
  const target = SOUNDTRACKS.some((s) => s.id === mapped) ? mapped : 'crypt';
  if (musicState.biome === target) return;
  musicState.biome = target;
  if (musicState.playing) {
    startBackgroundMusic(target);
  }
}

function startHtmlAudioFallback(activeBiome, url) {
  try {
    if (!bgAudioEl) {
      bgAudioEl = new Audio();
      bgAudioEl.loop = true;
      bgAudioEl.preload = 'auto';
    }
    if (bgAudioEl.dataset?.trackId !== activeBiome) {
      bgAudioEl.pause();
      bgAudioEl.src = url;
      bgAudioEl.dataset.trackId = activeBiome;
      bgAudioEl.currentTime = 0;
    }
    bgAudioEl.playbackRate = bossTensionActive ? 1.06 : 1.0;
    bgAudioEl.volume = 0.01;
    const p = bgAudioEl.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
    fadeBgVolume(bgAudioEl, Math.max(0, Math.min(1, BG_MUSIC_TARGET_VOL * (musicVolumeScale / 0.7))), 600);
  } catch {
    // Ignore audio errors
  }
}

export function startBackgroundMusic(biome = null) {
  wireAudioAutoResume();
  clearIdleSuspend();
  if (biome) {
    const mapped = biome === 'eclipse' ? 'citadel' : biome;
    if (SOUNDTRACKS.some((s) => s.id === mapped)) {
      musicState.biome = mapped;
    }
  }
  if (typeof window === 'undefined') return;
  const activeBiome = SOUNDTRACKS.some((s) => s.id === musicState.biome) ? musicState.biome : 'crypt';
  const url = getTrackUrl(activeBiome);

  if (
    musicState.playing &&
    ((bgSourceNode && bgActiveTrackId === activeBiome) ||
      (bgAudioEl && !bgSourceNode && bgAudioEl.dataset?.trackId === activeBiome))
  ) {
    if (audioCtx && audioCtx.state === 'suspended' && !document.hidden) {
      audioCtx.resume().catch(() => {});
    }
    if (bgAudioEl && bgAudioEl.paused && !bgSourceNode && !document.hidden) {
      bgAudioEl.play().catch(() => {});
    }
    return;
  }

  musicState = {
    playing: true,
    masterGain: null,
    reverbGain: null,
    timer: null,
    bar: 0,
    step: 0,
    biome: activeBiome,
  };

  // Prefer Web Audio AudioBufferSourceNode for 100% sample-accurate gapless looping (no MP3 loop stutter!)
  const ctx = typeof fetch === 'function' && window.location.protocol !== 'file:' ? getCtx() : null;
  if (!ctx) {
    startHtmlAudioFallback(activeBiome, url);
    return;
  }

  const token = ++bgLoadToken;
  stopWebAudioLoop(0.18);
  if (bgAudioEl) {
    try { bgAudioEl.pause(); } catch {}
  }

  const playBuffer = (audioBuf) => {
    if (token !== bgLoadToken || !musicState.playing || musicState.biome !== activeBiome) return;
    try {
      clearIdleSuspend();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.loop = true;
      // Trim tiny MP3 encoder leading/trailing padding (26ms) for seamless loop seam
      if (audioBuf.duration > 1.0) {
        src.loopStart = 0.026;
        src.loopEnd = Math.max(0.5, audioBuf.duration - 0.026);
      }
      src.playbackRate.value = bossTensionActive ? 1.06 : 1.0;
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.0001, BG_MUSIC_TARGET_VOL * (musicVolumeScale / 0.7)), now + 0.55);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(now, audioBuf.duration > 1.0 ? 0.026 : 0);
      bgSourceNode = src;
      bgGainNode = gain;
      bgActiveTrackId = activeBiome;
    } catch {
      startHtmlAudioFallback(activeBiome, url);
    }
  };

  const cached = decodedMusicCache.get(activeBiome);
  if (cached) {
    playBuffer(cached);
    return;
  }

  fetch(url)
    .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('HTTP ' + res.status))))
    .then((arr) => ctx.decodeAudioData(arr))
    .then((audioBuf) => {
      // Keep max 3 decoded tracks in RAM so mobile memory stays lean
      if (decodedMusicCache.size >= 3) {
        const oldestKey = decodedMusicCache.keys().next().value;
        decodedMusicCache.delete(oldestKey);
      }
      decodedMusicCache.set(activeBiome, audioBuf);
      playBuffer(audioBuf);
    })
    .catch(() => {
      if (token === bgLoadToken && musicState.playing) {
        startHtmlAudioFallback(activeBiome, url);
      }
    });
}

export function stopBackgroundMusic() {
  const prevBiome = musicState.biome || 'crypt';
  bgLoadToken += 1;
  musicState = {
    playing: false,
    masterGain: null,
    reverbGain: null,
    timer: null,
    bar: 0,
    step: 0,
    biome: prevBiome,
  };
  stopWebAudioLoop(0.24);
  if (bgAudioEl) {
    const el = bgAudioEl;
    fadeBgVolume(el, 0, 260, () => {
      if (!musicState.playing) {
        try {
          el.pause();
        } catch {
          // Ignore
        }
      }
    });
  }
  scheduleIdleSuspend(1200);
}

export function suspendAudio() {
  clearIdleSuspend();
  if (audioCtx && audioCtx.state === 'running') {
    audioCtx.suspend().catch(() => {});
  }
}

export function isHapticsSupported() {
  return Boolean(typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function');
}

export function triggerHaptic(pattern, enabled = true) {
  if (!enabled) return false;
  try {
    if (isHapticsSupported()) {
      return Boolean(navigator.vibrate(pattern));
    }
  } catch {
    // Ignore unsupported devices
  }
  return false;
}
