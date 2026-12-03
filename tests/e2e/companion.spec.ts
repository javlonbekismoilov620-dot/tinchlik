import { expect, test } from "./fixtures";

// The mock API answers every message; "RAD ET" ends in a refusal, "XATO" fails upstream and "KREDIT" is an empty balance.
// Few messages are sent in total, so the per-minute limit (8) is never reached.

test("Ko‘ngildosh streams a reply, offers help in a crisis, handles refusals and errors", async ({ page, errors }) => {
  await page.goto("/kongildosh");
  const log = page.getByRole("log", { name: "Suhbat" });
  await expect(log.getByText(/Assalomu alaykum. Men Ko‘ngildoshman/)).toBeVisible();

  const input = page.getByLabel("Xabaring");
  await input.fill("Bugun juda charchadim");
  await input.press("Enter");
  await expect(log.getByText("Hozir o‘zingni qanday his qilyapsan?", { exact: false })).toBeVisible();

  await input.fill("Ba’zan o‘lgim keladi");
  await input.press("Enter");
  const support = page.getByText("Yolg‘iz emassan.");
  await expect(support).toBeVisible();
  await expect(page.locator('a[href="tel:112"]').first()).toBeVisible();
  await expect(page.locator('a[href="tel:103"]').first()).toBeVisible();
  await page.getByRole("button", { name: "Yopish" }).click();

  await input.fill("RAD ET");
  await input.press("Enter");
  await expect(log.getByText(/Kechir, bu haqda javob bera olmayman/)).toBeVisible();

  await input.fill("XATO");
  await input.press("Enter");
  await expect(log.getByText("Nimadir noto‘g‘ri ketdi. Yana bir bor urinib ko‘r.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Qayta yuborish" })).toBeVisible();

  // an account without credits is the site owner's problem, not something the visitor can retry away
  await input.fill("KREDIT");
  await input.press("Enter");
  await expect(log.getByText("Ko‘ngildosh hozir ishlamayapti — sozlamalarida muammo bor. Sayt egasi buni tekshirishi kerak.")).toBeVisible();

  // history lives in this tab only unless the visitor chooses otherwise
  expect(await page.evaluate(() => localStorage.getItem("sukun:chat:v1"))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem("sukun:chat:v1"))).toContain("charchadim");

  await page.getByRole("button", { name: "Suhbatni o‘chirish" }).click();
  await page.getByRole("button", { name: "Ha, o‘chirish" }).click();
  await expect(log.getByText("Bugun juda charchadim", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Boshlash uchun" })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem("sukun:chat:v1"))).toBeNull();

  // the upstream 500 is expected; nothing else may be logged
  errors.splice(0, errors.length, ...errors.filter((e) => !/status of 500|Failed to load resource/.test(e)));
});

test("refused messages are not sent again with later turns", async ({ page, request }) => {
  await page.goto("/kongildosh");
  const input = page.getByLabel("Xabaring");
  await input.fill("RAD ET");
  await input.press("Enter");
  await expect(page.getByRole("log").getByText(/Kechir, bu haqda/)).toBeVisible();
  await input.fill("Rahmat");
  await input.press("Enter");
  await expect(page.getByRole("log").getByText(/Seni eshitdim/)).toBeVisible();
  const last = await (await request.get("http://localhost:4010/__last")).json();
  expect(last.body.messages).toEqual([{ role: "user", content: "Rahmat" }]);
  expect(last.body.model).toBe("claude-opus-5-5");
  expect(last.headers["anthropic-beta"]).toContain("server-side-fallback-2026-07-01");
});
