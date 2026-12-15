/** Reads and checks the texts and puzzles of the Christmas game. */
import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import { CONTENT, MAIN_LANGUAGE, readJson, relative, validate, type Report } from "../content.ts";
import { gameSchemas, type Fact, type GameContent, type GameFile } from "./schema.ts";

/** The game is only in English for now. Translations can become a folder in another language. */
export const GAME_CONTENT = path.join(CONTENT, MAIN_LANGUAGE, "christmas-game");

export function loadGame(report: Report): GameContent | undefined {
  const content: Partial<Record<GameFile, unknown>> = {};
  const names = Object.keys(gameSchemas) as GameFile[];
  for (const name of names) {
    const file = path.join(GAME_CONTENT, `${name}.json`);
    if (!fs.existsSync(file)) {
      report.error(relative(file), "This file is missing.");
      continue;
    }
    const data = readJson(file, report);
    if (data === undefined) continue;
    const checked = validate(gameSchemas[name] as z.ZodType<unknown>, data, relative(file), report);
    if (checked === undefined) continue;
    content[name] = checked;
    if (typeof checked === "object" && checked !== null && "facts" in checked)
      checkFacts(checked.facts as Fact[], relative(file), report);
  }
  return names.every((name) => content[name] !== undefined) ? (content as GameContent) : undefined;
}

/** The game stays online while facts wait for a review, so this only warns. */
function checkFacts(facts: readonly Fact[], file: string, report: Report): void {
  const waiting = facts.filter((fact) => !fact.reviewed).length;
  if (waiting > 0)
    report.warn(file, `${waiting} of ${facts.length} facts in the game still need a review.`);
  if (facts.some((fact) => fact.reviewed && !(fact.reviewedBy && fact.lastReviewed)))
    report.warn(file, "A reviewed fact should also say who reviewed it, and when.");
}
