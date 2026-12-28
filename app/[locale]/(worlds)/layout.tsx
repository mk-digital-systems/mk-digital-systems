import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { validLocale } from "@/lib/seo";
import { getWorldData } from "@/components/worlds/data";
import { Worlds } from "@/components/worlds/Worlds";
import "@/components/worlds/worlds.css";
import "@/components/worlds/atlas.css";
import "@/components/worlds/kadraj.css";

/**
 * MK Atlas (/atlas) and MK Kadraj (/kadraj). Both addresses share this layout, so the lens move
 * between them never unmounts the page. Nothing of them is loaded anywhere else.
 */
export default async function WorldsLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const locale = validLocale((await params).locale);
  setRequestLocale(locale);
  return (
    <>
      <Worlds data={getWorldData(locale)} />
      {children}
    </>
  );
}
