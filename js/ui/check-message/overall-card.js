/**
 * "Overall" result card: combines the wording model, the warning rules and the
 * link check into one level (High risk, Be careful or No strong warning signs)
 * and explains it in English, Hindi or Telugu, matching the pasted message.
 *
 * Text and translations live in js/core/i18n.js. After each redraw it
 * dispatches "hookspot:overall" so the fish mascot can react.
 */
(() => {
  const card = document.createElement("div");
  card.className = "box";
  card.id = "overall";
  card.setAttribute("aria-live", "polite");
  $("msg").after(card);
  const LEVEL_ICON = { high: "🚨 ", care: "😟 ", ok: "🙂 " };
  /** Tells other widgets (the fish) the current risk level, or null when empty. */
  const announce = (level) => {
    card.dataset.level = level || "";
    document.dispatchEvent(new CustomEvent("hookspot:overall", { detail: { level } }));
  };
  // Builds the card: heading, explanation, list of warning signs and advice.
  function draw() {
    const text = $("msg").value.trim();
    card.hidden = !text;
    card.replaceChildren();
    const wp = $("words").previousElementSibling;
    if (wp) wp.hidden = !$("words").childElementCount;
    if (!text) {
      announce(null);
      return;
    }
    // Answer in the language of the pasted message.
    const lang = detectLanguage(text),
      T = RESULT_TEXT[lang === "other" ? "en" : lang],
      unread = lang !== "en";
    const model = !unread && parseFloat($("fill").style.width) >= 50,
      warnings = findWarnings(text);
    const rules = warnings.filter((w) => !w.includes("Contains a link")).length,
      link = linkSigns(text).reduce((n, l) => n + l.why.length, 0);
    // High risk needs several signals to agree. A plain link on its own is not a warning sign.
    const high = (model && (rules || link)) || link >= 2 || rules >= 3 || (link && rules),
      some = model || rules || link;
    const color = some ? "var(--bad)" : "var(--mute)";
    card.style.border = "2px solid " + color;
    const add = (tag, t) => {
      const e = document.createElement(tag);
      e.textContent = t;
      card.append(e);
      return e;
    };
    const level = high ? "high" : some ? "care" : "ok";
    const head = add(
      "h2",
      LEVEL_ICON[level] +
        T.over +
        (high ? T.high : some ? T.care : lang === "other" ? "Not enough to judge" : T.ok),
    );
    head.style.color = color;
    add(
      "p",
      lang === "en"
        ? model
          ? T.model
          : T.nomodel
        : lang === "other"
          ? "This language is not supported yet, so only basic keyword checks ran."
          : T.local,
    );
    const loc = lang === "hi" || lang === "te",
      why = [...warnings, ...linkSigns(text).flatMap((l) => l.why)].map((r) => {
        if (!loc) return r;
        const m = REASON_TRANSLATIONS.find((x) => r.includes(x[0]));
        return m ? m[lang === "hi" ? 1 : 2] : r;
      });
    if (why.length) {
      add("p", T.found);
      const ul = document.createElement("ul");
      why.forEach((w) => {
        const li = document.createElement("li");
        li.textContent = w;
        ul.append(li);
      });
      card.append(ul);
    } else add("p", T.none);
    add("p", T.bad);
    add("p", some ? T.verify : T.safe);
    card.classList.remove("pop");
    void card.offsetWidth;
    card.classList.add("pop"); // replay the entrance animation
    announce(level);
  }
  document.addEventListener("hookspot:checked", draw);
  draw();
})();
