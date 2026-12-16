import { test } from "node:test";
import assert from "node:assert/strict";
import { isOwnImageUrl, normalizeWebUrl, safeNext, validateProduct, validateSignup } from "../src/lib/validation.ts";

const img = (n: string) => `https://res.cloudinary.com/demo/image/upload/v1/products/${n}.png`;
const good = {
  name: "Clipstack",
  tagline: "Clipboard history for macOS",
  description: "Clipstack keeps everything you copy and lets you search it with one shortcut, offline and private.",
  websiteUrl: "clipstack.app",
  logoUrl: img("logo"),
  screenshots: [img("s1")],
  categorySlug: "mac-apps",
  tags: ["Clipboard", "clipboard", "menu bar"],
  platforms: ["mac"],
  pricing: "PAID",
};

test("valid product is normalised", () => {
  const r = validateProduct(good, "demo");
  assert.ok(r.ok);
  assert.equal(r.data.websiteUrl, "https://clipstack.app/");
  assert.deepEqual(r.data.tags, ["clipboard", "menu-bar"]);
});

test("rejects images not on our Cloudinary account", () => {
  assert.equal(validateProduct({ ...good, logoUrl: "https://evil.example/x.png" }, "demo").ok, false);
  assert.equal(validateProduct({ ...good, screenshots: [img("a").replace("/demo/", "/other/")] }, "demo").ok, false);
  assert.equal(isOwnImageUrl(img("a"), ""), false, "no cloud name configured means nothing is accepted");
  assert.equal(isOwnImageUrl(img("a") + '"onerror=', "demo"), false);
});

test("rejects bad fields", () => {
  for (const patch of [
    { name: "x" },
    { tagline: "short" },
    { description: "too short" },
    { websiteUrl: "javascript:alert(1)" },
    { screenshots: [] },
    { categorySlug: "nope" },
    { platforms: ["amiga"] },
    { pricing: "WHATEVER" },
    { tags: ["a", "b", "c", "d", "e", "f"] },
  ]) {
    assert.equal(validateProduct({ ...good, ...patch }, "demo").ok, false, JSON.stringify(patch));
  }
  assert.equal(validateProduct(null, "demo").ok, false);
});

test("normalizeWebUrl", () => {
  assert.equal(normalizeWebUrl("ftp://x.com"), null);
  assert.equal(normalizeWebUrl("https://user:pw@x.com"), null);
  assert.equal(normalizeWebUrl("localhost"), null);
});

test("signup validation", () => {
  assert.ok(validateSignup({ email: "A@B.co", name: "Ann", username: "ann_1", password: "longenough" }).ok);
  assert.equal(validateSignup({ email: "a@b.co", name: "Ann", username: "a", password: "longenough" }).ok, false);
  assert.equal(validateSignup({ email: "a@b.co", name: "Ann", username: "ann", password: "short" }).ok, false);
});

test("safeNext blocks open redirects", () => {
  for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "/\\/evil.com", "javascript:alert(1)", "", null]) {
    assert.equal(safeNext(bad as string), "/", String(bad));
  }
  assert.equal(safeNext("/submit"), "/submit");
  assert.equal(safeNext("/explore?q=a b"), "/explore?q=a%20b");
});
