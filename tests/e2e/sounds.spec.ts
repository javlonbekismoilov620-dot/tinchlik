import { expect, test } from "./fixtures";

test("sounds never autoplay, mix, and follow you to other pages", async ({ page }) => {
  await page.goto("/tovushlar");
  const rain = page.getByRole("button", { name: /Yomg‘ir ovozi/ });
  const birds = page.getByRole("button", { name: /Qushlar sayrashi/ });
  await expect(rain).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("region", { name: "Ijro etilayotgan tovushlar" })).toHaveCount(0);

  await rain.click();
  await birds.click();
  await expect(rain).toHaveAttribute("aria-pressed", "true");
  await expect(birds).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("radiogroup", { name: "Uyqu taymeri" }).getByRole("radio").nth(1).click();
  await expect(page.getByRole("radiogroup", { name: "Uyqu taymeri" }).getByRole("radio").nth(1)).toHaveAttribute("aria-checked", "true");

  // move to another page without reloading, as a visitor would
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("navigation", { name: "Asosiy bo‘limlar" }).getByRole("link", { name: "Taskin" }).click();
  await expect(page).toHaveURL(/\/taskin$/);
  const mini = page.getByRole("region", { name: "Ijro etilayotgan tovushlar" });
  await expect(mini).toBeVisible();
  await mini.getByRole("button", { name: "Barcha tovushlarni o‘chirish" }).click();
  await expect(mini).toBeHidden();
});

test("volume is remembered", async ({ page }) => {
  await page.goto("/tovushlar");
  const master = page.getByRole("slider", { name: "Umumiy ovoz balandligi" });
  const before = Number(await master.inputValue());
  await master.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowLeft");
  const after = Number(await master.inputValue());
  expect(after).toBeLessThan(before);
  await page.reload();
  // the page is prerendered with the default volume; the remembered one is applied after hydration
  await expect(master).toHaveValue(String(after));
});
