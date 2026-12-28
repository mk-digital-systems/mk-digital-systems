/** Mustafa's own shutter sound. It holds two clicks: the blades closing and, a third of a second later, opening. */
const FILE = "/deklansor.mp3";
const KEY = "mk-sound";
const CHANGED = "mk-sound-changed";

export const soundOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export function setSound(on: boolean) {
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* storage off: the choice holds for nobody */ }
  window.dispatchEvent(new Event(CHANGED));
}
export function watchSound(tell: () => void) {
  window.addEventListener(CHANGED, tell);
  window.addEventListener("storage", tell);
  return () => { window.removeEventListener(CHANGED, tell); window.removeEventListener("storage", tell); };
}

let bytes: Promise<ArrayBuffer | null> | null = null;
let player: { context: AudioContext; ready: Promise<AudioBuffer | null> } | null = null;
/**
 * Made ready when the visitor reaches for the invitation, never with the page: setting up sound stops the
 * page for a tenth of a second, too long at the click. It stays silent until the click.
 */
export function loadSound() {
  if (!soundOn() || player) return;
  bytes ??= fetch(FILE).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  try {
    const context = new AudioContext();
    // Decoding empties the buffer it is given; the next visit needs it again.
    player = { context, ready: bytes.then((data) => { if (!data) bytes = null; return data && context.decodeAudioData(data.slice(0)); }).catch(() => null) };
  } catch { /* no sound on this device */ }
}

/** Where the two clicks lie in the file, in seconds, and how much louder each is played. The file peaks at 0.46 and 0.30. */
const CLICKS = { close: { from: 0, long: 0.28, gain: 2 }, open: { from: 0.3, long: 0.12, gain: 2.8 } };

/**
 * The sound of one way in: each click is played with the movement it belongs to, however long the page
 * takes in between. Call it inside the visitor's click. It belongs to no page, so the change of page does
 * not cut it. Without sound the way in goes on just the same.
 */
export function shutterSound() {
  if (!soundOn()) return () => {};
  loadSound();
  if (!player) return () => {};
  const { context, ready } = player;
  player = null;
  void context.resume().catch(() => {});
  return (which: keyof typeof CLICKS, after = 0) => {
    const due = performance.now() + after;
    void ready.then((sound) => {
      const left = due - performance.now(), { from, long, gain } = CLICKS[which];
      // A click that comes after its movement is worse than none.
      if (sound && left > -150 && context.state === "running") {
        const source = context.createBufferSource(), volume = context.createGain(), at = context.currentTime + Math.max(0, left) / 1000;
        source.buffer = sound;
        volume.gain.setValueAtTime(gain, at + long - 0.03);
        volume.gain.linearRampToValueAtTime(0, at + long);
        volume.gain.value = gain;
        source.connect(volume).connect(context.destination);
        source.start(at, from, long);
      }
      if (which === "open") window.setTimeout(() => void context.close().catch(() => {}), 1000);
    });
  };
}
