/** What a puzzle and the room around it expect from each other. */
import type { GameContent, Texts } from "../schema.ts";

export interface StageHost {
  texts: Texts;
  /** The player did the right thing. */
  good: (message: string) => void;
  /** A mistake. Without a message, the elf says something encouraging. */
  bad: (message?: string) => void;
  /** Silas interrupts. He is not always helpful. */
  silas: (message: string) => void;
  /** Information that is neither right nor wrong. */
  tell: (message: string) => void;
  /** Everything in this round is done. */
  solved: () => void;
}

export interface MountedStage {
  element: HTMLElement;
  /** Makes the right next move glow. Returns false when there is nothing to show. */
  hint: () => boolean;
}

export interface Stage {
  title: string;
  instruction: string;
  mount: (host: StageHost) => MountedStage;
}

/** Each room lives in its own file, which the browser only loads when somebody opens the room. */
export interface RoomModule {
  stages: (content: GameContent, requests: readonly number[]) => Stage[];
}
