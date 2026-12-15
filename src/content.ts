/** Reads and checks everything in content/ and public/. */
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import type { z } from "zod";
import {
  articleSchema,
  contentSchemas,
  siteSchema,
  type ArticleInfo,
  type Content,
  type ContentName,
  type Site,
} from "./schema.ts";

export const ROOT = path.resolve(import.meta.dirname, "..");
export const CONTENT = path.join(ROOT, "content");
export const PUBLIC = path.join(ROOT, "public");
export const MAIN_LANGUAGE = "en";

export interface Article extends ArticleInfo {
  slug: string;
  body: string;
  file: string;
}

export interface Language {
  code: string;
  content: Content;
  news: Article[];
  extraPages: Article[];
}

/** Collects everything that needs fixing, so people see the full list in one go. */
export class Report {
  readonly errors = new Set<string>();
  readonly warnings = new Set<string>();
  error(file: string, message: string): void {
    this.errors.add(`${file}\n      ${message}`);
  }
  warn(file: string, message: string): void {
    this.warnings.add(`${file}\n      ${message}`);
  }
}

/** Tidies what Pages CMS writes: it stores empty texts, lists, and groups for cleared fields. */
function withoutEmpty(value: unknown): unknown {
  if (value === null || value === "") return undefined;
  if (Array.isArray(value)) {
    const items = value.map(withoutEmpty).filter((item) => item !== undefined);
    return items.length > 0 ? items : undefined;
  }
  if (typeof value !== "object") return value;
  const entries = Object.entries(value)
    .map(([key, item]) => [key, withoutEmpty(item)] as const)
    .filter(([, item]) => item !== undefined);
  if (entries.length === 0) return undefined;
  const result: Record<string, unknown> = Object.fromEntries(entries);
  // The visual editor has two boxes for a link: a page of this website, or another link.
  if ("website" in result) {
    result["url"] = result["website"];
    delete result["website"];
  }
  return result;
}

export const relative = (file: string): string => path.relative(ROOT, file).replaceAll("\\", "/");

export function readJson(file: string, report: Report): unknown {
  // Windows editors sometimes add an invisible mark at the start of the file.
  const source = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
  try {
    return withoutEmpty(JSON.parse(source)) ?? {};
  } catch (error) {
    const reason = (error as Error).message.replace(/\s+/g, " ");
    report.error(
      relative(file),
      `This file is not valid JSON. Usually a comma or a quotation mark is missing or extra, on or just before the line mentioned here: ${reason}`,
    );
    return undefined;
  }
}

export function validate<T>(
  schema: z.ZodType<T>,
  data: unknown,
  file: string,
  report: Report,
): T | undefined {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  for (const issue of result.error.issues) {
    const where = issue.path
      .map((key) => (typeof key === "number" ? `item ${key + 1}` : String(key)))
      .join(" > ");
    const missing = issue.code === "invalid_type" && /received undefined/.test(issue.message);
    const message =
      issue.code === "unrecognized_keys"
        ? `unknown field "${issue.keys.join('", "')}". Check the spelling.`
        : missing
          ? "this field is missing or empty."
          : `${issue.message}.`;
    report.error(file, where ? `${where}: ${message}` : message);
  }
  return undefined;
}

/** Uses English wherever a translation is missing or left empty. */
function withFallback(english: unknown, translated: unknown): unknown {
  if (translated === undefined || translated === "") return english;
  const isObject = (v: unknown): v is Record<string, unknown> =>
    typeof v === "object" && v !== null && !Array.isArray(v);
  if (!isObject(english) || !isObject(translated)) return translated;
  const merged: Record<string, unknown> = { ...translated };
  for (const key of Object.keys(english)) merged[key] = withFallback(english[key], translated[key]);
  return merged;
}

const newestFirst = (a: Article, b: Article): number => (b.date ?? "").localeCompare(a.date ?? "");

/** Reads the lines between the --- marks. */
function readDetails(source: string, file: string, report: Report): Record<string, unknown> {
  try {
    // "failsafe" keeps every value as text, so a title such as 2026 stays a title.
    const details: unknown = withoutEmpty(parseYaml(source, { schema: "failsafe" }));
    if (typeof details === "object" && details !== null && !Array.isArray(details))
      return details as Record<string, unknown>;
  } catch {
    // People do not know the rules of YAML, such as quotation marks around "Part 1: Start".
  }
  const details: Record<string, string> = {};
  for (const line of source.split("\n")) {
    if (!line.trim()) continue;
    const colon = line.indexOf(":");
    if (colon < 1) {
      report.error(file, `This line should look like "title: My title": ${line}`);
      continue;
    }
    const value = line
      .slice(colon + 1)
      .trim()
      .replace(/^"(.*)"$/, "$1");
    if (value) details[line.slice(0, colon).trim()] = value;
    if (value.includes(": ") && !line.trimEnd().endsWith('"'))
      report.warn(file, `Put quotation marks around this text, because it contains a colon: ${line}`);
  }
  return details;
}

/** Reads the Markdown files in a folder. Files starting with "_" are drafts and are skipped. */
function readArticles(folder: string, needsDate: boolean, report: Report): Article[] {
  if (!fs.existsSync(folder)) return [];
  const articles: Article[] = [];
  for (const name of fs.readdirSync(folder)) {
    if (!name.endsWith(".md") || name.startsWith("_")) continue;
    const file = relative(path.join(folder, name));
    const source = fs
      .readFileSync(path.join(folder, name), "utf8")
      .replace(/^﻿/, "")
      .replaceAll("\r\n", "\n");
    const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(source);
    if (!match) {
      report.error(file, 'The file must start with a block of details between two "---" lines.');
      continue;
    }
    const info = readDetails(match[1]!, file, report);
    if (info["draft"] === "true") continue;
    const fileSlug = name
      .replace(/\.md$/, "")
      .replace(/^\d{4}-\d{2}-\d{2}-/, "")
      .normalize("NFKD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!fileSlug) {
      report.error(
        file,
        "The file name needs letters from a to z or numbers, for example 2026-07-09-seoul-meeting.md",
      );
      continue;
    }
    const details = validate(articleSchema, info, file, report);
    if (!details) continue;
    if (needsDate && !details.date)
      report.error(file, "date: this field is missing, for example date: 2026-07-09");
    if (details.date && Number.isNaN(Date.parse(details.date))) {
      report.error(file, `date: ${details.date} is not a real date.`);
      continue;
    }
    const slug = (!needsDate && details.address?.slice(1, -1)) || fileSlug;
    if (articles.some((other) => other.slug === slug)) {
      report.error(
        file,
        needsDate
          ? "Another file has the same name apart from the date. Rename one of them."
          : `Another page already uses the address /${slug}/. Choose a different one.`,
      );
      continue;
    }
    articles.push({ ...details, slug, body: match[2]!, file });
  }
  return articles.sort(newestFirst);
}

/** Reads one language folder. Anything it lacks is taken from `english`. */
function readLanguage(
  code: string,
  english: Language | undefined,
  englishFiles: Map<ContentName, unknown>,
  report: Report,
): Language | undefined {
  const folder = path.join(CONTENT, code);
  const names = Object.keys(contentSchemas) as ContentName[];
  const content: Partial<Record<ContentName, unknown>> = {};

  for (const name of fs.readdirSync(folder)) {
    if (name.endsWith(".json") && !names.some((known) => `${known}.json` === name))
      report.error(
        `content/${code}/${name}`,
        "The website does not use a file with this name. Check the spelling.",
      );
  }
  for (const name of names) {
    const file = path.join(folder, `${name}.json`);
    let data: unknown;
    if (fs.existsSync(file)) {
      data = readJson(file, report);
      if (data === undefined) continue;
    } else if (!english) {
      report.error(relative(file), "This file is missing.");
      continue;
    }
    if (english) data = withFallback(englishFiles.get(name), data);
    else englishFiles.set(name, data);
    const checked = validate(
      contentSchemas[name] as z.ZodType<unknown>,
      data,
      relative(file),
      report,
    );
    if (checked !== undefined) content[name] = checked;
  }

  // Articles without a translation appear in English.
  const withEnglish = (items: Article[], originals: Article[] = []): Article[] =>
    [...items, ...originals.filter((o) => !items.some((i) => i.slug === o.slug))].sort(newestFirst);
  const news = withEnglish(readArticles(path.join(folder, "news"), true, report), english?.news);
  const extraPages = withEnglish(
    readArticles(path.join(folder, "pages"), false, report),
    english?.extraPages,
  );

  if (names.some((name) => content[name] === undefined)) return undefined;
  return { code, content: content as Content, news, extraPages };
}

export function loadEverything(
  report: Report,
): { site: Site; languages: Language[] } | undefined {
  const siteData = readJson(path.join(CONTENT, "site.json"), report);
  const site =
    siteData === undefined
      ? undefined
      : validate(siteSchema, siteData, "content/site.json", report);

  const englishFiles = new Map<ContentName, unknown>();
  const english = readLanguage(MAIN_LANGUAGE, undefined, englishFiles, report);
  if (!site || !english) return undefined;

  const languages = [english];
  for (const entry of fs.readdirSync(CONTENT, { withFileTypes: true })) {
    // A folder starting with "_" is a translation that is still in progress.
    if (!entry.isDirectory() || entry.name === MAIN_LANGUAGE || entry.name.startsWith("_"))
      continue;
    if (!site.languages.some((language) => language.code === entry.name)) {
      report.error(
        `content/${entry.name}`,
        `Add "${entry.name}" to the "languages" list in content/site.json.`,
      );
      continue;
    }
    const language = readLanguage(entry.name, english, englishFiles, report);
    if (language) languages.push(language);
  }
  return { site, languages };
}

/** Warns about pictures that would make the site slow. */
export function checkImageSizes(report: Report): void {
  const folder = path.join(PUBLIC, "images");
  for (const name of fs.readdirSync(folder, { recursive: true, encoding: "utf8" })) {
    const size = fs.statSync(path.join(folder, name)).size;
    if (size > 1_000_000)
      report.warn(
        `public/images/${name.replaceAll("\\", "/")}`,
        `This picture is ${(size / 1_000_000).toFixed(1)} MB. Please shrink it below 1 MB (squoosh.app is a free tool for this).`,
      );
  }
}
