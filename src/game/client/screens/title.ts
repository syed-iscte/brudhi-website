import { hasStarted } from "../../logic/machine.ts";
import { drawRequests } from "../../logic/random.ts";
import { seasonOn } from "../../logic/season.ts";
import type { App } from "../app.ts";
import { dialog, h } from "../dom.ts";
import { heading, topBar } from "./parts.ts";

/** Starts a new game with other requests on the data access desk. */
export async function startAgain(app: App, ask: boolean): Promise<void> {
  const { access, texts } = app.content;
  if (ask && !(await dialog(texts.startAgain, h("p", {}, texts.startAgainConfirm), texts.close, texts.startAgain)))
    return;
  app.send({ type: "start", requests: drawRequests(access.requests, access.perGame) });
}

export function titleScreen(app: App): HTMLElement {
  const { story, texts } = app.content;
  const started = hasStarted(app.game);
  const help = (): void => {
    void dialog(
      texts.howItWorks,
      h("ul", {}, story.howItWorks.map((line) => h("li", {}, line))),
      texts.close,
    );
  };
  return h(
    "div",
    { class: "screen title-screen" },
    topBar(app),
    h(
      "div",
      { class: "title-text" },
      h("p", { class: "greeting" }, story.greetings[seasonOn(new Date())]),
      heading(story.title, "game-title"),
      h("p", { class: "subtitle" }, story.subtitle),
      h("p", { class: "premise" }, story.premise),
      h(
        "div",
        { class: "row" },
        started &&
          h(
            "button",
            { class: "btn btn-main", type: "button", onclick: () => app.send({ type: "continue" }) },
            texts.continue,
          ),
        h(
          "button",
          {
            class: started ? "btn" : "btn btn-main",
            type: "button",
            onclick: () => void startAgain(app, started),
          },
          started ? texts.startAgain : texts.start,
        ),
        h("button", { class: "btn btn-quiet", type: "button", onclick: help }, texts.howItWorks),
      ),
    ),
  );
}
