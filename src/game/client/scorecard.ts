/**
 * Draws the picture of 1200 x 627 pixels that people can add to a post.
 * The same drawing, without a score, is the preview of the four rank pages.
 */
import { ROOMS, type RoomId } from "../logic/machine.ts";
import { scoreOf } from "../logic/scoring.ts";
import type { App } from "./app.ts";
import { elf, hills, silas, silo, starIcon } from "./art.ts";

export interface CardContent {
  /** Small line at the top. */
  title: string;
  /** The big text: a rank, or the title of the game. */
  headline: string;
  text?: string;
  rooms?: readonly { name: string; stars: number }[];
  footer: string;
  logo: string;
}

const WIDTH = 1200;
const HEIGHT = 627;
const FONT = "Fredoka, Arial, sans-serif";
const LEFT = 70;
/** The widest line that fits on the dark panel. */
const LINE = 570;

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("A picture on the score card could not be loaded"));
    image.src = source;
  });
}

/** Firefox only draws an SVG on a canvas when it has a width and a height. */
const svgImage = (source: string, width: number, height: number): Promise<HTMLImageElement> =>
  loadImage(
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source.replace("<svg ", `<svg width="${width}" height="${height}" `))}`,
  );

/** Splits a text into lines that fit. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const line = lines.at(-1);
    if (line !== undefined && ctx.measureText(`${line} ${word}`).width <= width)
      lines[lines.length - 1] = `${line} ${word}`;
    else lines.push(word);
  }
  return lines;
}

export async function drawCard(card: CardContent): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  const [hill, tower, hoarder, helper, logo, full, empty] = await Promise.all([
    svgImage(hills(), WIDTH, 250),
    svgImage(silo(), 208, 320),
    svgImage(silas("happy"), 300, 400),
    svgImage(elf(), 240, 320),
    loadImage(card.logo),
    svgImage(starIcon(true), 40, 40),
    svgImage(starIcon(false).replaceAll("currentColor", "#b58ad0"), 40, 40),
    document.fonts.load(`600 40px ${FONT}`),
    document.fonts.load(`400 30px ${FONT}`),
  ]);

  const night = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  night.addColorStop(0, "#1f0b38");
  night.addColorStop(1, "#5f1f8c");
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // The same stars every time, so the pictures never change without a reason.
  ctx.fillStyle = "#f3edfb";
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.35 + ((i * 37) % 60) / 100;
    ctx.beginPath();
    ctx.arc((i * 397) % WIDTH, (i * 173) % 430, 1 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#fbf0da";
  ctx.beginPath();
  ctx.arc(1010, 150, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(tower, 702, 116, 208, 320);
  ctx.drawImage(hill, 0, HEIGHT - 250, WIDTH, 250);
  ctx.drawImage(helper, 690, 338, 216, 288);
  ctx.drawImage(hoarder, 868, 232, 296, 395);

  // The bottom left stays dark enough to read the white text.
  ctx.fillStyle = "#2f0b46";
  ctx.beginPath();
  ctx.roundRect(LEFT - 34, 36, 640, HEIGHT - 72, 32);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(LEFT, 64, 178, 70, 16);
  ctx.fill();
  ctx.drawImage(logo, LEFT + 12, 72, 154, 154 * (logo.height / logo.width));

  ctx.textBaseline = "alphabetic";
  const write = (text: string, y: number, size: number, weight: number, color: string): void => {
    ctx.font = `${weight} ${size}px ${FONT}`;
    const width = ctx.measureText(text).width;
    if (width > LINE) ctx.font = `${weight} ${(size * LINE) / width}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.fillText(text, LEFT, y);
  };
  write(card.title, 184, 27, 500, "#f2c14e");

  // The rooms need the space of a second line.
  const most = card.rooms ? 1 : 2;
  let size = 74;
  let lines: string[];
  do {
    size -= 2;
    ctx.font = `600 ${size}px ${FONT}`;
    lines = wrap(ctx, card.headline, LINE);
  } while (size > 40 && (lines.length > most || lines.some((line) => ctx.measureText(line).width > LINE)));
  let y = 184 + size * 1.02;
  for (const line of lines) {
    write(line, y, size, 600, "#ffffff");
    y += size * 1.04;
  }

  if (card.text) {
    ctx.font = `500 31px ${FONT}`;
    for (const line of wrap(ctx, card.text, LINE)) {
      write(line, y, 31, 500, "#f3edfb");
      y += 40;
    }
  }

  if (card.rooms) {
    let row = HEIGHT - 72 - card.rooms.length * 38;
    for (const room of card.rooms) {
      write(room.name, row, 25, 400, "#f3edfb");
      for (let i = 0; i < 3; i++) ctx.drawImage(i < room.stars ? full : empty, 470 + i * 38, row - 25, 32, 32);
      row += 38;
    }
  }
  write(card.footer, HEIGHT - 62, 23, 500, "#f2c14e");
  return canvas;
}

const toBlob = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The score card could not be made"))),
      "image/png",
    );
  });

export async function scoreCard(
  app: App,
  result: { score: number; rank: string; url: string },
): Promise<Blob> {
  const { content, game, site } = app;
  const { stars } = scoreOf(game, content.scoring);
  return toBlob(
    await drawCard({
      title: content.story.title,
      headline: result.rank,
      text: `${result.score} ${content.texts.ofPoints}`,
      rooms: ROOMS.map((id: RoomId) => ({ name: content[id].name, stars: stars[id] })),
      footer: result.url.replace(/^https?:\/\//, "").replace(/\/$/, ""),
      logo: site.logo,
    }),
  );
}
