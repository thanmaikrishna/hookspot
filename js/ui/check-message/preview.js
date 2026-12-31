/**
 * Preview widgets on the "Check message" tab:
 *  - a circular gauge showing the wording model's spam score
 *  - a copy of the message with risky words highlighted
 * Both redraw when "hookspot:checked" fires (see checker.js).
 */
(() => {
  const gauge = document.createElement("div"),
    seen = document.createElement("div");
  gauge.id = "gauge";
  gauge.innerHTML = "<span></span>";
  seen.id = "seen";
  seen.className = "sms";
  $("verdict").before(seen, gauge);
  // Words and phrases to highlight in the preview (English, Hindi and Telugu).
  const risky =
    /(https?:\S+|www\.\S+|bit\.ly\S*|ఉచితంగా|వెంటనే|క్లిక్|గిఫ్ట్ కార్డ్|ఓటీపీ|तुरंत|मुफ्त|क्लिक|ओटीपी|गिफ्ट कार्ड|\b(?:gift|claim|congratulations)\b|\b(?:otp|pin|cvv|password|kyc|urgent|immediately|blocked|suspended|won|winner|prize|reward|lottery|upi|pay|fee|send money)\b)/gi;
  // Moves the gauge to the current score (kept in the hidden #fill bar), then rebuilds
  // the preview with the risky words wrapped in <mark>.
  function draw() {
    const v = Math.round(parseFloat($("fill").style.width) || 0),
      known = $("fill").style.width !== "0" && $("fill").style.width !== "0px";
    gauge.style.setProperty("--v", v);
    gauge.style.setProperty("--tone", $("verdict").style.color);
    gauge.firstChild.textContent = known ? v + "%" : "?";
    gauge.setAttribute("aria-label", "Model spam score " + (known ? v + "%" : "unavailable"));
    gauge.setAttribute("role", "img");
    seen.replaceChildren(
      ...$("msg")
        .value.split(risky)
        .filter(Boolean)
        .map((part) => {
          if (!part.match(risky)) return document.createTextNode(part);
          const m = document.createElement("mark");
          m.textContent = part;
          return m;
        }),
    );
  }
  document.addEventListener("hookspot:checked", draw);
  draw();
})();
