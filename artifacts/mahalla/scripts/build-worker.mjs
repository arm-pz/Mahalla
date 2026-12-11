// Packs dist/demo into one Cloudflare Worker script (dist/worker/index.js).
// Files are embedded, so the deploy is a single script upload with no asset
// upload step. Unknown paths get index.html (SPA fallback).
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, "dist/demo");
const out = path.join(root, "dist/worker");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json",
};

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])));
  return files.flat();
}

const files = {};
for (const file of await walk(src)) {
  const key = "/" + path.relative(src, file).split(path.sep).join("/");
  files[key] = { type: TYPES[path.extname(file)] ?? "application/octet-stream", b64: (await readFile(file)).toString("base64") };
}
if (!files["/index.html"]) throw new Error("dist/demo/index.html missing: run build:demo first");

const worker = `const FILES = ${JSON.stringify(files)};
const cache = new Map();
function body(f) {
  let b = cache.get(f);
  if (!b) { const s = atob(f.b64); b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); cache.set(f, b); }
  return b;
}
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    let f = FILES[url.pathname];
    if (!f && url.pathname.startsWith("/assets/")) return new Response("Not found", { status: 404 });
    const immutable = !!f && url.pathname.startsWith("/assets/");
    f = f || FILES["/index.html"];
    return new Response(request.method === "HEAD" ? null : body(f), {
      headers: {
        "content-type": f.type,
        "cache-control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin",
      },
    });
  },
};
`;
await mkdir(out, { recursive: true });
await writeFile(path.join(out, "index.js"), worker);
console.log(`Packed ${Object.keys(files).length} files into dist/worker/index.js (${(worker.length / 1024).toFixed(0)} KB)`);
