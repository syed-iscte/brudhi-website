/** Turns a finished game into points. All numbers come from scoring.json. */
import type { Rank, Scoring } from "../schema.ts";
import { hintsUsed, ROOMS, type Game, type PuzzleProgress, type RoomId } from "./machine.ts";

export interface Score {
  stars: Record<RoomId, number>;
  rooms: Record<RoomId, number>;
  finale: number;
  time: number;
  noHints: number;
  total: number;
}

export function starsFor(puzzle: PuzzleProgress, rules: Scoring["room"]): number {
  if (!puzzle.solved) return 0;
  if (puzzle.mistakes <= rules.threeStars.mistakes && puzzle.hints === 0) return 3;
  return puzzle.mistakes <= rules.twoStars.mistakes ? 2 : 1;
}

/** Full points until a certain time, and then less and less until there is nothing left. */
export function timeBonus(playedMs: number, rules: Scoring["time"]): number {
  const minutes = playedMs / 60_000;
  if (minutes <= rules.fullUntilMinutes) return rules.points;
  if (minutes >= rules.zeroFromMinutes) return 0;
  const left = (rules.zeroFromMinutes - minutes) / (rules.zeroFromMinutes - rules.fullUntilMinutes);
  return Math.round(rules.points * left);
}

export function scoreOf(game: Game, rules: Scoring): Score {
  const finale = game.puzzles.finale;
  const stars = {} as Record<RoomId, number>;
  const rooms = {} as Record<RoomId, number>;
  for (const room of ROOMS) {
    stars[room] = starsFor(game.puzzles[room], rules.room);
    rooms[room] = stars[room] * rules.room.pointsPerStar;
  }
  const finalePoints = finale.solved
    ? Math.max(
        rules.finale.atLeast,
        rules.finale.points - finale.mistakes * rules.finale.lessPerMistake,
      )
    : 0;
  const time = finale.solved ? timeBonus(game.playedMs, rules.time) : 0;
  const noHints = finale.solved
    ? (rules.noHintBonus[Math.min(hintsUsed(game), rules.noHintBonus.length - 1)] ?? 0)
    : 0;
  return {
    stars,
    rooms,
    finale: finalePoints,
    time,
    noHints,
    total: Object.values(rooms).reduce((sum, points) => sum + points, finalePoints + time + noHints),
  };
}

export const rankFor = (total: number, ranks: readonly Rank[]): Rank =>
  ranks.findLast((rank) => total >= rank.from) ?? ranks[0]!;
