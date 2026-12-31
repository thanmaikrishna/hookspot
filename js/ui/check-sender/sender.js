/**
 * "Check sender" tab: reads the form, calls senderRisk() and shows the result.
 * The scoring rules live in js/core/rules.js.
 */
$("check").onclick = () => {
  const q = (id) => $(id).checked,
    box = $("risk");
  box.replaceChildren();
  const o = {
    from: $("from").value,
    how: $("how").value,
    unexpected: q("c0"),
    claims: q("c1"),
    asks: q("c2"),
    rush: q("c3"),
    secret: q("c4"),
    stay: q("c5"),
  };
  if (!o.from.trim() && !(o.unexpected || o.claims || o.asks || o.rush || o.secret || o.stay)) {
    box.append(
      el("p", "Add a number, ID or address, or tick what happened, and then check again."),
    );
    return;
  }
  const r = senderRisk(o),
    color = r.score >= 3 ? "var(--bad)" : r.score ? "#b25e00" : "var(--good)";
  box.style.cssText =
    "border:2px solid " +
    color +
    ";border-radius:16px;padding:12px 16px;margin-top:12px;animation:rise .4s ease";
  const h = el("h3", (r.score >= 3 ? "🚨 " : r.score ? "😟 " : "🙂 ") + r.level);
  h.style.color = color;
  box.append(h);
  if (r.why.length) {
    const ul = document.createElement("ul");
    r.why.forEach((w) => ul.append(el("li", w)));
    box.append(ul);
  }
  if (r.notes.length) {
    const n = document.createElement("ul");
    r.notes.forEach((x) => n.append(el("li", "Good to know: " + x)));
    box.append(n);
  }
  box.append(el("p", r.steps));
};
