import { each, html, rich } from "../html.ts";
import type { Context, PageOutput } from "../page.ts";
import { frame } from "./layout.ts";

export function knowledge(ctx: Context): PageOutput {
  const { hero, intro, areas, timeline, callToAction } = ctx.content.knowledge;
  return {
    main: frame(html`<div class="brudhi-knowledge-page">
<section class="kr-hero">
<div class="kr-wrap">
<div class="kr-kicker">${hero.label}</div>
<h1>${rich(hero.title)}</h1>
<p>${rich(hero.text)}</p>
<div class="kr-coming">${hero.badge}</div>
</div>
</section>

<section class="kr-intro">
<div class="kr-wrap">
<div class="kr-intro-grid">
<div>
<h2>${rich(intro.title)}</h2>
${each(intro.paragraphs, (text) => html`<p>${rich(text)}</p>`)}
</div>
<div class="kr-note">
<h3>${rich(intro.note.title)}</h3>
<p>${rich(intro.note.text)}</p>
</div>
</div>
</div>
</section>

<section class="kr-areas">
<div class="kr-wrap">
<div class="kr-section-head">
<h2>${rich(areas.title)}</h2>
<p>${rich(areas.text)}</p>
</div>
<div class="kr-grid">
${each(
  areas.cards,
  (card) => html`<div class="kr-card">
${card.icon && html`<div class="kr-icon">${card.icon}</div>`}
<h3>${rich(card.title)}</h3>
<p>${rich(card.text)}</p>
</div>`,
)}
</div>
</div>
</section>

<section class="kr-timeline">
<div class="kr-wrap">
<div class="timeline-box">
<div>
<h2>${rich(timeline.title)}</h2>
<p>${rich(timeline.text)}</p>
</div>
<div class="timeline-list">
${each(timeline.steps, (step) => html`<div class="timeline-item"><strong>${rich(step.title)}</strong> <span>${rich(step.text)}</span></div>`)}
</div>
</div>
</div>
</section>

<section class="kr-cta">
<div class="kr-wrap">
<h2>${rich(callToAction.title)}</h2>
<p>${rich(callToAction.text)}</p>
<div class="kr-actions">
${each(callToAction.buttons, (button, i) => ctx.button(button, i ? "kr-btn secondary" : "kr-btn"))}
</div>
</div>
</section>
</div>`),
  };
}
