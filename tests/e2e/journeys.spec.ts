import { expect, test, type Page } from "@playwright/test";

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  return errors;
}

test.describe("desktop", () => {
  test.skip(({ isMobile }) => !!isMobile);

  test("semua rute utama memuat tanpa error", async ({ page }) => {
    const errors = trackErrors(page);
    const routes = [
      "/", "/estate", "/estate/masterplan", "/estate/amenities", "/estate/districts/villa-enclave", "/residences",
      "/residences/villas", "/residences/townhouses", "/residences/apartments", "/residences/private-villa",
      "/residences/garden-townhouse", "/residences/private-villa/explore", "/lifestyle", "/gallery", "/story", "/faq",
      "/contact", "/privacy",
    ];
    for (const r of routes) {
      const res = await page.goto(r);
      expect(res?.status(), r).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
    }
    expect((await page.goto("/tidak-ada"))?.status()).toBe(404);
    expect(errors.filter((e) => !e.includes("404"))).toEqual([]);
  });

  test("Journey 1: beranda → masterplan → distrik → villa", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Jelajahi Kawasan" }).click();
    await expect(page).toHaveURL(/\/estate\/masterplan/);
    await page.getByRole("navigation", { name: "Daftar distrik" }).getByRole("button", { name: /Villa Enclave/ }).click();
    await expect(page.getByRole("heading", { name: "Villa Enclave", level: 2 })).toBeVisible();
    await expect(page).toHaveURL(/distrik=villa-enclave/);
    await page.keyboard.press("Escape");
    await expect(page.getByText("Pilih sebuah distrik")).toBeVisible();
    await page.getByRole("navigation", { name: "Daftar distrik" }).getByRole("button", { name: /Villa Enclave/ }).click();
    await page.getByRole("link", { name: "Lihat Private Villa" }).click();
    await expect(page).toHaveURL(/\/residences\/private-villa/);
    await expect(page.getByRole("heading", { name: "Private Villa", level: 1 })).toBeVisible();
  });

  test("masterplan: layer, filter kategori, dan mode 3D", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/estate/masterplan");
    await page.getByRole("checkbox", { name: "Jalan" }).uncheck();
    await page.getByRole("button", { name: /Hunian townhouse/ }).click();
    await expect(page.getByRole("navigation", { name: "Daftar distrik" }).getByRole("button")).toHaveCount(1);
    await page.getByRole("radio", { name: /Kawasan 3D/ }).click();
    await expect(page).toHaveURL(/mode=3d/);
    await expect(page.locator("canvas")).toBeVisible();
    await expect(page.getByRole("status")).toHaveCount(0, { timeout: 30_000 });
    expect(errors).toEqual([]);
  });

  test("Journey 2: villa 3D → lantai 2 → pilih ruang → denah tersinkron", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/residences/private-villa#jelajah");
    await expect(page.locator("#jelajah canvas")).toBeVisible();
    await page.getByRole("radio", { name: "Lantai 2" }).click();
    await expect(page).toHaveURL(/lantai=2/);
    await expect(page.getByRole("tab", { name: "Lantai 2" })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("navigation", { name: "Direktori ruang" }).getByRole("button", { name: /Kamar Utama/ }).click();
    await expect(page).toHaveURL(/ruang=FF-PRIMARY-BEDROOM/);
    await expect(page.getByRole("heading", { name: "Kamar Utama", level: 3 })).toBeVisible();
    await expect(page.locator('#plan-panel [data-room-id="FF-PRIMARY-BEDROOM"]')).toHaveAttribute("aria-pressed", "true");
    // pilih dari denah 2D di lantai lain
    await page.getByRole("tab", { name: "Lantai 1" }).click();
    await page.locator('#plan-panel [data-room-id="GF-DINING"]').click();
    await expect(page).toHaveURL(/lantai=1&ruang=GF-DINING/);
    await expect(page.getByRole("radio", { name: "Lantai 1" })).toHaveAttribute("aria-checked", "true");
    // kontrol lain
    await page.getByRole("button", { name: "Reset tampilan", exact: true }).click();
    await expect(page.getByRole("radio", { name: "Rumah utuh" })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("button", { name: /^Potongan/ }).click();
    await expect(page.getByRole("button", { name: /^Potongan/ })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Cahaya Senja" }).click();
    await page.getByRole("button", { name: "Kamera: Depan" }).click();
    // lightbox blueprint
    await page.getByRole("button", { name: "Lihat blueprint asli" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect.poll(() => page.getByRole("dialog").locator("img").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("fallback tanpa WebGL tetap memberi akses ke ruang & denah", async ({ page }) => {
    await page.goto("/residences/private-villa?webgl=0#jelajah");
    await expect(page.getByText("3D tidak tersedia di perangkat ini")).toBeVisible();
    await expect(page.locator("#jelajah canvas")).toHaveCount(0);
    await page.getByRole("navigation", { name: "Direktori ruang" }).getByRole("button", { name: /Ruang Ibadah/ }).click();
    await expect(page.locator('#plan-panel [data-room-id="FF-PRAYER-ROOM"]')).toHaveAttribute("aria-pressed", "true");
    await page.goto("/estate/masterplan?webgl=0");
    await expect(page.getByRole("radio", { name: /Kawasan 3D/ })).toBeDisabled();
  });

  test("Journey 4: formulir minat invalid → valid, jujur tentang mode demo", async ({ page }) => {
    await page.goto("/contact?minat=townhouse");
    await expect(page.locator("#interest")).toHaveValue("townhouse");
    await page.getByRole("button", { name: /Kirim minat/ }).click();
    await expect(page.getByText("Nama minimal 2 karakter.")).toBeVisible();
    await expect(page.locator("#name")).toBeFocused();
    await page.locator("#name").fill("Penguji");
    await page.locator("#whatsapp").fill("+62 811 0000 000");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Kirim minat/ }).click();
    await expect(page.getByText("Demo: formulir belum terhubung ke tim proyek.")).toBeVisible();
  });

  test("API menolak input tidak valid di server", async ({ request }) => {
    const bad = await request.post("/api/inquiry", { data: { name: "A" } });
    expect(bad.status()).toBe(422);
    const ok = await request.post("/api/inquiry", {
      data: { name: "Penguji", email: "uji@example.test", whatsapp: "", interest: "villa", message: "", consent: true, website: "" },
    });
    expect(ok.status()).toBe(202);
    expect(await ok.json()).toMatchObject({ delivered: false, mode: "demo" });
  });

  test("galeri: filter dan lightbox dengan keyboard", async ({ page }) => {
    await page.goto("/gallery");
    await page.getByRole("radio", { name: /Interior/ }).click();
    await expect(page.locator("main ul li button")).toHaveCount(2);
    await page.locator("main ul li button").first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("1 / 2")).toBeVisible();
    await expect.poll(() => dialog.locator("img").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByText("2 / 2")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("reduced motion: animasi lingkungan dinonaktifkan", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/residences/private-villa#jelajah");
    await expect(page.getByRole("button", { name: /Animasi dimatikan/ })).toBeDisabled();
    await ctx.close();
  });
});
