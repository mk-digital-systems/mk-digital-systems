import Image from "next/image";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import type { Locale } from "@/config/i18n";
import { getPathname, Link } from "@/config/navigation";
import { getHomeCopy } from "@/content/home";
import { getLandingCopy, type HomeWorkId } from "@/content/home/landing";
import { formatStartingPrice, getPricing, marketForLocale, type PricingId } from "@/content/pricing";
import { products } from "@/content/products";
import { getProject, projectOfProduct } from "@/content/projects";
import { getContent } from "@/content/site";
import { getSolutionsCopy, solutionRoutes, type SolutionId } from "@/content/solutions";
import { contactConfig } from "@/lib/contact-config";
import { HomeAddress } from "./HomeAddress";
import { EntryLink } from "./entry/EntryLink";
import { SoundSwitch } from "./entry/SoundSwitch";
import { WhatWeDo, type Service } from "./WhatWeDo";

type Href = ComponentProps<typeof Link>["href"];
const lines = (text: string) => text.replace(/\n/g, " ");

const services: SolutionId[] = ["custom", "web", "mobile", "business"];
const screens: Record<SolutionId, Service["image"]> = {
  custom: { src: "/home/mk-ops.webp", look: "is-screen" },
  web: { src: "/home/davet-bahce.webp", look: "" },
  mobile: { src: "/work/bebegimin-ilk-yili.webp", look: "is-phone" },
  business: { src: "/design/ops-attendance.webp", look: "is-screen" },
};
/** Night to dawn: the colours of the opening photo, one per step. */
const dawn = ["#15264d", "#2b4583", "#6a5a8f", "#e58a5a", "#ffc27a"];
const prices: PricingId[] = ["corporate_web", "mobile_app", "management_panel", "custom_software"];

/** Where a work opens. Product pages are written in Turkish; English opens the English record. */
function workHref(locale: Locale, id: HomeWorkId): Href | string {
  if (id === "aksamsefasi") return "https://dugun-balo.vercel.app";
  if (id === "anlati") return "https://www.anlati.com.tr";
  if (id === "mavi-kadraj") return "https://www.mavikadraj.com.tr";
  if (locale === "tr") return { pathname: "/[area]", params: { area: id } };
  if (id === "bebegimin-ilk-yili") return getProject(id)!.links[0].url;
  return id === "mk-ops" ? { pathname: "/work/[slug]", params: { slug: "saha-santiye" } } : { pathname: "/work", hash: id };
}
function WorkLink({ to, className, children }: { to: Href | string; className?: string; children: ReactNode }) {
  return typeof to === "string"
    ? <a className={className} href={to} target="_blank" rel="noopener noreferrer">{children}</a>
    // Without prefetch: from one /[area] address the router wrongly guesses that every Turkish address is a product page.
    : <Link className={className} href={to} prefetch={false}>{children}</Link>;
}

/** Places that lived on the old home page and are not on this one: their new addresses. */
function movedPlaces(locale: Locale): Record<string, string> {
  const url = (href: unknown) => getPathname({ locale, href: href as Parameters<typeof getPathname>[0]["href"] });
  const here = new Set<string>(Object.keys(getLandingCopy(locale).works.items));
  return {
    kaynaklar: url("/free-resources"),
    kurucu: `${url("/kadraj")}#kurucu`,
    ...Object.fromEntries(products.filter((p) => !here.has(p.id)).flatMap((p) => {
      if (locale === "tr") return [[p.id, url({ pathname: "/[area]", params: { area: p.id } })]];
      const project = projectOfProduct(p.id);
      return project ? [[p.id, url("/work") + (project.unlisted ? "" : `#${project.id}`)]] : [];
    })),
  };
}

export function Home({ locale }: { locale: Locale }) {
  const c = getContent(locale), t = getLandingCopy(locale), home = getHomeCopy(locale), solutions = getSolutionsCopy(locale);
  const work = t.works.items;
  const priced = marketForLocale(locale) !== null;
  const levels = getPricing("TR");
  const whatsapp = { href: contactConfig.whatsappHref, target: "_blank", rel: "noopener noreferrer" };
  return (
    <div className="hm">
      <HomeAddress locale={locale} moved={movedPlaces(locale)} />

      <section className="hm-hero" id="start">
        <Image src="/hero/mavi-kadraj-photo.webp" alt="" fill sizes="100vw" preload />
        <div>
          <h1><span>{t.hero.title[0]}</span> <span>{t.hero.title[1]}</span></h1>
          <div className="hm-low">
            <div>
              <p className="hm-lead">{t.hero.description}</p>
              <div className="hm-act">
                <a className="hm-btn" {...whatsapp}>{c.contact.whatsapp}</a>
                <a className="hm-link" href="#calismalar">{t.hero.works}</a>
              </div>
            </div>
            <div className="hm-invite">
              <p>{t.hero.invite}</p>
              <SoundSwitch label={t.hero.sound} />
              <div>
                {/* Without prefetch: nothing of Atlas and Kadraj is loaded before the visitor asks for it. */}
                <EntryLink to="architecture" locale={locale}><Image src="/home/atlas.webp" alt="" fill sizes="210px" /><span>{t.hero.atlas}</span></EntryLink>
                <EntryLink to="obsidian" locale={locale}><Image src="/hero/mavi-kadraj-photo.webp" alt="" fill sizes="210px" /><span>{t.hero.kadraj}</span></EntryLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hm-what hm-pad" id="cozumler" aria-labelledby="hm-what">
        <div className="hm-head"><h2 id="hm-what">{t.what.title}</h2><p>{home.solutions.description}</p></div>
        <WhatWeDo label={t.what.tabs} items={services.map((id) => ({ id, name: solutions.items[id].name, need: solutions.items[id].need, approach: solutions.items[id].approach, link: t.what.items[id], href: solutionRoutes[id], image: screens[id] }))} />
      </section>

      <section className="hm-how hm-pad" id="surec" aria-labelledby="hm-how">
        <div className="hm-head"><h2 id="hm-how">{t.how.title}</h2><p>{lines(c.process.title)}</p></div>
        <ol>
          {c.process.steps.map((step, i) => (
            <li key={step.title} style={{ "--i": i, "--c": dawn[i], "--t": i > 2 ? "#1d0f00" : "#fff" } as CSSProperties}><h3>{step.title}</h3><p>{step.description}</p></li>
          ))}
        </ol>
      </section>

      <section className="hm-rules" id="disiplin" aria-labelledby="hm-rules">
        <div><h2 id="hm-rules">{t.rules.title}</h2><p>{t.rules.text}</p></div>
        <dl>{t.rules.items.map((rule) => <div key={rule.name}><dt>{rule.name}</dt><dd>{rule.text}</dd></div>)}</dl>
      </section>

      <section className="hm-works" id="calismalar" aria-labelledby="hm-works">
        <div className="hm-head"><h2 id="hm-works">{t.works.title}</h2><p className="hm-act"><Link className="hm-link" href="/work">{c.work.all}</Link><Link className="hm-link" href="/demos">{t.works.demos}</Link></p></div>
        <div className="hm-split">
          <article className="hm-ops" id="mk-ops">
            <div><h3>{work["mk-ops"].name}</h3><p>{work["mk-ops"].text}</p><WorkLink className="hm-link" to={workHref(locale, "mk-ops")}>{work["mk-ops"].link}</WorkLink></div>
            <Image src="/home/mk-ops.webp" alt={work["mk-ops"].alt} width={1184} height={796} sizes="(max-width: 820px) 620px, 900px" />
          </article>
          <article className="hm-venue" id="aksamsefasi">
            <Image src="/home/aksamsefasi.webp" alt={work.aksamsefasi.alt} fill sizes="(max-width: 820px) 100vw, 60vw" />
            <div><h3>{work.aksamsefasi.name}</h3><p>{work.aksamsefasi.text}</p><WorkLink className="hm-link" to={workHref(locale, "aksamsefasi")}>{work.aksamsefasi.link}</WorkLink></div>
          </article>
        </div>
        <article className="hm-photo" id="mavi-kadraj">
          <div><h3>{work["mavi-kadraj"].name}</h3><p>{work["mavi-kadraj"].text}</p><WorkLink className="hm-link" to={workHref(locale, "mavi-kadraj")}>{work["mavi-kadraj"].link}</WorkLink></div>
          <span><Image src="/home/mavi-kadraj.webp" alt={work["mavi-kadraj"].alt} fill sizes="(max-width: 820px) 100vw, 60vw" /></span>
        </article>
        <div className="hm-trio">
          {([["bebegimin-ilk-yili", "/work/bebegimin-ilk-yili.webp"], ["anlati", "/home/anlati.webp"], ["mk-resepsiyon", "/work/mk-resepsiyon.webp"]] as const).map(([id, src]) => (
            <article key={id} id={id}>
              <div><h3>{work[id].name}</h3><p>{work[id].text}</p><WorkLink className="hm-link" to={workHref(locale, id)}>{work[id].link}</WorkLink></div>
              <span><Image src={src} alt={work[id].alt} fill sizes={id === "bebegimin-ilk-yili" ? "210px" : "(max-width: 820px) 100vw, 33vw"} /></span>
            </article>
          ))}
        </div>
      </section>

      <section className="hm-prices hm-pad" id="fiyatlar" aria-labelledby="hm-prices">
        <div className="hm-head"><h2 id="hm-prices">{t.prices.title}</h2><p>{c.pricing.disclaimer}</p></div>
        {priced && (
          <ul>
            {prices.map((id) => { const level = levels.find((l) => l.id === id)!; return <li key={id}>{c.pricing.items[id].title}<b>{formatStartingPrice(level.startingPrice, level.currency, locale)}</b></li>; })}
          </ul>
        )}
        <Link className="hm-link" href={{ pathname: "/solutions", hash: "pricing" }}>{lines(c.pricing.viewAll)}</Link>
      </section>

      <section className="hm-faq hm-pad" id="sorular" aria-labelledby="hm-faq">
        <div><h2 id="hm-faq">{lines(home.faq.title)}</h2><Link className="hm-link" href="/free-resources">{t.free}</Link></div>
        <div>{home.faq.items.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>
      </section>

      <section className="hm-end hm-pad" id="iletisim" aria-labelledby="hm-end">
        <h2 id="hm-end">{lines(home.finalCta.title)}</h2>
        <p>{home.finalCta.text}</p>
        <div className="hm-act">
          <a className="hm-btn" {...whatsapp}>{c.contact.whatsapp}</a>
          <Link className="hm-link" href="/contact">{home.finalCta.primary}</Link>
          <a className="hm-link" href={contactConfig.emailHref}>{contactConfig.email}</a>
        </div>
      </section>
    </div>
  );
}
