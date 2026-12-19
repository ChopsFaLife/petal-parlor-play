/*
 * sw.js — Petal Parlor's "service worker" (offline helper) for the WEBSITE.
 * (The Android app does not use this file; see the register script in
 *  index.html, which skips it when window.Capacitor exists.)
 *
 * What a service worker is: a small script the browser runs in the
 * background for this site. It sits between the page and the network and
 * can answer requests from a saved copy (the "cache").
 *
 * Strategy used here: NETWORK FIRST, CACHE AS BACKUP.
 *   1. Always try the internet first, so a phone online always gets the
 *      newest version you pushed to GitHub Pages (no stale game).
 *   2. Every good answer is also saved into the cache.
 *   3. If the internet is down, answer from the cache, so the game still
 *      opens on a plane or in a dead zone.
 *
 * Bump CACHE_NAME (v2 -> v3 ...) if you ever want to throw away old copies.
 */
var CACHE_NAME = "petal-parlor-v2";

// The files the game needs to start. Saved as soon as the worker installs,
// so offline play works even before every file has been visited once.
var CORE_FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(CORE_FILES); })
      .catch(function () { /* offline during install: fine, try next time */ })
      .then(function () { return self.skipWaiting(); }) // take over right away
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      // Delete caches from older versions of this file.
      return Promise.all(names.filter(function (n) { return n !== CACHE_NAME; })
        .map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  // Only handle simple page/file reads. Anything else goes straight through.
  if (req.method !== "GET") return;

  event.respondWith(
    fetch(req).then(function (res) {
      // Save a copy of good answers from our own site and Google Fonts.
      var url = new URL(req.url);
      var cacheable = res && res.ok &&
        (url.origin === self.location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname));
      if (cacheable) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      // Offline: use the saved copy. For a page visit, fall back to the game.
      return caches.match(req).then(function (hit) {
        return hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined);
      });
    })
  );
});
