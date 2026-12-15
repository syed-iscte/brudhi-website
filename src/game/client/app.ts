/** Holds the game, saves it, and passes every change through the rules in logic/machine.ts. */
import { next, type Game, type GameEvent, type PuzzleId } from "../logic/machine.ts";
import { save, type Store } from "../logic/storage.ts";
import type { GameContent } from "../schema.ts";
import type { Sky } from "./sky.ts";

export interface App {
  readonly content: GameContent;
  readonly game: Game;
  readonly sky: Sky;
  /** Address of the website, and of its logo. */
  readonly site: { url: string; logo: string; name: string };
  /** Full address of the game, for sharing. */
  readonly url: string;
  /** What happened just before this screen. */
  readonly last: { event?: GameEvent["type"]; solved?: PuzzleId };
  send: (event: GameEvent) => void;
}

export class RunningApp implements App {
  readonly content: GameContent;
  readonly sky: Sky;
  readonly site: App["site"];
  readonly url: string;
  readonly last: App["last"] = {};
  readonly #store: Store | undefined;
  readonly #show: (app: App) => void;
  #game: Game;

  constructor(options: {
    content: GameContent;
    game: Game;
    sky: Sky;
    site: App["site"];
    url: string;
    store: Store | undefined;
    show: (app: App) => void;
  }) {
    this.content = options.content;
    this.sky = options.sky;
    this.site = options.site;
    this.url = options.url;
    this.#store = options.store;
    this.#show = options.show;
    this.#game = options.game;
    this.#show(this);
  }

  get game(): Game {
    return this.#game;
  }

  readonly send = (event: GameEvent): void => {
    const before = this.#game;
    this.#game = next(before, event);
    if (this.#game === before) return;
    save(this.#store, this.#game);
    if (event.type === "tick") return;
    if (event.type === "solved") this.last.solved = before.screen as PuzzleId;
    this.last.event = event.type;
    if (this.#game.screen !== before.screen) this.#show(this);
  };
}
