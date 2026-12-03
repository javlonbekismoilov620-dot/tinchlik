import { expect, test } from "./fixtures";

// Uses tests/mock-supabase.mjs. Only the encrypted vault may ever reach the server.

test("encrypted backup to an account and restore on another device", async ({ page, browser, request }) => {
  await request.post("http://localhost:4020/__reset");
  await page.goto("/kundalik#himoya");
  await page.getByLabel("Elektron pochta").fill("sinov@example.com");
  await page.getByRole("button", { name: "Kirish havolasini olish" }).click();
  await expect(page.getByText(/kirish havolasini yubordik/)).toBeVisible();

  const otp = (await (await request.get("http://localhost:4020/__state")).json()).otp;
  expect(otp.pkce).toBe(true);
  const link = new URL(otp.redirectTo);
  link.searchParams.set("code", "e2e-code");
  link.hash = "himoya";
  await page.goto(link.toString());
  await expect(page.getByText(/hisobi bilan kirgansan/)).toBeVisible();
  await expect(page).not.toHaveURL(/code=/);

  await page.getByRole("tab", { name: "Yozish" }).click();
  await page.getByLabel("Yozuving").fill("Faqat menga tegishli satr");
  await page.getByRole("button", { name: "Sahifani saqlash" }).click();
  await page.getByRole("tab", { name: "Himoya" }).click();
  await page.getByRole("button", { name: "Parol qo‘yish" }).click();
  await page.locator("#pp-new").fill("tinch tong");
  await page.locator("#pp-repeat").fill("tinch tong");
  await page.getByRole("checkbox", { name: /tiklab bo‘lmasligini/ }).check();
  await page.getByRole("button", { name: "Parol qo‘yish" }).click();
  await expect(page.getByText(/Oxirgi zaxira:/)).toBeVisible({ timeout: 15_000 });

  const rows = (await (await request.get("http://localhost:4020/__state")).json()).rows;
  const stored = JSON.stringify(rows);
  expect(stored).toContain("PBKDF2-SHA256");
  expect(stored).not.toContain("tegishli");

  const other = await browser.newContext();
  const p2 = await other.newPage();
  await p2.goto("/kundalik#himoya");
  await p2.getByLabel("Elektron pochta").fill("sinov@example.com");
  await p2.getByRole("button", { name: "Kirish havolasini olish" }).click();
  await expect(p2.getByText(/kirish havolasini yubordik/)).toBeVisible();
  const otp2 = (await (await request.get("http://localhost:4020/__state")).json()).otp;
  const link2 = new URL(otp2.redirectTo);
  link2.searchParams.set("code", "e2e-code-2");
  link2.hash = "himoya";
  await p2.goto(link2.toString());
  await p2.getByRole("button", { name: "Zaxiradan tiklash" }).click();
  await p2.getByRole("button", { name: "Ha, tiklash" }).click();
  await p2.locator("#unlock-pass").fill("tinch tong");
  await p2.getByRole("button", { name: "Ochish", exact: true }).click();
  await p2.getByRole("tab", { name: /Sahifalarim/ }).click();
  await expect(p2.getByText("Faqat menga tegishli satr")).toBeVisible();
  await other.close();

  await page.getByRole("button", { name: "Zaxirani o‘chirish" }).click();
  await page.getByRole("button", { name: "Ha, o‘chirish" }).click();
  await expect(page.getByText("Hisobingdagi zaxira o‘chirildi.")).toBeVisible();
  await page.getByRole("button", { name: "Chiqish" }).click();
  await expect(page.getByLabel("Elektron pochta")).toBeVisible();
});
