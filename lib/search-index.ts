import type { ComponentProps } from "react";
import type { Locale } from "@/config/i18n";
import { getPathname, type Link } from "@/config/navigation";
import { getPlaces } from "@/components/worlds/data";
import { sections } from "@/components/worlds/places";
import { caseStudyIds, getCaseStudy } from "@/content/case-studies";
import { citySlug, readyCities, serviceAreasCopy } from "@/content/cities";
import { demos } from "@/content/demos";
import { freeResources, resourcesCopy } from "@/content/free-resources";
import { getHomeCopy } from "@/content/home";
import { products } from "@/content/products";
import { portfolioCopy } from "@/content/portfolio-copy";
import { getContent } from "@/content/site";
import { getSolutionsCopy, solutionIds, solutionRoutes } from "@/content/solutions";
import { designLabels } from "./design";
import type { SearchEntry } from "./search";

type Href = Parameters<typeof getPathname>[0]["href"] & ComponentProps<typeof Link>["href"];

/** Group names, and other words people type for the same thing. Everything else comes from content/. */
const extra = {
  tr: { product: "Ürün", section: "Bölüm", view: "Görünüm", service: "Hizmet", guide: "Ürün rehberi", study: "Proje hikâyesi", design: "görünüm görünümüne tasarım tema", words: { fiyatlar: "fiyatlandırma ücret paket teklif", sorular: "sık sorulan sorular sss", iletisim: "telefon whatsapp e-posta adres", surec: "çalışma sürecimiz", kurucu: "hakkında", calismalar: "projeler portföy", cozumler: "hizmetler" } },
  en: { product: "Product", section: "Section", view: "View", service: "Service", guide: "Product guide", study: "Case study", design: "view design theme", words: { fiyatlar: "prices price cost quote", sorular: "faq frequently asked", iletisim: "phone whatsapp email address", surec: "how we work", kurucu: "about", calismalar: "projects portfolio", cozumler: "services" } },
} as const satisfies Record<Locale, unknown>;

/** Everything the command palette can open, built from the content the pages themselves use. */
export function getSearchIndex(locale: Locale): SearchEntry[] {
  const c = getContent(locale), x = extra[locale], turkish = locale === "tr";
  const solutions = getSolutionsCopy(locale);
  const url = (href: unknown) => getPathname({ locale, href: href as Href });
  const page = (label: string, group: string, href: unknown, words?: string): SearchEntry => ({ kind: "page", label, group, to: url(href), words });
  const words: Record<string, string> = { ...x.words, kurucu: `${x.words.kurucu} ${getHomeCopy(locale).founder.name}` };
  return [
    ...getPlaces(locale).filter((p) => p.id !== "start").map((p): SearchEntry => ({ kind: "place", label: p.name, group: sections.has(p.id) ? x.section : x.product, to: p.id, words: words[p.id] })),
    ...(["obsidian", "architecture"] as const).map((id): SearchEntry => ({ kind: "design", label: `${designLabels[locale][id][0]} – ${designLabels[locale][id][1]}`, group: x.view, to: id, words: `${id === "obsidian" ? "kadraj" : "atlas"} ${x.design}` })),
    page(solutions.hub.label, c.nav.solutions, "/solutions"),
    ...solutionIds.map((id) => page(solutions.items[id].name, x.service, solutionRoutes[id], x.words.cozumler)),
    page(c.nav.work, c.nav.work, "/work"),
    ...caseStudyIds.flatMap((id) => { const copy = getCaseStudy(locale, id); return copy ? [page(copy.title, x.study, { pathname: "/work/[slug]", params: { slug: id } }, id.replace("-", " "))] : []; }),
    page(resourcesCopy[locale].label, resourcesCopy[locale].label, "/free-resources"),
    ...freeResources.filter((r) => r.published && r.page).map((r) => page(r.name, resourcesCopy[locale].label, r.page)),
    page(turkish ? portfolioCopy.demos.title : "Demos", "Demo", "/demos"),
    ...demos.map((d) => page(d[locale].title, "Demo", { pathname: "/demos/[slug]", params: { slug: d.slug } })),
    page(c.nav.contact, c.nav.contact, "/contact"),
    // Product guides and city pages are written in Turkish only.
    ...(turkish
      ? [
          ...products.flatMap((p) => [
            page(p.name, x.guide, { pathname: "/[area]", params: { area: p.id } }),
            ...p.topics.map((t) => page(t.title, p.name, { pathname: "/[area]/[topic]", params: { area: p.id, topic: t.slug } })),
          ]),
          page(serviceAreasCopy.label, serviceAreasCopy.label, "/service-areas"),
          ...readyCities().map((city) => page(city.name, serviceAreasCopy.label, { pathname: "/[area]", params: { area: citySlug(city.id) } }, "web tasarım")),
        ]
      : []),
    page(c.footer.privacy, "MK Digital Systems", "/legal/privacy"),
    page(c.footer.terms, "MK Digital Systems", "/legal/terms"),
  ];
}
