// Minimal static preview server for local development.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(__dirname, "..", "dist");
const port = process.env.PORT || 8080;

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
};

function resolve(urlPath) {
  let p = decodeURIComponent(urlPath.split("?")[0]);
  let full = path.join(dist, p);
  if (fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, "index.html");
  else if (!path.extname(full)) full = path.join(dist, p, "index.html");
  return full;
}

http
  .createServer((req, res) => {
    let file = resolve(req.url);
    if (!fs.existsSync(file)) {
      file = path.join(dist, "404.html");
      res.statusCode = 404;
    }
    const ext = path.extname(file);
    res.setHeader("Content-Type", types[ext] || "application/octet-stream");
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`Preview: http://localhost:${port}`));
