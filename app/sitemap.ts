import type { MetadataRoute } from "next";
import { locales } from "@/config/i18n";
import {
  caseStudyAlternates,
  caseStudyUrl,
  isIndexable,
  languageAlternates,
  pagePaths,
  pageUrl,
  serviceAreasUrl,
  solutionAlternates,
  solutionUrl,
  cityUrl,
  turkishOnlyAlternates,
  demoAlternates,
  demoLocales,
  demoUrl,
  type PageKey,
  resourcesUrl,
  resourcesAlternates,
} from "@/lib/site-config";
import { caseStudyIds, caseStudyLocales } from "@/content/case-studies";
import { solutionIds, solutionLocales, solutionRoutes } from "@/content/solutions";
import { citySlug, hasServiceAreas, readyCities } from "@/content/cities";
import { products } from "@/content/products";
import { demos } from "@/content/demos";
import { resourcePageLocales, resourcePages } from "@/content/free-resource-pages";
import { absoluteProductUrl, absoluteTopicUrl } from "@/lib/product-seo";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!isIndexable) return [];
  const pages = locales.flatMap((locale) =>
    (Object.keys(pagePaths) as PageKey[]).map((page) => ({
      url: pageUrl(locale, page),
      changeFrequency: "monthly" as const,
      priority:
        page === "home"
          ? 1
          : page === "privacy" || page === "terms"
            ? 0.3
            : 0.8,
      alternates: { languages: languageAlternates(page) },
    })),
  );
  // Case studies: one entry per written locale, linked to each other.
  const cases = caseStudyIds.flatMap((id) => {
    const available = caseStudyLocales(id);
    return available.map((locale) => ({
      url: caseStudyUrl(locale, id),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages: caseStudyAlternates(id, available) },
    }));
  });
  // Solution pages: one entry per written locale, linked to each other.
  const available = solutionLocales();
  const solutions = solutionIds.flatMap((id) =>
    available.map((locale) => ({
      url: solutionUrl(locale, solutionRoutes[id]),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: { languages: solutionAlternates(solutionRoutes[id], available) },
    })),
  );
  // Service areas and city pages: Turkish only, ready cities only.
  const areas = !hasServiceAreas() ? [] : [
    {
      url: serviceAreasUrl(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      alternates: { languages: turkishOnlyAlternates(serviceAreasUrl()) },
    },
    ...readyCities().map((city) => ({
      url: cityUrl(citySlug(city.id)),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      alternates: { languages: turkishOnlyAlternates(cityUrl(citySlug(city.id))) },
    })),
  ];
  const productPages = products.flatMap((product) => {
    const hubUrl = absoluteProductUrl(product);
    return [
      {
        url: hubUrl,
        changeFrequency: "weekly" as const,
        priority: product.id === "mk-ops" ? 0.95 : 0.85,
        alternates: { languages: turkishOnlyAlternates(hubUrl) },
      },
      ...product.topics.map((entry) => {
        const url = absoluteTopicUrl(product, entry);
        return {
          url,
          changeFrequency: "monthly" as const,
          priority: product.id === "mk-ops" ? 0.85 : 0.75,
          alternates: { languages: turkishOnlyAlternates(url) },
        };
      }),
    ];
  });
  // Demo and concept works: tr and en only, linked to each other.
  const demoPages = demoLocales.flatMap((locale) => [
    {
      url: demoUrl(locale),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      alternates: { languages: demoAlternates() },
    },
    ...demos.map((demo) => ({
      url: demoUrl(locale, demo.slug),
      changeFrequency: "monthly" as const,
      priority: 0.5,
      alternates: { languages: demoAlternates(demo.slug) },
    })),
  ]);
  const resources = locales.map((locale) => ({ url: resourcesUrl(locale), changeFrequency: "monthly" as const, priority: 0.7, alternates: { languages: resourcesAlternates() } }));
  // Free resource SEO pages: Turkish and English only.
  const resourcePageEntries = resourcePageLocales.flatMap((locale) =>
    resourcePages.map((page) => ({
      url: solutionUrl(locale, page.route),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages: solutionAlternates(page.route, resourcePageLocales) },
    })),
  );
  return [...pages, ...solutions, ...cases, ...productPages, ...areas, ...demoPages, ...resources, ...resourcePageEntries];
}
