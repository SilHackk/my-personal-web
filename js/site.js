// site.js: nedideli patobulinimai. Puslapis veikia ir be šio failo.
//   - tamsaus / šviesaus režimo jungiklis (pasirinkimas išsaugomas)
//   - mobilus meniu
//   - aktyvi meniu nuoroda pagal tai, kurią sekciją matai
//   - trūkstamos nuotraukos: svetainėje paslepiamos, kompiuteryje rodomas failo pavadinimas
//   - švelnus sekcijų atsiradimas slenkant
//   - einamieji metai poraštėje
(function () {
  const root = document.documentElement;

  // Mygtukų užrašai ekrano skaitytuvams pagal puslapio kalbą (<html lang="...">)
  const t = root.lang === "lt"
    ? { dark: "Įjungti tamsų režimą", light: "Įjungti šviesų režimą", open: "Atidaryti meniu", close: "Uždaryti meniu" }
    : { dark: "Switch to dark theme", light: "Switch to light theme", open: "Open menu", close: "Close menu" };

  // --- Current year in the footer -------------------------------------------
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // --- Theme toggle (light is default; choice is remembered) ---------------
  const themeBtn = document.querySelector(".theme-toggle");
  function syncThemeLabel() {
    const dark = root.dataset.theme === "dark";
    themeBtn.setAttribute("aria-label", dark ? t.light : t.dark);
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
    menuBtn.setAttribute("aria-label", open ? t.close : t.open);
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

  // --- Missing photos ---------------------------------------------------------
  // On silvijabu.com an empty photo slot is hidden, so the live site never shows
  // a broken image. On your computer it shows a dashed box with the file name,
  // so you can see which photo still needs to be added to images/.
  const isLive = /(^|\.)silvijabu\.com$/.test(location.hostname);
  function markMissing(img) {
    const frame = img.closest(".photo");
    if (!frame || frame.classList.contains("is-missing")) return;
    if (isLive) frame.hidden = true;
    else { frame.classList.add("is-missing"); frame.dataset.file = img.getAttribute("src"); }
  }
  document.querySelectorAll(".photo img").forEach((img) => {
    img.addEventListener("error", () => markMissing(img));
    // Lazy images (e.g. inside closed "Read more") load only later, so ask the
    // server up front whether the file exists. Doesn't work on file://, where
    // the error listener above takes over once the image tries to load.
    if (location.protocol.startsWith("http")) {
      fetch(img.getAttribute("src"), { method: "HEAD" })
        .then((res) => { if (!res.ok) markMissing(img); })
        .catch(() => {});
    }
  });

  // --- Hero nuotrauka slenkant juda šiek tiek lėčiau (iki 24 px) -----------------
  const heroImg = document.querySelector(".hero-figure img");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (heroImg && !calm) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const shift = Math.min(window.scrollY * 0.05, 24);
        heroImg.style.setProperty("--hero-shift", shift.toFixed(1) + "px");
        ticking = false;
      });
    }, { passive: true });
  }

  // --- Subtle fade-in on scroll (CSS skips it if reduced motion is on) ------
  const revealTargets = document.querySelectorAll(".section-head, .about, .spotlight, .rows, .card, .skills, .feature, .contact");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
  }
})();
