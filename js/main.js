/* ============================================================
   Abdullah Waseem — "Signal on Paper"
   Vanilla JS: capacity-map canvas, reveal system, scroll-spy,
   counters, Ontario dot-matrix, progress rail, clock, grid egg.
   ============================================================ */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hero load-in ---------- */
  window.addEventListener("DOMContentLoaded", function () {
    document.body.classList.add("loaded");
  });
  if (document.readyState !== "loading") document.body.classList.add("loaded");

  /* ---------- Reveal system (single IntersectionObserver) ---------- */
  var revealTargets = document.querySelectorAll(
    ".section-head, .reveal, .xp-row, .cell, .skill-col, .edu-row, .facts, .pullquote"
  );
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------- Scroll-spy nav ---------- */
  var navLinks = document.querySelectorAll(".nav-link");
  var sections = [];
  navLinks.forEach(function (link) {
    var id = link.getAttribute("href").slice(1);
    var section = document.getElementById(id);
    if (section) sections.push({ id: id, el: section, link: link });
  });
  if ("IntersectionObserver" in window && sections.length) {
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (l) { l.classList.remove("active"); });
            var match = sections.filter(function (s) { return s.el === entry.target; })[0];
            if (match) match.link.classList.add("active");
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach(function (s) { spyObserver.observe(s.el); });
  }

  /* ---------- Left progress rail ---------- */
  var railMarker = document.getElementById("railMarker");
  if (railMarker) {
    var railTicking = false;
    function updateRail() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var progress = max > 0 ? window.scrollY / max : 0;
      railMarker.style.transform =
        "translateY(" + progress * (window.innerHeight - 8) + "px)";
      railTicking = false;
    }
    window.addEventListener("scroll", function () {
      if (!railTicking) {
        railTicking = true;
        requestAnimationFrame(updateRail);
      }
    }, { passive: true });
    window.addEventListener("resize", updateRail);
    updateRail();
  }

  /* ---------- Footer clock ---------- */
  var clock = document.getElementById("clock");
  if (clock) {
    function tickClock() {
      clock.textContent = new Date().toLocaleTimeString("en-CA", {
        hour12: false,
        timeZone: "America/Toronto"
      });
    }
    tickClock();
    setInterval(tickClock, 1000);
  }

  /* ---------- Grid overlay easter egg ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "g" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      document.body.classList.toggle("show-grid");
    }
  });

  /* ---------- Hero capacity-map canvas ---------- */
  var canvas = document.getElementById("heroCanvas");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var spacingPx = 30;
    var cols = 0, rows = 0;
    var mouse = { x: -9999, y: -9999 };
    var heroVisible = true;
    var rafId = null;
    var t = 0;

    function resizeCanvas() {
      var rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(rect.width / spacingPx) + 1;
      rows = Math.ceil(rect.height / spacingPx) + 1;
    }

    function drawFrame() {
      var w = canvas.width / dpr;
      var h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var x = c * spacingPx;
          var y = r * spacingPx;
          // deterministic slow wave
          var wave =
            Math.sin(c * 0.35 + t * 0.011) * Math.cos(r * 0.28 - t * 0.008);
          var glow = Math.max(0, wave - 0.72) / 0.28; // 0..1 for crests only
          // cursor proximity boost
          var dx = x - mouse.x;
          var dy = y - mouse.y;
          var dist2 = dx * dx + dy * dy;
          if (dist2 < 19600) {
            glow = Math.max(glow, 1 - Math.sqrt(dist2) / 140);
          }
          if (glow > 0.05) {
            ctx.fillStyle = "rgba(232, 73, 15, " + (0.12 + glow * 0.55).toFixed(3) + ")";
            ctx.beginPath();
            ctx.arc(x, y, 1.6 + glow * 1.2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = "rgba(20, 19, 15, 0.08)";
            ctx.fillRect(x - 1, y - 1, 2, 2);
          }
        }
      }
    }

    function loop() {
      t++;
      drawFrame();
      rafId = requestAnimationFrame(loop);
    }

    function startLoop() {
      if (rafId === null && !reduceMotion && heroVisible && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    }
    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resizeCanvas();

    window.addEventListener("resize", function () {
      resizeCanvas();
      if (rafId === null) drawFrame();
    });

    if (reduceMotion) {
      // static frame with a fixed wave phase
      t = 400;
      drawFrame();
    } else {
      startLoop();

      canvas.parentElement.addEventListener("mousemove", function (e) {
        var rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      });
      canvas.parentElement.addEventListener("mouseleave", function () {
        mouse.x = -9999;
        mouse.y = -9999;
      });

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          heroVisible = entries[entries.length - 1].isIntersecting;
          if (heroVisible) startLoop();
          else stopLoop();
        }).observe(canvas.parentElement);
      }

      document.addEventListener("visibilitychange", function () {
        if (document.hidden) stopLoop();
        else startLoop();
      });
    }
  }
})();
