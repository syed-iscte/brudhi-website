/** Screens this narrow always get the fold-out menu. */
const ALWAYS_FOLD_BELOW = 1180;

/** The fold-out menu on tablets, phones, and wherever the full menu does not fit. */
export function setUpMenu(): void {
  const button = document.querySelector<HTMLButtonElement>(".menu-toggle");
  const menu = document.querySelector<HTMLElement>(".site-menu");
  if (!button || !menu) return;

  const setOpen = (open: boolean): void => {
    menu.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
  };
  button.addEventListener("click", () => setOpen(!menu.classList.contains("is-open")));
  menu.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu.classList.contains("is-open")) return;
    setOpen(false);
    button.focus();
  });

  foldWhenTight(menu);
}

/** Translated labels can be much longer than the English ones, so measure instead of guessing. */
function foldWhenTight(menu: HTMLElement): void {
  const page = document.documentElement;
  const nav = menu.querySelector<HTMLElement>(".site-nav")!;
  const tools = menu.querySelector<HTMLElement>(".site-tools")!;

  const update = (): void => {
    const wasFolded = page.classList.contains("menu-folded");
    page.classList.remove("menu-folded");
    const toolsBox = tools.getBoundingClientRect();
    const navBox = nav.getBoundingClientRect();
    const fits =
      toolsBox.right <= page.clientWidth &&
      toolsBox.left >= 0 &&
      (navBox.right <= toolsBox.left || navBox.left >= toolsBox.right);
    const fold = window.innerWidth <= ALWAYS_FOLD_BELOW || !fits;
    page.classList.toggle("menu-folded", fold);
    if (wasFolded && !fold) menu.classList.remove("is-open");
  };

  update();
  window.addEventListener("resize", update);
  void document.fonts.ready.then(update);
  new MutationObserver(update).observe(nav, {
    characterData: true,
    childList: true,
    subtree: true,
  });
}
