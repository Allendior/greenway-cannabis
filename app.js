/* =================================================================
   Greenway Cannabis Boutique — app.js
   Vanilla JS, no dependencies. Handles: age gate, announcement,
   mobile nav, hero reveal, and the live product discovery menu.
   ================================================================= */
(function () {
  "use strict";

  /* --- Compatibility shims for older browsers (older iOS Safari, legacy PCs) --- */
  // NodeList.forEach (missing on some older engines)
  if (typeof NodeList !== "undefined" && !NodeList.prototype.forEach) {
    NodeList.prototype.forEach = Array.prototype.forEach;
  }
  // requestAnimationFrame fallback
  var raf = window.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
  // matchMedia fallback (very old browsers)
  var mm = window.matchMedia || function () { return { matches: false }; };

  var reduceMotion = mm("(prefers-reduced-motion: reduce)").matches;

  /* Terpene notes per mood — navigational discovery aid only.
     No medical or therapeutic claims. */
  var MOOD_NOTES = {
    Unwind: "Myrcene-forward selections — the earthy, mellow end of the shelf.",
    Uplift: "Limonene-forward selections — bright, citrus-leaning profiles.",
    Focus:  "Pinene-forward selections — crisp, herbal, clear-headed profiles.",
    Social: "Caryophyllene &amp; limonene profiles — easygoing, shareable picks.",
    Sleep:  "Myrcene &amp; linalool profiles — the softest, most restful end of the shelf."
  };

  /* ---------------- AGE GATE ---------------- */
  var gate = document.getElementById("age-gate");
  var site = document.getElementById("site");

  function hasVerified() {
    return document.cookie.split("; ").indexOf("gw_age=1") !== -1;
  }

  function openSite() {
    // Session cookie (no expiry) — cleared when the browser session ends.
    document.cookie = "gw_age=1; path=/; SameSite=Lax";
    if (gate) gate.setAttribute("hidden", "");
    if (site) site.removeAttribute("hidden");
    document.body.style.overflow = "";
    initSite();
  }

  function initAgeGate() {
    if (hasVerified()) {
      openSite();
      return;
    }
    if (!gate) { if (site) site.removeAttribute("hidden"); initSite(); return; }

    gate.removeAttribute("hidden");
    document.body.style.overflow = "hidden";

    var yes = document.getElementById("age-yes");
    var no = document.getElementById("age-no");
    var deny = document.getElementById("age-deny");
    var card = gate.querySelector(".age-gate__card");

    if (yes) yes.addEventListener("click", openSite);
    if (no) no.addEventListener("click", function () {
      if (card) card.setAttribute("hidden", "");
      if (deny) deny.removeAttribute("hidden");
    });

    // Simple focus trap while the gate is open.
    gate.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var focusable = gate.querySelectorAll("button:not([hidden]), [href]");
      var visible = Array.prototype.filter.call(focusable, function (el) {
        return el.offsetParent !== null;
      });
      if (!visible.length) return;
      var first = visible[0], last = visible[visible.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    if (yes) yes.focus();
  }

  /* ---------------- SITE CHROME (nav, announce, hero) ---------------- */
  function initChrome() {
    // Announcement dismiss
    var announce = document.getElementById("announce");
    var announceClose = document.getElementById("announce-close");
    if (announceClose && announce) {
      announceClose.addEventListener("click", function () { announce.setAttribute("hidden", ""); });
    }

    // Mobile nav drawer
    var toggle = document.getElementById("nav-toggle");
    var drawer = document.getElementById("nav-drawer");
    if (toggle && drawer) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        if (open) drawer.setAttribute("hidden", ""); else drawer.removeAttribute("hidden");
      });
      drawer.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          toggle.setAttribute("aria-expanded", "false");
          drawer.setAttribute("hidden", "");
        });
      });
    }

    // Hero staggered reveal (single orchestrated moment)
    var reveals = document.querySelectorAll(".reveal");
    if (reduceMotion) {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      raf(function () {
        raf(function () {
          reveals.forEach(function (el) { el.classList.add("is-in"); });
        });
      });
    }
  }

  /* ---------------- PRODUCT MENU ---------------- */
  /* Embedded fallback so the site works even when opened directly (file://),
     where fetching products.json is blocked. When served over http (local
     server or Vercel), the live products.json is used instead and this is
     ignored. Keep in sync with products.json if you edit by hand. */
  var FALLBACK_PRODUCTS = [
    {"id":"bc-quadra","brand":"Broken Coast","name":"Quadra","category":"Flower","format":"Dried Flower","size":"3.5 g","type":"Indica","thc":24.0,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":42.00,"moods":["Unwind","Sleep"],"inStore":true,"featured":true},
    {"id":"bc-holy-grail","brand":"Broken Coast","name":"Holy Grail Kush","category":"Flower","format":"Dried Flower","size":"3.5 g","type":"Hybrid","thc":23.0,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":40.00,"moods":["Unwind","Social"],"inStore":true,"featured":true},
    {"id":"sb-pink-kush","brand":"Simply Bare","name":"Organic BC Pink Kush","category":"Flower","format":"Dried Flower","size":"3.5 g","type":"Indica","thc":22.5,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":39.00,"moods":["Unwind","Sleep"],"inStore":true,"featured":false},
    {"id":"sb-blue-dream","brand":"Simply Bare","name":"Organic Kootenay Blue Dream","category":"Flower","format":"Dried Flower","size":"3.5 g","type":"Sativa","thc":20.0,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":38.00,"moods":["Uplift","Focus"],"inStore":false,"featured":false},
    {"id":"psf-pink-kush","brand":"Pure Sunfarms","name":"Pink Kush","category":"Flower","format":"Dried Flower","size":"3.5 g","type":"Indica","thc":19.0,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":23.00,"moods":["Unwind"],"inStore":true,"featured":false},
    {"id":"psf-island-honey","brand":"Pure Sunfarms","name":"Island Honey","category":"Flower","format":"Dried Flower","size":"7 g","type":"Hybrid","thc":18.5,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":34.00,"moods":["Social","Uplift"],"inStore":true,"featured":false},
    {"id":"shred-tropic-thunder","brand":"Shred","name":"Tropic Thunder Milled","category":"Flower","format":"Milled Flower","size":"7 g","type":"Sativa","thc":18.0,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":30.00,"moods":["Uplift","Social"],"inStore":true,"featured":false},
    {"id":"shred-blueberry-preroll","brand":"Shred","name":"X Blueberry Fritter","category":"Pre-Rolls","format":"Pre-Roll · 10-pack","size":"10 × 0.35 g","type":"Hybrid","thc":21.0,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":33.00,"moods":["Social","Uplift"],"inStore":true,"featured":true},
    {"id":"gs-jean-guy","brand":"Good Supply","name":"Jean Guy","category":"Flower","format":"Dried Flower","size":"3.5 g","type":"Sativa","thc":20.0,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":22.00,"moods":["Uplift","Focus"],"inStore":true,"featured":false},
    {"id":"gs-sativa-preroll","brand":"Good Supply","name":"Sativa Pre-Rolls","category":"Pre-Rolls","format":"Pre-Roll · 3-pack","size":"3 × 0.5 g","type":"Sativa","thc":19.5,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":11.00,"moods":["Uplift","Focus"],"inStore":true,"featured":false},
    {"id":"back-forty-grape-ape","brand":"Back Forty","name":"Grape Ape","category":"Flower","format":"Dried Flower","size":"14 g","type":"Indica","thc":21.0,"thcUnit":"%","cbd":0.1,"cbdUnit":"%","price":55.00,"moods":["Unwind","Sleep"],"inStore":true,"featured":false},
    {"id":"boxhot-510-hybrid","brand":"Boxhot","name":"Guava Gelato 510 Cartridge","category":"Vapes","format":"510 Cartridge","size":"1.0 g","type":"Hybrid","thc":84.0,"thcUnit":"%","cbd":0.5,"cbdUnit":"%","price":40.00,"moods":["Social","Uplift"],"inStore":true,"featured":true},
    {"id":"boxhot-danktanium","brand":"Boxhot","name":"Danktanium Disposable","category":"Vapes","format":"All-in-One Disposable","size":"2.0 g","type":"Indica","thc":88.0,"thcUnit":"%","cbd":0.5,"cbdUnit":"%","price":55.00,"moods":["Unwind","Sleep"],"inStore":false,"featured":false},
    {"id":"solei-free-vape","brand":"Solei","name":"Free Balanced 510 Cartridge","category":"Vapes","format":"510 Cartridge","size":"0.5 g","type":"Hybrid","thc":42.0,"thcUnit":"%","cbd":42.0,"cbdUnit":"%","price":35.00,"moods":["Focus","Social"],"inStore":true,"featured":false},
    {"id":"deep-space-beverage","brand":"Deep Space","name":"Blackcherry Sparkling","category":"Beverages","format":"Sparkling Beverage","size":"355 mL","type":"Hybrid","thc":10.0,"thcUnit":"mg","cbd":0.0,"cbdUnit":"mg","price":4.50,"moods":["Social","Uplift"],"inStore":true,"featured":true},
    {"id":"solei-gummies","brand":"Solei","name":"Balance 1:1 Gummies","category":"Edibles","format":"Soft Chews · 2-pack","size":"2 × 5 mg","type":"Hybrid","thc":10.0,"thcUnit":"mg","cbd":10.0,"cbdUnit":"mg","price":6.00,"moods":["Unwind","Focus"],"inStore":true,"featured":false},
    {"id":"gs-edibles-choc","brand":"Good Supply","name":"Milk Chocolate Bar","category":"Edibles","format":"Chocolate","size":"10 mg","type":"Hybrid","thc":10.0,"thcUnit":"mg","cbd":0.0,"cbdUnit":"mg","price":5.00,"moods":["Unwind","Social"],"inStore":true,"featured":false},
    {"id":"monjour-cbd-chews","brand":"Monjour","name":"CBD Soft Chews","category":"Topicals & CBD","format":"Soft Chews · 5-pack","size":"5 × 20 mg CBD","type":"CBD","thc":0.0,"thcUnit":"mg","cbd":100.0,"cbdUnit":"mg","price":24.00,"moods":["Unwind","Focus"],"inStore":true,"featured":false},
    {"id":"deep-space-shatter","brand":"Deep Space","name":"Galactic Shatter","category":"Concentrates","format":"Shatter","size":"1.0 g","type":"Indica","thc":78.0,"thcUnit":"%","cbd":0.5,"cbdUnit":"%","price":30.00,"moods":["Unwind","Sleep"],"inStore":true,"featured":false},
    {"id":"greenway-grinder","brand":"Greenway","name":"4-Piece Aluminum Grinder","category":"Accessories","format":"Grinder","size":"55 mm","type":"—","thc":0.0,"thcUnit":"","cbd":0.0,"cbdUnit":"","price":20.00,"moods":[],"inStore":true,"featured":false}
  ];

  var PRODUCTS = [];
  var state = {
    q: "", mood: "all", cat: "all", brand: "all",
    minThc: 0, maxPrice: 60, sort: "featured"
  };

  var els = {};

  function cacheEls() {
    els.search = document.getElementById("search-input");
    els.searchClear = document.getElementById("search-clear");
    els.brand = document.getElementById("brand-select");
    els.potency = document.getElementById("potency");
    els.potencyVal = document.getElementById("potency-val");
    els.price = document.getElementById("price");
    els.priceVal = document.getElementById("price-val");
    els.sort = document.getElementById("sort-select");
    els.reset = document.getElementById("filters-reset");
    els.count = document.getElementById("result-count");
    els.grid = document.getElementById("grid");
    els.empty = document.getElementById("empty");
    els.emptyReset = document.getElementById("empty-reset");
    els.moodNote = document.getElementById("mood-note");
    els.tpl = document.getElementById("card-tpl");
  }

  function loadProducts() {
    // No fetch (very old browsers) → use embedded products immediately.
    if (typeof window.fetch !== "function") {
      PRODUCTS = FALLBACK_PRODUCTS;
      return Promise.resolve
        ? Promise.resolve()
        : { then: function (cb) { cb(); return this; } };
    }
    return fetch("products.json", { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        PRODUCTS = (data && data.products) ? data.products : [];
      })
      .catch(function (err) {
        // Fetch blocked (e.g. opened via file://) — use the embedded fallback
        // so the menu still shows. Served over http, this never runs.
        console.warn("products.json unavailable, using embedded products —", err.message);
        PRODUCTS = FALLBACK_PRODUCTS;
      });
  }

  function populateBrands() {
    if (!els.brand) return;
    var brands = PRODUCTS.map(function (p) { return p.brand; })
      .filter(function (v, i, a) { return a.indexOf(v) === i; })
      .sort();
    brands.forEach(function (b) {
      var opt = document.createElement("option");
      opt.value = b; opt.textContent = b;
      els.brand.appendChild(opt);
    });
  }

  function formatThc(p) {
    if (!p.thcUnit) return "—";
    if (p.thc === 0 && p.type === "CBD") return "0 mg";
    return p.thc + (p.thcUnit === "%" ? "%" : " mg");
  }
  function formatCbd(p) {
    if (!p.cbdUnit) return "—";
    if (p.cbd === 0) return p.cbdUnit === "%" ? "<1%" : "0 mg";
    return p.cbd + (p.cbdUnit === "%" ? "%" : " mg");
  }

  function matches(p) {
    // text search — name, brand, category, format, type
    if (state.q) {
      var hay = (p.brand + " " + p.name + " " + p.category + " " + p.format + " " + p.type).toLowerCase();
      if (hay.indexOf(state.q) === -1) return false;
    }
    if (state.mood !== "all" && (!p.moods || p.moods.indexOf(state.mood) === -1)) return false;
    if (state.cat !== "all" && p.category !== state.cat) return false;
    if (state.brand !== "all" && p.brand !== state.brand) return false;
    // potency: only constrains %-unit products; mg items always pass
    if (state.minThc > 0 && p.thcUnit === "%" && p.thc < state.minThc) return false;
    // price: max 60 means "60+" (no upper limit)
    if (state.maxPrice < 60 && p.price > state.maxPrice) return false;
    return true;
  }

  function sortList(list) {
    var s = state.sort;
    return list.slice().sort(function (a, b) {
      if (s === "price-asc") return a.price - b.price;
      if (s === "price-desc") return b.price - a.price;
      if (s === "thc-desc") {
        // normalise: %-unit ranks above mg for a "potency" sort
        var av = a.thcUnit === "%" ? a.thc + 100 : a.thc;
        var bv = b.thcUnit === "%" ? b.thc + 100 : b.thc;
        return bv - av;
      }
      if (s === "name") return a.name.localeCompare(b.name);
      // featured: featured first, then in-store, then name
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      if (a.inStore !== b.inStore) return a.inStore ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }

  function buildCard(p) {
    var node = els.tpl.content.firstElementChild.cloneNode(true);
    node.querySelector(".card__brand").textContent = p.brand;

    var typeEl = node.querySelector(".card__type");
    if (p.type && p.type !== "—") { typeEl.textContent = p.type; typeEl.setAttribute("data-type", p.type); }
    else { typeEl.remove(); }

    node.querySelector(".card__name").textContent = p.name;
    node.querySelector(".card__format").textContent = p.format + " · " + p.size;
    node.querySelector(".card__thc").textContent = formatThc(p);
    node.querySelector(".card__cbd").innerHTML = formatCbd(p);
    node.querySelector(".card__price").textContent = "$" + p.price.toFixed(2);

    var avail = node.querySelector(".card__avail");
    avail.setAttribute("data-in", String(!!p.inStore));
    avail.textContent = p.inStore ? "In store now" : "Ask us — restocking";

    // Subtle, non-transactional action. The card informs; the store sells.
    node.querySelector(".card__action").textContent = p.inStore
      ? "Ask for it at the counter"
      : "Not on the shelf today";

    return node;
  }

  function render() {
    if (!els.grid) return;
    var list = sortList(PRODUCTS.filter(matches));

    els.grid.innerHTML = "";
    if (!list.length) {
      els.empty.removeAttribute("hidden");
    } else {
      els.empty.setAttribute("hidden", "");
      var frag = document.createDocumentFragment();
      list.forEach(function (p) {
        var card = buildCard(p);
        if (!reduceMotion) card.classList.add("card--enter");
        frag.appendChild(card);
      });
      els.grid.appendChild(frag);
      if (!reduceMotion) revealCards();
    }

    // Result count
    var total = PRODUCTS.length;
    if (els.count) {
      if (list.length === total) els.count.textContent = "Showing all " + total + " products";
      else els.count.textContent = "Showing " + list.length + " of " + total + " products";
    }
  }

  var cardObserver;
  function revealCards() {
    if (!("IntersectionObserver" in window)) {
      els.grid.querySelectorAll(".card--enter").forEach(function (c) { c.classList.add("is-in"); });
      return;
    }
    if (!cardObserver) {
      cardObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("is-in"); cardObserver.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px" });
    }
    els.grid.querySelectorAll(".card--enter:not(.is-in)").forEach(function (c) { cardObserver.observe(c); });
  }

  function updateMoodNote() {
    if (!els.moodNote) return;
    if (state.mood === "all" || !MOOD_NOTES[state.mood]) {
      els.moodNote.setAttribute("hidden", "");
      els.moodNote.innerHTML = "";
    } else {
      els.moodNote.innerHTML = MOOD_NOTES[state.mood];
      els.moodNote.removeAttribute("hidden");
    }
  }

  function bindControls() {
    // Search (live)
    if (els.search) {
      els.search.addEventListener("input", function () {
        state.q = els.search.value.trim().toLowerCase();
        els.searchClear.toggleAttribute("hidden", state.q === "");
        render();
      });
    }
    if (els.searchClear) {
      els.searchClear.addEventListener("click", function () {
        els.search.value = ""; state.q = "";
        els.searchClear.setAttribute("hidden", "");
        els.search.focus(); render();
      });
    }

    // Mood chips
    document.querySelectorAll(".chip--mood").forEach(function (chip) {
      chip.addEventListener("click", function () {
        setActive(".chip--mood", chip);
        state.mood = chip.getAttribute("data-mood");
        updateMoodNote();
        render();
      });
    });

    // Category chips
    document.querySelectorAll(".cats .chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        setActive(".cats .chip", chip);
        state.cat = chip.getAttribute("data-cat");
        render();
      });
    });

    // Brand
    if (els.brand) els.brand.addEventListener("change", function () { state.brand = els.brand.value; render(); });

    // Potency
    if (els.potency) els.potency.addEventListener("input", function () {
      state.minThc = parseInt(els.potency.value, 10);
      els.potencyVal.textContent = state.minThc + "%";
      render();
    });

    // Price
    if (els.price) els.price.addEventListener("input", function () {
      state.maxPrice = parseInt(els.price.value, 10);
      els.priceVal.textContent = state.maxPrice >= 60 ? "$60+" : "$" + state.maxPrice;
      render();
    });

    // Sort
    if (els.sort) els.sort.addEventListener("change", function () { state.sort = els.sort.value; render(); });

    // Resets
    if (els.reset) els.reset.addEventListener("click", resetAll);
    if (els.emptyReset) els.emptyReset.addEventListener("click", resetAll);
  }

  function setActive(selector, active) {
    document.querySelectorAll(selector).forEach(function (el) {
      var on = el === active;
      el.classList.toggle("is-active", on);
      el.setAttribute("aria-pressed", String(on));
    });
  }

  function resetAll() {
    state = { q: "", mood: "all", cat: "all", brand: "all", minThc: 0, maxPrice: 60, sort: "featured" };
    if (els.search) { els.search.value = ""; els.searchClear.setAttribute("hidden", ""); }
    if (els.brand) els.brand.value = "all";
    if (els.potency) { els.potency.value = 0; els.potencyVal.textContent = "0%"; }
    if (els.price) { els.price.value = 60; els.priceVal.textContent = "$60+"; }
    if (els.sort) els.sort.value = "featured";
    setActive(".chip--mood", document.querySelector('.chip--mood[data-mood="all"]'));
    setActive(".cats .chip", document.querySelector('.cats .chip[data-cat="all"]'));
    updateMoodNote();
    render();
  }

  var siteReady = false;
  function initSite() {
    if (siteReady) return;
    siteReady = true;
    initChrome();
    cacheEls();
    bindControls();
    loadProducts().then(function () {
      populateBrands();
      render();
    });
  }

  /* ---------------- BOOT ---------------- */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAgeGate);
  } else {
    initAgeGate();
  }
})();
