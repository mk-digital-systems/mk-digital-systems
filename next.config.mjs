import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// Relative path required: Turbopack does not support Windows absolute paths in resolveAlias.
const requestConfigPath = "./i18n/request.ts";
if (process.env.VERCEL_ENV === "production" && !process.env.SITE_URL?.startsWith("https://")) {
  throw new Error("Set SITE_URL to the final HTTPS production origin before deploying production.");
}

/** @type {import('next').NextConfig} */
const nextConfig = withNextIntl({
  images: {
    formats: ["image/avif", "image/webp"],
    // 40 for the faint hero backdrops, 75 (default) everywhere else.
    qualities: [40, 75],
  },
  async redirects() {
    // Old English-slug /tr URLs → Turkish slugs (config/i18n.ts pathnames): one 301 hop, query kept.
    const turkish = {
      "/tr/solutions": "/tr/cozumler",
      "/tr/services": "/tr/cozumler",
      "/tr/work": "/tr/calismalar",
      "/tr/projects": "/tr/calismalar",
      "/tr/contact": "/tr/iletisim",
      "/tr/free-resources": "/tr/ucretsiz-kaynaklar",
      "/tr/free-resources/excel-template-maker": "/tr/ucretsiz-kaynaklar/ucretsiz-excel-sablonu",
      "/tr/free-resources/timesheet-app": "/tr/ucretsiz-kaynaklar/ucretsiz-puantaj-programi",
      "/tr/free-resources/video-editor": "/tr/ucretsiz-kaynaklar/ucretsiz-video-editoru",
      "/tr/free-resources/stock-tracking-app": "/tr/ucretsiz-kaynaklar/ucretsiz-stok-takip-programi",
      "/tr/free-resources/income-expense-tracker": "/tr/ucretsiz-kaynaklar/gelir-gider-tablosu",
      "/tr/legal/privacy": "/tr/yasal/gizlilik",
      "/tr/legal/terms": "/tr/yasal/kosullar",
      "/tr/solutions/web-design": "/tr/cozumler/web-tasarim",
      "/tr/solutions/custom-software": "/tr/cozumler/ozel-yazilim",
      "/tr/solutions/business-management-systems": "/tr/cozumler/isletme-yonetim-sistemleri",
      "/tr/solutions/mobile-app-development": "/tr/cozumler/mobil-uygulama",
      "/tr/service-areas": "/tr/hizmet-bolgeleri",
    };
    return [
      // The old production alias moves to the real domain, path and query kept.
      {
        source: "/:path*",
        has: [{ type: "host", value: "mk-digital-systems-seven.vercel.app" }],
        destination: "https://www.mk-digitalsystems.com/:path*",
        statusCode: 301,
      },
      // German and French were retired: every old address moves to its English page in one 301.
      { source: "/:locale(de|fr)/services", destination: "/en/solutions", statusCode: 301 },
      { source: "/:locale(de|fr)/projects", destination: "/en/work", statusCode: 301 },
      { source: "/:locale(de|fr)/about", destination: "/en", statusCode: 301 },
      { source: "/:locale(de|fr)", destination: "/en", statusCode: 301 },
      { source: "/:locale(de|fr)/:path+", destination: "/en/:path+", statusCode: 301 },
      { source: "/og/:locale(de|fr)/:path+", destination: "/og/en/:path+", statusCode: 301 },
      // Retired portfolio pages with a genuinely equivalent current MK OPS destination.
      { source: "/tr/calismalar/santiye-yonetim", destination: "/tr/mk-ops", statusCode: 301 },
      { source: "/tr/calismalar/proje-asama-takip", destination: "/tr/mk-ops/proje-yonetim-yazilimi", statusCode: 301 },
      { source: "/tr/calismalar/onayli-proje-takip", destination: "/tr/mk-ops/proje-yonetim-yazilimi", statusCode: 301 },
      { source: "/tr/work/santiye-yonetim", destination: "/tr/mk-ops", statusCode: 301 },
      { source: "/tr/work/proje-asama-takip", destination: "/tr/mk-ops/proje-yonetim-yazilimi", statusCode: 301 },
      { source: "/tr/work/onayli-proje-takip", destination: "/tr/mk-ops/proje-yonetim-yazilimi", statusCode: 301 },
      ...Object.entries(turkish).map(([source, destination]) => ({ source, destination, statusCode: 301 })),
      { source: "/tr/work/:slug", destination: "/tr/calismalar/:slug", statusCode: 301 },
      { source: "/:locale(tr|en)/services", destination: "/:locale/solutions", permanent: true },
      { source: "/:locale(tr|en)/projects", destination: "/:locale/work", permanent: true },
      { source: "/:locale(tr|en)/about", destination: "/:locale", permanent: true },
    ];
  },
  // Next.js 16 uses top-level turbopack (not experimental.turbo). The next-intl plugin
  // sets experimental.turbo.resolveAlias which is ignored, so we set the alias here.
  turbopack: {
    resolveAlias: {
      "next-intl/config": requestConfigPath,
    },
  },
});

export default nextConfig;
