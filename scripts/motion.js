/* Motion layer for the portfolio.
   - Adds reveal-on-view, count-up numbers, skill-bar fill, scroll progress, magnetic/tilt/spotlight
     pointer effects, button ripple, nav tooltips and a circular theme-switch transition.
   - Uses IntersectionObserver + passive listeners + requestAnimationFrame; no animation libraries.
   - Does nothing (site renders exactly as before) when the visitor prefers reduced motion. */
(function () {
  "use strict";

  var root = document.documentElement;
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (mq.matches) return;
  root.classList.add("js-motion");

  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- what gets revealed (selector -> optional variant) ---------- */
  var TARGETS = [
    [".left-header .image", "rv-fade"],
    [".right-header .name"], [".right-header > p"], [".right-header .btn-con"],
    [".main-title"], [".port-text"], [".stat-title"], [".port-head"],
    [".left-about h4"], [".left-about > p"],
    [".about-item", "rv-zoom"], [".skill-group"], [".about-focus li"], [".timeline-item"],
    [".portfolio-item", "rv-zoom"], [".blog", "rv-zoom"],
    [".left-contact > p"], [".left-contact h4"], [".contact-item"], [".contact-icon"],
    [".input-control"], [".submit-btn"],
    [".proj-back"], [".tech-tile"], [".proj-stat", "rv-zoom"], [".proj-shot", "rv-zoom"], [".proj-card"], [".proj-code"], [".proj-note"], [".proj-btns"],
    [".art-meta"], [".art-h"], [".art-table"], [".art-flow"], [".art-nav"]
  ];
  var SEL = TARGETS.map(function (t) { return t[0]; }).join(",");

  /* ---------- count-up ---------- */
  function parseCount(el) {
    var m = /^\s*(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(el.textContent);
    if (!m) return null;
    return { to: parseFloat(m[1].replace(/,/g, "")), dec: (m[1].split(".")[1] || "").length, comma: m[1].indexOf(",") > -1, suffix: m[2], final: el.textContent };
  }
  function fmt(c, v) { return (c.comma ? v.toLocaleString("en-US", { minimumFractionDigits: c.dec, maximumFractionDigits: c.dec }) : v.toFixed(c.dec)) + c.suffix; }

  function countUp(el) {
    var c = el._count; if (!c) return;
    var start = null, dur = 1400;
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = fmt(c, c.to * e);
      if (p < 1) el._raf = requestAnimationFrame(tick); else el.textContent = c.final;
    }
    cancelAnimationFrame(el._raf);
    el._raf = requestAnimationFrame(tick);
  }
  function resetCount(el) {
    var c = el._count; if (!c) return;
    cancelAnimationFrame(el._raf);
    el.textContent = fmt(c, 0);
  }
  var counters = [].slice.call(document.querySelectorAll(".large-text, .prog-text"));
  counters.forEach(function (el) { el._count = parseCount(el); });

  /* ---------- reveal engine ---------- */
  var variants = new Map();
  TARGETS.forEach(function (t) {
    document.querySelectorAll(t[0]).forEach(function (el) { if (t[1]) variants.set(el, t[1]); });
  });

  var io = new IntersectionObserver(function (entries) {
    var vis = entries.filter(function (e) { return e.isIntersecting; })
      .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left; });
    vis.forEach(function (e, i) {
      var el = e.target;
      io.unobserve(el);
      el.style.setProperty("--i", Math.min(i, 9));
      requestAnimationFrame(function () {
        el.classList.add("in");
        el.querySelectorAll(".large-text, .prog-text").forEach(countUp);
        if (el.matches(".large-text, .prog-text")) countUp(el);
      });
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  function arm(section) {
    section.querySelectorAll(SEL).forEach(function (el) {
      el.classList.add("rv");
      var v = variants.get(el); if (v) el.classList.add(v);
      el.classList.remove("in");
      io.observe(el);
    });
    section.querySelectorAll(".large-text, .prog-text").forEach(resetCount);
  }
  function disarm(section) {
    section.querySelectorAll(SEL).forEach(function (el) { io.unobserve(el); el.classList.remove("in"); });
    section.querySelectorAll(".large-text, .prog-text").forEach(function (el) {
      cancelAnimationFrame(el._raf);
      if (el._count) el.textContent = el._count.final;
    });
  }

  var sections = [].slice.call(document.querySelectorAll(".container"));
  var mo = new MutationObserver(function (list) {
    list.forEach(function (m) {
      var s = m.target, was = (m.oldValue || "").split(/\s+/).indexOf("active") > -1, now = s.classList.contains("active");
      if (now && !was) { arm(s); window.scrollTo(0, 0); updateProgress(); }
      else if (!now && was) disarm(s);
    });
  });
  sections.forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ["class"], attributeOldValue: true }); });
  var current = document.querySelector(".container.active");
  if (current) arm(current);
  var pageRoot = document.querySelector("[data-motion-root]");
  if (pageRoot) arm(pageRoot);

  /* ---------- scroll progress ---------- */
  var bar = document.createElement("div");
  bar.className = "scroll-progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var ticking = false;
  function updateProgress() {
    ticking = false;
    var max = root.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 8 ? Math.min(1, window.scrollY / max) : 0) + ")";
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); } }, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });

  /* ---------- nav tooltips ---------- */
  document.querySelectorAll(".control").forEach(function (c) {
    var id = c.dataset.id || "";
    c.setAttribute("data-label", id.charAt(0).toUpperCase() + id.slice(1));
    c.setAttribute("aria-label", id);
    if (c.tagName === "A") return;
    c.setAttribute("role", "button"); c.setAttribute("tabindex", "0");
    c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.click(); } });
  });
  var themeBtn = document.querySelector(".theme-btn");
  if (themeBtn) { themeBtn.setAttribute("role", "button"); themeBtn.setAttribute("tabindex", "0"); themeBtn.setAttribute("aria-label", "Toggle light / dark theme");
    themeBtn.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); themeBtn.click(); } }); }

  /* ---------- button ripple ---------- */
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(".main-btn, .theme-btn");
    if (!b) return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
    var s = document.createElement("span");
    s.className = "ripple";
    s.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - r.left - d / 2) + "px;top:" + (e.clientY - r.top - d / 2) + "px";
    b.appendChild(s);
    s.addEventListener("animationend", function () { s.remove(); });
  }, { passive: true });

  /* ---------- circular theme transition ---------- */
  var rot = 0;
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".theme-btn");
    if (!btn) return;
    var icon = btn.querySelector("i"); rot += 180; if (icon) icon.style.rotate = rot + "deg";
    if (!document.startViewTransition || mq.matches) return; // app.js handles the plain toggle
    e.stopImmediatePropagation();
    var r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("vt-run");
    var t = document.startViewTransition(function () { document.body.classList.toggle("light-mode"); });
    t.ready.then(function () {
      root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
        { duration: 750, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(function () {});
    t.finished.finally(function () { root.classList.remove("vt-run"); });
  }, true);

  /* ---------- pointer effects (mouse / trackpad only) ---------- */
  if (finePointer) {
    // magnetic pull
    document.querySelectorAll(".main-btn, .controls .control, .theme-btn, .contact-icon a").forEach(function (el) {
      var strength = el.classList.contains("main-btn") ? 0.18 : 0.28;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - (r.left + r.width / 2)) * strength, y = (e.clientY - (r.top + r.height / 2)) * strength;
        el.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
      });
      el.addEventListener("pointerleave", function () { el.style.translate = ""; });
    });

    // spotlight on cards
    var spotTargets = ".about-item, .blogs .blog";
    var raf = 0, last = null;
    document.addEventListener("pointermove", function (e) {
      var el = e.target.closest && e.target.closest(spotTargets);
      if (!el) return;
      last = { el: el, x: e.clientX, y: e.clientY };
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0; var r = last.el.getBoundingClientRect();
        last.el.style.setProperty("--mx", (last.x - r.left) + "px");
        last.el.style.setProperty("--my", (last.y - r.top) + "px");
      });
    }, { passive: true });
  }

  /* ---------- if the user flips the OS setting mid-session, switch the layer off ---------- */
  var onChange = function () { if (mq.matches) { root.classList.remove("js-motion"); document.querySelectorAll(".rv").forEach(function (el) { el.classList.add("in"); }); } else { root.classList.add("js-motion"); } };
  if (mq.addEventListener) mq.addEventListener("change", onChange);
})();
