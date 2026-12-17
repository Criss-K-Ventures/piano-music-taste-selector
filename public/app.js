(() => {
  "use strict";

  const CFG = window.ENCORE_CONFIG;
  const $ = (id) => document.getElementById(id);
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("encore:" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("encore:" + k, JSON.stringify(v)); } catch {} }
  };

  // ---------- Text ----------
  const T = {
    lv: {
      welcomeTitle: "Kura mūzika tev patīk visvairāk?",
      welcomeLead: "Klausies skaņdarbus pa vienam un pasaki, vai tie tev patīk. Tā mēs uzzināsim, kurus ielikt tavā grāmatā.",
      how1: "Skaņdarbs sāk skanēt pats. Vari pārtīt uz priekšu vai atpakaļ.",
      how2: "Nepatīk - spied ✕ vai pavelc kartīti pa kreisi.",
      how3: "Patīk - spied ♥ vai pavelc kartīti pa labi.",
      how4: "Ļoti patīk - spied ★ vai pavelc kartīti uz augšu.",
      nameLabel: "Kā tevi sauc?",
      namePlaceholder: "Piemēram, Mamma",
      start: "Sākt klausīties",
      continue: "Turpināt",
      privacy: "Tavas atbildes tiek saglabātas kopā ar šo ierīci un tavu vārdu, lai mēs zinātu, kas balsoja.",
      undo: "Atpakaļ", no: "Nepatīk", love: "Ļoti patīk", yes: "Patīk", later: "Vēlāk",
      hint: "Taustiņi: ← nepatīk, → patīk, ↑ ļoti patīk, atstarpe - atskaņot",
      stampYes: "Patīk", stampNo: "Nē", stampLove: "Ļoti!",
      doneTitle: "Paldies!",
      doneLead: (n, l) => `Tu noklausījies ${n} skaņdarbus, un ${l} no tiem tev patika.`,
      round1Title: "Darbs padarīts! Paldies!",
      round1Lead: (n, l) => `Tu noklausījies visus ${n} skaņdarbus, ko mēs tev izvēlējāmies, un ${l} no tiem tev patika. Ar to mums pietiek, lai saliktu tavu grāmatu.`,
      moreQ: (n) => `Vai gribi noklausīties vēl ${n} skaņdarbus un izvēlēties vēl kādu?`,
      moreYes: "Jā, gribu klausīties vēl",
      allDoneLead: (n, l) => `Tu noklausījies visus ${n} skaņdarbus, un ${l} no tiem tev patika. Vairāk nekā nav - paldies!`,
      lovedH: "Ļoti patīk", likedH: "Patīk", notH: "Nepatīk",
      review: "Pārklausīt vēlreiz",
      needName: "Lūdzu, ieraksti savu vārdu",
      offline: "Nav interneta - atbilde saglabāta, nosūtīsim vēlāk",
      saved: "Saglabāts",
      undone: "Atcelts",
      requested: "Tavs vēlējums",
      level: ["", "Viegls", "Vidēji grūts", "Grūts", "Virtuozs"],
      mood: { Joyful: "Priecīgs", Melancholic: "Melanholisks", Tender: "Maigs", Playful: "Rotaļīgs", Dramatic: "Dramatisks", Calm: "Mierīgs", Mysterious: "Noslēpumains", Majestic: "Majestātisks" },
      era: { Baroque: "Baroks", Classical: "Klasicisms", Romantic: "Romantisms", Modern: "20. gs. sākums", Folk: "Tautas dziesma", Ragtime: "Regtaims", Impressionist: "Impresionisms" },
      minutes: (m) => `~${m} min`,
      counter: (i, n) => `${i} / ${n}`,
      langBtn: "EN"
    },
    en: {
      welcomeTitle: "Which music do you love most?",
      welcomeLead: "Listen to the pieces one by one and say whether you like them. That tells us which ones belong in your book.",
      how1: "Each piece starts playing on its own. You can skip forward or back.",
      how2: "Not for me - tap ✕ or swipe the card left.",
      how3: "Like it - tap ♥ or swipe the card right.",
      how4: "Love it - tap ★ or swipe the card up.",
      nameLabel: "What is your name?",
      namePlaceholder: "For example, Mom",
      start: "Start listening",
      continue: "Continue",
      privacy: "Your answers are saved with this device and your name, so we know who voted.",
      undo: "Undo", no: "Not for me", love: "Love it", yes: "Like", later: "Later",
      hint: "Keys: ← no, → like, ↑ love, space - play",
      stampYes: "Like", stampNo: "Nope", stampLove: "Love!",
      doneTitle: "Thank you!",
      doneLead: (n, l) => `You listened to ${n} pieces and liked ${l} of them.`,
      round1Title: "Job done! Thank you!",
      round1Lead: (n, l) => `You listened to all ${n} pieces we picked for you and liked ${l} of them. That's all we need to put your book together.`,
      moreQ: (n) => `Would you like to listen to ${n} more pieces and pick some more?`,
      moreYes: "Yes, I want to hear more",
      allDoneLead: (n, l) => `You listened to all ${n} pieces and liked ${l} of them. That's everything - thank you!`,
      lovedH: "Love it", likedH: "Like", notH: "Not for me",
      review: "Listen again",
      needName: "Please type your name",
      offline: "No internet - answer kept, it will be sent later",
      saved: "Saved",
      undone: "Undone",
      requested: "Your request",
      level: ["", "Easy", "Intermediate", "Advanced", "Virtuoso"],
      mood: {},
      era: {},
      minutes: (m) => `~${m} min`,
      counter: (i, n) => `${i} / ${n}`,
      langBtn: "LV"
    }
  };
  // Latvian unless the link says ?lang=en or the listener switched language before.
  const urlLang = new URLSearchParams(location.search).get("lang");
  let lang = urlLang === "en" || urlLang === "lv" ? urlLang : LS.get("lang", "lv");
  const t = (k) => T[lang][k];

  function applyText() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach((el) => { const v = t(el.dataset.t); if (typeof v === "string") el.textContent = v; });
    $("nameInput").placeholder = t("namePlaceholder");
    $("langBtn").textContent = t("langBtn");
    if (LS.get("name", "")) $("startBtn").textContent = t("continue");
    if (current()) renderStack();
    if (!$("done").classList.contains("hidden")) renderDone();
  }

  // ---------- Device identity ----------
  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }
  let deviceId = LS.get("device", null);
  if (!deviceId) { deviceId = uuid(); LS.set("device", deviceId); }

  // ---------- Server ----------
  async function rpc(fn, body) {
    const r = await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: CFG.supabaseKey, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!r.ok) throw new Error(`${fn} ${r.status}`);
    const txt = await r.text();
    return txt ? JSON.parse(txt) : null;
  }
  // Writes go through an outbox in localStorage, so nothing is lost offline.
  let outbox = LS.get("outbox", []);
  let flushing = false;
  function enqueue(op) { outbox.push(op); LS.set("outbox", outbox); flush(); }
  async function flush() {
    if (flushing || !outbox.length) return;
    flushing = true;
    try {
      while (outbox.length) {
        const op = outbox[0];
        await rpc(op.fn, op.body);
        outbox.shift();
        LS.set("outbox", outbox);
      }
    } catch (e) {
      if (!navigator.onLine) toast(t("offline"));
      setTimeout(() => { flushing = false; flush(); }, 15000);
      return;
    }
    flushing = false;
  }
  window.addEventListener("online", flush);

  // ---------- Deck ----------
  const params = new URLSearchParams(location.search);
  let deck = null;
  let songs = [];
  let votes = {};      // songId -> {vote, listened}
  let queue = [];      // song ids still to rate in this round
  let history = [];    // [{id, prev}] for undo
  let reviewing = false;

  function seededShuffle(arr, seedStr) {
    let h = 2166136261;
    for (const c of seedStr) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const rand = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  async function loadDeck() {
    const index = await (await fetch("decks/index.json")).json();
    const id = params.get("deck") && index.decks.includes(params.get("deck")) ? params.get("deck") : index.default;
    deck = await (await fetch(`decks/${id}.json`)).json();
    songs = deck.songs;
    votes = LS.get(`votes:${deck.id}`, {});
    buildQueue();
    // Merge votes saved on the server for this device.
    try {
      const rows = await rpc("my_votes", { p_device: deviceId, p_deck: deck.id });
      let changed = false;
      for (const r of rows || []) if (!votes[r.song_id]) { votes[r.song_id] = { vote: r.vote, listened: r.listened_sec }; changed = true; }
      if (changed) { LS.set(`votes:${deck.id}`, votes); buildQueue(); }
    } catch {}
  }
  // Round 1 = the hand-picked songs. Round 2 = optional extras, only after the listener asks for more.
  let round = 1;
  const roundOf = (s) => s.round || 1;
  const roundIds = (r) => seededShuffle(songs.filter((s) => roundOf(s) === r).map((s) => s.id), deviceId + ":" + r);
  const hasRound2 = () => songs.some((s) => roundOf(s) === 2);
  const wantsMore = () => LS.get(`more:${deck.id}`, false);
  function buildQueue() {
    const r1 = roundIds(1).filter((id) => !votes[id]);
    if (r1.length) { round = 1; queue = r1; return; }
    const r2 = roundIds(2).filter((id) => !votes[id]);
    round = hasRound2() && wantsMore() ? 2 : 1;
    queue = round === 2 ? r2 : [];
  }
  const byId = (id) => songs.find((s) => s.id === id);
  const current = () => (queue.length ? byId(queue[0]) : null);

  // ---------- Audio ----------
  const audio = $("audio");
  const pre = $("preload");
  let started = false;
  let listened = 0;
  let lastTick = null;

  function fmt(s) { if (!isFinite(s)) s = 0; s = Math.floor(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
  function loadAudio(song) {
    listened = votes[song.id] ? votes[song.id].listened || 0 : 0;
    lastTick = null;
    audio.src = song.audio;
    audio.currentTime = 0;
    if (started) audio.play().catch(() => {});
    updatePlayer();
    const next = queue[1] && byId(queue[1]);
    if (next) pre.src = next.audio;
  }
  function updatePlayer() {
    $("playBtn").textContent = audio.paused ? "▶" : "❚❚";
    $("playBtn").setAttribute("aria-label", audio.paused ? "Play" : "Pause");
    const d = audio.duration || 0;
    $("seekFill").style.width = d ? `${(audio.currentTime / d) * 100}%` : "0";
    $("time").textContent = `${fmt(audio.currentTime)} / ${fmt(d)}`;
  }
  audio.addEventListener("timeupdate", () => {
    const now = audio.currentTime;
    if (!audio.paused && lastTick !== null && now > lastTick && now - lastTick < 2) listened += now - lastTick;
    lastTick = now;
    updatePlayer();
  });
  ["play", "pause", "loadedmetadata", "ended"].forEach((e) => audio.addEventListener(e, updatePlayer));
  audio.addEventListener("seeking", () => { lastTick = null; });
  $("playBtn").onclick = () => { started = true; audio.paused ? audio.play().catch(() => {}) : audio.pause(); };
  $("back15").onclick = () => { audio.currentTime = Math.max(0, audio.currentTime - 15); };
  $("fwd30").onclick = () => { audio.currentTime = Math.min((audio.duration || 0) - 1, audio.currentTime + 30); };
  function seekTo(clientX) {
    const r = $("seek").getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    if (audio.duration) audio.currentTime = f * audio.duration;
  }
  $("seek").addEventListener("pointerdown", (e) => {
    seekTo(e.clientX);
    const move = (ev) => seekTo(ev.clientX);
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  });
  $("seek").addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { audio.currentTime += 10; e.preventDefault(); e.stopPropagation(); }
    if (e.key === "ArrowLeft") { audio.currentTime -= 10; e.preventDefault(); e.stopPropagation(); }
  });

  // ---------- Cards ----------
  const PALETTE = {
    Joyful: ["#ffcf6b", "#ff8a5c"], Melancholic: ["#6f7bd8", "#2e2a6b"], Tender: ["#ffb3c7", "#c86b9a"],
    Playful: ["#7be0c3", "#3a9fd8"], Dramatic: ["#ff6b6b", "#5a1d4a"], Calm: ["#9fd6f0", "#5a78c8"],
    Mysterious: ["#9a7be0", "#2b1f55"], Majestic: ["#ffd36b", "#a0522d"]
  };
  function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function artSvg(seed) {
    let paths = "";
    for (let i = 0; i < 5; i++) {
      const y = 22 + i * 12, a = 6 + ((seed.charCodeAt(i % seed.length) * 7) % 10);
      paths += `<path d="M0 ${y} C 80 ${y - a}, 160 ${y + a}, 240 ${y} S 400 ${y - a}, 480 ${y}" stroke="#fff" stroke-width="1.4" fill="none"/>`;
    }
    return `<svg viewBox="0 0 480 92" preserveAspectRatio="none">${paths}</svg>`;
  }
  function cardHtml(s) {
    const [a1, a2] = PALETTE[s.mood] || ["#ffb35c", "#ff5c8a"];
    const mood = (T[lang].mood[s.mood]) || s.mood;
    const era = (T[lang].era[s.era]) || s.era;
    const blurb = typeof s.blurb === "object" ? s.blurb[lang] || s.blurb.en : s.blurb;
    const chips = [
      s.requested ? `<span class="chip req">♥ ${esc(t("requested"))}</span>` : "",
      `<span class="chip">${esc(mood)}</span>`,
      era ? `<span class="chip">${esc(era)}</span>` : "",
      s.level ? `<span class="chip">${esc(T[lang].level[s.level])}</span>` : "",
      s.minutes ? `<span class="chip">${esc(T[lang].minutes(s.minutes))}</span>` : ""
    ].join("");
    return `<div class="art" style="--a1:${a1};--a2:${a2}">${artSvg(s.id)}</div>
      <div class="chips">${chips}</div>
      <h2>${esc(s.title)}</h2>
      ${s.opus ? `<div class="opus">${esc(s.opus)}</div>` : ""}
      <div class="composer">${esc(s.composer)}</div>
      <div class="life">${esc([s.life, s.year].filter(Boolean).join(" · "))}</div>
      <div class="blurb">${esc(blurb)}</div>
      <div class="stamp yes">${esc(t("stampYes"))}</div>
      <div class="stamp no">${esc(t("stampNo"))}</div>
      <div class="stamp love">${esc(t("stampLove"))}</div>`;
  }

  let topCard = null;
  function renderStack() {
    const stack = $("stack");
    stack.innerHTML = "";
    const cur = current();
    if (!cur) return;
    const next = queue[1] && byId(queue[1]);
    if (next) {
      const b = document.createElement("article");
      b.className = "card behind";
      b.innerHTML = cardHtml(next);
      b.setAttribute("aria-hidden", "true");
      stack.appendChild(b);
    }
    const c = document.createElement("article");
    c.className = "card";
    c.innerHTML = cardHtml(cur);
    c.setAttribute("aria-label", `${cur.title}, ${cur.composer}`);
    stack.appendChild(c);
    topCard = c;
    attachDrag(c);
    updateCounters();
  }
  function updateCounters() {
    const inRound = songs.filter((s) => roundOf(s) === round);
    const total = inRound.length;
    const done = inRound.filter((s) => votes[s.id]).length;
    $("counter").textContent = T[lang].counter(Math.min(done + 1, total), total);
    $("deckProgress").style.width = `${(done / total) * 100}%`;
    $("undoBtn").disabled = !history.length;
    $("skipBtn").disabled = queue.length < 2;
  }

  function attachDrag(card) {
    let sx = 0, sy = 0, dx = 0, dy = 0, dragging = false, id = null;
    const stamps = { yes: card.querySelector(".stamp.yes"), no: card.querySelector(".stamp.no"), love: card.querySelector(".stamp.love") };
    card.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true; id = e.pointerId; sx = e.clientX; sy = e.clientY; dx = dy = 0;
      card.setPointerCapture(id); card.classList.add("dragging");
    });
    card.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerId !== id) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 18}deg)`;
      stamps.yes.style.opacity = Math.max(0, Math.min(1, dx / 110));
      stamps.no.style.opacity = Math.max(0, Math.min(1, -dx / 110));
      stamps.love.style.opacity = Math.abs(dx) < 60 ? Math.max(0, Math.min(1, -dy / 120)) : 0;
    });
    const end = (e) => {
      if (!dragging || e.pointerId !== id) return;
      dragging = false; card.classList.remove("dragging");
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) { // a tap plays or pauses
        started = true; audio.paused ? audio.play().catch(() => {}) : audio.pause();
        card.style.transform = ""; return;
      }
      if (dx > 110) return vote(1);
      if (dx < -110) return vote(-1);
      if (dy < -120 && Math.abs(dx) < 80) return vote(2);
      card.style.transform = "";
      Object.values(stamps).forEach((s) => (s.style.opacity = 0));
    };
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);
  }

  function flyOut(v) {
    const c = topCard;
    if (!c) return;
    c.classList.remove("dragging");
    const s = c.querySelector(v === 1 ? ".stamp.yes" : v === -1 ? ".stamp.no" : ".stamp.love");
    if (s) s.style.opacity = 1;
    const w = window.innerWidth;
    c.style.transform = v === 2 ? `translate(0, -120vh) rotate(-4deg)` : v === 0 ? `translate(0, 40px) scale(.9)` : `translate(${v > 0 ? w : -w}px, 40px) rotate(${v > 0 ? 24 : -24}deg)`;
    c.style.opacity = v === 0 ? "0" : "1";
    c.style.pointerEvents = "none";
  }

  let busy = false;
  function vote(v) {
    const s = current();
    if (!s || busy) return;
    busy = true;
    flyOut(v);
    const prev = votes[s.id] || null;
    history.push({ id: s.id, prev });
    const secs = Math.round(listened);
    votes[s.id] = { vote: v, listened: secs };
    LS.set(`votes:${deck.id}`, votes);
    enqueue({ fn: "cast_vote", body: { p_device: deviceId, p_deck: deck.id, p_song: s.id, p_vote: v, p_listened: secs } });
    if (navigator.vibrate) navigator.vibrate(15);
    setTimeout(() => { queue.shift(); busy = false; next(); }, 260);
  }
  function later() {
    if (busy || queue.length < 2) return;
    busy = true;
    flyOut(0);
    setTimeout(() => { queue.push(queue.shift()); busy = false; next(); }, 220);
  }
  function undo() {
    const h = history.pop();
    if (!h || busy) return;
    if (h.prev) {
      votes[h.id] = h.prev;
      enqueue({ fn: "cast_vote", body: { p_device: deviceId, p_deck: deck.id, p_song: h.id, p_vote: h.prev.vote, p_listened: h.prev.listened || 0 } });
    } else {
      delete votes[h.id];
      enqueue({ fn: "remove_vote", body: { p_device: deviceId, p_deck: deck.id, p_song: h.id } });
    }
    LS.set(`votes:${deck.id}`, votes);
    round = roundOf(byId(h.id));
    if (round === 1) queue = queue.filter((x) => roundOf(byId(x)) === 1);
    queue = [h.id, ...queue.filter((x) => x !== h.id)];
    show("play");
    renderStack();
    loadAudio(current());
    toast(t("undone"));
  }
  function next() {
    if (!current()) { audio.pause(); show("done"); renderDone(); updateCounters(); return; }
    renderStack();
    loadAudio(current());
  }

  function renderDone() {
    const rated = songs.filter((s) => votes[s.id]);
    const r2Left = songs.filter((s) => roundOf(s) === 2 && !votes[s.id]).length;
    const offerMore = r2Left > 0 && !wantsMore();
    const allDone = !songs.some((s) => !votes[s.id]);
    const loved = rated.filter((s) => votes[s.id].vote === 2);
    const liked = rated.filter((s) => votes[s.id].vote === 1);
    const not = rated.filter((s) => votes[s.id].vote === -1);
    const likes = loved.length + liked.length;
    $("doneTitle").textContent = offerMore ? t("round1Title") : t("doneTitle");
    $("doneLead").textContent = offerMore ? T[lang].round1Lead(rated.length, likes) : allDone ? T[lang].allDoneLead(rated.length, likes) : T[lang].doneLead(rated.length, likes);
    $("moreBox").classList.toggle("hidden", !offerMore);
    $("moreQ").textContent = T[lang].moreQ(r2Left);
    const list = (h, arr) => arr.length ? `<div class="done-list"><h3>${esc(h)} (${arr.length})</h3><ul>${arr.map((s) => `<li>${esc(s.title)}<small>${esc(s.composer)}</small></li>`).join("")}</ul></div>` : "";
    $("doneLists").innerHTML = list(t("lovedH"), loved) + list(t("likedH"), liked) + list(t("notH"), not);
  }

  // ---------- Screens ----------
  function show(id) { ["welcome", "play", "done"].forEach((s) => $(s).classList.toggle("hidden", s !== id)); }
  let toastTimer = null;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
  }

  $("langBtn").onclick = () => { lang = lang === "lv" ? "en" : "lv"; LS.set("lang", lang); applyText(); };
  $("nameInput").value = LS.get("name", "");
  $("nameInput").addEventListener("keydown", (e) => { if (e.key === "Enter") $("startBtn").click(); });
  $("startBtn").onclick = () => {
    const name = $("nameInput").value.trim();
    if (!name) { toast(t("needName")); $("nameInput").focus(); return; }
    LS.set("name", name);
    $("nameInput").blur();
    enqueue({ fn: "register_device", body: { p_device: deviceId, p_name: name, p_user_agent: navigator.userAgent } });
    started = true;
    if (!current()) { show("done"); renderDone(); updateCounters(); return; }
    show("play");
    renderStack();
    loadAudio(current());
  };
  $("noBtn").onclick = () => vote(-1);
  $("yesBtn").onclick = () => vote(1);
  $("loveBtn").onclick = () => vote(2);
  $("skipBtn").onclick = later;
  $("undoBtn").onclick = undo;
  $("reviewBtn").onclick = () => {
    reviewing = true;
    round = wantsMore() ? 2 : 1;
    queue = round === 2 ? [...roundIds(1), ...roundIds(2)] : roundIds(1);
    history = [];
    show("play"); renderStack(); loadAudio(current());
  };
  $("moreBtn").onclick = () => {
    LS.set(`more:${deck.id}`, true);
    buildQueue();
    history = [];
    if (!current()) { renderDone(); return; }
    show("play"); renderStack(); loadAudio(current());
  };
  document.addEventListener("keydown", (e) => {
    if ($("play").classList.contains("hidden") || e.target.tagName === "INPUT") return;
    if (e.key === "ArrowLeft") { e.preventDefault(); vote(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); vote(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); vote(2); }
    else if (e.key === "ArrowDown") { e.preventDefault(); later(); }
    else if (e.key === " ") { e.preventDefault(); $("playBtn").click(); }
    else if (e.key === "Backspace" || (e.key === "z" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); undo(); }
  });
  // Report listening time if the page is closed mid-song.
  document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });

  applyText();
  loadDeck().then(() => { applyText(); updateCounters(); flush(); }).catch(() => toast("Could not load songs"));
})();
