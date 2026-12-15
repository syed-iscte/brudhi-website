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
  });
  card.addEventListener("pointermove", (event) => {
    if (!start || !event.isPrimary) return;
    pointer = { x: event.clientX, y: event.clientY };
    if (!dragging) {
      if (Math.hypot(pointer.x - start.x, pointer.y - start.y) < START) return;
      dragging = true;
      card.setPointerCapture(event.pointerId);
      card.classList.add("dragging");
      requestAnimationFrame(scroll(performance.now()));
    }
    move();
  });
  card.addEventListener("pointerup", () => {
    if (!dragging) {
      start = undefined;
      return;
    }
    const target = over;
    // The browser also sends a click after a drag. That one should not select the card.
    const ignore = (event: Event): void => {
      event.stopImmediatePropagation();
      event.preventDefault();
    };
    card.addEventListener("click", ignore, { capture: true, once: true });
    setTimeout(() => card.removeEventListener("click", ignore, { capture: true }), 50);
    stop();
    if (target) onDrop(target);
  });
  card.addEventListener("pointercancel", stop);
  card.addEventListener("dragstart", (event) => event.preventDefault());
}
