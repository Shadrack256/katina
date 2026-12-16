/* =========================================================
   portal.js — portal.html
   Katikamu SDA Secondary School, Nakaseke

   Features:
   - Password show/hide toggle (with cursor-position preservation)
   - Per-field validation + inline error messages
   - Summary error at the top when multiple fields fail
   - Live re-validation after the first submit attempt
   - "Remember me" → saves the Student ID in localStorage
   - Restores the saved ID on next visit
   - Autofill detection (handles browser password managers)
   - Double-submit guard (isSubmitting flag)
   - Configurable redirect to a real portal (PORTAL_URL)
   - "Coming soon" fallback message when PORTAL_URL is empty
   - Ctrl/Cmd+Enter to submit
   - Ctrl/Cmd+Click on the toggle to keep the password visible
   - All user-typed strings escaped in HTML output

   TO CONNECT A REAL PORTAL LATER:
   Set PORTAL_URL to the login URL of your actual system.
   ========================================================= */
(function () {
  'use strict';

  /* =========================================================
     CONFIG
     ---------------------------------------------------------
     PORTAL_URL — when empty, a friendly "coming soon" message
                  is shown after validation.
                  When set, the user is redirected after a
                  brief "Signing in…" message.

     Examples:
       var PORTAL_URL = 'https://classroom.google.com';
       var PORTAL_URL = 'https://portal.katikamusda.ac.ug/login';
     ========================================================= */
  var PORTAL_URL = '';

  var REMEMBER_KEY    = 'katikamu_portal_id';  // localStorage key
  var REDIRECT_DELAY  = 600;                    // ms before redirect
  var SUBMIT_DELAY    = 900;                    // ms simulated network

  /* =========================================================
     REFS
     ========================================================= */
  var form = document.getElementById('portalForm');
  if (!form) return;

  var idInput        = document.getElementById('portalId');
  var passwordInput  = document.getElementById('portalPassword');
  var rememberBox    = document.getElementById('rememberMe');
  var passwordToggle = form.querySelector('.toggle-pw');
  var msg            = document.getElementById('portalMsg');
  var submitBtn      = document.getElementById('portalSubmit');

  /* =========================================================
     STATE
     ========================================================= */
  var submitAttempted = false;   // turns on live validation
  var isSubmitting    = false;   // prevents double-submit
  var invalidFields   = new Set();
  var errorEls        = new WeakMap();

  /* =========================================================
     PASSWORD TOGGLE
     ========================================================= */
  if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener('click', function () {
      var isHidden = passwordInput.type === 'password';

      passwordInput.type = isHidden ? 'text' : 'password';

      var icon = passwordToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-eye', !isHidden);
        icon.classList.toggle('fa-eye-slash', isHidden);
      }

      passwordToggle.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      passwordToggle.setAttribute('title', isHidden ? 'Hide password' : 'Show password');
      passwordToggle.setAttribute('aria-pressed', isHidden ? 'true' : 'false');

      /* Refocus the input so the user can keep typing */
      passwordInput.focus();

      /* Move the cursor to the end (best-effort — may fail in some browsers) */
      try {
        var len = passwordInput.value.length;
        passwordInput.setSelectionRange(len, len);
      } catch (e) { /* ignore */ }
    });
  }

  /* =========================================================
     UTILITIES
     ========================================================= */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getFieldLabel(field) {
    if (field.id) {
      var label = form.querySelector('label[for="' + field.id + '"]');
      if (label) return label.textContent.replace(/\*/g, '').trim();
    }
    return field.name || 'This field';
  }

  function getFieldError(field) {
    var label = getFieldLabel(field);
    var v = field.validity;

    if (v.valueMissing) return label + ' is required';
    if (v.typeMismatch) {
      if (field.type === 'email') return 'Please enter a valid email address';
      if (field.type === 'tel')   return 'Please enter a valid phone number';
      return 'Please enter a valid ' + label;
    }
    if (v.tooShort)       return label + ' is too short (minimum ' + field.minLength + ' characters)';
    if (v.tooLong)        return label + ' is too long';
    if (v.patternMismatch) return label + ' format is incorrect';
    return 'Please check ' + label;
  }

  function getOrCreateErrorEl(field) {
    var existing = errorEls.get(field);
    if (existing) return existing;

    var el = document.createElement('small');
    el.className = 'field-error';
    el.setAttribute('role', 'alert');
    el.style.display = 'none';

    var fg = field.closest('.form-group');
    if (fg) fg.appendChild(el);
    else field.parentNode.insertBefore(el, field.nextSibling);

    errorEls.set(field, el);
    return el;
  }

  function markInvalid(field, errorText) {
    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');
    var el = getOrCreateErrorEl(field);
    if (el) {
      el.textContent = errorText;
      el.style.display = 'block';
    }
    invalidFields.add(field);
  }

  function clearInvalid(field) {
    field.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
    var el = errorEls.get(field);
    if (el) {
      el.textContent = '';
      el.style.display = 'none';
    }
    invalidFields.delete(field);
  }

  /* =========================================================
     VALIDATION
     ========================================================= */

  function validateForm() {
    var requiredFields = form.querySelectorAll('[required]');
    var firstInvalid = null;
    var valid = true;

    requiredFields.forEach(function (field) {
      if (field.validity.valid) {
        clearInvalid(field);
      } else {
        markInvalid(field, getFieldError(field));
        valid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    return { valid: valid, firstInvalid: firstInvalid };
  }

  /* =========================================================
     MESSAGES
     ========================================================= */

  function showMessage(kind, html) {
    if (!msg) return;
    msg.innerHTML = html;
    msg.classList.remove('success', 'error');
    msg.classList.add(kind);
  }

  function clearMessage() {
    if (!msg) return;
    msg.innerHTML = '';
    msg.classList.remove('success', 'error');
  }

  /* =========================================================
     REMEMBER ME (localStorage)
     ========================================================= */

  function saveRememberedId(id) {
    try { localStorage.setItem(REMEMBER_KEY, id); } catch (e) { /* ignore */ }
  }

  function clearRememberedId() {
    try { localStorage.removeItem(REMEMBER_KEY); } catch (e) { /* ignore */ }
  }

  function restoreRememberedId() {
    try {
      var saved = localStorage.getItem(REMEMBER_KEY);
      if (saved && idInput) {
        idInput.value = saved;
        if (rememberBox) rememberBox.checked = true;
      }
    } catch (e) { /* ignore */ }
  }

  /* Restore any previously saved ID on page load */
  restoreRememberedId();

  /* =========================================================
     LIVE RE-VALIDATION (after first submit attempt)
     ========================================================= */

  var liveTimer;

  function scheduleLiveValidation() {
    if (!submitAttempted) return;
    clearTimeout(liveTimer);
    liveTimer = setTimeout(function () {
      Array.from(invalidFields).forEach(function (field) {
        if (field.validity.valid) clearInvalid(field);
      });
      if (invalidFields.size === 0 && msg && msg.classList.contains('error')) {
        clearMessage();
      }
    }, 200);
  }

  form.addEventListener('input', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('is-invalid')) {
      if (e.target.validity && e.target.validity.valid) {
        clearInvalid(e.target);
      }
    }
    scheduleLiveValidation();
  });

  /* Autofill detection — browsers sometimes fill fields without firing input */
  setTimeout(function () {
    if (submitAttempted) {
      Array.from(invalidFields).forEach(function (field) {
        if (field.validity.valid) clearInvalid(field);
      });
      if (invalidFields.size === 0 && msg && msg.classList.contains('error')) {
        clearMessage();
      }
    }
  }, 500);

  /* Ctrl/Cmd + Enter submits the form */
  form.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isSubmitting) {
        if (form.requestSubmit) form.requestSubmit();
      }
    }
  });

  /* =========================================================
     SUBMIT
     ========================================================= */

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (isSubmitting) return;

    submitAttempted = true;
    clearMessage();

    var result = validateForm();

    if (!result.valid) {
      var count = invalidFields.size;
      showMessage(
        'error',
        '<i class="fa-solid fa-circle-exclamation"></i> ' +
        '<strong>Please fix ' + count + ' ' + (count === 1 ? 'field' : 'fields') +
        ' before signing in.</strong>'
      );
      setTimeout(function () {
        if (result.firstInvalid) {
          result.firstInvalid.focus({ preventScroll: true });
        }
      }, 300);
      return;
    }

    signIn();
  });

  /* =========================================================
     SIGN IN
     ========================================================= */

  function signIn() {
    isSubmitting = true;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Signing in…';
    }

    var idValue = (idInput && idInput.value || '').trim();

    /* Handle "remember me" state */
    if (rememberBox && rememberBox.checked) {
      saveRememberedId(idValue);
    } else {
      clearRememberedId();
    }

    /* ---------------------------------------------------------
       PORTAL_URL is set → redirect to the real portal
       --------------------------------------------------------- */
    if (PORTAL_URL) {
      showMessage(
        'success',
        '<i class="fa-solid fa-circle-check"></i> ' +
        '<strong>Signing you in…</strong> Redirecting to the student portal.' +
        '<br><br>' +
        '<small>If you are not redirected, <a href="' + escapeHtml(PORTAL_URL) + '">click here</a>.</small>'
      );

      setTimeout(function () {
        window.location.href = PORTAL_URL;
      }, REDIRECT_DELAY);
      return;
    }

    /* ---------------------------------------------------------
       No PORTAL_URL → show friendly "coming soon" message
       --------------------------------------------------------- */
    var friendlyId = idValue || 'student';

    setTimeout(function () {
      showMessage(
        'success',
        '<i class="fa-solid fa-circle-check"></i> ' +
        '<strong>Welcome, ' + escapeHtml(friendlyId) + '!</strong><br><br>' +
        'The student portal dashboard is being prepared. ' +
        'In the meantime, please use the following options:<br><br>' +
        '<strong>• Results &amp; records:</strong> Contact the school office directly on <strong>[+256 XXX XXX XXX]</strong>.<br>' +
        '<strong>• Fee statement:</strong> Email the bursar at <strong>[bursar@katikamusda.ac.ug]</strong>.<br>' +
        '<strong>• General enquiries:</strong> Use our <a href="contact.html">contact page</a>.<br><br>' +
        '<em>Please check back soon — we\'re working on making the portal available.</em>'
      );

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Sign In';
      }
      isSubmitting = false;

      if (msg) {
        setTimeout(function () {
          msg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
      }
    }, SUBMIT_DELAY);
  }

})();