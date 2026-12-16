import { test } from "node:test";
import assert from "node:assert/strict";
import { hasDofollowLink } from "../src/lib/backlink.ts";

const site = "https://example-dir.com";

test("accepts a plain link, www and paths included", () => {
  assert.equal(hasDofollowLink(`<footer><a href="https://example-dir.com">Dir</a></footer>`, site), true);
  assert.equal(hasDofollowLink(`<a class="x" href='https://www.example-dir.com/products/foo' rel="noopener">Dir</a>`, site), true);
});

test("rejects nofollow, ugc, sponsored, other hosts and missing links", () => {
  assert.equal(hasDofollowLink(`<a href="https://example-dir.com" rel="nofollow">Dir</a>`, site), false);
  assert.equal(hasDofollowLink(`<a rel="noopener ugc" href="https://example-dir.com">Dir</a>`, site), false);
  assert.equal(hasDofollowLink(`<a href="https://example-dir.com" rel=sponsored>Dir</a>`, site), false);
  assert.equal(hasDofollowLink(`<a href="https://example-dir.com.evil.io">x</a><a href="/about">y</a>`, site), false);
  assert.equal(hasDofollowLink(`<p>example-dir.com</p>`, site), false);
});

test("one dofollow link is enough even if another is nofollow", () => {
  assert.equal(hasDofollowLink(`<a href="https://example-dir.com" rel="nofollow">a</a><a href="https://example-dir.com">b</a>`, site), true);
});
