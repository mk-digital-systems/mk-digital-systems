"use client";
import { useLayoutEffect } from "react";
import { designBootScript } from "@/lib/design";
import { DESIGN_EVENT } from "./useDesign";

/**
 * Next renders a 404 in the browser, where React does not run the boot script in <head>.
 * This applies the remembered design before the 404 page is painted.
 */
export function RestoreDesign() {
  useLayoutEffect(() => {
    const script = document.createElement("script");
    script.text = designBootScript;
    document.head.append(script);
    script.remove();
    window.dispatchEvent(new Event(DESIGN_EVENT));
  }, []);
  return null;
}
