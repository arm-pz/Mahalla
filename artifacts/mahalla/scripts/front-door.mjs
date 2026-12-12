// Arrange the demo build so the story is the front page and the app lives under /app/.
// Run after `vite build --outDir dist/demo/app` with BASE_PATH=/app/.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../dist/demo");
const app = path.join(root, "app");

// The story ships in public/story, so Vite copied it under /app/story. Move it up.
fs.rmSync(path.join(root, "story"), { recursive: true, force: true });
fs.renameSync(path.join(app, "story"), path.join(root, "story"));

// The front page is the story itself, with its images read from /story/img/.
const story = fs.readFileSync(path.join(root, "story/index.html"), "utf8");
fs.writeFileSync(path.join(root, "index.html"), story.replaceAll('src="img/', 'src="/story/img/'));

// Icons and robots at the root too, for browsers that ask for /favicon.svg directly.
for (const f of ["favicon.svg", "icon-192.png", "icon-512.png", "robots.txt"]) fs.copyFileSync(path.join(app, f), path.join(root, f));

// The app is a single-page app under /app/; the old app paths move there.
fs.writeFileSync(path.join(root, "_redirects"), [
  "/care      /app/care      301",
  "/ledger    /app/ledger    301",
  "/login     /app/login     301",
  "/janazah/* /app/janazah/:splat 301",
  "/app       /app/          301",
  // Redirect rules run before static files here, so list the app's routes rather than /app/*.
  "/app/care       /app/ 200",
  "/app/ledger     /app/ 200",
  "/app/login      /app/ 200",
  "/app/janazah/*  /app/ 200",
  "",
].join("\n"));
console.log("front door ready:", fs.readdirSync(root).join(", "));
