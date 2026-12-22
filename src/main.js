import { BY_ID, Q_BY_ID, truth } from "./data.js";
import { POINTS, PER_ROUND, MAX } from "./room.js";
import { host, join, savedHost, cleanCode } from "./net.js";
import { box, icon, COLORS } from "./art.js";
import { play, soundOn, toggleSound } from "./sound.js";

const $ = (s, el = document) => el.querySelector(s);
const app = $("#app"), statusEl = $("#status");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pl = (n, a, b, c) => `${n} ${n === 1 ? a : n >= 2 && n <= 4 ? b : c}`;
const sign = (n) => (n > 0 ? "+" + n : n < 0 ? "−" + -n : "0");

let net = null, v = null, code = "", deadline = 0, error = "", screen = "";
let target = null, accusing = false, crossed = {}, roundKey = "", lastFeed = 0, lastPhase = "", lastTick = 0;

const on = {
  view(view) { v = view; deadline = performance.now() + v.left; error = ""; update(); },
  code(c) { code = c; if (v) update(); },
  status(t) { statusEl.textContent = t; statusEl.hidden = !t; },
  error(t) { net?.leave?.(); net = null; v = null; error = t; on.status(""); home(); },
};
const myName = () => {
  const n = $("#name")?.value.trim() || "";
  localStorage.setItem("lednicka-jmeno", n);
  return n;
};
const me = () => v.players.find((p) => p.id === v.me);
const P = (id) => v.players.find((p) => p.id === id);
const send = (m) => net.act(m);
const num = (n) => String(n).replace("-", "−");
const set = (el, html) => { if (el && el._h !== html) { el._h = html; el.innerHTML = html; } };

// ---------- úvod ----------
function home() {
  screen = "home";
  const inv = cleanCode(location.hash.slice(1));
  const name = localStorage.getItem("lednicka-jmeno") || "";
  app.className = "home";
  app.innerHTML = `<main class="door">
    <div class="handle"></div>
    <h1><span>Nejsem</span> <span>lednička!</span></h1>
    <p class="lead">Každý sedí v krabici a je potají nějaká věc. Otázky vás rozhánějí na ANO a NE a všichni koukají, kam jdeš.</p>
    ${error ? `<p class="error" role="alert">${esc(error)}</p>` : ""}
    <label class="field">Přezdívka<input id="name" maxlength="14" autocomplete="nickname" value="${esc(name)}"></label>
    ${inv.length === 4 ? `<button class="btn big" data-act="join">Vlézt do místnosti ${inv}</button><button class="btn plain" data-act="host">Založit vlastní místnost</button>`
      : `<button class="btn big" data-act="host">Založit místnost</button>
    <form class="joinrow" id="joinform"><label class="field">Kód od kámoše<input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button class="btn">Připojit se</button></form>`}
    <button class="btn plain" data-act="solo">Zkusit sám s boty</button>
    <section class="rules"><h2>Jak se hraje</h2><ol>
      <li><b>Dostaneš tajnou věc.</b> Třeba žirafu nebo mikrovlnku. Soupeři vidí jen seznam věcí, které jsou ve hře.</li>
      <li><b>Přijde otázka,</b> třeba „Existovalo to už za Karla IV.?“. Stoupni si na ANO, nebo NE podle své věci. Pravda je za ${sign(POINTS.truth)}, lež nebo neznalost za ${sign(POINTS.lie)}, ale to se ukáže až na konci kola.</li>
      <li><b>Odhal ostatní.</b> Kdo první otevře něčí krabici správně, bere až ${POINTS.open[0]} bodů. Vedle je za ${sign(POINTS.miss)} a dotyčný dostane ${sign(POINTS.bluff)}.</li>
      <li><b>Zůstaň schovaný.</b> Za každou přežitou otázku máš ${sign(POINTS.hide)}, za celé kolo ještě ${sign(POINTS.survive)}. Poslední kolo je za dvojnásobek.</li>
    </ol></section>
  </main>`;
}

const start = (saved) => {
  error = "";
  net = host(saved ? saved.name : myName() || "Hostitel", on, saved);
  if (!saved) on.status("");
};
function leave() {
  net?.leave(); net = null; v = null; code = "";
  history.replaceState(null, "", location.pathname + location.search);
  home();
}

// ---------- lobby ----------
const link = () => (location.protocol === "file:" ? "" : location.origin + location.pathname + location.search + "#" + code);
function lobby() {
  if (screen !== "lobby") { screen = "lobby"; app.className = "home"; app.innerHTML = `<main class="door"><div class="handle"></div><div id="lob"></div></main>`; }
  const h = v.host, c = v.host ? code : cleanCode(location.hash.slice(1));
  const opt = (key, val, text) => `<button class="opt${v[key] === val ? " on" : ""}" data-act="set" data-k="${key}" data-v="${val}" aria-pressed="${v[key] === val}" ${h ? "" : "disabled"}>${text}</button>`;
  set($("#lob"), `<h2 class="codehead">Kód místnosti</h2>
    <div class="magnets" aria-label="${c}">${(c || "····").split("").map((l) => `<b aria-hidden="true">${l}</b>`).join("")}</div>
    ${c && link() ? `<button class="btn" data-act="copy">Zkopírovat odkaz pro kámoše</button>` : ""}
    <ul class="crew">${v.players.map((p) => `<li>${box(p.color)}<span>${esc(p.name)}${p.id === v.me ? " (ty)" : ""}</span>${h && p.id !== v.me ? `<button class="x" data-act="kick" data-id="${p.id}" aria-label="Odebrat ${esc(p.name)}">×</button>` : ""}</li>`).join("")}
    ${h && v.players.length < MAX ? `<li><button class="addbot" data-act="bot">+ bot</button></li>` : ""}</ul>
    <div class="setrow"><span>Kola</span>${opt("rounds", 1, "1")}${opt("rounds", 3, "3")}${opt("rounds", 5, "5")}</div>
    <div class="setrow"><span>Čas na odpověď</span>${opt("time", 12, "12 s")}${opt("time", 20, "20 s")}${opt("time", 35, "35 s")}</div>
    ${h ? `<button class="btn big" data-act="start" ${v.players.length < 2 ? "disabled" : ""}>Začít hru</button><p class="hint">${v.players.length < 2 ? "Počkej na kámoše, nebo přidej boty." : v.players.length < 4 ? "Nejlepší je to od čtyř krabic. Klidně doplň boty." : "Nech tohle okno otevřené, hra běží u tebe."}</p>` : `<p class="hint">Čeká se, až hostitel začne.</p>`}
    <button class="btn plain" data-act="leave">Odejít</button>`);
}

// ---------- hra ----------
function gameShell() {
  screen = "game";
  app.className = "game";
  app.innerHTML = `<header id="top"></header>
  <section class="left"><div id="ask"></div><div id="stage"><button class="side yes" data-act="stand" data-v="1"><b>ANO</b></button><button class="side no" data-act="stand" data-v="0"><b>NE</b></button><div class="step"></div><div id="boxes"></div><div id="toast" role="status"></div></div><div id="under"></div></section>
  <section class="right door"><div id="tabs"></div><div id="said"></div><div id="grid"></div><div id="foot"></div></section>`;
}
const qText = (id) => esc(Q_BY_ID[id].text);

function game() {
  if (screen !== "game") gameShell();
  const key = v.round + v.board.join();
  if (key !== roundKey) { roundKey = key; crossed = {}; target = null; accusing = false; }
  const meP = me(), playing = v.playing.includes(v.me), openMe = v.opened[v.me];
  const foes = v.players.filter((p) => p.id !== v.me && v.playing.includes(p.id));
  if (!target || !foes.some((p) => p.id === target) || v.opened[target]) { const next = foes.find((p) => !v.opened[p.id])?.id ?? foes[0]?.id ?? null; if (next !== target) { target = next; accusing = false; } }

  set($("#top"), `<span class="rnd">${v.round === v.rounds ? "Poslední kolo, body ×2" : `Kolo ${v.round} z ${v.rounds}`}</span><span class="dots" aria-label="Otázka ${Math.min(v.step + (v.phase === "answer"), PER_ROUND)} z ${PER_ROUND}">${Array.from({ length: PER_ROUND }, (_, i) => `<i class="${i < v.step ? "done" : i === v.step && v.phase === "answer" ? "now" : ""}"></i>`).join("")}</span><span class="score">${num(meP.score)} b.</span><button class="ico" data-act="sound" aria-label="Zvuk">${soundOn() ? "🔊" : "🔇"}</button><button class="ico" data-act="quit" aria-label="Odejít ze hry">✕</button><div class="bar"><i id="bar"></i></div>`);

  // karta s otázkou
  const last = v.log.at(-1), stand = v.ans[v.me];
  let ask = "";
  if (v.phase === "answer") {
    ask = `<h2>${qText(v.cur)}</h2><p>${!playing ? "Díváš se. Od dalšího kola hraješ." : openMe ? "Tebe už odhalili. Lov dál ostatní." : stand === undefined ? "Stoupni si na ANO, nebo NE." : `Tvrdíš ${stand ? "ANO" : "NE"}. Ještě to můžeš změnit, ale všichni to uvidí.`}</p>`;
  } else {
    const lies = last && last.lies !== null ? (last.lies ? `<b class="lies">${pl(last.lies, "krabice stála", "krabice stály", "krabic stálo")} špatně.</b> ` : `<b class="lies ok">Nikdo nekecal.</b> `) : "";
    if (v.choices) ask = `<h2>Vyber další otázku</h2><div class="choices">${v.choices.map((q) => `<button class="note" data-act="pick" data-q="${q}">${qText(q)}</button>`).join("")}</div>${lies ? `<p>${lies}</p>` : ""}`;
    else if (!v.step) ask = `<h2>Zapamatuj si, co jsi</h2><p>${v.next ? "Otázka je vybraná, za chvíli to začne." : `První otázku vybírá ${esc(P(v.picker)?.name ?? "náhoda")}.`}</p>`;
    else if (v.offer) ask = `<h2>Kdo je kdo?</h2><p>${lies}${v.next ? "Další otázka je vybraná." : `Další otázku vybírá ${esc(P(v.picker)?.name ?? "náhoda")}.`}</p>`;
    else ask = `<h2>Poslední šance někoho odhalit!</h2><p>${lies}Pak se krabice otevřou.</p>`;
  }
  set($("#ask"), ask);
  stage();

  const canReady = v.phase === "hunt" && playing && !v.choices;
  set($("#under"), `<div class="mine">${v.mine ? `${icon(v.mine)}<span>${openMe ? "Byl(a) jsi" : "Jsi"} <b>${BY_ID[v.mine].name}</b>${openMe ? `, odhalil(a) tě ${esc(P(openMe.by)?.name ?? "někdo")}` : ""}</span>` : "<span>Čekáš na další kolo</span>"}</div>${canReady ? `<button class="btn" data-act="ready" ${v.ready.includes(v.me) ? "disabled" : ""}>${v.ready.includes(v.me) ? "Čeká se na ostatní" : v.step ? "Už nelovím, dál" : "Jsem připravený(á)"}</button>` : ""}`);
  notebook(foes, playing);
}

function notebook(foes, playing) {
  set($("#tabs"), foes.map((p) => `<button class="tab${p.id === target ? " on" : ""}${v.opened[p.id] ? " out" : ""}" style="--c:${COLORS[p.color]}" data-act="target" data-id="${p.id}">${box(p.color, v.opened[p.id]?.thing)}<span>${esc(p.name)}</span></button>`).join(""));
  const t = target && P(target), op = t && v.opened[target];
  const said = t ? v.log.filter((l) => target in l.ans).map((l) => { const a = l.ans[target]; return `<li class="${a === null ? "nic" : a ? "ano" : "ne"}"><b>${a === null ? "?" : a ? "ANO" : "NE"}</b> ${esc(Q_BY_ID[l.q].short)}</li>`; }).join("") : "";
  set($("#said"), !t ? "" : op ? `<p><b>${esc(t.name)}</b> je ${BY_ID[op.thing].name}. Hotovo.</p>` : said ? `<p>${esc(t.name)} o sobě tvrdí:</p><ul>${said}</ul>` : `<p>Až padne první otázka, uvidíš tady, co o sobě ${esc(t.name)} tvrdí.</p>`);
  const known = Object.fromEntries(Object.entries(v.opened).map(([id, o]) => [o.thing, id]));
  const x = crossed[target] || [];
  $("#grid").className = (accusing ? "accuse " : "") + (v.board.length > 12 ? "many" : "");
  set($("#grid"), v.board.map((id) => {
    const mine = id === v.mine, owner = known[id], off = x.includes(id);
    return `<button class="mag${off ? " off" : ""}${mine ? " own" : ""}${owner ? " known" : ""}" data-act="thing" data-id="${id}" ${mine || owner ? "disabled" : ""} ${accusing ? "" : `aria-pressed="${off}"`}>${icon(id)}<span>${BY_ID[id].name}</span>${mine ? "<em>ty</em>" : owner && P(owner) ? `<em style="background:${COLORS[P(owner).color]}">${esc(P(owner).name)}</em>` : ""}</button>`;
  }).join(""));
  let foot = "";
  if (t && !op && playing) {
    if (!v.step) foot = `<p class="hint">Klepnutím na věc si ji u soupeře škrtneš. Vidíš to jen ty.</p>`;
    else if (v.tried.includes(target)) foot = `<p class="hint">U hráče ${esc(t.name)} můžeš hádat znovu po další otázce.</p>`;
    else if (accusing) foot = `<p class="hint strong">Klepni na věc, kterou podle tebe ${esc(t.name)} je. Omyl je za ${sign(POINTS.miss * dbl())}.</p><button class="btn plain" data-act="accuse">Zpátky ke škrtání</button>`;
    else foot = `<button class="btn big" data-act="accuse">Otevřít krabici (${sign(v.worth * dbl())})</button><p class="hint">Klepnutím na věc si ji škrtneš.</p>`;
  }
  set($("#foot"), foot);
}
const dbl = () => (v.round === v.rounds ? 2 : 1);

function stage() {
  const wrap = $("#boxes"), answering = v.phase === "answer", last = v.log.at(-1);
  $("#stage").classList.toggle("live", answering && v.playing.includes(v.me) && !v.opened[v.me]);
  const sideOf = (id) => { if (v.opened[id]) return null; const a = answering ? v.ans[id] : last?.ans[id]; return a === undefined ? null : a; };
  const groups = { true: [], false: [], null: [] };
  const list = v.players.filter((p) => v.playing.includes(p.id));
  for (const p of list) groups[sideOf(p.id)].push(p.id);
  const pos = {};
  for (const [g, x0] of [["true", 0], ["false", 50]]) {
    const ids = groups[g], cols = Math.min(4, Math.max(2, Math.ceil(ids.length / 2)));
    ids.forEach((id, i) => { const row = Math.floor(i / cols), inRow = Math.min(cols, ids.length - row * cols); pos[id] = [x0 + (50 * (i % cols + 0.5)) / inRow, ids.length > cols ? 32 + row * 27 : 46]; });
  }
  groups.null.forEach((id, i) => { pos[id] = [(100 * (i + 0.5)) / groups.null.length, 86]; });
  for (const el of [...wrap.children]) if (!pos[el.dataset.id]) el.remove();
  for (const p of list) {
    let el = wrap.querySelector(`[data-id="${p.id}"]`);
    if (!el) { el = document.createElement("button"); el.className = "guy"; el.dataset.act = "target"; el.dataset.id = p.id; wrap.append(el); }
    set(el, `${box(p.color, v.opened[p.id]?.thing)}<span class="nm" style="background:${COLORS[p.color]}">${esc(p.name)}</span>`);
    const at = pos[p.id].join();
    if (el._at !== at) {
      if (el._at) { el.classList.remove("walk"); void el.offsetWidth; el.classList.add("walk"); if (answering) play("step"); }
      el._at = at; el.style.left = pos[p.id][0] + "%"; el.style.top = pos[p.id][1] + "%"; el.style.zIndex = Math.round(pos[p.id][1]);
    }
    el.classList.toggle("me", p.id === v.me);
    el.classList.toggle("away", !p.on);
    el.classList.toggle("think", answering && v.ans[p.id] === undefined && !v.opened[p.id]);
    el.classList.toggle("sel", p.id === target);
  }
}

let toastTimer;
function feed() {
  const el = $("#toast");
  const fresh = v.feed.filter((f) => f.id > lastFeed);
  if (!fresh.length) return;
  lastFeed = v.feed.at(-1).id;
  const f = fresh.at(-1);
  if (f.kind) play(f.kind);
  if (!el) return;
  el.className = "show " + (f.kind || "");
  el.textContent = f.text + (f.pts ? ` ${sign(f.pts)}` : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.className = ""), 3800);
}

// ---------- konec kola a hry ----------
function reveal() {
  if (screen !== "reveal") { screen = "reveal"; app.className = "home wide"; app.innerHTML = `<main class="door"><div class="handle"></div><div id="rev"></div></main>`; }
  const rows = v.players.filter((p) => v.secret[p.id]).sort((a, b) => b.score - a.score);
  const say = (l, a) => `„${esc(Q_BY_ID[l.q].short)}“: ${a ? "ANO" : "NE"}`;
  set($("#rev"), `<h1 class="sm">Krabice jsou otevřené</h1><p class="lead">${v.round < v.rounds ? `Kolo ${v.round} z ${v.rounds}` : "Poslední kolo, všechny body ×2"}</p>
  <ol class="cards">${rows.map((p) => {
    const t = v.secret[p.id], o = v.pts[p.id], op = v.opened[p.id];
    const bad = v.log.filter((l) => p.id in l.ans && (l.ans[p.id] === null || (truth(l.q, t) !== null && truth(l.q, t) !== l.ans[p.id])));
    const odd = v.log.filter((l) => p.id in l.ans && l.ans[p.id] !== null && truth(l.q, t) === null);
    return `<li style="--c:${COLORS[p.color]}">${box(p.color, t)}<div><h3>${esc(p.name)}${p.id === v.me ? " (ty)" : ""}: ${BY_ID[t].name}</h3>
      <p>${op ? `Odhalil(a) ${esc(P(op.by)?.name ?? "někdo")}.` : "Nikdo neodhalil!"}</p>
      ${bad.length ? `<p class="bad">Lež, nebo omyl? ${bad.map((l) => (l.ans[p.id] === null ? `„${esc(Q_BY_ID[l.q].short)}“: nestihl(a)` : say(l, l.ans[p.id]))).join(", ")}</p>` : `<p class="good">Ani jednou špatně.</p>`}
      ${odd.length ? `<p class="odd">Sporné, uznáno: ${odd.map((l) => esc(Q_BY_ID[l.q].short)).join(", ")}</p>` : ""}
      <p class="calc">Odpovědi ${sign(o.truth)}, schovávání ${sign(o.hide)}, lov ${sign(o.hunt)}${o.bluff ? `, cizí omyly ${sign(o.bluff)}` : ""}${dbl() > 1 ? ", to celé ×2" : ""}</p></div><strong>${sign(o.total)}<small>celkem ${num(p.score)}</small></strong></li>`;
  }).join("")}</ol>
  ${v.playing.includes(v.me) ? `<button class="btn big" data-act="ready" ${v.ready.includes(v.me) ? "disabled" : ""}>${v.ready.includes(v.me) ? "Čeká se na ostatní" : v.round < v.rounds ? "Další kolo" : "Kdo vyhrál?"}</button>` : ""}`);
}
function end() {
  if (screen !== "end") { screen = "end"; app.className = "home"; app.innerHTML = `<main class="door"><div class="handle"></div><div id="fin"></div></main>`; play("end"); }
  const rows = [...v.players].sort((a, b) => b.score - a.score), top = rows[0].score, wins = rows.filter((p) => p.score === top);
  set($("#fin"), `<h1 class="sm">${wins.length > 1 ? "Remíza!" : wins[0].id === v.me ? "Vyhráváš!" : `Vítěz: ${esc(wins[0].name)}`}</h1>
  <ol class="rank">${rows.map((p) => `<li style="--c:${COLORS[p.color]};--w:${top > 0 ? Math.max(0, Math.round((p.score / top) * 100)) : 0}%">${box(p.color)}<span>${esc(p.name)}${p.id === v.me ? " (ty)" : ""}</span><b>${num(p.score)}</b></li>`).join("")}</ol>
  ${v.host ? `<button class="btn big" data-act="start">Hrát znovu</button><button class="btn plain" data-act="lobby">Zpátky do místnosti</button>` : `<p class="hint">Další hru spustí hostitel.</p>`}
  <button class="btn plain" data-act="leave">Odejít</button>`);
}

function update() {
  if (!v) return;
  const p = v.phase;
  if (p !== lastPhase || p === "lobby") {
    if (p === "answer" && lastPhase !== "answer") play("ask");
    if (p !== lastPhase && ["reveal", "end", "lobby"].includes(p)) scrollTo(0, 0);
    if (p === "answer") accusing = false;
    lastPhase = p;
  }
  if (p === "lobby") { lastFeed = 0; lobby(); }
  else if (p === "reveal") reveal();
  else if (p === "end") end();
  else game();
  if (p !== "lobby") { if (v.feed.length && v.feed.at(-1).id < lastFeed) lastFeed = 0; feed(); }
}

let total = 1, totalKey = "";
setInterval(() => {
  const bar = $("#bar");
  if (!v || !bar) return;
  const left = Math.max(0, deadline - performance.now()), key = v.phase + v.step + v.round;
  if (key !== totalKey) { totalKey = key; total = Math.max(left, 1); }
  bar.style.width = Math.min(100, (left / total) * 100) + "%";
  bar.classList.toggle("hot", left < 5000);
  const s = Math.ceil(left / 1000);
  if (v.phase === "answer" && s <= 4 && s > 0 && s !== lastTick && v.ans[v.me] === undefined && v.playing.includes(v.me) && !v.opened[v.me]) play("tick");
  lastTick = s;
}, 100);

// ---------- ovládání ----------
function doJoin(c) {
  c = cleanCode(c);
  if (c.length !== 4) { error = "Kód má čtyři písmena."; const n = $("#code").value; myName(); home(); if ($("#code")) $("#code").value = n; return; }
  const name = myName() || "Host";
  error = "";
  history.replaceState(null, "", "#" + c);
  on.status("Připojuju se…");
  net = join(c, name, on);
}
const acts = {
  host: () => start(),
  solo() { start(); for (let i = 0; i < 4; i++) net.room.addBot(); net.room.start(); },
  join: () => doJoin(location.hash.slice(1)),
  leave, quit() { if (!acts.sure || Date.now() - acts.sure > 3000) { acts.sure = Date.now(); on.status(v.host ? "Klepni na ✕ ještě jednou. Hra skončí všem." : "Klepni na ✕ ještě jednou a odejdeš."); setTimeout(() => /^Klepni/.test(statusEl.textContent) && on.status(""), 3000); } else { acts.sure = 0; on.status(""); leave(); } },
  async copy(b) {
    try { await navigator.clipboard.writeText(link()); b.textContent = "Zkopírováno"; }
    catch { prompt("Zkopíruj odkaz:", link()); }
    setTimeout(() => { if (b.isConnected) b.textContent = "Zkopírovat odkaz pro kámoše"; }, 1800);
  },
  bot: () => net.room.addBot(),
  kick: (b) => net.kick(b.dataset.id),
  set: (b) => net.room.settings({ [b.dataset.k]: Number(b.dataset.v) }),
  start: () => net.room.start(),
  lobby: () => net.room.toLobby(),
  stand: (b) => send({ a: "stand", v: b.dataset.v === "1" }),
  pick: (b) => send({ a: "pick", q: b.dataset.q }),
  ready: () => send({ a: "ready" }),
  target(b) { if (b.dataset.id === v.me) return; target = b.dataset.id; accusing = false; update(); },
  accuse() { accusing = !accusing; update(); },
  thing(b) {
    const id = b.dataset.id;
    if (accusing) { accusing = false; send({ a: "open", who: target, thing: id }); update(); return; }
    if (!target) return;
    const x = (crossed[target] ||= []);
    crossed[target] = x.includes(id) ? x.filter((t) => t !== id) : [...x, id];
    update();
  },
  sound() { toggleSound(); update(); },
};
app.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b && !b.disabled) acts[b.dataset.act](b); });
app.addEventListener("submit", (e) => { e.preventDefault(); doJoin($("#code").value); });
addEventListener("hashchange", () => { if (screen === "home") home(); });

const saved = savedHost();
home();
if (saved) start(saved);
