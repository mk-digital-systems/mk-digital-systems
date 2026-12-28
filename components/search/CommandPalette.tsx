"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Locale } from "@/config/i18n";
import { requestDesign, useDesign } from "@/components/design/useDesign";
import { GO_EVENT, designForPath, type DesignId } from "@/lib/design";
import { search, type SearchEntry } from "@/lib/search";
import "./search.css";

const labels: Record<Locale, Record<"open" | "field" | "hint" | "none" | "close" | "results", string>> = {
  tr: { open: "Ara", field: "Ürün, bölüm veya sayfa ara", hint: "Örneğin: MK OPS’u aç, fiyatları incele, Kadraj görünümüne geç", none: "Sonuç yok. Daha kısa bir kelime deneyin.", close: "Kapat", results: "Sonuçlar" },
  en: { open: "Search", field: "Search products, sections or pages", hint: "For example: open MK OPS, show pricing, switch to Kadraj", none: "No results. Try a shorter word.", close: "Close", results: "Results" },
};
const Glass = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>;

/** Ctrl+K / Cmd+K: opens any product, section or page without leaving the current design. */
export function CommandPalette({ locale }: { locale: Locale }) {
  const copy = labels[locale];
  const router = useRouter();
  const path = usePathname();
  const shown = useDesign();
  // The home page is neither Atlas nor Kadraj: both can be opened from there.
  const design = designForPath(path) && !path.split("/")[2] ? null : shown;
  const [entries, setEntries] = useState<SearchEntry[]>([]);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const asked = useRef("");
  const results = useMemo(() => search(entries.filter((e) => e.to !== design), query), [entries, query, design]);

  const load = useCallback(() => {
    if (asked.current === locale) return;
    asked.current = locale;
    fetch(`/api/search/${locale}`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setEntries).catch(() => { asked.current = ""; });
  }, [locale]);
  const show = useCallback(() => {
    if (dialog.current?.open) return;
    load();
    setQuery("");
    setAt(0);
    setOpen(true);
    dialog.current?.showModal();
  }, [load]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      e.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else show();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [show]);
  useEffect(() => { list.current?.children[at]?.scrollIntoView({ block: "nearest" }); }, [at]);

  const pick = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    dialog.current?.close();
    if (entry.kind === "design") return requestDesign(entry.to as DesignId);
    if (entry.kind === "page") return router.push(entry.to);
    // The home page, Atlas and Kadraj go there themselves; from any other page the address does it.
    if (window.dispatchEvent(new CustomEvent(GO_EVENT, { detail: entry.to, cancelable: true }))) router.push(`/${locale}#${entry.to}`);
  };

  return (
    <>
      <button type="button" className="search-open" aria-label={copy.open} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" title={`${copy.open} (Ctrl K)`} onClick={show} onPointerEnter={load} onFocus={load}>
        <Glass />
      </button>
      <dialog ref={dialog} className="search" aria-label={copy.field} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {open && (
          <div className="search-box">
            <div className="search-field">
              <Glass />
              <input
                type="text" role="combobox" autoFocus autoComplete="off" spellCheck={false} enterKeyHint="go"
                aria-label={copy.field} placeholder={copy.field} aria-expanded={results.length > 0} aria-controls="search-results" aria-autocomplete="list"
                aria-activedescendant={results[at] ? `search-${at}` : undefined}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setAt(0); }}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return;
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    if (results.length) setAt((at + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
                  } else if (e.key === "Enter") { e.preventDefault(); pick(results[at]); }
                }}
              />
              <button type="button" className="search-close" onClick={() => dialog.current?.close()}>{copy.close}</button>
            </div>
            <ul ref={list} id="search-results" role="listbox" aria-label={copy.results}>
              {results.map((entry, i) => (
                <li key={entry.kind + entry.to} id={`search-${i}`} role="option" aria-selected={i === at} onPointerMove={() => { if (i !== at) setAt(i); }} onClick={() => pick(entry)}>
                  <span>{entry.label}</span><small>{entry.group}</small>
                </li>
              ))}
            </ul>
            <p className="search-hint" role="status">{entries.length > 0 && results.length === 0 ? copy.none : copy.hint}</p>
          </div>
        )}
      </dialog>
    </>
  );
}
