/* =========================================================
   gallery.js — gallery.html
   Katikamu SDA Secondary School, Nakaseke

   Features:
   - Category filter (also updates visible list for lightbox)
   - Lightbox: open on click, prev/next, keyboard nav, close
   - Zoom in/out (buttons + mouse wheel + Ctrl+wheel on trackpad)
   - Rotate right (90° increments)
   - Reset view (zoom + rotate to default)
   - Fullscreen toggle (Fullscreen API)
   - Caption from data-caption (or data-title fallback)
   - Only navigates visible (filtered) images
   - URL param: ?category=academics
   ========================================================= */
(function () {
  'use strict';

  /* =========================================================
     REFS
     ========================================================= */
  var grid = document.getElementById('galleryGrid');
  if (!grid) return;

  var allItems = Array.prototype.slice.call(grid.querySelectorAll('.g-item'));
  if (!allItems.length) return;

  var filterBtns = document.querySelectorAll('.gallery-filter-btn[data-category]');
  var noResults = document.getElementById('galleryNoResults');
  var clearBtn = document.getElementById('galleryClearFilter');

  /* Lightbox */
  var overlay = document.getElementById('lightboxOverlay');
  var img = document.getElementById('lightboxImg');
  var caption = document.getElementById('lightboxCaption');
  var closeBtn = document.getElementById('lightboxClose');
  var prevBtn = document.getElementById('lightboxPrev');
  var nextBtn = document.getElementById('lightboxNext');
  var zoomInBtn = document.getElementById('lightboxZoomIn');
  var zoomOutBtn = document.getElementById('lightboxZoomOut');
  var rotateBtn = document.getElementById('lightboxRotate');
  var resetBtn = document.getElementById('lightboxReset');
  var fullscreenBtn = document.getElementById('lightboxFullscreen');

  if (!overlay || !img) return;

  /* =========================================================
     STATE
     ========================================================= */
  var visibleItems = allItems.slice();   // items currently shown (post-filter)
  var currentIndex = -1;                 // index into visibleItems
  var zoom = 1;                          // scale
  var rotation = 0;                      // degrees
  var MIN_ZOOM = 1;
  var MAX_ZOOM = 4;
  var ZOOM_STEP = 0.25;

  /* =========================================================
     CATEGORY FILTER
     ========================================================= */

  function applyFilter(category) {
    visibleItems = [];

    allItems.forEach(function (item) {
      var show = (category === 'all' || item.getAttribute('data-category') === category);
      item.style.display = show ? '' : 'none';
      if (show) visibleItems.push(item);
    });

    if (noResults) {
      noResults.style.display = visibleItems.length === 0 ? 'block' : 'none';
    }

    filterBtns.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-category') === category);
    });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.getAttribute('data-category'));
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      applyFilter('all');
    });
  }

  /* =========================================================
     LIGHTBOX — VIEW RESET
     ========================================================= */

  function resetView() {
    zoom = 1;
    rotation = 0;
    applyTransform();
  }

  function applyTransform() {
    img.style.transform = 'scale(' + zoom + ') rotate(' + rotation + 'deg)';
  }

  function setZoom(newZoom) {
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom));
    applyTransform();
  }

  function rotate90() {
    rotation = (rotation + 90) % 360;
    applyTransform();
  }

  /* =========================================================
     LIGHTBOX — OPEN / CLOSE
     ========================================================= */

  function openAt(index) {
    if (index < 0) index = 0;
    if (index >= visibleItems.length) index = visibleItems.length - 1;

    currentIndex = index;
    var item = visibleItems[index];
    var sourceImg = item.querySelector('img');
    if (!sourceImg) return;

    img.src = sourceImg.currentSrc || sourceImg.src;
    img.alt = sourceImg.alt || '';

    /* Caption: prefer data-caption, fall back to data-title */
    var cap = item.getAttribute('data-caption')
           || item.getAttribute('data-title')
           || '';
    if (caption) caption.textContent = cap;

    /* Show/hide nav buttons if only one image is visible */
    if (prevBtn) prevBtn.style.display = visibleItems.length > 1 ? '' : 'none';
    if (nextBtn) nextBtn.style.display = visibleItems.length > 1 ? '' : 'none';

    resetView();

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';

    /* Focus the close button so keyboard users can tab out */
    if (closeBtn) setTimeout(function () { closeBtn.focus(); }, 50);
  }

  function close() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    img.src = '';
    /* Exit fullscreen if we entered it */
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(function () { /* ignore */ });
    }
  }

  function next() {
    if (visibleItems.length < 2) return;
    openAt((currentIndex + 1) % visibleItems.length);
  }

  function prev() {
    if (visibleItems.length < 2) return;
    openAt((currentIndex - 1 + visibleItems.length) % visibleItems.length);
  }

  /* =========================================================
     LIGHTBOX — WIRE UP ITEMS
     ========================================================= */

  allItems.forEach(function (item) {
    item.addEventListener('click', function () {
      var idx = visibleItems.indexOf(item);
      if (idx === -1) {
        /* Item clicked is hidden by filter — shouldn't happen, but
           fall back to opening it anyway */
        idx = 0;
      }
      openAt(idx);
    });

    /* Keyboard accessible */
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var idx = visibleItems.indexOf(item);
        if (idx === -1) idx = 0;
        openAt(idx);
      }
    });
  });

  /* =========================================================
     LIGHTBOX — CONTROLS
     ========================================================= */

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (prevBtn)  prevBtn.addEventListener('click', prev);
  if (nextBtn)  nextBtn.addEventListener('click', next);

  if (zoomInBtn)  zoomInBtn.addEventListener('click', function () { setZoom(zoom + ZOOM_STEP); });
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', function () { setZoom(zoom - ZOOM_STEP); });
  if (rotateBtn)  rotateBtn.addEventListener('click', rotate90);
  if (resetBtn)   resetBtn.addEventListener('click', resetView);

  /* Click the overlay background (not the image, not the controls) to close */
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) {
      close();
    }
  });

  /* =========================================================
     MOUSE WHEEL ZOOM (on the stage)
     ========================================================= */
  var stage = overlay.querySelector('.lightbox-stage');
  if (stage) {
    stage.addEventListener('wheel', function (e) {
      /* Only zoom if the overlay is open */
      if (!overlay.classList.contains('open')) return;
      e.preventDefault();
      /* deltaY < 0 = scroll up = zoom in; > 0 = zoom out */
      var direction = e.deltaY < 0 ? 1 : -1;
      setZoom(zoom + direction * 0.15);
    }, { passive: false });
  }

  /* =========================================================
     FULLSCREEN
     ========================================================= */

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      var el = overlay;
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(function () { /* ignore */ });
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(function () { /* ignore */ });
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  }

  if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreen);

  /* Update the fullscreen button icon on fullscreenchange */
  document.addEventListener('fullscreenchange', function () {
    if (!fullscreenBtn) return;
    var icon = fullscreenBtn.querySelector('i');
    if (!icon) return;
    icon.classList.toggle('fa-expand', !document.fullscreenElement);
    icon.classList.toggle('fa-compress', !!document.fullscreenElement);
  });

  /* =========================================================
     KEYBOARD NAVIGATION
     ========================================================= */
  document.addEventListener('keydown', function (e) {
    if (!overlay.classList.contains('open')) return;

    switch (e.key) {
      case 'Escape':
        close();
        break;
      case 'ArrowRight':
        next();
        break;
      case 'ArrowLeft':
        prev();
        break;
      case '+':
      case '=':
        setZoom(zoom + ZOOM_STEP);
        break;
      case '-':
      case '_':
        setZoom(zoom - ZOOM_STEP);
        break;
      case 'r':
      case 'R':
        rotate90();
        break;
      case '0':
        resetView();
        break;
      case 'f':
      case 'F':
        toggleFullscreen();
        break;
    }
  });

  /* =========================================================
     URL PARAM SUPPORT
     ?category=academics | sports | events | campus | student-life
     ========================================================= */
  (function readUrlParam() {
    if (!window.URLSearchParams) return;
    var params = new URLSearchParams(window.location.search);
    var cat = params.get('category');
    if (!cat) return;

    var exists = false;
    filterBtns.forEach(function (btn) {
      if (btn.getAttribute('data-category') === cat) exists = true;
    });

    if (exists) {
      applyFilter(cat);
    } else {
      applyFilter('all');
    }
  })();

  /* =========================================================
     INITIAL STATE
     ========================================================= */
  if (!window.location.search) {
    applyFilter('all');
  }

})();