import { setRequestLocale } from "next-intl/server";
import { validLocale, pageMetadata, pageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/brand/JsonLd";
import { getWorldData } from "@/components/worlds/data";
import { Worlds } from "@/components/worlds/Worlds";
import "@/components/worlds/worlds.css";
import "@/components/worlds/atlas.css";
import "@/components/worlds/kadraj.css";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  return pageMetadata(validLocale((await params).locale), "home");
}
/** The home page: MK Atlas (a map) and MK Kadraj (a film) on one content base. */
export default async function HomePage({ params }: Props) {
  const locale = validLocale((await params).locale);
  setRequestLocale(locale);
  return (
    <>
      <JsonLd data={pageSchema(locale, "home")} />
      <Worlds data={getWorldData(locale)} />
    </>
  );
}
