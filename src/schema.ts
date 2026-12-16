/**
 * Describes what each content file must contain.
 * The build compares every file in content/ with these rules and reports
 * missing or misspelt fields before anything is published.
 */
import { z } from "zod";

const text = z.string().min(1, "must not be empty");
/** A list that may be empty. */
const list = <T extends z.ZodType>(item: T) => z.array(item).default([]);
const paragraphs = z.array(text).min(1);
/** "/projects/" (a page on this site), "#news" (a section), or "https://..." */
const url = text;
/** A file inside the public folder, for example "/images/team/name.jpg" */
const image = text.regex(/^(\/images\/|https:\/\/)/, 'must start with "/images/"');

const link = z.strictObject({ label: text, url });
const seo = z.strictObject({ title: text, description: text });
const picture = z.strictObject({ image, alt: text });
const heading = z.strictObject({ label: text.optional(), title: text, text });
const card = z.strictObject({ icon: text.optional(), title: text, text });
const callToAction = z.strictObject({ title: text, text, buttons: list(link) });

const project = z.strictObject({
  name: text,
  tag: text,
  subtitle: text,
  text,
  role: text.optional(),
  highlights: z.array(text).optional(),
  logo: image,
  link: link.optional(),
});

const hero = z.strictObject({ label: text, title: text, text, buttons: list(link) });

export interface MenuItem {
  label: string;
  url: string;
  children?: MenuItem[] | undefined;
}
const menuItem: z.ZodType<MenuItem> = z.lazy(() =>
  z.strictObject({ label: text, url, children: z.array(menuItem).optional() }),
);

/** content/site.json: settings shared by all languages. */
export const siteSchema = z.strictObject({
  name: text,
  email: text.regex(/@/, "must be an email address"),
  formEndpoint: z.string().default(""),
  /** Without this ID, the website does not use Google Analytics, and asks nothing about cookies. */
  googleAnalytics: z
    .string()
    .regex(/^(G-[A-Z0-9]+)?$/, 'must be a Measurement ID that starts with "G-", such as "G-AB12CD34EF"')
    .default(""),
  logo: image,
  favicon: image,
  shareImage: image,
  /** "googleCode" is only needed when Google Translate uses another code than the folder name. */
  languages: z
    .array(z.strictObject({ code: text, label: text, googleCode: text.optional() }))
    .min(1),
  redirects: z.record(z.string(), z.string()),
});

/** content/<language>/*.json: one entry per file. */
export const contentSchemas = {
  menu: z.strictObject({ items: list(menuItem) }),

  footer: z.strictObject({
    title: text,
    subtitle: text,
    lines: list(text),
    linksTitle: text,
    links: list(link),
    linkedin: url,
    copyright: text,
  }),

  interface: z.strictObject({
    skipToContent: text,
    menuButton: text,
    searchPlaceholder: text,
    searchButton: text,
    chooseLanguage: text,
    searchTitle: text,
    searchResults: text,
    searchNoResults: text,
    searchHint: text,
    notFoundTitle: text,
    notFoundText: text,
    backToHome: text,
    writtenBy: text,
    moreNews: text,
    download: text,
    cookieTitle: text,
    cookieText: text,
    cookieAccept: text,
    cookieReject: text,
    cookieSettings: text,
    privacy: text,
  }),

  home: z.strictObject({
    seo,
    /** The strip above the slideshow, for example for the Christmas game. */
    banner: z
      .strictObject({ show: z.boolean().default(false), title: text, text: text.optional(), button: link })
      .optional(),
    hero: z.strictObject({ images: z.array(image).min(1), title: text, text, buttons: list(link) }),
    about: z.strictObject({ image, alt: text, title: text, paragraphs, button: link }),
    explore: z.strictObject({
      title: text,
      text,
      cards: list(
        z.strictObject({ label: text, title: text, text, action: text, url, image }),
      ),
    }),
    globalHealthRecord: z.strictObject({ title: text, text, button: link, image, alt: text }),
    news: z.strictObject({
      title: text,
      text,
      cards: list(z.strictObject({ label: text, title: text, text, url: url.optional() })),
    }),
  }),

  about: z.strictObject({
    seo,
    hero: z.strictObject({ label: text, title: text, text, image, buttons: list(link) }),
    focusAreas: list(z.strictObject({ icon: text, label: text })),
    whoWeAre: z.strictObject({ title: text, paragraphs, image, alt: text }),
    missionAndVision: list(card),
    objectives: z.strictObject({ title: text, items: list(card) }),
    positioning: z.strictObject({ title: text, text, tags: list(text) }),
    partnerships: list(card),
    commitment: z.strictObject({ title: text, text }),
  }),

  team: z.strictObject({
    seo,
    hero: z.strictObject({ label: text, title: text, text }),
    leader: z.strictObject({
      label: text,
      name: text,
      role: text,
      text,
      photo: image,
      highlights: list(text),
    }),
    members: z.strictObject({
      title: text,
      text,
      people: list(
        z.strictObject({ name: text, role: text, photo: image, linkedin: url.optional() }),
      ),
    }),
    topics: z.strictObject({ title: text, text, items: list(text) }),
    callToAction,
  }),

  projects: z.strictObject({
    seo,
    title: text,
    text,
    intro: z.strictObject({ title: text, text }),
    areas: list(
      z.strictObject({
        badge: text,
        title: text,
        text,
        points: list(text),
        image,
        button: link.optional(),
      }),
    ),
    callToAction,
  }),

  "european-projects": z.strictObject({
    seo,
    hero,
    picture,
    approach: z.strictObject({ ...heading.shape, cards: list(card) }),
    logos: list(picture),
    callToAction,
  }),

  "projects-we-lead": z.strictObject({
    seo,
    hero,
    picture,
    projects: z.strictObject({ ...heading.shape, items: list(project) }),
    callToAction,
  }),

  "projects-we-contribute-to": z.strictObject({
    seo,
    title: text,
    text,
    intro: z.strictObject({ title: text, text }),
    projects: list(project),
  }),

  "past-projects": z.strictObject({
    seo,
    hero,
    picture,
    legacy: z.strictObject({ ...heading.shape, cards: list(card) }),
    projects: z.strictObject({ ...heading.shape, items: list(project) }),
    callToAction,
  }),

  knowledge: z.strictObject({
    seo,
    hero: z.strictObject({ label: text, title: text, text, badge: text }),
    intro: z.strictObject({
      title: text,
      paragraphs,
      note: z.strictObject({ title: text, text }),
    }),
    areas: z.strictObject({ title: text, text, cards: list(card) }),
    timeline: z.strictObject({
      title: text,
      text,
      steps: list(z.strictObject({ title: text, text })),
    }),
    callToAction,
  }),

  join: z.strictObject({
    seo,
    hero: z.strictObject({ label: text, title: text, text, image, buttons: list(link) }),
    intro: z.strictObject({
      label: text,
      title: text,
      paragraphs,
      whoTitle: text,
      who: list(text),
    }),
    opportunities: z.strictObject({ title: text, text, cards: list(card) }),
    topics: z.strictObject({ title: text, text, cards: list(card) }),
    contact: z.strictObject({
      title: text,
      text,
      emailLabel: text,
      details: list(z.strictObject({ label: text, text })),
    }),
    form: z.strictObject({
      title: text,
      text,
      firstName: text,
      lastName: text,
      email: text,
      organisation: text,
      interest: text,
      interestPlaceholder: text,
      interestOptions: list(text),
      message: text,
      messagePlaceholder: text,
      submit: text,
      note: text,
    }),
  }),

  news: z.strictObject({ seo, aboutBrudhi: text }),
};

/** The lines between the --- marks at the top of a news article or extra page. */
export const articleSchema = z.strictObject({
  /** "true" keeps an article off the website. */
  draft: z.enum(["true", "false"]).optional(),
  title: text,
  /** Extra pages only. Without it, the address comes from the file name. */
  address: text
    .regex(
      /^\/([a-z0-9]+(-[a-z0-9]+)*\/)+$/,
      "must be small letters, numbers, and hyphens between two slashes, for example /our-events/",
    )
    .optional(),
  date: text.regex(/^\d{4}-\d{2}-\d{2}$/, "must look like 2026-07-09").optional(),
  location: text.optional(),
  author: text.optional(),
  summary: text.optional(),
  image: image.optional(),
  imageAlt: text.optional(),
  link: url.optional(),
  linkLabel: text.optional(),
});

export type ContentName = keyof typeof contentSchemas;
export type Content = { [K in ContentName]: z.infer<(typeof contentSchemas)[K]> };
export type Site = z.infer<typeof siteSchema>;
export type ArticleInfo = z.infer<typeof articleSchema>;
export type Link = z.infer<typeof link>;
export type Project = z.infer<typeof project>;
