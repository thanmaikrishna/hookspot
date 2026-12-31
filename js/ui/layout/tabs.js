/**
 * Tab layout.
 *
 * index.html is written as one long page. This module sorts that content into
 * tabs: it collects the static blocks, adds the tabs built by other modules,
 * and shows one section at a time. The current tab is kept in the URL hash
 * (for example #sender) so a tab can be linked to.
 */
(() => {
  // Sort the static page content into groups.
  const main = document.querySelector("main"),
    title = main.querySelector("h1"),
    sender = document.getElementById("from").closest(".box");
  const intro = [...main.querySelectorAll(":scope>p:not(.tag)")].slice(0, 2),
    boxes = [...main.querySelectorAll(":scope>.box")].filter((b) => b !== sender),
    tech = [...main.querySelectorAll(":scope>details")];
  const rest = [...main.children].filter(
    (e) =>
      e !== title &&
      !e.matches(".tag") &&
      e !== sender &&
      !intro.includes(e) &&
      !boxes.includes(e) &&
      !tech.includes(e),
  );

  // Tabs that are built in JavaScript.
  const act = buildBeforeYouAct();
  const sos = buildEmergencyChecklist();

  /** A short line shown at the top of each tab. */
  const CAPTIONS = {
    act: "Stop. Think. Then tap.",
    check: "Is it a message, or is it bait?",
    sender: "Who is really knocking?",
    help: "Already hooked? Act fast.",
    technical: "A peek under the water.",
    sim: "Read fast. Bite wisely.",
    sos: "Stay calm. One step at a time.",
  };

  /** [id, label, content]. The "sim" (Games) tab is filled by js/ui/games/games.js. */
  const pages = [
    ["act", "Before you act", [act]],
    ["check", "Check message", rest],
    ["sender", "Check sender", [sender]],
    ["sim", "Games", []],
    ["sos", "Emergency", [sos]],
    ["help", "Help and safety", [...intro, ...boxes]],
    ["technical", "How it works", tech],
  ];

  // Build the tab bar and one section per tab.
  const nav = document.createElement("nav");
  main.append(nav);
  pages.forEach(([id, label, els]) => {
    const b = document.createElement("button"),
      s = document.createElement("section");
    b.textContent = label;
    b.dataset.p = id;
    b.onclick = () => {
      history.replaceState(null, "", "#" + id);
      go();
    };
    nav.append(b);
    s.dataset.p = id;
    s.append(el("p", CAPTIONS[id], "cap"), ...els);
    main.append(s);
  });
  // Shows the section named in the URL hash (default: Before you act) and marks its tab.
  function go() {
    const id = pages.some((p) => p[0] === location.hash.slice(1)) ? location.hash.slice(1) : "act";
    main.querySelectorAll("section").forEach((s) => (s.hidden = s.dataset.p !== id));
    nav
      .querySelectorAll("button")
      .forEach((b) =>
        b.dataset.p === id
          ? b.setAttribute("aria-current", "page")
          : b.removeAttribute("aria-current"),
      );
  }
  addEventListener("hashchange", go);
  go();
})();
