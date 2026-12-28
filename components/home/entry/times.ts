/**
 * The way into Atlas, in seconds: the page goes dark, the globe turns, its dots rise and gather where the
 * islands lie (`gather` is the flight of one dot, `spread` the time between the first and the last to leave),
 * the islands grow out of them, and the night fades from the sea. `again` is how much faster the same film
 * runs for a visitor who comes back.
 */
export const GLOBE = { dark: 0.35, turn: 1.3, gather: 1.3, spread: 0.7, grow: 0.5, fade: 0.5, again: 1.8 };
/**
 * The shutter of Kadraj, in milliseconds: it snaps shut and springs open. `again` is for a visitor who
 * comes back. `sound` is when the first click is heard: while the blades run together, not when they stand
 * still. The second click comes with the opening.
 */
export const SHUTTER = { close: 260, sound: 60, hold: 40, open: 420, again: { close: 200, sound: 30, hold: 20, open: 340 } };
