/** Small helpers to build the page without a framework. */
type Value = string | number | boolean | undefined | ((event: Event) => void);
export type Child = Node | string | false | undefined | readonly Child[];

const isList = (child: Child): child is readonly Child[] => Array.isArray(child);

function append(element: Element, children: readonly Child[]): void {
  for (const child of children) {
    if (child === undefined || child === false) continue;
    if (isList(child)) append(element, child);
    else element.append(child);
  }
}

/** h("button", { class: "big", onclick: start }, "Start") */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, Value> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (typeof value === "function") element.addEventListener(name.slice(2), value);
    else element.setAttribute(name, value === true ? "" : String(value));
  }
  append(element, children);
  return element;
}

/** Turns a picture from art.ts into an element. */
export function picture(source: string): SVGElement {
  const template = document.createElement("template");
  template.innerHTML = source;
  return template.content.firstElementChild as SVGElement;
}

export const reducedMotion = (): boolean =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Scrolls just far enough to show the whole element. */
export const bringIntoView = (element: Element, block: ScrollLogicalPosition = "nearest"): void =>
  element.scrollIntoView({ block, behavior: reducedMotion() ? "auto" : "smooth" });

/** Plays a short CSS animation once. */
export function animate(element: Element, name: string): void {
  element.classList.remove(name);
  // Reading the size makes the browser notice that the class was gone.
  element.getBoundingClientRect();
  element.classList.add(name);
  element.addEventListener("animationend", () => element.classList.remove(name), { once: true });
}

/** A small window on top of the page. The answer is true only when the player confirms. */
export function dialog(
  title: string,
  body: Child,
  close: string,
  confirm?: string,
): Promise<boolean> {
  return new Promise((resolve) => {
    const element = h(
      "dialog",
      { class: "dialog", "aria-labelledby": "dialog-title" },
      h(
        "form",
        { method: "dialog" },
        h("h2", { id: "dialog-title" }, title),
        body,
        h(
          "div",
          { class: "row" },
          confirm !== undefined && h("button", { class: "btn btn-main", value: "yes" }, confirm),
          h("button", { class: confirm === undefined ? "btn btn-main" : "btn", value: "no" }, close),
        ),
      ),
    );
    element.addEventListener("close", () => {
      element.remove();
      resolve(element.returnValue === "yes");
    });
    document.body.append(element);
    element.showModal();
  });
}
