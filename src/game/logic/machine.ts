/**
 * The rules of the game flow: title → intro → hub ⇄ room → finale → ending → results.
 * A pure function: it never touches the page, so it's easy to test.
 */
export const ROOMS = ["sorting", "border", "rights", "access"] as const;
export type RoomId = (typeof ROOMS)[number];
export type PuzzleId = RoomId | "finale";
export type Screen = "title" | "intro" | "hub" | PuzzleId | "ending" | "results";

export interface PuzzleProgress {
  mistakes: number;
  hints: number;
  solved: boolean;
}

export interface Game {
  screen: Screen;
  puzzles: Record<PuzzleId, PuzzleProgress>;
  /** Only counts while somebody is really playing. */
  playedMs: number;
  /** Positions of the requests on the data access desk, drawn once per game. */
  requests: number[];
}

export type GameEvent =
  | { type: "start"; requests: number[] }
  | { type: "continue" }
  | { type: "introDone" }
  | { type: "enter"; puzzle: PuzzleId }
  | { type: "leave" }
  | { type: "mistake" }
  | { type: "hint"; available: number }
  | { type: "solved" }
  | { type: "tick"; ms: number }
  | { type: "endingDone" }
  | { type: "toTitle" };

const untouched = (): PuzzleProgress => ({ mistakes: 0, hints: 0, solved: false });

export const newGame = (requests: number[] = []): Game => ({
  screen: "title",
  puzzles: {
    sorting: untouched(),
    border: untouched(),
    rights: untouched(),
    access: untouched(),
    finale: untouched(),
  },
  playedMs: 0,
  requests,
});

export const isPuzzle = (screen: Screen): screen is PuzzleId =>
  screen === "finale" || (ROOMS as readonly string[]).includes(screen);

export const keysFound = (game: Game): number =>
  Object.values(game.puzzles).filter((puzzle) => puzzle.solved).length;

export const allRoomsSolved = (game: Game): boolean =>
  ROOMS.every((room) => game.puzzles[room].solved);

export const suggestedRoom = (game: Game): RoomId | undefined =>
  ROOMS.find((room) => !game.puzzles[room].solved);

export const hintsUsed = (game: Game): number =>
  Object.values(game.puzzles).reduce((sum, puzzle) => sum + puzzle.hints, 0);

/** True when there is something to continue or to lose. The requests are drawn when a game starts. */
export const hasStarted = (game: Game): boolean => game.requests.length > 0;

/** An event that makes no sense on the current screen changes nothing. */
export function next(game: Game, event: GameEvent): Game {
  const { screen } = game;
  const go = (to: Screen): Game => ({ ...game, screen: to });
  const change = (part: (puzzle: PuzzleProgress) => Partial<PuzzleProgress>): Game => {
    if (!isPuzzle(screen) || game.puzzles[screen].solved) return game;
    const puzzle = game.puzzles[screen];
    return {
      ...game,
      puzzles: { ...game.puzzles, [screen]: { ...puzzle, ...part(puzzle) } },
    };
  };

  switch (event.type) {
    case "start":
      return screen === "title" || screen === "results"
        ? { ...newGame(event.requests), screen: "intro" }
        : game;
    case "continue":
      return screen === "title" ? go(game.puzzles.finale.solved ? "results" : "hub") : game;
    case "introDone":
      return screen === "intro" ? go("hub") : game;
    case "enter":
      if (screen !== "hub") return game;
      return event.puzzle === "finale" && !allRoomsSolved(game) ? game : go(event.puzzle);
    case "leave":
      if (!isPuzzle(screen)) return game;
      return go(screen === "finale" && game.puzzles.finale.solved ? "ending" : "hub");
    case "mistake":
      return change((puzzle) => ({ mistakes: puzzle.mistakes + 1 }));
    case "hint":
      return hintsUsed(game) < event.available
        ? change((puzzle) => ({ hints: puzzle.hints + 1 }))
        : game;
    case "solved":
      return change(() => ({ solved: true }));
    case "tick":
      return screen === "hub" || (isPuzzle(screen) && !game.puzzles.finale.solved)
        ? { ...game, playedMs: game.playedMs + Math.max(0, event.ms) }
        : game;
    case "endingDone":
      return screen === "ending" ? go("results") : game;
    case "toTitle":
      return go("title");
  }
}
