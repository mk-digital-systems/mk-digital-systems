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

/** Asks for a design. On the home page the camera moves; on every other page the lens opens over the same place in the text. */
export function requestDesign(to: DesignId) {
  const root = document.documentElement;
  if ((root.dataset.design ?? defaultDesign) === to || root.dataset.travel) return;
  if (!window.dispatchEvent(new CustomEvent(TRAVEL_EVENT, { detail: to, cancelable: true }))) return;
  // The two designs give the text different heights: hold on to what the visitor is reading.
  const held = window.scrollY > 40 ? document.elementsFromPoint(window.innerWidth / 2, window.innerHeight * 0.35).find((el) => el.closest("main, footer") && el.clientHeight < window.innerHeight) : undefined;
  const before = held?.getBoundingClientRect().top ?? 0;
  const swap = () => {
    setDesign(to);
    if (held) window.scrollBy({ top: held.getBoundingClientRect().top - before, behavior: "instant" });
  };
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
  root.dataset.travel = "page";
  const transition = document.startViewTransition(swap);
  transition.ready
    .then(() => {
      const x = window.innerWidth / 2, y = window.innerHeight / 2, r = Math.hypot(x, y);
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 460, easing: "cubic-bezier(.6,0,.2,1)", pseudoElement: "::view-transition-new(root)" });
    })
    .catch(() => {});
  transition.finished.finally(() => { delete root.dataset.travel; });
}
