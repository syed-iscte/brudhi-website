/**
 * Counts visits with Google Analytics, but only after a visitor clicks "Accept".
 * Until then nothing is loaded from Google. The question is in src/templates/layout.ts,
 * and it is only there when content/site.json has a "googleAnalytics" ID.
 * The Christmas game does not use this file, because it promises not to collect anything.
 */
import { deleteCookie } from "./cookies.ts";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/** Where the browser keeps the answer. */
const KEY = "brudhi-analytics";
const DAY = 24 * 60 * 60;
/** Visitors get the question again after a year. */
const ASK_AGAIN = 365 * DAY;
const KEEP_COOKIES = 395 * DAY;

type Answer = "accepted" | "rejected";

function savedAnswer(): Answer | undefined {
  try {
    const { answer, time } = JSON.parse(localStorage.getItem(KEY) ?? "{}") as { answer?: Answer; time?: number };
    return time && Date.now() - time < ASK_AGAIN * 1000 ? answer : undefined;
  } catch {
    return undefined;
  }
}

function saveAnswer(answer: Answer): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ answer, time: Date.now() }));
  } catch {
    // Some browsers block this. The answer then only counts for this page.
  }
}

/** Google reads the "arguments" object itself, so this cannot be an arrow function. */
function gtag(..._values: unknown[]): void {
  (window.dataLayer ??= []).push(arguments);
}

/** Google's own switch: with "true", its script stops sending anything for this ID. */
const pause = (id: string, paused: boolean): void => {
  Object.assign(window, { [`ga-disable-${id}`]: paused });
};

function start(id: string): void {
  pause(id, false);
  if (window.dataLayer) return;
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  gtag("js", new Date());
  gtag("config", id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: KEEP_COOKIES,
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}

function stop(id: string): void {
  pause(id, true);
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0]!;
    if (/^_ga(_|$)/.test(name)) deleteCookie(name);
  }
}

export function setUpAnalytics(): void {
  const question = document.querySelector<HTMLElement>(".cookie-question");
  const settings = document.querySelector<HTMLButtonElement>(".cookie-settings");
  const id = question?.dataset["analytics"];
  if (!question || !settings || !id) return;

  const answer = savedAnswer();
  if (answer === "accepted") start(id);
  question.hidden = answer !== undefined;

  let openedFromFooter = false;
  for (const button of question.querySelectorAll<HTMLButtonElement>("button"))
    button.addEventListener("click", () => {
      const answer = button.value as Answer;
      saveAnswer(answer);
      if (answer === "accepted") start(id);
      else stop(id);
      question.hidden = true;
      if (openedFromFooter) settings.focus({ preventScroll: true });
    });

  settings.hidden = false;
  settings.addEventListener("click", () => {
    openedFromFooter = true;
    question.hidden = false;
    question.focus({ preventScroll: true });
  });
}
