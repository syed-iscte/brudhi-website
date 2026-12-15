/**
 * The web pages of the Christmas game: the game itself, and one small page per rank.
 * When somebody shares a rank on LinkedIn, the preview shows the picture of that page.
 */
import { MAIN_LANGUAGE } from "../content.ts";
import { each, html, raw, type Html } from "../html.ts";
import type { Context, Layout, PageDefinition } from "../page.ts";
import type { GameContent, Rank } from "./schema.ts";

const GAME_URL = "/christmas-game/";
const PICTURES = "/images/christmas-game";

export function gamePages(game: GameContent): PageDefinition[] {
  const { sharing, story } = game;
  const source = `content/${MAIN_LANGUAGE}/christmas-game/sharing.json`;
  return [
    {
      url: GAME_URL,
      source,
      style: "game",
      title: sharing.pageTitle,
      description: sharing.pageDescription,
      image: `${PICTURES}/share.png`,
      render: () => ({
        main: html`<h1>${story.title}</h1>
<p>${story.subtitle}</p>
<p>${story.premise}</p>`,
      }),
      layout: gameLayout(game),
    },
    ...sharing.ranks.map(
      (rank): PageDefinition => ({
        url: `${GAME_URL}${rank.id}/`,
        source,
        style: "game",
        title: rank.shareTitle,
        description: sharing.shareDescription,
        image: `${PICTURES}/share-${rank.id}.png`,
        hideFromSearch: true,
        render: (ctx) => ({ main: rankPreview(ctx, rank, game) }),
        layout: rankLayout,
      }),
    ),
  ];
}

/** JSON inside a <script> must not contain "</script>". */
const json = (value: unknown): Html => raw(JSON.stringify(value).replaceAll("<", "\\u003c"));

/** The addresses in the list of links must work in a sub-folder as well. */
const forBrowser = (ctx: Context, game: GameContent): GameContent => ({
  ...game,
  story: {
    ...game.story,
    learnMore: game.story.learnMore.map((link) => ({ ...link, url: ctx.href(link.url) })),
  },
});

const gameLayout =
  (game: GameContent): Layout =>
  (ctx, output, options) =>
    page(
      ctx,
      options,
      html`<main id="game" data-home="${ctx.href("/")}" data-logo="${ctx.from("content/site.json", () => raw(ctx.file(ctx.site.logo)))}" data-name="${ctx.site.name}">
<div class="screen no-script">
${output.main}
<noscript><p>${game.texts.noScript}</p></noscript>
</div>
</main>
<script type="application/json" id="game-content">${json(forBrowser(ctx, game))}</script>
<script type="module" src="${ctx.fromRoot("/assets/game.js")}?v=${options.version}"></script>`,
    );

/** People go straight to the game. LinkedIn does not run the script, so it reads this page. */
const rankLayout: Layout = (ctx, output, options) =>
  page(ctx, options, html`${output.main}
<script>location.replace("../")</script>`);

const rankPreview = (ctx: Context, rank: Rank, game: GameContent): Html => html`<main class="screen no-script">
<h1>${rank.shareTitle}</h1>
<img class="score-card" src="${ctx.file(`${PICTURES}/share-${rank.id}.png`)}" alt="" width="1200" height="627">
<p>${game.sharing.shareDescription}</p>
<p><a class="btn btn-main" href="${ctx.href(GAME_URL)}">${game.texts.rankContinue}</a></p>
</main>`;

function page(ctx: Context, options: Parameters<Layout>[2], body: Html): string {
  const { page, site } = ctx;
  const absolute = (address: string): string => options.siteUrl + address.slice(1);
  const picture = page.image ?? site.shareImage;
  ctx.file(picture);
  const meta: [property: string, content: string][] = [
    ["og:type", "website"],
    ["og:site_name", site.name],
    ["og:title", page.title],
    ["og:description", page.description],
  ];
  if (options.siteUrl)
    meta.push(
      ["og:url", absolute(page.url)],
      ["og:image", absolute(picture)],
      ["og:image:type", "image/png"],
      ["og:image:width", "1200"],
      ["og:image:height", "627"],
      ["og:image:alt", page.title],
    );
  return html`<!DOCTYPE html>
<html lang="${MAIN_LANGUAGE}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page.title}</title>
<meta name="description" content="${page.description}">
<meta name="theme-color" content="#1f0b38">
${ctx.from("content/site.json", () => html`<link rel="icon" href="${ctx.file(site.favicon)}">`)}
<link rel="preload" href="${ctx.file("/fonts/fredoka.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${ctx.fromRoot("/assets/game.css")}?v=${options.version}">
${each(meta, ([property, content]) => html`<meta property="${property}" content="${content}">`)}
<meta name="twitter:card" content="summary_large_image">
${page.hideFromSearch ? raw('<meta name="robots" content="noindex">') : options.siteUrl && html`<link rel="canonical" href="${absolute(page.url)}">`}
</head>
<body class="game">
${body}
</body>
</html>
`.value;
}
