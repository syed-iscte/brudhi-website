import type { App } from "../app.ts";
import { panels } from "../art.ts";
import { animate, h, picture } from "../dom.ts";
import { heading, topBar } from "./parts.ts";

export function introScreen(app: App): HTMLElement {
  const { story, texts } = app.content;
  const art = panels();
  const card = h("article", { class: "panel" });
  const dots = h("p", { class: "dots", "aria-hidden": "true" }, story.panels.map(() => h("i")));
  const next = h("button", { class: "btn btn-main", type: "button", onclick: () => show(current + 1) });
  let current = 0;

  function show(index: number): void {
    const panel = story.panels[index];
    if (!panel) {
      app.send({ type: "introDone" });
      return;
    }
    current = index;
    const title = heading(panel.title);
    card.replaceChildren(picture(art[index % art.length]!), title, h("p", {}, panel.text));
    [...dots.children].forEach((dot, i) => dot.classList.toggle("on", i === index));
    next.textContent = index === story.panels.length - 1 ? texts.toHealthCentre : texts.next;
    animate(card, "arrive");
    title.focus({ preventScroll: true });
  }

  show(0);
  return h(
    "div",
    { class: "screen intro-screen" },
    topBar(
      app,
      undefined,
      h(
        "button",
        { class: "btn btn-quiet", type: "button", onclick: () => app.send({ type: "introDone" }) },
        texts.skip,
      ),
    ),
    card,
    dots,
    h("div", { class: "row" }, next),
  );
}
