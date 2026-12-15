/** Cards that each belong in one place, as in the sorting shed. */
import { cardsOf, SortPuzzle, type Card } from "../../logic/puzzle.ts";
import { shuffle } from "../../logic/random.ts";
import { fill } from "../../logic/share.ts";
import type { Round } from "../../schema.ts";
import { niceIcon } from "../art.ts";
import { animate, bringIntoView, h, picture } from "../dom.ts";
import { draggable } from "../drag.ts";
import { play } from "../sound.ts";
import type { MountedStage, Stage, StageHost } from "../stage.ts";

export const sortStage = (round: Round, sheetTitle?: string): Stage => ({
  title: round.title,
  instruction: round.instruction,
  mount: (host) => mount(round, sheetTitle, host),
});

function mount(round: Round, sheetTitle: string | undefined, host: StageHost): MountedStage {
  const { texts } = host;
  const puzzle = new SortPuzzle(cardsOf(round));
  let selected: Card | undefined;

  const places = round.places.map((place, index) => {
    const placed = h("ul", { class: "placed" });
    const button = h(
      "button",
      { class: "place-name", type: "button", onclick: () => choose(index) },
      place.name,
    );
    const element = h("li", { class: "place" }, button, placed);
    return { element, button, placed, why: place.why ?? "" };
  });

  const buttons = new Map<number, HTMLButtonElement>();
  const list = h(
    "ul",
    { class: "cards", "aria-label": texts.cards },
    shuffle(puzzle.cards).map((card) => {
      const button = h(
        "button",
        { class: "card", type: "button", "aria-pressed": "false", onclick: () => select(card) },
        h("strong", {}, card.text),
        card.from !== undefined && h("small", {}, card.from),
      );
      draggable(button, {
        targets: () => places.map((place) => place.element),
        onDrop: (target) => {
          selected = card;
          choose(places.findIndex((place) => place.element === target));
        },
      });
      buttons.set(card.id, button);
      return h("li", {}, button);
    }),
  );

  const sheet = h(
    "div",
    { class: "sheet" },
    sheetTitle !== undefined && h("h3", {}, sheetTitle),
    h(
      "ul",
      { class: "places", "aria-label": texts.places },
      places.map((place) => place.element),
    ),
  );
  const element = h("div", { class: "sort" }, list, sheet);

  function showSelection(): void {
    for (const [id, button] of buttons)
      button.setAttribute("aria-pressed", String(id === selected?.id));
    element.classList.toggle("choosing", selected !== undefined);
  }

  function stopGlowing(): void {
    for (const glowing of element.querySelectorAll(".glow")) glowing.classList.remove("glow");
  }

  function select(card: Card): void {
    selected = selected?.id === card.id ? undefined : card;
    showSelection();
    play("tap");
    if (!selected) return;
    host.tell(fill(texts.selected, { card: card.text }));
    bringIntoView(sheet);
  }

  function choose(index: number): void {
    const place = places[index];
    if (!place || puzzle.solved) return;
    if (!selected) {
      host.tell(texts.chooseCardFirst);
      return;
    }
    const card = selected;
    const button = buttons.get(card.id)!;
    stopGlowing();
    if (!puzzle.place(card.id, index)) {
      showSelection();
      animate(button, "shake");
      host.bad();
      return;
    }
    selected = undefined;
    buttons.delete(card.id);
    button.parentElement!.remove();
    place.placed.append(h("li", {}, picture(niceIcon()), card.text));
    place.element.classList.add("filled");
    animate(place.element, "pop");
    showSelection();
    host.good(place.why);
    if (puzzle.solved) host.solved();
    else {
      buttons.values().next().value?.focus({ preventScroll: true });
      bringIntoView(list);
    }
  }

  return {
    element,
    hint: () => {
      const card = selected ?? puzzle.left[0];
      if (!card) return false;
      stopGlowing();
      selected = card;
      showSelection();
      buttons.get(card.id)?.classList.add("glow");
      places[card.place]!.element.classList.add("glow");
      places[card.place]!.button.focus({ preventScroll: true });
      bringIntoView(sheet);
      return true;
    },
  };
}
