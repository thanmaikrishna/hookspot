/**
 * "Check message" tab: the core checker.
 *
 * show() reads the pasted message, scores it with the wording model, applies
 * the warning rules and updates the verdict, score bar, advice and word chips.
 * When it finishes it dispatches a "hookspot:checked" event. The other widgets
 * on this tab (gauge, highlighted preview, link card, overall card) listen for
 * that event and redraw themselves.
 */

/** Fills the plain-language test results on the "How it works" tab. */
function renderMetrics(scores) {
  const { tp, fp, fn, tn } = confusionCounts(scores);
  const pc = (a, b) => (b ? ((100 * a) / b).toFixed(1) + "%" : "n/a");
  $("metrics").textContent =
    `Tested on ${SMS_DATASET.length} real text messages that the model had not seen (5-fold cross-validation). Out of every 100 spam messages it caught about ${Math.round((100 * tp) / (tp + fn || 1))}. Out of every 1,000 normal messages it wrongly flagged about ${Math.round((1000 * fp) / (fp + tn || 1))}. Accuracy ${pc(tp + tn, SMS_DATASET.length)}, precision ${pc(tp, tp + fp)}, recall ${pc(tp, tp + fn)}. These are older English messages, so they do not show how it handles today\u2019s scams.`;
}

/**
 * Picks up to six words or phrases that influenced the score most, skipping
 * filler words and any phrase that reuses a word already shown, and returns
 * them as coloured chips (red = more common in spam, green = in normal text).
 */
function topEvidenceWords(evidence) {
  const usedWords = new Set();
  const FILLER = /^(a|an|to|the|is|you|your|of|and)$/;
  return evidence
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .filter(([phrase]) => {
      const parts = phrase.split(" ");
      if (parts.some((word) => usedWords.has(word)) || parts.every((word) => FILLER.test(word))) {
        return false;
      }
      parts.forEach((word) => usedWords.add(word));
      return true;
    })
    .slice(0, 6)
    .map(([phrase, strength]) => {
      const chip = el("span", phrase, "w");
      chip.style.color = strength > 0 ? "var(--bad)" : "var(--good)";
      return chip;
    });
}

/** Checks the message in the text box and updates the result area. */
function show() {
  const text = $("msg").value;
  const { p, why } = predict(text);
  const known = why.length > 0;
  const isSpam = p >= DECISION_THRESHOLD;
  const color = isSpam ? "var(--bad)" : "var(--good)";

  $("verdict").textContent = known
    ? (isSpam ? "Looks like spam" : "No strong spam signs") +
      " (" +
      Math.round(p * 100) +
      "% spam score)"
    : "No familiar words yet";
  $("verdict").style.color = known ? color : "var(--mute)";

  // Warning rules can raise the alarm even when the model is not convinced.
  const warnings = findWarnings(text);
  if (warnings.length && !isSpam) {
    $("verdict").textContent =
      "Be careful: warning signs found (" + Math.round(p * 100) + "% spam score)";
    $("verdict").style.color = "var(--bad)";
  }
  $("advice").textContent = !known
    ? "Paste or type a message above."
    : isSpam
      ? "Don’t click links or share OTPs or passwords. Check with the company using a number you trust."
      : "This can still be wrong. Never share an OTP or password by message.";
  $("fill").style.width = known ? p * 100 + "%" : 0;
  $("fill").style.background = color;
  $("words").replaceChildren(...topEvidenceWords(why));

  // Hindi and Telugu: the model only reads English, so show a simpler result.
  if (/[\u0900-\u0DFF]/.test(text)) {
    const te = /[\u0C00-\u0C7F]/.test(text),
      hi = /[\u0900-\u097F]/.test(text);
    $("verdict").textContent =
      te && !hi
        ? "తెలుగు సందేశం: ప్రాథమిక హెచ్చరిక తనిఖీలు మాత్రమే"
        : hi && !te
          ? "हिंदी संदेश: केवल बुनियादी चेतावनी जाँच"
          : "Basic warning checks only";
    $("verdict").style.color = warnings.length ? "var(--bad)" : "var(--mute)";
    $("fill").style.width = 0;
    $("words").replaceChildren();
    $("advice").textContent =
      te && !hi
        ? "నమ్మదగిన మూలం నుండి నిర్ధారించుకునే వరకు ఏమీ చేయవద్దు."
        : hi && !te
          ? "भरोसेमंद स्रोत से जाँचे बिना कुछ न करें।"
          : "Do not act on it until you have checked with a source you trust.";
  } else if (warnings.length && !isSpam)
    $("advice").textContent =
      "Don\u2019t click, pay or share anything until you have checked with a source you trust.";
  document.dispatchEvent(new CustomEvent("hookspot:checked"));
}

/** Runs both models and shows the comparison table on the "How it works" tab. */
function renderComparison() {
  const { naiveBayes, logistic } = compareModels();
  const pc = (a, b) => ((100 * a) / (b || 1)).toFixed(1) + "%";
  const row = (name, { tp, fp, fn, tn }) =>
    `<tr><td>${name}<td>${pc(tp + tn, SMS_DATASET.length)}<td>${pc(tp, tp + fp)}<td>${pc(tp, tp + fn)}</tr>`;
  $("out").innerHTML =
    "<table><tr><th>Model<th>Accuracy<th>Precision<th>Recall</tr>" +
    row("Naive Bayes", naiveBayes) +
    row("Logistic regression", logistic) +
    "</table>";
}

// ---- Wire up the page --------------------------------------------------

$("cmp").onclick = () => {
  $("out").textContent = "Running…";
  setTimeout(renderComparison, 50); // let the "Running…" text paint first
};

/** "Copy result to share" button. */
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(
      "HookSpot: " + $("verdict").textContent + ". " + $("advice").textContent,
    );
    $("copy").textContent = "Copied";
  } catch (e) {
    $("copy").textContent = "Couldn\u2019t copy";
  }
  setTimeout(() => ($("copy").textContent = "Copy result to share"), 2000);
};
$("msg").oninput = show;

// Example buttons fill the text box with the text in their data-x attribute.
document.querySelectorAll("[data-x]").forEach(
  (button) =>
    (button.onclick = () => {
      $("msg").value = button.dataset.x;
      show();
    }),
);

/** Sample scam messages in other supported languages, used by the "Try another language" button. */
const OTHER_LANGUAGE_EXAMPLES = [
  "🎉 మీకు ₹5,000 గిఫ్ట్ కార్డ్ ఉచితంగా! పొందడానికి bit.ly/x9kP లింక్‌ను వెంటనే క్లిక్ చేయండి",
  "बधाई हो! आपने ₹5,000 का गिफ्ट कार्ड मुफ्त जीता है। पाने के लिए अभी bit.ly/x9kP पर क्लिक करें",
];
let nextLanguageExample = 0;
$("other-language").onclick = () => {
  $("msg").value = OTHER_LANGUAGE_EXAMPLES[nextLanguageExample++ % OTHER_LANGUAGE_EXAMPLES.length];
  show();
};

// Test the model once, show the results and run the first check.
renderMetrics(crossValidate());
show();
