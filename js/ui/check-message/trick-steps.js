/**
 * "How it tries to trick you": lights up four steps (borrowed trust, pressure
 * or bait, the ask, the way in) when matching words appear in the message.
 * These are word-matching rules, not AI.
 */
(() => {
  const wrap = document.createElement("div");
  wrap.innerHTML =
    '<h2>How it tries to trick you</h2><ol id="path" aria-live="polite"></ol><p>Word-matching rules, not AI. An unlit step does not mean the message is safe.</p>';
  $("advice").after(wrap);
  // The four steps of a typical scam and the words that suggest each one.
  const steps = [
    [
      "1. Borrowed trust",
      /\b(bank|kyc|police|courier|parcel|customer|government|electricity|mum|dad)\b/i,
    ],
    [
      "2. Pressure or bait",
      /\b(urgent|immediately|today|tonight|blocked|suspended|disconnected|won|prize|reward|free)\b/i,
    ],
    ["3. The ask", /\b(otp|pin|password|pay|fee|send|money|upi|install|share)\b/i],
    ["4. The way in", /https?:\S+|www\.\S+|bit\.ly\S*|\b(click|call)\b|\d[\d ]{8,}\d/i],
  ];
  // Lights up a step when the message contains one of its words.
  function draw() {
    $("path").replaceChildren(
      ...steps.map(([name, re]) => {
        const li = document.createElement("li"),
          hit = $("msg").value.match(re);
        li.textContent = name + ": " + (hit ? "\u201c" + hit[0] + "\u201d" : "not found");
        if (hit) li.className = "on";
        return li;
      }),
    );
  }
  document.addEventListener("hookspot:checked", draw);
  draw();
})();
