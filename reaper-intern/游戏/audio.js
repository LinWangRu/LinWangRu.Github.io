const AudioDesk = (() => {
// One audio graph for the whole page. The battle engine never owns an audio clock.
const storageKey = document.title + '.sound.v1';
const AudioEngine = window.AudioContext || window.webkitAudioContext;
const voices = new Set();
let context, noiseBuffer, bus, master;
let volume = 65;
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (stored && [0, 25, 45, 65, 85, 100].includes(stored.volume)) volume = stored.volume;
} catch {}
let paused = false;

function randomBuffer(audio, channels, seconds, decay = 0) {
  const buffer = audio.createBuffer(channels, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
  for (let channel = 0; channel < channels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-decay * i / data.length);
    }
  }
  return buffer;
}

function level() {
  return paused || document.hidden ? 0 : volume / 100;
}

function buildMixer() {
  const audio = new AudioEngine({ latencyHint: 'interactive' });
  noiseBuffer = randomBuffer(audio, 1, 2);
  bus = audio.createGain();
  const room = audio.createConvolver();
  room.buffer = randomBuffer(audio, 2, .42, 5);
  const wet = audio.createGain();
  wet.gain.value = .13;
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 6100;
  filter.Q.value = -.8;
  const dynamics = audio.createDynamicsCompressor();
  dynamics.threshold.value = -14;
  dynamics.knee.value = 10;
  dynamics.ratio.value = 7;
  dynamics.attack.value = .002;
  dynamics.release.value = .15;
  master = audio.createGain();
  master.gain.value = level();
  bus.connect(room).connect(wet).connect(filter);
  bus.connect(filter).connect(dynamics).connect(master).connect(audio.destination);
  return audio;
}

function wake(event) {
  if (!event.isTrusted || !AudioEngine || document.hidden) return;
  try {
    context ??= buildMixer();
    if (context.state !== 'running') context.resume().catch(() => {});
  } catch {
    // Sound can be unavailable in embedded browsers. Input must still work.
    volume = 0;
    removeWakeListeners();
  }
}

const gestures = ['pointerdown', 'keydown', 'click'];
function removeWakeListeners() {
  for (const type of gestures) document.removeEventListener(type, wake, true);
}

function updateLevel() {
  if (!context) return;
  master.gain.setTargetAtTime(level(), context.currentTime, .006);
  if (!level()) for (const cancel of [...voices]) cancel();
}

for (const type of gestures) document.addEventListener(type, wake, true);
document.addEventListener('visibilitychange', updateLevel);
function adjust(value) {
  volume = value;
  updateLevel();
  try { localStorage.setItem(storageKey, JSON.stringify({volume})); } catch {}
}

function play(draw, { pan = 0, endPan = pan, travel = .2, gain = 1, signal } = {}) {
  if (!context || !level() || signal?.aborted || context.state === 'closed') return;
  if (voices.size >= 28) voices.values().next().value();
  const audio = context;
  const now = audio.currentTime;
  const sources = new Set();
  const group = audio.createGain();
  group.gain.value = gain;
  const position = audio.createStereoPanner();
  position.pan.setValueAtTime(pan, now);
  position.pan.linearRampToValueAtTime(endPan, now + travel);
  group.connect(position).connect(bus);

  function cancel() {
    voices.delete(cancel);
    group.gain.setTargetAtTime(0, audio.currentTime, .004);
    for (const node of sources) node.stop(audio.currentTime + .02);
  }
  function emit(source, output, start, length, peak, attack) {
    const envelope = audio.createGain();
    const end = start + length;
    const rise = start + Math.min(attack, length * .75);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(peak, rise);
    envelope.gain.exponentialRampToValueAtTime(peak * .008, end - .003);
    envelope.gain.linearRampToValueAtTime(0, end);
    output.connect(envelope).connect(group);
    sources.add(source);
    source.onended = () => {
      sources.delete(source);
      if (!sources.size) {
        position.disconnect();
        voices.delete(cancel);
        signal?.removeEventListener('abort', cancel);
      }
    };
    if (source.buffer) source.start(start, Math.random() * (noiseBuffer.duration - length));
    else source.start(start);
    source.stop(end);
  }
  function tone(hz, length, peak, { to = hz, delay = 0, attack = .004, wave = 'sine' } = {}) {
    const start = now + delay;
    const osc = audio.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + length * .66);
    emit(osc, osc, start, length, peak, attack);
  }
  function noise(hz, length, peak, { to = hz, delay = 0, attack = .004, q = .78 } = {}) {
    const start = now + delay;
    const source = audio.createBufferSource();
    source.buffer = noiseBuffer;
    const band = audio.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = q;
    band.frequency.setValueAtTime(hz, start);
    band.frequency.exponentialRampToValueAtTime(to, start + length * .8);
    source.connect(band);
    emit(source, band, start, length, peak, attack);
  }
  // Unequally spaced resonances keep a struck surface distinct from a pitched beep.
  function metal(hz, length, peak, delay = 0) {
    tone(hz, length, peak, { delay, to: hz * .984 });
    tone(hz * 1.48, length * .7, peak * .42, { delay, wave: 'triangle' });
    tone(hz * 2.63, length * .38, peak * .2, { delay: delay + .002 });
    noise(hz * 2, .068, peak * 1.6, { delay });
  }
  function thud(hz, length, peak, delay = 0) {
    tone(hz * 2.6, length, peak, { to: hz, delay, wave: 'triangle' });
    noise(hz * 7, length * .65, peak * 1.45, { to: hz * 2.1, delay, q: .46 });
  }
  draw({ tone, noise, metal, thud });
  if (!sources.size) { position.disconnect(); return; }
  voices.add(cancel);
  signal?.addEventListener('abort', cancel, { once: true });
}
let nextBeat = 0;
let beat = 0;
function music() {
  if (!context || !level() || context.state !== 'running') return;
  const now = context.currentTime;
  if (nextBeat < now) nextBeat = now + .025;
  while (nextBeat <= now + .14) {
    const delay = nextBeat - now;
    const step = beat++;
    const pace = 30 / score.tempo;
    const intensity = screenMode === 'play';
    play(({ tone, noise, thud }) => {
      function note(midi, beats, gain, wave = 'sine', attack = .012, offset = 0) {
        const hz = 440 * 2 ** ((midi - 69) / 12);
        tone(hz, pace * beats, gain, {wave, attack, delay: delay + offset});
      }
      score.bar(step, note, intensity, delay, thud, noise);
    }, {gain: intensity ? .82 : .65, pan: .16 * Math.sin(step * .7)});
    nextBeat += pace;
  }
}
setInterval(music, 75);
function cue(key, pan = 0) {
  const common = {
    crystalIn({tone,noise}) {
      tone(790,.57,.045,{to:645,attack:.014});
      noise(480,1.48,.108,{to:1820,attack:.58,q:.55});
      tone(120,.84,.085,{to:55,delay:.71,attack:.18});
    },
    tap({metal,tone}) {metal(480,.14,.042); tone(720,.19,.055,{delay:.035});},
    open({tone,noise}) {noise(540,.55,.12,{to:2100}); tone(290,.55,.1,{to:440});},
    win({tone,metal}) {
      [55,62,67,71,74,79].forEach((m,i) => {
        const f = 440 * 2 ** ((m-69)/12);
        tone(f,1.6,.14,{delay:i*.115,wave:'triangle'});
        metal(f*1.5,.95,.045,i*.115);
      });
    },
    lose({tone,thud}) {thud(68,.55,.25); [311,262,196,130].forEach((hz,i) => tone(hz,1.1,.13,{delay:i*.17,wave:'triangle'}));}
  };
  const sound = score.effects[key] || common[key];
  if (sound) play(sound, {pan});
}
return {cue, get volume(){return volume;}, adjust, pause(value){paused=value;updateLevel();}};
})();
