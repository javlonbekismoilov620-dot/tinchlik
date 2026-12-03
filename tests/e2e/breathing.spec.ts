import { expect, test } from "./fixtures";

test("breathing session starts, guides and stops with Escape", async ({ page }) => {
  await page.goto("/tinchlanish");
  await page.getByRole("radio", { name: /1 daqiqa/ }).click();
  await page.getByRole("button", { name: "Boshlash" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-immersive", /.*/);
  await expect(page.getByText(/Nafas ol|ushlab tur|nafas chiqar/).first()).toBeVisible();
  await expect(page.getByLabel(/Qolgan vaqt/)).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByText("Mashq to‘xtatildi. Istalgan payt qaytishing mumkin.")).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-immersive", /.*/);
  await expect(page.getByRole("button", { name: "Boshlash" })).toBeFocused();
});

test("environment and length choices are remembered", async ({ page }) => {
  await page.goto("/tinchlanish");
  await page.getByRole("radio", { name: /5 daqiqa/ }).click();
  await page.getByRole("list", { name: "Manzarani tanlash" }).getByRole("button", { name: /Dengiz/ }).click();
  await page.reload();
  await expect(page.getByRole("radio", { name: /5 daqiqa/ })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("list", { name: "Manzarani tanlash" }).getByRole("button", { name: /Dengiz/ })).toHaveAttribute("aria-pressed", "true");
});
