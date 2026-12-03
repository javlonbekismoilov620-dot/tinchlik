import { expect, noHorizontalScroll, test } from "./fixtures";

const PAGES: Array<[path: string, title: RegExp, heading: RegExp]> = [
  ["/", /SUKUN — Ko‘ngilga taskin, qalbga osoyishtalik/, /Ba’zan shunchaki tinchlik kerak/],
  ["/tinchlanish", /Bir lahza o‘zing uchun · SUKUN/, /./],
  ["/tovushlar", /· SUKUN/, /./],
  ["/taskin", /· SUKUN/, /Bir fikr ba’zan butun kunni yengillashtiradi/],
  ["/qalbga-yaqin", /· SUKUN/, /Qalb sokinlik izlaganda/],
  ["/kongildosh", /Ko‘ngildosh · SUKUN/, /Gapir. Men tinglayman/],
  ["/kundalik", /Ichki kundaligim · SUKUN/, /Bu sahifalar faqat seniki/],
  ["/haqida", /· SUKUN/, /./],
  ["/maxfiylik", /· SUKUN/, /./],
];

for (const [path, title, heading] of PAGES) {
  test(`${path} renders in Uzbek without errors`, async ({ page, errors }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    await expect(page.locator("html")).toHaveAttribute("lang", "uz");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
    await page.waitForTimeout(400);
    await noHorizontalScroll(page);
    expect(errors).toEqual([]);
  });
}

test("unknown pages show a calm 404", async ({ page }) => {
  const res = await page.goto("/bunday-sahifa-yoq");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bu yo‘l hech qayerga olib bormadi.");
  await expect(page.getByRole("link", { name: "Bosh sahifa", exact: true })).toBeVisible();
});
