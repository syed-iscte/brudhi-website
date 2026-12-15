/** The list of pages: which address shows which content file, template and stylesheet. */
import type { Article, Language } from "./content.ts";
import { gamePages } from "./game/page.ts";
import type { GameContent } from "./game/schema.ts";
import { NOT_FOUND, type PageDefinition } from "./page.ts";
import { about } from "./templates/about.ts";
import { extraPage, news, newsArticle, notFound, search } from "./templates/article.ts";
import { home } from "./templates/home.ts";
import { join } from "./templates/join.ts";
import { knowledge } from "./templates/knowledge.ts";
import {
  europeanProjects,
  pastProjects,
  projects,
  projectsWeContributeTo,
  projectsWeLead,
} from "./templates/projects.ts";
import { team } from "./templates/team.ts";

const MAIN_PAGES = {
  home: { url: "/", render: home },
  about: { url: "/about/", render: about },
  team: { url: "/about/our-team/", render: team },
  projects: { url: "/projects/", render: projects },
  "european-projects": { url: "/projects/european/", render: europeanProjects },
  "projects-we-lead": { url: "/projects/european/we-lead/", render: projectsWeLead },
  "projects-we-contribute-to": {
    url: "/projects/european/we-contribute-to/",
    render: projectsWeContributeTo,
  },
  "past-projects": { url: "/projects/past/", render: pastProjects },
  knowledge: { url: "/knowledge/", render: knowledge },
  join: { url: "/join/", render: join },
} as const;

export function pagesFor(language: Language, game: GameContent): PageDefinition[] {
  const { content, code } = language;
  const ui = content.interface;

  const mainPages = (Object.keys(MAIN_PAGES) as (keyof typeof MAIN_PAGES)[]).map(
    (name): PageDefinition => ({
      ...MAIN_PAGES[name],
      source: `content/${code}/${name}.json`,
      style: name,
      title: content[name].seo.title,
      description: content[name].seo.description,
      isHome: name === "home",
    }),
  );

  const fromArticle = (article: Article, url: string): Omit<PageDefinition, "render"> => ({
    url,
    source: article.file,
    style: "article",
    title: article.title,
    description: article.summary ?? article.title,
    image: article.image,
  });

  return [
    ...mainPages,
    {
      url: "/news/",
      source: language.news[0]?.file ?? `content/${code}/news.json`,
      style: "article",
      title: content.news.seo.title,
      description: content.news.seo.description,
      render: news,
    },
    ...language.news.map((article) => ({
      ...fromArticle(article, `/news/${article.slug}/`),
      render: newsArticle(article),
    })),
    ...language.extraPages.map((article) => ({
      ...fromArticle(article, `/${article.slug}/`),
      render: extraPage(article),
    })),
    ...gamePages(game),
    {
      url: "/search/",
      source: `content/${code}/interface.json`,
      style: "article",
      title: ui.searchTitle,
      description: ui.searchHint,
      hideFromSearch: true,
      render: search,
    },
    {
      url: NOT_FOUND,
      source: `content/${code}/interface.json`,
      style: "article",
      title: ui.notFoundTitle,
      description: ui.notFoundText,
      hideFromSearch: true,
      render: notFound,
    },
  ];
}
