import { each, html, rich } from "../html.ts";
import type { Context, PageOutput } from "../page.ts";
import { frame } from "./layout.ts";

export function team(ctx: Context): PageOutput {
  const { hero, leader, members, topics, callToAction } = ctx.content.team;
  return {
    main: frame(html`<div class="brudhi-team-page">
<section class="team-hero">
<div class="team-wrap">
<div class="team-kicker">${hero.label}</div>
<h1>${rich(hero.title)}</h1>
<p>${rich(hero.text)}</p>
</div>
</section>

<section class="leadership-section">
<div class="team-wrap">
<div class="leadership-card">
${ctx.image(leader.photo, leader.name, "leader-img")}
<div class="leader-content">
<div class="section-label">${leader.label}</div>
<h2 class="notranslate" translate="no">${leader.name}</h2>
<div class="leader-role">${rich(leader.role)}</div>
<p>${rich(leader.text)}</p>
<ul class="highlights">
${each(leader.highlights, (item) => html`<li>${rich(item)}</li>`)}
</ul>
</div>
</div>
</div>
</section>

<section class="team-section">
<div class="team-wrap">
<div class="section-head">
<h2>${rich(members.title)}</h2>
<p>${rich(members.text)}</p>
</div>
<div class="team-grid">
${each(
  members.people,
  (person) => html`<div class="team-card">
${ctx.image(person.photo, person.name, "avatar")}
<h3 class="notranslate" translate="no">${person.name}</h3>
<p>${rich(person.role)}</p>
${person.linkedin && html`<a class="linkedin-btn notranslate" translate="no" aria-label="LinkedIn: ${person.name}" ${ctx.link(person.linkedin)}>in</a>`}
</div>`,
)}
</div>
</div>
</section>

<section class="work-section">
<div class="team-wrap">
<div class="section-head">
<h2>${rich(topics.title)}</h2>
<p>${rich(topics.text)}</p>
</div>
<div class="work-grid">
${each(topics.items, (item) => html`<div class="work-item">${rich(item)}</div>`)}
</div>
</div>
</section>

<section class="collab-section">
<div class="team-wrap">
<h2>${rich(callToAction.title)}</h2>
<p>${rich(callToAction.text)}</p>
<div class="collab-actions">
${each(callToAction.buttons, (button, i) => ctx.button(button, i ? "collab-btn secondary" : "collab-btn"))}
</div>
</div>
</section>
</div>`),
  };
}
