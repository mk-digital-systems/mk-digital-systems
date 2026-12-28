"use client";
import type { MouseEvent, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Link } from "@/config/navigation";
import { worldPaths, type DesignId } from "@/lib/design";
import { enterWorld, wakeGlobe } from "./enter";
import { loadSound } from "./sound";

/** An ordinary link to Atlas or Kadraj; a plain click plays the way in. */
export function EntryLink({ to, locale, children }: { to: DesignId; locale: string; children: ReactNode }) {
  const router = useRouter();
  const address = `/${locale}${worldPaths[to]}`;
  // Without prefetch nothing of the two is loaded on the home page; it starts when the visitor reaches for the link.
  const reach = () => { router.prefetch(address); if (to === "architecture") wakeGlobe(); else loadSound(); };
  const enter = (e: MouseEvent) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    void enterWorld(to, () => router.push(address));
  };
  return <Link href={worldPaths[to]} prefetch={false} onPointerEnter={reach} onTouchStart={reach} onFocus={reach} onClick={enter}>{children}</Link>;
}
