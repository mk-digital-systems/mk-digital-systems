"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { TRAVEL_EVENT, setDesign, useDesign } from "@/components/design/useDesign";
import { GO_EVENT, type DesignId } from "@/lib/design";
import type { WorldData } from "./data";
import { Atlas } from "./Atlas";
import { Compass, LensRing, warm } from "./Compass";
import { Kadraj } from "./Kadraj";
import { playLens, simpleLens, type Quad } from "./lens";

/** What the mounted world can do for the page around it. */
export type WorldHandle = { go: (stop: string) => void; quad?: () => Quad | null };
export type WorldProps = {
  data: WorldData;
  start: string;
  /** True when the visitor comes from the other world: no arrival animation. */
  settled: boolean;
  onStop: (stop: string) => void;
  handle: RefObject<WorldHandle | null>;
};

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The site menu or the search covers the page: the worlds must not answer keys meanwhile. */
export const menuOpen = () => document.querySelector(".menu-is-open, dialog[open]") !== null;

/**
 * The home page is one world seen by two cameras: Atlas (from above) and Kadraj (close up).
 * Only one is mounted; the compass takes the visitor to the same place in the other.
 */
export function Worlds({ data }: { data: WorldData }) {
  const design = useDesign();
  const [state, setState] = useState({ stop: "start", visit: 0, settled: false });
  const [current, setCurrent] = useState("start");
  const place = useRef("start");
  const busy = useRef(false);
  const ready = useRef(false);
  const handle = useRef<WorldHandle>(null);

  /** The address remembers the place, so the browser's back button returns to it. */
  const onStop = useCallback((stop: string) => {
    if (!ready.current) return;
    place.current = stop;
    setCurrent(stop);
    const { pathname, search, hash } = window.location;
    const next = stop === "start" ? "" : `#${stop}`;
    if (hash !== next) window.history.replaceState(window.history.state, "", pathname + search + next);
  }, []);

  const travel = useCallback((to: DesignId) => {
    if (busy.current || document.documentElement.dataset.design === to) return;
    busy.current = true;
    const root = document.documentElement;
    const swap = () => {
      const stop = place.current;
      setDesign(to);
      setState((s) => ({ stop, visit: s.visit + 1, settled: true }));
    };
    if (!document.startViewTransition || calm()) {
      flushSync(swap);
      busy.current = false;
      return;
    }
    // The button answers first, then the move starts. The picture is usually there already; never wait long for it.
    const painted = new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    Promise.all([painted, Promise.race([warm(data, to, place.current), new Promise((done) => setTimeout(done, 250))])]).then(() => {
      const simple = simpleLens();
      let clear = () => {};
      let island = to === "obsidian" ? handle.current?.quad?.() ?? null : null;
      root.dataset.travel = to;
      const transition = document.startViewTransition!(() => flushSync(swap));
      transition.ready
        .then(() => {
          if (to === "architecture") island = handle.current?.quad?.() ?? null;
          clear = playLens(to, island, simple);
        })
        .catch(() => {});
      transition.finished.finally(() => {
        clear();
        busy.current = false;
        delete root.dataset.travel;
      });
    });
  }, [data]);

  useEffect(() => {
    const known = (stop: string) => data.places.some((p) => p.id === stop);
    const stop = decodeURIComponent(window.location.hash.slice(1));
    ready.current = true;
    if (known(stop)) {
      place.current = stop;
      setCurrent(stop);
      setState({ stop, visit: 1, settled: false });
    }
    const go = (id: string) => { if (known(id)) handle.current?.go(id); };
    // The logo leads to the page we are on: go back to the opening instead.
    const home = (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !(e.target as Element).closest?.(".home-brand")) return;
      e.preventDefault();
      go("start");
    };
    const hash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1)) || "start";
      if (id !== place.current) go(id);
    };
    const asked = (e: Event) => { e.preventDefault(); go((e as CustomEvent<string>).detail); };
    const other = (e: Event) => { e.preventDefault(); travel((e as CustomEvent<DesignId>).detail); };
    document.addEventListener("click", home, true);
    window.addEventListener("hashchange", hash);
    window.addEventListener(GO_EVENT, asked);
    window.addEventListener(TRAVEL_EVENT, other);
    return () => {
      document.removeEventListener("click", home, true);
      window.removeEventListener("hashchange", hash);
      window.removeEventListener(GO_EVENT, asked);
      window.removeEventListener(TRAVEL_EVENT, other);
    };
  }, [data, travel]);

  const props = { data, start: state.stop, settled: state.settled, onStop, handle };
  return (
    <>
      {design === "obsidian" ? <Kadraj key={`k${state.visit}`} {...props} /> : <Atlas key={`a${state.visit}`} {...props} />}
      <Compass data={data} design={design} stop={current} onTravel={travel} />
      <LensRing />
    </>
  );
}
