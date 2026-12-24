/** One thing the command palette can open. */
export type SearchEntry = { kind: "place" | "page" | "design"; label: string; group: string; /** Stop id, address or design id. */ to: string; words?: string };

/** "İletişim’e" and "iletisim" become the same words: no accents, no capitals, no suffix after an apostrophe. */
export function fold(text: string) {
  return text
    .toLocaleLowerCase("tr")
    .replace(/(\p{L})['’]\p{L}{1,4}(?=\s|$)/gu, "$1")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}
/** Command words that say nothing about the target: "MK OPS’u aç", "show pricing". */
const filler = new Set("ac git gec don goster incele bul ara bak gor open go to show the see view switch back find".split(" "));

/** 3 = same word, 2 = one starts with the other (endings included), 0 = no match. */
function near(word: string, typed: string) {
  if (word === typed) return 3;
  if (word.startsWith(typed)) return 2;
  if (word.length >= 3 && typed.startsWith(word) && typed.length - word.length <= 6) return 2;
  let same = 0;
  while (same < word.length && word[same] === typed[same]) same++;
  return same >= 5 && typed.length - same <= 3 && word.length - same <= 3 ? 1 : 0;
}

export function search(entries: SearchEntry[], query: string, limit = 9): SearchEntry[] {
  const all = fold(query);
  const typed = all.filter((word) => !filler.has(word));
  const wanted = typed.length ? typed : all;
  if (!wanted.length) return entries.filter((e) => e.kind !== "page");
  return entries
    .flatMap((entry, order) => {
      const label = fold(entry.label), other = fold(`${entry.words ?? ""} ${entry.group}`);
      let score = 0;
      for (const word of wanted) {
        const best = Math.max(0, ...label.map((l) => near(l, word) * 2), ...other.map((o) => near(o, word)));
        if (!best) return [];
        score += best;
      }
      // Whole names first, then short ones; sections and products before their detail pages.
      if (label.length === wanted.length) score += 3;
      if (near(label[0], wanted[0])) score += 1;
      if (entry.kind !== "page") score += 2;
      // "switch to Kadraj": the verb decides between the view and the products of that name.
      if (entry.kind === "design" && all.some((word) => filler.has(word) && label.includes(word))) score += 6;
      return [{ entry, score, order }];
    })
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((hit) => hit.entry);
}
