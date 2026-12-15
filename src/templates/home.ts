import { each, html, raw, rich, type Html } from "../html.ts";
import type { Context, PageOutput } from "../page.ts";

const SECONDS_PER_SLIDE = 6;
const BUTTON_STYLES = ["primary", "white", "outline"];

/** Fades through any number of slides. A single slide simply stays in place. */
function slideshow(count: number): Html {
  if (count < 2) return raw("");
  const total = count * SECONDS_PER_SLIDE;
  const at = (seconds: number): string => `${((seconds / total) * 100).toFixed(2)}%`;
  return raw(`<style>
@keyframes hero-fade{0%{opacity:0;transform:scale(1)}${at(1.44)}{opacity:1}${at(5.94)}{opacity:1}${at(7.56)}{opacity:0;transform:scale(1.06)}100%{opacity:0}}
.brudhi-hero-slide{animation:hero-fade ${total}s infinite}
</style>`);
}

export function home(ctx: Context): PageOutput {
  const { banner, hero, about, explore, globalHealthRecord, news } = ctx.content.home;
  return {
    head: slideshow(hero.images.length),
    main: html`<div class="brudhi-page">
${
  banner?.show &&
  html`<aside class="brudhi-banner">
<div class="brudhi-banner-inner">
<p><strong>${rich(banner.title)}</strong>${banner.text && html` <span>${rich(banner.text)}</span>`}</p>
${ctx.button(banner.button, "brudhi-btn white")}
</div>
</aside>`
}
<section id="home" class="brudhi-hero">
<div class="brudhi-hero-slides">
${each(
  hero.images,
  (image, i) =>
    html`<div class="brudhi-hero-slide" style="background-image:url('${ctx.file(image)}');animation-delay:${i * SECONDS_PER_SLIDE}s"></div>`,
)}
</div>
<div class="brudhi-hero-inner">
<h1>${rich(hero.title)}</h1>
<p>${rich(hero.text)}</p>
<div class="brudhi-buttons">
${each(hero.buttons, (button, i) => ctx.button(button, `brudhi-btn ${BUTTON_STYLES[i % 3]}`))}
</div>
</div>
</section>

<section id="about" class="brudhi-section">
<div class="brudhi-about">
${ctx.image(about.image, about.alt)}
<div class="brudhi-text">
<h2>${rich(about.title)}</h2>
${each(about.paragraphs, (text) => html`<p>${rich(text)}</p>`)}
${ctx.button(about.button, "brudhi-btn primary")}
</div>
</div>
</section>

<section id="explore" class="brudhi-section">
<div class="brudhi-center">
<h2>${rich(explore.title)}</h2>
<p>${rich(explore.text)}</p>
</div>
<div class="brudhi-explore-grid">
${each(
  explore.cards,
  (card) => html`<a class="brudhi-explore-card" ${ctx.link(card.url)}>
${ctx.image(card.image, "")}
<div class="brudhi-explore-content">
<span>${card.label}</span>
<h3>${rich(card.title)}</h3>
<p>${rich(card.text)}</p>
<strong>${card.action}</strong>
</div>
</a>`,
)}
</div>
</section>

<section id="global-health-record" class="brudhi-ghr">
<div class="brudhi-ghr-inner">
<div>
<h2>${rich(globalHealthRecord.title)}</h2>
<p>${rich(globalHealthRecord.text)}</p>
${ctx.button(globalHealthRecord.button, "brudhi-btn white")}
</div>
${ctx.image(globalHealthRecord.image, globalHealthRecord.alt)}
</div>
</section>

<section id="news" class="brudhi-news">
<div class="brudhi-section">
<div class="brudhi-center">
<h2>${rich(news.title)}</h2>
<p>${rich(news.text)}</p>
</div>
<div class="brudhi-news-grid">
${each(
  news.cards,
  (card) => html`<div class="brudhi-news-card">
<span>${card.label}</span>
<h3>${card.url ? html`<a ${ctx.link(card.url)}>${rich(card.title)}</a>` : rich(card.title)}</h3>
<p>${rich(card.text)}</p>
</div>`,
)}
</div>
</div>
</section>
</div>`,
  };
}
