# BRUDHI website

This is the website of BRU_Digital Health International. All texts, pictures, and documents live in two folders, so you never need to touch the code to update them:

| Folder | What is in it |
| --- | --- |
| `content/` | All texts. One folder per language, English is in `content/en/` |
| `public/` | Pictures (`public/images/`) and PDFs (`public/documents/`) |

You change a text in the visual editor or on GitHub, and the website updates itself about two minutes later. If you make a mistake, nothing breaks: the old version stays online and GitHub tells you which file to fix.

**Contents**

1. [The easy way: the visual editor](#1-the-easy-way-the-visual-editor)
2. [Change a text on GitHub](#2-change-a-text-on-github)
3. [Which file do I need?](#3-which-file-do-i-need)
4. [Recipes](#4-recipes): [team member](#add-or-remove-a-team-member), [project](#add-a-project), [news](#write-a-news-article), [picture](#add-or-replace-a-picture), [PDF](#add-a-pdf), [menu](#change-the-menu), [new page](#add-a-new-page)
5. [Rules for JSON files](#5-rules-for-json-files)
6. [Languages](#6-languages)
7. [The Join form](#7-the-join-form)
8. [When something goes wrong](#8-when-something-goes-wrong)
9. [Put the website online (once)](#9-put-the-website-online-once)
10. [Work on your own computer](#10-work-on-your-own-computer)
11. [For developers](#11-for-developers)

---

## 1. The easy way: the visual editor

Most updates need no knowledge of GitHub or JSON. [Pages CMS](https://app.pagescms.org) shows every page as a form: you change the text, click **Save**, and the website updates itself about two minutes later.

1. Open the link in your invitation email, and sign in with the **same email address**. You do not need a GitHub account.
2. Choose what you want to change on the left:
   - **News articles:** write, change, or delete an article
   - **Website pages:** Home, About, Our Team, the project pages, Knowledge Repository, Join Us
   - **Extra pages:** add a page of your own
   - **On every page:** the menu, the footer, and small texts such as "Search"
   - **Pictures** and **Documents:** everything that was uploaded
3. Change the form and click **Save**.

Good to know:

- **Saving is publishing.** Is an article not finished yet? Switch on **Draft**, and it stays off the website. The text can still be found in the public repository, so never save anything confidential.
- **People, projects, and cards** are lists. Click one to open it, drag it to change the order, or add a new one.
- **Links to a page:** click the box and type `/` to see every page, or type a part of its name. For another website, an email address, or a PDF, use the box below it. A news article goes in that box too, for example `/news/workshop-in-porto/`.
- **A new page in the menu:** add the page under **Extra pages** and give it an address such as `/our-events/`. Save it. Then open **On every page > Menu**, add an item, and choose the page. A page that is still a draft cannot be in the menu.
- **Pictures** can be at most 1 MB. [Squoosh](https://squoosh.app) shrinks them for free.
- **PDFs in an article:** upload the file under **Documents**. Then add a link to `/documents/name-of-the-file.pdf` on a line of its own, and the article shows the PDF with a Download button.
- `**two stars**` make words bold in the short text boxes. In an article, use the buttons above the text.
- **Not updated after five minutes?** Something in your change needs fixing, for example a link to a page that does not exist. The old version stays online, and the people who look after the repository receive a message.

The settings in `content/site.json` (such as the email address and the Join form) and the translations are not in the editor. They can only be changed on GitHub.

**Who can use it?** Only people with write access to the repository, and people they invited by email. See [Connect the visual editor](#connect-the-visual-editor).

## 2. Change a text on GitHub

This works for everything, including what is not in the visual editor. You need a web browser and a GitHub account with access to this repository.

1. Open the file on GitHub, for example `content/en/about.json`. The [table below](#3-which-file-do-i-need) shows which file belongs to which page.
2. Click the **pencil** (Edit this file).
3. Change the text between the quotation marks.
4. Click **Commit changes**, write a few words about what you did, and confirm.
5. Open the **Actions** tab. A green tick means that your change is online. A red cross means that something needs fixing, see [When something goes wrong](#8-when-something-goes-wrong).

Want a colleague to look first? In step 4, choose **Create a new branch and start a pull request**. The change is checked straight away, but it only goes online when somebody clicks **Merge**.

## 3. Which file do I need?

All of these are in `content/en/`.

| I want to change... | File |
| --- | --- |
| Home page | `home.json` |
| About | `about.json` |
| Our Team | `team.json` |
| Projects (overview) | `projects.json` |
| European Projects | `european-projects.json` |
| Projects We Coordinate & Lead | `projects-we-lead.json` |
| Projects We Contribute To | `projects-we-contribute-to.json` |
| Past Projects | `past-projects.json` |
| Knowledge Repository | `knowledge.json` |
| Join Us, including the form | `join.json` |
| News articles | the `news/` folder, one file per article |
| The closing lines under every news article | `news.json` |
| The menu at the top | `menu.json` |
| The purple footer | `footer.json` |
| Small texts such as "Search", "Menu", or "Page not found" | `interface.json` |

One more file, `content/site.json`, holds settings that are the same in every language: the contact email address, the logo, the language menu, and the old addresses that should keep working.

Every page file starts with `seo`. That is the title and description that Google and social media show.

## 4. Recipes

These recipes are for working on GitHub. In the visual editor, you fill in a form instead.

### Add or remove a team member

1. Upload a square photo to `public/images/team/`, for example `maria-silva.jpg` (see [pictures](#add-or-replace-a-picture)).
2. Open `content/en/team.json` and find `"people"`.
3. Copy one person, from `{` to `},`, paste it where you want the new person to appear, and change the details:

```json
      {
        "name": "Maria Silva",
        "role": "Researcher",
        "photo": "/images/team/maria-silva.jpg",
        "linkedin": "https://www.linkedin.com/in/maria-silva/"
      },
```

To remove somebody, delete their block from `{` to `},`. To change the order, move the blocks. There must be a comma **between** two people, but not after the last one.

### Add a project

Open the file of the right page and copy an existing project, in the same way as a team member:

- Projects we lead: `projects-we-lead.json`, in the list `"items"`
- Projects we contribute to: `projects-we-contribute-to.json`, in the list `"projects"`
- Finished projects: `past-projects.json`, in the list `"items"`

```json
      {
        "name": "XShare",
        "tag": "Work Package Leader",
        "subtitle": "Enabling the European Health Data Space",
        "text": "XShare supports the implementation of...",
        "role": "👉 BRU_DHI Role: Work Package Leader",
        "logo": "/images/logos/xshare.png",
        "link": { "label": "Learn More →", "url": "https://xshare-project.eu" }
      },
```

The row of logos on the European Projects page is the list `"logos"` in `european-projects.json`.

### Write a news article

1. Go to `content/en/news/` and click **Add file > Create new file**.
2. Name it with the date and a short title, in small letters and with hyphens: `2026-09-15-workshop-in-porto.md`. The address becomes `/news/workshop-in-porto/`.
3. Paste this and change it:

```markdown
---
title: Workshop in Porto
date: 2026-09-15
location: Porto
summary: One or two sentences. They appear in italics under the title.
---

The first paragraph. Leave an empty line between paragraphs.

## A heading

Some **bold** text, some *italic* text, and [a link](https://example.org).

- First point
- Second point

> This text appears in a light blue box.

![What the picture shows](/images/news/workshop-in-porto.jpg)
```

The newest article opens on the News page, and the older ones are listed below it. This all happens by itself.

Only `title` and `date` are required. You can also use `author`, `image` and `imageAlt` (the picture shown when somebody shares the article), and `link` with `linkLabel` (a blue button at the end). If a text contains a colon, put quotation marks around it: `title: "Workshop: what comes next"`.

Not finished yet? Add the line `draft: true` under the title. The website ignores the article until you remove that line.

### Add or replace a picture

1. Open the right folder in `public/images/` and click **Add file > Upload files**.
2. Use the address in the text file **without** the word `public`: `public/images/team/maria-silva.jpg` becomes `/images/team/maria-silva.jpg`.

Three tips:

- **File names:** use small letters, numbers, and hyphens, without spaces or accents. `Maria.JPG` and `maria.jpg` are two different files.
- **Size:** stay below 1 MB, so the website stays fast on phones. [Squoosh](https://squoosh.app) shrinks pictures for free. About 1600 pixels wide is enough for a large picture, and 480 for a team photo.
- **Description:** many pictures have an `alt` text. It is read aloud to blind visitors, so write what the picture shows.

To replace a picture, upload a new one with exactly the same name.

### Add a PDF

Upload it to `public/documents/`. In a news article, put the link on a line of its own to show the PDF inside the page with a Download button:

```markdown
[Project flyer](/documents/project-flyer.pdf)
```

Anywhere else, use `/documents/project-flyer.pdf` as you would use any link.

### Change the menu

Open `content/en/menu.json`. Each item has a `label` (what people see) and a `url` (where it goes). Items inside `children` appear in the drop-down menu. The links in the footer are in `footer.json`.

If the menu gets too long for a screen, it folds into a Menu button by itself.

### Add a new page

1. Create a file in `content/en/pages/`, for example `events.md`.
2. Write it like a news article, but with an `address` instead of a date:

```markdown
---
title: Events
address: /events/
summary: Where to meet us.
---

Your text.
```

3. Add it to `menu.json`, if you want it in the menu: `{ "label": "Events", "url": "/events/" }`

## 5. Rules for JSON files

The `.json` files are lists of labels and texts: `"label": "text"`. Change the text on the right, and leave the label on the left as it is.

- Keep the straight quotation marks `"` around every text. Word turns them into curly ones, so do not copy labels from Word.
- Put a comma between two items, but not after the last one.
- For quotation marks inside a text, use curly ones (“like this”) or write `\"`.
- For a new line, write `\n`.
- `**two stars**` make a text bold, and `*one star*` makes it italic.

Links work like this everywhere:

| Where to | Write |
| --- | --- |
| A page on this website | `/about/our-team/` |
| A place on a page | `/join/#join-form` |
| Another website (opens in a new tab) | `https://www.iscte-iul.pt` |
| An email address | `mailto:bru-dhi@iscte-iul.pt` |
| A picture or PDF | `/documents/xia-flyer.pdf` |

## 6. Languages

The website is written in English. For the other languages in the menu, Google Translate translates the page when a visitor chooses one, so there is nothing to update.

Machine translation makes mistakes, though ("Home" becomes "Casa" in Portuguese, for example). You can therefore replace Google with your own translation, one language at a time:

1. Make a copy of the English texts. On a computer with the project installed, run:

   ```powershell
   npm run new-language -- pt
   ```

   This creates `content/_pt`. The underscore means "not ready", so nothing changes on the website yet.
2. Translate the texts in that folder. Do not change the labels, the links, or the file names.
3. Rename the folder to `content/pt`. The Portuguese website now lives at `/pt/`, and the language menu uses it instead of Google Translate.

From then on, the two languages are separate: if you change an English text, change the Portuguese one too. Files that are missing in `content/pt` are shown in English, and so are news articles that are not translated. Extra pages work the same way.

**Add a language to the menu:** add a line to `"languages"` in `content/site.json`, with the code that [Google Translate uses](https://cloud.google.com/translate/docs/languages). `googleCode` is only needed when Google's code differs from the folder name. Portuguese uses `pt-PT`, for European rather than Brazilian Portuguese.

## 7. The Join form

GitHub Pages can show pages, but it cannot receive forms. The form therefore opens the visitor's own email app, with the message filled in and addressed to the `email` in `content/site.json`. The visitor only has to click Send.

Would you rather receive the messages directly? Create a form with a service such as [Formspree](https://formspree.io) or [FormSubmit](https://formsubmit.co), and paste its address into `content/site.json`:

```json
"formEndpoint": "https://formspree.io/f/your-code",
```

Please check with the ISCTE data protection officer first, because these services process personal data.

## 8. When something goes wrong

A red cross in the **Actions** tab means that the new version was not published. The old one is still online, so there is no rush. Click the failed run, and the summary shows which file to fix:

```
✖ The website was not built. Please fix the following:

  • content/en/team.json
      The file "/images/team/maria-sliva.jpg" does not exist. It should be at public/images/team/maria-sliva.jpg
```

| Message | What to do |
| --- | --- |
| This file is not valid JSON | A comma or a quotation mark is missing or extra. Look at the line mentioned, and at the one above it |
| This field is missing / unknown field | A label was deleted or misspelt. Compare it with the item above or below it |
| The file ... does not exist | Check the spelling, and whether the picture was uploaded |
| ... but with different capital letters | Make the capital letters the same in both places |
| The link ... does not lead to any page | Pick an address from the list in the message |

Cannot find it? Open the file on GitHub, click **History**, and compare your version with the one before. You can always copy the old text back.

If the run is green but you still see the old text, press Ctrl + F5 (Cmd + Shift + R on a Mac).

## 9. Put the website online (once)

These steps are for the GitHub organisation of the institute. Replace `INSTITUTE` with its name on GitHub, and `YOUR-USERNAME` with the GitHub account that has access to it.

**Create the repository**

1. Ask an owner of the organisation to create an empty repository called `brudhi-website` and to give you the **Admin** role. With the free plan of GitHub, it has to be public.
2. In the repository, open **Settings > Pages** and choose **GitHub Actions** under **Source**. Do this before the first upload. If the option is missing, an owner has to allow GitHub Pages and GitHub Actions for the organisation.

**Upload the website**

3. Open a terminal in this folder and run these commands one by one. The name and email address become visible to everybody, so use those of your work, not your private ones:

   ```powershell
   git init -b main
   ```

   ```powershell
   git config user.name "Your Name"
   ```

   ```powershell
   git config user.email "your.name@iscte-iul.pt"
   ```

   ```powershell
   git add .
   ```

   ```powershell
   git commit -m "First version of the website"
   ```

   ```powershell
   git remote add origin https://YOUR-USERNAME@github.com/INSTITUTE/brudhi-website.git
   ```

   ```powershell
   git push -u origin main
   ```

   Your username in the address makes sure that Git signs in with the right account, if your computer knows more than one.

4. After about two minutes, the website is at `https://INSTITUTE.github.io/brudhi-website/`.

### Connect the visual editor

1. Go to [app.pagescms.org](https://app.pagescms.org) and sign in with the GitHub account that has access to the repository.
2. Install the Pages CMS app for the **institute's organisation**, not for your own account. Choose **Only select repositories**, and select only `brudhi-website`. If you are not an owner of the organisation, GitHub sends an owner a request to approve.
3. Open the project. The forms are already there, because they are described in `.pages.yml`.
4. Open **Collaborators > Invite collaborator** and enter the email addresses of your colleagues.

### Keep it safe

- Turn on two-factor authentication for every GitHub account with write access.
- Give only two or three people access on GitHub, and invite everybody else by email.
- When somebody leaves, remove them on GitHub **and** under Collaborators in Pages CMS.
- The people who look after the website should click **Watch > All Activity** in the repository. They then get an email when a change could not be published.
- Saves by invited colleagues appear under the name of the app. This is on purpose, because their email addresses would otherwise be visible to everybody.

### Use your own address

To use `brudhi.iscte-iul.pt`, ask the ISCTE IT department to point it to `INSTITUTE.github.io` (a CNAME record), and enter it under **Settings > Pages > Custom domain**. Then run the workflow once more: **Actions > Publish website > Run workflow**. The addresses of the old WordPress website keep working, because `"redirects"` in `content/site.json` sends visitors to the new pages.

## 10. Work on your own computer

This is optional, but handy for larger changes, because you see the result immediately.

1. Install [Node.js](https://nodejs.org) (version 24, or at least 22.18) and, once, run this in the project folder:

   ```powershell
   npm install
   ```

2. Start the website:

   ```powershell
   npm start
   ```

3. Open <http://localhost:4173>. The page refreshes whenever you save a file, and mistakes are listed in the window where you typed the command.

[Visual Studio Code](https://code.visualstudio.com) is a good free editor. It underlines a missing comma in red.

| Command | What it does |
| --- | --- |
| `npm start` | Shows the website on your computer and refreshes it when you save |
| `npm run check` | Only checks the content |
| `npm run build` | Checks everything and writes the finished website to `dist/` |
| `npm run new-language -- pt` | Copies the English texts for a new translation |

## 11. For developers

The website is static HTML and CSS with a few kilobytes of JavaScript. A small TypeScript program turns the content into pages, without a framework.

```
content/            texts (JSON and Markdown)
public/             copied to the website as it is
src/
  build.ts          the build: reads content, checks it, writes dist/
  schema.ts         which fields each content file has
  content.ts        loads and checks the content
  pages.ts          the list of pages and their addresses
  page.ts           links and pictures, shared by all templates
  templates/        the HTML of each page
  styles/           the CSS of each page; base.css has the colours, header, and footer
  client/           what runs in the browser: menu, languages, search, form
scripts/            local preview and new-language
.github/workflows/  publishes the website
.pages.yml          the forms of the visual editor
```

- **Colours:** `--brand` and the other colours are at the top of `src/styles/base.css`.
- **A new field:** add it to `src/schema.ts` and to `.pages.yml` (so that it appears in the visual editor), and use it in the template.
- **A new fixed page:** add it to `src/pages.ts`, and add a small file with its title and address to `content/en/pages/website/`. The visual editor suggests pages from that folder and from the extra pages.
- **Links:** always use `ctx.link`, `ctx.href`, `ctx.file`, or `ctx.image` in templates. They check the address, and they make the website work in a sub-folder as well as on its own domain.
- **`SITE_URL`:** set by the workflow. It is used for the sitemap, for search engines, and for `404.html`.
- **Privacy:** there are no cookies and no requests to other companies, until a visitor chooses a language that uses Google Translate.
