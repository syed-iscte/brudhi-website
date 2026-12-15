/** Keeps the progress in this browser. Nothing is sent anywhere. */
import { newGame, type Game, type PuzzleId, type PuzzleProgress } from "./machine.ts";

const KEY = "brudhi-christmas-game";
const VERSION = 1;

export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;
const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

function readPuzzle(value: unknown): PuzzleProgress | undefined {
  if (!isObject(value)) return undefined;
  const { mistakes, hints, solved } = value;
  return isCount(mistakes) && isCount(hints) && typeof solved === "boolean"
    ? { mistakes, hints, solved }
    : undefined;
}

/** Returns a fresh game when nothing was saved, or when the saved text makes no sense. */
export function load(store: Store | undefined, requestCount: number): Game {
  const fresh = newGame();
  try {
    const saved: unknown = JSON.parse(store?.getItem(KEY) ?? "null");
    if (!isObject(saved) || saved["version"] !== VERSION || !isObject(saved["puzzles"])) return fresh;
    const puzzles = { ...fresh.puzzles };
    for (const id of Object.keys(puzzles) as PuzzleId[]) {
      const puzzle = readPuzzle(saved["puzzles"][id]);
      if (!puzzle) return fresh;
      puzzles[id] = puzzle;
    }
    const { playedMs, requests } = saved;
    if (!isCount(playedMs) || !Array.isArray(requests)) return fresh;
    // A colleague may have removed a request since this game was saved.
    if (requests.length === 0 || !requests.every((i) => isCount(i) && i < requestCount)) return fresh;
    return { screen: "title", puzzles, playedMs, requests: requests as number[] };
  } catch {
    return fresh;
  }
}

export function save(store: Store | undefined, game: Game): void {
  try {
    const { puzzles, playedMs, requests } = game;
    store?.setItem(KEY, JSON.stringify({ version: VERSION, puzzles, playedMs, requests }));
  } catch {
    // Private windows may refuse to store anything. The game still works, only without saving.
  }
}

export function forget(store: Store | undefined): void {
  try {
    store?.removeItem(KEY);
  } catch {
    // See save().
  }
}
