/* Ghost Protocol Labs: site behaviour. Plain vanilla JS, no dependencies.
 *  - atmosphere: stars, drifting ghosts, parallax moon, cursor trail
 *  - scroll reveal and the current-page marker in the nav
 */
(() => {
  "use strict";


  document.documentElement.classList.add("js");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ------------------------------------------------------------------ atmosphere */
  function stars() {
    const box = $("#stars");
    if (!box) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 90; i++) {
      const s = document.createElement("i");
      const size = rand(1, 2.3);
      s.style.cssText = `left:${rand(0, 100)}%;top:${rand(0, 72)}%;width:${size}px;height:${size}px;--d:${rand(2.5, 7)}s;--delay:${rand(0, 5)}s;--hi:${rand(0.55, 0.95)};--lo:${rand(0.1, 0.35)}`;
      frag.appendChild(s);
    }
    box.appendChild(frag);
  }

  function ghosts() {
    const box = $("#ghosts");
    if (!box || reduce) return;
    const n = innerWidth < 700 ? 4 : 7;
    for (let i = 0; i < n; i++) {
      const size = rand(34, 108);
      const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      el.setAttribute("class", "ghost");
      el.setAttribute("viewBox", "0 0 56 72");
      el.innerHTML = '<use href="#gh"/>';
      el.style.cssText = `--s:${size}px;--x:${rand(2, 92)}%;--y:${rand(8, 78)}%;--op:${(innerWidth < 700 ? rand(0.04, 0.09) : rand(0.05, 0.17)).toFixed(2)};--bl:${(size < 55 ? rand(1, 2.5) : rand(0, 1)).toFixed(1)}px;--bob:${rand(4, 8).toFixed(1)}s;--roam:${rand(16, 34).toFixed(0)}s;--delay:${(-rand(0, 8)).toFixed(1)}s`;
      box.appendChild(el);
    }
  }

  // parallax (mouse + scroll) written to CSS variables, throttled with rAF
  function parallax() {
    if (reduce) return;
    const root = document.documentElement.style;
    let mx = 0, my = 0, ticking = false;
    const apply = () => {
      root.setProperty("--mx", mx.toFixed(3));
      root.setProperty("--my", my.toFixed(3));
      root.setProperty("--sy", String(Math.round(scrollY)));
      ticking = false;
    };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; queue(); }, { passive: true });
    apply();
  }

  // little ghosts that follow the cursor (fine pointers only)
  function cursorTrail() {
    if (reduce || !finePointer) return;
    let lastX = -999, lastY = -999, live = 0;
    addEventListener("pointermove", (e) => {
      if (live > 14 || Math.hypot(e.clientX - lastX, e.clientY - lastY) < 34) return;
      lastX = e.clientX; lastY = e.clientY;
      const t = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      t.setAttribute("class", "trail");
      t.setAttribute("viewBox", "0 0 56 72");
      t.setAttribute("aria-hidden", "true");
      t.innerHTML = '<use href="#gh"/>';
      t.style.setProperty("--tx", `${e.clientX - 9}px`);
      t.style.setProperty("--ty", `${e.clientY - 12}px`);
      document.body.appendChild(t);
      live++;
      t.addEventListener("animationend", () => { t.remove(); live--; }, { once: true });
    }, { passive: true });
  }

  /* ------------------------------------------------------------------ typing + reveal + nav */

  function reveal() {
    const items = $$(".reveal");
    if (reduce || !("IntersectionObserver" in window)) return items.forEach((n) => n.classList.add("in"));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    items.forEach((n) => io.observe(n));
  }


  // mark the nav link of the page you are on
  function currentPage() {
    const file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll(".nav nav a").forEach((a) => {
      const target = (a.getAttribute("href") || "").split("#")[0].toLowerCase();
      if (target === file) a.setAttribute("aria-current", "page");
    });
  }

  stars(); ghosts(); parallax(); cursorTrail(); reveal(); currentPage();
})();
