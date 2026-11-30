/* Ghost Protocol Labs: site behaviour. Plain vanilla JS, no dependencies.
 *  - atmosphere: stars, drifting ghosts, parallax moon, cursor trail
 *  - scroll reveal, the current-page marker and the mobile menu
 *  - Free Stuff links, the Events page (reads js/events-data.js) and the Trophy Room panel
 */

/* EDITABLE CONFIG: paste a link between the quotes to switch a Free Stuff button on.
   An empty value shows a disabled "[LINK NOT SET]" button, so nothing ever points nowhere. */
const GHPL_CONFIG = {
  FREE_LINKS: {
    github_writeups: "https://github.com/Ghost-Protocol-Lab/Damn_Practical_Write_Ups",
    twitter: "",
    instagram: "",
    facebook: "",
    events_page: "events.html",
    substack: "",
    beehiiv: "",
    activities: "https://ghost-protocol-lab.github.io/Damn_Practical_Activities/",
    discord: "",
    reddit: "",
    telegram: ""
  }
};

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
    document.querySelectorAll(".nav nav a:not(.nav-cta)").forEach((a) => {
      const target = (a.getAttribute("href") || "").split("#")[0].toLowerCase();
      if (target === file) a.setAttribute("aria-current", "page");
    });
  }


  /* ------------------------------------------------------------------ menu, banner, year */
  function menu() {
    const toggle = $(".menu-toggle"), nav = $("#site-menu");
    if (!toggle || !nav) return;
    const set = (open) => { toggle.setAttribute("aria-expanded", String(open)); nav.classList.toggle("is-open", open); };
    toggle.addEventListener("click", () => set(toggle.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { set(false); toggle.focus(); } });
    matchMedia("(min-width: 1041px)").addEventListener("change", (m) => { if (m.matches) set(false); });
  }

  function banner() {
    const btn = $("[data-dismiss-free-banner]");
    if (btn) btn.addEventListener("click", () => { const box = btn.closest("[data-free-banner]"); (box && box.parentElement ? box.parentElement : box).remove(); });
    $$("[data-year]").forEach((n) => { n.textContent = new Date().getFullYear(); });
  }

  /* ------------------------------------------------------------------ Free Stuff links */
  const ICONS = {
    twitter: '<path d="m5 5 14 14M19 5 5 19"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.5"/><circle cx="17.5" cy="6.5" r=".7"/>',
    facebook: '<path d="M14 20v-7h2.5l.5-3H14V8.2c0-.9.3-1.5 1.6-1.5H17V4.1c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.3-3.8 3.8V10H8.5v3H11v7"/>',
    discord: '<path d="M6 7.5c4-2 8-2 12 0l1.5 9c-3 2-4.5 2-6 0-1 .5-2 .5-3 0-1.5 2-3 2-6 0L6 7.5Z"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/>',
    reddit: '<circle cx="12" cy="13" r="7"/><path d="M8 16c2 1.5 6 1.5 8 0M9 12h.1M15 12h.1M12 6l1-3 3 1"/>',
    telegram: '<path d="m4 11 16-6-4 14-4-5-4 3 1-5-5-1Z"/>'
  };
  const NOT_SET = '<button class="btn" type="button" disabled aria-disabled="true">[LINK NOT SET]</button>';

  function linkControl(key, label) {
    const url = String((GHPL_CONFIG.FREE_LINKS[key] || "")).trim();
    if (!/^(https?:\/\/|[\w./-]+\.html?(#[\w-]*)?$)/i.test(url)) return NOT_SET;
    const external = /^https?:\/\//i.test(url);
    const text = esc(label || key.replace(/_/g, " "));
    return `<a class="btn" href="${esc(url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text} <span aria-hidden="true">${external ? "&#8599;" : "&rarr;"}</span></a>`;
  }

  function freeLinks() {
    $$("[data-free-link]").forEach((n) => { n.innerHTML = linkControl(n.dataset.freeLink, n.dataset.linkLabel); });
    $$("[data-social-links]").forEach((n) => {
      n.innerHTML = n.dataset.socialLinks.split(",").filter((k) => ICONS[k]).map((k) =>
        `<span class="social"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>${linkControl(k, k[0].toUpperCase() + k.slice(1))}</span>`).join("");
    });
  }

  /* ------------------------------------------------------------------ modals */
  let lastFocus = null;
  function openModal(m) {
    lastFocus = document.activeElement;
    m.hidden = false;
    document.body.classList.add("modal-open");
    const c = $(".modal__close", m); if (c) c.focus();
  }
  function closeModal(m) {
    m.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function modals() {
    const all = $$(".modal");
    if (!all.length) return;
    all.forEach((m) => $$("[data-modal-close]", m).forEach((n) => n.addEventListener("click", () => closeModal(m))));
    addEventListener("keydown", (e) => {
      const open = all.find((m) => !m.hidden);
      if (!open) return;
      if (e.key === "Escape") return closeModal(open);
      if (e.key !== "Tab") return;
      const f = $$("a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex='-1'])", open).filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function trophies() {
    const modal = $("[data-story-modal]");
    if (!modal) return;
    $$("[data-story]").forEach((b) => b.addEventListener("click", () => openModal(modal)));
  }

  /* ------------------------------------------------------------------ events */
  const eventList = () => (typeof GHPL_EVENTS !== "undefined" && Array.isArray(GHPL_EVENTS) ? GHPL_EVENTS : []);
  const when = (v) => new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(v));
  const listOf = (v) => (Array.isArray(v) ? v : []);

  function eventPreview() {
    const box = $("[data-free-event-preview]");
    if (!box) return;
    const next = eventList().filter((e) => new Date(e.start) >= new Date()).sort((a, b) => new Date(a.start) - new Date(b.start))[0];
    if (!next) return;
    box.innerHTML = `<p class="eyebrow">NEXT EVENT</p><h3>${esc(next.title)}</h3><p class="small muted">${esc(when(next.start))} / ${esc(next.mode)}</p><a class="btn" href="events.html#event-${encodeURIComponent(next.id)}">View event &#8599;</a>`;
  }

  function calendarFile(e) {
    const stamp = (v) => new Date(v).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const text = (v) => String(v == null ? "" : v).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GHPL//Events//EN", "BEGIN:VEVENT", `UID:${e.id}@ghost-protocol-labs`, `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(e.start)}`, e.end ? `DTEND:${stamp(e.end)}` : "", `SUMMARY:${text(e.title)}`, `DESCRIPTION:${text(e.description)}`, `LOCATION:${text(e.location)}`, "END:VEVENT", "END:VCALENDAR"]
      .filter(Boolean).join("\r\n");
    const a = document.createElement("a");
    a.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
    a.download = `${String(e.id).replace(/[^\w-]/g, "")}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
  }

  function events() {
    const filters = $("[data-event-filters]"), modal = $("[data-event-modal]");
    if (!filters || !modal) return;
    const detail = $("[data-event-detail]", modal);
    const all = [...eventList()].sort((a, b) => new Date(a.start) - new Date(b.start));
    const now = new Date();
    let type = "All", view = "upcoming";

    const card = (e) => {
      const img = e.coverImage ? `<img src="${esc(e.coverImage)}" alt="${esc(e.title)} cover image">` : '<div class="ph">[IMAGE PLACEHOLDER]</div>';
      return `<article class="card evcard" id="event-${esc(e.id)}">${img}<div class="evcard__body"><div class="evcard__top"><span class="pill">${esc(e.type)}</span><span>${esc(when(e.start))}</span></div>` +
        `<h3>${esc(e.title)}</h3><p>${esc(e.summary)}</p><dl class="kv"><dt>MODE</dt><dd>${esc(e.mode)}</dd><dt>LOCATION</dt><dd>${esc(e.location)}</dd></dl>` +
        `<div class="evtags">${listOf(e.tags).map((t) => `<span>${esc(t)}</span>`).join("")}</div><button class="btn" type="button" data-event-id="${esc(e.id)}">View Details &#8599;</button></div></article>`;
    };
    const empty = '<div class="card evempty"><p class="eyebrow">SIGNAL LOST</p><h3>Nothing haunting the calendar yet.</h3><p>Check back when the next community signal appears.</p></div>';

    const open = (id) => {
      const e = all.find((x) => x.id === id);
      if (!e || !detail) return;
      detail.innerHTML = `<p class="eyebrow">${esc(e.type)} / EVENT DETAILS</p><h2 id="event-modal-title">${esc(e.title)}</h2>` +
        `<p class="small muted">${esc(when(e.start))}${e.end ? ` &mdash; ${esc(when(e.end))}` : ""}</p><p>${esc(e.description)}</p>` +
        `<dl class="kv"><dt>MODE</dt><dd>${esc(e.mode)}</dd><dt>LOCATION</dt><dd>${esc(e.location)}</dd><dt>SPEAKERS</dt><dd>${listOf(e.speakers).map(esc).join(", ")}</dd></dl>` +
        `<h3>Agenda</h3><ul class="evagenda">${listOf(e.agenda).map((a) => `<li><span>${esc(a.time)}</span>${esc(a.item)}</li>`).join("")}</ul>` +
        `<div class="modal__actions">${e.registerUrl && /^https?:\/\//i.test(e.registerUrl) ? `<a class="btn btn--primary" href="${esc(e.registerUrl)}" target="_blank" rel="noopener noreferrer">Register &#8599;</a>` : '<button class="btn" type="button" disabled>Registration not open yet</button>'}` +
        `<button class="btn" type="button" data-add-calendar>Add to Calendar</button></div>`;
      $("[data-add-calendar]", detail).addEventListener("click", () => calendarFile(e));
      openModal(modal);
    };

    const render = () => {
      ["upcoming", "past"].forEach((v) => {
        const target = $(`[data-event-cards="${v}"]`), section = $(`[data-event-section="${v}"]`);
        if (!target) return;
        const list = all.filter((e) => (v === "upcoming" ? new Date(e.start) >= now : new Date(e.start) < now) && (type === "All" || e.type === type));
        target.innerHTML = list.length ? list.map(card).join("") : empty;
        if (section) section.hidden = v !== view;
      });
      $$("[data-event-id]").forEach((b) => b.addEventListener("click", () => open(b.dataset.eventId)));
    };

    const types = ["All", ...new Set(all.map((e) => e.type))];
    filters.innerHTML = types.map((t) => `<button type="button" class="${t === "All" ? "is-active" : ""}" data-event-type="${esc(t)}">${esc(t)}</button>`).join("");
    $$("[data-event-type]").forEach((b) => b.addEventListener("click", () => {
      type = b.dataset.eventType;
      $$("[data-event-type]").forEach((n) => n.classList.toggle("is-active", n === b));
      render();
    }));
    $$("[data-event-view]").forEach((b) => b.addEventListener("click", () => {
      view = b.dataset.eventView;
      $$("[data-event-view]").forEach((n) => n.classList.toggle("is-active", n === b));
      render();
    }));
    render();
    if (location.hash.startsWith("#event-")) open(decodeURIComponent(location.hash.slice(7)));
  }

  stars(); ghosts(); parallax(); cursorTrail(); reveal(); currentPage(); menu(); banner(); freeLinks(); eventPreview(); modals(); trophies(); events();
})();
