# The Silo Before Christmas

A short festive escape game about the European Health Data Space. It takes about ten minutes, and it lives at `/christmas-game/`. Everything runs in the browser: no server, no cookies, no tracking, and no requests to other companies.

## Run it

```powershell
npm start
```

Then open <http://localhost:4173/christmas-game/>. The page refreshes whenever you save a file.

| Command | What it does |
| --- | --- |
| `npm test` | Checks the rules of the game, and plays it in four real browsers |
| `npx playwright install chromium firefox webkit` | Downloads the test browsers. You need this once, before the first test. |
| `npm run game-images` | Draws the pictures for LinkedIn again |

## Change a text, a puzzle, or a fact

No code is needed. Open **Christmas game** in the visual editor, or change the files in `content/en/christmas-game/`:

| File | What is in it |
| --- | --- |
| `story.json` | Title, story, what Silas says, and the links at the end |
| `sorting.json`, `border.json`, `rights.json`, `access.json` | The four rooms, with their puzzles and facts |
| `finale.json` | The vault |
| `sharing.json` | Ranks, LinkedIn texts, and captions for posts |
| `scoring.json` | Points, stars, and hints (not in the visual editor) |
| `texts.json` | Buttons and other small texts (not in the visual editor) |

The build checks these files and says what is wrong. `schema.ts` describes every field.

**Facts need a review.** An expert reads the fact and its source, and then sets `reviewed` to `true`, `reviewedBy` to their name, and `lastReviewed` to the date (`2026-12-18`). Until then, the game stays online, shows that the fact still waits for a review, and the build gives a warning.

**Ranks have their own page**, such as `/christmas-game/master-elf/`, because LinkedIn takes the picture and the title from there. Don't change the `id` of a rank after the launch, or old posts lose their link. After you change a rank's name or the title of the game, run `npm run game-images` and commit the new pictures.

## Add a puzzle

**A new round in an existing room** often needs no code. Add a round to `rounds` in `sorting.json`, for example, or a request to `requests` in `access.json`.

**A new kind of puzzle or room:**

1. `schema.ts`: describe its content, and add the file to `gameSchemas`.
2. `content/en/christmas-game/`: add the file with the texts.
3. `client/puzzles/`: write the puzzle, or use one of these four: `sort.ts` (cards to places), `deck.ts` (match one card at a time), `order.ts` (put steps in order), or `desk.ts` (nice or naughty). A puzzle reports right and wrong answers, and it must work with touch, mouse, and keyboard.
4. `client/rooms/`: add a small file that connects the content to the puzzle.
5. `client/screens/room.ts`: add the room to the list. Each room is downloaded only when somebody opens it.
6. `logic/machine.ts`: add the room to `ROOMS`, and draw its picture in `client/art.ts`.
7. `.pages.yml`: add a form, and then run `npm test`.

## How it is built

```
schema.ts     what each content file must contain
content.ts    reads and checks the content
page.ts       the HTML of the game and of the rank pages
game.css      the design
logic/        the rules: progress, score, shuffling, saving, sharing. No browser needed, with tests.
client/       what people see: screens, rooms, puzzles, drawings, sound, and the score card
```

- **Progress** is kept in `localStorage`, in this browser only, under `brudhi-christmas-game`.
- **Drawings** are SVG code in `client/art.ts`, all made for this game.
- **Sound** is off until the player switches it on, and it is made in the browser, without audio files.
- **Reduced motion:** there is no falling snow, no fireworks, and no movement for people who ask for less of it.
- **Slow devices:** the snow disappears after a few seconds when a device cannot keep up, so the game stays smooth.
- **The heading font** is [Fredoka](https://github.com/hafontia/Fredoka-One), from our own website. Its licence is in `public/fonts/`.

## After Christmas

Switch off the strip on the Home page: **Website pages > Home > Strip above the slideshow > Show it**. The game itself can stay online, so that links in old posts keep working.
