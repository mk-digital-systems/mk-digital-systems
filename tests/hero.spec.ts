import { existsSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import { locales } from "../config/i18n";
import { getContent } from "../content/site";
import { stageVisuals } from "../content/design-stage";
import { heroNeedSlides, heroRotation, heroSlideIds, heroSlides } from "../content/hero";

test("every hero slide has its images and copy in every locale", () => {
  expect(heroSlides.map((s) => s.id)).toEqual(heroRotation);
  for (const slide of heroSlides)
    for (const image of [...slide.screens, ...(slide.logo ? [slide.logo] : [])])
      expect(existsSync(join("public", image.src)), image.src).toBe(true);
  for (const { layers, devices } of Object.values(stageVisuals))
    for (const image of [...layers, devices.monitor, devices.laptop, ...(devices.phones ?? [])])
      if (image) expect(existsSync(join("public", image.src)), image.src).toBe(true);
  // Real project → real screen: no logos, posters or brand artwork as stage surfaces.
  for (const slide of heroSlides)
    for (const screen of slide.screens) expect(screen.src, slide.id).not.toMatch(/\/(gp|mk\d?|aira|mavikadraj|mkops)\.(jpe?g|png)$/);
  for (const locale of locales) {
    const hero = getContent(locale).hero;
    for (const id of heroSlideIds) expect(hero.categories[id]?.trim(), `${locale}/${id}`).toBeTruthy();
  }
});

test("the visitor controls the stage: chips, names, arrows and keys, and nothing moves on its own", async ({ page }) => {
  const copy = getContent("tr").hero;
  await page.goto("/tr", { waitUntil: "networkidle" });
  const stage = page.locator(".ds");
  const current = stage.locator('.ds-products button[aria-current="true"]');
  const names = stage.locator(".ds-products button");
  await expect(names).toHaveCount(heroRotation.length);
  const first = (await current.textContent())!;
  await page.waitForTimeout(1500);
  await expect(current).toHaveText(first);
  await page.getByRole("button", { name: copy.stage.next }).click();
  await expect(current).not.toHaveText(first);
  await page.getByRole("button", { name: copy.stage.prev }).click();
  await expect(current).toHaveText(first);
  await page.keyboard.press("ArrowRight");
  await expect(names.nth(1)).toHaveAttribute("aria-current", "true");

  for (const need of ["operations", "presence", "idea"] as const) {
    const chip = page.getByRole("button", { name: copy.needs[need] });
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(names).toHaveCount(heroNeedSlides[need].length);
    await expect(names.first()).toHaveAttribute("aria-current", "true");
  }
  // Pressing the active chip again returns to the full list.
  await page.getByRole("button", { name: copy.needs.idea }).click();
  await expect(names).toHaveCount(heroRotation.length);
});
