/** Silas changes his mind, and the clock strikes twelve. */
import type { App } from "../app.ts";
import { midnightClock } from "../art.ts";
import { animate, h, picture } from "../dom.ts";
import { play } from "../sound.ts";
import { heading, speaker, topBar } from "./parts.ts";

export function endingScreen(app: App): HTMLElement {
  const { story, texts } = app.content;
  const scene = h("div", { class: "scene", "aria-live": "polite" });
  const button = h("button", { class: "btn btn-main", type: "button", onclick: () => show(current + 1) });
  let current = 0;

  function show(index: number): void {
    current = index;
    const line = story.ending[index];
    if (line) {
      const talking = speaker(line.speaker, line.mood);
      scene.className = `scene scene-${line.speaker}`;
      scene.replaceChildren(talking, h("p", { class: "bubble" }, line.text));
      animate(scene, "arrive");
      button.textContent = texts.next;
      return;
    }
    if (index > story.ending.length) {
      app.send({ type: "endingDone" });
      return;
    }
    scene.className = "scene scene-midnight";
    scene.replaceChildren(
      picture(midnightClock()),
      h("p", { class: "midnight" }, texts.midnight),
      h("div", { class: "friends" }, speaker("elf"), speaker("silas", "happy")),
    );
    button.textContent = texts.toResults;
    app.sky.show("fireworks");
    play("midnight");
  }

  show(0);
  return h(
    "div",
    { class: "screen ending-screen" },
    topBar(app),
    heading(app.content.finale.name, "sr-only"),
    scene,
    h("div", { class: "row" }, button),
  );
}
