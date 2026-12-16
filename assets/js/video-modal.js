/* =========================================================
   video-modal.js — welcome video modal (homepage)
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     >>> REPLACE VIDEO_ID WITH YOUR REAL YOUTUBE VIDEO ID <<<
     The part after "watch?v=" in a YouTube URL.
     --------------------------------------------------------- */
  var VIDEO_EMBED_URL = 'https://www.youtube.com/embed/VIDEO_ID?autoplay=1&rel=0';

  var modal = document.getElementById('videoModal');
  var iframe = document.getElementById('videoFrame');
  var closeBtn = document.getElementById('videoClose');
  var trigger = document.getElementById('welcomePlay');

  if (!modal || !iframe) return;

  function openModal() {
    iframe.src = VIDEO_EMBED_URL;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    iframe.src = '';            /* stop playback */
    document.body.style.overflow = '';
  }

  if (trigger) trigger.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  /* Click the overlay background (not the modal content) to close */
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  /* Escape closes */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
})();