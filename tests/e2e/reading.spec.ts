import { expect, test } from "./fixtures";

test("a saved reflection and a saved verse appear in the journal", async ({ page }) => {
  await page.goto("/taskin");
  const room = page.getByRole("region", { name: "O‘qish xonasi" });
  const quote = (await room.locator("blockquote").innerText()).replace(/[«»“”"]/g, "").trim();
  await room.getByRole("button", { name: "Saqlash" }).click();
  await expect(room.getByRole("button", { name: "Saqlangan" })).toHaveAttribute("aria-pressed", "true");

  await page.goto("/qalbga-yaqin");
  const first = page.locator("article").first();
  await expect(first.locator('[lang="ar"]')).toBeVisible();
  await first.getByRole("button", { name: /Saqlash/ }).click();

  await page.goto("/kundalik#saqlanganlar");
  await expect(page.getByRole("tab", { name: /Saqlanganlar/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText(quote.slice(0, 40))).toBeVisible();
  await expect(page.getByText(/surasi/).first()).toBeVisible();
});

test("Qur’an texts show Arabic, meaning and source", async ({ page }) => {
  await page.goto("/qalbga-yaqin");
  const items = page.locator("article");
  expect(await items.count()).toBeGreaterThan(3);
  for (const i of [0, 1, 2]) {
    await expect(items.nth(i).locator('[lang="ar"][dir="rtl"]')).toBeVisible();
    await expect(items.nth(i).getByText(/surasi/)).toBeVisible();
  }
  await page.getByRole("tab", { name: "Duolar" }).click();
  await expect(page.locator("article").first().getByText(/Buxoriy|Muslim|surasi|Termiziy|Abu Dovud/).first()).toBeVisible();
});
