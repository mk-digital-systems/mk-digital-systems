import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { worldPaths, worldTitles, type DesignId } from "@/lib/design";
import { locales, type Locale } from "@/config/i18n";
import { getContent } from "@/content/site";
import { contactConfig } from "@/lib/contact-config";
import { getProject, type ProjectId } from "@/content/projects";
import { getProjectCopy } from "@/content/project-copy";
import { caseStudyLocales, caseStudyScreens, getCaseStudy } from "@/content/case-studies";
import { citySlug, serviceAreasCopy, type CityPage } from "@/content/cities";
import {
  getSolutionsCopy,
  solutionLocales,
  solutionRoutes,
  solutionSlug,
  type SolutionId,
} from "@/content/solutions";
import { freeResources } from "@/content/free-resources";
import { getResourcePage, resourcePageLocales, type ResourcePageId, type ResourcePageLocale } from "@/content/free-resource-pages";
import {
  SITE_URL,
  resourcesUrl,
  caseStudyAlternates,
  caseStudyUrl,
  isIndexable,
  languageAlternates,
  pageUrl,
  solutionAlternates,
  solutionUrl,
  cityUrl,
  serviceAreasUrl,
  turkishOnlyAlternates,
  type PageKey,
} from "./site-config";
export function validLocale(locale: string): Locale {
  if (!locales.includes(locale as Locale)) notFound();
  return locale as Locale;
}
export function pageMetadata(locale: Locale, page: PageKey): Metadata {
  const { title, description } = getContent(locale).meta[page];
  const image = `${SITE_URL}/og/${locale}/${page === "privacy" || page === "terms" ? "home" : page}`;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: pageUrl(locale, page),
      languages: languageAlternates(page),
    },
    robots: { index: isIndexable, follow: isIndexable },
    openGraph: {
      title,
      description,
      siteName: "MK Digital Systems",
      url: pageUrl(locale, page),
      type: "website",
      locale: { tr: "tr_TR", en: "en_US" }[locale],
      alternateLocale: locales
        .filter((l) => l !== locale)
        .map(
          (l) => ({ tr: "tr_TR", en: "en_US" })[l],
        ),
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
/** Atlas and Kadraj show the texts of other pages again, so they stay out of the search results. */
export function worldMetadata(locale: Locale, design: DesignId): Metadata {
  const title = worldTitles[design];
  return {
    ...pageMetadata(locale, "home"),
    title,
    alternates: { canonical: `${SITE_URL}/${locale}${worldPaths[design]}` },
    robots: { index: false, follow: isIndexable },
  };
}
/** The organization, with the public contact point from lib/contact-config. */
function organizationNode(locale: Locale) {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "MK Digital Systems",
    url: SITE_URL,
    email: contactConfig.email,
    telephone: contactConfig.phone,
    logo: `${SITE_URL}/brand/icon-512.png`,
    description: getContent(locale).footer.description,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: contactConfig.email,
      telephone: contactConfig.phone,
      availableLanguage: ["tr", "en"],
    },
  };
}
export function pageSchema(locale: Locale, page: PageKey) {
  const c = getContent(locale);
  const orgId = `${SITE_URL}/#organization`;
  const graph: Record<string, unknown>[] = [
    organizationNode(locale),
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "MK Digital Systems",
      url: SITE_URL,
      inLanguage: [...locales],
      publisher: { "@id": orgId },
    },
    {
      "@type": "WebPage",
      "@id": `${pageUrl(locale, page)}#page`,
      url: pageUrl(locale, page),
      name: c.meta[page].title,
      description: c.meta[page].description,
      inLanguage: locale,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": orgId },
    },
  ];
  if (page !== "home")
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: c.nav.home,
          item: pageUrl(locale, "home"),
        },
        {
          "@type": "ListItem",
          position: 2,
          name:
            page === "privacy"
              ? c.footer.privacy
              : page === "terms"
                ? c.footer.terms
                : c.nav[page],
          item: pageUrl(locale, page),
        },
      ],
    });
  // The hub lists the solutions; each solution page carries its own Service node.
  return { "@context": "https://schema.org", "@graph": graph };
}

/* ---------- Solutions (/solutions/[service]) ---------- */

export function solutionMetadata(locale: Locale, id: SolutionId): Metadata {
  const copy = getSolutionsCopy(locale).items[id];
  const route = solutionRoutes[id];
  const available = solutionLocales();
  const url = solutionUrl(locale, route);
  const image = `${SITE_URL}/og/${locale}/${solutionSlug(id)}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: copy.meta.title,
    description: copy.meta.description,
    alternates: { canonical: url, languages: solutionAlternates(route, available) },
    robots: { index: isIndexable, follow: isIndexable },
    openGraph: {
      title: copy.meta.title,
      description: copy.meta.description,
      siteName: "MK Digital Systems",
      url,
      type: "website",
      locale: ogLocale[locale],
      alternateLocale: available.filter((l) => l !== locale).map((l) => ogLocale[l]),
      images: [{ url: image, width: 1200, height: 630, alt: copy.title }],
    },
    twitter: { card: "summary_large_image", title: copy.meta.title, description: copy.meta.description, images: [image] },
  };
}

/**
 * A solution page: the page, its breadcrumb and the service MK Digital Systems provides.
 * No Offer, Product, rating or FAQPage markup: prices are starting points, not offers.
 */
export function solutionSchema(locale: Locale, id: SolutionId) {
  const c = getContent(locale);
  const copy = getSolutionsCopy(locale).items[id];
  const url = solutionUrl(locale, solutionRoutes[id]);
  const orgId = `${SITE_URL}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: copy.meta.title,
        description: copy.meta.description,
        inLanguage: locale,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#service` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: c.nav.home, item: pageUrl(locale, "home") },
          { "@type": "ListItem", position: 2, name: c.nav.solutions, item: pageUrl(locale, "solutions") },
          { "@type": "ListItem", position: 3, name: copy.name, item: url },
        ],
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: copy.name,
        serviceType: copy.name,
        description: copy.meta.description,
        provider: { "@id": orgId },
        url,
      },
      organizationNode(locale),
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "MK Digital Systems", url: SITE_URL, publisher: { "@id": orgId } },
    ],
  };
}

/* ---------- Service areas and city pages (Turkish only) ---------- */

function turkishOnlyMetadata(url: string, title: string, description: string, image: string): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: url, languages: turkishOnlyAlternates(url) },
    robots: { index: isIndexable, follow: isIndexable },
    openGraph: {
      title,
      description,
      siteName: "MK Digital Systems",
      url,
      type: "website",
      locale: "tr_TR",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function serviceAreasMetadata(): Metadata {
  const { title, description } = serviceAreasCopy.meta;
  return turkishOnlyMetadata(serviceAreasUrl(), title, description, `${SITE_URL}/og/tr/service-areas`);
}

export function serviceAreasSchema(cities: CityPage[]) {
  const c = getContent("tr");
  const url = serviceAreasUrl();
  const orgId = `${SITE_URL}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: serviceAreasCopy.meta.title,
        description: serviceAreasCopy.meta.description,
        inLanguage: "tr",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        hasPart: cities.map((city) => ({ "@id": `${cityUrl(citySlug(city.id))}#page` })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: c.nav.home, item: pageUrl("tr", "home") },
          { "@type": "ListItem", position: 2, name: serviceAreasCopy.label, item: url },
        ],
      },
      organizationNode("tr"),
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "MK Digital Systems", url: SITE_URL, publisher: { "@id": orgId } },
    ],
  };
}

export function cityMetadata(city: CityPage): Metadata {
  const slug = citySlug(city.id);
  return turkishOnlyMetadata(cityUrl(slug), city.meta.title, city.meta.description, `${SITE_URL}/og/tr/${slug}`);
}

/**
 * A city page: the page, its breadcrumb and the service with the province as areaServed.
 * No LocalBusiness, branch, address or map markup: there is no office in the city.
 */
export function citySchema(city: CityPage) {
  const c = getContent("tr");
  const url = cityUrl(citySlug(city.id));
  const orgId = `${SITE_URL}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: city.meta.title,
        description: city.meta.description,
        inLanguage: "tr",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#service` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: c.nav.home, item: pageUrl("tr", "home") },
          { "@type": "ListItem", position: 2, name: serviceAreasCopy.label, item: serviceAreasUrl() },
          { "@type": "ListItem", position: 3, name: city.name, item: url },
        ],
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: `${city.name} web tasarım ve yazılım`,
        serviceType: ["Web tasarım", "Özel yazılım", "İşletme yönetim sistemi", "Mobil uygulama"],
        description: city.meta.description,
        provider: { "@id": orgId },
        areaServed: { "@type": "AdministrativeArea", name: city.name, containedInPlace: { "@type": "Country", name: "Türkiye" } },
        url,
      },
      organizationNode("tr"),
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "MK Digital Systems", url: SITE_URL, publisher: { "@id": orgId } },
    ],
  };
}

/* ---------- Case studies (/work/[slug]) ---------- */

const ogLocale = { tr: "tr_TR", en: "en_US" } as const;

export function caseStudyMetadata(locale: Locale, id: ProjectId): Metadata {
  const copy = getCaseStudy(locale, id)!;
  const available = caseStudyLocales(id);
  const url = caseStudyUrl(locale, id);
  const image = `${SITE_URL}/og/${locale}/${id}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: copy.meta.title,
    description: copy.meta.description,
    alternates: { canonical: url, languages: caseStudyAlternates(id, available) },
    robots: { index: isIndexable, follow: isIndexable },
    openGraph: {
      title: copy.meta.title,
      description: copy.meta.description,
      siteName: "MK Digital Systems",
      url,
      type: "article",
      locale: ogLocale[locale],
      alternateLocale: available.filter((l) => l !== locale).map((l) => ogLocale[l]),
      images: [{ url: image, width: 1200, height: 630, alt: copy.title }],
    },
    twitter: { card: "summary_large_image", title: copy.meta.title, description: copy.meta.description, images: [image] },
  };
}

/**
 * Case study structured data: the page, its breadcrumb, and the work itself as a
 * CreativeWork by MK Digital Systems. No Product/Offer or review markup: these
 * pages describe a solved problem, they do not sell a product.
 */
export function caseStudySchema(locale: Locale, id: ProjectId) {
  const c = getContent(locale);
  const copy = getCaseStudy(locale, id)!;
  const project = getProject(id)!;
  const name = getProjectCopy(locale, id).name ?? project.name;
  const url = caseStudyUrl(locale, id);
  const orgId = `${SITE_URL}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: copy.meta.title,
        description: copy.meta.description,
        inLanguage: locale,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#work` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: c.nav.home, item: pageUrl(locale, "home") },
          { "@type": "ListItem", position: 2, name: c.nav.work, item: pageUrl(locale, "work") },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        name,
        headline: copy.title,
        description: copy.meta.description,
        inLanguage: locale,
        creator: { "@id": orgId },
        about: getProjectCopy(locale, id).industry,
        image: caseStudyScreens(id).map((screen) => `${SITE_URL}${screen.src}`),
      },
      organizationNode(locale),
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "MK Digital Systems", url: SITE_URL, publisher: { "@id": orgId } },
    ],
  };
}

/* ---------- Free resource SEO pages (tr and en) ---------- */

function resourceEntry(id: ResourcePageId) {
  const page = getResourcePage(id);
  return { page, resource: freeResources.find((entry) => entry.id === page.resourceId)! };
}
export function resourcePageUrl(locale: ResourcePageLocale, id: ResourcePageId) {
  return solutionUrl(locale, getResourcePage(id).route);
}
export function resourcePageMetadata(locale: ResourcePageLocale, id: ResourcePageId): Metadata {
  const { page, resource } = resourceEntry(id);
  const copy = page.copy[locale];
  const url = resourcePageUrl(locale, id);
  const image = `${SITE_URL}${resource.image!.src}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: copy.meta.title,
    description: copy.meta.description,
    alternates: { canonical: url, languages: solutionAlternates(page.route, resourcePageLocales) },
    robots: { index: isIndexable, follow: isIndexable },
    openGraph: {
      title: copy.meta.title,
      description: copy.meta.description,
      siteName: "MK Digital Systems",
      url,
      type: "website",
      locale: ogLocale[locale],
      alternateLocale: resourcePageLocales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      images: [{ url: image, width: 1280, height: 760, alt: resource.image!.alt[locale] }],
    },
    twitter: { card: "summary_large_image", title: copy.meta.title, description: copy.meta.description, images: [image] },
  };
}
export function resourcePageSchema(locale: ResourcePageLocale, id: ResourcePageId) {
  const c = getContent(locale);
  const { page, resource } = resourceEntry(id);
  const copy = page.copy[locale];
  const url = resourcePageUrl(locale, id);
  const orgId = `${SITE_URL}/#organization`;
  const catalogue = locale === "tr" ? "Ücretsiz Kaynaklar" : "Free Resources";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: copy.meta.title,
        description: copy.meta.description,
        inLanguage: locale,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#app` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: c.nav.home, item: pageUrl(locale, "home") },
          { "@type": "ListItem", position: 2, name: catalogue, item: resourcesUrl(locale) },
          { "@type": "ListItem", position: 3, name: resource.name, item: url },
        ],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${url}#app`,
        name: resource.name,
        description: copy.meta.description,
        url: `${SITE_URL}${resource.openUrl}`,
        applicationCategory: page.applicationCategory,
        operatingSystem: page.operatingSystem,
        softwareVersion: resource.version,
        dateModified: resource.updatedAt,
        inLanguage: resource.language,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" },
        screenshot: `${SITE_URL}${resource.image!.src}`,
        featureList: copy.features.map((feature) => feature.title),
        publisher: { "@id": orgId },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: copy.faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
      },
      organizationNode(locale),
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "MK Digital Systems", url: SITE_URL, publisher: { "@id": orgId } },
    ],
  };
}
