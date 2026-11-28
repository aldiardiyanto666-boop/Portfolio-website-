// Navbar: shadow saat scroll + menu HP
const navbar = document.querySelector(".navbar");
const navLinks = document.querySelector(".nav-links");
const navToggle = document.querySelector(".nav-toggle");

window.addEventListener("scroll", () => navbar.classList.toggle("scrolled", window.scrollY > 10));
navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", open);
});
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));

// Tandai menu aktif sesuai section yang sedang dilihat
const sections = document.querySelectorAll("section[id]");
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${e.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach((s) => spy.observe(s));

// Filter proyek
const filterBtns = document.querySelectorAll(".filter-btn");
const cards = document.querySelectorAll(".project-card");
filterBtns.forEach((btn) => btn.addEventListener("click", () => {
  filterBtns.forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  const f = btn.dataset.filter;
  cards.forEach((c) => c.classList.toggle("hide", f !== "all" && c.dataset.tool !== f));
}));

// Modal detail proyek
const modal = document.getElementById("project-modal");
const details = modal.querySelectorAll(".project-detail");
let lastFocus = null;

function openModal(id) {
  details.forEach((d) => d.classList.toggle("active", d.id === id));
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
cards.forEach((c) => c.addEventListener("click", () => openModal(c.dataset.target)));
modal.querySelector(".modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("open")) closeModal(); });

// Animasi muncul saat discroll
const reveal = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); reveal.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));

document.getElementById("year").textContent = new Date().getFullYear();
