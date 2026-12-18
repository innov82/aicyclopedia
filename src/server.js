const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const root = path.resolve(__dirname, "..", "workbench");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
};

function start() {
  const port = Number(process.env.PORT) || 5000;
  const server = http.createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    if (!["GET", "HEAD"].includes(req.method)) {
      res.writeHead(405, { Allow: "GET, HEAD" });
      res.end("Method not allowed");
      return;
    }
    let requested;
    try {
      requested = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    } catch {
      res.writeHead(400);
      res.end("Bad request");
      return;
    }
    if (requested === "/") requested = "/index.html";
    const filename = path.resolve(root, "." + requested);
    if (!filename.startsWith(root + path.sep) || requested.split("/").some((part) => part.startsWith("."))) {
      res.writeHead(404);
      res.end("Page not found");
      return;
    }
    try {
      const content = await fs.readFile(filename);
      res.setHeader("Content-Type", types[path.extname(filename)] || "application/octet-stream");
      res.writeHead(200);
      res.end(req.method === "HEAD" ? undefined : content);
    } catch (error) {
      res.writeHead(error.code === "ENOENT" || error.code === "EISDIR" ? 404 : 500);
      res.end("Page not found");
    }
  });
  server.listen(port, () => console.log(`Server listening on port ${port}`));
  return server;
}

module.exports = { start };
