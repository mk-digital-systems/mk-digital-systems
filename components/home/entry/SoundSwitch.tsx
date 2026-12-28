"use client";
import { useSyncExternalStore } from "react";
import { setSound, soundOn, watchSound } from "./sound";

/** Turns the shutter sound of the way into Kadraj on and off; the choice is remembered. */
export function SoundSwitch({ label }: { label: string }) {
  const on = useSyncExternalStore(watchSound, soundOn, () => true);
  return (
    <button type="button" className="hm-sound" aria-label={label} title={label} aria-pressed={on} onClick={() => setSound(!on)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4Z" />
        {on ? <path d="M15.500 9.200a4 4 0 0 1 0 5.600M18 6.700a7.500 7.500 0 0 1 0 10.600" /> : <path d="m16 9.500 5 5M21 9.500l-5 5" />}
      </svg>
    </button>
  );
}
