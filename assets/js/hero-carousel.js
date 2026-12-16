/* =========================================================
   hero-carousel.js — homepage hero slideshow
   ========================================================= */
(function () {
  'use strict';

  var carousel = document.getElementById('heroCarousel');
  if (!carousel) return;

  var slides = carousel.querySelectorAll('.hero-slide');
  if (slides.length < 2) return;

  var dots = carousel.querySelectorAll('#heroDots span[data-slide]');
  var prevBtn = document.getElementById('heroPrev');
  var nextBtn = document.getElementById('heroNext');

  var current = 0;
  var AUTOPLAY_MS = 6000;
  var timer = null;
  var paused = false;

  function goTo(index) {
    index = (index + slides.length) % slides.length;
    slides[current].classList.remove('active');
    if (dots[current]) dots[current].classList.remove('active');
    current = index;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startTimer() {
    stopTimer();
    timer = setInterval(function () {
      if (!paused) next();
    }, AUTOPLAY_MS);
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  if (nextBtn) nextBtn.addEventListener('click', function () { next(); startTimer(); });
  if (prevBtn) prevBtn.addEventListener('click', function () { prev(); startTimer(); });

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      var i = parseInt(dot.getAttribute('data-slide'), 10);
      if (!isNaN(i)) {
        goTo(i);
        startTimer();
      }
    });
  });

  /* Pause while user is hovering over the slideshow */
  carousel.addEventListener('mouseenter', function () { paused = true; });
  carousel.addEventListener('mouseleave', function () { paused = false; });

  /* Pause while the browser tab is hidden */
  document.addEventListener('visibilitychange', function () {
    paused = document.hidden;
  });

  /* Keyboard arrows when carousel has focus */
  carousel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { prev(); startTimer(); }
    if (e.key === 'ArrowRight') { next(); startTimer(); }
  });

  startTimer();
})();