/** The frame around every puzzle: rounds, hints, comments, and the key at the end. */
import { hintsUsed, type PuzzleId } from "../../logic/machine.ts";
import { starsFor } from "../../logic/scoring.ts";
import { fill } from "../../logic/share.ts";
import type { Mood } from "../../schema.ts";
import type { App } from "../app.ts";
import { backIcon, bulbIcon, keyIcon, roomArt } from "../art.ts";
import { animate, bringIntoView, h, picture } from "../dom.ts";
import { play } from "../sound.ts";
import type { MountedStage, RoomModule, Stage, StageHost } from "../stage.ts";
import { factCards, heading, speaker, starRow, topBar } from "./parts.ts";

const MODULES: Record<PuzzleId, () => Promise<RoomModule>> = {
  sorting: () => import("../rooms/sorting.ts"),
  border: () => import("../rooms/border.ts"),
  rights: () => import("../rooms/rights.ts"),
  access: () => import("../rooms/access.ts"),
  finale: () => import("../rooms/finale.ts"),
};

export function roomScreen(app: App, id: PuzzleId): HTMLElement {
  const { content } = app;
  const { texts } = content;
  const room = content[id];
  let mounted: MountedStage | undefined;
  let mistakes = 0;

  const body = h("div", { class: "stage" }, h("p", { class: "count" }, texts.loading));
  const coach = h("div", { class: "coach" });
  const message = h("p", { role: "status" });
  const hintButton = h("button", { class: "btn btn-hint", type: "button", onclick: askHint });
  const screen = h(
    "div",
    { class: `screen room-screen room-${id}` },
    topBar(
      app,
      h(
        "button",
        {
          class: "btn btn-back",
          type: "button",
          "aria-label": texts.backToHub,
          onclick: () => app.send({ type: "leave" }),
        },
        picture(backIcon()),
        texts.back,
      ),
      hintButton,
    ),
    h(
      "div",
      { class: "room-head" },
      picture(roomArt(id)),
      h("div", {}, heading(room.name), h("p", { class: "idea" }, room.idea)),
    ),
    body,
    coach,
  );

  const hintsLeft = (): number => content.scoring.hints - hintsUsed(app.game);

  function showHints(): void {
    hintButton.replaceChildren(
      picture(bulbIcon()),
      h("span", {}, texts.hintButton),
      h("span", { class: "badge", "aria-hidden": "true" }, String(hintsLeft())),
      h(
        "span",
        { class: "sr-only" },
        fill(texts.hints, { count: hintsLeft(), total: content.scoring.hints }),
      ),
    );
  }

  function askHint(): void {
    if (hintsLeft() <= 0) {
      say("elf", texts.noHintsLeft);
      return;
    }
    if (!mounted?.hint()) return;
    app.send({ type: "hint", available: content.scoring.hints });
    showHints();
    say("elf", texts.hintUsed);
  }

  function say(who: "silas" | "elf", text: string, kind = "", mood: Mood = "grumpy"): void {
    message.textContent = text;
    coach.className = `coach coach-${who} ${kind}`;
    coach.replaceChildren(speaker(who, mood), message);
    animate(coach, "speak");
  }

  function playStage(stages: readonly Stage[], index: number): void {
    const stage = stages[index]!;
    const host: StageHost = {
      texts,
      tell: (text) => say("elf", text),
      silas: (text) => say("silas", text),
      good: (text) => {
        play("right");
        say("elf", text, "good");
      },
      bad: (text) => {
        app.send({ type: "mistake" });
        play("wrong");
        say("elf", text ?? texts.wrong[mistakes++ % texts.wrong.length]!, "bad");
      },
      solved: () => finish(stages, index),
    };
    const title = h(
      "h2",
      { tabindex: "-1" },
      stages.length > 1 &&
        h("span", { class: "count" }, fill(texts.round, { count: index + 1, total: stages.length })),
      stage.title || stage.instruction,
    );
    const instruction = index === 0 ? room.task : "";
    mounted = stage.mount(host);
    body.replaceChildren(
      h("div", { class: "stage-head" }, instruction && h("p", {}, instruction), title),
      stage.title ? h("p", { class: "instruction" }, stage.instruction) : "",
      mounted.element,
    );
    animate(body, "arrive");
    if (index > 0) {
      scrollTo(0, 0);
      title.focus({ preventScroll: true });
    }
  }

  function finish(stages: readonly Stage[], index: number): void {
    mounted = undefined;
    const more = index + 1 < stages.length;
    if (!more) app.send({ type: "solved" });
    const button = h(
      "button",
      {
        class: "btn btn-main",
        type: "button",
        onclick: () => (more ? playStage(stages, index + 1) : reveal()),
      },
      more ? texts.nextRound : texts.next,
    );
    body.append(h("div", { class: "row" }, button));
    button.focus({ preventScroll: true });
    bringIntoView(button, "center");
  }

  function reveal(): void {
    play("key");
    const finale = id === "finale";
    const stars = finale ? 0 : starsFor(app.game.puzzles[id], content.scoring.room);
    const title = heading(finale ? texts.vaultDone : texts.keyFound);
    hintButton.remove();
    screen.querySelector(".room-head")?.remove();
    screen.classList.add("revealed");
    body.replaceChildren(
      h(
        "div",
        { class: "reveal" },
        picture(finale ? roomArt(id) : keyIcon()),
        title,
        !finale && starRow(stars, texts),
        h("p", { class: "done" }, room.done),
      ),
      factCards(room.facts, texts),
      h(
        "div",
        { class: "row" },
        h(
          "button",
          { class: "btn btn-main", type: "button", onclick: () => app.send({ type: "leave" }) },
          finale ? texts.openVault : texts.takeKey,
        ),
      ),
    );
    coach.remove();
    scrollTo(0, 0);
    title.focus({ preventScroll: true });
  }

  if (app.game.puzzles[id].solved) {
    reveal();
    return screen;
  }
  showHints();
  say("silas", room.silas);
  MODULES[id]()
    .then((module) => playStage(module.stages(content, app.game.requests), 0))
    .catch((error: unknown) => {
      console.error(error);
      body.replaceChildren(h("p", { role: "alert" }, texts.loadFailed));
    });
  return screen;
}
