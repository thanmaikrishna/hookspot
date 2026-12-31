/**
 * Loads index.html in jsdom with its scripts, so tests run the real page.
 *
 * Options:
 *  - fakeClock: replace setTimeout/setInterval/requestAnimationFrame with a manual clock.
 *    Use clock.runAll() to run everything that is scheduled, in time order.
 */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.resolve(__dirname, "..", "..");

/** A drawing context that accepts every canvas call and does nothing. */
function fakeCanvasContext() {
  const gradient = { addColorStop() {} };
  return new Proxy(
    {},
    {
      get: (target, key) =>
        key === "createLinearGradient" ? () => gradient : key in target ? target[key] : () => {},
      set: (target, key, value) => ((target[key] = value), true),
    },
  );
}

function loadPage({ fakeClock = false } = {}) {
  // Inline every <script src="..."> so jsdom runs them in page order.
  let html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => {
    const code = fs.readFileSync(path.join(ROOT, src), "utf8").replace(/<\/script/gi, "<\\/script");
    return "<script>" + code + "</script>";
  });
  html = html.replace(/<link rel="stylesheet"[^>]*>/g, ""); // styles are not needed for logic tests

  const errors = [];
  const queue = [];
  let now = 0;
  const clock = {
    /** Runs scheduled callbacks in time order until nothing is left (or the limit is hit). */
    runAll(limit = 20000) {
      let steps = 0;
      while (queue.length && steps++ < limit) {
        queue.sort((a, b) => a.at - b.at || a.id - b.id);
        const next = queue.shift();
        now = Math.max(now, next.at);
        next.fn(now);
      }
    },
    pending: () => queue.length,
  };

  const dom = new JSDOM(html, {
    runScripts: "dangerously",
    url: "https://hookspot.test/",
    beforeParse(window) {
      window.addEventListener("error", (event) => errors.push(event.message));
      window.HTMLCanvasElement.prototype.getContext = () => fakeCanvasContext();
      window.matchMedia = window.matchMedia || (() => ({ matches: false }));
      if (fakeClock) {
        let id = 0;
        window.setTimeout = (fn, ms = 0) => (queue.push({ at: now + ms, id: ++id, fn }), id);
        window.clearTimeout = (handle) => {
          const i = queue.findIndex((item) => item.id === handle);
          if (i >= 0) queue.splice(i, 1);
        };
        window.setInterval = (fn, ms) => {
          const handle = ++id;
          const tick = () => {
            fn();
            queue.push({ at: now + ms, id: handle, fn: tick });
          };
          queue.push({ at: now + ms, id: handle, fn: tick });
          return handle;
        };
        window.clearInterval = (handle) => {
          for (let i = queue.length - 1; i >= 0; i--)
            if (queue[i].id === handle) queue.splice(i, 1);
        };
        window.requestAnimationFrame = (fn) => (queue.push({ at: now + 16, id: ++id, fn }), id);
        Object.defineProperty(window.performance, "now", { value: () => now });
      }
    },
  });
  return { window: dom.window, document: dom.window.document, errors, clock };
}

/** Types a message into the checker and waits for the page to react. */
function typeMessage(window, text) {
  const box = window.document.getElementById("msg");
  box.value = text;
  box.dispatchEvent(new window.Event("input"));
}

module.exports = { loadPage, typeMessage };
