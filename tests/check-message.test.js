const test = require("node:test");
const assert = require("node:assert/strict");
const { loadPage, typeMessage } = require("./helpers/load-page");

/** Types a message and returns the Overall card heading and body text. */
function check(text) {
  const { window, document } = loadPage();
  typeMessage(window, text);
  const card = document.getElementById("overall");
  return {
    heading: card.querySelector("h2")?.textContent ?? "",
    text: card.textContent,
    document,
    window,
  };
}

test("an English scam message is High risk, with reasons listed", () => {
  const { heading, text } = check(
    "URGENT! You have won a cash prize. Call now to claim your free reward",
  );
  assert.match(heading, /High risk/);
  assert.match(text, /Warning signs we found/);
});

test("a friendly message shows no strong warning signs", () => {
  const { heading } = check("Hey, lunch today?");
  assert.match(heading, /No strong warning signs/);
});

test("a plain news link alone is not High risk", () => {
  const { heading } = check("See www.nytimes.com for the article");
  assert.doesNotMatch(heading, /High risk/);
});

test("a Telugu gift-card scam is High risk, answered in Telugu", () => {
  const { heading } = check("🎉 మీకు ₹5,000 గిఫ్ట్ కార్డ్ ఉచితంగా! పొందడానికి bit.ly/x9kP లింక్‌ను వెంటనే క్లిక్ చేయండి");
  assert.match(heading, /ఎక్కువ ప్రమాదం/);
});

test("a Hindi gift-card scam is High risk, answered in Hindi", () => {
  const { heading } = check(
    "बधाई हो! आपने ₹5,000 का गिफ्ट कार्ड मुफ्त जीता है। पाने के लिए अभी bit.ly/x9kP पर क्लिक करें",
  );
  assert.match(heading, /बहुत जोखिम भरा/);
});

test("an unsupported language says so instead of guessing", () => {
  const { text } = check("உங்கள் கணக்கு முடக்கப்பட்டது");
  assert.match(text, /not supported yet/);
});

test("an empty box hides the Overall card", () => {
  const { document } = check("");
  assert.equal(document.getElementById("overall").hidden, true);
});

test("the example buttons fill the box", () => {
  const { window, document } = loadPage();
  const button = [...document.querySelectorAll("[data-x]")].find(
    (b) => b.textContent === "Try a normal example",
  );
  button.click();
  assert.equal(document.getElementById("msg").value, "Hey, are we still meeting for lunch today?");
  assert.ok(window);
});

test("the fish reacts to a High risk result", () => {
  const { window, document } = check(
    "URGENT! You have won a cash prize. Call now to claim your free reward",
  );
  assert.equal(document.getElementById("pond").classList.contains("caught"), true);
  typeMessage(window, "Hey, lunch today?");
  assert.equal(document.getElementById("pond").classList.contains("caught"), false);
});

test('"Try another language" cycles through example messages and checks them', () => {
  const { document } = loadPage();
  const button = document.getElementById("other-language");
  const box = document.getElementById("msg");
  button.click();
  const first = box.value;
  assert.match(document.querySelector("#overall h2").textContent, /ఎక్కువ ప్రమాదం/);
  button.click();
  assert.notEqual(box.value, first);
  assert.match(document.querySelector("#overall h2").textContent, /बहुत जोखिम भरा/);
});
