/*
 * scripts/copy-web.js
 *
 * WHAT IT DOES: copies the files the game needs into the "www" folder.
 * WHY: Capacitor (the tool that turns this web game into an Android app)
 * packs whatever is in "www" into the app. The game itself lives at the top
 * of the repo (that's what GitHub Pages serves), so before every Android
 * build we copy those files into www/. www/ is NOT saved in git (it's in
 * .gitignore) because it's just a copy.
 *
 * Run it with:  npm run copy-web      (or "npm run sync", which also runs it)
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");   // the repo folder
const out = path.join(root, "www");        // where Capacitor looks

// The game's files. sw.js is left out on purpose: the app doesn't use it.
const FILES = ["index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "privacy.html"];
const FOLDERS = ["fonts"]; // whole folders to copy too (the bundled fonts)

fs.rmSync(out, { recursive: true, force: true }); // start clean each time
fs.mkdirSync(out);
for (const f of FILES) {
  const from = path.join(root, f);
  if (!fs.existsSync(from)) { console.warn("skip (missing): " + f); continue; }
  fs.copyFileSync(from, path.join(out, f));
  console.log("copied " + f);
}
for (const d of FOLDERS) {
  fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
  console.log("copied folder " + d + "/");
}
console.log("www/ is ready for Capacitor.");
