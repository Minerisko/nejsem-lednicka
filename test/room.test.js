import test from "node:test";
import assert from "node:assert/strict";
import { THINGS, QUESTIONS, truth } from "../src/data.js";
import { Room, usable, PER_ROUND, POINTS } from "../src/room.js";

function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
function setup(n, bots = 0, seed = 1) {
  let t = 0;
  const room = new Room({ rnd: rng(seed), now: () => t });
  const ids = Array.from({ length: n }, (_, i) => room.join("H" + i, "t" + i).id);
  for (let i = 0; i < bots; i++) room.addBot();
  return { room, ids, go: (ms) => { for (let e = t + ms; t < e; ) { t += 200; room.tick(); } } };
}

test("data: věci mají jedinečná jména a otázky dávají smysl", () => {
  assert.equal(new Set(THINGS.map((t) => t.name)).size, THINGS.length);
  for (const q of QUESTIONS) {
    const n = [0, 0, 0];
    for (const t of THINGS) n[[true, false, null].indexOf(truth(q.id, t.id))]++;
    assert.ok(n[0] >= 2 && n[1] >= 2, q.id + n);
  }
  // Značky u věcí musí mířit na existující otázky se seznamem a neodporovat si.
  const lists = QUESTIONS.filter((q) => q.test.list).map((q) => q.id);
  for (const t of THINGS) for (const tag of t.tags) {
    assert.ok(lists.includes(tag.replace("?", "")), `${t.id}: ${tag}`);
    assert.ok(tag[0] !== "?" || !t.tags.includes(tag.slice(1)), `${t.id}: ${tag} dvakrát`);
  }
  assert.equal(new Set(THINGS.map((t) => t.id)).size, THINGS.length);
  assert.equal(truth("srst", "vlk"), true);
  assert.equal(truth("eiffelovka", "eiffel"), null);
  assert.equal(truth("mladata", "zralok"), true);
  assert.equal(truth("pyramidy", "bumerang"), true);
});

test("každé kolo má dost otázek", () => {
  for (let seed = 1; seed < 300; seed++) for (const n of [2, 8]) {
    const { room } = setup(n, 0, seed);
    room.settings({ rounds: 5 }); room.start();
    for (let k = 0; k < 5; k++) {
      const u = usable(room.s.r.board, room.s.used);
      assert.ok(u.length >= PER_ROUND + 2, `${u.length}`);
      room.s.used.push(...u.slice(0, 5));
      if (k < 4) room.startRound();
    }
  }
});

test("celá hra s boty doběhne a součet bodů sedí", () => {
  for (let seed = 1; seed < 60; seed++) {
    const { room, go } = setup(1, 1 + (seed % 7), seed);
    room.start();
    const sum = {};
    let last = 0;
    for (let i = 0; i < 6000 && room.s.phase !== "end"; i++) {
      go(200);
      if (room.s.phase === "reveal" && room.s.round !== last) {
        last = room.s.round;
        for (const [id, o] of Object.entries(room.s.r.pts)) sum[id] = (sum[id] || 0) + o.total;
      }
    }
    assert.equal(room.s.phase, "end");
    for (const p of room.s.players) assert.equal(p.score, sum[p.id]);
  }
});

test("pohled hráče neprozradí cizí věc", () => {
  const { room, ids } = setup(4);
  room.start();
  const v = room.view(ids[0]);
  assert.equal(v.mine, room.s.r.secret[ids[0]]);
  assert.ok(!("secret" in v) && !("pts" in v) && !JSON.stringify(v).includes("token"));
  assert.ok(!JSON.stringify(v.players).includes("t1"));
});

test("obvinění: trefa, omyl a jen jeden pokus na otázku", () => {
  const { room, ids: [a, b, c] } = setup(4);
  room.start();
  const r = room.s.r;
  assert.equal(room.accuse(a, b, r.secret[b]), false, "před první otázkou se neotvírá");
  room.ask();
  for (const p of room.s.players) room.act(p.id, { a: "stand", v: truth(r.cur, r.secret[p.id]) ?? true });
  room.closeAnswers();
  assert.equal(r.log[0].lies, 0);
  assert.equal(r.pts[a].truth, POINTS.truth);
  const wrong = r.board.find((t) => !Object.values(r.secret).includes(t));
  room.act(a, { a: "open", who: b, thing: wrong });
  assert.equal(room.player(a).score, POINTS.miss);
  assert.equal(room.player(b).score, POINTS.bluff);
  room.act(a, { a: "open", who: b, thing: r.secret[b] });
  assert.equal(r.opened[b], undefined);
  room.act(c, { a: "open", who: b, thing: r.secret[b] });
  assert.equal(r.opened[b].by, c);
  assert.equal(room.player(c).score, POINTS.open[0]);
});

test("odchod hráčů hru nezasekne a návrat vrátí body", () => {
  const { room, ids, go } = setup(3);
  room.start();
  room.player(ids[1]).score = 77;
  room.offline(ids[1]);
  assert.equal(room.join("X", "t1").score, 77);
  room.offline(ids[0]); room.offline(ids[1]); room.remove(ids[2]);
  go(20 * 60e3);
  assert.equal(room.s.phase, "end");
});
