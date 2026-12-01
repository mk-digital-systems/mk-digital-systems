import Image from "next/image";
import { CircleCheck, Download } from "lucide-react";
import { Link } from "@/config/navigation";
import { freeResources } from "@/content/free-resources";
import { resourcePages, type ResourcePage, type ResourcePageLocale } from "@/content/free-resource-pages";
import { Arrow } from "@/components/brand/Arrow";
import styles from "./detail.module.css";

const ui = {
  tr: {
    home: "Ana sayfa", catalogue: "Ücretsiz Kaynaklar", breadcrumb: "Sayfa konumu",
    open: "Uygulamayı Aç", download: "{format} Olarak İndir", free: "Ücretsiz · Üyelik yok", version: "Sürüm",
    example: "Uygulamanın gerçek ekranı", ready: "Hemen kullanmaya başlayın",
    readyText: "Kurulum ya da kayıt gerekmez; aracı açın ve çalışmaya başlayın.",
    more: "Diğer ücretsiz kaynaklar", all: "Tüm ücretsiz kaynaklar",
  },
  en: {
    home: "Home", catalogue: "Free Resources", breadcrumb: "Breadcrumb",
    open: "Open Application", download: "Download {format}", free: "Free · No sign-up", version: "Version",
    example: "The application's real screen", ready: "Start using it now",
    readyText: "No installation or account needed; open the tool and get started. The interface is in Turkish.",
    more: "More free resources", all: "All free resources",
  },
} as const;

export function ResourceDetail({ page, locale }: { page: ResourcePage; locale: ResourcePageLocale }) {
  const t = ui[locale];
  const copy = page.copy[locale];
  const resource = freeResources.find((entry) => entry.id === page.resourceId)!;
  const others = resourcePages.filter((entry) => entry.id !== page.id);
  const actions = (
    <div className={styles.actions}>
      <a className={styles.primary} href={resource.openUrl} hrefLang={resource.language}>{t.open}<Arrow /></a>
      {resource.downloads?.map((file) => (
        <a key={file.url} className={styles.secondary} href={file.url} download={file.filename}>
          <Download size={18} aria-hidden />{t.download.replace("{format}", file.format)}
        </a>
      ))}
    </div>
  );
  return (
    <article className={`${styles.page} wrap`}>
      <nav aria-label={t.breadcrumb} className={styles.breadcrumb}>
        <ol>
          <li><Link href="/">{t.home}</Link></li>
          <li><Link href="/free-resources">{t.catalogue}</Link></li>
          <li aria-current="page">{resource.name}</li>
        </ol>
      </nav>
      <header className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p className={styles.lead}>{copy.lead}</p>
          <ul className={styles.highlights}>
            {copy.highlights.map((item) => <li key={item}><CircleCheck size={18} aria-hidden />{item}</li>)}
          </ul>
          {actions}
          <p className={styles.meta}>{t.free}{resource.version ? ` · ${t.version} ${resource.version}` : ""}</p>
        </div>
        {resource.image && (
          <figure className={styles.shot}>
            <Image src={resource.image.src} alt={resource.image.alt[locale]} width={1280} height={760} priority sizes="(max-width: 900px) 100vw, 50vw" />
            <figcaption>{t.example}</figcaption>
          </figure>
        )}
      </header>

      <section className={`${styles.section} ${styles.intro}`} aria-labelledby="intro">
        <h2 id="intro">{copy.intro.title}</h2>
        {copy.intro.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </section>


      <section className={styles.section} aria-labelledby="features">
        <h2 id="features">{copy.featuresTitle}</h2>
        <div className={styles.features}>
          {copy.features.map((feature) => (
            <div key={feature.title} className={styles.feature}>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${styles.section} ${styles.split}`}>
        <div>
          <h2>{copy.stepsTitle}</h2>
          <ol className={styles.steps}>{copy.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </div>
        <div>
          <h2>{copy.usesTitle}</h2>
          <ul className={styles.uses}>{copy.uses.map((use) => <li key={use}>{use}</li>)}</ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="faq">
        <h2 id="faq">{copy.faqTitle}</h2>
        <div className={styles.faq}>
          {copy.faq.map((item) => (
            <div key={item.q} className={styles.question}>
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.cta}>
        <h2>{t.ready}</h2>
        <p>{t.readyText}</p>
        {actions}
      </section>

      <nav className={styles.section} aria-labelledby="more">
        <h2 id="more">{t.more}</h2>
        <ul className={styles.related}>
          {others.map((entry) => {
            const other = freeResources.find((item) => item.id === entry.resourceId)!;
            return (
              <li key={entry.id}>
                <Link href={entry.route}>
                  <strong>{entry.copy[locale].title}</strong>
                  <span>{other.description[locale]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link className={styles.all} href="/free-resources">{t.all}<Arrow /></Link>
      </nav>
    </article>
  );
}
