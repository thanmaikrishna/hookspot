const test = require("node:test");
const assert = require("node:assert/strict");
const { loadPage } = require("./helpers/load-page");

const { window } = loadPage();

/** Copies a value created inside the page into this realm so deepEqual can compare it. */
const plain = (value) => JSON.parse(JSON.stringify(value));

test("warning rules find urgency, prizes and code requests", () => {
  const found = window.findWarnings("URGENT! Share your OTP to claim your free gift card");
  assert.ok(found.includes("Uses pressure or urgency"));
  assert.ok(found.includes("Mentions OTP, PIN, password or KYC"));
  assert.ok(found.includes("Offers a free gift or prize"));
});

test("warning rules stay quiet for an ordinary message", () => {
  assert.deepEqual(plain(window.findWarnings("Hey, are we still meeting for lunch today?")), []);
});

test("warning rules read Hindi and Telugu", () => {
  assert.ok(window.findWarnings("आपका खाता बंद हो जाएगा, तुरंत ओटीपी बताएं").length >= 2);
  assert.ok(window.findWarnings("మీ ఖాతా బ్లాక్ అవుతుంది, వెంటనే ఓటీపీ చెప్పండి").length >= 2);
  assert.deepEqual(plain(window.findWarnings("నేను రేపు వస్తాను")), []);
});

test("link check flags shortened, number-only and look-alike addresses", () => {
  const why = (text) => window.linkSigns(text).flatMap((l) => l.why);
  assert.ok(why("see bit.ly/x9").some((w) => w.includes("Shortened")));
  assert.ok(why("go to http://192.168.4.1/login").some((w) => w.includes("number instead of")));
  assert.ok(why("pay at parce1.com").some((w) => w.includes("number sits where a letter")));
  assert.deepEqual(plain(why("see shop.example.com")), []);
});

test("sender check: a bank using an ordinary mobile number is high risk", () => {
  const result = window.senderRisk({ from: "98765 43210", how: "sms", claims: true });
  assert.equal(result.level, "High risk");
});

test("sender check: nothing suspicious means no warning signs", () => {
  const result = window.senderRisk({ from: "98765 43210", how: "sms" });
  assert.equal(result.score, 0);
  assert.match(result.level, /No warning signs/);
});

test("sender check: secrecy plus staying on the call is high risk", () => {
  const result = window.senderRisk({
    from: "+44 20 7946 0000",
    how: "call",
    claims: true,
    secret: true,
    stay: true,
  });
  assert.equal(result.level, "High risk");
});

test("sender check explains 140, 1600 and sender-ID numbers", () => {
  assert.equal(window.senderRisk({ from: "1600234567", how: "call" }).notes.length, 1);
  assert.equal(window.senderRisk({ from: "140123456", how: "call" }).notes.length, 1);
  assert.equal(window.senderRisk({ from: "VM-HDFCBK-T", how: "sms" }).notes.length, 1);
});

test("language detection tells English, Hindi, Telugu and others apart", () => {
  assert.equal(window.detectLanguage("hello there"), "en");
  assert.equal(window.detectLanguage("आपका खाता बंद है"), "hi");
  assert.equal(window.detectLanguage("నేను రేపు వస్తాను"), "te");
  assert.equal(window.detectLanguage("உங்கள் கணக்கு"), "other");
});
