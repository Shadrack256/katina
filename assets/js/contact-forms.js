/* =========================================================
   contact-forms.js — contact.html
   Katikamu SDA Secondary School, Nakaseke

   Simple single-step form validation + simulated submission.
   Mirrors the pattern of forms.js but scoped to the contact
   form (no conditional blocks, no complex sections).

   TO WIRE UP A REAL BACKEND LATER:
   Replace the simulated setTimeout block in `submitContact()`
   with a fetch() POST to your endpoint (Formspree, custom
   backend, etc.). Everything else stays the same.
   ========================================================= */
(function () {
  'use strict';

  var form = document.getElementById('contactForm');
  if (!form) return;

  var msg = document.getElementById('contactMsg');
  var submitBtn = document.getElementById('contactSubmit');

  /* =========================================================
     STATE
     ========================================================= */
  var submitAttempted = false;
  var invalidFields = new Set();
  var errorEls = new WeakMap();

  /* =========================================================
     HELPERS
     ========================================================= */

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
    if (v.tooShort) return label + ' is too short (minimum ' + field.minLength + ' characters)';
    if (v.tooLong)  return label + ' is too long';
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
     SUMMARY / MESSAGE
     ========================================================= */

  function updateSummary() {
    if (!msg) return;

    if (invalidFields.size === 0) {
      msg.innerHTML = '';
      msg.classList.remove('error');
      return;
    }

    var fields = Array.from(invalidFields);
    var listHtml = fields.slice(0, 5).map(function (field) {
      return '<li>' + escapeHtml(getFieldLabel(field)) + '</li>';
    }).join('');

    var more = fields.length > 5
      ? '<p style="margin:8px 0 0; font-size:0.85rem;">…and ' + (fields.length - 5) + ' more</p>'
      : '';

    msg.innerHTML =
      '<i class="fa-solid fa-circle-exclamation"></i> ' +
      '<strong>Please fix ' + fields.length + ' ' +
      (fields.length === 1 ? 'field' : 'fields') +
      ' before sending:</strong>' +
      '<ul style="margin:8px 0 0; padding-left:20px; font-size:0.88rem;">' +
      listHtml +
      '</ul>' +
      more;

    msg.classList.remove('success');
    msg.classList.add('error');
  }

  function clearSummary() {
    if (!msg) return;
    msg.innerHTML = '';
    msg.classList.remove('success', 'error');
  }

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
      updateSummary();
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

  form.addEventListener('change', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('is-invalid')) {
      if (e.target.validity && e.target.validity.valid) {
        clearInvalid(e.target);
      }
    }
    scheduleLiveValidation();
  });

  /* =========================================================
     SUBMIT
     ========================================================= */

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    submitAttempted = true;
    clearSummary();

    var result = validateForm();

    if (!result.valid) {
      updateSummary();
      if (msg) msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () {
        if (result.firstInvalid) {
          result.firstInvalid.focus({ preventScroll: true });
        }
      }, 400);
      return;
    }

    submitContact();
  });

  function submitContact() {
    var name = (form.querySelector('#contactName').value || '').trim();
    var email = (form.querySelector('#contactEmail').value || '').trim();
    var subject = form.querySelector('#contactSubject');
    var subjectText = subject && subject.selectedOptions.length
      ? subject.selectedOptions[0].textContent.trim()
      : 'General';

    /* ---------------------------------------------------------
       >>> SIMULATED SUBMISSION <<<
       Replace this block with a real fetch() POST when ready:

       fetch('https://your-endpoint.example/contact', {
         method: 'POST',
         body: new FormData(form),
         headers: { 'Accept': 'application/json' }
       })
         .then(function (res) {
           if (!res.ok) throw new Error('Submission failed');
           showSuccess(name, email, subjectText);
         })
         .catch(function () {
           showError();
         })
         .finally(function () {
           if (submitBtn) {
             submitBtn.disabled = false;
             submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message';
           }
         });
       --------------------------------------------------------- */

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending…';
    }

    setTimeout(function () {
      showSuccess(name, email, subjectText);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message';
      }
    }, 900);
  }

  function showSuccess(name, email, subjectText) {
    if (!msg) return;

    var firstName = name ? name.split(/\s+/)[0] : 'friend';

    msg.innerHTML =
      '<i class="fa-solid fa-circle-check"></i> ' +
      '<strong>Message sent!</strong> ' +
      'Thank you, ' + escapeHtml(firstName) + ' — we have received your message ' +
      'about <strong>' + escapeHtml(subjectText) + '</strong> and we will get back to you ' +
      'at <strong>' + escapeHtml(email) + '</strong> within one working day.' +
      '<br><br>' +
      '<em>In a hurry? Call us at <strong>[+256 XXX XXX XXX]</strong> ' +
      'or message us on WhatsApp using the button at the bottom-left of this page.</em>';

    msg.classList.remove('error');
    msg.classList.add('success');
    msg.scrollIntoView({ behavior: 'smooth', block: 'center' });

    /* Optional: clear the form after success.
       Uncomment to reset fields on success. */
    // form.reset();
  }

  /* =========================================================
     UTILITY
     ========================================================= */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

})();