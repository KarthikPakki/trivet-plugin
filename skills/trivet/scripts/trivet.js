#!/usr/bin/env node
// Trivet's memory. Plain files in one folder on the person's own computer, no network, no packages.
// Claude does the talking. This file holds the rules: three at most, one for the direction, one poke at a time,
// and patterns that are counted, never guessed.
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const C = require("./core.js");
const PAGES = ["direction", "values", "how-i-work", "not-now"], DAY = 864e5, WINDOW = 28, REST = 14;
// Reasons and replies are picked from these. Free words are refused, so nothing someone confides ends up in a file.
const SKIPS = { emergency: "Something urgent came first.", deadline: "A deadline came first.", rest: "You wanted a lighter day.", other: "Something else came first." };
const WHYS = { start: "From your first five minutes", asked: "You asked for it", edits: "You kept changing it", answer: "From something pointed out", undo: "Put back" };
const ANSWERS = ["will-do", "changed", "let-go", "not-now", "other"];
const pick = (v, from, what) => { const all = Array.isArray(from) ? from : Object.keys(from); return all.includes(v) ? v : stop(`${what} is one of: ${all.join(", ")}. Their own words aren't saved.`); };
const POKES = ["daily", "weekly", "off"];

const tidy = (v, n) => typeof v === "string" ? v.replace(/[\s\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g, " ").trim().slice(0, n).trim() : "";
// Latin accents are dropped, so "café" and "cafe" match. Marks that make other scripts' letters stay. A name that's only an emoji still gets an id.
const slug = v => { const t = tidy(v, 60); return t.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "").normalize("NFC") || [...t].map(c => c.codePointAt(0).toString(16)).join("-"); };
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const isDay = v => /^\d{4}-\d\d-\d\d$/.test(v || "") && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
const stop = msg => { const e = new Error(msg); e.plain = true; throw e; };

// "- portfolio: Ship three projects" -> { id: "portfolio", name: "Portfolio", text: "Ship three projects" }
function lines(page) {
  return String(page).split(/\r?\n/).filter(l => /^- \S/.test(l)).map(l => {
    const [, name, text] = l.slice(2).match(/^([^:]{1,60}):\s*(.*)$/) || [null, l.slice(2), ""];
    return { id: slug(name), name: name.trim().replace(/^./, c => c.toUpperCase()), text: text.trim(), line: l };
  });
}

// ---- Patterns. Each one names its dates, so it can be checked. ----
// Threads are short names for things that come back: "portfolio", "landlord", "sleep".
function threads(log, today) {
  const all = new Map(), get = (id, name) => { if (!all.has(id)) all.set(id, { id, name, said: new Set(), picked: new Set(), done: new Set() }); return all.get(id); };
  for (const e of log) {
    const age = days(e.on, today); if (age < 0 || age >= WINDOW) continue;
    if (e.type === "said" && Array.isArray(e.items)) for (const t of e.items) get(t.thread, t.name).said.add(e.on);
  }
  for (const [on, d] of picks(log)) {
    const age = days(on, today); if (age < 0 || age >= WINDOW) continue;
    d.three.forEach((t, i) => { const x = get(t.thread, t.name); x.picked.add(on); if (d.done.has(i)) x.done.add(on); });
  }
  return [...all.values()].map(t => ({ ...t, said: [...t.said].sort(), picked: [...t.picked].sort(), done: [...t.done].sort() }));
}
// The last list saved for a day is the one that counts. A suggestion Claude made alone is not a pick.
function picks(log, drafts) {
  const by = new Map();
  for (const e of log) {
    if (e.type === "three" && Array.isArray(e.three) && (!e.draft || drafts && !by.has(e.on))) {
      const was = by.get(e.on), ticked = was ? [...was.done].map(i => was.three[i] && was.three[i].thread) : [];   // changing one thing keeps the ticks on the others
      by.set(e.on, { three: e.three, done: new Set(e.three.flatMap((t, i) => ticked.includes(t.thread) ? [i] : [])), skip: e.skip || "", draft: !!e.draft });
    }
    if (e.type === "done" && by.has(e.on)) by.get(e.on).done[e.done === false ? "delete" : "add"](e.at);
  }
  return by;
}
function patterns(log, pages, today) {
  const found = [], T = threads(log, today), dirs = lines(pages.direction), later = new Set(lines(pages["not-now"]).map(l => l.id));
  const listed = [...picks(log).keys()].filter(d => { const a = days(d, today); return a >= 0 && a < WINDOW; }).sort(), isDir = id => dirs.some(d => d.id === id);
  const add = (kind, t, dates, text, ask) => found.push({ id: `${kind}:${t.id}`, kind, thread: t.id, name: t.name, dates, text, ask });
  for (const d of dirs) {
    const t = T.find(x => x.id === d.id), last = t && t.picked[t.picked.length - 1], born = log.filter(e => e.type === "learned" && e.page === "direction" && e.add && lines("- " + e.add)[0].id === d.id).map(e => e.on).sort().pop() || "";
    const since = listed.filter(x => x >= born && (!last || x > last));   // a new direction isn't blamed for lists made before it
    if (since.length >= 5) add("drift", d, last ? [last] : [], last ? `${d.name} hasn't been in your last ${since.length} lists.` : `${d.name} is on your Direction page, and it hasn't been in your last ${since.length} lists.`, "Make room for it, or has the direction changed?");
  }
  // Picked again and again, and it happens a quarter of the time or less.
  for (const t of T) if (t.picked.length >= 3 && t.done.length * 4 <= t.picked.length) add("stuck", t, t.picked, `You've picked ${t.name} on ${t.picked.length} days and it's happened ${t.done.length === 0 ? "on none of them" : t.done.length === 1 ? "once" : `on ${t.done.length}`}.`, "Is the first step too big, or is there a reason you'd rather not?");
  for (const t of T) if (!isDir(t.id) && !later.has(t.id) && t.said.length >= 3 && !t.picked.length) add("returning", t, t.said, `${t.name} has come up on ${t.said.length} different days and you've never picked it.`, "Do it once and be done, or put it on Not now?");
  const slots = T.reduce((n, t) => n + t.picked.length, 0);
  for (const t of T) if (dirs.length && !isDir(t.id) && t.picked.length >= 5 && t.picked.length / slots >= .3) add("crowding", t, t.picked, `${t.name} has taken ${t.picked.length} of your last ${slots} places, and it isn't on your Direction page.`, "Should it be, or is it taking over?");
  for (const t of T) if (isDir(t.id) && t.done.length >= 3) add("moving", t, t.done, `You've moved ${t.name} forward on ${t.done.length} days in the last four weeks.`, "What's making it work?");
  return found;
}
// One word for how a direction is going, from the same counts as the patterns, so the two can't disagree.
function state(id, found, T) { const has = k => found.some(p => p.id === `${k}:${id}`), t = T.find(t => t.id === id); return has("drift") ? "Slipping" : has("stuck") ? "Stuck" : t && t.picked.length ? "On track" : "Not started"; }
// One at a time, never one they've answered or just seen, and only as often as they asked for.
function poke(log, pages, today, how = "daily") {
  if (how === "off") return null;
  const recent = (type, n) => log.filter(e => e.type === type && days(e.on, today) >= 0 && days(e.on, today) < n);
  const now = recent("poked", 1), all = patterns(log, pages, today), quiet = new Set([...recent("answer", REST), ...recent("poked", 4).filter(e => e.on !== today)].map(e => e.pattern));
  if (now.length) return all.find(p => p.id === now[0].pattern && !quiet.has(p.id)) || null;
  if (how === "weekly" && recent("poked", 7).length) return null;
  return all.find(p => !quiet.has(p.id)) || null;
}

// ---- What may be saved ----
function checkSaid(items) {
  const ok = (Array.isArray(items) ? items : []).map(t => ({ name: tidy(t && t.name, 60), thread: slug((t && t.thread) || (t && t.name)) })).filter(t => t.name && t.thread).slice(0, 40);
  return ok.length ? ok : stop("Nothing to save. Give items like {\"name\":\"Bus pass\",\"thread\":\"bus-pass\"}.");
}
function checkThree(input, pages) {
  const raw = input && input.three, dirs = lines(pages.direction);
  if (!Array.isArray(raw) || !raw.length) stop("Give between one and three things.");
  if (raw.length > C.MAX_TOMORROW) stop(`That's ${raw.length}. Three at most: decide what can wait.`);
  const three = raw.map(t => ({ do: tidy(t.do, 80), first: tidy(t.first, 140), by: tidy(t.by, 40), why: tidy(t.why, 160), thread: slug(t.thread || t.do), name: tidy(t.name || t.thread || t.do, 60).replace(/-/g, " ").replace(/^./, c => c.toUpperCase()) }));
  for (const t of three) if (!t.do || !t.first || !t.why) stop("Each one needs do, first (a first step) and why.");
  if (new Set(three.map(t => t.thread)).size !== three.length) stop("Two of these are the same thread. Join them or drop one.");
  for (const t of three) { const d = dirs.find(d => d.id === t.thread); t.direction = !!d; if (d) t.name = d.name; }
  const skip = input.skip ? pick(input.skip, SKIPS, "skip") : "";
  if (dirs.length && !three.some(t => t.direction) && !skip) stop(`None of these moves their direction (${dirs.map(d => d.id).join(", ")}). Swap one in, however small, or ask why and give "skip": ${Object.keys(SKIPS).join(", ")}.`);
  return { three, ...(skip && { skip }), ...(input.draft === true && { draft: true }) };
}

// ---- The blind test: the same morning, plain Claude and Trivet, no labels ----
const NEED = 4, MORNINGS = 5;
function tests(log) { const by = new Map(); for (const e of log) { if (e.type === "test") by.set(e.id, { ...e }); if (e.type === "picked" && by.has(e.id)) by.get(e.id).choice = e.choice; } return [...by.values()]; }
function score(log) {
  const done = tests(log).filter(t => t.choice), won = done.filter(t => t.choice === t.trivet).length;
  if (done.length < MORNINGS) return `${done.length} of ${MORNINGS} mornings done. The score stays hidden until all ${MORNINGS} are in, so it can't sway the next pick.`;
  return `Trivet was picked ${won} of ${done.length} times; the plain chat ${done.filter(t => t.choice !== "neither" && t.choice !== t.trivet).length}; neither ${done.filter(t => t.choice === "neither").length}. ` + (won / done.length >= NEED / MORNINGS ? "It passed." : `It needed ${NEED} in ${MORNINGS}. The idea isn't strong enough yet.`);
}

// ---- Files ----
function open(dir) {
  const file = n => path.join(dir, n), need = () => ["settings.json", "log.jsonl", ...PAGES.map(p => p + ".md")].some(n => fs.existsSync(file(n))) || stop(`There's no Trivet folder at ${dir} yet. Run start first.`);
  // Written beside the file, then swapped in, so a crash can't leave half a page.
  const write = (n, text) => { const tmp = file(`.${n}.${process.pid}.tmp`); fs.writeFileSync(tmp, text); try { fs.renameSync(tmp, file(n)); } catch { fs.writeFileSync(file(n), text); fs.rmSync(tmp, { force: true }); } };
  const whole = e => e && typeof e === "object" && isDay(e.on) && e.type && ["three", "items"].every(k => e[k] === undefined || Array.isArray(e[k]) && e[k].every(t => t && typeof t.thread === "string"));
  const box = {
    dir,
    init() {
      fs.mkdirSync(dir, { recursive: true });
      for (const p of PAGES) if (!fs.existsSync(file(p + ".md"))) fs.copyFileSync(path.join(__dirname, "../pages", p + ".md"), file(p + ".md"));
      if (!fs.existsSync(file("settings.json"))) fs.writeFileSync(file("settings.json"), JSON.stringify({ poke: "daily" }, null, 2) + "\n");
    },
    pages() { need(); return Object.fromEntries(PAGES.map(p => [p, fs.existsSync(file(p + ".md")) ? fs.readFileSync(file(p + ".md"), "utf8") : ""])); },
    settings() { try { const s = JSON.parse(fs.readFileSync(file("settings.json"), "utf8")); return { poke: POKES.includes(s.poke) ? s.poke : "daily" }; } catch { return { poke: "daily" }; } },
    set(s) { need(); if (!POKES.includes(s.poke)) stop("poke is daily, weekly or off."); write("settings.json", JSON.stringify({ poke: s.poke }, null, 2) + "\n"); },
    log() {
      if (!fs.existsSync(file("log.jsonl"))) return [];
      return fs.readFileSync(file("log.jsonl"), "utf8").split("\n").flatMap(l => { try { const e = JSON.parse(l); return whole(e) ? [e] : []; } catch { return []; } });   // a damaged line is skipped, the rest still counts
    },
    add(e) {
      need(); const f = file("log.jsonl"), had = fs.existsSync(f) ? fs.readFileSync(f) : "";
      fs.appendFileSync(f, (had.length && had[had.length - 1] !== 10 ? "\n" : "") + JSON.stringify(e) + "\n");            // a line cut short by a crash mustn't swallow this one
    },
    // Changes one line of one page, and keeps the old line so any change can be undone.
    learn({ page, add = "", replace = "", why }, on) {
      const text = tidy(add, 240).replace(/^- /, ""), old = tidy(replace, 300).replace(/^- /, ""), now = box.pages()[page] || (PAGES.includes(page) ? fs.readFileSync(path.join(__dirname, "../pages", page + ".md"), "utf8") : "");
      if (!PAGES.includes(page)) stop(`page is one of ${PAGES.join(", ")}.`);
      if (!text && !old) stop("Give add, replace, or both."); const reason = pick(why, WHYS, "why");
      const eol = now.includes("\r\n") ? "\r\n" : "\n", rows = now.replace(/\s+$/, "").split(/\r?\n/);
      if (old) { const i = rows.findIndex(r => /^- /.test(r) && tidy(r.slice(2), 300) === old); if (i < 0) stop("That line isn't on the page. Read it again and give the whole line."); rows.splice(i, 1, ...(text ? ["- " + text] : [])); }
      else { if (!/^- /.test(rows[rows.length - 1])) rows.push(""); rows.push("- " + text); }
      const next = rows.join(eol) + eol;
      if (page === "direction" && lines(next).length > Math.max(3, lines(now).length)) stop("Direction holds three lines at most. Which one does this replace?");
      write(page + ".md", next); box.add({ on, type: "learned", page, add: text, was: old, why: reason });
    },
    board(today) {
      const log = box.log(), pages = box.pages(), by = picks(log, true), dates = [...by.keys()].filter(d => d <= today).sort(), on = dates[dates.length - 1], now = on && by.get(on);
      const dirs = lines(pages.direction), T = threads(log, today), found = patterns(log, pages, today), slots = ts => ts.reduce((n, t) => n + t.picked.length, 0), rank = t => t.picked.length * 2 + t.said.length;
      const row = t => ({ id: t.id, name: t.name, said: t.said, picked: t.picked, done: t.done });
      const data = { today, on: on || "", three: now ? now.three.map((t, i) => ({ ...t, done: now.done.has(i) })) : [], skip: now && SKIPS[now.skip] || "", draft: !!now && now.draft, poke: poke(log, pages, today, box.settings().poke),
        directions: dirs.map(d => ({ ...row(T.find(t => t.id === d.id) || { said: [], picked: [], done: [] }), id: d.id, name: d.name, text: d.text, state: state(d.id, found, T) })),
        share: { toward: slots(T.filter(t => dirs.some(d => d.id === t.id))), total: slots(T) },
        others: T.filter(t => !dirs.some(d => d.id === t.id)).sort((a, b) => rank(b) - rank(a)).slice(0, 8).map(row),
        pages: { values: lines(pages.values), how: lines(pages["how-i-work"]), later: lines(pages["not-now"]) },
        learned: log.filter(e => e.type === "learned").slice(-6).reverse().map(e => ({ ...e, why: WHYS[e.why] || "" })), window: WINDOW };
      const born = (log.find(e => e.type === "learned") || {}).on; data.learned = data.learned.filter(e => e.on !== born);   // the first day is setting up, not a change
      const html = fs.readFileSync(path.join(__dirname, "board.html"), "utf8").replace("/*DATA*/null", () => JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " "));
      fs.writeFileSync(file("Trivet.html"), html); return file("Trivet.html");
    }
  };
  return box;
}

const HELP = `Stop here. Don't sort, save or pick anything yet.
Say, in your own words and warmly: this sounds heavy, and it doesn't have to be sorted now.
In Canada or the US they can call or text 988 at any hour. Elsewhere, findahelpline.com lists a line near them. If they're in danger right now: 911 or their local emergency number.
Stay with them. Only go back to the list if they ask.`;

function main(cmd, input, today, dir) {
  const box = open(dir), json = () => { try { return JSON.parse(input); } catch { return stop("Send JSON on standard input."); } };
  const say = v => typeof v === "string" ? v : JSON.stringify(v, null, 2);
  switch (cmd) {
    case "init": box.init(); return `Ready: ${dir}`;
    case "check": return C.care(input) ? HELP : "Fine to go on.";                      // reads what was said, saves nothing
    case "read": { const p = box.pages(), s = box.settings(), by = picks(box.log()), last = [...by.keys()].sort().pop(); return Object.values(p).join("\n") + "\n" + say({ today, poke: s.poke, last: last ? { on: last, three: by.get(last).three.map((t, i) => ({ at: i + 1, do: t.do, thread: t.thread, done: by.get(last).done.has(i) })) } : null, threads: threads(box.log(), today).map(t => t.id) }); }
    case "said": box.pages(); { const items = checkSaid(json().items); box.add({ on: today, type: "said", items }); return `Saved ${items.length} names, not the words.`; }
    case "three": { const t = checkThree(json(), box.pages()); box.add({ on: today, type: "three", ...t }); return say(t); }
    case "done": { const { at, done = true, on } = json(), by = picks(box.log()), day = on || [...by.keys()].filter(d => d <= today).sort().pop(), list = by.get(day); if (!list || !Number.isInteger(at) || at < 1 || at > list.three.length) stop("Give at: 1, 2 or 3, for a list that exists."); box.add({ on: day, type: "done", at: at - 1, done: done !== false }); return `${list.three[at - 1].do}: ${done === false ? "not done" : "done"}.`; }
    case "poke": { const log = box.log(), p = poke(log, box.pages(), today, box.settings().poke); if (!p) return "Nothing to point out today. Say nothing about it."; if (!log.some(e => e.type === "poked" && e.on === today)) box.add({ on: today, type: "poked", pattern: p.id }); return say(p); }
    case "patterns": return say(patterns(box.log(), box.pages(), today));
    case "blind": {
      const v = json(), side = x => { const a = (Array.isArray(x) ? x : []).slice(0, 3).map(t => ({ do: tidy(t && t.do, 80), first: tidy(t && t.first, 140), why: tidy(t && t.why, 160) })).filter(t => t.do); return a.length ? a : stop("Give plain and trivet, each a list of {do, first, why}."); };
      box.pages(); if (tests(box.log()).some(t => !t.choice)) stop("The last one has no pick yet. Save it with picked first.");
      const plain = side(v.plain), mine = side(v.trivet), first = require("node:crypto").randomInt(2) === 0, show = a => a.map((t, i) => `${i + 1}. ${t.do}\n   First: ${t.first}\n   Why: ${t.why}`).join("\n");
      box.add({ on: today, type: "test", id: tests(box.log()).length + 1, trivet: first ? "A" : "B" });                 // the lists aren't kept, only which letter was which
      return `A\n${show(first ? mine : plain)}\n\nB\n${show(first ? plain : mine)}`;
    }
    case "picked": { const { choice } = json(), t = tests(box.log()).find(t => !t.choice); if (!t) stop("There's no comparison waiting."); if (!["A", "B", "neither"].includes(choice)) stop("choice is A, B or neither."); box.add({ on: today, type: "picked", id: t.id, choice }); return score(box.log()); }
    case "score": return score(box.log());
    case "answer": { const { pattern, answer } = json(); if (!box.log().some(e => e.type === "poked" && e.pattern === pattern)) stop("Give pattern, the id that poke returned."); pick(answer, ANSWERS, "answer"); box.add({ on: today, type: "answer", pattern, answer }); return `Noted. It won't come up again for ${REST} days.`; }
    case "learn": box.learn(json(), today); return "Changed. The old line is kept in log.jsonl.";
    case "set": box.set(json()); return "Set.";
    case "board": return box.board(today);
    default: return stop("Use one of: init, check, read, said, three, done, poke, patterns, answer, learn, set, board, blind, picked, score.");
  }
}

module.exports = { main, open, lines, slug, threads, patterns, state, poke, checkThree, checkSaid, tests, score };
if (require.main === module) {
  const cmd = process.argv[2], reads = ["check", "said", "three", "done", "answer", "learn", "set", "blind", "picked"].includes(cmd);
  const today = isDay(process.env.TRIVET_TODAY) ? process.env.TRIVET_TODAY : C.dayKey(new Date());
  const home = (process.env.TRIVET_HOME || path.join(os.homedir(), "Trivet")).replace(/^~(?=$|[\\/])/, () => os.homedir());
  try { if (!path.isAbsolute(home)) stop("TRIVET_HOME needs the full path of a folder."); console.log(main(cmd, reads ? fs.readFileSync(0, "utf8") : "", today, home)); }
  catch (e) { console.error(e.plain ? e.message : "Trivet couldn't do that: " + e.message); process.exitCode = 1; }
}
