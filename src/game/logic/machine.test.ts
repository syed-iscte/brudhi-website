import { describe, expect, it } from "vitest";
import {
  allRoomsSolved,
  hasStarted,
  hintsUsed,
  keysFound,
  newGame,
  next,
  ROOMS,
  suggestedRoom,
  type Game,
  type GameEvent,
} from "./machine.ts";

const play = (game: Game, ...events: GameEvent[]): Game => events.reduce(next, game);
const inHub = play(newGame(), { type: "start", requests: [1, 2] }, { type: "introDone" });
const solve = (game: Game, puzzle: (typeof ROOMS)[number] | "finale"): Game =>
  play(game, { type: "enter", puzzle }, { type: "solved" }, { type: "leave" });
const fourKeys = ROOMS.reduce<Game>((game, room) => solve(game, room), inHub);

describe("the game flow", () => {
  it("goes from the title to the results", () => {
    expect(inHub.screen).toBe("hub");
    expect(inHub.requests).toEqual([1, 2]);
    expect(fourKeys.screen).toBe("hub");
    const ending = solve(fourKeys, "finale");
    expect(ending.screen).toBe("ending");
    expect(keysFound(ending)).toBe(5);
    expect(next(ending, { type: "endingDone" }).screen).toBe("results");
  });

  it("opens the vault only with four keys", () => {
    expect(next(inHub, { type: "enter", puzzle: "finale" })).toBe(inHub);
    const threeKeys = ROOMS.slice(1).reduce<Game>((game, room) => solve(game, room), inHub);
    expect(allRoomsSolved(threeKeys)).toBe(false);
    expect(suggestedRoom(threeKeys)).toBe("sorting");
    expect(next(threeKeys, { type: "enter", puzzle: "finale" }).screen).toBe("hub");
    expect(next(fourKeys, { type: "enter", puzzle: "finale" }).screen).toBe("finale");
  });

  it("lets the player open the rooms in any order, and suggests the next one", () => {
    expect(suggestedRoom(inHub)).toBe("sorting");
    expect(suggestedRoom(solve(inHub, "sorting"))).toBe("border");
    expect(suggestedRoom(solve(inHub, "access"))).toBe("sorting");
    expect(suggestedRoom(fourKeys)).toBeUndefined();
  });

  it("ignores events that do not belong to the screen", () => {
    for (const type of ["continue", "introDone", "mistake", "solved", "endingDone", "leave"] as const)
      expect(next(inHub, { type })).toBe(inHub);
    expect(next(inHub, { type: "start", requests: [] })).toBe(inHub);
  });

  it("keeps the mistakes when somebody leaves a room halfway", () => {
    const back = play(
      inHub,
      { type: "enter", puzzle: "rights" },
      { type: "mistake" },
      { type: "leave" },
      { type: "enter", puzzle: "rights" },
      { type: "mistake" },
    );
    expect(back.puzzles.rights.mistakes).toBe(2);
    expect(keysFound(back)).toBe(0);
  });

  it("never counts mistakes or hints in a room that is already solved", () => {
    const again = play(solve(inHub, "rights"), { type: "enter", puzzle: "rights" });
    expect(next(again, { type: "mistake" })).toBe(again);
    expect(next(again, { type: "hint", available: 3 })).toBe(again);
  });

  it("stops giving hints when they are used up", () => {
    let game = next(inHub, { type: "enter", puzzle: "rights" });
    for (let i = 0; i < 5; i++) game = next(game, { type: "hint", available: 3 });
    expect(hintsUsed(game)).toBe(3);
  });

  it("only counts the time while somebody is playing", () => {
    const tick: GameEvent = { type: "tick", ms: 1000 };
    expect(next(newGame(), tick).playedMs).toBe(0);
    expect(next(inHub, tick).playedMs).toBe(1000);
    const vaultOpen = play(fourKeys, { type: "enter", puzzle: "finale" }, { type: "solved" });
    expect(next(vaultOpen, tick)).toBe(vaultOpen);
    // Also in the first second, before the clock has moved.
    expect(hasStarted(inHub)).toBe(true);
    expect(hasStarted(newGame())).toBe(false);
  });

  it("continues where the player stopped, and starts again from nothing", () => {
    const title = next(fourKeys, { type: "toTitle" });
    expect(next(title, { type: "continue" }).screen).toBe("hub");
    const finished = next(solve(fourKeys, "finale"), { type: "toTitle" });
    expect(next(finished, { type: "continue" }).screen).toBe("results");
    const again = next(finished, { type: "start", requests: [3] });
    expect(again.screen).toBe("intro");
    expect(keysFound(again)).toBe(0);
  });
});
