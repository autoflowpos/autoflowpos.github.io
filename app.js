/* Auto Flow - motion layer. All enhancements degrade gracefully if CDN scripts fail. */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  if (hasGSAP && !prefersReduced) {
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("gsap");
  }
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- mobile nav ---------- */
  var menuButton = document.getElementById("menuButton");
  var navMobile = document.getElementById("navMobile");
  menuButton.addEventListener("click", function () {
    var open = navMobile.style.display === "flex";
    navMobile.style.display = open ? "none" : "flex";
    menuButton.classList.toggle("menu-open", !open);
    menuButton.setAttribute("aria-expanded", String(!open));
  });
  navMobile.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      navMobile.style.display = "none";
      menuButton.classList.remove("menu-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- legal overlay ---------- */
  var overlay = document.getElementById("legalOverlay");
  var legalClose = document.getElementById("legalClose");
  var lastFocus = null;
  document.querySelectorAll('[data-page="legal"]').forEach(function (link) {
    link.addEventListener("click", function (ev) {
      ev.preventDefault();
      lastFocus = ev.currentTarget;
      overlay.hidden = false;
      document.body.style.overflow = "hidden";
      legalClose.focus();
    });
  });
  function closeLegal() {
    overlay.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  legalClose.addEventListener("click", closeLegal);
  overlay.addEventListener("click", function (ev) { if (ev.target === overlay) closeLegal(); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !overlay.hidden) closeLegal(); });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq_item").forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (item.open) {
        document.querySelectorAll(".faq_item[open]").forEach(function (other) {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  /* ---------- preloader ---------- */
  var preloader = document.getElementById("preloader");
  function killPreloader() {
    if (preloader && !preloader.classList.contains("is-done")) preloader.classList.add("is-done");
  }
  window.addEventListener("load", killPreloader);
  setTimeout(killPreloader, 2600);
  if (prefersReduced) killPreloader();

  /* ---------- lenis smooth scroll ---------- */
  var lenis = null;
  if (typeof window.Lenis !== "undefined" && !prefersReduced) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 1 });
    document.documentElement.classList.add("lenis");
    if (hasGSAP) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var rafLenis = function (time) { lenis.raf(time); requestAnimationFrame(rafLenis); };
      requestAnimationFrame(rafLenis);
    }
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (id.length > 1) {
          var target = document.querySelector(id);
          if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80 }); }
        }
      });
    });
  }

  /* ---------- scroll progress + navbar ---------- */
  var bar = document.getElementById("scrollBar");
  var navbar = document.querySelector(".navbar");
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (h > 0 ? Math.min(y / h, 1) : 0) + ")";
    }
    if (navbar) navbar.classList.toggle("is-scrolled", y > 30);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal ---------- */
  if (hasGSAP && !prefersReduced) {
    gsap.utils.toArray(".reveal").forEach(function (el) {
      gsap.fromTo(el, { y: 40, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.95, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
    });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  }

  /* ---------- split-text headings ---------- */
  document.querySelectorAll("[data-split]").forEach(function (el) {
    var words = (el.textContent || "").trim().split(/\s+/);
    if (!words.length) return;
    el.textContent = "";
    words.forEach(function (w, i) {
      var outer = document.createElement("span");
      outer.className = "split_word";
      var inner = document.createElement("span");
      inner.textContent = w;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });
  if (hasGSAP && !prefersReduced) {
    gsap.utils.toArray("[data-split]").forEach(function (h) {
      var spans = h.querySelectorAll(".split_word > span");
      if (!spans.length) return;
      gsap.to(spans, {
        yPercent: 0, duration: 0.95, ease: "power3.out", stagger: 0.07,
        scrollTrigger: { trigger: h, start: "top 85%", once: true }
      });
    });
  }

  /* ---------- hero: scroll parallax + pointer tilt ---------- */
  var heroEl = document.querySelector(".section_hero");
  var phone = document.querySelector(".hero_img");
  if (hasGSAP && !prefersReduced) {
    gsap.fromTo(".hero_img-h",
      { rotateY: 16, rotateX: 6, transformPerspective: 1200 },
      {
        rotateY: -10, rotateX: 2, y: -30, ease: "none",
        scrollTrigger: { trigger: ".section_hero", start: "top top", end: "bottom top", scrub: 1 }
      });
    gsap.to(".hero_text", {
      y: -60, opacity: 0.35, ease: "none",
      scrollTrigger: { trigger: ".section_hero", start: "top top", end: "bottom top", scrub: 1 }
    });
    gsap.to(".hero_orb", {
      yPercent: 22, ease: "none",
      scrollTrigger: { trigger: ".section_hero", start: "top top", end: "bottom top", scrub: 1 }
    });
    gsap.to(".hero_scroll", {
      opacity: 0, ease: "none",
      scrollTrigger: { trigger: ".section_hero", start: "top top", end: "25% top", scrub: true }
    });
    if (phone) {
      gsap.to(phone, { y: -14, duration: 3, yoyo: true, repeat: -1, ease: "sine.inOut" });
      if (finePointer && heroEl) {
        heroEl.addEventListener("pointermove", function (e) {
          var r = heroEl.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          gsap.to(phone, { rotateY: px * 14, rotateX: -py * 10, duration: 0.7, overwrite: "auto" });
        });
      }
    }
  }

  /* ---------- count-up stats ---------- */
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var end = parseFloat(el.dataset.count) || 0;
    var prefix = el.dataset.prefix || "";
    var suffix = el.dataset.suffix || "";
    if (!hasGSAP || prefersReduced) { el.textContent = prefix + end + suffix; return; }
    el.textContent = prefix + "0" + suffix;
    var obj = { v: 0 };
    gsap.to(obj, {
      v: end, duration: 1.6, ease: "power2.out",
      onUpdate: function () { el.textContent = prefix + Math.round(obj.v) + suffix; },
      scrollTrigger: { trigger: el, start: "top 92%", once: true }
    });
  });

  /* ---------- 3d tilt + spotlight ---------- */
  if (finePointer && !prefersReduced) {
    document.querySelectorAll("[data-tilt]").forEach(function (el) {
      var strength = parseFloat(el.dataset.tilt) || 8;
      var raf = null, tx = 0, ty = 0;
      function apply() {
        raf = null;
        el.style.transform =
          "rotateX(" + ty.toFixed(2) + "deg) rotateY(" + tx.toFixed(2) + "deg) translateZ(12px)";
      }
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tx = px * strength * 2;
        ty = -py * strength * 2;
        el.style.setProperty("--mx", ((px + 0.5) * 100).toFixed(1) + "%");
        el.style.setProperty("--my", ((py + 0.5) * 100).toFixed(1) + "%");
        if (!raf) raf = requestAnimationFrame(apply);
      });
      el.addEventListener("pointerleave", function () {
        el.style.transition = "transform .5s cubic-bezier(.25,.46,.45,.94)";
        el.style.transform = "";
        setTimeout(function () { el.style.transition = ""; }, 520);
      });
    });

    /* ---------- magnetic buttons ---------- */
    document.querySelectorAll(".button").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width;
        var y = (e.clientY - r.top - r.height / 2) / r.height;
        btn.style.transform =
          "translate(" + (x * 10).toFixed(2) + "px," + (y * 8 - 2).toFixed(2) + "px) scale(1.04)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.transition = "transform .45s cubic-bezier(.25,.46,.45,.94)";
        btn.style.transform = "";
        setTimeout(function () { btn.style.transition = ""; }, 460);
      });
    });
  }

  /* ---------- dark-section mouse glow ---------- */
  document.querySelectorAll("[data-glow]").forEach(function (sec) {
    sec.addEventListener("pointermove", function (e) {
      var r = sec.getBoundingClientRect();
      sec.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
      sec.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
    });
  });

  /* ---------- hero particle network ---------- */
  (function () {
    var canvas = document.getElementById("heroCanvas");
    if (!canvas || prefersReduced || !heroEl) return;
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0, raf = null, paused = false;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var nodes = [];
    var mouse = { x: -9999, y: -9999 };

    function resize() {
      var r = heroEl.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(26, Math.min(64, Math.round((w * h) / 24000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.6 + 0.8
        });
      }
    }

    function step() {
      if (paused) { raf = null; return; }
      ctx.clearRect(0, 0, w, h);
      var i, j, n, m, dx, dy, d;
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        dx = mouse.x - n.x; dy = mouse.y - n.y;
        d = dx * dx + dy * dy;
        if (d < 40000 && d > 1) { n.x += dx * 0.0009; n.y += dy * 0.0009; }
      }
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          m = nodes[j];
          dx = n.x - m.x; dy = n.y - m.y;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < 130) {
            ctx.strokeStyle = "rgba(0,97,251," + (0.16 * (1 - d / 130)).toFixed(3) + ")";
            ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
          }
        }
        dx = mouse.x - n.x; dy = mouse.y - n.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < 170) {
          ctx.strokeStyle = "rgba(0,60,255," + (0.3 * (1 - d / 170)).toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = "rgba(0,97,251,.55)";
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(step);
    }

    resize();
    var resizeT;
    window.addEventListener("resize", function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(resize, 150);
    });
    heroEl.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    heroEl.addEventListener("pointerleave", function () { mouse.x = -9999; mouse.y = -9999; });
    document.addEventListener("visibilitychange", function () {
      paused = document.hidden;
      if (!paused && !raf) raf = requestAnimationFrame(step);
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          paused = !en.isIntersecting;
          if (!paused && !raf) raf = requestAnimationFrame(step);
        });
      }, { threshold: 0 }).observe(heroEl);
    } else {
      raf = requestAnimationFrame(step);
    }
  })();

})();