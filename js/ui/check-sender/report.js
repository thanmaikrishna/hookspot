/**
 * "Report the baiter" builder on the Check sender tab.
 *
 * The sender and message are copied from the other tabs into a read-only
 * report, so the evidence cannot be edited by accident. The user only adds what
 * happened (time, money lost, what was shared) with form fields.
 */
(() => {
  // Form fields for the details only the user knows.
  const box = el("div", "", "box"),
    make = el("button", "Build my report"),
    copy = el("button", "Copy report"),
    out = el("textarea");
  const field = (label, node) => {
    const l = el("label", label + " ");
    l.style.display = "block";
    l.style.margin = "8px 0";
    node.style.cssText =
      "display:block;margin-top:4px;padding:8px;font:inherit;border-radius:10px;max-width:100%";
    l.append(node);
    return l;
  };
  const when = document.createElement("input");
  when.type = "datetime-local";
  const sel = (...o) => {
    const s = document.createElement("select");
    o.forEach((x) => s.append(new Option(x, x)));
    return s;
  };
  const money = sel("No", "Yes", "Not sure"),
    amount = document.createElement("input");
  amount.type = "number";
  amount.min = "0";
  amount.placeholder = "Amount in rupees";
  amount.setAttribute("aria-label", "Amount lost, in rupees");
  amount.hidden = true;
  money.onchange = () => (amount.hidden = money.value !== "Yes");
  const shared = sel(
      "Nothing",
      "An OTP",
      "A PIN or password",
      "Card or bank details",
      "ID documents",
      "Something else",
    ),
    shots = sel("Yes", "No");
  out.readOnly = true;
  out.rows = 9;
  out.style.cssText =
    "width:100%;box-sizing:border-box;padding:10px;font:inherit;background:var(--bg)";
  out.setAttribute("aria-label", "Your report, read only");
  out.hidden = copy.hidden = true;
  // Reminder that the locked fields come from the other tabs.
  const note = el(
    "p",
    "The sender and message are filled in from the other tabs and locked, so the report stays accurate. If something is wrong, change it on those tabs and build the report again. Keep your screenshots: they are the best evidence.",
  );
  box.append(
    el("h2", "Report the baiter"),
    el(
      "p",
      "Don\u2019t reply or try to trap the sender yourself. Keep screenshots and let the authorities trace them.",
    ),
    field("When did it happen?", when),
    field("Did you lose money?", money),
    amount,
    field("Did you share anything?", shared),
    field("Did you save screenshots?", shots),
    make,
    out,
    note,
    copy,
    el(
      "p",
      "Money lost: call 1930 or use cybercrime.gov.in. Suspicious call or message but no money lost: use Chakshu on sancharsaathi.gov.in.",
    ),
  );
  document.querySelector('section[data-p="sender"]').append(box);
  // Builds the report text. The text area is read-only, so the sender and the message
  // cannot be edited here.
  make.onclick = () => {
    out.value = [
      "Suspected scam report",
      "Sender: " + ($("from").value.trim() || "not provided"),
      "Contacted by: " + $("how").selectedOptions[0].text,
      "Date and time: " + (when.value ? when.value.replace("T", " ") : "not provided"),
      "Message or what the caller said: " + ($("msg").value.trim() || "not provided"),
      "Money lost: " +
        (money.value === "Yes"
          ? "Yes, \u20b9" + (amount.value || "amount not provided")
          : money.value),
      "Shared: " + shared.value,
      "Screenshots saved: " + shots.value,
    ].join("\n");
    out.hidden = copy.hidden = false;
    copy.textContent = "Copy report";
  };
  // Copies the report. If the browser blocks clipboard access, the text is selected instead.
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(out.value);
      copy.textContent = "Copied";
    } catch (e) {
      out.select();
      copy.textContent = "Select and copy the text";
    }
  };
})();
