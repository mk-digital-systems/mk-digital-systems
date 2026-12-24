import { locales, type Locale } from "@/config/i18n";
import { getSearchIndex } from "@/lib/search-index";

/** Built once per language and fetched when the search is first opened, so no page carries it. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
  return Response.json(getSearchIndex((await params).locale as Locale));
}
