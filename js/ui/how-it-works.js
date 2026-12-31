/**
 * "How it works" tab: four plain-language cards, what the result levels mean,
 * and a "Good to know" box. The technical details (model comparison and test
 * results) are in index.html and filled in by js/ui/check-message/checker.js.
 */
(() => {
  const s = document.querySelector('section[data-p="technical"]');
  // Four cards: what each check does and whether it learns or follows simple rules.
  const cards = document.createElement("div");
  cards.className = "cards";
  [
    [
      "🧠",
      "Message check",
      "Learns from examples",
      "It studied thousands of real text messages to learn which words scammers often use.",
    ],
    [
      "📏",
      "Warning signs",
      "Simple rules",
      "It looks for rush, prizes and requests for codes or money.",
    ],
    [
      "🔗",
      "Link check",
      "Simple rules",
      "It looks for warning signs in a web address, such as shortened links and look-alike spellings. It cannot prove a site is safe.",
    ],
    ["👤", "Sender and request", "Simple rules", "It asks who contacted you and what they want."],
  ].forEach(([ic, t, tag, d], i) => {
    const c = document.createElement("div");
    c.className = "card";
    c.style.animationDelay = i * 0.12 + "s";
    const e = el("span", ic);
    e.className = "ic";
    e.setAttribute("aria-hidden", "true");
    const b = el("b", t);
    b.append(" ", el("i", tag));
    c.append(e, b, el("span", d));
    cards.append(c);
  });
  // What the three result levels mean.
  const result = document.createElement("div");
  result.className = "box";
  result.innerHTML =
    "<b>What the Overall result means</b><ul><li><b>High risk:</b> several checks agree. Stop and verify.</li><li><b>Be careful:</b> one check found a warning sign. Pause and verify.</li><li><b>No strong warning signs:</b> nothing obvious was found. That is not proof the message is safe.</li></ul>";
  // Short notes for the reader.
  const limits = document.createElement("div");
  limits.className = "box";
  limits.innerHTML =
    "<b>Good to know</b><ul><li>Your messages are checked on your own device, and the page contacts no outside service.</li><li>When you are unsure, the official app or website is the best place to check.</li></ul>";
  const tech = el("h2", "For technical users");
  s.querySelector(".cap").after(cards, result, limits, tech);
})();
