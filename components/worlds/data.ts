import type { ComponentProps } from "react";
import type { Locale } from "@/config/i18n";
import type { Link } from "@/config/navigation";
import { getContent } from "@/content/site";
import { getHomeCopy } from "@/content/home";
import { applicationsCopy, portfolioCopy } from "@/content/portfolio-copy";
import { briefTypes } from "@/content/brief";
import { serviceAreasCopy } from "@/content/cities";
import { freeResources, resourcesCopy } from "@/content/free-resources";
import { formatStartingPrice, getPricing, marketForLocale } from "@/content/pricing";
import { GOOGLE_PLAY_DEVELOPER_URL, products, type ProductId } from "@/content/products";
import { getProject, type ProjectId } from "@/content/projects";
import { getProjectCopy } from "@/content/project-copy";
import { getSolutionsCopy, solutionIds, solutionRoutes, solutionShowcase } from "@/content/solutions";
import { productPlates, productScenes, type Plate } from "@/content/home-visuals";
import { tour } from "./places";
import { projectLinks } from "@/lib/project-links";
import { contactConfig, whatsappInquiry } from "@/lib/contact-config";
import { siteLinks, socialLinks } from "@/lib/site-links";

type Href = ComponentProps<typeof Link>["href"];
const plate = (src: string, width: number, height: number): Plate => ({ src, width, height });
const wide = (src: string) => plate(src, 1600, 1000);
const still = (name: string) => plate(`/design/studio-${name}.webp`, 1800, 1080);

/** Real screens only, front plate last. */
const plates: Partial<Record<ProductId, Plate[]>> = {
  "mk-ops": [plate("/design/ops-overview.webp", 950, 868), plate("/design/ops-project.webp", 946, 876), plate("/design/ops-attendance.webp", 674, 344)],
  "mk-adisyon": [wide("/cases/adisyon-kitchen.webp"), plate("/design/adisyon-tables.webp", 852, 1524)],
  "mk-farm": [wide("/cases/farm-dashboard.webp"), plate("/cases/farm-animals-mobile.webp", 390, 844)],
  "aura-gunluk": ["calendar", "mood", "today"].map((name) => plate(`/hero/aura-${name}.webp`, 560, 1212)),
  "mavi-kadraj": [wide("/hero/mavi-kadraj-arsiv.webp"), plate("/hero/mavi-kadraj-photo.webp", 900, 601)],
  "mk-pati": productScenes["mk-pati"]!.plates,
  "mk-traceops": productScenes["mk-traceops"]!.plates,
  "mavi-kadraj-ile-ogreniyorum": productScenes["mavi-kadraj-ile-ogreniyorum"]!.plates,
};
const stills: Partial<Record<ProductId, Plate>> = {
  "mk-ops": still("story-ops"), "mk-adisyon": still("story-adisyon"), "mk-farm": still("story-farm"),
  "mk-resepsiyon": still("product-resepsiyon"), "aura-gunluk": still("product-aura"), "bebegimin-ilk-yili": still("product-bebegim"),
  namehub: still("product-namehub"), "mavi-kadraj": still("product-mavi-kadraj"), "kadraj-rotam": still("product-kadraj-rotam"),
  "mk-pati": still("product-pati"), "mk-traceops": still("product-traceops"), "mavi-kadraj-ile-ogreniyorum": still("product-ogreniyorum"),
};
/** The two product books use a few different ids; products without an entry here share theirs. */
const projectOf: Partial<Record<ProductId, ProjectId>> = { "mk-ops": "saha-santiye", "aura-gunluk": "aura", "mavi-kadraj": "mavi-kadraj-arsiv" };

/** Labels of the controls themselves; every sentence on the page comes from content/. */
const ui = {
  tr: { prev: "Önceki", next: "Sonraki", zoomIn: "Yakınlaş", zoomOut: "Uzaklaş", scenes: "Sahneler", others: "Ürünler", prices: "Fiyatlar", works: "Çalışmalar", founder: "Kurucu", process: "Süreç", questions: "Sorular", details: "Detayları inceleyin" },
  en: { prev: "Previous", next: "Next", zoomIn: "Zoom in", zoomOut: "Zoom out", scenes: "Scenes", others: "Products", prices: "Pricing", works: "Work", founder: "Founder", process: "Process", questions: "Questions", details: "See details" },
} satisfies Record<Locale, Record<string, string>>;

export function getWorldData(locale: Locale) {
  const c = getContent(locale);
  const home = getHomeCopy(locale);
  const solutions = getSolutionsCopy(locale);
  const pricing = c.pricing;
  const priced = marketForLocale(locale) !== null;
  const turkish = locale === "tr";
  return {
    locale,
    ui: ui[locale],
    places: getPlaces(locale),
    nav: c.nav,
    hero: { title: c.hero.title, accent: c.hero.accent, description: c.hero.description, primary: c.hero.primary, secondary: c.hero.secondary },
    // Product pages are Turkish; English shows the products that have English copy.
    products: products.flatMap((p) => {
      const project = getProject(projectOf[p.id] ?? p.id);
      if (!turkish && !project) return [];
      const copy = project && getProjectCopy(locale, project.id);
      const links = turkish ? p.links : projectLinks(project!, locale, c.work.linkLabels);
      const link = links[0];
      return [{
        id: p.id as string,
        name: turkish ? p.name : copy!.name ?? p.name,
        category: turkish ? p.category : copy!.industry,
        status: turkish ? (p.status as string) : project!.status ? c.work.statuses[project!.status] : "",
        summary: turkish ? p.summary : copy!.summary,
        features: turkish ? p.verifiedFeatures.slice(0, 5) : copy!.modules ?? [],
        link: link ? { label: link.label, url: link.url } : null,
        // Linked without prefetch: from one /[area] address the router wrongly guesses that
        // every other Turkish address (/tr/demolar …) is a product page too.
        href: (turkish ? { pathname: "/[area]", params: { area: p.id } } : { pathname: "/work", hash: project!.id }) as Href,
        story: project?.caseStudy
          ? { label: c.caseStudy.read, href: { pathname: "/work/[slug]", params: { slug: project.id } } as Href, headline: copy!.headline!, problem: copy!.problem!, solution: copy!.solution!, modules: copy!.modules! }
          : null,
        plates: plates[p.id] ?? (productPlates[p.id] ? [productPlates[p.id]!] : []),
        still: stills[p.id] ?? null,
      }];
    }),
    solutions: {
      ...home.solutions,
      explore: solutions.hub.explore,
      items: solutionIds.map((id) => {
        const project = getProject(solutionShowcase[id].home)!;
        const item = solutions.items[id];
        return {
          id, name: item.name, need: item.need, approach: item.approach, href: solutionRoutes[id] as Href,
          image: project.media!.src,
          work: { name: getProjectCopy(locale, project.id).name ?? project.name, href: { pathname: "/work", hash: project.id } as Href },
        };
      }),
    },
    works: {
      label: home.selectedWorks.label, title: home.selectedWorks.title, description: home.selectedWorks.description, all: c.work.all,
      portfolio: turkish ? { title: portfolioCopy.title, text: portfolioCopy.description } : null,
      apps: turkish ? { title: applicationsCopy.title, text: applicationsCopy.description, link: applicationsCopy.all, url: GOOGLE_PLAY_DEVELOPER_URL } : null,
      demos: turkish ? portfolioCopy.demos : null,
    },
    resources: {
      label: resourcesCopy[locale].label, title: `${resourcesCopy[locale].title}\n${resourcesCopy[locale].accent}`, description: resourcesCopy[locale].description, details: resourcesCopy[locale].details,
      items: freeResources.filter((r) => r.published && r.image && r.page).map((r) => ({ id: r.id, name: r.name, image: r.image!.src, href: r.page! as Href, category: r.category })),
    },
    founder: { ...home.founder, href: { pathname: "/work/[slug]", params: { slug: "saha-santiye" } } as Href },
    process: c.process,
    faq: home.faq,
    pricing: {
      title: pricing.title, disclaimer: pricing.disclaimer, cta: pricing.cta, all: pricing.viewAll, quote: priced ? null : pricing.quote,
      items: getPricing("TR").map((level) => ({
        id: level.id as string,
        value: priced ? level.startingPrice : 0,
        price: priced ? formatStartingPrice(level.startingPrice, level.currency, locale) : null,
        ...pricing.items[level.id],
        href: whatsappInquiry(pricing.inquiry.replace("{service}", pricing.items[level.id].title)),
      })),
    },
    cta: { ...home.finalCta, options: briefTypes.map((type) => ({ type, label: c.contact.types[type] })), whatsapp: c.contact.whatsapp },
    contact: { whatsapp: contactConfig.whatsappHref, email: contactConfig.email, emailHref: contactConfig.emailHref, phone: contactConfig.phoneDisplay, phoneHref: contactConfig.phoneHref },
    footer: {
      resources: resourcesCopy[locale].label,
      play: siteLinks,
      social: socialLinks.filter((link) => link.url).map((link) => ({ ...link, label: c.footer.socialProfile.replace("{platform}", link.name) })),
      areas: turkish ? serviceAreasCopy.label : null,
      privacy: c.footer.privacy, terms: c.footer.terms, copyright: `© ${new Date().getFullYear()} MK Digital Systems. ${c.footer.copyright}`,
    },
  };
}
/** Every stop of the tour with its name, in travel order. The map, the film and the search use this list. */
export function getPlaces(locale: Locale) {
  const label = ui[locale], nav = getContent(locale).nav;
  const names: Record<string, string> = { start: "MK Atlas", calismalar: label.works, cozumler: nav.solutions, surec: label.process, fiyatlar: label.prices, kaynaklar: resourcesCopy[locale].label, kurucu: label.founder, sorular: label.questions, iletisim: nav.contact };
  return tour.flatMap((id) => {
    if (names[id]) return [{ id, name: names[id] }];
    const product = products.find((p) => p.id === id)!;
    if (locale === "tr") return [{ id, name: product.name }];
    const project = getProject(projectOf[product.id] ?? product.id);
    return project ? [{ id, name: getProjectCopy(locale, project.id).name ?? product.name }] : [];
  });
}

export type WorldData = ReturnType<typeof getWorldData>;
export type WorldProduct = WorldData["products"][number];
