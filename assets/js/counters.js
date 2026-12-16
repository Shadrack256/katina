/* =========================================================
   counters.js — animate stat numbers when they scroll into view
   Target values come from data-target="1200" (or "[1200]" — non-digits stripped)
   ========================================================= */
(function () {
  'use strict';

  var stats = document.querySelectorAll('.stat-number[data-target]');
  if (!stats.length) return;

  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Extract a numeric target from any string — handles "[1200]", "1,200", etc. */
  function parseTarget(str) {
    if (str == null) return 0;
    var cleaned = String(str).replace(/[^\d]/g, '');
    return parseInt(cleaned, 10) || 0;
  }

  function formatNumber(n) {
    return n.toLocaleString('en-US');
  }

  function animateNumber(el, target, duration) {
    var start = performance.now();
    var from = 0;

    function step(now) {
      var t = Math.min((now - start) / duration, 1);
      /* easeOutCubic — quick start, gentle settle */
      var eased = 1 - Math.pow(1 - t, 3);
      var value = Math.round(from + (target - from) * eased);
      el.textContent = formatNumber(value);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatNumber(target);
      }
    }
    requestAnimationFrame(step);
  }

  function startCount(el) {
    if (el.dataset.counted === '1') return;
    var target = parseTarget(el.getAttribute('data-target'));
    if (!target) return;
    el.dataset.counted = '1';

    if (reducedMotion) {
      el.textContent = formatNumber(target);
      return;
    }
    animateNumber(el, target, 1600);
  }

  /* Start counting as soon as 30% of the number is visible */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          startCount(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    stats.forEach(function (el) { io.observe(el); });
  } else {
    /* Fallback for very old browsers: just show the final number */
    stats.forEach(startCount);
  }
})();