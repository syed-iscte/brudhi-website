/** Pieces that several screens share. */
import type { Fact, Mood, Texts } from "../../schema.ts";
import { fill } from "../../logic/share.ts";
import type { App } from "../app.ts";
import { elf, silas, soundIcon, starIcon } from "../art.ts";
import { h, picture, type Child } from "../dom.ts";
import { soundIsOn, toggleSound } from "../sound.ts";

export function soundButton(texts: Texts): HTMLElement {
  const button = h("button", { class: "icon-btn", type: "button", onclick: () => show(toggleSound()) });
  const show = (on: boolean): void => {
    button.replaceChildren(picture(soundIcon(on)));
    button.setAttribute("aria-label", on ? texts.soundOff : texts.soundOn);
    button.title = on ? texts.soundOff : texts.soundOn;
  };
  show(soundIsOn());
  return button;
}

/** The bar at the top: the logo or a way back on the left, and the sound on the right. */
export function topBar(app: App, left?: Child, right?: Child): HTMLElement {
  const { texts } = app.content;
  return h(
    "header",
    { class: "top-bar" },
    left ??
      h(
        "a",
        { class: "logo", href: app.site.url, title: texts.backToSite },
        h("img", { src: app.site.logo, alt: texts.backToSite, width: 1024, height: 363 }),
      ),
    h("div", { class: "top-tools" }, right, soundButton(texts)),
  );
}

export const heading = (text: string, className = ""): HTMLElement =>
  h("h1", { tabindex: "-1", class: className }, text);

export const speaker = (who: "silas" | "elf", mood: Mood = "grumpy"): SVGElement =>
  picture(who === "silas" ? silas(mood) : elf());

export const starRow = (count: number, texts: Texts): HTMLElement =>
  h(
    "span",
    { class: "stars", role: "img", "aria-label": fill(texts.stars, { count }) },
    [1, 2, 3].map((i) => picture(starIcon(i <= count))),
  );

const longDate = (date: string): string =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));

export function factCards(facts: readonly Fact[], texts: Texts): HTMLElement {
  const dates = facts.flatMap((fact) => (fact.reviewed && fact.lastReviewed) || []).sort();
  const oldest = dates.length === facts.length ? dates[0] : undefined;
  return h(
    "section",
    { class: "facts" },
    h("h2", {}, texts.factsTitle),
    facts.map((fact) =>
      h(
        "article",
        { class: "fact" },
        h("p", {}, fact.text),
        h(
          "a",
          { href: fact.sourceUrl, target: "_blank", rel: "noopener" },
          fill(texts.source, { name: fact.sourceLabel }),
        ),
      ),
    ),
    h(
      "p",
      { class: "disclaimer" },
      texts.disclaimer,
      " ",
      oldest === undefined ? texts.notReviewed : fill(texts.reviewed, { date: longDate(oldest) }),
    ),
  );
}
