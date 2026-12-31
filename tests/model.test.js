const test = require("node:test");
const assert = require("node:assert/strict");
const { loadPage } = require("./helpers/load-page");

const { window } = loadPage();

test("the dataset has 5,171 labelled messages", () => {
  const rows = window.eval("SMS_DATASET");
  assert.equal(rows.length, 5171);
  assert.ok(
    rows.every(([text, label]) => typeof text === "string" && (label === 0 || label === 1)),
  );
});

test("cross-validation gives the published accuracy and recall", () => {
  const counts = window.confusionCounts(window.crossValidate());
  const total = counts.tp + counts.fp + counts.fn + counts.tn;
  const accuracy = (counts.tp + counts.tn) / total;
  const recall = counts.tp / (counts.tp + counts.fn);
  assert.ok(accuracy > 0.98 && accuracy < 0.99, `accuracy ${accuracy}`);
  assert.ok(recall > 0.88 && recall < 0.91, `recall ${recall}`);
});

test("obvious spam scores high and a friendly note scores low", () => {
  assert.ok(
    window.predict("URGENT! You have won a cash prize. Call now to claim your free reward").p > 0.9,
  );
  assert.ok(window.predict("are we still meeting for lunch today").p < 0.5);
});

test("tokenize adds two-word phrases", () => {
  assert.deepEqual(Array.from(window.tokenize("Free prize now")), [
    "free",
    "prize",
    "now",
    "free prize",
    "prize now",
  ]);
});

test("the model comparison returns counts for both models", () => {
  const result = window.compareModels();
  for (const counts of [result.naiveBayes, result.logistic]) {
    assert.equal(counts.tp + counts.fp + counts.fn + counts.tn, 5171);
  }
});
