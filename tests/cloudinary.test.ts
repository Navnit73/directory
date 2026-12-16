import { test } from "node:test";
import assert from "node:assert/strict";
import { signParams } from "../src/lib/cloudinary.ts";
import { cld } from "../src/lib/image.ts";

test("signature matches Cloudinary's documented example", () => {
  // https://cloudinary.com/documentation/authentication_signatures example values
  const sig = signParams({ eager: "w_400,h_300,c_pad|w_260,h_200,c_crop", public_id: "sample_image", timestamp: 1315060510 }, "abcd");
  assert.equal(sig, "bfd09f95f331f558cbd1320e67aa8d488770583e");
});

test("cld inserts a transformation", () => {
  assert.equal(
    cld("https://res.cloudinary.com/demo/image/upload/v1/p/a.png", "w_96"),
    "https://res.cloudinary.com/demo/image/upload/w_96,f_auto,q_auto/v1/p/a.png"
  );
  assert.equal(cld("https://x.com/a.png", "w_96"), "https://x.com/a.png");
});
