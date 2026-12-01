"use client";
import { useState } from "react";
import { PackagePlus, FolderOpen } from "lucide-react";
import type { Locale } from "@/config/i18n";
import { freeResources, resourceCategories, resourcesCopy } from "@/content/free-resources";
import { ResourceCard } from "./ResourceCard";
import styles from "./resources.module.css";

export function FreeResources({ locale }: { locale: Locale }) {
  const [category, setCategory] = useState("all");
  const copy = resourcesCopy[locale];
  const resources = freeResources.filter((resource) => resource.published && (category === "all" || resource.category === category));
  return <div className={`${styles.page} wrap`}>
    <header className={styles.hero}>
      <p className={styles.eyebrow}>MK DIGITAL SYSTEMS / {copy.label}</p>
      <h1>{copy.title}</h1>
      <p className={styles.accent}>{copy.accent}</p>
      <p className={styles.lead}>{copy.description}</p>
    </header>
    <div className={styles.filters} role="group" aria-label={copy.filter}>
      {[{ id: "all", label: copy.all }, ...resourceCategories.map((entry) => ({ id: entry.id, label: entry.label[locale] }))].map((entry) =>
        <button key={entry.id} type="button" aria-pressed={category === entry.id} aria-controls="resource-results" onClick={() => setCategory(entry.id)}>{entry.label}</button>)}
    </div>
    <section id="resource-results" className={styles.results} aria-live="polite" aria-label={copy.label}>
      {resources.map((resource) => <ResourceCard key={resource.id} resource={resource} locale={locale} />)}
      {!resources.length && <div className={styles.empty}><FolderOpen size={32} aria-hidden /><h2>{copy.empty}</h2><p>{copy.emptyText}</p></div>}
    </section>
    <aside className={styles.upcoming}><PackagePlus size={32} aria-hidden /><h2>{copy.upcoming}</h2><p>{copy.upcomingText}</p></aside>
    <p className={styles.motto}>{copy.motto}</p>
  </div>;
}
