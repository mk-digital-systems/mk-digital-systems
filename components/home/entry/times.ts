/** The way into Atlas, in seconds from the click: dark, the globe turns, it opens flat, it lies down as the sea. */
export const GLOBE = { dark: 0.35, turn: 1.6, flat: 2.5, end: 3.2 };
/**
 * The shutter of Kadraj, in milliseconds; `again` is for a visitor who comes back. `sound` is
 * when the first click is heard: while the blades run together, not when they stand still. The second
 * click comes with the opening.
 */
export const SHUTTER = { close: 550, sound: 170, hold: 120, open: 750, again: { close: 280, sound: 80, hold: 0, open: 380 } };
