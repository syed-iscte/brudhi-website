/** Steps that must be put in the right order, one after the other. */
import { OrderPuzzle } from "../../logic/puzzle.ts";
import { mix } from "../../logic/random.ts";
import type { Step } from "../../schema.ts";
import { animate, h } from "../dom.ts";
import { draggable } from "../drag.ts";
import type { MountedStage, Stage, StageHost } from "../stage.ts";

export const orderStage = (title: string, instruction: string, steps: readonly Step[]): Stage => ({
  title,
  instruction,
  mount: (host) => mount(steps, host),
});

function mount(steps: readonly Step[], host: StageHost): MountedStage {
  const { texts } = host;
  const puzzle = new OrderPuzzle(steps.length);
  const open = h("li", { class: "step open" }, texts.nextStep);
  const line = h("ol", { class: "steps" }, open);

  const cards = new Map<number, HTMLButtonElement>();
  const list = h(
    "ul",
    { class: "cards tall", "aria-label": texts.cards },
    mix(steps.map((step, position) => ({ step, position }))).map(({ step, position }) => {
      const button = h(
        "button",
        { class: "card", type: "button", onclick: () => choose(position) },
        step.text,
      );
      draggable(button, { targets: () => [line], onDrop: () => choose(position) });
      cards.set(position, button);
      return h("li", {}, button);
    }),
  );

  function choose(position: number): void {
    const button = cards.get(position);
    if (!button) return;
    for (const card of cards.values()) card.classList.remove("glow");
    if (!puzzle.choose(position)) {
      animate(button, "shake");
      host.bad();
      return;
    }
    cards.delete(position);
    button.parentElement!.remove();
    const step = h("li", { class: "step" }, steps[position]!.text);
    open.before(step);
    animate(step, "pop");
    host.good(steps[position]!.why);
    if (puzzle.solved) {
      open.remove();
      list.remove();
      host.solved();
    } else cards.values().next().value?.focus({ preventScroll: true });
  }

  return {
    element: h("div", { class: "order" }, line, list),
    hint: () => {
      const button = cards.get(puzzle.next);
      if (!button) return false;
      button.classList.add("glow");
      button.focus({ preventScroll: true });
      return true;
    },
  };
}
