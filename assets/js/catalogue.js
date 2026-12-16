/* =========================================================
   catalogue.js — subject catalogue filters (subjects.html)
   - Level pills (All / O-Level / A-Level)
   - Department radio sidebar
   - Live search
   - Pill counts, active chip, result count
   - Faculty banner (shown when a department is selected)
   - No-results state + clear-all
   ========================================================= */
(function () {
  'use strict';

  var grid = document.getElementById('programmeGrid');
  if (!grid) return;

  var cards = grid.querySelectorAll('.programme-card');
  var pills = document.querySelectorAll('.pill-filter[data-level]');
  var sidebarLabels = document.querySelectorAll('.filter-sidebar label[data-dept]');
  var searchInput = document.getElementById('catalogueSearch');
  var activeChip = document.getElementById('activeChip');
  var activeChipText = document.getElementById('activeChipText');
  var activeChipClear = document.getElementById('activeChipClear');
  var resultCount = document.getElementById('resultCount');
  var noResults = document.getElementById('noResults');
  var noResultsClear = document.getElementById('noResultsClear');
  var facultyBanner = document.getElementById('facultyBanner');
  var facultyBannerItem = document.getElementById('facultyBannerItem');
  var facultyBannerTag = document.getElementById('facultyBannerTag');
  var facultyBannerTitle = document.getElementById('facultyBannerTitle');
  var facultyBannerDesc = document.getElementById('facultyBannerDesc');

  /* Department metadata for the faculty banner */
  var deptMeta = {
    sciences: {
      tag: 'Sciences',
      title: 'Sciences Department',
      desc: 'Physics, Chemistry and Biology — taught in our well-equipped laboratories.',
      image: 'assets/images/faculties/sciences.jpg'
    },
    mathematics: {
      tag: 'Mathematics',
      title: 'Mathematics Department',
      desc: 'Pure and subsidiary mathematics — building strong reasoning and problem-solving skills.',
      image: 'assets/images/faculties/mathematics.jpg'
    },
    languages: {
      tag: 'Languages',
      title: 'Languages Department',
      desc: 'English Language, Literature, Luganda and Kiswahili — communication for life.',
      image: 'assets/images/faculties/languages.jpg'
    },
    humanities: {
      tag: 'Humanities',
      title: 'Humanities Department',
      desc: 'Geography, History, Christian Religious Education, Economics and Entrepreneurship.',
      image: 'assets/images/faculties/humanities.jpg'
    },
    ict: {
      tag: 'ICT & Computer Studies',
      title: 'ICT Department',
      desc: 'Computer Studies and ICT — equipping learners with essential digital skills.',
      image: 'assets/images/faculties/ict.jpg'
    },
    vocational: {
      tag: 'Vocational',
      title: 'Vocational Department',
      desc: 'Agriculture, Fine Art and practical subjects — real-world skills for life.',
      image: 'assets/images/faculties/vocational.jpg'
    }
  };

  var state = {
    level: 'all',
    dept: 'all',
    search: ''
  };

  var totalCards = cards.length;

  /* --------------------------------------------
     Filter matchers
     -------------------------------------------- */
  function matchesLevel(card) {
    if (state.level === 'all') return true;
    return card.getAttribute('data-level') === state.level;
  }

  function matchesDept(card) {
    if (state.dept === 'all') return true;
    return card.getAttribute('data-dept') === state.dept;
  }

  function matchesSearch(card) {
    if (!state.search) return true;
    var text = (card.getAttribute('data-search') || card.textContent || '').toLowerCase();
    return text.indexOf(state.search) !== -1;
  }

  /* --------------------------------------------
     Update pill counts based on current dept + search
     (so each pill shows what you'd get if you clicked it)
     -------------------------------------------- */
  function updateCounts() {
    pills.forEach(function (pill) {
      var level = pill.getAttribute('data-level');
      var count = 0;
      cards.forEach(function (card) {
        if (!matchesDept(card)) return;
        if (!matchesSearch(card)) return;
        if (level !== 'all' && card.getAttribute('data-level') !== level) return;
        count++;
      });
      var countEl = pill.querySelector('.count');
      if (countEl) countEl.textContent = count;
    });
  }

  /* --------------------------------------------
     Apply all filters, update UI
     -------------------------------------------- */
  function applyFilters() {
    var visible = 0;
    cards.forEach(function (card) {
      var show = matchesLevel(card) && matchesDept(card) && matchesSearch(card);
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    /* No-results block */
    if (noResults) {
      noResults.style.display = visible === 0 ? 'block' : 'none';
    }

    /* Result count */
    if (resultCount) {
      if (visible === totalCards) {
        resultCount.textContent = 'Showing all ' + totalCards + ' subjects';
      } else {
        resultCount.textContent = 'Showing ' + visible + ' of ' + totalCards + ' subjects';
      }
    }

    /* Active chip — lists the currently active filters */
    var chips = [];
    if (state.level !== 'all') {
      var activePill = document.querySelector('.pill-filter[data-level="' + state.level + '"]');
      if (activePill) {
        chips.push(activePill.getAttribute('data-label') || state.level);
      }
    }
    if (state.dept !== 'all' && deptMeta[state.dept]) {
      chips.push(deptMeta[state.dept].tag);
    }
    if (state.search) {
      chips.push('"' + state.search + '"');
    }

    if (activeChip) {
      if (chips.length > 0) {
        activeChip.style.display = 'inline-flex';
        if (activeChipText) activeChipText.textContent = chips.join(' · ');
      } else {
        activeChip.style.display = 'none';
      }
    }

    /* Faculty banner */
    if (facultyBanner && facultyBannerItem) {
      if (state.dept !== 'all' && deptMeta[state.dept]) {
        var meta = deptMeta[state.dept];
        facultyBanner.style.display = 'block';
        facultyBannerItem.style.backgroundImage = "url('" + meta.image + "')";
        if (facultyBannerTag) facultyBannerTag.textContent = meta.tag;
        if (facultyBannerTitle) facultyBannerTitle.textContent = meta.title;
        if (facultyBannerDesc) facultyBannerDesc.textContent = meta.desc;
      } else {
        facultyBanner.style.display = 'none';
      }
    }

    updateCounts();
  }

  /* --------------------------------------------
     Wire up level pills
     -------------------------------------------- */
  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      state.level = pill.getAttribute('data-level') || 'all';
      pills.forEach(function (p) { p.classList.remove('active'); });
      pill.classList.add('active');
      applyFilters();
    });
  });

  /* --------------------------------------------
     Wire up department radios in the sidebar
     -------------------------------------------- */
  sidebarLabels.forEach(function (label) {
    var radio = label.querySelector('input[type="radio"]');
    if (!radio) return;
    radio.addEventListener('change', function () {
      if (!radio.checked) return;
      state.dept = radio.value;
      sidebarLabels.forEach(function (l) {
        l.classList.toggle('active', l === label);
      });
      applyFilters();
    });
  });

  /* --------------------------------------------
     Live search (debounced 150ms)
     -------------------------------------------- */
  if (searchInput) {
    var searchTimer;
    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        state.search = searchInput.value.trim().toLowerCase();
        applyFilters();
      }, 150);
    });
  }

  /* --------------------------------------------
     Clear all filters
     -------------------------------------------- */
  function clearAllFilters() {
    state.level = 'all';
    state.dept = 'all';
    state.search = '';

    pills.forEach(function (p) {
      p.classList.toggle('active', p.getAttribute('data-level') === 'all');
    });

    sidebarLabels.forEach(function (l) {
      var isAll = l.getAttribute('data-dept') === 'all';
      l.classList.toggle('active', isAll);
      var r = l.querySelector('input[type="radio"]');
      if (r) r.checked = isAll;
    });

    if (searchInput) searchInput.value = '';

    applyFilters();
  }

  if (activeChipClear) activeChipClear.addEventListener('click', clearAllFilters);
  if (noResultsClear) noResultsClear.addEventListener('click', clearAllFilters);

  /* --------------------------------------------
     Initial pass
     -------------------------------------------- */
  applyFilters();

    /* --------------------------------------------
     URL parameter support — read ?dept=, ?level=, ?search= on load
     So links from departments.html (subjects.html?dept=sciences) land pre-filtered.
     -------------------------------------------- */
  (function readUrlParams() {
    var params = new URLSearchParams(window.location.search);

    var dept = params.get('dept');
    if (dept && deptMeta[dept]) {
      state.dept = dept;
      sidebarLabels.forEach(function (l) {
        var isMatch = l.getAttribute('data-dept') === dept;
        l.classList.toggle('active', isMatch);
        var r = l.querySelector('input[type="radio"]');
        if (r) r.checked = isMatch;
      });
    }

    var level = params.get('level');
    if (level === 'o-level' || level === 'a-level') {
      state.level = level;
      pills.forEach(function (p) {
        p.classList.toggle('active', p.getAttribute('data-level') === level);
      });
    }

    var search = params.get('search');
    if (search) {
      state.search = search.toLowerCase();
      if (searchInput) searchInput.value = search;
    }

    if (dept || level || search) applyFilters();
  })();
})();