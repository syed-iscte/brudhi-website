/**
 * npm run game-images: draws the previews that LinkedIn and other networks show for the game.
 * Run it again after a change to the title of the game, a rank, or the pictures in art.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { PUBLIC, Report, ROOT } from "../src/content.ts";
import type { CardContent } from "../src/game/client/scorecard.ts";
import { loadGame } from "../src/game/content.ts";

const report = new Report();
const game = loadGame(report);
if (!game) {
  console.error([...report.errors].join("\n"));
  process.exit(1);
}

const script = await build({
  entryPoints: [path.join(ROOT, "src", "game", "client", "scorecard.ts")],
  bundle: true,
  format: "iife",
  globalName: "card",
  write: false,
});
const asUrl = (file: string, type: string): string =>
  `data:${type};base64,${fs.readFileSync(path.join(PUBLIC, file)).toString("base64")}`;
const logo = asUrl("images/site/brudhi-logo.png", "image/png");
const font = asUrl("fonts/fredoka.woff2", "font/woff2");

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(
  `<style>@font-face{font-family:Fredoka;src:url(${font});font-weight:300 700}</style>`,
);
await page.addScriptTag({ content: script.outputFiles[0]!.text });

const { story, sharing } = game;
const pictures: [file: string, card: CardContent][] = [
  [
    "share.png",
    { title: story.subtitle, headline: story.title, text: story.premise, footer: "", logo },
  ],
  ...sharing.ranks.map((rank): [string, CardContent] => [
    `share-${rank.id}.png`,
    { title: story.title, headline: rank.shareTitle, text: rank.text, footer: story.subtitle, logo },
  ]),
];
for (const [file, card] of pictures) {
  const data = await page.evaluate(
    async (content) =>
      (
        await (
          window as unknown as { card: typeof import("../src/game/client/scorecard.ts") }
        ).card.drawCard(content)
      ).toDataURL("image/png"),
    card,
  );
  const target = path.join(PUBLIC, "images", "christmas-game", file);
  fs.writeFileSync(target, Buffer.from(data.split(",")[1]!, "base64"));
  console.log(`✔ public/images/christmas-game/${file}`);
}
await browser.close();
