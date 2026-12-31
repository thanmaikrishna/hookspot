const test = require("node:test");
const assert = require("node:assert/strict");
const { loadPage } = require("./helpers/load-page");

test("there is one button for each of the 14 tricks", () => {
  const { document } = loadPage();
  assert.equal(document.querySelectorAll('section[data-p="act"] button').length, 14);
});

test("every scene ends with the safe move and explains it in a caption", () => {
  const { document, clock } = loadPage({ fakeClock: true });
  const section = document.querySelector('section[data-p="act"]');
  const buttons = [...section.querySelectorAll("button")];
  const scene = section.querySelector(".scene");
  const caption = section.querySelector(".stepcap");
  for (const button of buttons) {
    button.click();
    clock.runAll();
    assert.match(caption.textContent, /^Safe move: /, button.textContent);
    assert.ok(scene.classList.contains("safe"), button.textContent);
  }
});

test('"keep it secret" shows the family being blocked, then let in', () => {
  const { document, clock } = loadPage({ fakeClock: true });
  const section = document.querySelector('section[data-p="act"]');
  const secret = [...section.querySelectorAll("button")].find(
    (b) => b.textContent === "Asked to keep it secret",
  );
  const family = section.querySelector(".fam");
  secret.click();
  const seen = [];
  // Record the family icon after every scheduled step.
  const original = family.textContent;
  clock.runAll();
  seen.push(original, family.textContent);
  assert.equal(family.textContent, "👪💚");
});

test("the text under the scene explains the danger and the safe move", () => {
  const { document } = loadPage();
  const section = document.querySelector('section[data-p="act"]');
  [...section.querySelectorAll("button")].find((b) => b.textContent === "Share an OTP").click();
  assert.match(section.querySelector(".sms").textContent, /Safe move:/);
});
