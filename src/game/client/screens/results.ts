import { ROOMS } from "../../logic/machine.ts";
import { rankFor, scoreOf } from "../../logic/scoring.ts";
import { fill, linkedInLink, otherLinks, phonePost, rankPage } from "../../logic/share.ts";
import type { App } from "../app.ts";
import { h, reducedMotion } from "../dom.ts";
import { scoreCard } from "../scorecard.ts";
import { heading, speaker, starRow, topBar } from "./parts.ts";
import { startAgain } from "./title.ts";

const outside = { target: "_blank", rel: "noopener" };

export function resultsScreen(app: App): HTMLElement {
  const { content, game } = app;
  const { texts, scoring, sharing, story } = content;
  const score = scoreOf(game, scoring);
  const rank = rankFor(score.total, sharing.ranks);
  const shareUrl = rankPage(app.url, rank.id);

  const total = h("strong", { class: "total" }, String(score.total));
  countUp(total, score.total);
  const line = (name: string, points: number, stars?: HTMLElement): HTMLElement =>
    h("li", {}, h("span", {}, name), stars, h("b", {}, String(points)));

  return h(
    "div",
    { class: "screen results-screen" },
    topBar(app),
    h(
      "section",
      { class: "result" },
      h("div", { class: "friends" }, speaker("elf"), speaker("silas", "happy")),
      h("p", { class: "you-are" }, texts.resultTitle),
      heading(rank.name, "rank"),
      h("p", {}, rank.text),
      h("p", { class: "score" }, h("span", { class: "sr-only" }, `${texts.score}: `), total, ` ${texts.ofPoints}`),
      h(
        "ul",
        { class: "points" },
        ROOMS.map((id) => line(content[id].name, score.rooms[id], starRow(score.stars[id], texts))),
        line(texts.vaultPoints, score.finale),
        line(texts.timePoints, score.time),
        line(texts.hintPoints, score.noHints),
      ),
    ),
    shareSection(app, { score: score.total, rank: rank.name, url: shareUrl }),
    h(
      "section",
      { class: "learn-more" },
      h("h2", {}, texts.learnMore),
      h(
        "ul",
        {},
        story.learnMore.map((link) =>
          h("li", {}, h("a", { href: link.url, ...(/^https?:/.test(link.url) ? outside : {}) }, link.label)),
        ),
      ),
      h(
        "div",
        { class: "row" },
        h(
          "button",
          { class: "btn btn-main", type: "button", onclick: () => void startAgain(app, false) },
          texts.playAgain,
        ),
        h("a", { class: "btn", href: app.site.url }, texts.backToSite),
      ),
    ),
  );
}

function shareSection(app: App, result: { score: number; rank: string; url: string }): HTMLElement {
  const { texts, sharing } = app.content;
  const captions = sharing.captions.map((caption) => fill(caption.text, result));
  const status = h("p", { class: "share-status", role: "status" });
  const text = h("textarea", { id: "caption", rows: 12, readonly: true });
  text.value = captions[0]!;

  const others = h("div", { class: "row others" });
  const showOthers = (): void =>
    others.replaceChildren(
      ...otherLinks(text.value).map(({ name, url }) =>
        h(
          "a",
          { class: "btn btn-small", href: url, ...outside, "aria-label": fill(texts.shareOn, { name }) },
          name,
        ),
      ),
    );
  showOthers();

  const variants = h(
    "div",
    { class: "variants", role: "radiogroup", "aria-label": texts.captionLabel },
    sharing.captions.map((caption, i) =>
      h(
        "label",
        {},
        h("input", {
          type: "radio",
          name: "caption",
          checked: i === 0,
          onchange: () => {
            text.value = captions[i]!;
            showOthers();
          },
        }),
        h("span", {}, caption.name),
      ),
    ),
  );

  const copy = async (value: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = texts.copied;
    } catch {
      text.focus();
      text.select();
      status.textContent = texts.copyFailed;
    }
  };

  // Phones only open the share menu right after a tap, so the picture is made in advance.
  let file: File | undefined;
  const shareButton = h(
    "button",
    { class: "btn", type: "button", hidden: true, onclick: () => void share() },
    texts.shareDevice,
  );
  const download = h("a", { class: "btn", download: "christmas-game-score.png" }, texts.downloadCard);
  const preview = h("img", {
    class: "score-card",
    alt: fill(texts.cardAlt, result),
    width: 1200,
    height: 627,
    hidden: true,
  });
  scoreCard(app, { ...result, url: app.url })
    .then((blob) => {
      file = new File([blob], "christmas-game-score.png", { type: "image/png" });
      const address = URL.createObjectURL(blob);
      download.href = address;
      preview.src = address;
      preview.hidden = false;
      shareButton.hidden = !(navigator.canShare?.({ files: [file] }) ?? false);
    })
    .catch((error: unknown) => {
      console.error(error);
      download.remove();
      status.textContent = texts.cardFailed;
    });

  /**
   * LinkedIn's share link always opens the browser on a phone, even when the app is there.
   * The share menu of the phone opens the app.
   */
  const phoneShare = (): ShareData => phonePost(text.value, result.url, /android/i.test(navigator.userAgent));
  const onPhone = matchMedia("(pointer: coarse)").matches && (navigator.canShare?.(phoneShare()) ?? false);
  const linkedIn = h(
    "a",
    { class: "btn btn-main btn-linkedin", href: linkedInLink(result.url), ...outside },
    texts.shareLinkedIn,
  );
  if (onPhone)
    linkedIn.addEventListener("click", (event) => {
      event.preventDefault();
      void copy(text.value);
      navigator.share(phoneShare()).catch((error: unknown) => {
        // "AbortError" means that the player closed the menu. After anything else, the link still works.
        if (!(error instanceof DOMException && error.name === "AbortError")) location.href = linkedIn.href;
      });
    });

  async function share(): Promise<void> {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text: text.value });
    } catch {
      // The player closed the share menu.
    }
  }

  return h(
    "section",
    { class: "share" },
    h("h2", {}, texts.shareTitle),
    h("p", {}, texts.shareText),
    preview,
    h(
      "div",
      { class: "row" },
      linkedIn,
      onPhone && h("p", { class: "share-phone" }, texts.sharePhone),
      shareButton,
      download,
    ),
    h("label", { class: "caption-label", for: "caption" }, texts.captionLabel),
    variants,
    text,
    h(
      "div",
      { class: "row" },
      h("button", { class: "btn btn-small", type: "button", onclick: () => void copy(text.value) }, texts.copyCaption),
      h("button", { class: "btn btn-small", type: "button", onclick: () => void copy(result.url) }, texts.copyLink),
    ),
    status,
    others,
  );
}

function countUp(element: HTMLElement, total: number): void {
  if (reducedMotion()) return;
  const start = performance.now();
  const step = (now: number): void => {
    const part = Math.min(1, (now - start) / 1200);
    element.textContent = String(Math.round(total * (1 - (1 - part) ** 3)));
    if (part < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
