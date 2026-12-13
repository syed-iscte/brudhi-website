/**
 * The language menu.
 * Languages with their own content folder are ordinary pages, such as /pt/about/.
 * All other languages show the English page through Google Translate. Google remembers
 * the choice in a cookie called "googtrans", so it stays on while visitors browse.
 * Nothing is loaded from Google until a visitor picks one of those languages.
 */
declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate: { TranslateElement: new (options: object, elementId: string) => unknown };
    };
  }
}

const COOKIE = "googtrans";
const PAGE_LANGUAGE = "en";

const chosenLanguage = (): string | undefined =>
  new RegExp(`(?:^|; )${COOKIE}=/[^/]+/([^;]+)`).exec(document.cookie)?.[1];

function rememberLanguage(code: string): void {
  forgetLanguage();
  document.cookie = `${COOKIE}=/${PAGE_LANGUAGE}/${code}; path=/; SameSite=Lax`;
}

function forgetLanguage(): void {
  // Google stores copies for the parent domains too, so each one has to be removed.
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
  for (const domain of domains)
    document.cookie = `${COOKIE}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT${domain}`;
}

function startGoogleTranslate(codes: string[]): void {
  window.googleTranslateElementInit = () => {
    if (!window.google) return;
    new window.google.translate.TranslateElement(
      { pageLanguage: PAGE_LANGUAGE, includedLanguages: codes.join(","), autoDisplay: false },
      "google_translate_element",
    );
  };
  const script = document.createElement("script");
  script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  document.head.append(script);
}

export function setUpLanguages(): void {
  const select = document.querySelector<HTMLSelectElement>(".site-language");
  if (!select) return;
  const pageLanguage = document.documentElement.lang;
  const google = [...select.options].filter((option) => option.dataset["google"]);

  const chosen = chosenLanguage();
  if (pageLanguage !== PAGE_LANGUAGE) {
    select.value = pageLanguage;
  } else if (chosen) {
    const option = google.find((option) => option.dataset["google"] === chosen);
    if (option) {
      option.selected = true;
      startGoogleTranslate([PAGE_LANGUAGE, chosen]);
    } else {
      forgetLanguage();
    }
  }

  select.addEventListener("change", () => {
    const option = select.selectedOptions[0];
    if (!option?.dataset["url"]) return;
    if (option.dataset["google"]) rememberLanguage(option.dataset["google"]);
    else forgetLanguage();

    const target = new URL(option.dataset["url"], location.href);
    target.search = location.search;
    if (target.pathname === location.pathname) location.reload();
    else location.assign(target);
  });
}
