/**
 * Builds the website into dist/.
 *   node src/build.ts          build
 *   node src/build.ts --check  only check the content, without writing files
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { build as bundle, transform } from "esbuild";
import { checkImageSizes, loadEverything, PUBLIC, Report, ROOT } from "./content.ts";
import { loadGame } from "./game/content.ts";
import { escape, stripTags } from "./html.ts";
import { Context } from "./page.ts";
import { pagesFor } from "./pages.ts";
import { layout } from "./templates/layout.ts";

/** The tests have their own folder, so that they also work while "npm start" is running. */
const DIST = path.join(ROOT, process.env["TESTING"] ? "dist-test" : "dist");
const SOURCE = path.join(ROOT, "src");

export interface BuildResult {
  ok: boolean;
  message: string;
}

export async function buildSite(options: { checkOnly?: boolean } = {}): Promise<BuildResult> {
  // GitHub tells the build where the site will live. Locally there is no address.
  const siteUrl = process.env["SITE_URL"] ? process.env["SITE_URL"].replace(/\/*$/, "/") : "";
  const basePath = siteUrl ? new URL(siteUrl).pathname : "/";

  const report = new Report();
  const files = new Map<string, string>();
  const loaded = loadEverything(report);
  const game = loadGame(report);
  checkImageSizes(report);
  if (!loaded || !game) return failure(report);
  const { site, languages } = loaded;
  // Only the published website counts visits. The tests and "npm start" use an ID that nobody has.
  if (process.env["TESTING"] || (site.googleAnalytics && !siteUrl)) site.googleAnalytics = "G-0000000000";

  const assets = await buildAssets();
  for (const [name, text] of assets.files) files.set(`assets/${name}`, text);

  const translated = languages.map((language) => language.code);
  const addresses: string[] = [];
  for (const language of languages) {
    const pages = pagesFor(language, game);
    const urls = new Set<string>();
    for (const page of pages) {
      if (urls.has(page.url)) report.error(page.source, `Another page already uses the address ${page.url}`);
      urls.add(page.url);
    }
    const searchIndex: { url: string; title: string; text: string }[] = [];
    for (const page of pages) {
      const ctx = new Context({ site, language, page, urls, report, basePath });
      const output = page.render(ctx);
      const name = ctx.address.slice(1);
      files.set(
        name.endsWith(".html") ? name : `${name}index.html`,
        (page.layout ?? layout)(ctx, output, { siteUrl, version: assets.version, translated }),
      );
      if (page.hideFromSearch) continue;
      addresses.push(ctx.address);
      // The News page repeats the latest article, so only the article itself is searchable.
      if (page.url !== "/news/")
        searchIndex.push({ url: name, title: page.title, text: stripTags(output.main.value) });
    }
    files.set(`assets/search-${language.code}.json`, JSON.stringify(searchIndex));
  }

  for (const [from, to] of Object.entries(site.redirects)) {
    if (!from.startsWith("/") || !from.endsWith("/") || !addresses.includes(to)) {
      report.error(
        "content/site.json",
        `redirects: "${from}" must start and end with "/", and "${to}" must be an existing page.`,
      );
      continue;
    }
    const target = "../".repeat(from.split("/").length - 2) + to.slice(1);
    files.set(`${from.slice(1)}index.html`, redirectPage(target));
  }

  if (siteUrl) {
    files.set("sitemap.xml", sitemap(addresses.map((address) => siteUrl + address.slice(1))));
    files.set("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`);
  }

  if (report.errors.size > 0) return failure(report);
  if (!options.checkOnly) {
    fs.rmSync(DIST, { recursive: true, force: true });
    fs.cpSync(PUBLIC, DIST, { recursive: true });
    for (const [name, text] of files) {
      const file = path.join(DIST, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
    }
  }
  const summary = `${addresses.length} pages, content folders: ${translated.join(", ")}`;
  return {
    ok: true,
    message: `${warnings(report)}✔ ${options.checkOnly ? "Content is fine" : "Website built in dist/"} (${summary})`,
  };
}

async function buildAssets(): Promise<{ files: Map<string, string>; version: string }> {
  const files = new Map<string, string>();
  const styles = path.join(SOURCE, "styles");
  const sheets = fs.readdirSync(styles).map((name) => path.join(styles, name));
  for (const file of [...sheets, path.join(SOURCE, "game", "game.css")]) {
    const source = fs.readFileSync(file, "utf8");
    files.set(path.basename(file), (await transform(source, { loader: "css", minify: true })).code);
  }
  const script = await bundle({
    entryPoints: [path.join(SOURCE, "client", "main.ts")],
    bundle: true,
    minify: true,
    format: "esm",
    target: "es2020",
    write: false,
  });
  files.set("main.js", script.outputFiles[0]!.text);

  // The game is separate, and each of its rooms is a file that only loads when it is needed.
  const game = await bundle({
    entryPoints: { game: path.join(SOURCE, "game", "client", "main.ts") },
    outdir: "game",
    chunkNames: "game-[name]-[hash]",
    bundle: true,
    splitting: true,
    minify: true,
    format: "esm",
    target: "es2022",
    write: false,
  });
  for (const file of game.outputFiles) files.set(path.basename(file.path), file.text);
  const version = createHash("sha256").update([...files.values()].join()).digest("hex").slice(0, 8);
  return { files, version };
}

const list = (messages: ReadonlySet<string>): string =>
  [...messages].map((message) => `  • ${message}`).join("\n");

const warnings = (report: Report): string =>
  report.warnings.size > 0 ? `\nGood to fix, but not blocking:\n${list(report.warnings)}\n\n` : "";

const failure = (report: Report): BuildResult => ({
  ok: false,
  message: `\n✖ The website was not built. Please fix the following:\n\n${list(report.errors)}\n${warnings(report)}`,
});

const redirectPage = (target: string): string => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>This page has moved</title>
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${escape(target)}">
</head>
<body><a href="${escape(target)}">This page has moved. Continue to the new address.</a></body>
</html>
`;

const sitemap = (urls: readonly string[]): string => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `<url><loc>${escape(url)}</loc></url>`).join("\n")}
</urlset>
`;

if (import.meta.main) {
  const result = await buildSite({ checkOnly: process.argv.includes("--check") });
  console.log(result.message);
  if (!result.ok) process.exitCode = 1;
}
