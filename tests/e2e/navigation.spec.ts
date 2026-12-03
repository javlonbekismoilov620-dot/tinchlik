import { expect, test } from "./fixtures";

test("home: the two first steps", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ba’zan shunchaki tinchlik kerak.");

  await page.getByRole("button", { name: "Shunchaki qolish" }).click();
  await expect(page.getByText("Shu yerda qolaver. Hech qayerga shoshilmaysan.")).toBeVisible();
  await page.getByRole("button", { name: "Qaytish" }).click();
  await expect(page.getByRole("button", { name: "Shunchaki qolish" })).toBeFocused();

  await page.getByRole("button", { name: "Bir oz tinchlanish" }).click();
  await expect(page).toHaveURL(/\/tinchlanish$/);
});

test("theme choice is remembered", async ({ page }) => {
  await page.goto("/taskin");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Tong rejimiga o‘tish" }).click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
});

test("mobile menu opens, keeps focus inside and closes with Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/taskin");
  const toggle = page.getByRole("button", { name: "Menyuni ochish" });
  await toggle.click();
  const menu = page.getByRole("dialog", { name: "Menyu" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Bosh sahifa" })).toBeFocused();
  await expect(page.locator("#asosiy")).toHaveAttribute("inert", "");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Menyuni ochish" })).toBeFocused();
  await expect(page.locator("#asosiy")).not.toHaveAttribute("inert", "");

  await page.getByRole("button", { name: "Menyuni ochish" }).click();
  await page.getByRole("dialog", { name: "Menyu" }).getByRole("link", { name: /Kundalik/ }).click();
  await expect(page).toHaveURL(/\/kundalik$/);
  await expect(page.getByRole("dialog", { name: "Menyu" })).toBeHidden();
});

test("skip link moves to the main content", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard flow checked on desktop");
  await page.goto("/haqida");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Asosiy mazmunga o‘tish" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#asosiy")).toBeFocused();
});
