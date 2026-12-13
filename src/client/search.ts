/** The search page. It looks through a small index file made during the build. */
interface Entry {
  url: string;
  title: string;
  text: string;
}

/** Lower case and without accents, so "sergio" also finds "Sérgio". */
const simplify = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

function excerpt(text: string, word: string): string {
  const position = Math.max(0, simplify(text).indexOf(word));
  const start = position < 80 ? 0 : text.indexOf(" ", position - 80) + 1;
  const end = start + 220;
  return `${start > 0 ? "… " : ""}${text.slice(start, end).trim()}${end < text.length ? " …" : ""}`;
}

export async function setUpSearch(): Promise<void> {
  const page = document.querySelector<HTMLElement>(".search-page");
  const query = new URLSearchParams(location.search).get("q")?.trim();
  if (!page || !query) return;
  const input = document.querySelector<HTMLInputElement>(".site-search input");
  if (input) input.value = query;

  const { index, root } = page.dataset;
  const entries = (await (await fetch(index!)).json()) as Entry[];
  const words = simplify(query).split(/\s+/);
  const matches = entries
    .map((entry) => {
      const title = simplify(entry.title);
      const text = simplify(entry.text);
      const found = words.every((word) => title.includes(word) || text.includes(word));
      const score = words.reduce(
        (sum, word) => sum + (title.includes(word) ? 20 : 0) + text.split(word).length - 1,
        0,
      );
      return { entry, found, score };
    })
    .filter((match) => match.found)
    .sort((a, b) => b.score - a.score);

  const status = page.querySelector<HTMLElement>(".search-status")!;
  const label = matches.length > 0 ? status.dataset["results"] : status.dataset["none"];
  status.textContent = `${label} “${query}”`;
  page.querySelector(".search-results")!.append(
    ...matches.map(({ entry }) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = root + entry.url;
      link.textContent = entry.title;
      const text = document.createElement("p");
      text.textContent = excerpt(entry.text, words[0]!);
      item.append(link, text);
      return item;
    }),
  );
}
