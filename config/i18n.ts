import { defineRouting } from "next-intl/routing";

export const locales = ["tr", "en"] as const;
export type Locale = (typeof locales)[number];
// Turkey is the main market: / always opens /tr.
export const defaultLocale: Locale = "tr";

/**
 * Public URL per locale for each internal route (app/[locale]/...).
 * Turkish uses Turkish slugs; English keeps the English ones. Old Turkish
 * URLs 301 to these in next.config.mjs; keep both lists in sync.
 */
export const pathnames = {
  "/": "/",
  "/solutions": { tr: "/cozumler" },
  // One static entry per solution (content/solutions): the slug differs per language.
  "/solutions/web-design": { tr: "/cozumler/web-tasarim" },
  "/solutions/custom-software": { tr: "/cozumler/ozel-yazilim" },
  "/solutions/business-management-systems": { tr: "/cozumler/isletme-yonetim-sistemleri" },
  "/solutions/mobile-app-development": { tr: "/cozumler/mobil-uygulama" },
  "/work": { tr: "/calismalar" },
  "/work/[slug]": { tr: "/calismalar/[slug]" },
  "/contact": { tr: "/iletisim" },
  "/free-resources": { tr: "/ucretsiz-kaynaklar" },
  // SEO pages of the free resources (content/free-resource-pages):
  "/free-resources/excel-template-maker": { tr: "/ucretsiz-kaynaklar/ucretsiz-excel-sablonu" },
  "/free-resources/timesheet-app": { tr: "/ucretsiz-kaynaklar/ucretsiz-puantaj-programi" },
  "/free-resources/video-editor": { tr: "/ucretsiz-kaynaklar/ucretsiz-video-editoru" },
  "/free-resources/stock-tracking-app": { tr: "/ucretsiz-kaynaklar/ucretsiz-stok-takip-programi" },
  "/free-resources/income-expense-tracker": { tr: "/ucretsiz-kaynaklar/gelir-gider-tablosu" },
  // Demo and concept works (content/demos).
  "/demos": { tr: "/demolar" },
  "/demos/[slug]": { tr: "/demolar/[slug]" },
  "/legal/privacy": { tr: "/yasal/gizlilik" },
  "/legal/terms": { tr: "/yasal/kosullar" },
  // City pages (content/cities) are Turkish only; other locales 404 on both routes.
  "/service-areas": { tr: "/hizmet-bolgeleri" },
  // The two optional experiences: a map and a film of the same content.
  "/atlas": "/atlas",
  "/kadraj": "/kadraj",
  "/[area]": "/[area]",
  "/[area]/[topic]": "/[area]/[topic]",
} as const;

export const routing = defineRouting({
  locales: [...locales],
  defaultLocale,
  localePrefix: "always",
  // No Accept-Language redirect: / → /tr for every visitor; the language switcher covers English.
  localeDetection: false,
  pathnames,
});

/** @deprecated Use `routing` for middleware/navigation. Kept for backwards compatibility. */
export const i18nConfig = {
  locales,
  defaultLocale,
  localePrefix: "always" as const,
};
