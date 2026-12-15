import type { RoomModule } from "../stage.ts";
import { orderStage } from "../puzzles/order.ts";

export const stages: RoomModule["stages"] = ({ finale }) => [
  orderStage("", finale.instruction, finale.steps),
];
