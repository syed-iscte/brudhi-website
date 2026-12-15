import type { RoomModule } from "../stage.ts";
import { sortStage } from "../puzzles/sort.ts";

export const stages: RoomModule["stages"] = ({ sorting, texts }) =>
  sorting.rounds.map((round) => sortStage(round, texts.standardRecord));
