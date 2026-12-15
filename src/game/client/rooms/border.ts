import type { RoomModule } from "../stage.ts";
import { orderStage } from "../puzzles/order.ts";
import { sortStage } from "../puzzles/sort.ts";

export const stages: RoomModule["stages"] = ({ border }) => [
  orderStage(border.steps.title, border.steps.instruction, border.steps.items),
  sortStage(border.sorting),
];
