import assert from "node:assert/strict";
import test from "node:test";
import { createCaptchas } from "./captcha.js";

test("issues a PNG with an opaque identifier and no answer field", () => {
  const store = createCaptchas();
  const first = store.issue();
  assert.deepEqual(Object.keys(first).sort(), ["id", "image"]);
  assert.match(first.image, /^data:image\/png;base64,iVBOR/);
  assert.notEqual(first.id, store.issue().id);
});

test("only accepts the exact six-digit answer once", () => {
  const store = createCaptchas(code => code);
  const { id, image: code } = store.issue();
  assert.match(code, /^\d{6}$/);
  assert.equal(store.consume(undefined, undefined), false);
  assert.equal(store.consume("unknown", code), false);
  assert.equal(store.consume(id, code), true);
  assert.equal(store.consume(id, code), false);
});

test("consumes mismatches and rejects expired challenges", () => {
  let now = 0;
  const store = createCaptchas(code => code, () => now);
  const first = store.issue();
  assert.equal(store.consume(first.id, "invalid"), false);
  assert.equal(store.consume(first.id, first.image), false);
  const second = store.issue();
  now += 180000;
  assert.equal(store.consume(second.id, second.image), false);
});
