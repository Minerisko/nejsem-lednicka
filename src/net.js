import { Peer } from "peerjs";
import { Room } from "./room.js";

const PREFIX = "nejsem-lednicka-2-";
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ";
export const cleanCode = (c) => String(c ?? "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (v) => ALPHABET[v % ALPHABET.length]).join("");

// ?server=adresa:port použije vlastní PeerJS server místo veřejného.
function peerOptions() {
  const own = new URLSearchParams(location.search).get("server");
  if (!own) return {};
  const [host, port] = own.split(":");
  const local = host === "localhost" || host === "127.0.0.1";
  return { host, port: Number(port) || 443, path: "/", secure: !local };
}

function token() {
  let t = sessionStorage.getItem("lednicka-token");
  if (!t) sessionStorage.setItem("lednicka-token", (t = crypto.randomUUID?.() || String(Math.random())));
  return t;
}

const SAVE = "lednicka-host";
export function savedHost() {
  try {
    const s = JSON.parse(sessionStorage.getItem(SAVE));
    return s && Date.now() - s.at < 10 * 60e3 ? s : null;
  } catch { return null; }
}

/** Hostitel: drží místnost a rozesílá stav. on = {view, code, status, error} */
export function host(name, on, saved = null) {
  const conns = new Map(); // spojení -> id hráče
  let code = saved?.code || newCode(), peer, closed = false, myId = null, tries = 0;
  const room = new Room({
    saved: saved?.state,
    onChange: () => {
      if (closed) return;
      try { sessionStorage.setItem(SAVE, JSON.stringify({ at: Date.now(), code, name, state: room.s })); } catch { /* plné úložiště nevadí */ }
      on.view({ ...room.view(myId), host: true });
      for (const [c, id] of conns) if (c.open) c.send({ t: "view", view: room.view(id) });
    },
  });
  myId = room.join(name, token()).id;

  const open = () => {
    peer = new Peer(PREFIX + code, peerOptions());
    peer.on("open", () => { tries = 0; on.status(""); on.code(code); room.changed(); });
    peer.on("connection", (c) => {
      c.on("data", (m) => receive(c, m));
      const gone = () => { const id = conns.get(c); conns.delete(c); if (id && ![...conns.values()].includes(id)) room.offline(id); };
      c.on("close", gone);
      c.on("error", gone);
      c.on("iceStateChanged", (st) => { if (st === "failed" || st === "closed") gone(); });
    });
    peer.on("disconnected", () => { if (!closed && !peer.destroyed) setTimeout(() => !closed && !peer.destroyed && peer.reconnect(), 2000); });
    peer.on("error", (e) => {
      if (closed) return;
      if (e.type === "unavailable-id") {
        peer.destroy();
        // Po obnovení stránky server chvíli drží staré jméno, zkusíme to znovu.
        if (saved && tries++ < 20) { on.status("Obnovuju místnost…"); setTimeout(open, 3000); return; }
        code = newCode();
        return open();
      }
      if (["network", "server-error", "socket-error", "socket-closed"].includes(e.type)) {
        on.status("Nejde se spojit se serverem, který hráče propojuje. Zkouším to znovu…");
        if (peer.destroyed) setTimeout(() => !closed && open(), 3000);
      } else if (e.type === "browser-incompatible") on.error("Tenhle prohlížeč neumí přímé spojení hráčů (WebRTC).");
    });
  };

  function receive(c, m) {
    if (!m || typeof m !== "object") return;
    if (m.t === "join") {
      if (conns.has(c)) return;
      const r = room.join(m.name, String(m.token));
      if (r.error) { c.send({ t: "no", error: r.error }); return; }
      for (const [old, id] of conns) if (id === r.id) { conns.delete(old); old.close(); }
      conns.set(c, r.id);
      room.changed();
    } else if (m.t === "act") room.act(conns.get(c), m);
    else if (m.t === "ping" && c.open) c.send({ t: "pong" });
    else if (m.t === "leave") { const id = conns.get(c); conns.delete(c); if (id) room.offline(id); }
  }

  open();
  const timer = setInterval(() => room.tick(), 200);
  return {
    room,
    act: (m) => room.act(myId, m),
    kick(id) {
      for (const [c, pid] of conns) if (pid === id) { conns.delete(c); c.send({ t: "no", error: "Hostitel tě z místnosti odebral." }); setTimeout(() => c.close(), 300); }
      room.remove(id);
    },
    leave() {
      closed = true;
      clearInterval(timer);
      sessionStorage.removeItem(SAVE);
      for (const c of conns.keys()) if (c.open) c.send({ t: "no", error: "Hostitel místnost zavřel." });
      setTimeout(() => peer.destroy(), 300);
    },
  };
}

/** Host na návštěvě: připojí se ke kódu a při výpadku to zkouší znovu. */
export function join(code, name, on) {
  let peer, conn, closed = false, joined = false, lost = 0, lastSeen = 0, retry;
  const fail = (msg) => { if (!closed) { stop(); on.error(msg); } };
  const stop = () => { closed = true; clearInterval(beat); clearTimeout(retry); peer?.destroy(); };
  const again = () => {
    if (closed) return;
    clearTimeout(retry);
    if (!lost) lost = Date.now();
    if (Date.now() - lost > (joined ? 60e3 : 25e3)) {
      return fail(joined ? "Spojení s hostitelem se nepodařilo obnovit." : "Nepodařilo se připojit. Zkontroluj kód a jestli má hostitel hru otevřenou. Pomůže i jiná síť, třeba mobilní data.");
    }
    if (joined) on.status("Spojení vypadlo, připojuju tě zpátky…");
    peer?.destroy();
    retry = setTimeout(connect, 1500);
  };

  function connect() {
    if (closed) return;
    const p = (peer = new Peer(peerOptions()));
    lastSeen = Date.now();
    p.on("open", () => {
      const c = (conn = p.connect(PREFIX + code, { reliable: true }));
      c.on("open", () => c.send({ t: "join", name, token: token() }));
      c.on("data", (m) => {
        if (p !== peer) return;
        lastSeen = Date.now();
        if (m.t === "view") { joined = true; lost = 0; on.status(""); on.view(m.view); }
        else if (m.t === "no") fail(m.error);
      });
      c.on("close", () => p === peer && again());
      c.on("error", () => p === peer && again());
    });
    p.on("error", (e) => {
      if (p !== peer || closed) return;
      if (e.type === "browser-incompatible") return fail("Tenhle prohlížeč neumí přímé spojení hráčů (WebRTC).");
      if (e.type === "peer-unavailable" && !joined) return fail(`Místnost ${code} neexistuje. Zkontroluj kód, nebo ať ti hostitel pošle nový odkaz.`);
      // Výpadek domlouvacího serveru běžícímu spojení nevadí.
      if (conn?.open) return;
      again();
    });
  }
  const beat = setInterval(() => {
    if (conn?.open) conn.send({ t: "ping" });
    if (Date.now() - lastSeen > 12000) { lastSeen = Date.now(); again(); }
  }, 3000);
  connect();
  return {
    act: (m) => { if (conn?.open) conn.send({ t: "act", ...m }); },
    leave() { if (conn?.open) conn.send({ t: "leave" }); setTimeout(stop, 200); closed = true; clearInterval(beat); },
  };
}
