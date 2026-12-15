/** What every page template receives, and the link handling they share. */
import fs from "node:fs";
import path from "node:path";
import { MAIN_LANGUAGE, PUBLIC, type Language, type Report } from "./content.ts";
import { html, rich, type Html } from "./html.ts";
import type { Content, Link, Site } from "./schema.ts";

export interface PageOutput {
  main: Html;
  /** Extra HTML for <head>. */
  head?: Html;
}

export interface PageDefinition {
  /** Address within a language, for example "/about/our-team/". */
  url: string;
  /** Content file shown in error messages. */
  source: string;
  /** Stylesheet in src/styles, without ".css". */
  style: string;
  title: string;
  description: string;
  image?: string | undefined;
  isHome?: boolean;
  hideFromSearch?: boolean;
  render: (ctx: Context) => PageOutput;
  /** Only for pages that do not use the normal header, menu, and footer, such as the game. */
  layout?: Layout;
}

export interface LayoutOptions {
  /** Full website address, such as "https://example.org/brudhi/". Empty while working locally. */
  siteUrl: string;
  /** Added to file addresses so that browsers fetch new versions. */
  version: string;
  /** Languages that have their own content folder. */
  translated: readonly string[];
}

export type Layout = (ctx: Context, output: PageOutput, options: LayoutOptions) => string;

export const NOT_FOUND = "/404.html";

/** English lives at "/", other languages at "/pt/", "/es/" and so on. */
export const languagePrefix = (code: string): string =>
  code === MAIN_LANGUAGE ? "/" : `/${code}/`;

export class Context {
  readonly site: Site;
  readonly language: Language;
  readonly page: PageDefinition;
  readonly #urls: ReadonlySet<string>;
  readonly #report: Report;
  readonly #basePath: string;
  /** The file named in error messages. */
  #source: string;

  constructor(options: {
    site: Site;
    language: Language;
    page: PageDefinition;
    urls: ReadonlySet<string>;
    report: Report;
    basePath: string;
  }) {
    this.site = options.site;
    this.language = options.language;
    this.page = options.page;
    this.#urls = options.urls;
    this.#report = options.report;
    this.#basePath = options.basePath;
    this.#source = options.page.source;
  }

  get content(): Content {
    return this.language.content;
  }

  /** Problems found while rendering this part belong to another file than the page itself. */
  from(source: string, render: () => Html): Html {
    const previous = this.#source;
    this.#source = source;
    const result = render();
    this.#source = previous;
    return result;
  }

  /** Where this page is published, for example "/pt/about/". */
  get address(): string {
    return languagePrefix(this.language.code) + this.page.url.slice(1);
  }

  /** Turns an address starting with "/" into one that works wherever the site is hosted. */
  fromRoot(target: string): string {
    // GitHub Pages shows 404.html at any address, so it cannot use relative links.
    if (this.page.url === NOT_FOUND) return this.#basePath + target.slice(1);
    const depth = this.address.split("/").length - 2;
    return "../".repeat(depth) + target.slice(1) || "./";
  }

  /** Checks a link from a content file and prepares it for this page. */
  href(link: string): string {
    if (/^(https?:|mailto:|tel:|#)/.test(link)) return link;
    if (!link.startsWith("/")) {
      this.#report.error(
        this.#source,
        `The link "${link}" should start with "/" for a page on this website, or with "https://" for another website.`,
      );
      return link;
    }
    const [address = "/", section] = link.split("#");
    if (/^\/(images|documents)\//.test(address)) return this.file(address);
    const page = address.endsWith("/") ? address : `${address}/`;
    if (!this.#urls.has(page)) {
      this.#report.error(
        this.#source,
        `The link "${link}" does not lead to any page. Available pages: ${[...this.#urls].sort().join("  ")}`,
      );
      return link;
    }
    if (section && page === this.page.url) return `#${section}`;
    const target = this.fromRoot(languagePrefix(this.language.code) + page.slice(1));
    return section ? `${target}#${section}` : target;
  }

  /** Checks that a picture or document exists. */
  file(address: string): string {
    if (/^https?:/.test(address)) return address;
    const name = decodeURI(address);
    const exists = fs.existsSync(path.join(PUBLIC, name));
    // Windows ignores capital letters in file names, but GitHub Pages does not.
    const sameCase =
      exists &&
      fs.readdirSync(path.join(PUBLIC, path.posix.dirname(name))).includes(path.posix.basename(name));
    if (!sameCase)
      this.#report.error(
        this.#source,
        exists
          ? `"${name}" exists, but with different capital letters. They must match exactly.`
          : `The file "${name}" does not exist. It should be at public${name}`,
      );
    return this.fromRoot(encodeURI(name));
  }

  /** Attributes for <a>: links to other websites open in a new tab. */
  link(url: string): Html {
    const href = this.href(url);
    return /^https?:/.test(href)
      ? html`href="${href}" target="_blank" rel="noopener"`
      : html`href="${href}"`;
  }

  button(link: Link, className: string): Html {
    return html`<a class="${className}" ${this.link(link.url)}>${rich(link.label)}</a>`;
  }

  image(address: string, alt: string, className?: string): Html {
    return html`<img ${className && html`class="${className}" `}src="${this.file(address)}" alt="${alt}" loading="lazy" decoding="async">`;
  }

  date(date: string): string {
    const { code } = this.language;
    return new Intl.DateTimeFormat(code === MAIN_LANGUAGE ? "en-GB" : code, {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(date));
  }
}
