/* =========================================================
   governance.js — member profile modal + head teacher read-more
   ========================================================= */
(function () {
  'use strict';

  /* =========================================================
     Member profile modal
     ========================================================= */
  var overlay = document.getElementById('memberModalOverlay');
  var closeBtn = document.getElementById('memberModalClose');
  var modalImg = document.getElementById('memberModalImg');
  var modalName = document.getElementById('memberModalName');
  var modalTitle = document.getElementById('memberModalTitle');
  var modalBio = document.getElementById('memberModalBio');

  if (overlay) {
    var cards = document.querySelectorAll('.js-member-card');

    function openModal(card) {
      var name = card.getAttribute('data-name') || '';
      var title = card.getAttribute('data-title') || '';
      var bio = card.getAttribute('data-bio') || '';
      var photo = card.getAttribute('data-photo') || '';

      if (modalImg) {
        if (photo) {
          modalImg.src = photo;
          modalImg.alt = name;
          modalImg.style.display = '';
        } else {
          modalImg.style.display = 'none';
        }
      }
      if (modalName) modalName.textContent = name;
      if (modalTitle) modalTitle.textContent = title;
      if (modalBio) modalBio.textContent = bio;

      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }

    cards.forEach(function (card) {
      card.addEventListener('click', function () { openModal(card); });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(card);
        }
      });
      /* Make cards keyboard-focusable and announced as buttons */
      if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
      if (!card.hasAttribute('role')) card.setAttribute('role', 'button');
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    /* Click the overlay background to close */
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });

    /* Escape closes */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
    });
  }

  /* =========================================================
     Head Teacher read-more toggle
     ========================================================= */
  var toggle = document.getElementById('headTeacherToggle');
  var content = document.getElementById('headTeacherMore');

  if (toggle && content) {
    toggle.addEventListener('click', function () {
      var isOpen = content.classList.toggle('expanded');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      var label = toggle.querySelector('span');
      if (label) {
        label.textContent = isOpen ? 'Show Less' : 'Read Full Message';
      }
    });
  }
})();