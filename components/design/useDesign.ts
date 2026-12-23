"use client";
import { useSyncExternalStore } from "react";
import { defaultDesign, type DesignId } from "@/lib/design-preview";

type Key = "design" | "palette";
const EVENT = "mk-design-change";

function subscribe(notify: () => void) {
  window.addEventListener(EVENT, notify);
  return () => window.removeEventListener(EVENT, notify);
}
/** <html data-design / data-palette> is the single source; CSS reads the same attribute. */
function useRootValue(key: Key, fallback: string) {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset[key] ?? fallback,
    () => fallback,
  );
}
function setRootValue(key: Key, value: string) {
  document.documentElement.dataset[key] = value;
  try {
    window.localStorage.setItem(`mk-${key}`, value);
  } catch {
    /* Storage can be blocked; the switch still works for this visit. */
  }
  window.dispatchEvent(new Event(EVENT));
}

export const useDesign = () => useRootValue("design", defaultDesign) as DesignId;
export const setDesign = (value: DesignId) => setRootValue("design", value);
export const usePalette = () => useRootValue("palette", "a");
export const setPalette = (value: "a" | "b") => setRootValue("palette", value);
