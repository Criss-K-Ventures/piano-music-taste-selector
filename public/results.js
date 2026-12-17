(() => {
  "use strict";
  const CFG = window.ENCORE_CONFIG;
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const key = params.get("key") || sessionStorage.getItem("encore:key") || "";
  if (params.get("key")) {
    sessionStorage.setItem("encore:key", key);
    history.replaceState(null, "", location.pathname + (params.get("deck") ? `?deck=${encodeURIComponent(params.get("deck"))}` : ""));
  }
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const label = { 2: "★", 1: "♥", "-1": "✕" };
  const cls = { 2: "v2", 1: "v1", "-1": "vm" };

  function deviceLabel(ua) {
    ua = ua || "";
    const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "Device";
    const br = /Edg\//.test(ua) ? "Edge" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /FxiOS|Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "";
    return br ? `${os} · ${br}` : os;
  }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  let deck = null, rows = [], sortKey = "score", sortDir = -1;

  async function load() {
    if (!key) { $("out").textContent = "Open this page with the results link (it contains ?key=...)."; return; }
    const index = await (await fetch("decks/index.json")).json();
    $("deck").innerHTML = index.decks.map((d) => `<option>${esc(d)}</option>`).join("");
    $("deck").value = params.get("deck") && index.decks.includes(params.get("deck")) ? params.get("deck") : index.default;
    await loadDeck();
  }
  async function loadDeck() {
    deck = await (await fetch(`decks/${$("deck").value}.json`)).json();
    const r = await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/deck_results`, {
      method: "POST",
      headers: { apikey: CFG.supabaseKey, "Content-Type": "application/json" },
      body: JSON.stringify({ p_deck: deck.id, p_key: key })
    });
    if (!r.ok) { $("out").textContent = r.status === 400 || r.status === 401 || r.status === 403 ? "Wrong results key." : `Could not load results (${r.status}).`; return; }
    rows = await r.json();
    const devices = new Map();
    for (const x of rows) {
      const d = devices.get(x.device_id) || { id: x.device_id, name: x.device_name || "(no name)", ua: x.user_agent, seen: x.last_seen, n: 0 };
      d.n++; devices.set(x.device_id, d);
    }
    const who = $("who").value;
    $("who").innerHTML = `<option value="">Everyone</option>` + [...devices.values()].map((d) => `<option value="${esc(d.id)}">${esc(d.name)} - ${esc(deviceLabel(d.ua))}</option>`).join("");
    if ([...devices.keys()].includes(who)) $("who").value = who;
    $("people").innerHTML = [...devices.values()].map((d) => `<div class="person">${esc(d.name)}<small>${esc(deviceLabel(d.ua))} · ${d.n}/${deck.songs.length} voted · ${new Date(d.seen).toLocaleString()}</small></div>`).join("") || `<span class="msg">Nobody has voted yet.</span>`;
    render();
  }
  function table() {
    const who = $("who").value;
    const rs = rows.filter((x) => !who || x.device_id === who);
    return deck.songs.map((s) => {
      const vs = rs.filter((x) => x.song_id === s.id);
      return {
        song: s,
        votes: vs,
        score: vs.reduce((a, x) => a + x.vote, 0),
        love: vs.filter((x) => x.vote === 2).length,
        like: vs.filter((x) => x.vote === 1).length,
        no: vs.filter((x) => x.vote === -1).length,
        listened: vs.reduce((a, x) => Math.max(a, x.listened_sec), 0)
      };
    });
  }
  function render() {
    const data = table();
    const sorters = {
      score: (a, b) => a.score - b.score || a.love - b.love,
      title: (a, b) => b.song.title.localeCompare(a.song.title),
      composer: (a, b) => b.song.composer.localeCompare(a.song.composer),
      listened: (a, b) => a.listened - b.listened
    };
    data.sort((a, b) => sorters[sortKey](a, b) * sortDir || a.song.title.localeCompare(b.song.title));
    const names = new Map(rows.map((x) => [x.device_id, x.device_name || "?"]));
    $("out").innerHTML = `<table><thead><tr>
      <th data-k="title">Piece</th><th data-k="composer">Composer</th><th data-k="score">Score</th><th>Votes</th><th data-k="listened">Listened</th>
    </tr></thead><tbody>${data.map((d) => `<tr>
      <td>${esc(d.song.title)}${d.song.requested ? " ♥" : ""}<small>${esc(d.song.opus || "")}</small></td>
      <td>${esc(d.song.composer)}</td>
      <td class="score">${d.votes.length ? d.score : "-"}</td>
      <td>${d.votes.map((x) => `<span class="v ${cls[x.vote]}" title="${esc(names.get(x.device_id))}">${label[x.vote]} ${esc((names.get(x.device_id) || "").slice(0, 12))}</span>`).join("") || `<span class="v v0">not yet</span>`}</td>
      <td>${d.votes.length ? mmss(d.listened) : ""}</td>
    </tr>`).join("")}</tbody></table>`;
    document.querySelectorAll("th[data-k]").forEach((th) => th.onclick = () => {
      if (sortKey === th.dataset.k) sortDir = -sortDir; else { sortKey = th.dataset.k; sortDir = -1; }
      render();
    });
  }
  $("deck").onchange = loadDeck;
  $("who").onchange = render;
  $("csv").onclick = () => {
    const songs = new Map(deck.songs.map((s) => [s.id, s]));
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [["person", "device", "piece", "composer", "vote", "listened_sec", "voted_at"].join(",")];
    for (const x of rows) {
      const s = songs.get(x.song_id) || { title: x.song_id, composer: "" };
      lines.push([q(x.device_name), q(deviceLabel(x.user_agent)), q(s.title), q(s.composer), x.vote, x.listened_sec, q(x.updated_at)].join(","));
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    a.download = `encore-${deck.id}.csv`;
    a.click();
  };
  load().catch((e) => { $("out").textContent = "Could not load: " + e.message; });
})();
