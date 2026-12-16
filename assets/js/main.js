/* =========================================================
   main.js — shared site-wide behaviours
   Katikamu SDA Secondary School, Nakaseke
   - Header scroll state (.scrolled on header, .header-scrolled on body)
   - Mobile off-canvas sidebar toggle
   - Back-to-top button
   - Copyright year
   - Site search (activated on .nav-search)
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------
     Copyright year
     --------------------------------------------- */
  var yearEl = document.getElementById('copyrightYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------
     Header scroll state
     --------------------------------------------- */
  var header = document.querySelector('.kat-header');
  var SCROLL_THRESHOLD = 120;

  function updateHeaderScroll() {
    if (!header) return;
    var scrolled = window.scrollY > SCROLL_THRESHOLD;
    header.classList.toggle('scrolled', scrolled);
    document.body.classList.toggle('header-scrolled', scrolled);
  }

  if (header) {
    updateHeaderScroll();
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  }

  /* ---------------------------------------------
     Mobile off-canvas sidebar
     --------------------------------------------- */
  var hamburgerBtn = document.getElementById('hamburgerBtn');
  var mobileSidebar = document.getElementById('mobileSidebar');
  var mobileOverlay = document.getElementById('mobileOverlay');
  var mobileClose = document.getElementById('mobileClose');

  function openSidebar() {
    if (!mobileSidebar || !mobileOverlay) return;
    mobileSidebar.classList.add('open');
    mobileOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    if (!mobileSidebar || !mobileOverlay) return;
    mobileSidebar.classList.remove('open');
    mobileOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (hamburgerBtn) hamburgerBtn.addEventListener('click', openSidebar);
  if (mobileClose) mobileClose.addEventListener('click', closeSidebar);
  if (mobileOverlay) mobileOverlay.addEventListener('click', closeSidebar);

  /* ---------------------------------------------
     Back-to-top button
     --------------------------------------------- */
  var backTop = document.getElementById('backToTop');
  var BACK_TOP_THRESHOLD = 400;

  function updateBackTop() {
    if (!backTop) return;
    backTop.classList.toggle('show', window.scrollY > BACK_TOP_THRESHOLD);
  }

  if (backTop) {
    updateBackTop();
    window.addEventListener('scroll', updateBackTop, { passive: true });
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------------------------------------
     Escape key closes mobile sidebar
     --------------------------------------------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileSidebar && mobileSidebar.classList.contains('open')) {
      closeSidebar();
    }
  });

  /* =========================================================
     SITE SEARCH
     Activated automatically on every page that has .nav-search
     ========================================================= */
  (function siteSearch() {
    var searchForm = document.querySelector('.nav-search');
    if (!searchForm) return;

    var input = searchForm.querySelector('input[type="search"]');
    if (!input) return;

    /* ---------------------------------------------
       Site index — one entry per page
       title / desc are displayed in the dropdown;
       keywords boost matching (not shown to user)
       --------------------------------------------- */
    var SEARCH_INDEX = [
      { url: 'index.html', title: 'Home', desc: 'Welcome to Katikamu SDA Secondary School — overview, news and highlights.', keywords: 'home welcome main index start' },
      { url: 'about.html', title: 'About Us', desc: 'Who we are, our location and what makes Katikamu SDA SS distinct.', keywords: 'about school overview who we are' },
      { url: 'history.html', title: 'History & Milestones', desc: 'The story of Katikamu SDA Secondary School — founding, growth and milestones.', keywords: 'history milestones founding timeline years' },
      { url: 'mission-vision.html', title: 'Mission, Vision & Values', desc: 'The mission, vision, core values and objectives that guide our school.', keywords: 'mission vision values core values objectives identity motto' },
      { url: 'anthem.html', title: 'School Anthem', desc: 'Read the lyrics and listen to the Katikamu SDA SS school anthem.', keywords: 'anthem song lyrics music audio choir' },
      { url: 'governance.html', title: 'Governance', desc: 'Board of Governors, School Management Team and PTA Executive Committee.', keywords: 'governance board governors management leadership pta' },
      { url: 'staff.html', title: 'Staff Directory', desc: 'Meet the teachers, administrators and support staff of Katikamu SDA SS.', keywords: 'staff teachers directory administration faculty' },
      { url: 'academics.html', title: 'Academics', desc: 'Our academic programme — curriculum, UNEB performance and approach.', keywords: 'academics curriculum uneb o-level a-level teaching results' },
      { url: 'subjects.html', title: 'Subjects', desc: 'Browse every subject offered — filter by department or level.', keywords: 'subjects catalogue courses filter o-level a-level' },
      { url: 'departments.html', title: 'Departments', desc: 'Sciences, Mathematics, Languages, Humanities, ICT and Vocational departments.', keywords: 'departments sciences mathematics languages humanities ict vocational' },
      { url: 'timetable.html', title: 'Timetables', desc: 'Current lesson and examination timetables — filter and download.', keywords: 'timetable schedule lesson exam class term' },
      { url: 'calendar.html', title: 'Academic Calendar', desc: 'Term dates, examination periods and key academic milestones.', keywords: 'calendar term dates academic year events schedule' },
      { url: 'admissions.html', title: 'Admissions', desc: 'How to join Katikamu SDA Secondary School — requirements, fees and apply.', keywords: 'admissions apply join enrol enrolment admission' },
      { url: 'requirements.html', title: 'Entry Requirements', desc: 'What you need to join Senior 1, Senior 5 or transfer — academic and documents.', keywords: 'requirements entry ple uce documents apply transfer' },
      { url: 'fees.html', title: 'Fee Structure', desc: 'Day and boarding school fees, payment details and other costs.', keywords: 'fees fee structure tuition day boarding payment bank bursar' },
      { url: 'apply.html', title: 'Apply Now', desc: 'Complete the online application form to join Katikamu SDA SS.', keywords: 'apply application form online apply now enroll' },
      { url: 'admission-lists.html', title: 'Admission Lists', desc: 'Download the official PDF lists of admitted students by class and year.', keywords: 'admission lists admitted pdf students list download' },
      { url: 'faq.html', title: 'FAQ', desc: 'Frequently asked questions about admissions, fees, academics and school life.', keywords: 'faq frequently asked questions answers help' },
      { url: 'student-life.html', title: 'Student Life', desc: 'Boarding, spiritual life, daily routine and co-curricular activities.', keywords: 'student life boarding spiritual routine co-curricular' },
      { url: 'clubs.html', title: 'Clubs & Societies', desc: 'Debate, drama, music, science, writers, journalism and service clubs.', keywords: 'clubs societies debate drama music science writers journalism' },
      { url: 'sports.html', title: 'Sports', desc: 'Football, netball, volleyball, basketball, athletics, chess and martial arts.', keywords: 'sports athletics football netball volleyball basketball chess' },
      { url: 'news.html', title: 'Latest News', desc: 'News, announcements and updates from Katikamu SDA Secondary School.', keywords: 'news updates latest announcements articles' },
      { url: 'events.html', title: 'Upcoming Events', desc: 'Upcoming, ongoing and past school events with live countdown timers.', keywords: 'events upcoming countdown calendar activities' },
      { url: 'gallery.html', title: 'Photo Gallery', desc: 'Photos of campus, academics, sports, events and student life.', keywords: 'gallery photos images pictures lightbox' },
      { url: 'policies.html', title: 'School Policies', desc: 'Code of conduct, academic integrity, boarding, safeguarding, fees and more.', keywords: 'policies rules code of conduct safeguarding anti-bullying fees payments' },
      { url: 'shop.html', title: 'School Shop', desc: 'Uniforms, textbooks, stationery and boarding items from the school shop.', keywords: 'shop uniform books stationery mattress buy order' },
      { url: 'contact.html', title: 'Contact Us', desc: 'Phone, email, location, office hours and the contact form.', keywords: 'contact phone email location map address reach' },
      { url: 'portal.html', title: 'Student Portal', desc: 'Sign in to access academic records, results and fee statements.', keywords: 'portal student portal login sign in results' }
    ];

    /* ---------------------------------------------
       Utilities
       --------------------------------------------- */

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    function highlight(text, query) {
      if (!query) return text;
      var terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
      var result = text;
      terms.forEach(function (term) {
        var escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var re = new RegExp('(' + escapedTerm + ')', 'ig');
        result = result.replace(re, '<mark>$1</mark>');
      });
      return result;
    }

    function search(query) {
      var terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
      if (terms.length === 0) return [];

      var results = [];
      SEARCH_INDEX.forEach(function (item) {
        var haystack = (item.title + ' ' + item.desc + ' ' + item.keywords).toLowerCase();
        var allMatch = terms.every(function (t) { return haystack.indexOf(t) !== -1; });
        if (!allMatch) return;

        var score = 0;
        var titleLower = item.title.toLowerCase();
        var kwLower = item.keywords.toLowerCase();
        var descLower = item.desc.toLowerCase();

        terms.forEach(function (t) {
          if (titleLower.indexOf(t) !== -1) score += 10;
          else if (kwLower.indexOf(t) !== -1) score += 5;
          else if (descLower.indexOf(t) !== -1) score += 2;
        });

        results.push({ item: item, score: score });
      });

      results.sort(function (a, b) { return b.score - a.score; });
      return results.slice(0, 8).map(function (r) { return r.item; });
    }

    /* ---------------------------------------------
       Build dropdown
       --------------------------------------------- */
    var dropdown = document.createElement('div');
    dropdown.className = 'nav-search-results';
    dropdown.setAttribute('role', 'listbox');
    dropdown.hidden = true;
    searchForm.appendChild(dropdown);

    /* Keep focus on the input when the user clicks inside the dropdown */
    dropdown.addEventListener('mousedown', function (e) {
      e.preventDefault();
    });

    var activeIndex = -1;

    function closeDropdown() {
      dropdown.hidden = true;
      activeIndex = -1;
    }

    function updateActive(results) {
      results.forEach(function (el, i) {
        el.classList.toggle('is-active', i === activeIndex);
      });
      if (activeIndex >= 0 && results[activeIndex]) {
        results[activeIndex].scrollIntoView({ block: 'nearest' });
      }
    }

    function render(results, query) {
      if (results.length === 0) {
        dropdown.innerHTML =
          '<div class="nav-search-empty">' +
            '<i class="fa-solid fa-magnifying-glass"></i>' +
            'No results for &ldquo;' + escapeHtml(query) + '&rdquo;' +
          '</div>';
        return;
      }

      var html = results.map(function (item) {
        return '<a href="' + item.url + '" class="nav-search-result" role="option">' +
          '<div class="nsr-icon"><i class="fa-solid fa-file-lines"></i></div>' +
          '<div class="nsr-body">' +
            '<div class="nsr-title">' + highlight(item.title, query) + '</div>' +
            '<div class="nsr-desc">' + escapeHtml(item.desc) + '</div>' +
          '</div>' +
        '</a>';
      }).join('');

      dropdown.innerHTML = html;
    }

    function performSearch() {
      var query = input.value.trim();
      if (!query) {
        closeDropdown();
        return;
      }
      var results = search(query);
      render(results, query);
      activeIndex = -1;
      dropdown.hidden = false;
    }

    /* ---------------------------------------------
       Event wiring
       --------------------------------------------- */
    input.addEventListener('input', function () {
      activeIndex = -1;
      performSearch();
    });

    input.addEventListener('focus', function () {
      if (input.value.trim()) performSearch();
    });

    input.addEventListener('keydown', function (e) {
      if (dropdown.hidden) return;

      var results = dropdown.querySelectorAll('.nav-search-result');

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (results.length === 0) return;
        activeIndex = (activeIndex + 1) % results.length;
        updateActive(results);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (results.length === 0) return;
        activeIndex = (activeIndex - 1 + results.length) % results.length;
        updateActive(results);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (results.length > 0) {
          var target = activeIndex >= 0 ? results[activeIndex] : results[0];
          window.location.href = target.getAttribute('href');
        }
      } else if (e.key === 'Escape') {
        closeDropdown();
      }
    });

    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var query = input.value.trim();
      if (!query) {
        input.focus();
        return;
      }
      var results = search(query);
      if (results.length > 0) {
        window.location.href = results[0].url;
      }
    });

    document.addEventListener('click', function (e) {
      if (dropdown.hidden) return;
      if (!searchForm.contains(e.target)) {
        closeDropdown();
      }
    });

    input.addEventListener('blur', function () {
      setTimeout(function () {
        if (!dropdown.contains(document.activeElement)) {
          closeDropdown();
        }
      }, 150);
    });
  })();
})();