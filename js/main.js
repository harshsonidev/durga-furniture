/* Durga Furniture: behaviour and animations.
   The page works without this file. Features that need no animation (menu, gallery,
   enquiry form, open/closed badge) run first. Each animation is optional: if GSAP or
   a plugin is missing, motion is reduced, or anything throws, the content stays visible. */
(function () {
  "use strict";

  var html = document.documentElement;
  var DATA = window.DURGA || {};
  var BIZ = DATA.business || {};
  var WA_NUMBER = BIZ.whatsapp || "919466644494";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var waLink = function (text) { return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text); };

  // Play-once reveals use IntersectionObserver: no layout reads, and it batches
  // elements that enter together so they can be staggered. bottomCut is the % of
  // the viewport bottom an element must pass before it counts as entered.
  function onEnter(els, fn, bottomCut) {
    if (!("IntersectionObserver" in window)) { fn(els); return; }
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      if (!batch.length) return;
      batch.forEach(function (t) { io.unobserve(t); });
      fn(batch);
    }, { rootMargin: "0px 0px -" + (bottomCut || 0) + "% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  function safe(name, fn) {
    var t = performance.now();
    try { return fn(); } catch (err) { console.error("[Durga] " + name + " failed:", err); }
    finally { if (performance.measure) performance.measure("df:" + name, { start: t }); }
  }

  // From here on, this script decides when the loader leaves.
  if (window.__dfFailsafe) clearTimeout(window.__dfFailsafe);

  function endLoading() {
    html.classList.remove("loading");
    html.classList.add("loaded");
    var loader = $("#loader");
    if (loader) loader.hidden = true;
  }

  var animateFilter = null; // set by the gallery animation when GSAP is available

  /* =========================================================
     Features that work without GSAP
     ========================================================= */
  safe("header", setupHeader);
  safe("menu", setupMenu);
  safe("gallery", renderGallery);
  safe("reviews", renderReviews);
  safe("enquiry form", setupEnquiry);
  safe("open status", setupOpenStatus);

  if (!window.gsap || reduceMotion) { endLoading(); return; }

  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var plugins = [ST, window.DrawSVGPlugin, window.SplitText, window.MorphSVGPlugin].filter(Boolean);
  gsap.registerPlugin.apply(gsap, plugins);
  if (ST) ST.config({ ignoreMobileResize: true });

  // A long setup frame must never make an animation jump ahead.
  gsap.ticker.lagSmoothing(100, 33);

  // The intro always starts at the top of the page.
  if ("scrollRestoration" in history && !location.hash) {
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }

  /* ---------- Loader + hero ---------- */
  // Scroll scenes are expensive to build (layout reads, pin spacers, text splitting).
  // With the loader they are built while the filled sofa holds still, so the cost
  // never shows as a dropped frame. Without the loader they are built right away.
  var heroTl;
  var scenesBuilt = false;
  var tHero = performance.now();
  try {
    heroTl = buildHero();
    if (html.classList.contains("loading") && window.DrawSVGPlugin) {
      runLoader(heroTl, setupScenes);
    } else {
      endLoading();
      setupScenes();
      heroTl.play();
    }
  } catch (err) {
    console.error("[Durga] Hero animation failed, showing the static hero.", err);
    gsap.globalTimeline.clear();
    gsap.set(".hero, .hero *, #topbar, .mobile-cta", { clearProps: "all" });
    endLoading();
    setupScenes();
  }
  if (performance.measure) performance.measure("df:hero+loader", { start: tHero });
  // Last resort: if the hero intro never started, finish it instantly.
  setTimeout(function () {
    setupScenes();
    if (heroTl && heroTl.progress() === 0) heroTl.progress(1);
    if (html.classList.contains("loading")) endLoading();
  }, 4000);
  safe("magnetic buttons", setupMagnetic);

  /* ---------- Scroll scenes, created in page order ---------- */
  function setupScenes() {
    if (scenesBuilt || !ST) return;
    scenesBuilt = true;
    safe("hero scroll", heroScroll);
    safeSection("categories", "#collections", setupCategories);
    safeSection("custom process", "#custom", setupProcess);
    safe("gallery animation", setupGalleryAnim);
    safe("rating", setupRating);
    safe("map", setupMap);
    safe("reveals", setupReveals);
    ST.sort(); // keep refresh order matching page order
    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.ready.then(function () { ST.refresh(); });
    }
  }

  function safeSection(name, sel, fn) {
    var t = performance.now();
    try { fn(); } catch (err) {
      console.error("[Durga] " + name + " failed, showing the static version.", err);
      var el = $(sel);
      if (el) {
        el.classList.remove("is-enhanced");
        gsap.set($$("[style]", el), { clearProps: "opacity,visibility,strokeDasharray,strokeDashoffset" });
      }
    }
    if (performance.measure) performance.measure("df:" + name, { start: t });
  }

  /* =========================================================
     HEADER, MENU, OPEN STATUS
     ========================================================= */
  function setupHeader() {
    var topbar = $("#topbar");
    var ticking = false;
    function sync() {
      ticking = false;
      var y = window.scrollY;
      if (topbar) topbar.classList.toggle("is-solid", y > 40);
      html.classList.toggle("show-fab", y > window.innerHeight * 0.7);
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(sync); }
    }, { passive: true });
    sync();
  }

  function setupMenu() {
    var btn = $(".menu-btn");
    var menu = $("#menu");
    if (!btn || !menu) return;
    var isOpen = function () { return btn.getAttribute("aria-expanded") === "true"; };

    function open() {
      menu.hidden = false;
      html.classList.add("menu-open");
      btn.setAttribute("aria-expanded", "true");
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { menu.classList.add("is-open"); });
      });
      var first = $("a", menu);
      if (first) first.focus({ preventScroll: true });
    }
    function close(returnFocus) {
      menu.classList.remove("is-open");
      html.classList.remove("menu-open");
      btn.setAttribute("aria-expanded", "false");
      setTimeout(function () { if (!isOpen()) menu.hidden = true; }, 320);
      if (returnFocus) btn.focus();
    }
    btn.addEventListener("click", function () { if (isOpen()) close(false); else open(); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen()) close(true); });
  }

  function setupOpenStatus() {
    var el = $("#open-status");
    var h = BIZ.hours;
    if (!el || !h || !window.Intl) return;
    var fmt = function (hr) { return (hr % 12 || 12) + (hr < 12 ? " AM" : " PM"); };
    function tick() {
      var parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: h.timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }).formatToParts(new Date());
      var get = function (type) {
        for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return +parts[i].value;
        return 0;
      };
      var t = get("hour") + get("minute") / 60;
      var isOpen = t >= h.open && t < h.close;
      el.textContent = isOpen ? "Open now, until " + fmt(h.close) : "Closed now, opens " + fmt(h.open);
      el.classList.toggle("is-closed", !isOpen);
      el.hidden = false;
    }
    tick();
    setInterval(tick, 60000);
  }

  /* =========================================================
     GALLERY: rendered from data.js; filters work with or without GSAP
     ========================================================= */
  function renderGallery() {
    var grid = $("#gallery-grid");
    var filtersEl = $(".filters");
    var status = $("#gallery-status");
    var products = DATA.products || [];
    var cats = DATA.categories || [];
    if (!grid || !products.length) return;

    var catById = {};
    cats.forEach(function (c) { catById[c.id] = c; });

    var filters = [{ id: "all", name: "All" }].concat(cats.filter(function (c) {
      return products.some(function (p) { return p.category === c.id; });
    }));
    if (filtersEl) {
      filtersEl.innerHTML = filters.map(function (f) {
        return '<button class="filter" type="button" data-filter="' + esc(f.id) + '" aria-pressed="' + (f.id === "all") + '">' +
          esc(f.name) + "</button>";
      }).join("");
    }

    grid.innerHTML = products.map(function (p) {
      var c = catById[p.category] || { name: p.category };
      var msg = "Hello Durga Furniture, I saw this style on your website: \"" + p.title + "\" (" + c.name +
        "). Can you make or supply something similar?";
      return '<li class="card" data-cat="' + esc(p.category) + '">' +
        '<a class="card__link" href="' + esc(waLink(msg)) + '" target="_blank" rel="noopener" aria-label="' +
          esc(p.title + ". " + c.name + ". Ask about this style on WhatsApp") + '">' +
          '<div class="card__inner">' +
            '<div class="card__media"><img src="' + esc(p.img) + '-480.webp" srcset="' + esc(p.img) + "-480.webp 480w, " + esc(p.img) +
              '-900.webp 900w" sizes="(min-width: 900px) 30vw, 48vw" width="' + p.w + '" height="' + p.h + '" alt="' + esc(p.alt) +
              '" loading="lazy" decoding="async"></div>' +
            '<div class="card__body">' +
              '<div class="card__meta"><span class="card__cat">' + esc(c.name) + "</span></div>" +
              '<h3 class="card__title">' + esc(p.title) + "</h3>" +
              '<span class="card__cta">Ask about this style <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right"/></svg></span>' +
            "</div>" +
          "</div>" +
        "</a></li>";
    }).join("");

    if (!filtersEl) return;
    filtersEl.addEventListener("click", function (e) {
      var b = e.target.closest(".filter");
      if (!b || b.getAttribute("aria-pressed") === "true") return;
      $$(".filter", filtersEl).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      var f = b.getAttribute("data-filter");
      var cards = $$(".card", grid);
      var show = cards.filter(function (c) { return f === "all" || c.getAttribute("data-cat") === f; });
      if (status) {
        status.textContent = "Showing " + show.length + " " + (f === "all" ? "styles" : (catById[f] ? catById[f].name.toLowerCase() : f));
      }
      if (animateFilter) animateFilter(cards, show);
      else cards.forEach(function (c) { c.hidden = show.indexOf(c) < 0; });
    });
  }

  /* =========================================================
     GOOGLE REVIEWS: real reviews pasted into data.js; hidden when there are none
     ========================================================= */
  function renderReviews() {
    var wrap = $("#reviews-list");
    var list = (DATA.reviews || []).filter(function (r) { return r && r.text && r.name; });
    if (!wrap || !list.length) return;
    var track = $(".reviews__track", wrap);
    var star = '<svg class="icon" aria-hidden="true"><use href="#i-star"/></svg>';

    track.innerHTML = list.map(function (r) {
      var n = Math.max(0, Math.min(5, Math.round(r.rating || 5)));
      return '<li class="review">' +
        '<p class="review__stars" role="img" aria-label="' + n + ' out of 5 stars">' + new Array(n + 1).join(star) + "</p>" +
        '<blockquote class="review__text"><p>' + esc(r.text) + "</p></blockquote>" +
        '<button class="review__more" type="button" hidden>Read more</button>' +
        '<p class="review__by"><span class="review__avatar" aria-hidden="true">' + esc(r.name.trim().charAt(0).toUpperCase()) + "</span>" +
          "<span><strong>" + esc(r.name) + "</strong><small>Google review" + (r.when ? " &middot; " + esc(r.when) : "") + "</small></span></p>" +
        "</li>";
    }).join("");
    wrap.hidden = false;

    // "Read more" only on reviews that are actually cut off.
    $$(".review", track).forEach(function (card) {
      var text = $(".review__text p", card); // the clamped element
      var btn = $(".review__more", card);
      if (text.scrollHeight > text.clientHeight + 2) {
        btn.hidden = false;
        btn.addEventListener("click", function () {
          var open = card.classList.toggle("is-open");
          btn.textContent = open ? "Show less" : "Read more";
        });
      }
    });
  }

  /* =========================================================
     ENQUIRY: composes a WhatsApp message; nothing is stored
     ========================================================= */
  function setupEnquiry() {
    var form = $("#enquire-form");
    var preview = $("#wa-preview");
    if (!form) return;
    var nameEl = $("#f-name"), areaEl = $("#f-area"), msgEl = $("#f-msg");

    function listJoin(a) {
      if (a.length < 2) return a.join("");
      return a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    }
    function compose() {
      var items = $$('input[name="item"]:checked', form).map(function (i) { return i.value; });
      var name = nameEl ? nameEl.value.trim() : "";
      var area = areaEl ? areaEl.value.trim() : "";
      var note = msgEl ? msgEl.value.trim() : "";
      var lines = ["Hello Durga Furniture,"];
      if (name) lines.push("This is " + name + (area ? " from " + area : "") + ".");
      else if (area) lines.push("I live in " + area + ".");
      lines.push(items.length
        ? "I found your website and I'm interested in " + listJoin(items) + "."
        : "I found your website and would like to enquire about furniture.");
      if (note) lines.push(note);
      return lines.join("\n");
    }
    function update() { if (preview) preview.textContent = compose(); }
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var a = document.createElement("a");
      a.href = waLink(compose());
      a.target = "_blank";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
    update();
  }

  /* =========================================================
     1. LOADER: sofa draws line by line, fills with colour, then lifts away.
        About 1.8s. Tap anywhere or press Skip to jump ahead.
     ========================================================= */
  function runLoader(hero, buildScenes) {
    var loader = $("#loader");
    var sofa = $(".loader__sofa", loader);
    var strokes = $$(".s", sofa);
    var fills = $$(".f", sofa);

    gsap.set(strokes, { drawSVG: "0%" });
    gsap.set(sofa, { autoAlpha: 1 });

    // The brand name is visible from the first paint; only the sofa animates.
    var tl = gsap.timeline({ onComplete: endLoading });
    tl.to(strokes, { drawSVG: "100%", duration: 0.45, stagger: 0.04, ease: "power2.inOut" }, 0)
      .to(fills, { fillOpacity: 1, duration: 0.3, stagger: 0.025, ease: "power1.out" }, 0.62)
      .to(strokes, { stroke: "rgba(245,237,225,0.45)", duration: 0.3 }, 0.7)
      .add(function () { buildScenes(); }, 1.0) // the screen holds still here
      .addLabel("exit", 1.05)
      .add(function () { hero.play(); }, "exit")
      .to(".loader__inner", { y: -50, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, "exit")
      .to(loader, { yPercent: -100, duration: 0.62, ease: "expo.inOut" }, "exit");

    function skip() {
      if (tl.progress() < 1) tl.progress(1); // jumps to the end and still fires hero.play()
      loader.removeEventListener("click", skip);
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") skip(); }
    loader.addEventListener("click", skip);
    document.addEventListener("keydown", onKey);
  }

  /* =========================================================
     2. HERO: curtains part, the room settles, headline rises word by word.
     ========================================================= */
  function buildHero() {
    var tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
    var curtains = $$(".curtain");

    // Curtains: from closed (scaleX 1) to the open value set in CSS.
    tl.from(curtains, {
      scaleX: 1, duration: 1.7, ease: "expo.inOut",
      onComplete: function () { gsap.set(curtains, { clearProps: "transform" }); }
    }, 0.05);
    tl.from(".hero__img", { scale: 1.16, duration: 2.6, ease: "power2.out" }, 0);
    tl.from(".hero__shade", { autoAlpha: 0, duration: 1.2, ease: "power1.out" }, 0.5);
    tl.from("#topbar", { yPercent: -100, duration: 0.9 }, 0.35);

    var title = $(".hero__title");
    if (window.SplitText && title) {
      var split = window.SplitText.create(title, { type: "words", mask: "words" });
      tl.from(split.words, { yPercent: 118, duration: 1.15, stagger: 0.085 }, 0.6);
    } else {
      tl.from(title, { y: 30, autoAlpha: 0, duration: 1 }, 0.6);
    }

    tl.from(".hero .eyebrow", { y: 16, autoAlpha: 0, duration: 0.8 }, 0.5)
      .from(".hero__lede", { y: 20, autoAlpha: 0, duration: 0.9 }, 1.0)
      .from(".hero__ctas .btn", { y: 22, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 1.12)
      .from(".hero__facts li", { y: 12, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, 1.25)
      .from(".scroll-cue", { autoAlpha: 0, y: 12, duration: 0.7 }, 1.5)
      .from(".mobile-cta", { yPercent: 110, duration: 0.8 }, 1.3);
    return tl;
  }

  /* Hero on scroll (desktop only, to keep phones light): photo drifts, copy lifts away. */
  function heroScroll() {
    gsap.matchMedia().add("(min-width: 900px)", function () {
      gsap.to(".hero__room", {
        yPercent: 10, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });
      gsap.to(".hero__content", {
        y: -70, autoAlpha: 0, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true }
      });
    });
  }

  /* =========================================================
     3. CATEGORIES: one shape morphs sofa > bed > dining > wardrobe while pinned.
     ========================================================= */
  function setupCategories() {
    var sec = $("#collections");
    if (!sec || !window.MorphSVGPlugin) return;
    var shape = $("#morph-shape", sec);
    var details = $$(".cats__detail", sec);
    var items = $$(".cat", sec);
    var dots = $$(".cats__dots span", sec);
    var count = $(".cats__count", sec);
    var targets = ["#shape-bed", "#shape-dining", "#shape-wardrobe"];
    var lead = 0.35, seg = 1.6;
    var active = 0;

    sec.classList.add("is-enhanced");
    gsap.set(details.slice(1), { autoAlpha: 0 });

    function setActive(i) {
      if (i === active) return;
      active = i;
      items.forEach(function (el, k) { el.classList.toggle("is-active", k === i); });
      dots.forEach(function (el, k) { el.classList.toggle("is-active", k === i); });
      if (count) count.textContent = "0" + (i + 1);
    }

    var tl = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: {
        trigger: sec, start: "top top", end: "+=300%",
        pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true
      },
      onUpdate: function () {
        var t = tl.time(), idx = 0;
        for (var k = 0; k < targets.length; k++) if (t >= lead + k * seg + 0.5) idx = k + 1;
        setActive(idx);
      }
    });

    targets.forEach(function (target, i) {
      var s = lead + i * seg;
      tl.to(shape, { morphSVG: target, duration: 1 }, s)
        .to(shape, { scaleY: 0.92, scaleX: 1.04, transformOrigin: "50% 100%", duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, s)
        .to(details[i], { autoAlpha: 0, duration: 0.3, ease: "none" }, s)
        .to(details[i + 1], { autoAlpha: 1, duration: 0.3, ease: "none" }, s + 0.7);
    });
    tl.to({}, { duration: lead }); // hold on the wardrobe before unpinning
  }

  /* =========================================================
     4. CUSTOM PROCESS: sketch draws as the section arrives, then while pinned
        the wood frame grows, cushions drop in and the finishing touches appear.
     ========================================================= */
  function setupProcess() {
    var sec = $("#custom");
    if (!sec || !window.DrawSVGPlugin) return;
    var sketch = $$(".chair-sketch path", sec);
    var frames = $$(".chair-frame rect", sec);
    var upright = frames.filter(function (r) { return +r.getAttribute("height") > +r.getAttribute("width"); });
    var level = frames.filter(function (r) { return upright.indexOf(r) < 0; });
    var cushionBack = $(".cushion-back", sec);
    var cushionSeat = $(".cushion-seat", sec);
    var finish = $$(".chair-finish > *", sec);
    var sparkles = $$(".chair-sparkles path", sec);
    var shadow = $(".chair-shadow", sec);
    var glow = $(".chair-glow", sec);
    var bar = $(".proc__bar span", sec);
    var steps = $$(".step", sec);
    var active = 0;

    sec.classList.add("is-enhanced");

    // Sketch draws in as the section scrolls into view (before the pin).
    gsap.from(sketch, {
      drawSVG: "0%", stagger: 0.08, ease: "none",
      scrollTrigger: { trigger: sec, start: "top 80%", end: "top 5%", scrub: 0.6 }
    });

    function setActive(i) {
      if (i === active) return;
      active = i;
      steps.forEach(function (el, k) { el.classList.toggle("is-active", k === i); });
    }

    var tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      scrollTrigger: {
        trigger: sec, start: "top top", end: "+=320%",
        pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true
      },
      onUpdate: function () { setActive(Math.min(3, Math.floor(tl.time() + 0.1))); }
    });

    tl.fromTo(bar, { scaleX: 0.02 }, { scaleX: 1, ease: "none", duration: 4 }, 0)
      .from(glow, { scale: 0.6, autoAlpha: 0, transformOrigin: "50% 50%", duration: 1 }, 0)
      // 2. Wood frame
      .to(sketch, { autoAlpha: 0.35, duration: 0.5 }, 1)
      .from(upright, { scaleY: 0, transformOrigin: "50% 100%", duration: 0.7, stagger: 0.07, ease: "power3.out" }, 1)
      .from(level, { scaleX: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.07, ease: "power3.out" }, 1.3)
      // 3. Cushioning
      .from(cushionBack, { y: -70, autoAlpha: 0, duration: 0.6, ease: "power3.out" }, 2)
      .from(cushionSeat, { y: -90, autoAlpha: 0, duration: 0.7, ease: "bounce.out" }, 2.25)
      // 4. Finished
      .to(sketch, { autoAlpha: 0, duration: 0.4 }, 3)
      .from(finish, { scale: 0, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.05, ease: "back.out(2.2)" }, 3)
      .from(shadow, { scaleX: 0.3, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.5 }, 3)
      .from(sparkles, { scale: 0, rotation: -90, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.08, ease: "back.out(3)" }, 3.3)
      .to({}, { duration: 0.2 }, 3.8);
  }

  /* =========================================================
     5. GALLERY: staggered reveals, filter transitions, hover tilt
     ========================================================= */
  function setupGalleryAnim() {
    var grid = $("#gallery-grid");
    if (!grid) return;
    var cards = $$(".card", grid);
    if (!cards.length) return;

    gsap.set(cards, { autoAlpha: 0, y: 40 });
    onEnter(cards, function (batch) {
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.09, ease: "power3.out", overwrite: true });
    }, 6);

    var filterTl;
    animateFilter = function (all, show) {
      if (filterTl) filterTl.kill();
      var hide = all.filter(function (c) { return show.indexOf(c) < 0 && !c.hidden; });
      filterTl = gsap.timeline();
      if (hide.length) filterTl.to(hide, { autoAlpha: 0, scale: 0.94, duration: 0.22, stagger: 0.02, ease: "power2.in" });
      filterTl.add(function () {
        // No ScrollTrigger refresh needed: nothing below the gallery is scroll-scrubbed.
        all.forEach(function (c) { c.hidden = show.indexOf(c) < 0; });
      });
      filterTl.fromTo(show,
        { autoAlpha: 0, y: 26, scale: 0.97 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.06, ease: "power3.out", immediateRender: false });
    };

    if (!finePointer) return; // tilt only with a mouse
    cards.forEach(function (card) {
      var inner = $(".card__inner", card);
      gsap.set(inner, { transformPerspective: 900 });
      var rx = gsap.quickTo(inner, "rotationX", { duration: 0.5, ease: "power3" });
      var ry = gsap.quickTo(inner, "rotationY", { duration: 0.5, ease: "power3" });
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 10);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
      });
      card.addEventListener("pointerleave", function () { rx(0); ry(0); });
    });
  }

  /* =========================================================
     6. RATING: stars draw in and fill; numbers count up
     ========================================================= */
  function setupRating() {
    var sec = $("#reviews");
    if (!sec) return;
    var lines = $$(".star-line", sec);
    var clips = $$(".star-clip", sec);
    var counts = $$(".count", sec);

    var tl = gsap.timeline({ paused: true });
    onEnter([sec], function () { tl.play(); }, 30);
    if (window.DrawSVGPlugin) tl.from(lines, { drawSVG: "0%", duration: 0.7, stagger: 0.12, ease: "power2.inOut" }, 0);
    tl.from(clips, { attr: { width: 0 }, duration: 0.5, stagger: 0.12, ease: "power2.out" }, 0.35)
      .from(".rating__big", { scale: 0.9, autoAlpha: 0, duration: 0.9, ease: "expo.out" }, 0.1);
    counts.forEach(function (el) {
      var to = parseFloat(el.getAttribute("data-to"));
      var d = parseInt(el.getAttribute("data-decimals"), 10) || 0;
      var obj = { v: 0 };
      el.textContent = (0).toFixed(d);
      tl.to(obj, {
        v: to, duration: 1.8, ease: "power3.out",
        onUpdate: function () { el.textContent = obj.v.toFixed(d); },
        onComplete: function () { el.textContent = to.toFixed(d); }
      }, 0.15);
    });
  }

  /* =========================================================
     7. VISIT US: route line draws, then the pin drops with a ripple
     ========================================================= */
  function setupMap() {
    var map = $(".map");
    if (!map) return;
    var tl = gsap.timeline({ paused: true });
    onEnter([map], function () { tl.play(); }, 25);
    if (window.DrawSVGPlugin) tl.from(".map__route", { drawSVG: "0%", duration: 1.6, ease: "power2.inOut" }, 0.1);
    tl.from(".map__pin-body", { y: -170, duration: 0.95, ease: "bounce.out" }, 1.1)
      .fromTo(".map__ripple",
        { scale: 0.3, autoAlpha: 1, transformOrigin: "50% 50%" },
        { scale: 2.6, autoAlpha: 0, duration: 1.1, ease: "power2.out", repeat: 2, repeatDelay: 0.4 }, 1.6)
      .from(".map__tag", { autoAlpha: 0, y: 10, duration: 0.5 }, 1.9);
  }

  /* =========================================================
     Section titles rise word by word; cards and panels fade up
     ========================================================= */
  function setupReveals() {
    if (window.SplitText) {
      $$(".section-title.split").forEach(function (t) {
        var split = window.SplitText.create(t, { type: "words", mask: "words" });
        gsap.set(split.words, { yPercent: 110 });
        onEnter([t], function () {
          gsap.to(split.words, { yPercent: 0, duration: 1, stagger: 0.06, ease: "expo.out" });
        }, 10);
      });
    }
    var items = $$(".service, .review, .map, .visit__card, .wa-preview, .enquire__form, .rating__caption, .footer__grid > *");
    gsap.set(items, { autoAlpha: 0, y: 36 });
    onEnter(items, function (batch) {
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", overwrite: true });
    }, 8);
  }

  /* =========================================================
     8. BUTTONS: magnetic pull and press (mouse devices only;
        touch devices keep the CSS press effect)
     ========================================================= */
  function setupMagnetic() {
    if (!finePointer) return;
    $$(".btn, .filter").forEach(function (el) {
      el.style.transition = "background-color .25s, color .25s, border-color .25s";
      var xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
      var yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
      var strength = el.classList.contains("filter") ? 0.15 : 0.28;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength * 1.3);
      });
      el.addEventListener("pointerleave", function () {
        xTo(0); yTo(0);
        gsap.to(el, { scale: 1, duration: 0.3, ease: "power2.out" });
      });
      el.addEventListener("pointerdown", function () { gsap.to(el, { scale: 0.94, duration: 0.12, ease: "power2.out" }); });
      el.addEventListener("pointerup", function () { gsap.to(el, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.4)" }); });
    });
  }
})();
