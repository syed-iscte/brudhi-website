/** The five pages about projects. */
import { each, html, rich, type Html } from "../html.ts";
import type { Context, PageOutput } from "../page.ts";
import type { Link, Project } from "../schema.ts";
import { frame } from "./layout.ts";

const buttons = (ctx: Context, links: readonly Link[], className: string): Html =>
  each(links, (link, i) => ctx.button(link, i ? `${className} secondary` : className));

const sectionHead = (head: { label?: string | undefined; title: string; text: string }): Html =>
  html`<div class="section-head">
${head.label && html`<div class="section-label">${head.label}</div>`}
<h2>${rich(head.title)}</h2>
<p>${rich(head.text)}</p>
</div>`;

const projectCard = (ctx: Context, project: Project, tagClass = "project-tag"): Html =>
  html`<div class="project-card">
<div class="project-logo">${ctx.image(project.logo, `${project.name} logo`)}</div>
<div class="project-content">
<div class="${tagClass}">${project.tag}</div>
<h3 class="notranslate" translate="no">${project.name}</h3>
<div class="project-subtitle">${rich(project.subtitle)}</div>
<p>${rich(project.text)}</p>
${project.highlights && html`<ul class="project-highlights">${each(project.highlights, (item) => html`<li>${rich(item)}</li>`)}</ul>`}
${project.role && html`<div class="project-role">${rich(project.role)}</div>`}
${project.link && ctx.button(project.link, "project-link")}
</div>
</div>`;

export function projects(ctx: Context): PageOutput {
  const page = ctx.content.projects;
  return {
    main: frame(
      html`<section class="brudhi-project-page">
<div class="brudhi-project-hero">
<h1>${rich(page.title)}</h1>
<p>${rich(page.text)}</p>
</div>
<div class="brudhi-intro">
<h2>${rich(page.intro.title)}</h2>
<p>${rich(page.intro.text)}</p>
</div>
<div class="brudhi-project-grid">
${each(
  page.areas,
  (area) => html`<div class="brudhi-card">
<div class="brudhi-card-img">
${ctx.image(area.image, "")}
<span class="brudhi-badge">${area.badge}</span>
</div>
<div class="brudhi-card-body">
<h3>${rich(area.title)}</h3>
<p>${rich(area.text)}</p>
<ul>${each(area.points, (point) => html`<li>${rich(point)}</li>`)}</ul>
${area.button && ctx.button(area.button, "brudhi-btn")}
</div>
</div>`,
)}
</div>
<div class="brudhi-cta">
<h2>${rich(page.callToAction.title)}</h2>
<p>${rich(page.callToAction.text)}</p>
${each(page.callToAction.buttons, (button) => ctx.button(button, "brudhi-btn"))}
</div>
</section>`,
      true,
    ),
  };
}

export function europeanProjects(ctx: Context): PageOutput {
  const page = ctx.content["european-projects"];
  return {
    main: frame(html`<div class="brudhi-eu-page">
<section class="eu-hero">
<div class="eu-wrap">
<div class="eu-hero-grid">
<div>
<div class="eu-kicker">${page.hero.label}</div>
<h1>${rich(page.hero.title)}</h1>
<p>${rich(page.hero.text)}</p>
<div class="eu-actions">${buttons(ctx, page.hero.buttons, "eu-btn")}</div>
</div>
<div class="eu-visual">${ctx.image(page.picture.image, page.picture.alt)}</div>
</div>
</div>
</section>

<section class="approach-section">
<div class="eu-wrap">
${sectionHead(page.approach)}
<div class="approach-grid">
${each(page.approach.cards, (card) => html`<div class="approach-card"><h3>${rich(card.title)}</h3><p>${rich(card.text)}</p></div>`)}
</div>
</div>
</section>

<section class="logo-strip-section">
<div class="eu-wrap">
<div class="logo-strip">
${each(page.logos, (logo) => html`<div class="logo-box">${ctx.image(logo.image, logo.alt)}</div>`)}
</div>
</div>
</section>

<section class="collab-section">
<div class="eu-wrap">
<h2>${rich(page.callToAction.title)}</h2>
<p>${rich(page.callToAction.text)}</p>
<div class="collab-actions">${buttons(ctx, page.callToAction.buttons, "collab-btn")}</div>
</div>
</section>
</div>`),
  };
}

export function projectsWeLead(ctx: Context): PageOutput {
  const page = ctx.content["projects-we-lead"];
  return {
    main: frame(html`<div class="brudhi-lead-page">
<section class="hero">
<div class="eu-wrap">
<div class="hero-grid">
<div>
<div class="kicker">${page.hero.label}</div>
<h1>${rich(page.hero.title)}</h1>
<p>${rich(page.hero.text)}</p>
<div class="hero-buttons">${buttons(ctx, page.hero.buttons, "btn")}</div>
</div>
<div class="hero-image">${ctx.image(page.picture.image, page.picture.alt)}</div>
</div>
</div>
</section>

<section class="section" id="projects">
<div class="eu-wrap">
${sectionHead(page.projects)}
<div class="projects-grid">
${each(page.projects.items, (project) => projectCard(ctx, project))}
</div>
</div>
</section>

<section class="cta">
<div class="eu-wrap">
<h2>${rich(page.callToAction.title)}</h2>
<p>${rich(page.callToAction.text)}</p>
<div class="cta-buttons">${buttons(ctx, page.callToAction.buttons, "btn")}</div>
</div>
</section>
</div>`),
  };
}

export function projectsWeContributeTo(ctx: Context): PageOutput {
  const page = ctx.content["projects-we-contribute-to"];
  return {
    main: frame(html`<div class="brudhi-contribute">
<section class="contrib-hero">
<h1>${rich(page.title)}</h1>
<p>${rich(page.text)}</p>
</section>
<div class="contrib-wrap">
<div class="contrib-intro">
<h2>${rich(page.intro.title)}</h2>
<p>${rich(page.intro.text)}</p>
</div>
<div class="project-grid">
${each(page.projects, (project) => projectCard(ctx, project, "project-badge"))}
</div>
</div>
</div>`),
  };
}

export function pastProjects(ctx: Context): PageOutput {
  const page = ctx.content["past-projects"];
  return {
    main: frame(html`<div class="brudhi-past-page">
<section class="past-hero">
<div class="past-wrap">
<div class="past-hero-grid">
<div>
<div class="past-kicker">${page.hero.label}</div>
<h1>${rich(page.hero.title)}</h1>
<p>${rich(page.hero.text)}</p>
<div class="past-actions">${buttons(ctx, page.hero.buttons, "past-btn")}</div>
</div>
<div class="past-visual"><div class="past-logo-card">${ctx.image(page.picture.image, page.picture.alt)}</div></div>
</div>
</div>
</section>

<section class="legacy-section">
<div class="past-wrap">
${sectionHead(page.legacy)}
<div class="legacy-grid">
${each(
  page.legacy.cards,
  (card) => html`<div class="legacy-card">
${card.icon && html`<div class="legacy-icon">${card.icon}</div>`}
<h3>${rich(card.title)}</h3>
<p>${rich(card.text)}</p>
</div>`,
)}
</div>
</div>
</section>

<section class="projects-section" id="past-projects">
<div class="past-wrap">
${sectionHead(page.projects)}
<div class="projects-grid">
${each(page.projects.items, (project) => projectCard(ctx, project))}
</div>
</div>
</section>

<section class="cta-section">
<div class="past-wrap">
<h2>${rich(page.callToAction.title)}</h2>
<p>${rich(page.callToAction.text)}</p>
<div class="cta-actions">${buttons(ctx, page.callToAction.buttons, "cta-btn")}</div>
</div>
</section>
</div>`),
  };
}
