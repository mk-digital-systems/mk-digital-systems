"use client";
import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { designForPath } from "@/lib/design";
import { applyDesign, storedDesign } from "./useDesign";

/** Keeps the design right when the visitor moves between pages without a reload; the boot script does the first load. */
export function DesignForPath() {
  const path = usePathname();
  useLayoutEffect(() => applyDesign(designForPath(path) ?? storedDesign()), [path]);
  return null;
}
