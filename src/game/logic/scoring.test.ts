import fs from "node:fs";
import { describe, expect, it } from "vitest";
import type { GameContent } from "../schema.ts";
import { newGame, type Game } from "./machine.ts";
import { rankFor, scoreOf, starsFor, timeBonus } from "./scoring.ts";

const read = <T>(name: string): T =>
  JSON.parse(
    fs.readFileSync(
      new URL(`../../../content/en/christmas-game/${name}.json`, import.meta.url),
      "utf8",
    ),
  ) as T;
const rules: GameContent["scoring"] = {
  hints: 3,
  room: { pointsPerStar: 50, threeStars: { mistakes: 1 }, twoStars: { mistakes: 3 } },
  finale: { points: 200, lessPerMistake: 25, atLeast: 100 },
  time: { points: 100, fullUntilMinutes: 8, zeroFromMinutes: 20 },
  noHintBonus: [100, 60, 30, 0],
};
const finished = (minutes: number, mistakes = 0, hints = 0): Game => {
  const puzzle = { mistakes, hints: 0, solved: true };
  return {
    ...newGame(),
    playedMs: minutes * 60_000,
    puzzles: {
      sorting: { ...puzzle, hints },
      border: puzzle,
      rights: puzzle,
      access: puzzle,
      finale: puzzle,
    },
  };
};

describe("the score", () => {
  it("gives stars for few mistakes and no hints", () => {
    const stars = (mistakes: number, hints = 0): number =>
      starsFor({ mistakes, hints, solved: true }, rules.room);
    expect([stars(0), stars(1), stars(2), stars(3), stars(4)]).toEqual([3, 3, 2, 2, 1]);
    expect(stars(0, 1)).toBe(2);
    expect(starsFor({ mistakes: 0, hints: 0, solved: false }, rules.room)).toBe(0);
  });

  it("gives less for a slow game", () => {
    expect(timeBonus(0, rules.time)).toBe(100);
    expect(timeBonus(8 * 60_000, rules.time)).toBe(100);
    expect(timeBonus(14 * 60_000, rules.time)).toBe(50);
    expect(timeBonus(20 * 60_000, rules.time)).toBe(0);
    expect(timeBonus(90 * 60_000, rules.time)).toBe(0);
  });

  it("adds up to exactly 1,000 for a perfect game, also with the numbers on the website", () => {
    expect(scoreOf(finished(5), rules).total).toBe(1000);
    expect(scoreOf(finished(5), read<GameContent["scoring"]>("scoring")).total).toBe(1000);
  });

  it("adds up the parts", () => {
    const score = scoreOf(finished(14, 2, 1), rules);
    expect(score).toMatchObject({ finale: 150, time: 50, noHints: 60 });
    expect(score.total).toBe(400 + 150 + 50 + 60);
    expect(scoreOf(finished(30, 20, 3), rules).total).toBe(200 + 100);
    expect(scoreOf(newGame(), rules).total).toBe(0);
  });

  it("finds the rank", () => {
    const { ranks } = read<GameContent["sharing"]>("sharing");
    const rank = (total: number): string => rankFor(total, ranks).id;
    expect([rank(0), rank(399)]).toEqual(["apprentice-elf", "apprentice-elf"]);
    expect([rank(400), rank(699)]).toEqual(["senior-elf", "senior-elf"]);
    expect([rank(700), rank(899)]).toEqual(["master-elf", "master-elf"]);
    expect([rank(900), rank(1000)]).toEqual(["data-elf-of-the-year", "data-elf-of-the-year"]);
  });
});
