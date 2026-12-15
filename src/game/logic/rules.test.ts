import { describe, expect, it } from "vitest";
import { newGame } from "./machine.ts";
import { cardsOf, OrderPuzzle, SortPuzzle } from "./puzzle.ts";
import { drawRequests, mix } from "./random.ts";
import { seasonOn } from "./season.ts";
import { fill, linkedInLink, otherLinks, rankPage } from "./share.ts";
import { forget, load, save, type Store } from "./storage.ts";

const round = {
  title: "Test",
  instruction: "Test",
  places: [
    { name: "A", cards: [{ text: "a1" }, { text: "a2" }], why: "because" },
    { name: "B", cards: [{ text: "b1" }], why: "because" },
    { name: "Nothing", cards: [] },
  ],
};

describe("the card puzzles", () => {
  it("accepts a card only in its own place", () => {
    const puzzle = new SortPuzzle(cardsOf(round));
    expect(puzzle.cards.map((card) => card.place)).toEqual([0, 0, 1]);
    expect(puzzle.place(0, 1)).toBe(false);
    expect(puzzle.place(0, 0)).toBe(true);
    expect(puzzle.place(0, 0)).toBe(false);
    expect(puzzle.place(1, 0) && puzzle.place(2, 1)).toBe(true);
    expect(puzzle.solved).toBe(true);
  });

  it("accepts the steps only in the right order", () => {
    const puzzle = new OrderPuzzle(3);
    expect(puzzle.choose(1)).toBe(false);
    expect([0, 1, 2].every((step) => puzzle.choose(step))).toBe(true);
    expect(puzzle.solved).toBe(true);
    expect(puzzle.choose(3)).toBe(false);
  });

  it("never shows the steps in the right order", () => {
    const items = [1, 2, 3, 4, 5];
    for (let i = 0; i < 500; i++) expect(mix(items)).not.toEqual(items);
    expect(mix(items, () => 0.999)).not.toEqual(items);
  });

  it("draws a fair mix of requests, without repeating any", () => {
    const requests = Array.from({ length: 12 }, (_, i) => ({ permitted: i < 6 }));
    for (let i = 0; i < 200; i++) {
      const drawn = drawRequests(requests, 6);
      expect(new Set(drawn).size).toBe(6);
      expect(drawn.filter((position) => requests[position]!.permitted)).toHaveLength(3);
    }
    expect(drawRequests([{ permitted: true }, { permitted: false }], 6)).toHaveLength(2);
    expect(drawRequests(requests.slice(5), 6)).toHaveLength(6);
  });
});

describe("saving", () => {
  const memory = (): Store & { text: string | null } => ({
    text: null,
    getItem() {
      return this.text;
    },
    setItem(_key, value) {
      this.text = value;
    },
    removeItem() {
      this.text = null;
    },
  });

  it("finds the saved game again", () => {
    const store = memory();
    const game = { ...newGame([2, 4]), playedMs: 5000 };
    game.puzzles.rights = { mistakes: 2, hints: 1, solved: true };
    save(store, { ...game, screen: "rights" });
    expect(load(store, 12)).toEqual(game);
    forget(store);
    expect(load(store, 12)).toEqual(newGame());
  });

  it("starts afresh when the saved game makes no sense", () => {
    const store = memory();
    for (const text of ["nonsense", "[]", "7", '{"version":1}', '{"version":0,"puzzles":{}}']) {
      store.text = text;
      expect(load(store, 12)).toEqual(newGame());
    }
    save(store, newGame([11]));
    expect(load(store, 5).requests).toEqual([]);
    expect(load(undefined, 5)).toEqual(newGame());
  });

  it("works when the browser refuses to save", () => {
    const refuse = (): never => {
      throw new Error("refused");
    };
    const store: Store = { getItem: refuse, setItem: refuse, removeItem: refuse };
    save(store, newGame());
    forget(store);
    expect(load(store, 5)).toEqual(newGame());
  });
});

describe("sharing", () => {
  const url = "https://example.org/site/christmas-game/";
  it("fills in the result", () => {
    expect(fill("{rank}: {score} at {url} {other}", { rank: "Elf", score: 5, url })).toBe(
      `Elf: 5 at ${url} {other}`,
    );
  });
  it("shares the page of the rank", () => {
    expect(linkedInLink(rankPage(url, "master-elf"))).toBe(
      "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fexample.org%2Fsite%2Fchristmas-game%2Fmaster-elf%2F",
    );
    for (const link of otherLinks("A & B\n#EHDS")) expect(link.url).toContain("A%20%26%20B%0A%23EHDS");
  });
});

describe("the season", () => {
  it("changes after Boxing Day", () => {
    expect(seasonOn(new Date(2026, 11, 15))).toBe("christmas");
    expect(seasonOn(new Date(2026, 11, 26))).toBe("christmas");
    expect(seasonOn(new Date(2026, 11, 27))).toBe("newYear");
    expect(seasonOn(new Date(2027, 0, 6))).toBe("newYear");
  });
});
