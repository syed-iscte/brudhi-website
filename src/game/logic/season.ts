export type Season = "christmas" | "newYear";

/** Christmas until Boxing Day, and New Year from 27 December until the end of January. */
export const seasonOn = (date: Date): Season =>
  (date.getMonth() === 11 && date.getDate() > 26) || date.getMonth() === 0
    ? "newYear"
    : "christmas";
