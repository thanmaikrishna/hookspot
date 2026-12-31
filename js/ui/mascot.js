/**
 * Header mascot: a fish that swims past a hook under the page title.
 * When the Overall result is "High risk" the fish turns away from the bait,
 * and a short caption below the message box says what the fish is "thinking".
 */
(() => {
  // The pond sits directly under the tagline.
  const pond = el("div");
  pond.id = "pond";
  pond.setAttribute("aria-hidden", "true");
  pond.innerHTML =
    '<svg id="hook" width="24" height="40" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 0v28a6 6 0 0 1-12 0l4 3"/></svg><svg id="fish" width="52" height="30"><path fill="#8f91e8" d="M2 4l12 11L2 26z"/><ellipse cx="30" cy="15" rx="20" ry="12" fill="#8f91e8"/><circle cx="40" cy="12" r="4" fill="#fff"/><circle cx="41" cy="12" r="2" fill="#25264a"/><circle cx="38" cy="19" r="2.5" fill="#ffb3c7"/></svg>';
  document.querySelector(".tag").after(pond);

  // Three small chips under the pond: what HookSpot helps you do.
  const steps = el("div", "", "steps");
  ["🔍 Spot", "✋ Pause", "📣 Report"].forEach((label) => steps.append(el("span", label)));
  pond.after(steps);

  // Caption shown above the Overall card.
  const say = el("p", "", "cap");
  say.setAttribute("aria-live", "polite");
  $("overall").before(say);

  /** level is "high", "care", "ok" or null (no message yet). */
  function react(level) {
    pond.classList.toggle("caught", level === "high");
    say.textContent =
      level === null
        ? "Paste a message and let\u2019s look for the hook."
        : level === "high"
          ? "That looks like bait. Don\u2019t bite!"
          : "Keep your fins up and stay alert.";
  }
  document.addEventListener("hookspot:overall", (event) => react(event.detail.level));
  react($("overall").dataset.level || null); // the card may already show a result
})();
