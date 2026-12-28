"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { TRAVEL_EVENT } from "@/components/design/useDesign";
import { enterWorld } from "./entry/enter";
import { GO_EVENT, worldPaths, type DesignId } from "@/lib/design";

/**
 * Old and new addresses of the home page (/tr#mk-ops). A section of this page scrolls into view;
 * a place that is no longer here opens its own page. The part after # never reaches the server,
 * so this runs in the browser. The search asks for the same places through GO_EVENT.
 */
export function HomeAddress({ locale, moved }: { locale: string; moved: Record<string, string> }) {
  const router = useRouter();
  useEffect(() => {
    const id = () => { try { return decodeURIComponent(window.location.hash.slice(1)); } catch { return ""; } };
    const follow = () => { if (Object.hasOwn(moved, id())) router.replace(moved[id()]); };
    follow();
    const go = (e: Event) => {
      const to = (e as CustomEvent<string>).detail;
      if (Object.hasOwn(moved, to)) { e.preventDefault(); return router.push(moved[to]); }
      const section = document.getElementById(to);
      if (!section) return;
      e.preventDefault();
      window.history.replaceState(window.history.state, "", `#${to}`);
      section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    };
    const travel = (e: Event) => { e.preventDefault(); const to = (e as CustomEvent<DesignId>).detail; void enterWorld(to, () => router.push(`/${locale}${worldPaths[to]}`)); };
    window.addEventListener("hashchange", follow);
    window.addEventListener(GO_EVENT, go);
    window.addEventListener(TRAVEL_EVENT, travel);
    return () => {
      window.removeEventListener("hashchange", follow);
      window.removeEventListener(GO_EVENT, go);
      window.removeEventListener(TRAVEL_EVENT, travel);
    };
  }, [locale, moved, router]);
  return null;
}
