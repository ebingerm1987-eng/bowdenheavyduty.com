import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const diagnostics = require("../assets/diagnostics.js");

test("Useful Test recommends the primary problem when answers are otherwise neutral", () => {
  const cases = [
    ["website", "website"],
    ["workflow", "workflow"],
    ["care", "care"],
    ["tune-up", "tune-up"],
    ["unsure", "unsure"]
  ];

  for (const [problem, expected] of cases) {
    const result = diagnostics.recommendUsefulTest({
      problem,
      stage: "exploring",
      urgency: "exploring",
      tried: "nothing",
      style: "not-sure"
    });
    assert.equal(result.offer.key, expected);
  }
});

test("Useful Test gives ongoing care weight to maintenance plus ongoing preference", () => {
  const result = diagnostics.recommendUsefulTest({
    problem: "care",
    stage: "maintenance",
    urgency: "later",
    tried: "agency",
    style: "ongoing"
  });
  assert.equal(result.offer.key, "care");
  assert.ok(result.scores.care >= 8);
});

test("Workflow audit calculates weekly and annual time", () => {
  const result = diagnostics.calculateWorkflowAudit({
    task: "Quote follow-up",
    frequencyPerWeek: 5,
    minutesPerOccurrence: 18,
    friction: ["waiting", "guessing"]
  });
  assert.equal(result.weeklyHours, 1.5);
  assert.equal(result.annualHours, 72);
  assert.equal(result.frictionScore, 2);
  assert.equal(result.level, "Strong candidate");
});

test("Workflow audit escalates high-time or high-friction work", () => {
  const highTime = diagnostics.calculateWorkflowAudit({
    task: "Manual invoicing",
    frequencyPerWeek: 10,
    minutesPerOccurrence: 30,
    friction: []
  });
  assert.equal(highTime.level, "Priority fix");

  const highFriction = diagnostics.calculateWorkflowAudit({
    task: "Lead intake",
    frequencyPerWeek: 2,
    minutesPerOccurrence: 10,
    friction: ["repetition", "waiting", "dropping"]
  });
  assert.equal(highFriction.level, "Priority fix");
});

test("Website Preflight scores yes, unsure, and no correctly", () => {
  const answers = {};
  for (const item of diagnostics.PREFLIGHT_ITEMS) answers[item.id] = "yes";
  const perfect = diagnostics.scoreWebsitePreflight(answers);
  assert.equal(perfect.percent, 100);
  assert.equal(perfect.priorities.length, 0);

  for (const item of diagnostics.PREFLIGHT_ITEMS) answers[item.id] = "no";
  const zero = diagnostics.scoreWebsitePreflight(answers);
  assert.equal(zero.percent, 0);
  assert.equal(zero.priorities.length, diagnostics.PREFLIGHT_ITEMS.length);
});

test("Website Preflight creates a readable report", () => {
  const answers = {};
  for (const item of diagnostics.PREFLIGHT_ITEMS) answers[item.id] = "unsure";
  const result = diagnostics.scoreWebsitePreflight(answers);
  const report = diagnostics.buildPreflightReport(result);
  assert.match(report, /WEBSITE PREFLIGHT/);
  assert.match(report, /Priority fixes:/);
  assert.match(report, /12\./);
});

test("Useful Test report includes the recommended offer and answers", () => {
  const result = diagnostics.recommendUsefulTest({
    problem: "workflow",
    stage: "process",
    urgency: "now",
    tried: "software",
    style: "fixed",
    notes: "Quotes take three calls."
  });
  const report = diagnostics.buildUsefulTestBrief(result);
  assert.match(report, /The Workflow Fix/);
  assert.match(report, /Quotes take three calls/);
});
