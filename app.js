
const $ = (s) => document.querySelector(s);
const BN = (n) => String(n).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
let cat = "সব", query = "", fontSize = 18, dark = false;
const cats = ["সব", ...new Set(STORIES.map((s) => s.cat))];

function esc(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
function paras(t) { return t.split(/\n\n+/).map((p) => `<p>${esc(p.trim())}</p>`).join(""); }

function renderList() {
  $("#chips").innerHTML = cats.map((c) => `<button class="chip ${c === cat ? "on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  const list = STORIES.filter((s) => (cat === "সব" || s.cat === cat) && (s.title + s.cat + s.text).includes(query));
  $("#count").textContent = `এখন ${BN(list.length)}টি গল্প`;
  $("#list").innerHTML = list.map((s) => `
    <article class="card" data-id="${s.id}" tabindex="0">
      <img src="${IMAGES[s.id]}" alt="${esc(s.title)}" loading="lazy">
      <div class="card-body">
        <div class="meta"><img class="mini-logo" src="logo.svg" alt=""> গল্প ${BN(s.id)} • ${esc(s.cat)}</div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.text.replace(/\s+/g, " ").slice(0, 110))}…</p>
      </div>
    </article>`).join("") || `<p class="empty">কোনো গল্প পাওয়া যায়নি।</p>`;
  document.querySelectorAll(".card").forEach((el) => {
    el.addEventListener("click", () => openStory(+el.dataset.id));
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") openStory(+el.dataset.id); });
  });
  document.querySelectorAll(".chip").forEach((el) => el.addEventListener("click", () => { cat = el.dataset.cat; renderList(); }));
}

function openStory(id) {
  const s = STORIES.find((x) => x.id === id); if (!s) return;
  const prev = STORIES.find((x) => x.id === id - 1), next = STORIES.find((x) => x.id === id + 1);
  $("#reader").innerHTML = `
    <div class="story-head"><img src="logo.svg" alt="নীতিকথা লোগো"><div><strong>নীতিকথা – MH Academy</strong><span>গল্প ${BN(s.id)} • ${esc(s.cat)}</span></div></div>
    <h2>${esc(s.title)}</h2>
    <img class="hero" src="${IMAGES[s.id]}" alt="${esc(s.title)}">
    <div class="story-text" style="font-size:${fontSize}px">${paras(s.text)}</div>
    <section class="moral"><h3>গল্পের শিক্ষা</h3>${paras(s.moral)}</section>
    ${s.ref ? `<p class="ref">${esc(s.ref)}</p>` : ""}
    <nav class="pager">
      ${prev ? `<button data-go="${prev.id}">← আগের গল্প</button>` : "<span></span>"}
      <button data-home="1">সব গল্প</button>
      ${next ? `<button data-go="${next.id}">পরের গল্প →</button>` : "<span></span>"}
    </nav>`;
  $("#home").hidden = true; $("#reader").hidden = false;
  window.scrollTo(0, 0); location.hash = "story-" + id;
  $("#reader").querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => openStory(+b.dataset.go)));
  $("#reader").querySelector("[data-home]").addEventListener("click", goHome);
}
function goHome() { $("#reader").hidden = true; $("#home").hidden = false; history.replaceState(null, "", location.pathname); window.scrollTo(0, 0); }

$("#search").addEventListener("input", (e) => { query = e.target.value.trim(); renderList(); });
$("#fontMinus").addEventListener("click", () => { fontSize = Math.max(15, fontSize - 1); document.querySelectorAll(".story-text").forEach((el) => el.style.fontSize = fontSize + "px"); });
$("#fontPlus").addEventListener("click", () => { fontSize = Math.min(24, fontSize + 1); document.querySelectorAll(".story-text").forEach((el) => el.style.fontSize = fontSize + "px"); });
$("#themeBtn").addEventListener("click", () => { dark = !dark; document.body.classList.toggle("dark", dark); });
let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; $("#installBtn").hidden = false; });
$("#installBtn").addEventListener("click", async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; $("#installBtn").hidden = true; });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
renderList();
const m = location.hash.match(/story-(\d+)/); if (m) openStory(+m[1]);
