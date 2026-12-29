// Tala: how many guesses would your password take?
// Developed by Anuz Yadav, https://www.instagram.com/anuzz_yadu
import { common, names, nepal, passwords, words } from "./words.js";

const LISTS = { password: passwords, common, nepal, name: names, word: words };
const RANKS = Object.entries(LISTS).map(([kind, list]) => {
  const ranks = new Map();
  list.forEach((w, n) => { if (!ranks.has(w)) ranks.set(w, n + 1); });
  return [kind, ranks];
});
const WORDS = new Set(words);
const LONGEST = 30;
const SWAPS = { 4: "a", "@": "a", 8: "b", 3: "e", 6: "g", 9: "g", 1: "il", "!": "il", "|": "l", 0: "o", 5: "s", $: "s", 7: "t", "+": "t", 2: "z" };
const ROWS = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];
const SHIFTED = { "~": "`", "!": "1", "@": "2", "#": "3", $: "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", _: "-", "+": "=" };
const LATEST_YEAR = 2030;
const log = Math.log10;

/** How fast four kinds of attacker can guess, per second. */
export const ATTACKS = [
  { id: "slow", rate: 100 / 3600 },
  { id: "open", rate: 10 },
  { id: "good", rate: 1e4 },
  { id: "weak", rate: 1e10 },
];

const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };

/** Capital letters: the usual places cost two tries, other places cost more. */
function capitals(text) {
  const up = [...text].filter((c) => c !== c.toLowerCase()).length;
  const low = [...text].filter((c) => c !== c.toUpperCase()).length;
  if (!up) return 1;
  if (!low || /^\P{Lu}*\p{Lu}$/u.test(text) || /^\p{Lu}\P{Lu}*$/u.test(text)) return 2;
  let ways = 0;
  for (let k = 1; k <= Math.min(up, low); k++) ways += choose(up + low, k);
  return ways;
}

/** Undoes swaps such as @ for a. Returns every reading, at most 32. */
function plain(text) {
  let readings = [""];
  for (const c of text) {
    const to = SWAPS[c] ? [c, ...SWAPS[c]] : [c];
    readings = readings.flatMap((r) => to.map((t) => r + t)).slice(0, 32);
  }
  return readings;
}

function* wordsIn(chars) {
  for (let i = 0; i < chars.length; i++) {
    for (let j = i + 1; j <= Math.min(chars.length, i + LONGEST); j++) {
      const text = chars.slice(i, j).join(""), low = text.toLowerCase();
      if (low.length < 2 || (low.length < 3 && /\d/.test(low))) continue;
      const tries = [[low, 1, ""], [[...low].reverse().join(""), 2, "backwards"]];
      if (/\p{L}/u.test(low) && /[@$!|+\d]/.test(low)) for (const r of plain(low)) if (r !== low) tries.push([r, 2 ** [...r].filter((c, n) => c !== [...low][n]).length * 2, "swaps"]);
      for (const [kind, ranks] of RANKS) for (const [word, cost, trick] of tries) {
        const rank = ranks.get(word);
        if (rank) yield { i, j, kind, text, word, trick, rank, capitals: capitals(text) > 1, guesses: rank * cost * capitals(text) };
      }
    }
  }
}

function* walksIn(chars) {
  const place = chars.map((c) => {
    const low = SHIFTED[c] ?? c.toLowerCase();
    const r = ROWS.findIndex((row) => row.includes(low));
    return r < 0 ? null : [r, ROWS[r].indexOf(low)];
  });
  // Neighbours on a real keyboard: each row sits half a key to the right.
  const near = (a, b) => a && b && (a[0] === b[0] ? Math.abs(a[1] - b[1]) === 1
    : Math.abs(a[0] - b[0]) === 1 && [0, 1].includes(a[0] < b[0] ? shift(a) - shift(b) : shift(b) - shift(a)));
  const shift = ([r, x]) => (r === 0 ? x - 1 : x);
  let i = 0;
  while (i < chars.length) {
    let j = i + 1, turns = 1, before = "";
    while (j < chars.length && near(place[j - 1], place[j])) {
      const way = `${place[j][0] - place[j - 1][0]},${place[j][1] - place[j - 1][1]}`;
      if (before && way !== before) turns++;
      before = way;
      j++;
    }
    if (j - i >= 4) yield { i, j, kind: "walk", text: chars.slice(i, j).join(""), guesses: 47 * (j - i) * 4.6 ** turns * capitals(chars.slice(i, j).join("")) };
    i = Math.max(j - 1, i + 1);
  }
}

function* runsIn(chars) {
  const code = chars.map((c) => c.codePointAt(0));
  let i = 0;
  while (i < chars.length - 1) {
    const step = code[i + 1] - code[i];
    let j = i + 2;
    while (j < chars.length && code[j] - code[j - 1] === step) j++;
    const text = chars.slice(i, j).join("");
    if (j - i >= 3 && step !== 0 && Math.abs(step) <= 2 && /^(\d+|\p{Ll}+|\p{Lu}+)$/u.test(text)) {
      const first = /[aAzZ019]/.test(chars[i]) ? 4 : /\d/.test(chars[i]) ? 10 : 26;
      yield { i, j, kind: "run", text, guesses: first * (j - i) * (step < 0 ? 2 : 1) * Math.abs(step) };
    }
    i = j - 1;
  }
}

function* datesIn(chars) {
  for (let i = 0; i < chars.length; i++) for (const size of [4, 6, 7, 8, 9, 10]) {
    const text = chars.slice(i, i + size).join("");
    if ([...text].length !== size) continue;
    const at = { i, j: i + size, text };
    if (size === 4 && /^(19\d\d|20[0-3]\d)$/.test(text)) yield { ...at, kind: "year", guesses: Math.max(20, Math.abs(LATEST_YEAR - Number(text))) };
    // Nepali calendar years run about 57 ahead.
    else if (size === 4 && /^20[4-8]\d$/.test(text)) yield { ...at, kind: "year", guesses: Math.max(20, Math.abs(LATEST_YEAR + 57 - Number(text))) };
    const found = /^(\d{4})([-/. ]?)(\d\d?)\2(\d\d?)$/.exec(text) ?? flip(/^(\d\d?)([-/. ]?)(\d\d?)\2(\d{4}|\d\d)$/.exec(text));
    if (!found || size < 6) continue;
    const [, y, mark, a, b] = found;
    const year = y.length === 2 ? (Number(y) > 50 ? 1900 : 2000) + Number(y) : Number(y);
    if (year < 1900 || year > 2090) continue;
    const day = (m, d) => m >= 1 && m <= 12 && d >= 1 && d <= 32;
    if (day(Number(a), Number(b)) || day(Number(b), Number(a))) yield { ...at, kind: "date", guesses: 365 * Math.max(20, Math.abs(LATEST_YEAR - year)) * (mark ? 4 : 1) };
  }
}
const flip = (m) => m && [m[0], m[4], m[2], m[1], m[3]];

function* repeatsIn(chars, depth) {
  const text = chars.join("");
  for (const m of text.matchAll(/(.+?)\1+/gsu)) {
    const i = [...text.slice(0, m.index)].length, size = [...m[0]].length;
    if (size < 3) continue;
    const times = size / [...m[1]].length;
    yield { i, j: i + size, kind: "repeat", text: m[0], word: m[1], times, guesses: 10 ** examine(m[1], depth + 1).log * times };
  }
}

/** Finds the cheapest way to cut the password into parts a guesser knows. */
function examine(password, depth = 0) {
  const chars = [...password], size = chars.length;
  if (!size) return { log: 0, parts: [] };
  const found = Array.from({ length: size + 1 }, () => []);
  const sources = [wordsIn(chars), walksIn(chars), runsIn(chars), datesIn(chars)];
  if (depth < 2) sources.push(repeatsIn(chars, depth));
  for (const source of sources) for (const part of source) {
    // Never worse than trying every character.
    // Part of a longer password: the guesser must also find where it sits.
    const least = part.i === 0 && part.j === size ? 1 : 50;
    part.log = Math.min(log(Math.max(part.guesses, least)), part.j - part.i);
    found[part.j].push(part);
  }
  for (let j = 1; j <= size; j++) for (let i = 0; i < j; i++)
    found[j].push({ i, j, kind: "random", text: chars.slice(i, j).join(""), log: j - i + (j - i === 1 ? log(1.1) : 0) });

  // best[j][k]: cheapest way to reach j with k parts. The order of the
  // parts must be guessed too, which costs k! more.
  const best = Array.from({ length: size + 1 }, () => new Map());
  best[0].set(0, { log: 0, part: null, before: null });
  for (let j = 1; j <= size; j++) for (const part of found[j]) for (const [k, before] of best[part.i]) {
    if (part.kind === "random" && before.part?.kind === "random") continue;
    const total = before.log + part.log;
    if (!best[j].has(k + 1) || total < best[j].get(k + 1).log) best[j].set(k + 1, { log: total, part, before });
  }
  let win = null, score = Infinity, factorial = 0;
  for (let k = 1; k <= size; k++) {
    factorial += log(k);
    const way = best[size].get(k);
    if (way && way.log + factorial < score) [win, score] = [way, way.log + factorial];
  }
  const parts = [];
  for (let at = win; at.part; at = at.before) parts.unshift(at.part);
  return { log: Math.min(score, asPhrase(password)), parts };
}

/** A guesser who knows you used a word list only has to guess the words. */
function asPhrase(password) {
  const mark = /[ ._-]/.exec(password)?.[0];
  const pieces = mark ? password.split(mark) : [];
  return pieces.length > 1 && pieces.every((w) => WORDS.has(w)) ? pieces.length * log(WORDS.size) + log(4) : Infinity;
}

/** The most characters looked at. Longer ones are strong enough or repeat. */
export const MOST = 64;

export function check(password) {
  const { log: size, parts } = examine([...password].slice(0, MOST).join(""));
  return { log: size, parts, times: ATTACKS.map(({ id, rate }) => ({ id, log: size - log(2) - log(rate) })) };
}

/** 0 to 4. Level 3 stands up to a stolen list that was stored well. */
export const level = (size) => (size < 4 ? 0 : size < 6.5 ? 1 : size < 9 ? 2 : size < 13 ? 3 : 4);

const UNITS = [["second", 1], ["minute", 60], ["hour", 3600], ["day", 86400], ["month", 2629800], ["year", 31557600]];
export function span(size) {
  if (size < 0) return "less than a second";
  const years = size - log(31557600);
  if (years >= 10) return "longer than the Earth has existed";
  if (years >= 9) return "billions of years";
  if (years >= 6) return "millions of years";
  if (years >= 3) return "thousands of years";
  const seconds = 10 ** size;
  const [name, length] = UNITS.findLast(([, l]) => seconds >= l) ?? UNITS[0];
  const n = Math.round(seconds / length);
  return `${n.toLocaleString("en")} ${name}${n === 1 ? "" : "s"}`;
}

/** Makes a passphrase from 7,776 words, using the browser's secure random numbers. */
export function phrase(count = 5) {
  const limit = 2 ** 32 - (2 ** 32 % words.length), box = new Uint32Array(1);
  return Array.from({ length: count }, () => {
    // Numbers above the last full round are thrown away, so each word is equally likely.
    do crypto.getRandomValues(box); while (box[0] >= limit);
    return words[box[0] % words.length];
  }).join(" ");
}
