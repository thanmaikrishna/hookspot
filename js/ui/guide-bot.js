/**
 * Guide bot: the floating "Ask the guide" button and its chat panel.
 *
 * It is a rule-based helper, not an AI chatbot: a typed question is matched
 * against the topics in js/data/guide-topics.js by js/core/guide.js, and the
 * prepared answer is shown. After each answer it suggests related questions.
 */
(() => {
  const MAX_MESSAGES = 40; // oldest messages are dropped after this many

  // ---- Build the button and the panel ----
  const bot = el("div");
  bot.id = "bot";

  const panel = el("section", "", "panel");
  panel.id = "bot-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "HookSpot guide");

  const title = el("b", "HookSpot guide");
  const clear = el("button", "Clear", "bot-small");
  clear.type = "button";
  const close = el("button", "×", "bot-small");
  close.type = "button";
  close.setAttribute("aria-label", "Close the guide");
  const header = el("div", "", "bot-head");
  header.append(title, clear, close);

  const log = el("div", "", "bot-log");
  log.setAttribute("role", "log");
  log.setAttribute("aria-live", "polite");

  const chips = el("div", "", "bot-chips");

  const form = el("form", "", "bot-form");
  const input = document.createElement("input");
  input.setAttribute("aria-label", "Type your question");
  input.placeholder = "Type a question";
  input.autocomplete = "off";
  const send = el("button", "Send");
  send.type = "submit";
  form.append(input, send);

  panel.append(header, log, chips, form);

  const open = el("button", "", "bot-open");
  open.type = "button";
  open.setAttribute("aria-expanded", "false");
  open.setAttribute("aria-controls", "bot-panel");
  const face = el("i", "", "face");
  face.setAttribute("aria-hidden", "true");
  open.append(face, el("span", "Ask the guide", "long"), el("span", "Guide", "short"));

  bot.append(panel, open);
  document.body.append(bot);

  // ---- Chat behaviour ----

  /** Adds a message bubble ("you" or "bot") and scrolls to it. */
  function addMessage(text, who) {
    log.append(el("p", text, "bot-msg " + who));
    while (log.children.length > MAX_MESSAGES) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
  }

  /** Shows suggestion buttons for the given topics. */
  function showChips(topics) {
    chips.replaceChildren(
      ...topics.map((topic) => {
        const chip = el("button", topic.label, "bot-chip");
        chip.type = "button";
        chip.onclick = () => ask(topic.label);
        return chip;
      }),
    );
  }

  /** Answers a question and suggests what to ask next. */
  function ask(question) {
    addMessage(question, "you");
    const topic = findGuideTopic(question);
    addMessage(topic.answer, "bot");
    showChips(guideFollowUps(topic));
  }

  /** Starts a fresh conversation. */
  function reset() {
    log.replaceChildren();
    addMessage(GUIDE_WELCOME, "bot");
    showChips(GUIDE_STARTERS.map(guideTopic));
  }

  /** Opens or closes the panel, moving focus sensibly for keyboard users. */
  function toggle(show) {
    panel.hidden = !show;
    open.setAttribute("aria-expanded", show);
    if (show) input.focus();
    else open.focus();
  }

  form.onsubmit = (event) => {
    event.preventDefault();
    if (!input.value.trim()) return;
    ask(input.value);
    input.value = "";
  };
  clear.onclick = reset;
  close.onclick = () => toggle(false);
  open.onclick = () => toggle(panel.hidden);
  panel.onkeydown = (event) => {
    if (event.key === "Escape") toggle(false);
  };

  reset();
})();
