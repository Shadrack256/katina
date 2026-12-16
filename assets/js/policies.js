/* =========================================================
   policies.js — policies.html
   Katikamu SDA Secondary School, Nakaseke

   Two responsibilities:
   1. Reveal-on-scroll for .policy-card cards
      (safe fallback: cards stay visible if JS fails)
   2. Accordion toggle on .policy-card-head click
      (CSS handles the visual open/close; JS toggles .open
       + updates aria-expanded for screen readers)
   ========================================================= */
(function () {
  'use strict';

  var cards = document.querySelectorAll('.policy-card');
  if (!cards.length) return;

  /* =========================================================
     1. REVEAL-ON-SCROLL
     ---------------------------------------------------------
     The CSS has:
       .js-ready .policy-card.pre-reveal { opacity: 0; transform: translateY(24px); }
       .js-ready .policy-card.pre-reveal.reveal { opacity: 1; transform: translateY(0); }

     Strategy:
     - Add .js-ready to <html> (marks that JS is running)
     - Add .pre-reveal to every card (hides them atomically)
     - IntersectionObserver adds .reveal as each card enters view

     If JS fails to run: .js-ready is never added → cards stay visible.
     No JS = no hide = always visible. Safe fallback.
     ========================================================= */

  document.documentElement.classList.add('js-ready');
  cards.forEach(function (card) {
    card.classList.add('pre-reveal');
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal');
          io.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    cards.forEach(function (card) {
      io.observe(card);
    });
  } else {
    /* Fallback for browsers without IntersectionObserver */
    cards.forEach(function (card) {
      card.classList.add('reveal');
    });
  }

  /* =========================================================
     2. ACCORDION TOGGLE
     ========================================================= */

  cards.forEach(function (card) {
    var head = card.querySelector('.policy-card-head');
    if (!head) return;

    /* Accessibility attributes */
    head.setAttribute('role', 'button');
    head.setAttribute('tabindex', '0');
    head.setAttribute('aria-expanded', 'false');

    function toggle() {
      var isOpen = card.classList.toggle('open');
      head.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    /* Click to toggle */
    head.addEventListener('click', toggle);

    /* Keyboard: Enter or Space */
    head.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

})();