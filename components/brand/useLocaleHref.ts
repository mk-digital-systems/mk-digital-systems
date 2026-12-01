"use client";
import type { ComponentProps } from "react";
import { useParams, useSelectedLayoutSegments } from "next/navigation";
import { Link, usePathname } from "@/config/navigation";
import type { Locale } from "@/config/i18n";

type Href = ComponentProps<typeof Link>["href"];
/** Routes that exist in Turkish only (content/cities): other languages open their home page. */
const turkishOnly = ["/service-areas", "/[area]"];

/**
 * The current page as a Link href for switching to `target`. Dynamic routes
 * (e.g. /work/[slug]) need their params so each locale gets its own slug path.
 */
export function useLocaleHref() {
  const pathname = usePathname();
  const params = useParams();
  // Static prerendered resource pages can expose their internal rewrite to usePathname.
  // Resolve them from their layout segments so a Turkish URL is not treated as /[area].
  // Resource SEO pages exist in tr and en only; other languages open the catalogue.
  const [section, resource] = useSelectedLayoutSegments();
  const href = pathname.includes("[") ? { pathname, params } : pathname || "/";
  return (target: Locale) => {
    if (section === "free-resources") return (resource && (target === "tr" || target === "en") ? `/free-resources/${resource}` : "/free-resources") as Href;
    return (target !== "tr" && turkishOnly.includes(pathname) ? "/" : href) as Href;
  };
}
