/** Tiny HTML helpers. Everything placed inside html`...` is escaped unless it is already HTML. */
export class Html {
  readonly value: string;
  constructor(value: string) {
    this.value = value;
  }
  toString(): string {
    return this.value;
  }
}

type Part = Html | string | number | false | null | undefined | Part[];

export const escape = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const render = (part: Part): string => {
  if (part === false || part === null || part === undefined) return "";
  if (Array.isArray(part)) return part.map(render).join("");
  return part instanceof Html ? part.value : escape(String(part));
};

export function html(strings: TemplateStringsArray, ...parts: Part[]): Html {
  return new Html(strings.reduce((out, s, i) => out + render(parts[i - 1]) + s));
}

export const raw = (value: string): Html => new Html(value);

/** Text from a content file: supports **bold**, *italic* and \n for a new line. */
export const rich = (value: string): Html =>
  new Html(
    escape(value)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(\S(?:.*?\S)?)\*/g, "<em>$1</em>")
      .replaceAll("\n", "<br>"),
  );

export const each = <T>(items: readonly T[], view: (item: T, index: number) => Html): Html =>
  new Html(items.map((item, i) => view(item, i).value).join("\n"));

export const stripTags = (value: string): string =>
  value
    .replace(/<(script|style|form|object)[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .trim();
