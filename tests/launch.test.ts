import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, earliestFreeDay, isBookableFreeDay, launchDayOnApproval, parseDateKey, slugify, toDateKey, utcDay } from "../src/lib/launch.ts";

const now = new Date("2026-12-16T22:30:00Z");

test("utcDay snaps to UTC midnight", () => {
  assert.equal(utcDay(now).toISOString(), "2026-12-16T00:00:00.000Z");
});

test("free launches must be at least 30 days out and inside the booking window", () => {
  assert.equal(toDateKey(earliestFreeDay(now)), "2027-01-15");
  assert.equal(isBookableFreeDay(parseDateKey("2027-01-14")!, now), false);
  assert.equal(isBookableFreeDay(parseDateKey("2027-01-15")!, now), true);
  assert.equal(isBookableFreeDay(addDays(earliestFreeDay(now), 90), now), true);
  assert.equal(isBookableFreeDay(addDays(earliestFreeDay(now), 91), now), false);
  assert.equal(isBookableFreeDay(new Date("2027-01-20T05:00:00Z"), now), false, "non-midnight rejected");
});

test("parseDateKey is strict", () => {
  assert.equal(parseDateKey("2027-02-31"), null);
  assert.equal(parseDateKey("2027-1-5"), null);
  assert.equal(parseDateKey(42), null);
  assert.equal(parseDateKey("2027-01-05")?.toISOString(), "2027-01-05T00:00:00.000Z");
});

test("approval: paid goes today, free keeps its day unless it passed", () => {
  const future = parseDateKey("2027-01-20")!;
  const past = parseDateKey("2026-12-01")!;
  assert.equal(toDateKey(launchDayOnApproval("PAID", future, now)), "2026-12-16");
  assert.equal(toDateKey(launchDayOnApproval("FREE", future, now)), "2027-01-20");
  assert.equal(toDateKey(launchDayOnApproval("FREE", past, now)), "2026-12-16");
});

test("slugify", () => {
  assert.equal(slugify("  Café Notes Pro! "), "cafe-notes-pro");
  assert.equal(slugify("###"), "");
});
