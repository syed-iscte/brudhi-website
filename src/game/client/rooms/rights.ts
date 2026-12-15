import type { RoomModule } from "../stage.ts";
import { deckStage } from "../puzzles/deck.ts";

export const stages: RoomModule["stages"] = ({ rights }) => [deckStage(rights)];
