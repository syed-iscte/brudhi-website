/** The data access desk: nice or naughty, and then the safest way to work with the data. */
import { shuffle } from "../../logic/random.ts";
import { fill } from "../../logic/share.ts";
import type { Delivery, GameContent, Request } from "../../schema.ts";
import { naughtyIcon, niceIcon } from "../art.ts";
import { animate, bringIntoView, h, picture } from "../dom.ts";
import type { MountedStage, Stage, StageHost } from "../stage.ts";
import { swipeable } from "../swipe.ts";

type Access = GameContent["access"];

export const deskStage = (content: Access, drawn: readonly number[]): Stage => ({
  title: "",
  instruction: content.question,
  mount: (host) => new Desk(content, drawn, host),
});

class Desk implements MountedStage {
  readonly element = h("div", { class: "desk" });
  readonly #content: Access;
  readonly #host: StageHost;
  readonly #requests: readonly Request[];
  readonly #advice: readonly string[];
  #turn = 0;
  /** The button that a hint should point at. */
  #right: HTMLElement | undefined;
  #card = h("div");
  #stamp = h("p");

  constructor(content: Access, drawn: readonly number[], host: StageHost) {
    this.#content = content;
    this.#host = host;
    this.#requests = drawn.flatMap((position) => content.requests[position] ?? []);
    this.#advice = shuffle(content.badAdvice);
    this.#showRequest();
  }

  hint(): boolean {
    if (!this.#right) return false;
    this.#right.classList.add("glow");
    this.#right.focus({ preventScroll: true });
    return true;
  }

  #showRequest(): void {
    const { texts } = this.#host;
    const request = this.#requests[this.#turn]!;
    this.#stamp = h("p", { class: "stamp", hidden: true });
    this.#card = h(
      "div",
      { class: "request", tabindex: "-1" },
      h(
        "p",
        { class: "count" },
        fill(texts.request, { count: this.#turn + 1, total: this.#requests.length }),
      ),
      h("p", { class: "applicant" }, h("strong", {}, request.applicant), ` ${texts.wantsTo}`),
      h("p", { class: "purpose" }, request.purpose),
      h("p", { class: "detail" }, request.detail),
      this.#stamp,
    );
    const stopSwiping = swipeable(this.#card, (right) => judge(right));
    const judge = (saysNice: boolean): void => {
      stopSwiping();
      this.#judge(request, saysNice);
    };
    const button = (icon: string, text: string, nice: boolean): HTMLElement =>
      h(
        "button",
        {
          class: `btn verdict ${nice ? "nice" : "naughty"}`,
          type: "button",
          onclick: () => judge(nice),
        },
        picture(icon),
        text,
      );
    const naughty = button(naughtyIcon(), texts.naughty, false);
    const nice = button(niceIcon(), texts.nice, true);
    this.#right = request.permitted ? nice : naughty;
    this.element.replaceChildren(
      this.#card,
      h("div", { class: "row verdicts" }, naughty, nice),
      h("p", { class: "help" }, texts.swipe),
    );
    animate(this.#card, "arrive");
    this.#host.silas(this.#advice[this.#turn % this.#advice.length]!);
  }

  #judge(request: Request, saysNice: boolean): void {
    const { texts } = this.#host;
    const correct = saysNice === request.permitted;
    if (!correct) animate(this.#card, "shake");
    if (request.permitted) {
      if (correct) this.#host.good(texts.rightNice);
      else this.#host.bad(texts.wrongNaughty);
      this.#askDelivery(request);
      return;
    }
    if (correct) this.#host.good(request.why);
    else this.#host.bad(`${texts.wrongNice} ${request.why}`);
    this.#finish(texts.refused, false);
  }

  #askDelivery(request: Request): void {
    const options = new Map<Delivery, HTMLElement>();
    for (const id of shuffle(["statistics", "secure", "copy"] as const)) {
      const { label, hint } = this.#content.delivery[id];
      options.set(
        id,
        h(
          "button",
          { class: "card", type: "button", onclick: () => this.#deliver(request, id, options) },
          h("strong", {}, label),
          h("small", {}, hint),
        ),
      );
    }
    this.#right = options.get(request.delivery ?? "secure");
    const heading = h("h3", { tabindex: "-1" }, this.#content.deliveryQuestion);
    const deliveries = h("div", { class: "deliveries" }, heading, [...options.values()]);
    this.element.replaceChildren(this.#card, deliveries);
    heading.focus({ preventScroll: true });
    bringIntoView(deliveries);
  }

  #deliver(request: Request, id: Delivery, options: ReadonlyMap<Delivery, HTMLElement>): void {
    for (const option of options.values()) option.classList.remove("glow");
    const { label, why } = this.#content.delivery[id];
    if (id !== request.delivery) {
      animate(options.get(id)!, "shake");
      this.#host.bad(why);
      return;
    }
    this.#host.good(request.why);
    this.#finish(fill(this.#host.texts.deliveredAs, { delivery: label }), true);
  }

  #finish(text: string, nice: boolean): void {
    this.#right = undefined;
    this.#stamp.append(picture(nice ? niceIcon() : naughtyIcon()), text);
    this.#stamp.hidden = false;
    this.#stamp.classList.add(nice ? "stamp-nice" : "stamp-naughty");
    this.#turn += 1;
    this.element.replaceChildren(this.#card);
    if (this.#turn === this.#requests.length) {
      this.#host.solved();
      return;
    }
    const proceed = (): void => {
      this.#showRequest();
      this.#card.focus({ preventScroll: true });
    };
    const button = h(
      "button",
      { class: "btn btn-main", type: "button", onclick: proceed },
      this.#host.texts.nextRequest,
    );
    this.element.append(h("div", { class: "row" }, button));
    button.focus({ preventScroll: true });
    bringIntoView(this.element);
  }
}
