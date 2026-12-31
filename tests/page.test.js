const test = require("node:test");
const assert = require("node:assert/strict");
const { loadPage } = require("./helpers/load-page");

test("the page loads without script errors", () => {
  const { errors } = loadPage();
  assert.deepEqual(errors, []);
});

test("the page has the title and seven tabs", () => {
  const { document } = loadPage();
  assert.equal(document.querySelector("h1").textContent, "HookSpot");
  const tabs = [...document.querySelectorAll("nav button")].map((b) => b.textContent);
  assert.deepEqual(tabs, [
    "Before you act",
    "Check message",
    "Check sender",
    "Games",
    "Emergency",
    "Help and safety",
    "How it works",
  ]);
});

test("only one tab is visible at a time", () => {
  const { document } = loadPage();
  const visible = [...document.querySelectorAll("main > section")].filter((s) => !s.hidden);
  assert.equal(visible.length, 1);
  assert.equal(visible[0].dataset.p, "act");
});

test("every form field has a label", () => {
  const { document } = loadPage();
  const unlabeled = [...document.querySelectorAll("input, select, textarea")].filter(
    (field) =>
      !field.closest("label") &&
      !field.getAttribute("aria-label") &&
      !(field.id && document.querySelector(`label[for="${field.id}"]`)),
  );
  assert.deepEqual(
    unlabeled.map((f) => f.id || f.type),
    [],
  );
});

test("the Check message tab has an input column and a results column", () => {
  const { document } = loadPage();
  const [input, results] = document.querySelectorAll('section[data-p="check"] > .col');
  assert.ok(input.querySelector("#msg") && input.querySelector("#seen"));
  assert.ok(
    results.querySelector("#overall") &&
      results.querySelector("#gauge") &&
      results.querySelector("#words"),
  );
});

test("hidden tabs stay hidden even when a layout rule sets display", () => {
  // Wide-screen rules make some tabs display:grid. Without this rule they would
  // override the hidden attribute and every tab would show at once.
  const css = require("node:fs").readFileSync(
    require("node:path").join(__dirname, "..", "css", "style.css"),
    "utf8",
  );
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important;?\s*\}/);
});

test("the page makes no requests to outside services", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.join(__dirname, "..");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(root, "css", "style.css"), "utf8");
  // No external stylesheets, scripts, images or fonts.
  assert.doesNotMatch(html, /<(link|script|img|iframe)[^>]+(href|src)="https?:\/\//);
  assert.doesNotMatch(css, /@import|url\(\s*["']?https?:\/\//);
  // Every local file the page refers to exists.
  const refs = [...html.matchAll(/(?:href|src)="((?:js|css|assets)\/[^"]+)"/g)].map((m) => m[1]);
  const fonts = [...css.matchAll(/url\("\.\.\/(assets\/[^"]+)"\)/g)].map((m) => m[1]);
  for (const ref of [...refs, ...fonts]) assert.ok(fs.existsSync(path.join(root, ref)), ref);
});

test("the page has a description, a skip link and a no-JavaScript notice", () => {
  const { document } = loadPage();
  assert.match(document.querySelector('meta[name="description"]').content, /second opinion/);
  assert.equal(document.querySelector(".skip-link").getAttribute("href"), "#content");
  assert.ok(document.getElementById("content"));
  assert.match(document.querySelector("noscript").textContent, /needs JavaScript/);
});
