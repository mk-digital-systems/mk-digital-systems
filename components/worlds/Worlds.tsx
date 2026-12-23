"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { setDesign, useDesign } from "@/components/design/useDesign";
import type { DesignId } from "@/lib/design";
import type { WorldData } from "./data";
import { Atlas } from "./Atlas";
import { Kadraj } from "./Kadraj";

/** Screen rectangle the camera passes through on its way between the two worlds. */
export type Gate = { left: number; top: number; width: number; height: number };
export type Travel = (stop: string, gate: Gate) => void;
export type WorldProps = { data: WorldData; start: string; onTravel: Travel; onStop: (stop: string) => void };

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The site menu covers the page: the worlds must not answer keys meanwhile. */
export const menuOpen = () => document.querySelector(".menu-is-open") !== null;

/**
 * The home page is two different worlds on one content base: Atlas (a map) and Kadraj (a film).
 * Only one is mounted; the viewfinder carries the visitor and the current product across.
 */
export function Worlds({ data }: { data: WorldData }) {
  const design = useDesign();
  const [state, setState] = useState({ stop: "start", visit: 0 });
  const busy = useRef(false);
  const ready = useRef(false);

  /** The address remembers the place, so the browser's back button returns to it. */
  const onStop = useCallback((stop: string) => {
    if (!ready.current) return;
    const { pathname, search, hash } = window.location;
    const next = stop === "start" ? "" : `#${stop}`;
    if (hash !== next) window.history.replaceState(window.history.state, "", pathname + search + next);
  }, []);

  useEffect(() => {
    const stop = window.location.hash.slice(1);
    ready.current = true;
    if (stop) setState({ stop, visit: 1 });
    // The logo leads to the page we are on: go back to the opening instead.
    const home = (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !(e.target as Element).closest?.(".home-brand")) return;
      e.preventDefault();
      onStop("start");
      setState((s) => ({ stop: "start", visit: s.visit + 1 }));
    };
    document.addEventListener("click", home, true);
    return () => document.removeEventListener("click", home, true);
  }, [onStop]);

  const travel = useCallback((to: DesignId): Travel => (stop, gate) => {
    if (busy.current) return;
    const swap = () => {
      setDesign(to);
      setState((s) => ({ stop, visit: s.visit + 1 }));
      onStop(stop);
    };
    if (!document.startViewTransition || calm()) return swap();
    busy.current = true;
    const root = document.documentElement;
    const inset = `inset(${gate.top}px ${window.innerWidth - gate.left - gate.width}px ${window.innerHeight - gate.top - gate.height}px ${gate.left}px round 6px)`;
    root.dataset.travel = to;
    const transition = document.startViewTransition(() => flushSync(swap));
    transition.ready
      .then(() => {
        const zoomIn = to === "obsidian";
        const easing = "cubic-bezier(.7,0,.15,1)";
        const frames = [{ clipPath: inset }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }];
        root.animate(zoomIn ? frames : [...frames].reverse(), {
          duration: 950, easing, fill: "both", pseudoElement: `::view-transition-${zoomIn ? "new" : "old"}(root)`,
        });
        const origin = `${gate.left + gate.width / 2}px ${gate.top + gate.height / 2}px`;
        const away = [{ transform: "scale(1)", transformOrigin: origin }, { transform: "scale(1.5)", transformOrigin: origin }];
        root.animate(zoomIn ? away : [...away].reverse(), {
          duration: 950, easing, fill: "both", pseudoElement: `::view-transition-${zoomIn ? "old" : "new"}(root)`,
        });
      })
      .catch(() => {});
    transition.finished.finally(() => {
      busy.current = false;
      delete root.dataset.travel;
      document.getElementById("world-title")?.focus({ preventScroll: true });
    });
  }, [onStop]);

  return design === "obsidian"
    ? <Kadraj key={`k${state.visit}`} data={data} start={state.stop} onTravel={travel("architecture")} onStop={onStop} />
    : <Atlas key={`a${state.visit}`} data={data} start={state.stop} onTravel={travel("obsidian")} onStop={onStop} />;
}
