/** A few quiet bells, made by the browser itself. Off until the player turns them on. */
type Sound = "tap" | "right" | "wrong" | "key" | "midnight" | "firework";

const NOTES: Record<Exclude<Sound, "firework">, readonly number[]> = {
  tap: [660],
  right: [784, 1047],
  wrong: [233, 196],
  key: [659, 784, 988, 1319],
  midnight: [523, 659, 784, 1047, 1319],
};

let audio: AudioContext | undefined;
let on = false;

export const soundIsOn = (): boolean => on;

export function toggleSound(): boolean {
  on = !on;
  if (on) {
    audio ??= new AudioContext();
    void audio.resume();
    play("right");
  }
  return on;
}

export function play(sound: Sound): void {
  if (!on) return;
  if (sound === "firework") {
    note(90 + Math.random() * 50, 0, 0.35, "triangle");
    return;
  }
  const type = sound === "wrong" ? "triangle" : "sine";
  NOTES[sound].forEach((pitch, i) => note(pitch, i * 0.11, sound === "tap" ? 0.12 : 0.5, type));
}

function note(pitch: number, delay: number, length: number, type: OscillatorType): void {
  if (!audio) return;
  const from = audio.currentTime + delay;
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  tone.type = type;
  tone.frequency.value = pitch;
  gain.gain.setValueAtTime(0.06, from);
  gain.gain.exponentialRampToValueAtTime(0.0001, from + length);
  tone.connect(gain).connect(audio.destination);
  tone.start(from);
  tone.stop(from + length);
}
