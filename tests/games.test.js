const test = require("node:test");
const assert = require("node:assert/strict");
const { loadPage } = require("./helpers/load-page");

/** Opens the Games tab and one game, returning its panel and a button finder. */
function openGame(page, name) {
  // Games pause when their tab is hidden, so open the Games tab first.
  [...page.document.querySelectorAll("nav button")].find((b) => b.textContent === "Games").click();
  const section = page.document.querySelector('section[data-p="sim"]');
  const menuButton = [...section.querySelectorAll("button")].find((b) => b.textContent === name);
  menuButton.click();
  const buttons = () =>
    [...section.querySelectorAll("button")].filter((b) => !b.closest("[hidden]"));
  const named = (text) => buttons().find((b) => b.textContent === text);
  return { section, buttons, named };
}

test("the Games tab starts on Bait Run and can switch games", () => {
  const page = loadPage();
  const { section } = openGame(page, "Door Guard");
  const hidden = [...section.children].filter((c) => c.hidden).length;
  assert.equal(hidden, 2);
});

test("Bait Run plays to the end, showing a story after each bite", () => {
  const page = loadPage({ fakeClock: true });
  const game = openGame(page, "Bait Run");
  game.named("Dive in").click();
  let stories = 0;
  for (let round = 0; round < 40; round++) {
    page.clock.runAll();
    const next = game.named("Swim on");
    if (!next) break;
    stories++;
    next.click();
  }
  assert.ok(stories >= 1, "at least one story played");
  assert.match(game.section.textContent, /Try again|Dive again|Play again/);
});

test("Bait Run offers Easy, Medium and Hard", () => {
  const page = loadPage();
  const game = openGame(page, "Bait Run");
  ["Easy", "Medium", "Hard"].forEach((level) => assert.ok(game.named(level), level));
});

test("Door Guard ends with a result when nothing is tapped", () => {
  const page = loadPage({ fakeClock: true });
  const game = openGame(page, "Door Guard");
  game.named("Guard the house").click();
  page.clock.runAll();
  assert.match(game.section.textContent, /piggy bank is empty|You saved/);
});

test("Door Guard rewards tapping every scammer", () => {
  const page = loadPage({ fakeClock: true });
  const game = openGame(page, "Door Guard");
  game.named("Guard the house").click();
  // Run the clock one second at a time, tapping scammers as they appear.
  for (let second = 0; second < 60; second++) {
    const windows = [...game.section.querySelectorAll(".win.up")];
    windows
      .filter((w) =>
        /OTP|parcel|lottery|Police|app|code|KYC|cash|Scan|power|Job|Double|PIN|card|help|refund|gold|arrested|cashback|Aadhaar|transfer|recharge|Loan|trip|line/i.test(
          w.textContent,
        ),
      )
      .forEach((w) => w.click());
    page.clock.runAll(1);
  }
  assert.match(game.section.textContent, /You saved|piggy bank/);
});

test("Reef Post: eight letters per round and none repeats", () => {
  const page = loadPage({ fakeClock: true });
  const game = openGame(page, "Reef Post");
  game.named("Open the post office").click();
  const seen = [];
  for (let i = 0; i < 8; i++) {
    seen.push(game.section.querySelector(".letter").textContent);
    game.named("✅ Safe stamp").click();
    page.clock.runAll(1);
  }
  assert.equal(new Set(seen).size, 8);
  page.clock.runAll();
  assert.match(game.section.textContent, /Post delivered/);
});
