# BRUDHI website

This is the website of BRU_Digital Health International. All texts, pictures, and documents live in two folders, so you never need to touch the code to update them:

| Folder | What is in it |
| --- | --- |
| `content/` | All texts. One folder per language, English is in `content/en/` |
| `public/` | Pictures (`public/images/`) and PDFs (`public/documents/`) |

You change a text in the visual editor or on GitHub, and the website updates itself about two minutes later. If you make a mistake, nothing breaks: the old version stays online and GitHub tells you which file to fix.

**Contents**

1. [The easy way: the visual editor](#1-the-easy-way-the-visual-editor) **(start here)**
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

This is the manual for everybody who updates the website. You need a web browser and an invitation. You do not need a GitHub account, and you never see any code.

The editor is called [Pages CMS](https://app.pagescms.org). It shows every page of the website as a form. You change the form, click **Save**, and the website updates itself about two minutes later.

| I want to... | Go to |
| --- | --- |
| Sign in for the first time | [Sign in](#sign-in) |
| Correct or change a text | [Change a text](#change-a-text) |
| Add, remove, or reorder people, projects, or cards | [Work with lists](#work-with-lists) |
| Add a colleague to Our Team | [Add a team member](#add-a-team-member) |
| Add a project | [Add a project with the editor](#add-a-project-with-the-editor) |
| Publish a news article | [Write an article](#write-an-article) |
| Show or replace a picture or a PDF | [Pictures and PDFs](#pictures-and-pdfs) |
| Make a new page | [Make a new page](#make-a-new-page) |
| Change the menu | [Change the menu with the editor](#change-the-menu-with-the-editor) |
| Change the Christmas game, or switch off its strip on Home | [The Christmas game](#the-christmas-game) |
| Take something off the website | [Delete or hide something](#delete-or-hide-something) |
| Undo a mistake | [Undo a change](#undo-a-change) |
| Find out why something does not work | [Questions and problems](#questions-and-problems) |

**Don't be afraid to try.** Nothing changes on the website until you click **Save**, every older version is kept, and a change with a mistake in it is not published.

### Sign in

1. You receive an email with the subject **Join "syed-iscte/brudhi-website"**. Click the button in it. No email? Look in your spam folder first.
2. On the sign-in page, type your email address (1) and click **Continue with email** (2). Use the **same address that received the invitation**.
3. You receive a second email with a code of six digits. Type it in and click **Verify code**. The code works for five minutes.

<img src="docs/manual/sign-in.png" width="380" alt="The sign-in page: 1 is the email box, 2 is the Continue with email button">

Next time, go straight to [app.pagescms.org](https://app.pagescms.org) and add it to your bookmarks. If you see a list of projects, open **brudhi-website**.

To sign out, click the circle with your initials at the bottom left, then **Sign out**. Please do this on a shared computer.

### Find your way around

Everything is in the list on the left. On a phone, tap the button at the top left to open it. A computer is easier, though.

<img src="docs/manual/overview.png" width="900" alt="The editor, with numbers next to the five parts of the list on the left">

| | Part | What you change there |
| --- | --- | --- |
| 1 | **News articles** | The articles on the News page |
| 2 | **Website pages** | Home, About, Our Team, the project pages, Knowledge Repository, Join Us, and the News page |
| 3 | **Extra pages** | Pages that you and your colleagues add |
| | **Christmas game** | The story, puzzles, and facts of [the game](#the-christmas-game) (added later, so it is not in the picture) |
| 4 | **On every page** | The menu, the purple footer, and small texts such as "Search" |
| 5 | **Pictures** and **Documents** | All pictures and PDFs on the website |

A small arrow means that there is more inside: click **Website pages** to see all pages. **All addresses** (under **On every page**) is only a list to look at. There is nothing to change there.

### Change a text

Let's say you want to change the introduction on the About page.

1. Open the page on the real website in another tab, so you can see where the text is.
2. In the editor, click **Website pages > About**.
3. Find the text. The form has the same parts as the page. The title of a part, such as **Who We Are**, tells you where you are. Most forms follow the order of the page, but the part that changes most often comes first.
4. Click in the box and change the text.
5. Click **Save** at the top right. The message **File saved** appears.
6. Wait about two minutes and reload the website.

Good to know:

- Boxes marked **Required** cannot be empty.
- In the small text boxes, put two stars on each side of a word to make it bold: `**like this**`.
- An emoji in a title is ordinary text. Press `Windows + .` on Windows, or `Ctrl + Cmd + Space` on a Mac, to choose another one.
- **Google and social media** at the end of a form is the title and description that Google shows. Visitors don't see it on the page itself.

#### Two things are called "Draft"

| | What it means |
| --- | --- |
| The grey **Draft** button next to **Save** | You have changes that are **not saved yet**. They are only in this browser, on this computer. Click **Save** to publish them, or **Draft > Discard** to throw them away |
| The **Draft** switch in an article or extra page | The article is saved, but it stays **off the website** until you switch it off |

<img src="docs/manual/save.png" width="700" alt="The Draft button next to Save, opened, with Discard and Download">

Did you close the browser by accident? Open the same form on the same computer, and your changes are still there. They are also listed under **Drafts** on the **Overview** page.

### Work with lists

People, projects, cards, logos, buttons, and menu items are all lists, and they all work in the same way.

<img src="docs/manual/list.png" width="700" alt="A list of people: 1 is the six dots, 2 is an empty new row, 3 is the bin, and 4 is Add item">

- **Change the order** (1): drag the row by the six dots.
- **Open a row** (2): click its name. Click again to close it.
- **Remove a row** (3): click the bin, and then **Remove**. Nothing disappears from the website until you save. Wrong one? Use **Draft > Discard**.
- **Add a row** (4): click **Add item**. A new, **empty row** appears at the end. It is closed, so click it to open it and fill it in.

### Add a team member

1. Prepare a **square** photo of at most 1 MB. About 480 by 480 pixels is enough. [Squoosh](https://squoosh.app) makes a photo smaller for free, in your browser.
2. Click **Website pages > Our Team**.
3. Under **People**, click **Add item**, and then click the new empty row to open it.
4. Fill in the **Name** and the **Role**. Press Enter in the Role box to start a second line.
5. Under **Photo**, click **Upload** and choose the photo.
6. Paste the full **LinkedIn** address if there is one, starting with `https://`. Otherwise, leave it empty.
7. Drag the row to the right place, and click **Save**.

<img src="docs/manual/team-member.png" width="600" alt="The form of a team member, with a name, a role of two lines, a photo, and LinkedIn">

To change a photo, click the small bin on it and upload a new one. To remove a person, click the bin at the end of their row, then **Remove**, and save.

The large block about the director is a separate part of the form, called **Leadership**.

### Add a project with the editor

1. Open the right page under **Website pages**: **Projects We Coordinate & Lead**, **Projects We Contribute To**, or **Past Projects**.
2. In the list of projects, click **Add item**, and click the new empty row to open it.
3. Fill in the form. Open an existing project next to it to see what goes where:
   - **Label above the name:** for example "Work Package Leader"
   - **Full name or subtitle:** what the short name stands for
   - **Our role** and **Highlights:** these may stay empty
   - **Logo:** see below
   - **Link to the project:** the text on the button, such as "Learn More →", and the full address, such as `https://xshare-project.eu`
4. Click **Save**.

For the logo, click **Select** instead of **Upload**, and open the folder **logos**. Choose a logo that is already there, or click **Upload** in that window to add one. This way, all logos stay together.

When a project ends, add it to **Past Projects** and remove it from the other page. The row of logos on the European Projects page is a list of its own: **European Projects > Logos**.

### Write an article

1. Click **News articles**, and then **Write an article**.
2. Fill in the form:

   | Box | What to write |
   | --- | --- |
   | **Title** | Short and clear. The address of the article is made from it |
   | **Draft** | Switch it on if the article is not ready for the website |
   | **Date** | The newest article is shown first |
   | **Place**, **Author** | Not required. They appear under the title, next to the date |
   | **Summary** | One or two sentences, shown in italics under the title |
   | **Picture at the top** | Also used when somebody shares the article |
   | **Description of the picture** | What you see in the picture. It is read aloud to blind visitors |
   | **Article** | The text itself, see below |
   | **Link** and **Text** of the button at the end | Not required, for example a link to the event |

3. Click **Create entry**. The message **File created** appears. Without **Draft**, the article is on the website about two minutes later.

To change an article later, click it in the list, change it, and click **Save**. Changing the title later does not change the address, so links that people already shared keep working.

#### Format the text

**Select some words**, and a small bar appears for bold, italic, and links:

<img src="docs/manual/format-bar.png" width="650" alt="The bar above selected words, with bold, italic, and the link button at the end">

On a new line, **type `/`**, and a list appears with everything you can insert:

<img src="docs/manual/insert-menu.png" width="650" alt="The list after typing a slash, with headings, lists, image, table, and quote">

| I want... | Do this |
| --- | --- |
| A heading | Type `/` and choose **Heading 2**. Use **Heading 3** for a heading below it. **Heading 1** is already used for the title |
| A list | Type `/` and choose **Bulleted list** or **Numbered list**. Press Enter twice to stop |
| A light blue box | Type `/` and choose **Quote** |
| A link | Select the words, click the chain at the end of the bar, paste the address, and press Enter. For our own pages, leave out the first part: `/about/our-team/` |
| A picture | Type `/` and choose **Image**. Click a picture, or click **Upload** first. Then click **Select** |
| A description for that picture | Click the picture in the text, then **ALT** in the bar, and write what it shows |
| A PDF inside the article | See [Show a PDF in an article](#show-a-pdf-in-an-article) |

Are you copying text from Word? Paste it with `Ctrl + Shift + V` (`Cmd + Shift + V` on a Mac). This leaves the colours and fonts of Word behind. Then add the headings again.

### Pictures and PDFs

Before you upload a picture:

- **At most 1 MB.** Photos from a phone are usually larger, and the editor refuses them. Open the photo in [Squoosh](https://squoosh.app), choose a width of about 1600 pixels under **Resize**, and download the result.
- **JPG, PNG, WebP, or GIF.** An iPhone often saves photos as HEIC, which the editor does not accept. Export those as JPG first.
- **Only pictures we may use.** Ask the photographer, and ask the people in the photo.

#### Change a picture on a page

1. Open the form of the page and find the picture.
2. Click the small bin on the picture. This only removes it from the page, the file is kept.
3. Click **Upload** for a new picture, or **Select** for one that is already on the website.
4. Change the **Description of the picture** too, if there is one, and click **Save**.

#### Replace a file everywhere

Open **Pictures** or **Documents**, and upload a new file with exactly the same name to the same folder. The editor asks what to do: choose **Replace**. Every page that uses the file now shows the new one.

#### Show a PDF in an article

1. Click **Documents**, and then **Upload**. The PDF can be at most 20 MB.
2. Look at the name in the list. The editor changes spaces and capital letters, so `Annual Report 2026.pdf` becomes `annual-report-2026.pdf`.
3. In the article, start a new line and type a title for the PDF, for example "Annual report 2026".
4. Select those words, click the chain, type `/documents/annual-report-2026.pdf`, and press Enter.

If the link is alone on its line, visitors can read the PDF inside the article and download it. In the middle of a sentence, it is an ordinary link.

> [!WARNING]
> Do not rename, move, or delete a picture or PDF under **Pictures** or **Documents** while a page still uses it. The page would look for a file that is no longer there, and the website stops updating until this is fixed.

### Make a new page

1. Click **Extra pages**, and then **Add a page**.
2. Fill in the **Title** (1) and the **Address** (2). The address comes after the name of the website. Use small letters, numbers, and hyphens, with a slash on both sides: `/our-events/`.
3. Write the text in the same way as [an article](#format-the-text). Not ready yet? Switch on **Draft** (3).
4. Click **Create entry** (4).

<img src="docs/manual/new-page.png" width="800" alt="The form of a new page: 1 is the title, 2 is the address, 3 is the Draft switch, and 4 is Create entry">

The page is now online, but nobody can find it yet. So add it to the menu, or link to it from another page.

Think about the address before you save. If you change it later, old links to the page stop working.

### Change the menu with the editor

1. Click **On every page > Menu**. You see the items at the top of the website.
2. For a new item in the main menu, click the last **Add item** on the page. For an item in a drop-down menu, open the item above it first, for example **About**, and click **Add item** under **Drop-down menu**.
3. Click the new empty row to open it, and type the **Text** that visitors see.
4. Click the box **Page on this website** and type `/`. A list of all pages appears. Type a few more letters to make it shorter, and **click the right page**.
5. Click **Save**.

<img src="docs/manual/choose-page.png" width="650" alt="After typing /our, the list shows Our Events and Our Team">

This box works in the same way for every button and card on the website. Three more things:

- **Your new page is not in the list?** Save the page first, and then reload the menu form.
- **Never link to a draft.** The list shows drafts too, but they are not on the website. The link would lead nowhere, and the website stops updating until this is fixed.
- **Or another link** is for everything else: another website (`https://...`), an email address (`mailto:name@iscte-iul.pt`), a PDF (`/documents/flyer.pdf`), or a news article (`/news/workshop-in-porto/`). If you fill it in, the box above it is ignored.

### The Christmas game

The game is at `/christmas-game/`. Its texts are under **Christmas game** in the list on the left, with one form for the story, one for each room, and one for the results.

**Switch the strip on the Home page on or off**

1. Click **Website pages > Home**, and open **Strip above the slideshow**.
2. Click the **Show it** switch, and then **Save**.

This only hides the strip. The game stays online, so links in older posts keep working.

**Review a fact**

Every room ends with a fact about health data. Until somebody has checked it, the game says so under the fact.

1. Open the room, for example **The border office**, and then **Facts with the key**.
2. Open a fact, read it, and compare it with its source.
3. Correct the text if needed, switch on **Reviewed**, and fill in your name and the date, for example `2026-12-18`.
4. Click **Save**.

Please read the explanations in the puzzles too, because players learn from those as well.

**Don't change the address of a rank**, under **Results and sharing**. Posts on LinkedIn use it.

### Delete or hide something

**To hide** an article or an extra page, open it, switch on **Draft**, and save. You can bring it back at any time. This is usually better than deleting.

**To delete** it, open it, click the three dots at the top right, and choose **Delete**.

<img src="docs/manual/delete.png" width="700" alt="The menu behind the three dots, with Duplicate, Rename, and Delete">

Before you hide or delete a page, **remove the links to it first**: from the menu, the footer, and other pages. Otherwise, the website finds a link that leads nowhere, and it stops updating until this is fixed.

In the same menu, **Duplicate** opens a copy, which is useful for an article that looks like an earlier one. Change the title and the date (or the address of a page), and click **Create entry**. Don't use **Rename**, because it changes the address of an article. To change a title, change the **Title** box.

The pages under **Website pages** cannot be deleted, so you cannot lose them by accident.

### Undo a change

- **Not saved yet?** Click **Draft > Discard** at the top right.
- **Already saved?** Open the form again, put the old text back, and save.
- **Forgot the old text?** Open the [list of all changes](../../commits/main). It is public, so you don't need an account. Click your change: red is the old text, and green is the new text. Copy the old text back into the form.
- **Deleted an article, a page, or a file?** Ask the people who look after the website. Nothing is ever really gone, and they can bring it back.

The clock next to **Save** shows when the form was changed before.

### Questions and problems

**The editor does not save, and some boxes turn red.**
A required box is empty, or something is not written in the right way. Look for a red message under a box, such as "members.people.9.photo is required". The last word tells you which box it is: here, the photo. The names of other rows can also turn red, but nothing is wrong with them. If you added a row that you don't need, remove it with the bin.

<img src="docs/manual/required.png" width="600" alt="An empty row with red boxes for the name and the role">

**I saved, but the website still shows the old text.**
Wait five minutes, and reload the page with `Ctrl + F5` (`Cmd + Shift + R` on a Mac). Still the same? Then your change contains something that the website cannot publish, usually a link to a page or a file that does not exist. The old version simply stays online. Look at your last change: did you type an address yourself, or delete a page or a picture? Correct it and save again. The people who look after the website also receive a message with the exact reason.

**"... exceeds the 1 MB limit."**
The picture is too large. Make it smaller with [Squoosh](https://squoosh.app) and upload it again.

**"Your changes are ready to combine" or "Some changes need your review".**
A colleague saved the same form while you were working on it. No harm done. If you both changed the same box, choose which text to keep. Then click **Save changes**.

**I cannot sign in, or I see no project.**
You probably used another address than the one in the invitation. Sign out, and sign in with the right one. The code is only valid for five minutes, so click **Resend code** if it took longer.

**I cannot find a text.**
Look under **On every page > Small texts** for words that appear on many pages. The email address of the website, the choices in the language menu, and the settings of the Join form are not in the editor. Ask the people who look after the website to change those.

**What about the other languages?**
Write in English only. Visitors who choose another language see an automatic translation.

**The editor looks different from the pictures here.**
Pages CMS is made by others and gets updates, so a button may move. The names of our own pages and boxes stay the same.

### Before you click Save

- [ ] Did I read the text once more, and check the names?
- [ ] Does every picture have a description?
- [ ] Did I choose pages from the list instead of typing the address?
- [ ] Is there nothing confidential in it? **Saving is publishing.** Even a draft or a deleted text can be found by anybody in the public repository.

And after a few minutes: look at the page on the website, also on your phone.

**Who can use the editor?** Only people with write access to the repository, and people they invited by email. See [Connect the visual editor](#connect-the-visual-editor).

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
| The Christmas game | the `christmas-game/` folder, explained in [`src/game/README.md`](src/game/README.md) |
| The menu at the top | `menu.json` |
| The purple footer | `footer.json` |
| Small texts such as "Search", "Menu", or "Page not found", and the question about cookies | `interface.json` |
| The privacy page | `pages/privacy.md` |

One more file, `content/site.json`, holds settings that are the same in every language: the contact email address, the logo, the language menu, Google Analytics, and the old addresses that should keep working.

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

### Count visits with Google Analytics

The website asks every new visitor for permission first, because the law in Portugal requires it. Google Analytics only starts after a click on **Accept**. Without an ID in `content/site.json`, it is switched off and visitors see no question.

1. Ask the ISCTE data protection officer to read `content/en/pages/privacy.md` and to approve the use of Google Analytics.
2. Sign in to [Google Analytics](https://analytics.google.com) with an account of the team, and create a property. Choose Portugal as the country.
3. Add a **Web** data stream with the address of the website, and copy the **Measurement ID**. It starts with `G-`.
4. Paste it into `content/site.json`:

   ```json
   "googleAnalytics": "G-AB12CD34EF",
   ```

5. Check in the settings of Google Analytics that event data is kept for **2 months**, and that Google signals is off. The privacy page promises both.

After a visit, open **Reports > Realtime** in Google Analytics to see it. Other reports take a day or two. Visitors who reject are not counted, so the real number of visits is higher. Visits on your own computer (`npm start`) are not counted either.

The Christmas game is not measured, because it promises its players that it doesn't collect any data.

Do you change what the website collects? Then change the privacy page as well.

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
| `npm test` | Tests the Christmas game and the question about cookies ([set it up once](src/game/README.md#run-it)) |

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
  client/           what runs in the browser: menu, languages, search, form, analytics
  game/             the Christmas game, with its own README
tests/              plays the Christmas game, and checks the question about cookies, in real browsers
scripts/            local preview and new-language
.github/workflows/  publishes the website
.pages.yml          the forms of the visual editor
```

- **Colours:** `--brand` and the other colours are at the top of `src/styles/base.css`.
- **A new field:** add it to `src/schema.ts` and to `.pages.yml` (so that it appears in the visual editor), and use it in the template.
- **A new fixed page:** add it to `src/pages.ts`, and add a small file with its title and address to `content/en/pages/website/`. The visual editor suggests pages from that folder and from the extra pages.
- **Links:** always use `ctx.link`, `ctx.href`, `ctx.file`, or `ctx.image` in templates. They check the address, and they make the website work in a sub-folder as well as on its own domain.
- **`SITE_URL`:** set by the workflow. It is used for the sitemap, for search engines, and for `404.html`.
- **Privacy:** there are no cookies and no requests to other companies, until a visitor accepts Google Analytics (`src/client/analytics.ts`) or chooses a language that uses Google Translate.
