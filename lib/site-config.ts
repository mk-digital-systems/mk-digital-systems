import { defaultLocale, locales, pathnames, type Locale } from "@/config/i18n";
export const configuredSiteUrl = process.env.SITE_URL?.trim();
function origin(value: string): string {
  const url = new URL(value);
  if (
    !/^https?:$/.test(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error("SITE_URL must be a plain HTTP(S) origin");
  return url.origin;
}
export const SITE_URL = origin(configuredSiteUrl || "http://localhost:3000");
export const isIndexable =
  !!configuredSiteUrl &&
  process.env.VERCEL_ENV !== "preview" &&
  new URL(SITE_URL).protocol === "https:";
/** Internal route per page; the public, localized path comes from `pathnames`. */
export const pagePaths = {
  home: "/",
  solutions: "/solutions",
  work: "/work",
  contact: "/contact",
  privacy: "/legal/privacy",
  terms: "/legal/terms",
} as const;
export type PageKey = keyof typeof pagePaths;
export function localizedPath(locale: Locale, page: PageKey): string {
  const entry: string | Partial<Record<Locale, string>> = pathnames[pagePaths[page]];
  const path = typeof entry === "string" ? entry : (entry[locale] ?? pagePaths[page]);
  return path === "/" ? "" : path;
}
export function pageUrl(locale: Locale, page: PageKey) {
  return `${SITE_URL}/${locale}${localizedPath(locale, page)}`;
}
/** Case study URL: the localized /work path plus the project id as slug. */
export function caseStudyUrl(locale: Locale, slug: string) {
  const entry: string | Partial<Record<Locale, string>> = pathnames["/work/[slug]"];
  const path = typeof entry === "string" ? entry : (entry[locale] ?? "/work/[slug]");
  return `${SITE_URL}/${locale}${path.replace("[slug]", slug)}`;
}
/** hreflang map for a case study, limited to the locales it is written in. */
export function caseStudyAlternates(slug: string, available: readonly Locale[]) {
  return {
    ...Object.fromEntries(available.map((locale) => [locale, caseStudyUrl(locale, slug)])),
    "x-default": caseStudyUrl(available.includes(defaultLocale) ? defaultLocale : available[0], slug),
  };
}
/** Solution page URL: the localized path of its static route (content/solutions). */
export function solutionUrl(locale: Locale, route: keyof typeof pathnames) {
  const entry: string | Partial<Record<Locale, string>> = pathnames[route];
  const path = typeof entry === "string" ? entry : (entry[locale] ?? route);
  return `${SITE_URL}/${locale}${path}`;
}
/** hreflang map for a solution page, limited to the locales it is written in. */
export function solutionAlternates(route: keyof typeof pathnames, available: readonly Locale[]) {
  return {
    ...Object.fromEntries(available.map((locale) => [locale, solutionUrl(locale, route)])),
    "x-default": solutionUrl(available.includes(defaultLocale) ? defaultLocale : available[0], route),
  };
}
/** Turkish-only pages (service areas and cities): tr plus x-default, no other languages. */
export function serviceAreasUrl() {
  return `${SITE_URL}/tr${pathnames["/service-areas"].tr}`;
}
export function cityUrl(slug: string) {
  return `${SITE_URL}/tr/${slug}`;
}
export function turkishOnlyAlternates(url: string) {
  return { tr: url, "x-default": url };
}
export function languageAlternates(page: PageKey) {
  return {
    ...Object.fromEntries(
      locales.map((locale) => [locale, pageUrl(locale, page)]),
    ),
    "x-default": pageUrl(defaultLocale, page),
  };
}
export function resourcesUrl(locale: Locale) {
  return solutionUrl(locale, "/free-resources");
}
export function resourcesAlternates() {
  return solutionAlternates("/free-resources", locales);
}
/** Demo and concept works: tr and en only. The index when slug is omitted. */
export const demoLocales = ["tr", "en"] as const satisfies readonly Locale[];
export function demoUrl(locale: Locale, slug?: string) {
  const base = locale === "tr" ? "/demolar" : "/demos";
  return `${SITE_URL}/${locale}${base}${slug ? `/${slug}` : ""}`;
}
export function demoAlternates(slug?: string) {
  return {
    tr: demoUrl("tr", slug),
    en: demoUrl("en", slug),
    "x-default": demoUrl("tr", slug),
  };
}
