/** The frame around every page: <head>, header, menu and footer. */
import { MAIN_LANGUAGE } from "../content.ts";
import { each, html, raw, rich, type Html } from "../html.ts";
import { languagePrefix, type Context, type LayoutOptions, type PageOutput } from "../page.ts";
import type { MenuItem } from "../schema.ts";

/** One of the extra pages: content/en/pages/privacy.md */
const PRIVACY = "/privacy/";

/** The white frame that all pages except Home share. */
export const frame = (content: Html, gutter = false): Html =>
  html`<div class="page-main${gutter && " page-main--gutter"}">
${content}
</div>`;

export function layout(ctx: Context, output: PageOutput, options: LayoutOptions): string {
  const { site, page, language } = ctx;
  const ui = ctx.content.interface;
  const asset = (name: string): string =>
    `${ctx.fromRoot(`/assets/${name}`)}?v=${options.version}`;
  const absolute = (address: string): string => options.siteUrl + address.slice(1);

  return html`<!DOCTYPE html>
<html lang="${language.code}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page.isHome ? page.title : `${page.title} - ${site.name}`}</title>
<meta name="description" content="${page.description}">
<meta name="format-detection" content="telephone=no">
<script>document.documentElement.classList.add("js", innerWidth > 1180 ? "js" : "menu-folded")</script>
${ctx.from("content/site.json", () => html`<link rel="icon" href="${ctx.file(site.favicon)}">
<link rel="apple-touch-icon" href="${ctx.file(site.favicon)}">`)}
<link rel="stylesheet" href="${asset("base.css")}">
<link rel="stylesheet" href="${asset(`${page.style}.css`)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${page.title}">
<meta property="og:description" content="${page.description}">
${page.hideFromSearch ? raw('<meta name="robots" content="noindex">') : searchEngineLinks()}
${output.head}
</head>
<body class="page-${page.style}">
<a class="skip-link" href="#content">${ui.skipToContent}</a>
${site.googleAnalytics && cookieQuestion()}
${ctx.from(`content/${language.code}/menu.json`, header)}
<main id="content">
${output.main}
</main>
${ctx.from(`content/${language.code}/footer.json`, footer)}
<div id="google_translate_element"></div>
<script type="module" src="${asset("main.js")}"></script>
</body>
</html>
`.value;

  function searchEngineLinks(): Html | false {
    if (!options.siteUrl) return false;
    const image = page.image ?? site.shareImage;
    return html`<link rel="canonical" href="${absolute(ctx.address)}">
<meta property="og:url" content="${absolute(ctx.address)}">
<meta property="og:image" content="${/^https?:/.test(image) ? image : absolute(image)}">
<meta name="twitter:card" content="summary_large_image">
${options.translated.length > 1 && each(options.translated, (code) => html`<link rel="alternate" hreflang="${code}" href="${absolute(languagePrefix(code) + page.url.slice(1))}">`)}`;
  }

  /** Stays hidden until src/client/analytics.ts knows that the visitor has not answered yet. */
  function cookieQuestion(): Html {
    return html`<section class="cookie-question" aria-labelledby="cookie-title" tabindex="-1" data-analytics="${site.googleAnalytics}" hidden>
<h2 id="cookie-title">${ui.cookieTitle}</h2>
<p>${rich(ui.cookieText)} <a href="${ctx.href(PRIVACY)}">${ui.privacy}</a></p>
<div class="cookie-buttons">
<button type="button" value="accepted">${ui.cookieAccept}</button>
<button type="button" value="rejected">${ui.cookieReject}</button>
</div>
</section>`;
  }

  function header(): Html {
    return html`<header class="site-header${page.isHome && " site-header--home"}">
<div class="site-header-inner">
<a class="site-logo" href="${ctx.href("/")}">${ctx.from("content/site.json", logo)}</a>
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu"><span class="menu-toggle-icon"></span>${ui.menuButton}</button>
<div class="site-menu" id="site-menu">
<nav class="site-nav">
${each(ctx.content.menu.items, menuItem)}
</nav>
<div class="site-tools">
<form class="site-search" role="search" action="${ctx.href("/search/")}" method="get">
<input type="search" name="q" placeholder="${ui.searchPlaceholder}" aria-label="${ui.searchPlaceholder}" required>
<button type="submit" aria-label="${ui.searchButton}">🔍</button>
</form>
${languageMenu()}
</div>
</div>
</div>
</header>`;
  }

  function logo(): Html {
    return html`<img src="${ctx.file(site.logo)}" alt="${site.name}" width="1024" height="363">`;
  }

  function menuItem(item: MenuItem): Html {
    const anchor = html`<a ${ctx.link(item.url)}>${item.label}</a>`;
    if (!item.children?.length) return anchor;
    return html`<div class="nav-item">${anchor}
<div class="nav-dropdown">
${each(item.children, menuItem)}
</div>
</div>`;
  }

  /** Languages with a content folder link to it. The others run Google Translate on the English page. */
  function languageMenu(): Html {
    const pageIn = (code: string): string =>
      ctx.fromRoot(languagePrefix(code) + page.url.slice(1));
    return html`<select class="site-language notranslate" translate="no" aria-label="${ui.chooseLanguage}" autocomplete="off">
<option value="">${ui.chooseLanguage}</option>
${each(site.languages, ({ code, label, googleCode }) =>
  options.translated.includes(code)
    ? html`<option value="${code}" data-url="${pageIn(code)}">${label}</option>`
    : html`<option value="${code}" data-url="${pageIn(MAIN_LANGUAGE)}" data-google="${googleCode ?? code}">${label}</option>`,
)}
</select>`;
  }

  function footer(): Html {
    const { footer } = ctx.content;
    return html`<footer class="site-footer" id="contact">
<div class="site-footer-inner">
<div>
<h2 class="notranslate" translate="no">${footer.title}</h2>
<h3>${footer.subtitle}</h3>
${each(footer.lines, (line) => html`<p>${rich(line)}</p>`)}
</div>
<div>
<h3>${footer.linksTitle}</h3>
${each(footer.links, (link) => html`<a ${ctx.link(link.url)}>${link.label}</a>`)}
<a class="linkedin-badge notranslate" translate="no" aria-label="LinkedIn" ${ctx.link(footer.linkedin)}>in</a>
</div>
</div>
<div class="site-copyright">${rich(footer.copyright)}
<p class="site-privacy"><a href="${ctx.href(PRIVACY)}">${ui.privacy}</a>
${site.googleAnalytics && html`<button class="cookie-settings" type="button" hidden>${ui.cookieSettings}</button>`}</p>
</div>
</footer>`;
  }
}
