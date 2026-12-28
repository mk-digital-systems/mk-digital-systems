"use client";
import type { ComponentProps } from "react";
import { usePathname, useSelectedLayoutSegments } from "next/navigation";
import type { Link } from "@/config/navigation";
import { pathnames, type Locale } from "@/config/i18n";

type Href = ComponentProps<typeof Link>["href"];
/** Internal routes with a slug below them that exist in both languages. */
const slugRoutes = ["work", "demos"] as const;

/**
 * The internal route of the current page ("/solutions/web-design"), read from the layout
 * segments. usePathname cannot be used here: on prerendered Turkish pages it sees the
 * Turkish slug, which matches the catch-all routes /[area] and /[area]/[topic].
 */
export function useInternalPath() {
  const segments = useSelectedLayoutSegments();
  // The lens move changes the address inside one layout, where the segments stay behind. Same address in both languages.
  const world = usePathname().match(/^\/[a-z]{2}(\/(?:atlas|kadraj))$/)?.[1];
  return world ?? `/${segments.filter((s) => !s.startsWith("(")).join("/")}`;
}

/** The current page as a Link href for switching to `target`. */
export function useLocaleHref() {
  const path = useInternalPath();
  return (target: Locale): Href => {
    const [section, slug] = path.slice(1).split("/");
    const slugRoute = slugRoutes.find((route) => route === section);
    if (slugRoute && slug) return { pathname: `/${slugRoute}/[slug]`, params: { slug } };
    // City pages, their index and the product pages exist in Turkish only.
    if (path in pathnames && !(path === "/service-areas" && target !== "tr")) return path as Href;
    if (target === "tr" && section && !path.includes("[")) {
      return slug
        ? { pathname: "/[area]/[topic]", params: { area: section, topic: slug } }
        : { pathname: "/[area]", params: { area: section } };
    }
    return "/";
  };
}
