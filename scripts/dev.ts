/** npm start: shows the website at http://localhost:4173 and refreshes it after every change. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
/** The tests use their own folder, without the refresh, because that would interrupt them. */
const TESTING = Boolean(process.env["TESTING"]);
const DIST = path.join(ROOT, TESTING ? "dist-test" : "dist");
const PORT = Number(process.env["PORT"] ?? 4173);
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};
const RELOAD = TESTING
  ? ""
  : `<script>new EventSource("/__changes").onmessage=()=>location.reload()</script>`;

const browsers = new Set<http.ServerResponse>();

/** Runs in a separate process, so that changes to the templates are picked up as well. */
const build = (): Promise<boolean> =>
  new Promise((resolve) => {
    spawn(process.execPath, [path.join(ROOT, "src", "build.ts")], { stdio: "inherit" }).on(
      "exit",
      (code) => resolve(code === 0),
    );
  });

let timer: NodeJS.Timeout | undefined;
let building = false;
let again = false;
async function rebuild(): Promise<void> {
  if (building) {
    again = true;
    return;
  }
  building = true;
  if (await build()) for (const browser of browsers) browser.write("data: reload\n\n");
  building = false;
  if (again) {
    again = false;
    await rebuild();
  }
}

await build();
for (const folder of TESTING ? [] : ["content", "public", "src"])
  fs.watch(path.join(ROOT, folder), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => void rebuild(), 200);
  });

http
  .createServer((request, response) => {
    const address = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
    if (address === "/__changes") {
      response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" });
      browsers.add(response);
      request.on("close", () => browsers.delete(response));
      return;
    }
    let file = path.join(DIST, address);
    if (file !== DIST && !file.startsWith(DIST + path.sep)) {
      response.writeHead(403).end();
      return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!address.endsWith("/")) {
        response.writeHead(301, { location: `${encodeURI(address)}/` }).end();
        return;
      }
      file = path.join(file, "index.html");
    }
    const found = fs.existsSync(file);
    if (!found) file = path.join(DIST, "404.html");
    if (!fs.existsSync(file)) {
      response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      response.end("The website has not been built yet. Look at the messages in the terminal.");
      return;
    }
    const type = TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream";
    response.writeHead(found ? 200 : 404, { "content-type": type, "cache-control": "no-store" });
    if (type.startsWith("text/html"))
      response.end(fs.readFileSync(file, "utf8").replace("</body>", `${RELOAD}</body>`));
    else fs.createReadStream(file).pipe(response);
  })
  .listen(PORT, "localhost", () => {
    console.log(`\nOpen http://localhost:${PORT} in your browser. Press Ctrl+C here to stop.\n`);
  });
