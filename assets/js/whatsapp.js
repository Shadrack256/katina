/* =========================================================
   whatsapp.js — floating WhatsApp widget
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     >>> REPLACE THIS WITH YOUR REAL WHATSAPP NUMBER <<<
     International format, no "+", no spaces, no dashes.
     Example: "256771234567"
     --------------------------------------------------------- */
  var WA_NUMBER = '256705765614';

  var bubble = document.getElementById('whatsappBubble');
  var panel = document.getElementById('whatsappPanel');
  var closeBtn = document.getElementById('whatsappClose');
  var form = document.getElementById('whatsappForm');
  var input = document.getElementById('whatsappInput');

  if (!bubble || !panel) return;

  function closePanel() {
    panel.classList.remove('open');
  }

  bubble.addEventListener('click', function () {
    panel.classList.toggle('open');
    if (panel.classList.contains('open') && input) {
      setTimeout(function () { input.focus(); }, 100);
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closePanel);

  /* Click outside the panel (and not on the bubble) closes it */
  document.addEventListener('click', function (e) {
    if (!panel.classList.contains('open')) return;
    if (panel.contains(e.target) || bubble.contains(e.target)) return;
    closePanel();
  });

  /* Escape closes */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
  });

  /* Submit → open wa.me with the typed message */
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = input ? input.value.trim() : '';
      if (!msg) return;
      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
      window.open(url, '_blank', 'noopener');
      if (input) input.value = '';
    });
  }
})();