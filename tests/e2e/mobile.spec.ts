import { expect, test } from "@playwright/test";

test("mobile: menu, tanpa overflow horizontal, villa dapat dijelajahi", async ({ page }) => {
  for (const r of ["/", "/estate/masterplan", "/residences/private-villa", "/gallery", "/contact"]) {
    await page.goto(r);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, r).toBeLessThanOrEqual(0);
  }
  await page.goto("/");
  await page.getByRole("button", { name: "Buka menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu navigasi" });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await page.getByRole("button", { name: "Buka menu" }).click();
  await menu.getByRole("link", { name: "Masterplan" }).click();
  await expect(page).toHaveURL(/\/estate\/masterplan/);

  await page.goto("/residences/private-villa?lantai=1#jelajah");
  await page.getByRole("navigation", { name: "Direktori ruang" }).getByRole("button", { name: /Dapur Bersih/ }).tap();
  await expect(page.getByRole("heading", { name: "Dapur Bersih", level: 3 })).toBeVisible();
});
