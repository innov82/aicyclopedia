const express = require("express");
const http = require("http");
const path = require("path");
const cors = require("cors");
const router = require("./routes");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: "*" }));
app.options("*", cors());
app.use(express.json());

// The Aicyclopedia workbench is the app's front door. The old API routes
// remain available for now, but the homepage no longer returns their placeholder.
app.use(express.static(path.join(__dirname, "..", "workbench")));
app.use("/", router);

const server = http.createServer(app);

module.exports = {
  start: () => {
    server.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  },
};
