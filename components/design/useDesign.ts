"use client";
import { useSyncExternalStore } from "react";
import { defaultDesign, type DesignId } from "@/lib/design";

/** Fired on window after the design changes. */
export const DESIGN_EVENT = "mk-design-change";

function subscribe(notify: () => void) {
  window.addEventListener(DESIGN_EVENT, notify);
  return () => window.removeEventListener(DESIGN_EVENT, notify);
}
/** <html data-design> is the single source; CSS reads the same attribute. */
export const useDesign = () =>
  useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.design ?? defaultDesign) as DesignId,
    () => defaultDesign,
  );
/** Fired on window to ask for the other design. The home page answers with its own camera move. */
export const TRAVEL_EVENT = "mk-travel";
export function setDesign(value: DesignId) {
  document.documentElement.dataset.design = value;
  try {
    window.localStorage.setItem("mk-design", value);
  } catch {
    /* Storage can be blocked; the switch still works for this visit. */
  }
  window.dispatchEvent(new Event(DESIGN_EVENT));
}
