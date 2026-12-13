/** News articles, extra pages, search and "page not found". */
import { marked, Renderer, type Tokens } from "marked";
import type { Article } from "../content.ts";
import { each, html, raw, rich, type Html } from "../html.ts";
import type { Context, PageOutput } from "../page.ts";
import { frame } from "./layout.ts";

/** Markdown to HTML, checking links and pictures on the way. */
function markdown(ctx: Context, source: string): Html {
  const ui = ctx.content.interface;
  const renderer = new Renderer();
  renderer.link = function ({ href, tokens }: Tokens.Link) {
    return html`<a ${ctx.link(href)}>${raw(this.parser.parseInline(tokens))}</a>`.value;
  };
  renderer.image = ({ href, text }: Tokens.Image) => ctx.image(href, text).value;
  renderer.paragraph = function (token: Tokens.Paragraph) {
    const only = token.tokens.length === 1 ? token.tokens[0] : undefined;
    // A link to a PDF on a line of its own becomes a document viewer with a download button.
    if (only?.type === "link" && /^\/documents\/.+\.pdf$/i.test(only.href)) {
      const href = ctx.href(only.href);
      return html`<div class="document">
<object data="${href}" type="application/pdf" aria-label="${only.text}"></object>
<a href="${href}">${only.text}</a> <a class="document-download" href="${href}" download>${ui.download}</a>
</div>
`.value;
    }
    return `<p>${this.parser.parseInline(token.tokens)}</p>\n`;
  };
  return raw(marked.parse(source, { renderer, async: false }));
}

function articleView(ctx: Context, article: Article, footer?: string): Html {
  const dateline = [
    article.location,
    article.date && ctx.date(article.date),
    article.author && `${ctx.content.interface.writtenBy} ${article.author}`,
  ].filter(Boolean);
  return html`<article class="brudhi-article">
<h1>${rich(article.title)}</h1>
${article.summary && html`<p class="standfirst">${rich(article.summary)}</p>`}
${dateline.length > 0 && html`<p class="dateline">${dateline.join(" · ")}</p>`}
${article.image && html`<p>${ctx.image(article.image, article.imageAlt ?? "")}</p>`}
${markdown(ctx, article.body)}
${
  (footer || article.link) &&
  html`<div class="about">
${footer && html`<p>${rich(footer)}</p>`}
${article.link && html`<a class="linkedin-link" ${ctx.link(article.link)}>${article.linkLabel ?? article.link}</a>`}
</div>`
}
</article>`;
}

/** The article, followed by links to all the others. */
function newsView(ctx: Context, article: Article | undefined): PageOutput {
  const others = ctx.language.news.filter((other) => other.slug !== article?.slug);
  return {
    main: frame(
      html`${article && articleView(ctx, article, ctx.content.news.aboutBrudhi)}
${
  others.length > 0 &&
  html`<section class="more-news">
<h2>${ctx.content.interface.moreNews}</h2>
<ul>
${each(
  others,
  ({ slug, title, date }) => html`<li>
<h3><a href="${ctx.href(`/news/${slug}/`)}">${rich(title)}</a></h3>
${date && html`<time datetime="${date}">${ctx.date(date)}</time>`}
</li>`,
)}
</ul>
</section>`
}`,
      true,
    ),
  };
}

/** The News page shows the latest article in full. */
export const news = (ctx: Context): PageOutput => newsView(ctx, ctx.language.news[0]);

export const newsArticle =
  (article: Article) =>
  (ctx: Context): PageOutput =>
    newsView(ctx, article);

export const extraPage =
  (article: Article) =>
  (ctx: Context): PageOutput => ({ main: frame(articleView(ctx, article), true) });

/** The results are filled in by src/client/main.ts. */
export function search(ctx: Context): PageOutput {
  const ui = ctx.content.interface;
  return {
    main: frame(
      html`<section class="brudhi-article search-page" data-index="${ctx.fromRoot(`/assets/search-${ctx.language.code}.json`)}" data-root="${ctx.fromRoot("/")}">
<h1>${ui.searchTitle}</h1>
<p class="search-status" data-results="${ui.searchResults}" data-none="${ui.searchNoResults}" aria-live="polite">${ui.searchHint}</p>
<ul class="search-results"></ul>
</section>`,
      true,
    ),
  };
}

export function notFound(ctx: Context): PageOutput {
  const ui = ctx.content.interface;
  return {
    main: frame(
      html`<section class="brudhi-article">
<h1>${ui.notFoundTitle}</h1>
<p>${ui.notFoundText}</p>
<p><a class="linkedin-link" href="${ctx.fromRoot("/")}">${ui.backToHome}</a></p>
</section>`,
      true,
    ),
  };
}
