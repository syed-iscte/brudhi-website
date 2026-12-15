/** Lets people drag a card with a mouse, a finger, or a pen. A tap still works as a normal click. */
const START = 7;
const EDGE = 70;
/** The comments cover the bottom of the screen. */
const BOTTOM = 130;
/** Pixels per millisecond. */
const SPEED = 0.42;

export interface DragOptions {
  targets: () => readonly HTMLElement[];
  onDrop: (target: HTMLElement) => void;
}

export function draggable(card: HTMLElement, { targets, onDrop }: DragOptions): void {
  let start: { x: number; y: number; scroll: number } | undefined;
  let dragging = false;
  let moved = false;
  let over: HTMLElement | undefined;
  let pointer = { x: 0, y: 0 };

  const targetAt = (x: number, y: number): HTMLElement | undefined =>
    targets().find((target) => {
      const box = target.getBoundingClientRect();
      return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    });

  const move = (): void => {
    if (!start) return;
    const x = pointer.x - start.x;
    const y = pointer.y - start.y + scrollY - start.scroll;
    card.style.transform = `translate(${x}px, ${y}px) rotate(-2deg)`;
    const target = targetAt(pointer.x, pointer.y);
    if (target === over) return;
    over?.classList.remove("over");
    target?.classList.add("over");
    over = target;
  };

  /** Scrolls the page while the card is held near the top or the bottom of the screen. */
  const scroll = (before: number) => (now: number): void => {
    if (!dragging) return;
    const way = pointer.y > innerHeight - BOTTOM ? 1 : pointer.y < EDGE ? -1 : 0;
    if (way) {
      // The same speed on slow and fast phones, but never a jump.
      scrollBy(0, way * Math.max(1, Math.min(40, (now - before) * SPEED)));
      move();
    }
    requestAnimationFrame(scroll(now));
  };

  const stop = (): void => {
    removeEventListener("blur", stop);
    start = undefined;
    dragging = false;
    over?.classList.remove("over");
    over = undefined;
    card.classList.remove("dragging");
    card.style.transform = "";
  };

  card.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    start = { x: event.clientX, y: event.clientY, scroll: scrollY };
    moved = false;
    addEventListener("blur", stop);
  });
  card.addEventListener("pointermove", (event) => {
    if (!start || !event.isPrimary) return;
    if (event.buttons === 0) {
      stop();
      return;
    }
    pointer = { x: event.clientX, y: event.clientY };
    if (!dragging) {
      if (Math.hypot(pointer.x - start.x, pointer.y - start.y) < START) return;
      dragging = true;
      moved = true;
      card.setPointerCapture(event.pointerId);
      card.classList.add("dragging");
      requestAnimationFrame(scroll(performance.now()));
    }
    move();
  });
  card.addEventListener("pointerup", () => {
    const target = over;
    stop();
    if (target) onDrop(target);
  });
  // The browser may stop telling us about the pointer, for example because another window opens.
  // Without these and "blur", the card would hang in the air for ever.
  card.addEventListener("pointercancel", stop);
  card.addEventListener("lostpointercapture", (event) => {
    // A finger starts on the text inside the card. The text loses it when the card takes over.
    if (event.target === card) stop();
  });
  // The browser also sends a click after a drag. That one should not select the card.
  // A click from the keyboard has no detail, and always counts.
  card.addEventListener(
    "click",
    (event) => {
      if (!moved || event.detail === 0) return;
      moved = false;
      event.stopImmediatePropagation();
      event.preventDefault();
    },
    { capture: true },
  );
  card.addEventListener("dragstart", (event) => event.preventDefault());
}
