/** One person at a time asks a question, and the player chooses the answer on a board. */
import { mix, shuffle } from "../../logic/random.ts";
import { fill } from "../../logic/share.ts";
import type { GameContent } from "../../schema.ts";
import { niceIcon, villager } from "../art.ts";
import { animate, h, picture } from "../dom.ts";
import { draggable } from "../drag.ts";
import type { MountedStage, Stage, StageHost } from "../stage.ts";

type Rights = GameContent["rights"];

export const deckStage = (content: Rights): Stage => ({
  title: "",
  instruction: content.instruction,
  mount: (host) => mount(content.pairs, host),
});

function mount(pairs: Rights["pairs"], host: StageHost): MountedStage {
  const { texts } = host;
  const order = mix(pairs.map((_, i) => i));
  let turn = 0;

  const answers = pairs.map((pair, index) =>
    h(
      "button",
      { class: "answer", type: "button", onclick: () => choose(index) },
      h("span", {}, pair.right),
    ),
  );
  const count = h("p", { class: "count" });
  const seat = h("div", { class: "seat", "aria-live": "polite" });

  function showNext(): void {
    count.textContent = fill(texts.waiting, { count: turn, total: pairs.length });
    const current = order[turn];
    if (current === undefined) {
      seat.replaceChildren();
      return;
    }
    const card = h(
      "div",
      { class: "visitor" },
      picture(villager(current)),
      h("p", { class: "bubble" }, pairs[current]!.scenario),
    );
    draggable(card, {
      targets: () => answers.filter((answer) => !answer.disabled),
      onDrop: (target) => choose(answers.findIndex((answer) => answer === target)),
    });
    seat.replaceChildren(card);
    animate(card, "arrive");
  }

  function choose(index: number): void {
    const current = order[turn];
    const answer = answers[index];
    if (current === undefined || !answer) return;
    for (const item of answers) item.classList.remove("glow");
    if (index !== current) {
      animate(answer, "shake");
      host.bad();
      return;
    }
    answer.disabled = true;
    answer.prepend(picture(niceIcon()));
    animate(answer, "pop");
    turn += 1;
    showNext();
    host.good(pairs[current]!.why);
    if (turn === pairs.length) host.solved();
    else answers.find((item) => !item.disabled)?.focus({ preventScroll: true });
  }

  showNext();
  return {
    element: h(
      "div",
      { class: "deck" },
      count,
      seat,
      h("div", { class: "answers" }, shuffle(answers)),
    ),
    hint: () => {
      const answer = answers[order[turn] ?? -1];
      if (!answer) return false;
      answer.classList.add("glow");
      answer.focus({ preventScroll: true });
      return true;
    },
  };
}
