(function () {
    try { if (localStorage.getItem("hs-theme") === "light") document.body.classList.add("light-mode"); } catch (e) {}
    new MutationObserver(function () {
        try { localStorage.setItem("hs-theme", document.body.classList.contains("light-mode") ? "light" : "dark"); } catch (e) {}
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    [...document.querySelectorAll(".control")].forEach(button => {
        button.addEventListener("click", function() {
            document.querySelector(".active-btn").classList.remove("active-btn");
            this.classList.add("active-btn");
            document.querySelector(".active").classList.remove("active");
            document.getElementById(button.dataset.id).classList.add("active");
        })
    });
    document.querySelector(".theme-btn").addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
    })
    var hash = location.hash.slice(1), target = hash && document.querySelector('.control[data-id="' + hash + '"]');
    if (target && hash !== "home") target.click();
})();
