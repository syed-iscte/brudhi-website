import {
  allRoomsSolved,
  hintsUsed,
  keysFound,
  ROOMS,
  suggestedRoom,
  type PuzzleId,
} from "../../logic/machine.ts";
import { scoreOf } from "../../logic/scoring.ts";
import { fill } from "../../logic/share.ts";
import type { App } from "../app.ts";
import { bulbIcon, garland, keyIcon, padlock, roof, roomArt } from "../art.ts";
import { h, picture } from "../dom.ts";
import { heading, speaker, starRow, topBar } from "./parts.ts";

export function hubScreen(app: App): HTMLElement {
  const { content, game, last } = app;
  const { texts, story, scoring } = content;
  const ready = allRoomsSolved(game);
  const suggested = suggestedRoom(game);
  const keys = keysFound(game);
  const { stars } = scoreOf(game, scoring);

  const enter = (puzzle: PuzzleId) => (): void => app.send({ type: "enter", puzzle });

  const windows = ROOMS.map((id) => {
    const { solved } = game.puzzles[id];
    const state = solved ? "solved" : id === suggested ? "next" : "locked";
    const fresh = solved && last.event === "leave" && last.solved === id;
    return h(
      "button",
      { class: `window ${state}${fresh ? " fresh" : ""}`, type: "button", onclick: enter(id), "data-room": id },
      h("span", { class: "glass" }, picture(roomArt(id)), (!solved || fresh) && picture(padlock())),
      h("span", { class: "window-name" }, content[id].name),
      h(
        "span",
        { class: "window-state" },
        solved
          ? [texts.roomDone, " ", starRow(stars[id], texts)]
          : id === suggested
            ? texts.roomNext
            : texts.roomLocked,
      ),
    );
  });

  const vault = h(
    "button",
    { class: `vault ${ready ? "next" : "locked"}`, type: "button", disabled: !ready, onclick: enter("finale") },
    picture(roomArt("finale")),
    h(
      "span",
      {},
      h("strong", {}, content.finale.name),
      h("small", {}, ready ? texts.vaultReady : texts.vaultLocked),
    ),
  );

  const comment =
    last.event === "continue"
      ? story.silas.returning
      : keys === 0
        ? story.silas.welcome
        : story.silas.nextRoom[Math.min(keys, 4) - 1]!;

  // The room that was just solved has done its little show once.
  delete last.solved;

  return h(
    "div",
    { class: "screen hub-screen" },
    topBar(app),
    h(
      "div",
      { class: "hub-head" },
      heading(texts.hubTitle),
      h("p", {}, ready ? texts.hubReady : texts.hubText),
      h(
        "p",
        { class: "chips" },
        h("span", {}, picture(keyIcon()), fill(texts.keys, { count: keys, total: ROOMS.length + 1 })),
        h(
          "span",
          {},
          picture(bulbIcon()),
          fill(texts.hints, { count: scoring.hints - hintsUsed(game), total: scoring.hints }),
        ),
      ),
    ),
    h(
      "aside",
      { class: "silas-says" },
      speaker("silas", keys >= 3 ? "shocked" : "grumpy"),
      h("p", { class: "bubble" }, comment),
    ),
    h(
      "div",
      { class: "building" },
      picture(roof()),
      h("div", { class: "wall" }, picture(garland()), h("div", { class: "windows" }, windows), vault),
    ),
  );
}
