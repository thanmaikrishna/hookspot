/**
 * "Link check" card: lists warning signs for each web address in the message,
 * using linkSigns() from js/core/rules.js.
 */
(() => {
  const out = document.createElement("div");
  out.className = "box";
  out.setAttribute("aria-live", "polite");
  $("advice").after(out);
  // Shows one line per web address found, with its warning signs.
  function draw() {
    const links = linkSigns($("msg").value);
    out.hidden = !links.length;
    out.replaceChildren();
    const add = (tag, t) => {
      const e = document.createElement(tag);
      e.textContent = t;
      e.style.overflowWrap = "anywhere";
      out.append(e);
    };
    add("b", "Link check");
    links.forEach((l) =>
      add(
        "p",
        l.link +
          ": " +
          (l.why.length
            ? l.why.join(". ")
            : "no warning signs in the address, but that does not prove it is genuine"),
      ),
    );
  }
  document.addEventListener("hookspot:checked", draw);
  draw();
})();
