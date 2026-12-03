import { expect, test } from "./fixtures";

test("write, find, edit and delete journal pages", async ({ page }) => {
  await page.goto("/kundalik");
  await page.getByRole("button", { name: "Charchagan", exact: true }).click();
  await page.getByLabel("Yozuving").fill("Bugun ish ko‘p edi, kechqurun onam bilan gaplashdim.");
  await page.getByRole("button", { name: "Sahifani saqlash" }).click();
  await expect(page.getByText(/Saqlandi\./)).toBeVisible();

  await page.getByRole("button", { name: "Sokin lahza" }).click();
  await page.getByLabel("Sokin lahza").fill("Ertalabki choy va derazadagi yomg‘ir.");
  await page.getByRole("button", { name: "Lahzani saqlash" }).click();

  await page.getByRole("tab", { name: /Sahifalarim/ }).click();
  await expect(page.locator("article")).toHaveCount(2);
  await page.getByLabel("Sahifalardan qidirish").fill("yomg'ir");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByRole("button", { name: "Filtrni tozalash" }).click();

  const first = page.locator("article").first();
  await first.getByRole("button", { name: "Tahrirlash" }).click();
  await page.getByLabel("Sahifani tahrirlash").fill("Ertalabki choy, yomg‘ir va sukunat.");
  await page.getByRole("button", { name: "Saqlash", exact: true }).click();
  await expect(page.getByText("Ertalabki choy, yomg‘ir va sukunat.")).toBeVisible();

  await page.locator("article").first().getByRole("button", { name: "O‘chirish" }).click();
  await page.getByRole("button", { name: "Ha, o‘chirish" }).click();
  await expect(page.locator("article")).toHaveCount(1);

  // stored on this device only, in plain form until a passphrase is set
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sukun:journal:v1") ?? "{}"));
  expect(stored.entries).toHaveLength(1);
  expect(stored.entries[0].mood).toBe("charchagan");
});

test("a passphrase encrypts the journal and locks it", async ({ page }) => {
  await page.goto("/kundalik");
  await page.getByLabel("Yozuving").fill("Hech kim o‘qimasin degan satr");
  await page.getByRole("button", { name: "Sahifani saqlash" }).click();

  await page.getByRole("tab", { name: "Himoya" }).click();
  await page.getByRole("button", { name: "Parol qo‘yish" }).click();
  await page.locator("#pp-new").fill("tinch tong");
  await page.locator("#pp-repeat").fill("tinch tong");
  await page.getByRole("checkbox", { name: /tiklab bo‘lmasligini/ }).check();
  await page.getByRole("button", { name: "Parol qo‘yish" }).click();
  await expect(page.getByText("Parol qo‘yildi. Kundaliging endi shifrlangan.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Hozir qulflash" })).toBeFocused();

  const raw = await page.evaluate(() => ({ plain: localStorage.getItem("sukun:journal:v1"), vault: localStorage.getItem("sukun:journal-vault:v1") }));
  expect(raw.plain).toBeNull();
  expect(raw.vault).not.toContain("o‘qimasin");

  await page.reload();
  await expect(page.getByRole("heading", { name: "Kundaliging qulflangan." })).toBeVisible();
  await page.locator("#unlock-pass").fill("noto‘g‘ri");
  await page.getByRole("button", { name: "Ochish", exact: true }).click();
  await expect(page.getByText("Parol mos kelmadi. Yana bir bor urinib ko‘r.")).toBeVisible();
  await page.locator("#unlock-pass").fill("tinch tong");
  await page.getByRole("button", { name: "Ochish", exact: true }).click();
  await page.getByRole("tab", { name: /Sahifalarim/ }).click();
  await expect(page.getByText("Hech kim o‘qimasin degan satr")).toBeVisible();

  await page.getByRole("tab", { name: "Himoya" }).click();
  await page.getByRole("button", { name: "Hammasini o‘chirish" }).click();
  await page.getByRole("button", { name: "Ha, o‘chirish" }).click();
  await expect(page.getByText("Kundalik o‘chirildi.")).toBeVisible();
  expect(await page.evaluate(() => [localStorage.getItem("sukun:journal:v1"), localStorage.getItem("sukun:journal-vault:v1")])).toEqual([null, null]);
});

test("export downloads a readable file", async ({ page }) => {
  await page.goto("/kundalik?yoz=lahza");
  await expect(page.getByRole("button", { name: "Sokin lahza" })).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Sokin lahza").fill("Kuz barglari.");
  await page.getByRole("button", { name: "Lahzani saqlash" }).click();
  await page.getByRole("tab", { name: "Himoya" }).click();
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Matn (.txt)" }).click()]);
  expect(download.suggestedFilename()).toMatch(/^sukun-kundalik-\d{4}-\d{2}-\d{2}\.txt$/);
});
