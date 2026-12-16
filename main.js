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
    window.requestAnimationFrame(update);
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


/* Opening-hours status (Asia/Karachi), quantity stepper, product search */
(function () {
  "use strict";
  var OPENS_AT = 7; /* 7:00 AM; closes 12:00 AM (midnight) = end of the same calendar day */
  function karachiHour() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      for (var i = 0; i < parts.length; i++) if (parts[i].type === "hour") return parseInt(parts[i].value, 10) % 24;
    } catch (e) {}
    return null; /* unknown: show nothing rather than guess */
  }
  var stat = document.querySelectorAll("[data-hours-status]");
  function paint() {
    var h = karachiHour();
    stat.forEach(function (el) {
      if (h === null) { el.hidden = true; return; }
      var open = h >= OPENS_AT, short = el.getAttribute("data-hours-status") === "short";
      el.hidden = false;
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
      el.textContent = open ? (short ? "Open now" : "Open now, closes at 12:00 AM (midnight)") : (short ? "Closed now" : "Closed now, opens at 7:00 AM");
    });
  }
  if (stat.length) { paint(); window.setInterval(paint, 60000); }

  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  /* quantity: rewrites only the WhatsApp message, never the price */
  document.querySelectorAll(".card__buy").forEach(function (buy) {
    var links = buy.querySelectorAll('a[href*="wa.me"]');
    var h3 = buy.closest(".card") && buy.closest(".card").querySelector("h3");
    if (!links.length || !h3) return;
    var name = h3.textContent, n = 1;
    links.forEach(function (a) { a.setAttribute("data-href0", a.getAttribute("href")); });
    var box = mk("div", "qty"), out = mk("output", "qty__n", "1"), minus = mk("button", "qty__b", "\u2212"), plus = mk("button", "qty__b", "+");
    box.setAttribute("role", "group"); box.setAttribute("aria-label", "Quantity for " + name);
    minus.type = plus.type = "button";
    minus.setAttribute("aria-label", "Decrease quantity of " + name); plus.setAttribute("aria-label", "Increase quantity of " + name);
    out.setAttribute("aria-live", "polite");
    function apply() {
      out.textContent = n;
      links.forEach(function (a) {
        var h0 = a.getAttribute("data-href0");
        if (n === 1) { a.setAttribute("href", h0); return; }
        var i = h0.indexOf("?text="), t = decodeURIComponent(h0.slice(i + 6));
        a.setAttribute("href", h0.slice(0, i) + "?text=" + encodeURIComponent(t + " Quantity: " + n));
      });
    }
    minus.addEventListener("click", function () { if (n > 1) { n--; apply(); } });
    plus.addEventListener("click", function () { if (n < 99) { n++; apply(); } });
    box.appendChild(minus); box.appendChild(out); box.appendChild(plus);
    buy.insertBefore(box, buy.firstChild);
  });

  /* search (product pages only) */
  var cats = document.querySelectorAll("main .cat"), cards = document.querySelectorAll("main .cat .card");
  if (cats.length && cards.length >= 6) {
    var wa = document.querySelector('a[href*="wa.me"]');
    var f = mk("div", "finder"), box = mk("div", "finder__box"), inp = mk("input"), lab = mk("label", "vh", "Search products"), msg = mk("p", "finder__msg");
    box.insertAdjacentHTML("beforeend", '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>');
    inp.type = "search"; inp.id = "finder"; inp.placeholder = "Search this page, e.g. barfi"; inp.setAttribute("autocomplete", "off"); lab.htmlFor = "finder";
    msg.setAttribute("aria-live", "polite");
    box.appendChild(lab); box.appendChild(inp); f.appendChild(box); f.appendChild(msg);
    cats[0].parentNode.insertBefore(f, cats[0]);
    var idx = [].map.call(cards, function (c) { return { el: c, t: c.textContent.toLowerCase().replace(/\s+/g, " ") }; });
    inp.addEventListener("input", function () {
      var q = inp.value.toLowerCase().trim().split(/\s+/).filter(Boolean), shown = 0;
      idx.forEach(function (o) {
        var ok = q.every(function (w) { return o.t.indexOf(w) > -1; });
        o.el.hidden = !ok; if (ok) shown++;
      });
      cats.forEach(function (c) {
        var any = c.querySelector(".card:not([hidden])");
        c.hidden = !any;
        var sec = c.closest("section");
        if (sec && !sec.contains(f)) sec.hidden = !sec.querySelector(".cat:not([hidden])");
      });
      msg.textContent = "";
      if (!q.length) return;
      if (!shown) {
        msg.appendChild(document.createTextNode("No item matches \u201c" + inp.value.trim() + "\u201d. "));
        if (wa) { var a = mk("a", "", "Ask us on WhatsApp"); a.href = wa.href; a.target = "_blank"; a.rel = "noopener"; msg.appendChild(a); }
      } else msg.textContent = shown + (shown === 1 ? " item" : " items") + " found";
    });
  }
})();
