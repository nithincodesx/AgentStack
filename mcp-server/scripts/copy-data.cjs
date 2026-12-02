const fs = require("node:fs");
const path = require("node:path");

const source = path.join(__dirname, "..", "src", "data", "imported.json");
const destinationDirectory = path.join(__dirname, "..", "dist", "data");
fs.mkdirSync(destinationDirectory, { recursive: true });
fs.copyFileSync(source, path.join(destinationDirectory, "imported.json"));
