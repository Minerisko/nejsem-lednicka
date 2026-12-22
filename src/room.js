// Průběh hry. Běží jen u hostitele; ostatní dostávají přes view() to, co smí vědět.
import { THINGS, QUESTIONS, Q_BY_ID, print, truth } from "./data.js";

export const MAX = 8;
export const PER_ROUND = 5;
export const POINTS = {
  open: [150, 130, 110, 90, 70], // odhalení podle toho, kolik otázek už padlo
  miss: -40,   // špatné obvinění
  bluff: 30,   // někdo tě obvinil špatně
  truth: 20, lie: -20, // stání na správné / špatné straně, nerozhodnost = lež
  hide: 15,    // za každou otázku, kterou přežiješ v krabici
  survive: 40, // neodhalen do konce kola
};
const T = { intro: 25, hunt: 20, last: 30, reveal: 60 };
const NAMES = ["Bedna", "Kartonka", "Šuplík", "Krabička", "Vlnitka", "Balíček", "Zásilka"];

const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
const shuffle = (a, rnd) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
/** Jak otázka rozdělí věci na stole: [ano, ne, sporné] */
export const split = (qid, board) => {
  const n = [0, 0, 0];
  for (const t of board) { const v = truth(qid, t); n[v === null ? 2 : v ? 0 : 1]++; }
  return n;
};
export function usable(board, used = []) {
  return QUESTIONS.filter((q) => {
    if (used.includes(q.id)) return false;
    const [y, n, m] = split(q.id, board);
    return y >= 2 && n >= 2 && m <= Math.ceil(board.length / 4);
  }).map((q) => q.id);
}

export class Room {
  constructor({ saved, onChange, rnd = Math.random, now = Date.now } = {}) {
    this.rnd = rnd; this.now = now; this.onChange = onChange || (() => {});
    this.s = saved || { phase: "lobby", rounds: 3, time: 20, players: [], round: 0, used: [], seen: [], nextId: 1, r: null, deadline: 0, feed: [], fid: 0 };
    if (saved) for (const p of this.s.players) if (!p.bot) p.on = false;
  }

  // ---- hráči ----
  player(id) { return this.s.players.find((p) => p.id === id); }
  join(name, token) {
    const s = this.s;
    name = String(name ?? "").replace(/\s+/g, " ").trim().slice(0, 14) || "Bezejmenný";
    let p = s.players.find((p) => p.token === token && !p.bot);
    if (p) { p.on = true; return p; }
    if (s.players.length >= MAX) {
      const bot = s.players.findLast((p) => p.bot);
      if (!bot || s.phase !== "lobby") return { error: "Místnost je plná, vejde se 8 hráčů." };
      this.remove(bot.id);
    }
    const base = name;
    for (let i = 2; s.players.some((p) => p.name === name); i++) name = `${base.slice(0, 11)} ${i}`;
    p = this.add({ name, token, bot: false });
    if (s.phase !== "lobby") this.say(`${name} dorazil(a) a naskočí v dalším kole.`);
    return p;
  }
  add(o) {
    const s = this.s, used = s.players.map((p) => p.color);
    const p = { id: "p" + s.nextId++, color: [0, 1, 2, 3, 4, 5, 6, 7].find((c) => !used.includes(c)), score: 0, on: true, ...o };
    s.players.push(p);
    return p;
  }
  addBot() {
    const s = this.s;
    if (s.phase !== "lobby" || s.players.length >= MAX) return;
    const name = NAMES.find((n) => !s.players.some((p) => p.name === n)) || "Bot";
    this.add({ name, bot: true, token: null });
    this.changed();
  }
  remove(id) {
    const s = this.s, r = s.r;
    s.players = s.players.filter((p) => p.id !== id);
    if (r) { delete r.secret[id]; if (r.picker === id && !r.next) r.next = pick(r.offer, this.rnd) ?? null; }
    this.changed();
  }
  offline(id) {
    const p = this.player(id);
    if (!p || !p.on) return;
    if (this.s.phase === "lobby") return this.remove(id);
    p.on = false;
    this.changed();
  }
  say(text, extra = {}) { this.s.feed = [...this.s.feed, { id: ++this.s.fid, text, ...extra }].slice(-6); }
  changed() { this.onChange(this.view()); }

  // ---- fáze ----
  settings(o) {
    if (this.s.phase !== "lobby") return;
    if ([1, 3, 5].includes(o.rounds)) this.s.rounds = o.rounds;
    if ([12, 20, 35].includes(o.time)) this.s.time = o.time;
    this.changed();
  }
  start() {
    const s = this.s;
    if (!["lobby", "end"].includes(s.phase) || s.players.length < 2) return;
    s.round = 0; s.used = []; s.seen = []; s.feed = [];
    for (const p of s.players) { p.score = 0; delete p.stats; }
    this.startRound();
  }
  toLobby() {
    this.s.phase = "lobby"; this.s.r = null; this.s.round = 0; this.s.feed = [];
    this.s.players = this.s.players.filter((p) => p.on);
    for (const p of this.s.players) p.score = 0;
    this.changed();
  }
  startRound() {
    const s = this.s, n = s.players.length <= 5 ? 12 : 16;
    s.round++;
    // Nejlepší z několika zamíchání: dost otázek, které věci opravdu rozdělí, a co nejmíň opakování.
    let best = null;
    for (let i = 0; i < 40; i++) {
      const fresh = shuffle(THINGS.filter((t) => !s.seen.includes(t.id)), this.rnd);
      const old = shuffle(THINGS.filter((t) => s.seen.includes(t.id)), this.rnd);
      const prints = new Set();
      const unique = [...fresh, ...old].filter((t) => !prints.has(print[t.id]) && prints.add(print[t.id]));
      const board = shuffle(unique.slice(0, n), this.rnd).map((t) => t.id);
      const count = usable(board, s.used).length;
      if (!best || count > best.count) best = { board, count };
      if (count >= PER_ROUND * 3 + 2) break;
    }
    const { board } = best, secrets = shuffle(board, this.rnd);
    if (usable(board, s.used).length < PER_ROUND * 2) s.used = [];
    s.seen = [...s.seen, ...board].slice(-(THINGS.length - 24));
    s.r = {
      board, secret: Object.fromEntries(s.players.map((p, i) => [p.id, secrets[i]])),
      opened: {}, log: [], ans: {}, tried: [], ready: [], cur: null, offer: [], picker: null, next: null,
      pts: Object.fromEntries(s.players.map((p) => [p.id, { truth: 0, hide: 0, hunt: 0, bluff: 0 }])), bots: {},
    };
    this.hunt();
  }
  active() { return this.s.players.filter((p) => this.s.r.secret[p.id]); }
  hidden() { return this.active().filter((p) => !this.s.r.opened[p.id]); }
  humans() { return this.active().filter((p) => !p.bot && p.on); }
  setPhase(phase, secs) { this.s.phase = phase; this.s.deadline = this.now() + secs * 1000; this.s.r.ready = []; }

  hunt() {
    const s = this.s, r = s.r, asked = r.log.length;
    r.cur = null; r.next = null; r.offer = []; r.picker = null;
    if (asked < PER_ROUND) {
      // Přednost mají otázky, které věci rozdělí zhruba napůl. Prozradí nejvíc.
      const even = (q) => { const [y, n] = split(q, r.board); return Math.min(y, n); };
      const can = shuffle(usable(r.board, s.used), this.rnd).sort((a, b) => even(b) - even(a));
      r.offer = this.choose(can);
      const who = this.active().filter((p) => p.on);
      r.picker = who.length ? who[(asked + s.round - 1) % who.length].id : null;
    }
    this.setPhase("hunt", asked === 0 ? T.intro : r.offer.length ? T.hunt : T.last);
    this.planBots();
    this.changed();
  }
  /** Tři různorodé otázky: z jedné rodiny nejvýš jedna v nabídce a dvě za kolo, pokud to jde. */
  choose(sorted) {
    const fam = (q) => Q_BY_ID[q].family, asked = this.s.r.log.map((l) => fam(l.q)), offer = [];
    const top = shuffle(sorted.slice(0, 9), this.rnd);
    for (const limit of [1, 2, 99]) for (const q of [...top, ...sorted]) {
      if (offer.length === 3) return offer;
      if (offer.includes(q) || asked.filter((f) => f === fam(q)).length >= limit) continue;
      if (limit < 99 && offer.some((o) => fam(o) === fam(q))) continue;
      offer.push(q);
    }
    return offer;
  }
  ask() {
    const s = this.s, r = s.r;
    r.cur = r.next || pick(r.offer, this.rnd);
    s.used.push(r.cur);
    r.ans = {}; r.offer = []; r.picker = null;
    this.setPhase("answer", s.time);
    this.planBots();
    this.changed();
  }
  closeAnswers() {
    const r = this.s.r, ans = {};
    let lies = 0, stood = 0;
    for (const p of this.hidden()) {
      const a = r.ans[p.id] ?? null, t = truth(r.cur, r.secret[p.id]), ok = a !== null && (t === null || t === a);
      ans[p.id] = a;
      if (a !== null) { stood++; if (!ok) lies++; }
      r.pts[p.id].truth += ok ? POINTS.truth : POINTS.lie;
      r.pts[p.id].hide += POINTS.hide;
    }
    // Počet falešných tvrzení se hlásí až od čtyř krabic, ve třech by prozradil moc.
    r.log.push({ q: r.cur, ans, lies: stood >= 4 ? lies : null });
    r.ans = {};
    this.hunt();
  }
  reveal() {
    const s = this.s, r = s.r;
    const k = s.round === s.rounds ? 2 : 1;
    for (const p of this.hidden()) r.pts[p.id].hide += POINTS.survive;
    for (const p of this.active()) {
      const o = r.pts[p.id];
      // Body za obvinění už se připsaly hned, zbytek se tajil do teď.
      p.score += (o.truth + o.hide) * k;
      o.total = (o.truth + o.hide + o.hunt + o.bluff) * k;
    }
    r.done = true;
    this.setPhase("reveal", T.reveal);
    this.changed();
  }
  advance() {
    if (this.s.round >= this.s.rounds) { this.s.phase = "end"; this.changed(); }
    else this.startRound();
  }

  // ---- akce hráčů ----
  act(id, m) {
    const s = this.s, r = s.r, p = this.player(id);
    if (!p || !r || !m) return;
    const inGame = !!r.secret[id];
    if (m.a === "stand" && s.phase === "answer" && inGame && !r.opened[id] && typeof m.v === "boolean") {
      if (r.ans[id] === m.v) return;
      r.ans[id] = m.v;
      const left = this.hidden().filter((p) => (p.on || p.bot) && r.ans[p.id] === undefined).length;
      if (!left) s.deadline = Math.min(s.deadline, this.now() + 3000);
    } else if (m.a === "pick" && s.phase === "hunt" && r.picker === id && !r.next && r.offer.includes(m.q)) {
      r.next = m.q;
    } else if (m.a === "open") {
      if (!this.accuse(id, m.who, m.thing)) return;
    } else if (m.a === "ready" && ["hunt", "reveal"].includes(s.phase) && inGame && !r.ready.includes(id)) {
      r.ready.push(id);
    } else return;
    this.changed();
  }
  accuse(id, who, thing) {
    const s = this.s, r = s.r, step = r.log.length;
    if (!["hunt", "answer"].includes(s.phase) || !step || id === who || !r.secret[id] || !r.secret[who] || r.opened[who]) return false;
    if (!r.board.includes(thing) || thing === r.secret[id] || Object.values(r.opened).some((o) => o.thing === thing)) return false;
    const key = `${step}|${id}|${who}`;
    if (r.tried.includes(key)) return false;
    r.tried.push(key);
    const k = s.round === s.rounds ? 2 : 1, a = this.player(id), b = this.player(who), tn = THINGS.find((t) => t.id === thing).name;
    if (r.secret[who] === thing) {
      const pts = POINTS.open[Math.min(step, PER_ROUND) - 1];
      r.pts[id].hunt += pts; a.score += pts * k;
      r.opened[who] = { by: id, thing };
      delete r.ans[who];
      this.say(`${a.name} otevírá krabici: ${b.name} je ${tn}!`, { kind: "hit", by: id, who, pts: pts * k });
      if (this.hidden().length <= 1) s.deadline = Math.min(s.deadline, this.now() + 2500), (r.finish = true);
    } else {
      r.pts[id].hunt += POINTS.miss; a.score += POINTS.miss * k;
      r.pts[who].bluff += POINTS.bluff; b.score += POINTS.bluff * k;
      this.say(`${a.name} se sekl(a). ${b.name} není ${tn}.`, { kind: "miss", by: id, who, pts: POINTS.miss * k });
    }
    return true;
  }

  // ---- čas ----
  tick() {
    const s = this.s, r = s.r, now = this.now();
    if (!r || !["hunt", "answer", "reveal"].includes(s.phase)) return;
    if (s.phase !== "reveal") this.runBots(now);
    const humans = this.humans(), all = humans.length > 0 && humans.every((p) => r.ready.includes(p.id));
    if (s.phase === "hunt" && !r.finish && all && (!r.offer.length || r.next)) s.deadline = Math.min(s.deadline, now);
    if (s.phase === "reveal" && all) s.deadline = Math.min(s.deadline, now);
    if (now < s.deadline) return;
    if (s.phase === "reveal") return this.advance();
    if (r.finish) return this.reveal();
    if (s.phase === "answer") return this.closeAnswers();
    if (r.offer.length) return this.ask();
    this.reveal();
  }

  // ---- boti ----
  planBots() {
    const s = this.s, r = s.r, now = this.now(), rnd = this.rnd;
    r.bots = {};
    for (const p of this.active()) {
      if (!p.bot) continue;
      const b = (r.bots[p.id] = {});
      if (s.phase === "answer" && !r.opened[p.id]) {
        const t = truth(r.cur, r.secret[p.id]);
        b.at = now + 1500 + rnd() * Math.min(8, s.time * 0.5) * 1000;
        b.v = t === null ? rnd() < 0.5 : rnd() < 0.13 ? !t : t; // někdy lže, někdy neví
      }
      if (s.phase === "hunt") {
        if (r.picker === p.id) b.pick = now + 3000 + rnd() * 4000;
        if (r.log.length) b.open = now + 7000 + rnd() * 11000;
      }
    }
  }
  runBots(now) {
    const r = this.s.r;
    for (const [id, b] of Object.entries(r.bots)) {
      if (b.at && now >= b.at) { b.at = 0; this.act(id, { a: "stand", v: b.v }); }
      if (b.pick && now >= b.pick) { b.pick = 0; this.act(id, { a: "pick", q: pick(r.offer, this.rnd) }); }
      if (b.open && now >= b.open) { b.open = 0; const g = this.guess(id); if (g) this.act(id, { a: "open", ...g }); }
    }
  }
  /** Bot ví jen to, co ostatní: tvrzení soupeřů, svou věc a otevřené krabice. */
  guess(id) {
    const r = this.s.r;
    let best = null;
    const gone = Object.values(r.opened).map((o) => o.thing);
    for (const p of this.hidden()) {
      if (p.id === id) continue;
      const w = r.board.filter((t) => t !== r.secret[id] && !gone.includes(t)).map((t) => {
        let v = 1;
        for (const l of r.log) {
          const a = l.ans[p.id];
          if (a === null || a === undefined) continue;
          const tr = truth(l.q, t);
          v *= tr === null ? 0.5 : tr === a ? 0.87 : 0.13;
        }
        return [t, v * (0.75 + this.rnd() * 0.5)];
      });
      const sum = w.reduce((x, [, v]) => x + v, 0), [thing, v] = w.reduce((x, y) => (y[1] > x[1] ? y : x));
      if (!best || v / sum > best.p) best = { who: p.id, thing, p: v / sum };
    }
    return best && best.p > 0.42 ? { who: best.who, thing: best.thing } : null;
  }

  // ---- co kdo vidí ----
  view(id) {
    const s = this.s, r = s.r;
    const v = {
      phase: s.phase, rounds: s.rounds, time: s.time, round: s.round, feed: s.feed, me: id,
      left: Math.max(0, s.deadline - this.now()),
      players: s.players.map(({ id, name, color, bot, on, score }) => ({ id, name, color, bot, on, score })),
    };
    if (r && s.phase !== "lobby") {
      const { board, opened, log, ans, cur, offer, picker, next, ready } = r, step = log.length;
      Object.assign(v, { board, opened, log, ans, cur, offer: offer.length > 0, picker, next: !!next, ready, step,
        mine: r.secret[id] ?? null, playing: Object.keys(r.secret), worth: step ? POINTS.open[Math.min(step, PER_ROUND) - 1] : 0,
        tried: r.tried.filter((t) => t.startsWith(`${step}|${id}|`)).map((t) => t.split("|")[2]) });
      if (picker === id && !next) v.choices = offer;
      if (r.done) { v.secret = r.secret; v.pts = r.pts; }
    }
    return v;
  }
}
