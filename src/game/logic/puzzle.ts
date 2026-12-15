/** The rules of the two card puzzles, without anything visible. */
import type { Round } from "../schema.ts";

export interface Card {
  id: number;
  text: string;
  from?: string | undefined;
  /** Where it belongs. */
  place: number;
}

/** Puts the cards of a round in a list and remembers where each of them belongs. */
export const cardsOf = (round: Round): Card[] =>
  round.places
    .flatMap((place, index) => place.cards.map((card) => ({ ...card, place: index })))
    .map((card, id) => ({ ...card, id }));

export class SortPuzzle {
  readonly cards: readonly Card[];
  readonly #placed = new Set<number>();
  constructor(cards: readonly Card[]) {
    this.cards = cards;
  }
  get left(): Card[] {
    return this.cards.filter((card) => !this.#placed.has(card.id));
  }
  get solved(): boolean {
    return this.left.length === 0;
  }
  place(id: number, place: number): boolean {
    const card = this.left.find((item) => item.id === id);
    if (!card || card.place !== place) return false;
    this.#placed.add(id);
    return true;
  }
}

/** The cards must be chosen in the right order. */
export class OrderPuzzle {
  readonly length: number;
  #done = 0;
  constructor(length: number) {
    this.length = length;
  }
  get next(): number {
    return this.#done;
  }
  get solved(): boolean {
    return this.#done >= this.length;
  }
  choose(position: number): boolean {
    if (this.solved || position !== this.#done) return false;
    this.#done += 1;
    return true;
  }
}
