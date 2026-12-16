/** Checks that Google Analytics only runs after a visitor has agreed to it. */
import fs from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";

const ui = JSON.parse(fs.readFileSync("content/en/interface.json", "utf8")) as Record<string, string>;

/** Keeps the tests away from Google, and lists what the website asked for. */
async function watchRequests(context: BrowserContext, baseURL: string): Promise<string[]> {
  const outside: string[] = [];
  await context.route(
    (url) => url.origin !== new URL(baseURL).origin,
    (route) => {
      const url = route.request().url();
      // Virus scanners such as Kaspersky add their own script to every page.
      if (new URL(url).hostname.endsWith(".kaspersky-labs.com")) return route.abort();
      outside.push(url);
      // Google's script sets cookies like this one.
      return route.fulfill({ contentType: "text/javascript", body: 'document.cookie = "_ga=GA1.1.1.1; path=/"' });
    },
  );
  return outside;
}

const question = (page: Page) => page.getByRole("region", { name: ui["cookieTitle"]! });
const button = (page: Page, name: string) => page.getByRole("button", { name: ui[name]!, exact: true });
const cookies = async (context: BrowserContext) => (await context.cookies()).map((cookie) => cookie.name);

test("nothing goes to Google before an answer, or after a no", async ({ page, context, baseURL }) => {
  const outside = await watchRequests(context, baseURL!);
  await page.goto("/");
  await expect(question(page)).toBeVisible();
  await page.goto("/projects/");
  await expect(question(page)).toBeVisible();
  await button(page, "cookieReject").click();
  await expect(question(page)).toBeHidden();
  await page.goto("/about/");
  await expect(button(page, "cookieSettings")).toBeVisible();
  await expect(question(page)).toBeHidden();
  expect(outside).toEqual([]);
  expect(await cookies(context)).toEqual([]);
});

test("a yes counts every page, and can be withdrawn", async ({ page, context, baseURL }) => {
  const outside = await watchRequests(context, baseURL!);
  const script = "https://www.googletagmanager.com/gtag/js?id=G-0000000000";
  await page.goto("/");
  await button(page, "cookieAccept").click();
  await expect.poll(() => outside).toEqual([script]);
  await page.goto("/news/");
  await expect.poll(() => outside).toEqual([script, script]);
  await expect(question(page)).toBeHidden();
  const commands = await page.evaluate(() => window.dataLayer!.map((item) => [...(item as unknown[])].slice(0, 2)));
  expect(commands).toEqual([["consent", "default"], ["js", expect.anything()], ["config", "G-0000000000"]]);
  await expect.poll(() => cookies(context)).toEqual(["_ga"]);

  await button(page, "cookieSettings").click();
  await expect(question(page)).toBeFocused();
  await button(page, "cookieReject").click();
  await expect(button(page, "cookieSettings")).toBeFocused();
  expect(await cookies(context)).toEqual([]);
  expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)["ga-disable-G-0000000000"])).toBe(true);
  await page.goto("/join/");
  await expect(button(page, "cookieSettings")).toBeVisible();
  expect(outside).toHaveLength(2);
});

test("visitors get the question again after a year", async ({ page, context, baseURL }) => {
  await watchRequests(context, baseURL!);
  await page.goto("/");
  await button(page, "cookieReject").click();
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem("brudhi-analytics")!) as { time: number };
    localStorage.setItem("brudhi-analytics", JSON.stringify({ ...saved, time: saved.time - 366 * 86_400_000 }));
  });
  await page.reload();
  await expect(question(page)).toBeVisible();
});

test("the Christmas game never uses Google Analytics", async ({ page, context, baseURL }) => {
  const outside = await watchRequests(context, baseURL!);
  await page.goto("/");
  await button(page, "cookieAccept").click();
  await expect.poll(() => outside.length).toBe(1);
  await page.goto("/christmas-game/");
  await expect(page.locator(".title-text")).toBeVisible();
  await expect(question(page)).toHaveCount(0);
  expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
  expect(outside).toHaveLength(1);
});

test("the question and the privacy page are accessible", async ({ page, context, baseURL }) => {
  await watchRequests(context, baseURL!);
  await page.goto("/privacy/");
  await expect(question(page)).toBeVisible();
  const { violations } = await new AxeBuilder({ page })
    .include(".cookie-question")
    .include(".site-copyright")
    .include("main")
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
