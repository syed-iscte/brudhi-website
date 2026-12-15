/** npm run new-language -- pt: copies the English texts so that they can be translated. */
import fs from "node:fs";
import path from "node:path";

const CONTENT = path.resolve(import.meta.dirname, "..", "content");
const code = process.argv[2] ?? "";
const site = JSON.parse(fs.readFileSync(path.join(CONTENT, "site.json"), "utf8")) as {
  languages: { code: string; label: string }[];
};
const language = site.languages.find((entry) => entry.code === code);

const stop = (message: string): never => {
  console.error(message);
  process.exit(1);
};

if (!language || code === "en")
  stop(
    `Please give one of these codes: ${site.languages.map((l) => l.code).filter((c) => c !== "en").join(", ")}\n` +
      `Example: npm run new-language -- pt\n` +
      `For another language, first add it to "languages" in content/site.json.`,
  );
for (const name of [code, `_${code}`])
  if (fs.existsSync(path.join(CONTENT, name))) stop(`The folder content/${name} already exists.`);

fs.cpSync(path.join(CONTENT, "en"), path.join(CONTENT, `_${code}`), {
  recursive: true,
  // The Christmas game is only in English.
  filter: (source) => path.basename(source) !== "christmas-game",
});
console.log(`Created content/_${code} with the English texts.

1. Translate the texts in that folder. Do not change the field names, links or file names.
2. When it is ready, rename the folder to content/${code}
   ${language!.label} visitors will then see your translation instead of Google Translate.`);
