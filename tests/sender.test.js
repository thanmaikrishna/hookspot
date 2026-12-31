const test = require("node:test");
const assert = require("node:assert/strict");
const { loadPage, typeMessage } = require("./helpers/load-page");

function fillForm(document, { from = "", how = "sms", ticks = [] }) {
  document.getElementById("from").value = from;
  document.getElementById("how").value = how;
  ["c0", "c1", "c2", "c3", "c4", "c5"].forEach(
    (id) => (document.getElementById(id).checked = ticks.includes(id)),
  );
  document.getElementById("check").click();
  return document.getElementById("risk").textContent;
}

test("an empty form asks for some details", () => {
  const { document } = loadPage();
  assert.match(fillForm(document, {}), /Add a number/);
});

test("a bank claim from an ordinary mobile number is High risk and explains why", () => {
  const { document } = loadPage();
  const result = fillForm(document, { from: "+91 98765 43210", ticks: ["c1"] });
  assert.match(result, /High risk/);
  assert.match(result, /TRAI/);
});

test("a registered-style sender ID gets a cautious note", () => {
  const { document } = loadPage();
  assert.match(
    fillForm(document, { from: "VM-HDFCBK-T", ticks: ["c1"] }),
    /registered-style sender ID/,
  );
});

test("the report is read-only and copies the sender and message", () => {
  const { window, document } = loadPage();
  document.getElementById("from").value = "+91 98765 43210";
  typeMessage(window, "Your KYC expires today");
  const section = document.querySelector('section[data-p="sender"]');
  const build = [...section.querySelectorAll("button")].find(
    (b) => b.textContent === "Build my report",
  );
  build.click();
  const report = section.querySelector("textarea");
  assert.equal(report.readOnly, true);
  assert.match(report.value, /Sender: \+91 98765 43210/);
  assert.match(report.value, /Your KYC expires today/);
});

test("the report shows the amount only when money was lost", () => {
  const { window, document } = loadPage();
  const section = document.querySelector('section[data-p="sender"]');
  const [money] = section.querySelectorAll("select:not(#how)");
  const amount = section.querySelector('input[type="number"]');
  assert.equal(amount.hidden, true);
  money.value = "Yes";
  money.dispatchEvent(new window.Event("change"));
  assert.equal(amount.hidden, false);
});
