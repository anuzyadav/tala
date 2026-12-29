// Developed by Anuz Yadav, https://www.instagram.com/anuzz_yadu
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, level, phrase, span } from "./tala.js";
import { words } from "./words.js";

const kinds = (p) => check(p).parts.map((x) => x.kind);
const size = (p) => check(p).log;

test("well known passwords fall at once", () => {
  for (const p of ["password", "123456", "qwerty", "iloveyou", "Password1", "p@ssw0rd", "drowssap", "111111"]) assert.equal(level(size(p)), 0, `${p}: ${size(p)}`);
});

test("sees the tricks people use", () => {
  assert.deepEqual(kinds("kathmandu2024"), ["nepal", "year"]);
  assert.deepEqual(kinds("sagarmatha2081"), ["nepal", "year"]);
  assert.equal(check("p@ssw0rd").parts[0].trick, "swaps");
  assert.equal(check("udnamhtak").parts[0].trick, "backwards");
  assert.deepEqual(kinds("bhaktapur25/12/1998"), ["nepal", "date"]);
  assert.ok(kinds("xk;zxcvbnm,./").includes("walk"));
  assert.ok(kinds("Tq#abcdefgh").includes("run"));
  assert.deepEqual(kinds("pokharapokharapokhara"), ["repeat"]);
});

test("the parts always join back into the password", () => {
  for (const p of ["", "a", "नमस्ते123", "👋🏽👋🏽hello", "aaa bbb  ccc", "x".repeat(64), "Tr0ub4dor&3", "$$$$1111qwer"])
    assert.equal(check(p).parts.map((x) => x.text).join(""), p);
});

test("tricks help little, length helps a lot", () => {
  assert.ok(size("P@ssw0rd") - size("password") < 3);
  assert.ok(size("password123") - size("password") < 4);
  assert.ok(size("marble violin copper lantern sunset") > size("P@ssw0rd2024!") + 5);
  assert.ok(size("v9$Kq2!xLm4&") >= 11);
});

test("a repeat adds almost nothing", () => {
  assert.ok(size("sherpasherpasherpa") - size("sherpa") < 1);
});

test("times are written for people", () => {
  assert.equal(span(-3), "less than a second");
  assert.equal(span(Math.log10(60)), "1 minute");
  assert.equal(span(Math.log10(7200)), "2 hours");
  assert.equal(span(12), "thousands of years");
  assert.equal(span(30), "longer than the Earth has existed");
});

test("long passwords stay quick to check", () => {
  const start = performance.now();
  for (const p of ["a".repeat(5000), "@1!0$5".repeat(200), "ab12".repeat(16), "password".repeat(8)]) check(p);
  assert.ok(performance.now() - start < 3000);
});

test("passphrases use every part of the list", () => {
  assert.equal(new Set(words).size, 7776);
  const half = new Set(words.slice(0, 3888));
  let first = 0;
  for (let n = 0; n < 2000; n++) for (const w of phrase(5).split(" ")) if (half.has(w)) first++;
  assert.ok(first > 4750 && first < 5250, String(first));
});

test("a passphrase is judged as if the guesser has the same word list", () => {
  assert.ok(Math.abs(size(phrase(5)) - 5 * Math.log10(7776)) < 0.7);
});
