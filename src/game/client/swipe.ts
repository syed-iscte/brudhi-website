/** Swipe a card to the right or to the left. Returns a function that ends the swiping. */
const FAR_ENOUGH = 90;

export function swipeable(card: HTMLElement, onSwipe: (right: boolean) => void): () => void {
  const control = new AbortController();
  const { signal } = control;
  let from: number | undefined;
  let distance = 0;

  const reset = (): void => {
    from = undefined;
    distance = 0;
    card.style.transform = "";
    card.classList.remove("swiping", "to-nice", "to-naughty");
  };
  const on = (name: "pointerdown" | "pointermove" | "pointerup" | "pointercancel" | "lostpointercapture", run: (event: PointerEvent) => void): void =>
    card.addEventListener(name, run, { signal });

  card.classList.add("swipeable");
  on("pointerdown", (event) => {
    if (event.button === 0 && event.isPrimary) from = event.clientX;
  });
  on("pointermove", (event) => {
    if (from === undefined) return;
    if (event.buttons === 0) {
      reset();
      return;
    }
    distance = event.clientX - from;
    if (Math.abs(distance) < 8) return;
    card.setPointerCapture(event.pointerId);
    card.classList.add("swiping");
    card.classList.toggle("to-nice", distance > FAR_ENOUGH);
    card.classList.toggle("to-naughty", distance < -FAR_ENOUGH);
    card.style.transform = `translateX(${distance}px) rotate(${distance / 22}deg)`;
  });
  on("pointerup", () => {
    const swiped = distance;
    reset();
    if (Math.abs(swiped) > FAR_ENOUGH) onSwipe(swiped > 0);
  });
  // The browser may stop telling us about the pointer, for example because another window opens.
  on("pointercancel", reset);
  on("lostpointercapture", (event) => {
    // A finger starts on the text inside the card. The text loses it when the card takes over.
    if (event.target === card) reset();
  });
  addEventListener("blur", reset, { signal });

  return () => {
    control.abort();
    reset();
    card.classList.remove("swipeable");
  };
}
