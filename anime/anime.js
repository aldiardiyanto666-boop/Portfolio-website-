// ===== Aldi Portfolio · Anime Edition =====
const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } },
};

// ---------- Loading screen ----------
const loader = document.getElementById("loader");
let seenIntro = false;
try { seenIntro = sessionStorage.getItem("introSeen") === "1"; } catch (e) { /* abaikan */ }
function closeLoader() {
  loader.classList.add("done");
  try { sessionStorage.setItem("introSeen", "1"); } catch (e) { /* abaikan */ }
}
if (seenIntro || reduceMotion || location.search.includes("nointro")) {
  loader.classList.add("done");
} else {
  document.getElementById("loader-start").addEventListener("click", closeLoader);
  setTimeout(closeLoader, 2600);
}

// ---------- Tema terang / gelap ----------
const themeBtn = document.getElementById("theme-toggle");
function applyTheme(t) {
  root.dataset.theme = t;
  themeBtn.textContent = t === "dark" ? "☀" : "☾";
}
applyTheme(store.get("animeTheme") || "dark");
themeBtn.addEventListener("click", () => {
  const t = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(t);
  store.set("animeTheme", t);
});

// ---------- Navbar ----------
const navbar = document.querySelector(".navbar");
const navLinks = document.querySelector(".nav-links");
const navToggle = document.querySelector(".nav-toggle");
window.addEventListener("scroll", () => navbar.classList.toggle("scrolled", window.scrollY > 10));
navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", open);
});
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));

const sections = document.querySelectorAll("section[id]");
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${e.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach((s) => spy.observe(s));

// ---------- Filter proyek ----------
const filterBtns = document.querySelectorAll(".filter-btn");
const cards = document.querySelectorAll(".project-card");
filterBtns.forEach((btn) => btn.addEventListener("click", () => {
  filterBtns.forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  const f = btn.dataset.filter;
  cards.forEach((c) => c.classList.toggle("hide", f !== "all" && c.dataset.tool !== f));
}));

// ---------- Modal (gaya visual novel) ----------
const modal = document.getElementById("project-modal");
const details = modal.querySelectorAll(".project-detail");
const vnName = document.getElementById("vn-name");
let lastFocus = null;
function openModal(card) {
  details.forEach((d) => d.classList.toggle("active", d.id === card.dataset.target));
  vnName.textContent = card.dataset.arc;
  modal.classList.add("open");
  modal.scrollTop = 0;
  document.body.style.overflow = "hidden";
  lastFocus = document.activeElement;
  modal.querySelector(".modal-close").focus();
}
function closeModal() {
  modal.classList.remove("open");
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}
cards.forEach((c) => c.addEventListener("click", () => openModal(c)));
modal.querySelector(".modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("open")) closeModal(); });

// ---------- Reveal saat scroll ----------
const reveal = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); reveal.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));

// ---------- Maskot Datachi ----------
const tips = [
  "Klik kartu ARC buat lihat detail proyeknya ya~ ✨",
  "Aldi pernah melayani ±300 pelanggan per hari. すごい! (Sugoi!)",
  "Psst… semua data proyek di sini fiktif, tapi dibuat semirip kondisi nyata.",
  "Proyek SQL-nya pakai window function lho. Keren kan? 😼",
  "Tombol 🌸 di menu atas bisa mematikan kelopak sakura.",
  "Mau rekrut Aldi? Langsung cek STAGE 06: Kontak! 📩",
];
let tipIdx = 0;
const buddy = document.getElementById("buddy");
const buddyText = document.getElementById("buddy-text");
let hideTimer = null;
function showTip(ms) {
  buddyText.classList.remove("gone");
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => buddyText.classList.add("gone"), ms);
}
showTip(9000);
document.getElementById("buddy-btn").addEventListener("click", () => {
  tipIdx = (tipIdx + 1) % tips.length;
  buddyText.textContent = tips[tipIdx];
  showTip(7000);
  buddyText.style.animation = "none"; void buddyText.offsetWidth; buddyText.style.animation = "";
});
document.getElementById("buddy-close").addEventListener("click", () => buddy.classList.add("hidden"));

// ---------- Kelopak sakura ----------
const canvas = document.getElementById("sakura");
const ctx = canvas.getContext("2d");
const sakuraBtn = document.getElementById("sakura-toggle");
let petals = [];
let running = false;
let rafId = null;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function makePetal(randomY) {
  return {
    x: Math.random() * innerWidth,
    y: randomY ? Math.random() * innerHeight : -20,
    s: 6 + Math.random() * 7,
    vy: 0.5 + Math.random() * 0.9,
    vx: -0.3 + Math.random() * 0.9,
    r: Math.random() * Math.PI * 2,
    vr: -0.02 + Math.random() * 0.04,
    sw: Math.random() * Math.PI * 2,
    c: Math.random() < 0.7 ? "#FF9EC0" : "#FFC7DA",
  };
}
function drawPetal(p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.r);
  ctx.scale(1, 0.6 + 0.4 * Math.abs(Math.sin(p.sw)));
  ctx.beginPath();
  ctx.moveTo(0, -p.s);
  ctx.bezierCurveTo(p.s * 0.9, -p.s * 0.6, p.s * 0.7, p.s * 0.7, 0, p.s);
  ctx.bezierCurveTo(-p.s * 0.7, p.s * 0.7, -p.s * 0.9, -p.s * 0.6, 0, -p.s);
  ctx.fillStyle = p.c;
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.restore();
}
function tick() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  petals.forEach((p, i) => {
    p.sw += 0.03;
    p.x += p.vx + Math.sin(p.sw) * 0.6;
    p.y += p.vy;
    p.r += p.vr;
    if (p.y > innerHeight + 20 || p.x > innerWidth + 30 || p.x < -30) petals[i] = makePetal(false);
    drawPetal(p);
  });
  rafId = requestAnimationFrame(tick);
}
function setSakura(on) {
  running = on;
  sakuraBtn.setAttribute("aria-pressed", on);
  if (on) {
    const n = innerWidth < 640 ? 14 : 26;
    petals = Array.from({ length: n }, () => makePetal(true));
    if (!rafId) tick();
  } else {
    cancelAnimationFrame(rafId);
    rafId = null;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
  }
}
resize();
window.addEventListener("resize", resize);
const savedSakura = store.get("animeSakura");
setSakura(savedSakura ? savedSakura === "on" : !reduceMotion);
sakuraBtn.addEventListener("click", () => {
  setSakura(!running);
  store.set("animeSakura", running ? "on" : "off");
});

document.getElementById("year").textContent = new Date().getFullYear();
