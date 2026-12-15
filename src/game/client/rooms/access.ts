import type { RoomModule } from "../stage.ts";
import { deskStage } from "../puzzles/desk.ts";

export const stages: RoomModule["stages"] = ({ access }, requests) => [deskStage(access, requests)];
