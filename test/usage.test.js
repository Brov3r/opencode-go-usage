import assert from "node:assert/strict";
import test from "node:test";
import { formatMeter } from "../src/usage.js";

const hour = 3600000;

test("the idle countdown shrinks without more usage and disappears at the target", () => {
    const meter = { percent: 40, resetsAt: 5 * hour };
    const at = hours => formatMeter("rolling", "5-hour", meter, hours * hour, 37);
    assert.equal(at(1).recovery, "On target if idle: 1h 00m");
    assert.equal(at(1.5).recovery, "On target if idle: 30m");
    assert.equal(at(2).recovery, "");
    assert.equal(at(3).recovery, "");
});

test("a fast first hour predicts exhaustion before the five-hour reset", () => {
    const view = formatMeter("rolling", "5-hour", { percent: 40, resetsAt: 5 * hour }, hour, 37);
    assert.match(view.target, /20%/);
    assert.equal(view.tone, "error");
    assert.equal(view.comparison, "↑ 20 pp · Limit in ~1h 30m");
    assert.equal(view.budget, "Budget 15.0%/h");
});

test("a monthly window ending March 31 starts on the last day of February", () => {
    const resetsAt = Date.UTC(2024, 2, 31);
    const halfway = Date.UTC(2024, 2, 15, 12);
    const view = formatMeter("monthly", "Monthly", { percent: 50, resetsAt }, halfway, 37);
    assert.equal(view.comparison, "On target");
    assert.match(view.target, /50%/);
});

test("a provider lock takes precedence over a partially used weekly meter", () => {
    const view = formatMeter("weekly", "Weekly", {
        percent: 65, limited: true, resetsAt: 168 * hour,
    }, 140 * hour, 37);
    assert.equal(view.comparison, "Limit reached");
    assert.equal(view.tone, "error");
    assert.equal(view.budget, "");
});
