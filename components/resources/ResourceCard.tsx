import Image from "next/image";
import { Link } from "@/config/navigation";
import { Download, Monitor, Smartphone, WifiOff } from "lucide-react";
import type { Locale } from "@/config/i18n";
import { resourceCategories, resourcesCopy, type FreeResource } from "@/content/free-resources";
import styles from "./resources.module.css";

export function ResourceCard({ resource, locale }: { resource: FreeResource; locale: Locale }) {
  const copy = resourcesCopy[locale];
  const category = resourceCategories.find((entry) => entry.id === resource.category);
  return <article className={styles.card} aria-labelledby={`resource-${resource.id}`}>
    {resource.image && <figure className={styles.image}>
      <Image src={resource.image.src} alt={resource.image.alt[locale]} width={1280} height={760} />
      <figcaption>{copy.example}</figcaption>
    </figure>}
    <div className={styles.details}>
      <div className={styles.cardTop}><span>{category?.label[locale]}</span>{resource.free && <span className={styles.badge}>{copy.free}</span>}</div>
      <h2 id={`resource-${resource.id}`}>{resource.name}</h2>
      <p className={styles.description}>{resource.description[locale]}</p>
      <ul className={styles.features}>
        {resource.devices?.includes("desktop") && <li><Monitor size={17} aria-hidden />{copy.desktop}</li>}
        {resource.devices?.includes("mobileWeb") && <li><Smartphone size={17} aria-hidden />{copy.mobileWeb}</li>}
        {resource.offline && <li><WifiOff size={17} aria-hidden />{copy.offline}</li>}
      </ul>
      <dl className={styles.meta}>
        {resource.version && <div><dt>{copy.version}</dt><dd>{resource.version}</dd></div>}
        {resource.updatedAt && <div><dt>{copy.updated}</dt><dd><time dateTime={resource.updatedAt}>{new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(resource.updatedAt))}</time></dd></div>}
      </dl>
      <div className={styles.actions}>
        {resource.openUrl && <a className={styles.primary} href={resource.openUrl} hrefLang={resource.language}>{copy.open}</a>}
        {resource.downloads?.map((file) => <a key={file.url} className={styles.download} href={file.url} download={file.filename}><Download size={18} aria-hidden />{copy.download.replace("{format}", file.format)}</a>)}
      </div>
      {resource.page && (locale === "tr" || locale === "en") && <Link className={styles.more} href={resource.page}>{copy.details}</Link>}
      {resource.language === "tr" && locale !== "tr" && <p className={styles.note}>{resource.openUrl ? copy.language : copy.templateLanguage}</p>}
      {resource.offline && <p className={styles.note}>{copy.offlineNote}</p>}
    </div>
  </article>;
}
