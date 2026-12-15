/* Al Barkat Sweets & Bakers - site behaviour: mobile menu, header state, gentle reveal */
(function () {
  "use strict";
  var header = document.querySelector(".site-header");
  var btn = document.getElementById("menu-btn");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    if (!header || !btn) return;
    header.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (header && btn && nav) {
    btn.addEventListener("click", function () { setMenu(!header.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("open")) { setMenu(false); btn.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (header.classList.contains("open") && !header.contains(e.target)) setMenu(false);
    });
    var mq = window.matchMedia("(min-width:1024px)");
    var onMq = function () { setMenu(false); };
    if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  if (header) {
    var ticking = false;
    var update = function () { header.classList.toggle("is-stuck", window.scrollY > 8); ticking = false; };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  var items = document.querySelectorAll(".reveal");
  if (!items.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
  /* safety net: never leave content hidden */
  window.setTimeout(function () { items.forEach(function (el) { el.classList.add("in"); }); }, 4000);
})();
