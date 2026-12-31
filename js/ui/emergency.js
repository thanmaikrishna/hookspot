/**
 * "Emergency" tab: a tick-off checklist for someone who has shared a code or
 * lost money. Contacts: 1930 (national cyber fraud helpline) and cybercrime.gov.in.
 */
function buildEmergencyChecklist() {
  const sos = document.createElement("div");
  sos.innerHTML =
    "<h2>Emergency checklist</h2><p>Shared an OTP or lost money? Start at the top and tick off each step.</p>";
  [
    "Call your bank on its official number and ask it to block the card or account",
    "Call 1930 or report at cybercrime.gov.in",
    "If you installed an app, turn off the internet and remove it",
    "Change passwords and PINs from a safe device",
    "Save screenshots, numbers and transaction IDs",
    "Tell someone you trust",
  ].forEach((t) => {
    const l = document.createElement("label"),
      c = document.createElement("input");
    c.type = "checkbox";
    l.className = "box";
    l.style.display = "block";
    l.append(c, " " + t);
    sos.append(l);
  });

  return sos;
}
