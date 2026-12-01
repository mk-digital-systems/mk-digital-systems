import { setRequestLocale } from "next-intl/server";
import { FreeResources } from "@/components/resources/FreeResources";
import { JsonLd } from "@/components/brand/JsonLd";
import { resourcesCopy } from "@/content/free-resources";
import { validLocale } from "@/lib/seo";
import { resourcesAlternates, resourcesUrl, isIndexable, SITE_URL } from "@/lib/site-config";
import type { Metadata } from "next";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = validLocale((await params).locale);
  const copy = resourcesCopy[locale];
  const title = `${copy.label} | MK Digital Systems`;
  return {
    title, description: copy.description,
    alternates: { canonical: resourcesUrl(locale), languages: resourcesAlternates() },
    robots: { index: isIndexable, follow: isIndexable },
    openGraph: { title, description: copy.description, url: resourcesUrl(locale), type: "website", siteName: "MK Digital Systems", images: [{ url: `${SITE_URL}/free-resources/mk-puantaj-v1-1.webp`, width: 1280, height: 760, alt: "MK Puantaj" }] },
  };
}
export default async function ResourcesPage({ params }: Props) {
  const locale = validLocale((await params).locale);
  setRequestLocale(locale);
  return <><JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: resourcesCopy[locale].label, description: resourcesCopy[locale].description, url: resourcesUrl(locale), inLanguage: locale }} /><FreeResources locale={locale} /></>;
}
