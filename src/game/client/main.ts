/** Starts the game and shows the screen that belongs to the current state. */
import { isPuzzle, type Screen } from "../logic/machine.ts";
import { load, type Store } from "../logic/storage.ts";
import type { GameContent } from "../schema.ts";
import { RunningApp, type App } from "./app.ts";
import { hills, silo, village } from "./art.ts";
import { h, picture } from "./dom.ts";
import { endingScreen } from "./screens/ending.ts";
import { hubScreen } from "./screens/hub.ts";
import { introScreen } from "./screens/intro.ts";
import { resultsScreen } from "./screens/results.ts";
import { roomScreen } from "./screens/room.ts";
import { titleScreen } from "./screens/title.ts";
import { Sky } from "./sky.ts";
import { play } from "./sound.ts";

const root = document.querySelector<HTMLElement>("#game")!;
const content = JSON.parse(document.querySelector("#game-content")!.textContent) as GameContent;

const canvas = h("canvas", { class: "sky", "aria-hidden": "true" });
root.before(
  h(
    "div",
    { class: "scenery", "aria-hidden": "true" },
    h("div", { class: "moon" }),
    picture(silo()),
    picture(hills()),
    picture(village()),
  ),
  canvas,
);

const SCREENS: Record<Exclude<Screen, "sorting" | "border" | "rights" | "access" | "finale">, (app: App) => HTMLElement> = {
  title: titleScreen,
  intro: introScreen,
  hub: hubScreen,
  ending: endingScreen,
  results: resultsScreen,
};

let first = true;
function show(app: App): void {
  const { screen } = app.game;
  document.body.dataset["screen"] = isPuzzle(screen) ? "room" : screen;
  app.sky.show(screen === "results" ? "fireworks" : "snow");
  root.replaceChildren(isPuzzle(screen) ? roomScreen(app, screen) : SCREENS[screen](app));
  scrollTo(0, 0);
  // Tells people who use a screen reader or a keyboard that they are somewhere else now.
  if (!first) root.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  first = false;
}

/** Some browsers do not even allow a website to look at this storage. */
function storage(): Store | undefined {
  try {
    return localStorage;
  } catch {
    return undefined;
  }
}

const { home = "/", logo = "", name = "" } = root.dataset;
const store = storage();
const app = new RunningApp({
  content,
  game: load(store, content.access.requests.length),
  sky: new Sky(canvas, () => play("firework")),
  site: { url: home, logo, name },
  url: new URL("./", location.href).href,
  store,
  show,
});

let before = performance.now();
setInterval(() => {
  const now = performance.now();
  if (!document.hidden) app.send({ type: "tick", ms: Math.min(now - before, 2000) });
  before = now;
}, 1000);
