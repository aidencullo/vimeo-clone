// Vimeo-inspired clone — original code, sample films only.
// Sample videos: public Blender open movies streamed from the Internet Archive
// (Google's sample bucket, the previous source, now returns 403 on every file).
// Thumbnails: picsum.photos placeholders. No Vimeo code, assets or branding copied.

const ARCHIVE = "https://archive.org/download/";
const thumb = (seed) => `https://picsum.photos/seed/${seed}/640/360`;

const VIDEOS = [
  { id: "bbb", title: "Big Buck Bunny", creator: "Blender Foundation", category: "Animation", duration: "9:56", views: "2.4M views · 3 weeks ago", src: ARCHIVE + "BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4", thumb: thumb("bunny"), desc: "A giant rabbit takes revenge on three bullying rodents in this beloved Blender open movie. Comedy, slapstick and some very good fur." },
  { id: "sintel", title: "Sintel", creator: "Blender Foundation", category: "Staff Picks", duration: "14:48", views: "1.8M views · 1 month ago", src: ARCHIVE + "Sintel_201809/Sintel.mp4", thumb: thumb("sintel"), desc: "A lonely young woman searches for the baby dragon she once befriended. A short fantasy film about loss, and what we chase to undo it." },
  { id: "tos", title: "Tears of Steel", creator: "Blender Foundation", category: "Staff Picks", duration: "12:14", views: "1.1M views · 2 months ago", src: ARCHIVE + "tears-of-steel_202601/Tears%20of%20Steel.mp4", thumb: thumb("steel"), desc: "Forty years in the future, a group of scientists in Amsterdam try to change the past and save a robot's broken heart. Sci-fi, made in the open." },
  { id: "ed", title: "Elephants Dream", creator: "Orange Open Movie Project", category: "Animation", duration: "10:53", views: "860K views · 2 months ago", src: ARCHIVE + "ElephantsDream_628/ElephantsDream_720p_DivXPlus_512kb.mp4", thumb: thumb("elephant"), desc: "Two travellers wander an infinite, dreamlike machine. The first film ever made with open-source tools — strange, beautiful, and still worth a watch." },
];

const COMMENTS = {
  bbb: [{ author: "Mara", text: "The fur rendering in this still holds up. Wild for an open movie." }],
  sintel: [{ author: "Jonas", text: "That ending gets me every single time." }],
  tos: [{ author: "Priya", text: "Amsterdam has never looked this good in a sci-fi film." }],
};

let currentCategory = "all";
let currentQuery = "";
let currentVideo = null;
const liked = new Set(JSON.parse(localStorage.getItem("vimeo-clone-likes") || "[]"));
const myComments = JSON.parse(localStorage.getItem("vimeo-clone-comments") || "{}");

function filtered() {
  return VIDEOS.filter((v) => {
    const catOk = currentCategory === "all" || v.category === currentCategory;
    const q = currentQuery.trim().toLowerCase();
    const qOk = !q || [v.title, v.creator, v.category, v.desc].join(" ").toLowerCase().includes(q);
    return catOk && qOk;
  });
}

function renderHero() {
  const featured = VIDEOS.find((v) => v.id === "sintel");
  document.getElementById("hero").innerHTML = `
    <div class="hero-text">
      <span class="eyebrow">Staff Pick · Featured film</span>
      <h1>${featured.title}</h1>
      <p>${featured.desc}</p>
      <button class="btn primary" onclick="event.stopPropagation(); openVideo('${featured.id}')">▶ Watch now · ${featured.duration}</button>
    </div>
    <img src="${featured.thumb}" alt="Still from ${featured.title}">`;
  document.getElementById("hero").onclick = () => openVideo(featured.id);
}

function renderGrid() {
  const list = filtered();
  const grid = document.getElementById("videoGrid");
  document.getElementById("emptyState").hidden = list.length > 0;
  document.getElementById("feedTitle").textContent =
    currentQuery ? `Results for “${currentQuery}”` :
    currentCategory === "all" ? "Staff Picks" : currentCategory;
  grid.innerHTML = list.map((v) => `
    <article class="card" onclick="openVideo('${v.id}')">
      <div class="thumb"><img src="${v.thumb}" alt="" loading="lazy"><span class="duration">${v.duration}</span></div>
      <h3>${v.title}</h3>
      <p class="creator"><b>${v.creator}</b> · ${v.category}</p>
      <p class="stats">${v.views}${liked.has(v.id) ? " · ♥ Liked" : ""}</p>
    </article>`).join("");
}

function renderChips() {
  const cats = ["all", ...new Set(VIDEOS.map((v) => v.category))];
  document.getElementById("categoryChips").innerHTML = cats.map((c) => `
    <button class="chip ${currentCategory === c ? "active" : ""}" onclick="setCategory('${c}')">${c === "all" ? "All videos" : c}</button>`).join("");
}

function setCategory(cat, el) {
  currentCategory = cat;
  document.querySelectorAll(".navlink").forEach((b) => b.classList.toggle("active", b.dataset.cat === cat));
  renderChips();
  renderGrid();
}

function onSearch(q) { currentQuery = q; renderGrid(); }

function goHome() {
  document.getElementById("homeView").hidden = false;
  document.getElementById("watchView").hidden = true;
  const p = document.getElementById("player");
  p.pause(); p.removeAttribute("src"); p.load();
  renderGrid();
}

function openVideo(id) {
  const v = VIDEOS.find((x) => x.id === id);
  if (!v) return;
  currentVideo = v;
  document.getElementById("homeView").hidden = true;
  document.getElementById("watchView").hidden = false;
  const p = document.getElementById("player");
  p.src = v.src; p.poster = v.thumb; p.play().catch(() => {});
  document.getElementById("watchTitle").textContent = v.title;
  document.getElementById("watchCreator").textContent = `${v.creator} · ${v.category}`;
  document.getElementById("watchStats").textContent = v.views;
  document.getElementById("watchDesc").textContent = v.desc;
  updateLikeBtn();
  renderComments();
  document.getElementById("upNext").innerHTML = VIDEOS.filter((x) => x.id !== id).slice(0, 6).map((x) => `
    <div class="upnext-item" onclick="openVideo('${x.id}')">
      <img src="${x.thumb}" alt="">
      <div><h4>${x.title}</h4><p>${x.creator} · ${x.duration}</p></div>
    </div>`).join("");
  window.scrollTo({ top: 0 });
}

function updateLikeBtn() {
  const btn = document.getElementById("likeBtn");
  btn.textContent = liked.has(currentVideo.id) ? "♥ Liked" : "♡ Like";
}
function toggleLike() {
  if (liked.has(currentVideo.id)) liked.delete(currentVideo.id);
  else liked.add(currentVideo.id);
  localStorage.setItem("vimeo-clone-likes", JSON.stringify([...liked]));
  updateLikeBtn(); renderGrid();
}
function shareVideo() {
  const url = location.href.split("#")[0] + "#watch-" + currentVideo.id;
  if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
  alert("Link copied (mock): " + url);
}
function renderComments() {
  const all = [...(COMMENTS[currentVideo.id] || []), ...(myComments[currentVideo.id] || [])];
  document.getElementById("commentList").innerHTML = all.length
    ? all.map((c) => `<li><b>${c.author}</b>${c.text}</li>`).join("")
    : "<li>No comments yet — be the first.</li>";
}
function addComment() {
  const input = document.getElementById("commentInput");
  const text = input.value.trim();
  if (!text) return;
  (myComments[currentVideo.id] = myComments[currentVideo.id] || []).push({ author: "You", text });
  localStorage.setItem("vimeo-clone-comments", JSON.stringify(myComments));
  input.value = "";
  renderComments();
}

function openUpload() { document.getElementById("uploadModal").hidden = false; }
function closeUpload() { document.getElementById("uploadModal").hidden = true; }
function doUpload() {
  const file = document.getElementById("upFile").files[0];
  if (!file) { alert("Pick a video file first."); return; }
  const v = {
    id: "upload-" + Date.now(),
    title: document.getElementById("upTitle").value.trim() || file.name,
    creator: document.getElementById("upCreator").value.trim() || "You",
    category: document.getElementById("upCategory").value,
    duration: "—",
    views: "Just uploaded · local only",
    src: URL.createObjectURL(file),
    thumb: thumb("upload-" + Date.now()),
    desc: "Uploaded locally in your browser. Refresh and it's gone — nothing was sent to a server.",
  };
  VIDEOS.unshift(v);
  closeUpload();
  currentCategory = "all"; currentQuery = "";
  document.getElementById("searchInput").value = "";
  renderChips(); renderGrid();
  openVideo(v.id);
}

renderHero();
renderChips();
renderGrid();
