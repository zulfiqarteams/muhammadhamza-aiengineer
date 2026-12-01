/* Project pages: restore saved theme, keep it saved, and toggle it (plain fallback; motion.js adds the circular reveal). */
(function () {
  try { if (localStorage.getItem("hs-theme") === "light") document.body.classList.add("light-mode"); } catch (e) {}
  new MutationObserver(function () {
    try { localStorage.setItem("hs-theme", document.body.classList.contains("light-mode") ? "light" : "dark"); } catch (e) {}
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  var t = document.querySelector(".theme-btn");
  if (t) t.addEventListener("click", function () { document.body.classList.toggle("light-mode"); });
})();
