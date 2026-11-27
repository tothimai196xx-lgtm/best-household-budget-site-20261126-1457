// HomeLedger dev server: serves app/ on localhost so the site can be opened
// in a desktop browser and at phone size, exactly as a static host would serve it.
// Usage: node serve.ts [--port 8080]. Standard library only, no network use.

import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = resolve(join(fileURLToPath(import.meta.url), "..", "app"));
const port = Number(process.argv.find((a) => a.startsWith("--port="))?.split("=")[1] || 8080);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml"
};

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const safe = normalize(join(appDir, urlPath === "/" ? "index.html" : urlPath));
  if (!safe.startsWith(appDir) || !existsSync(safe) || !statSync(safe).isFile()) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found: " + urlPath);
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(safe)] || "application/octet-stream" });
  res.end(readFileSync(safe));
});

server.listen(port, () => {
  console.log("HomeLedger dev server: http://localhost:" + port + "/  (serving " + appDir + ")");
});
