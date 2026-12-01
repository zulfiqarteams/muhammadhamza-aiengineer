/* Figma-style cursor. The arrow sticks to the pointer; the name tag trails slightly behind (like a collaborator's
   cursor). It only appears over elements that have hover effects, and shows a label for what the element does.
   One rAF loop that runs only while the cursor is visible. Skipped on touch devices and for reduced motion. */
(function () {
  "use strict";
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function txt(el, sel) { var n = sel ? el.querySelector(sel) : el; return n ? n.textContent.replace(/\s+/g, " ").trim() : ""; }
  /* first match wins, so more specific selectors come first */
  var MAP = [
    [".hover-items .icon", function (el) { return el.getAttribute("title") || "Open"; }],
    [".portfolio-item", function () { return "View project"; }],
    [".blog", function () { return "Read article"; }],   /* was "Coming soon": the cards now link to real articles */
    [".tech-tile", function (el) { return txt(el, "strong"); }],
    [".proj-stat", function () { return "Result"; }],
    [".proj-card", function () { return "Feature"; }],
    [".proj-shot", function () { return "Preview"; }],
    [".proj-back", function () { return "Go back"; }],
    [".main-btn", function (el) { return txt(el, ".btn-text") || "Open"; }],
    [".control", function (el) { return el.getAttribute("data-label") || el.getAttribute("data-id") || "Go"; }],
    [".theme-btn", function () { return "Switch theme"; }],
    [".contact-icon a", function (el) { return el.getAttribute("title") || el.getAttribute("aria-label") || "Open"; }],
    [".contact-item", function () { return "Get in touch"; }],
    [".left-header .image", function () { return "Hamza"; }],
    [".about-item", function () { return "Highlights"; }],
    [".timeline-item", function () { return "Timeline"; }],
    [".progress-bar", function () { return "Skill"; }],
    [".hs-launcher", function () { return "Ask my assistant"; }]
  ];
  var SEL = MAP.map(function (m) { return m[0]; }).join(",");

  var root = document.documentElement, wrap = document.createElement("div");
  wrap.className = "fcur"; wrap.setAttribute("aria-hidden", "true");
  wrap.innerHTML = '<div class="fcur-a"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 3l15 7.5-6.4 2L10 19 4 3z" fill="currentColor" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div><div class="fcur-t"></div>';
  document.body.appendChild(wrap);
  var arrow = wrap.firstChild, tag = wrap.lastChild;

  var x = -100, y = -100, tx = -100, ty = -100, raf = 0, on = false, label = "";

  function frame() {
    tx += (x - tx) * 0.2; ty += (y - ty) * 0.2;
    arrow.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    tag.style.transform = "translate3d(" + (tx + 16) + "px," + (ty + 20) + "px,0)";
    raf = on || Math.abs(x - tx) > 0.2 || Math.abs(y - ty) > 0.2 ? requestAnimationFrame(frame) : 0;
  }
  function show(text) {
    if (!on) { tx = x; ty = y; on = true; wrap.classList.add("on"); root.classList.add("cursor-on"); }
    if (text !== label) { label = text; tag.textContent = text; tag.classList.remove("pop"); void tag.offsetWidth; tag.classList.add("pop"); }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function hide() {
    if (!on) return;
    on = false; label = ""; wrap.classList.remove("on", "down"); root.classList.remove("cursor-on");
  }
  function resolve(t) {
    if (!t || !t.closest) return null;
    var hit = t.closest(SEL); if (!hit) return null;
    for (var i = 0; i < MAP.length; i++) {
      var m = hit.closest(MAP[i][0]);
      if (m) return MAP[i][1](m) || "Hamza";
    }
    return null;
  }

  document.addEventListener("pointermove", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    var l = resolve(e.target);
    if (l) show(l); else hide();
  }, { passive: true });
  document.addEventListener("pointerdown", function () { if (on) wrap.classList.add("down"); }, { passive: true });
  document.addEventListener("pointerup", function () { wrap.classList.remove("down"); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", hide);
  window.addEventListener("blur", hide);
  document.addEventListener("scroll", function () { hide(); }, { passive: true, capture: true });
})();
