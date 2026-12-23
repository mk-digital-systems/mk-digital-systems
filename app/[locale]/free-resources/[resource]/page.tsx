import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { isResourcePageLocale, resourcePageBySlug, resourcePageLocales, resourcePages, resourcePageSlug } from "@/content/free-resource-pages";
import { resourcePageMetadata, resourcePageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/brand/JsonLd";
import { ResourceDetail } from "@/components/resources/ResourceDetail";

type Props = { params: Promise<{ locale: string; resource: string }> };

// Internal slugs are the English ones; config/i18n pathnames maps each to its Turkish URL.
// Unknown slugs are 404.
// Unknown slugs reach notFound() below and get the site's own 404 page.
export const dynamicParams = true;
export function generateStaticParams() {
  return resourcePageLocales.flatMap((locale) => resourcePages.map((page) => ({ locale, resource: resourcePageSlug(page) })));
}
function resolve(locale: string, resource: string) {
  const page = resourcePageBySlug(resource);
  if (!page || !isResourcePageLocale(locale)) notFound();
  return { locale, page };
}
export async function generateMetadata({ params }: Props) {
  const { locale, resource } = await params;
  const { locale: l, page } = resolve(locale, resource);
  return resourcePageMetadata(l, page.id);
}
export default async function ResourceRoute({ params }: Props) {
  const { locale: raw, resource } = await params;
  const { locale, page } = resolve(raw, resource);
  setRequestLocale(locale);
  return (
    <>
      <JsonLd data={resourcePageSchema(locale, page.id)} />
      <ResourceDetail page={page} locale={locale} />
    </>
  );
}
