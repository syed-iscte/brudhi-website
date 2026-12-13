import { each, html, rich, type Html } from "../html.ts";
import type { Context, PageOutput } from "../page.ts";
import { frame } from "./layout.ts";

export function join(ctx: Context): PageOutput {
  const { hero, intro, opportunities, topics, contact } = ctx.content.join;
  const { email } = ctx.site;
  return {
    main: frame(html`<div class="brudhi-join-page">
<section class="join-hero" style="background-image:linear-gradient(90deg,rgba(133,23,172,.92),rgba(133,23,172,.62)),url('${ctx.file(hero.image)}')">
<div class="join-wrap">
<div class="join-hero-content">
<div class="join-kicker">${hero.label}</div>
<h1>${rich(hero.title)}</h1>
<p>${rich(hero.text)}</p>
<div class="join-actions">
${each(hero.buttons, (button) => ctx.button(button, "join-btn secondary"))}
</div>
</div>
</div>
</section>

<section class="intro-section">
<div class="join-wrap">
<div class="intro-grid">
<div>
<div class="section-label">${intro.label}</div>
<h2>${rich(intro.title)}</h2>
${each(intro.paragraphs, (text) => html`<p>${rich(text)}</p>`)}
</div>
<div class="intro-card">
<h3>${rich(intro.whoTitle)}</h3>
<ul class="intro-list">
${each(intro.who, (item) => html`<li>${rich(item)}</li>`)}
</ul>
</div>
</div>
</div>
</section>

<section class="opportunities-section">
<div class="join-wrap">
<div class="section-head">
<h2>${rich(opportunities.title)}</h2>
<p>${rich(opportunities.text)}</p>
</div>
<div class="opportunity-grid">
${each(
  opportunities.cards,
  (card) => html`<div class="opportunity-card">
${card.icon && html`<div class="opportunity-icon">${card.icon}</div>`}
<h3>${rich(card.title)}</h3>
<p>${rich(card.text)}</p>
</div>`,
)}
</div>
</div>
</section>

<section class="why-section">
<div class="join-wrap">
<div class="section-head">
<h2>${rich(topics.title)}</h2>
<p>${rich(topics.text)}</p>
</div>
<div class="why-grid">
${each(topics.cards, (card) => html`<div class="why-item"><h3>${rich(card.title)}</h3><p>${rich(card.text)}</p></div>`)}
</div>
</div>
</section>

<section class="form-section" id="join-form">
<div class="join-wrap">
<div class="form-layout">
<div class="contact-box">
<h2>${rich(contact.title)}</h2>
<p>${rich(contact.text)}</p>
<div class="contact-detail"><strong>${contact.emailLabel}</strong> <a class="notranslate" translate="no" href="mailto:${email}">${email}</a></div>
${each(contact.details, (detail) => html`<div class="contact-detail"><strong>${rich(detail.label)}</strong> ${rich(detail.text)}</div>`)}
</div>
<div class="form-card">
${form(ctx)}
</div>
</div>
</div>
</section>
</div>`),
  };
}

/**
 * Sends to the form service set in site.json, or opens the visitor's email app if none is set.
 * Email apps refuse very long links, hence the limit on the message.
 */
function form(ctx: Context): Html {
  const { form } = ctx.content.join;
  const { email, formEndpoint } = ctx.site;
  const target = formEndpoint
    ? html`action="${formEndpoint}" method="post"`
    : html`action="mailto:${email}" method="post" enctype="text/plain" data-email="${email}"`;
  return html`<h2>${rich(form.title)}</h2>
<p>${rich(form.text)}</p>
<form class="join-form" ${target}>
<div class="field"><label for="first-name">${form.firstName}</label><input id="first-name" type="text" name="First Name" autocomplete="given-name" required></div>
<div class="field"><label for="last-name">${form.lastName}</label><input id="last-name" type="text" name="Last Name" autocomplete="family-name" required></div>
<div class="field"><label for="email">${form.email}</label><input id="email" type="email" name="Email" autocomplete="email" required></div>
<div class="field"><label for="organisation">${form.organisation}</label><input id="organisation" type="text" name="Organisation" autocomplete="organization"></div>
<div class="field full"><label for="interest">${form.interest}</label><select id="interest" name="Type of Interest" required>
<option value="">${form.interestPlaceholder}</option>
${each(form.interestOptions, (option) => html`<option>${option}</option>`)}
</select></div>
<div class="field full"><label for="message">${form.message}</label><textarea id="message" name="Message" required${!formEndpoint && html` maxlength="1500"`} placeholder="${form.messagePlaceholder}"></textarea></div>
<button class="submit-btn" type="submit">${form.submit}</button>
<div class="note">${rich(form.note)}</div>
</form>`;
}
