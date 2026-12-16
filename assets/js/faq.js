/* =========================================================
   faq.js — FAQ accordion (.faq-item / .faq-question / .faq-answer)
   Used by fees.html (fee FAQs) and faq.html (main FAQ page).
   ========================================================= */
(function () {
  'use strict';

  var items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  /* --------------------------------------------
     Toggle a single item open/closed.
     Uses the actual height of the answer so it works
     with any length of content.
     -------------------------------------------- */
  function toggleItem(item, forceClose) {
    var answer = item.querySelector('.faq-answer');
    if (!answer) return;

    var isOpen = item.classList.contains('open');

    if (isOpen || forceClose) {
      item.classList.remove('open');
      answer.style.maxHeight = '0px';
      var q = item.querySelector('.faq-question');
      if (q) q.setAttribute('aria-expanded', 'false');
    } else {
      item.classList.add('open');
      answer.style.maxHeight = answer.scrollHeight + 'px';
      var q2 = item.querySelector('.faq-question');
      if (q2) q2.setAttribute('aria-expanded', 'true');
    }
  }

  /* --------------------------------------------
     Wire up each FAQ
     -------------------------------------------- */
  items.forEach(function (item) {
    var question = item.querySelector('.faq-question');
    if (!question) return;

    /* Accessible button behaviour */
    question.setAttribute('role', 'button');
    question.setAttribute('tabindex', '0');
    question.setAttribute('aria-expanded', 'false');

    question.addEventListener('click', function () {
      toggleItem(item);
    });

    question.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleItem(item);
      }
    });
  });

  /* --------------------------------------------
     Keep open answers sized correctly when the
     window resizes (line-wrap changes height).
     -------------------------------------------- */
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      document.querySelectorAll('.faq-item.open .faq-answer').forEach(function (a) {
        a.style.maxHeight = a.scrollHeight + 'px';
      });
    }, 150);
  });
})();