import { getLocale } from "next-intl/server";
import { getContent } from "@/content/site";
import { Link } from "@/config/navigation";
import type { Locale } from "@/config/i18n";
import { Arrow } from "@/components/brand/Arrow";
import { RestoreDesign } from "@/components/design/RestoreDesign";
export default async function NotFound() {
  const c = getContent((await getLocale()) as Locale);
  return (
    <section className="page-intro not-found wrap">
      <RestoreDesign />
      <title>{`${c.notFound.title} | MK Digital Systems`}</title>
      <p className="eyebrow">404</p>
      <h1>{c.notFound.title}</h1>
      <div className="not-found-next">
        <p className="intro-description">{c.notFound.description}</p>
        <Link className="button" href="/">
          {c.notFound.back}
          <Arrow />
        </Link>
      </div>
    </section>
  );
}
