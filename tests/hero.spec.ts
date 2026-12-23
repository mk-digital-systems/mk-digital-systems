import { existsSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import { locales } from "../config/i18n";
import { getContent } from "../content/site";
import { heroRotation, heroSlideIds, heroSlides } from "../content/hero";
import { getWorldData } from "../components/worlds/data";

test("every home picture exists, and every product has its copy in every locale", () => {
  expect(heroSlides.map((s) => s.id)).toEqual(heroRotation);
  for (const locale of locales) {
    const data = getWorldData(locale);
    for (const p of data.products) {
      for (const image of [...p.plates, ...(p.still ? [p.still] : [])]) expect(existsSync(join("public", image.src)), image.src).toBe(true);
      expect(p.name && p.category && p.summary, `${locale}/${p.id}`).toBeTruthy();
    }
    for (const item of data.solutions.items) expect(existsSync(join("public", item.image)), item.image).toBe(true);
    for (const id of heroSlideIds) expect(getContent(locale).hero.categories[id]?.trim(), `${locale}/${id}`).toBeTruthy();
  }
  expect(getWorldData("tr").products).toHaveLength(12);
  expect(getWorldData("en").products).toHaveLength(10);
});
