const test = require("node:test");
const assert = require("node:assert/strict");
const { loadPage } = require("./helpers/load-page");

/** Opens a page and returns helpers for talking to the guide. */
function chat() {
  const { window, document } = loadPage();
  const input = document.querySelector("#bot input");
  const form = document.querySelector("#bot form");
  const bubbles = (who) =>
    [...document.querySelectorAll(`#bot .bot-msg.${who}`)].map((p) => p.textContent);
  const ask = (question) => {
    input.value = question;
    form.dispatchEvent(new window.Event("submit", { cancelable: true }));
    return bubbles("bot").at(-1);
  };
  const chips = () => [...document.querySelectorAll("#bot .bot-chip")];
  return { window, document, ask, bubbles, chips };
}

// ---- Behaviour of the panel ----

test("the guide starts closed, opens with its button and closes with Escape or the close button", () => {
  const { window, document } = chat();
  const panel = document.getElementById("bot-panel");
  const open = document.querySelector(".bot-open");
  assert.equal(panel.hidden, true);
  open.click();
  assert.equal(panel.hidden, false);
  assert.equal(open.getAttribute("aria-expanded"), "true");
  panel.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(panel.hidden, true);
  open.click();
  document.querySelector('.bot-small[aria-label="Close the guide"]').click();
  assert.equal(panel.hidden, true);
});

test("it greets you and offers six starting questions", () => {
  const { bubbles, chips } = chat();
  assert.match(bubbles("bot")[0], /HookSpot guide/);
  assert.equal(chips().length, 6);
});

test("every starting question gets its own answer and new suggestions", () => {
  const { document, chips, bubbles } = chat();
  const answers = new Set();
  for (let i = 0; i < 6; i++) {
    chips()[i].click();
    answers.add(bubbles("bot").at(-1));
    assert.ok(chips().length >= 1, "follow-up suggestions appear");
    document.querySelector(".bot-head .bot-small").click(); // Clear
  }
  assert.equal(answers.size, 6);
});

test("Clear starts the conversation again", () => {
  const { document, ask, bubbles } = chat();
  ask("hello");
  assert.ok(bubbles("you").length === 1);
  document.querySelector(".bot-head .bot-small").click();
  assert.equal(bubbles("you").length, 0);
  assert.equal(bubbles("bot").length, 1);
});

test("an empty question is ignored", () => {
  const { ask, bubbles } = chat();
  ask("   ");
  assert.equal(bubbles("you").length, 0);
});

test("the conversation keeps at most 40 messages", () => {
  const { ask, document } = chat();
  for (let i = 0; i < 30; i++) ask("hello");
  assert.ok(document.querySelectorAll("#bot .bot-msg").length <= 40);
});

// ---- Understanding questions ----

const EXPECTED = [
  ["hi", "greet"],
  ["thanks", "thanks"],
  ["I shared my OTP", "shared"],
  ["what is an OTP", "otp"],
  ["I lost money", "lost"],
  ["I paid the money, I lost it", "lost"],
  ["should I send money?", "before"],
  ["I clicked a link", "clicked"],
  ["someone is threatening me", "threat"],
  ["a digital arrest call on video", "threat"],
  ["my son is in trouble and needs money", "family"],
  ["scan a QR code to get money", "qr"],
  ["how do I report a scam", "report"],
  ["is my message saved", "privacy"],
  ["which languages do you support", "languages"],
  ["what does high risk mean", "result"],
  ["can I trust the result", "trust"],
  ["how accurate is it", "trust"],
  ["I installed anydesk", "installed"],
  ["they asked for my KYC", "kyc"],
  ["I won a lottery", "prize"],
  ["work from home job", "job"],
  ["what is phishing", "terms"],
  ["is this number real", "number"],
  ["what is the weather", "fallback"],
];

for (const [question, topic] of EXPECTED) {
  test(`"${question}" is understood as ${topic}`, () => {
    const { window } = chat();
    assert.equal(window.findGuideTopic(question).id, topic);
  });
}

test("money questions give the right advice", () => {
  const { ask } = chat();
  assert.match(ask("I paid the money, I lost it"), /1930/);
  assert.match(ask("should I send money?"), /Don.t pay, click or share/);
  assert.match(ask("someone is threatening me"), /do not arrest people over a video call/);
});

test("an unrelated question is declined politely, with suggestions", () => {
  const { ask, chips } = chat();
  assert.match(ask("what is the weather"), /not sure about that one/);
  assert.ok(chips().length >= 1);
});

// ---- The topic data itself ----

test("topic data is consistent", () => {
  const { window } = chat();
  const topics = window.eval("GUIDE_TOPICS");
  const ids = topics.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length, "ids are unique");
  const labels = topics.filter((t) => t.label).map((t) => t.label);
  assert.equal(new Set(labels).size, labels.length, "labels are unique");
  for (const topic of topics) {
    assert.ok(topic.answer.length > 20, topic.id);
    for (const next of topic.follow)
      assert.ok(ids.includes(next), `${topic.id} follows unknown ${next}`);
  }
  for (const topic of topics.filter((t) => t.label)) {
    assert.equal(window.findGuideTopic(topic.label).id, topic.id, `label of ${topic.id}`);
  }
});
