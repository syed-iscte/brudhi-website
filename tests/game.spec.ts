/** Plays the whole Christmas game, in the way that a visitor would. */
import fs from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Report } from "../src/content.ts";
import { loadGame } from "../src/game/content.ts";
import type { Round, Step } from "../src/game/schema.ts";

const content = loadGame(new Report())!;
const { sorting, border, rights, access, finale, sharing, story, texts } = content;

const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });
const card = (page: Page, text: string, from = ""): Locator =>
  page.locator(".card").filter({ hasText: text }).filter({ hasText: from });

/** How a player answers: with a tap, or only with the keyboard. */
type Use = (target: Locator) => Promise<void>;
const tap: Use = (target) => target.click();
const press: Use = async (target) => {
  await target.focus();
  await target.press("Enter");
};

async function accessible(page: Page): Promise<void> {
  // Colours can only be measured when nothing is moving any more.
  await page.waitForTimeout(700);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
}

async function sort(page: Page, use: Use, round: Round): Promise<void> {
  for (const place of round.places)
    for (const item of place.cards) {
      await use(card(page, item.text, item.from));
      await use(button(page, place.name));
    }
}
async function order(page: Page, use: Use, steps: readonly Step[]): Promise<void> {
  for (const step of steps) await use(card(page, step.text));
}
async function room(page: Page, use: Use, id: string, solve: () => Promise<void>): Promise<void> {
  await use(page.locator(`[data-room="${id}"]`));
  await solve();
  await use(button(page, texts.next));
  await use(button(page, texts.takeKey));
}
async function toHub(page: Page, use: Use = tap): Promise<void> {
  await page.goto("/christmas-game/");
  await use(button(page, texts.start));
  await use(button(page, texts.skip));
}
const request = async (page: Page) => {
  const purpose = await page.locator(".purpose").textContent();
  return access.requests.find((item) => item.purpose === purpose)!;
};
async function solveDesk(page: Page, use: Use): Promise<void> {
  for (let i = 1; i <= access.perGame; i++) {
    await expect(page.locator(".request .count")).toContainText(`${i}`);
    const { permitted, delivery } = await request(page);
    await use(button(page, permitted ? texts.nice : texts.naughty));
    if (delivery && permitted) await use(card(page, access.delivery[delivery].label));
    if (i < access.perGame) await use(button(page, texts.nextRequest));
  }
}
async function solveRights(page: Page, use: Use): Promise<void> {
  for (let i = 0; i < rights.pairs.length; i++) {
    await expect(page.locator(".deck .count")).toContainText(`${i}`);
    const scenario = await page.locator(".visitor .bubble").textContent();
    await use(button(page, rights.pairs.find((pair) => pair.scenario === scenario)!.right));
  }
}
async function solveSorting(page: Page, use: Use): Promise<void> {
  for (const [i, round] of sorting.rounds.entries()) {
    if (i > 0) await use(button(page, texts.nextRound));
    await sort(page, use, round);
  }
}
async function solveBorder(page: Page, use: Use): Promise<void> {
  await order(page, use, border.steps.items);
  await use(button(page, texts.nextRound));
  await sort(page, use, border.sorting);
}

for (const [name, use] of [["taps", tap], ["only a keyboard", press]] as const)
  test(`a perfect game with ${name}`, async ({ page, context, baseURL }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    page.on("request", (sent) => {
      // Some virus scanners add their own script to every page in Firefox.
      if (/\.kaspersky-labs\.com$/.test(new URL(sent.url()).hostname)) return;
      if (!sent.url().startsWith(baseURL!) && !/^(data|blob):/.test(sent.url())) problems.push(sent.url());
    });

    await page.goto("/christmas-game/");
    await expect(page.getByRole("heading", { name: story.title })).toBeVisible();
    await use(button(page, texts.start));
    for (let i = 1; i < story.panels.length; i++) await use(button(page, texts.next));
    await use(button(page, texts.toHealthCentre));
    await expect(page.locator(".vault")).toBeDisabled();

    // Another order than the suggested one.
    await room(page, use, "access", () => solveDesk(page, use));
    await room(page, use, "rights", () => solveRights(page, use));
    await room(page, use, "sorting", () => solveSorting(page, use));
    await room(page, use, "border", () => solveBorder(page, use));

    await use(page.locator(".vault"));
    await order(page, use, finale.steps);
    await use(button(page, texts.next));
    await use(button(page, texts.openVault));
    for (let i = 0; i < story.ending.length; i++) await use(button(page, texts.next));
    await expect(page.getByText(texts.midnight)).toBeVisible();
    await use(button(page, texts.toResults));

    await expect(page.locator(".total")).toHaveText("1000");
    const best = sharing.ranks.at(-1)!;
    await expect(page.getByRole("heading", { name: best.name })).toBeVisible();
    await expect(page.locator(".score-card")).toBeVisible();
    const link = await page.getByRole("link", { name: texts.shareLinkedIn }).getAttribute("href");
    expect(new URL(link!).searchParams.get("url")).toBe(`${baseURL}/christmas-game/${best.id}/`);
    expect(problems).toEqual([]);
    expect(await context.cookies()).toEqual([]);

    // The result is still there after the page is closed, and a new game starts from nothing.
    await page.reload();
    await use(button(page, texts.continue));
    await expect(page.locator(".total")).toHaveText("1000");
    await use(button(page, texts.playAgain));
    await use(button(page, texts.skip));
    await expect(page.getByText("0 of 5 keys")).toBeVisible();
  });

test("every screen is accessible and fits", async ({ page }) => {
  await page.goto("/christmas-game/");
  await accessible(page);
  await button(page, texts.howItWorks).click();
  await accessible(page);
  await button(page, texts.close).click();
  await button(page, texts.start).click();
  await accessible(page);
  await button(page, texts.skip).click();
  await accessible(page);

  await page.locator('[data-room="sorting"]').click();
  await page.locator(".card").first().click();
  await accessible(page);
  await page.locator(".card").first().click();
  await solveSorting(page, tap);
  await accessible(page);
  await button(page, texts.next).click();
  await accessible(page);
  await button(page, texts.takeKey).click();

  await page.locator('[data-room="border"]').click();
  await order(page, tap, border.steps.items.slice(0, 2));
  await accessible(page);
  await order(page, tap, border.steps.items.slice(2));
  await button(page, texts.nextRound).click();
  await sort(page, tap, border.sorting);
  await button(page, texts.next).click();
  await button(page, texts.takeKey).click();

  await room(page, tap, "rights", async () => {
    await accessible(page);
    await solveRights(page, tap);
    await accessible(page);
  });
  await room(page, tap, "access", async () => {
    await accessible(page);
    await solveDesk(page, tap);
    await accessible(page);
  });
  await accessible(page);
  await page.locator(".vault").click();
  await order(page, tap, finale.steps);
  await button(page, texts.next).click();
  await accessible(page);
  await button(page, texts.openVault).click();
  await accessible(page);
  for (let i = 0; i < story.ending.length; i++) await button(page, texts.next).click();
  await accessible(page);
  await button(page, texts.toResults).click();
  await accessible(page);
});

test("mistakes, hints, and leaving a room count, and survive a reload", async ({ page }) => {
  await toHub(page);
  await page.locator('[data-room="rights"]').click();
  const scenario = await page.locator(".visitor .bubble").textContent();
  const wrong = rights.pairs.filter((pair) => pair.scenario !== scenario);
  await button(page, wrong[0]!.right).click();
  await expect(page.getByRole("status")).toHaveText(texts.wrong[0]!);
  await button(page, wrong[1]!.right).click();
  await page.getByRole("button", { name: texts.hintButton }).click();
  await expect(page.locator(".answer.glow")).toHaveCount(1);
  await page.reload();
  await button(page, texts.continue).click();
  await expect(page.getByText("2 of 3 hints left")).toBeVisible();
  await page.locator('[data-room="rights"]').click();
  await solveRights(page, tap);
  await button(page, texts.next).click();
  await expect(page.getByRole("img", { name: "2 of 3 stars" })).toBeVisible();
  // Starting again asks first.
  await page.reload();
  await button(page, texts.startAgain).click();
  await page.getByRole("dialog").getByRole("button", { name: texts.close }).click();
  await expect(button(page, texts.continue)).toBeVisible();
});

test("cards can be dragged, and requests can be swiped", async ({ page }) => {
  await toHub(page);
  await page.locator('[data-room="sorting"]').click();
  const place = sorting.rounds[0]!.places[0]!;
  const note = card(page, place.cards[0]!.text);
  await expect(note).toBeVisible();
  await page.waitForTimeout(500);
  await drag(page, note, page.locator(".place").nth(1));
  await expect(page.locator(".coach.bad")).toBeVisible();
  await drag(page, note, page.locator(".place").nth(0));
  await expect(page.locator(".place.filled")).toContainText(place.cards[0]!.text);

  await page.getByRole("button", { name: texts.backToHub }).click();
  await page.locator('[data-room="access"]').click();
  await expect(page.locator(".request")).toBeVisible();
  await page.waitForTimeout(500);
  const { permitted } = await request(page);
  const box = (await page.locator(".request").boundingBox())!;
  const middle = { x: box.x + box.width / 2, y: box.y + 40 };
  await page.mouse.move(middle.x, middle.y);
  await page.mouse.down();
  await page.mouse.move(middle.x + (permitted ? 130 : -130), middle.y, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator(".coach.good")).toBeVisible();
});

test("a room opens after the connection comes back", async ({ page }) => {
  await toHub(page);
  await page.route(/game-rights/, (route) => route.abort());
  await page.locator('[data-room="rights"]').click();
  await expect(page.getByRole("alert")).toHaveText(texts.loadFailed);
  await page.unroute(/game-rights/);
  await page.getByRole("button", { name: texts.backToHub }).click();
  await page.locator('[data-room="rights"]').click();
  await expect(page.locator(".visitor")).toBeVisible();
});

test("an interrupted drag never leaves a card stuck", async ({ page }) => {
  await toHub(page);
  await page.locator('[data-room="sorting"]').click();
  const place = sorting.rounds[0]!.places[0]!;
  const note = card(page, place.cards[0]!.text);
  await expect(note).toBeVisible();
  await page.waitForTimeout(500);
  const hold = async (item: Locator): Promise<void> => {
    const box = (await item.boundingBox())!;
    await page.mouse.move(box.x + 30, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 60, box.y + 40, { steps: 5 });
  };
  const letGo = (item: Locator) =>
    item.evaluate((element) => {
      for (let id = 0; id < 100; id++) if (element.hasPointerCapture(id)) element.releasePointerCapture(id);
    });

  // The browser forgets who is holding the card.
  await hold(note);
  await expect(page.locator(".dragging")).toHaveCount(1);
  await letGo(note);
  await page.mouse.move(5, 5, { steps: 3 });
  await page.mouse.up();
  await expect(page.locator(".dragging")).toHaveCount(0);
  // Another window opens in the middle of a drag.
  await hold(note);
  await expect(page.locator(".dragging")).toHaveCount(1);
  await page.evaluate(() => dispatchEvent(new Event("blur")));
  await expect(page.locator(".dragging")).toHaveCount(0);
  await page.mouse.up();
  // The card still works.
  await drag(page, note, page.locator(".place").nth(0));
  await expect(page.locator(".place.filled")).toContainText(place.cards[0]!.text);

  await page.getByRole("button", { name: texts.backToHub }).click();
  await page.locator('[data-room="access"]').click();
  const visitor = page.locator(".request");
  await expect(visitor).toBeVisible();
  await page.waitForTimeout(500);
  await hold(visitor);
  await expect(page.locator(".swiping")).toHaveCount(1);
  await letGo(visitor);
  await page.mouse.move(5, 5, { steps: 3 });
  await page.mouse.up();
  await expect(page.locator(".swiping")).toHaveCount(0);
});

test("a finger can drag and swipe a card by its text", async ({ page, browserName, hasTouch }) => {
  test.skip(browserName !== "chromium" || !hasTouch, "Only Chromium can imitate a moving finger.");
  // A finger works differently from a mouse: the browser ties it to the text, and not to the card.
  const finger = await page.context().newCDPSession(page);
  const touch = (type: string, x?: number, y?: number) =>
    finger.send("Input.dispatchTouchEvent", {
      type: type as "touchStart",
      touchPoints: x === undefined || y === undefined ? [] : [{ x, y }],
    });
  const middle = async (item: Locator) => {
    const box = (await item.boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };

  await toHub(page);
  await page.locator('[data-room="sorting"]').click();
  const item = sorting.rounds[0]!.places[0]!.cards[0]!;
  for (const text of [item.text, item.from!]) {
    const words = card(page, item.text).getByText(text, { exact: true });
    await expect(words).toBeVisible();
    await page.waitForTimeout(500);
    // On a small phone, the comments cover the last cards until the player scrolls.
    await words.evaluate((element) => element.scrollIntoView({ block: "center" }));
    const from = await middle(words);
    await touch("touchStart", from.x, from.y);
    for (let i = 1; i <= 8; i++) await touch("touchMove", from.x + i * 4, from.y - i * 5);
    await expect(page.locator(".card.dragging")).toHaveCount(1);
    await touch("touchEnd");
    await expect(page.locator(".card.dragging")).toHaveCount(0);
  }

  // All the way to the right place, which may first have to scroll into view.
  const words = card(page, item.text).getByText(item.text, { exact: true });
  const start = await middle(words);
  await touch("touchStart", start.x, start.y);
  await touch("touchMove", start.x + 10, start.y + 10);
  const limit = page.viewportSize()!.height - 129;
  await expect(async () => {
    const goal = await middle(page.locator(".place").first());
    await touch("touchMove", goal.x, Math.min(goal.y, limit + 20));
    expect(goal.y).toBeLessThan(limit);
  }).toPass({ timeout: 8000, intervals: [100] });
  const goal = await middle(page.locator(".place").first());
  await touch("touchMove", goal.x, goal.y);
  await touch("touchEnd");
  await expect(page.locator(".place.filled")).toContainText(item.text);

  await page.getByRole("button", { name: texts.backToHub }).click();
  await page.locator('[data-room="access"]').click();
  await expect(page.locator(".request")).toBeVisible();
  await page.waitForTimeout(500);
  const { permitted } = await request(page);
  const from = await middle(page.locator(".purpose"));
  await touch("touchStart", from.x, from.y);
  for (let i = 1; i <= 8; i++) await touch("touchMove", from.x + i * (permitted ? 16 : -16), from.y);
  await touch("touchEnd");
  await expect(page.locator(".coach.good")).toBeVisible();
});

test("phones open the share menu, and computers open LinkedIn", async ({ page, isMobile, browserName, baseURL }) => {
  await page.addInitScript(() => {
    const solved = { mistakes: 0, hints: 0, solved: true };
    const puzzles = { sorting: solved, border: solved, rights: solved, access: solved, finale: solved };
    localStorage.setItem(
      "brudhi-christmas-game",
      JSON.stringify({ version: 1, puzzles, playedMs: 1000, requests: [0, 1, 2, 3, 4, 5] }),
    );
    const calls: unknown[] = [];
    Object.assign(window, { calls });
    Object.defineProperty(navigator, "canShare", { value: () => true });
    Object.defineProperty(navigator, "share", { value: async (data: unknown) => void calls.push(data) });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text: string) => void calls.push(text) },
    });
  });
  await page.goto("/christmas-game/");
  await button(page, texts.continue).click();
  const link = page.getByRole("link", { name: texts.shareLinkedIn });
  const url = `${baseURL}/christmas-game/${sharing.ranks.at(-1)!.id}/`;
  await expect(link).toHaveAttribute("href", `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`);
  await expect(page.getByText(texts.sharePhone)).toHaveCount(isMobile ? 1 : 0);
  if (!isMobile) return;
  // The post is the text that the player chose.
  await page.getByRole("radio", { name: sharing.captions[1]!.name }).click();
  const text = await page.locator("#caption").inputValue();
  expect(text).toContain(url);
  await link.click();
  const calls = await page.evaluate(() => (window as unknown as { calls: unknown[] }).calls);
  expect(calls).toEqual([text, browserName === "webkit" ? { text, url } : { text }]);
  expect(page.url()).toBe(`${baseURL}/christmas-game/`);
});

async function drag(page: Page, from: Locator, to: Locator): Promise<void> {
  // The places may be below the edge of a small screen. Holding the card there scrolls the page.
  const start = (await from.boundingBox())!;
  await page.mouse.move(start.x + 30, start.y + 20);
  await page.mouse.down();
  await page.mouse.move(start.x + 40, start.y + 40, { steps: 3 });
  const limit = page.viewportSize()!.height - 129;
  await expect(async () => {
    const target = (await to.boundingBox())!;
    const y = target.y + target.height / 2;
    await page.mouse.move(target.x + 40, Math.min(y, limit + 20), { steps: 4 });
    expect(y).toBeLessThan(limit);
  }).toPass({ timeout: 8000, intervals: [100] });
  const target = (await to.boundingBox())!;
  await page.mouse.move(target.x + 60, target.y + target.height / 2, { steps: 4 });
  await page.mouse.up();
}

test("each rank has its own page with a picture, and leads to the game", async ({ page, request: http }) => {
  for (const rank of sharing.ranks) {
    const source = await (await http.get(`/christmas-game/${rank.id}/`)).text();
    expect(source).toContain(`<meta property="og:title" content="${rank.shareTitle.replaceAll('"', "&quot;")}">`);
    const picture = fs.readFileSync(`public/images/christmas-game/share-${rank.id}.png`);
    expect([picture.readUInt32BE(16), picture.readUInt32BE(20)]).toEqual([1200, 627]);
  }
  await page.goto(`/christmas-game/${sharing.ranks[0]!.id}/`);
  await expect(page).toHaveURL(/\/christmas-game\/$/);
});

test("the Home page leads to the game", async ({ page }) => {
  await page.route(/^https:/, (route) => route.abort());
  await page.goto("/");
  await page.locator(".brudhi-banner a").click();
  await expect(button(page, texts.start)).toBeVisible();
});
