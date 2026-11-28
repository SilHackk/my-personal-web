// site.js: nedideli patobulinimai. Puslapis veikia ir be šio failo.
//   - tamsaus / šviesaus režimo jungiklis (pasirinkimas išsaugomas)
//   - mobilus meniu
//   - aktyvi meniu nuoroda pagal tai, kurią sekciją matai
//   - "Ask about early access" iš karto parenka formos temą
//   - švelnus sekcijų atsiradimas slenkant
//   - einamieji metai poraštėje
(function () {
  const root = document.documentElement;

  // --- Current year in the footer -------------------------------------------
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // --- Theme toggle (light is default; choice is remembered) ---------------
  const themeBtn = document.querySelector(".theme-toggle");
  function syncThemeLabel() {
    const dark = root.dataset.theme === "dark";
    themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  }
  if (themeBtn) {
    syncThemeLabel();
    themeBtn.addEventListener("click", () => {
      const dark = root.dataset.theme !== "dark";
      if (dark) root.dataset.theme = "dark"; else delete root.dataset.theme;
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
      syncThemeLabel();
    });
  }

  // --- Mobile menu ----------------------------------------------------------
  const menuBtn = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  }

  // --- Highlight the nav link of the section currently on screen ------------
  const links = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => {
          if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  // --- "Ask about early access" pre-selects the form topic ------------------
  document.querySelectorAll("[data-topic]").forEach((el) => {
    el.addEventListener("click", () => {
      const select = document.getElementById("f-topic");
      if (select) select.value = el.dataset.topic;
    });
  });

  // --- Subtle fade-in on scroll (CSS skips it if reduced motion is on) ------
  const revealTargets = document.querySelectorAll(".section-head, .split, .principles, .log, .featured, .project, .row, .skills, .beyond-card, .contact");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
  }
})();
