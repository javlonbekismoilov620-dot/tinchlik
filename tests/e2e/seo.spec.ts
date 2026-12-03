import { expect, test } from "@playwright/test";

test("robots, sitemap and manifest", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /api/");
  expect(robots).toContain("Sitemap: https://sukun.example/sitemap.xml");

  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const p of ["/tinchlanish", "/tovushlar", "/taskin", "/qalbga-yaqin", "/kongildosh", "/kundalik", "/haqida", "/maxfiylik"]) {
    expect(sitemap).toContain(`<loc>https://sukun.example${p}</loc>`);
  }

  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ short_name: "SUKUN", lang: "uz", display: "standalone" });
});

test("share image and icons", async ({ page, request }) => {
  await page.goto("/");
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toMatch(/^https:\/\/sukun\.example\/opengraph-image/);
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "uz_UZ");
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /SUKUN/);

  const image = await request.get("/opengraph-image");
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toBe("image/png");
  for (const icon of ["/icon.svg", "/apple-icon", "/favicon.ico"]) expect((await request.get(icon)).status()).toBe(200);
});

test("every page shares its own address, title and the share image", async ({ page }) => {
  for (const [path, title] of [
    ["/taskin", "Ko‘ngilga taskin · SUKUN"],
    ["/kundalik", "Ichki kundaligim · SUKUN"],
    ["/qalbga-yaqin", "Qalbga yaqin · SUKUN"],
  ] as const) {
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://sukun.example${path}`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `https://sukun.example${path}`);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", title);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "SUKUN");
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute("content", title);
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", description ?? "");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\/sukun\.example\/opengraph-image/);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", /^https:\/\/sukun\.example\/opengraph-image/);
  }
});

test("the chat endpoint is never cached and rejects bad input", async ({ request }) => {
  const status = await request.get("/api/chat");
  expect(status.headers()["cache-control"]).toContain("no-store");
  expect(await status.json()).toEqual({ configured: true });
  const bad = await request.post("/api/chat", { data: { messages: [{ role: "system", content: "x" }] } });
  expect(bad.status()).toBe(400);
});
