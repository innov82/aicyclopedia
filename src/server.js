const express = require("express");
const http = require("http");
const path = require("path");

const app = express();
const port = process.env.PORT || 5000;
const publicDir = path.join(__dirname, "..", "workbench");

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  next();
});
app.use(express.static(publicDir, { index: "index.html", dotfiles: "ignore" }));
app.use((req, res) => res.status(404).type("text/plain").send("Page not found"));

const server = http.createServer(app);
module.exports = {
  start: () => server.listen(port, () => console.log(`Server listening on port ${port}`)),
};
