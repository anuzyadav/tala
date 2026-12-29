// Developed by Anuz Yadav, https://www.instagram.com/anuzz_yadu
import { MOST, check, level, phrase, span } from "./tala.js";

const $ = (id) => document.getElementById(id);
const VERDICTS = ["A paper key. It tears at the first try.", "A wooden key. It snaps quickly.", "An iron key. Fine for a drawer, not for your money.",
  "A brass key. It holds up well.", "A steel key. Very hard to guess."];
const ATTACKS = {
  slow: ["Guessing on a careful website", "It allows 100 tries an hour"],
  open: ["Guessing on a careless website", "It allows 10 tries a second"],
  good: ["After a leak, stored well", "10,000 tries a second"],
  weak: ["After a leak, stored badly", "10 billion tries a second"],
};
const TRICKS = { backwards: " Writing it backwards does not help much.", swaps: " Guessers know swaps such as @ for a." };

function explain(part) {
  const extra = (TRICKS[part.trick] ?? "") + (part.capitals && !part.trick ? " The capital letter adds little." : "");
  switch (part.kind) {
    case "password": return `Number ${part.rank.toLocaleString("en")} on a list of common passwords.${extra}`;
    case "nepal": return `A Nepali place, name or word. Guessers have those lists too.${extra}`;
    case "name": return `A common name.${extra}`;
    case "common": case "word": return `A word from the dictionary.${extra}`;
    case "walk": return "Keys that sit side by side on the keyboard.";
    case "run": return "Letters or numbers in order.";
    case "year": return "A year, one of the first things a guesser adds.";
    case "date": return "A date. A hundred years has only about 36,500 days.";
    case "repeat": return `The same thing ${part.times} times. Repeating adds almost nothing.`;
    default: return [...part.text].length < 3 ? "Too short to add much." : "Nothing we recognise. A guesser must try every character.";
  }
}

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs, ...children) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children);
  return node;
};

// The key: a ring, a blade that carries the password, and one tooth per part.
// The harder a part is to guess, the longer its tooth.
function drawKey(parts, secret) {
  const LETTER = 14, ring = 150, top = 52, blade = 46, gap = 5;
  let x = ring + 26;
  const metal = [], words = [];
  for (const part of parts) {
    const many = [...part.text].length, w = Math.max(24, many * LETTER + 12);
    const tooth = 6 + Math.min(part.log, 14) * 6.2, y = top + blade - 1, slant = Math.min(8, w / 4);
    metal.push(svg("path", { class: "metal", d: `M${x} ${y}h${w - gap}v${tooth}l${-slant} 7h${-(w - gap - 2 * slant)}l${-slant} -7z` }));
    words.push(svg("text", { x: x + (w - gap) / 2, y: top + 30 }, secret ? "•".repeat(many) : part.text));
    x += w;
  }
  const end = Math.max(x, ring + 120);
  const body = svg("path", { class: "metal", "fill-rule": "evenodd",
    d: `M75 0a75 75 0 0 1 72 ${top}h${end - 147 - 2}l20 ${blade / 2} -20 ${blade / 2}H147A75 75 0 1 1 75 0zM60 45a30 30 0 1 0 .1 0z` });
  const w = end + 24;
  // Shrink to fit a phone, but keep the letters readable.
  const fit = Math.min(1, Math.max(.62, $("key").clientWidth / w));
  $("key").replaceChildren(svg("svg", { width: w * fit, height: 200 * fit, viewBox: `0 0 ${w} 200`, "aria-hidden": "true" }, body, ...metal, ...words));
}

function render() {
  const password = $("password").value, secret = $("password").type === "password";
  const { log, parts, times } = check(password);
  const strong = level(log);
  $("show").className = `l${strong}`;
  $("verdict").textContent = password ? VERDICTS[strong] : "Type something to cut a key.";
  drawKey(parts, secret);
  $("parts").replaceChildren(...parts.filter((p) => p.text.trim()).map((part) => {
    const li = document.createElement("li"), code = document.createElement("code"), say = document.createElement("span");
    code.textContent = secret ? "•".repeat([...part.text].length) : part.text;
    say.textContent = explain(part);
    li.append(code, say);
    return li;
  }));
  if ([...password].length > MOST) {
    const li = document.createElement("li");
    li.textContent = `Only the first ${MOST} characters are looked at.`;
    $("parts").append(li);
  }
  $("times").replaceChildren(...times.map(({ id, log: size }) => {
    const tr = document.createElement("tr"), th = document.createElement("th"), td = document.createElement("td"), small = document.createElement("small");
    th.scope = "row";
    small.textContent = ATTACKS[id][1];
    th.append(ATTACKS[id][0], small);
    td.textContent = password ? span(size) : "–";
    tr.append(th, td);
    return tr;
  }));
}

$("ask").addEventListener("submit", (e) => e.preventDefault());
$("password").addEventListener("input", render);
$("hide").addEventListener("click", () => {
  const hide = $("password").type === "text";
  $("password").type = hide ? "password" : "text";
  $("hide").textContent = hide ? "Show" : "Hide";
  render();
});
const make = () => { $("phrase").textContent = phrase(); };
$("make").addEventListener("click", make);
$("try").addEventListener("click", () => {
  $("password").value = $("phrase").textContent;
  render();
  $("password").focus();
});
addEventListener("resize", render);
$("password").value = "Kathmandu@2081";
make();
render();
