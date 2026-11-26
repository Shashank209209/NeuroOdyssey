import { useSession } from './session';

let audio: AudioContext | undefined;

function getAudio() {
  if (!audio && typeof AudioContext !== 'undefined') audio = new AudioContext();
  if (audio?.state === 'suspended') void audio.resume().catch(() => {});
  return audio;
}

const melodies = {
  collect: [440, 720], boost: [220, 440, 660, 880], complete: [392, 523, 659],
  fail: [390, 260, 160], victory: [392, 523, 659, 784, 1046], warning: [310, 260],
  music: [55, 110, 138.6, 164.8, 110, 82.4], boss: [65.4, 98, 73.4, 98],
  student: [146.8, 220, 293.7, 261.6], gamer: [82.4, 164.8, 123.5, 196],
  creator: [130.8, 174.6, 220, 349.2], professional: [110, 146.8, 220, 164.8],
  step: [88], interact: [280, 370],
};

export function playSound(cue: keyof typeof melodies) {
  if (useSession.getState().mute) return;
  try {
    const context = getAudio();
    if (!context) return;
    const ambience = ['music','boss','student','gamer','creator','professional'].includes(cue);
    const spacing = ambience ? 0.42 : 0.09;
    const duration = ambience ? 0.68 : cue === 'step' ? .07 : .16;
    melodies[cue].forEach((frequency, index) => {
      const time = context.currentTime + index * spacing;
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.type = ambience ? 'sine' : 'triangle';
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(ambience ? 0.027 : cue === 'step' ? .013 : .09, time + 0.03);
      gain.gain.linearRampToValueAtTime(0, time + duration);
      tone.connect(gain).connect(context.destination);
      tone.start(time);
      tone.stop(time + duration);
    });
  } catch {
    // Audio restrictions do not block the game.
  }
}

export function silence() {
  if (audio?.state === 'running') void audio.suspend().catch(() => {});
}
