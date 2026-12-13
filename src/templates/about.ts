import { each, html, rich, type Html } from "../html.ts";
import type { Context, PageOutput } from "../page.ts";
import { frame } from "./layout.ts";

const card = (item: { icon?: string | undefined; title: string; text: string }, className: string): Html =>
  html`<div class="${className}">
${item.icon && html`<div class="brudhi-icon">${item.icon}</div>`}
<h3>${rich(item.title)}</h3>
<p>${rich(item.text)}</p>
</div>`;

export function about(ctx: Context): PageOutput {
  const page = ctx.content.about;
  return {
    main: frame(
      html`<section class="brudhi-about">
<div class="brudhi-hero">
<div class="brudhi-about-hero" style="background-image:url('${ctx.file(page.hero.image)}')">
<div class="brudhi-about-overlay"></div>
<div class="brudhi-about-hero-content">
<div class="brudhi-kicker">${page.hero.label}</div>
<h1>${rich(page.hero.title)}</h1>
<p>${rich(page.hero.text)}</p>
<div class="brudhi-about-buttons">
${each(page.hero.buttons, (button, i) => ctx.button(button, i ? "brudhi-btn-secondary" : "brudhi-btn-primary"))}
</div>
</div>
</div>

<div class="brudhi-impact">
${each(
  page.focusAreas,
  (area) => html`<div class="brudhi-impact-card">
<div class="impact-number">${area.icon}</div>
<div class="impact-label">${rich(area.label)}</div>
</div>`,
)}
</div>

<div class="brudhi-grid-2">
<div class="brudhi-card brudhi-highlight">
<h3>${rich(page.whoWeAre.title)}</h3>
${each(page.whoWeAre.paragraphs, (text) => html`<p>${rich(text)}</p>`)}
</div>
${ctx.image(page.whoWeAre.image, page.whoWeAre.alt, "brudhi-photo")}
</div>

<div class="brudhi-grid-2">
${each(page.missionAndVision, (item) => card(item, "brudhi-card"))}
</div>

<div class="brudhi-section"><h2>${rich(page.objectives.title)}</h2></div>
<div class="brudhi-objectives">
${each(page.objectives.items, (item) => card(item, "brudhi-objective"))}
</div>

<div class="brudhi-band">
<h2>${rich(page.positioning.title)}</h2>
<p>${rich(page.positioning.text)}</p>
<div class="brudhi-tags">
${each(page.positioning.tags, (tag) => html`<span class="brudhi-tag">${tag}</span>`)}
</div>
</div>

<div class="brudhi-grid-2">
${each(page.partnerships, (item) => card(item, "brudhi-card"))}
</div>

<div class="brudhi-final">
<h2>${rich(page.commitment.title)}</h2>
<p>${rich(page.commitment.text)}</p>
</div>
</div>
</section>`,
      true,
    ),
  };
}
