import { setRequestLocale } from "next-intl/server";
import { validLocale, pageMetadata, pageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/brand/JsonLd";
import { Home } from "@/components/home/Home";
import "@/components/home/landing.css";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  return pageMetadata(validLocale((await params).locale), "home");
}
/** The home page: what we do, how, and the work. MK Atlas and MK Kadraj have their own addresses. */
export default async function HomePage({ params }: Props) {
  const locale = validLocale((await params).locale);
  setRequestLocale(locale);
  return (
    <>
      <JsonLd data={pageSchema(locale, "home")} />
      <Home locale={locale} />
    </>
  );
}
