/* =========================================================
   forms.js — application form behaviour (apply.html)
   Katikamu SDA Secondary School, Nakaseke

   Features:
   - Conditional fields based on entry level
   - Validation with per-field inline error messages
   - Error summary at the top listing every invalid field
   - Live re-validation after the first submit attempt
   - Smooth scroll to the error summary + focus first invalid
   - Simulated submission (swap in a real fetch() POST later)
   - Clear form with confirmation
   - Self-injects small CSS for radio/checkbox invalid states
   ========================================================= */
(function () {
  'use strict';

  var form = document.getElementById('applyForm');
  if (!form) return;

  /* =========================================================
     INJECT REQUIRED CSS
     (adds styling for .radio-option.is-invalid and .field-error
      without needing edits to apply.html's <style> block)
     ========================================================= */
  (function injectStyles() {
    if (document.getElementById('forms-js-styles')) return;
    var style = document.createElement('style');
    style.id = 'forms-js-styles';
    style.textContent =
      '.radio-option.is-invalid,' +
      '.radio-option:has(input.is-invalid) {' +
      '  border-color: #b3261e;' +
      '  background: #fdecea;' +
      '}' +
      '.field-error {' +
      '  display: block;' +
      '  color: #b3261e;' +
      '  font-size: 0.82rem;' +
      '  line-height: 1.4;' +
      '  font-weight: 600;' +
      '  margin-top: 4px;' +
      '}';
    document.head.appendChild(style);
  })();

  /* =========================================================
     DOM REFS
     ========================================================= */
  var msg = document.getElementById('formMsg');
  var submitBtn = document.getElementById('applySubmit');
  var resetBtn = document.getElementById('applyReset');

  var entryRadios = form.querySelectorAll('input[name="entryLevel"]');
  var conditionalBlocks = form.querySelectorAll('[data-show-if]');

  /* =========================================================
     STATE
     ========================================================= */
  var submitAttempted = false;         // turns on live validation
  var invalidFields = new Set();       // fields currently flagged invalid
  var errorEls = new WeakMap();        // field → error element (cached)

  /* =========================================================
     CONDITIONAL FIELDS
     ========================================================= */

  function getEntryLevel() {
    for (var i = 0; i < entryRadios.length; i++) {
      if (entryRadios[i].checked) return entryRadios[i].value;
    }
    return '';
  }

  function updateConditionalBlocks() {
    var level = getEntryLevel();

    conditionalBlocks.forEach(function (block) {
      var showFor = block.getAttribute('data-show-if');
      var visible = (showFor === level);
      block.style.display = visible ? '' : 'none';

      /* Disable inputs in hidden blocks so they are skipped by
         validation and don't submit irrelevant data. */
      block.querySelectorAll('input, select, textarea').forEach(function (field) {
        field.disabled = !visible;
        if (!visible) clearInvalid(field);
      });
    });

    /* If the user already tried to submit, re-validate so the
       error summary reflects the newly visible/hidden fields. */
    if (submitAttempted) {
      setTimeout(validateForm, 50);
    }
  }

  entryRadios.forEach(function (r) {
    r.addEventListener('change', updateConditionalBlocks);
  });
  updateConditionalBlocks();

  /* =========================================================
     LABEL + ERROR HELPERS
     ========================================================= */

  function getFieldLabel(field) {
    /* Radio groups: use the group's main label */
    if (field.type === 'radio' && field.name) {
      var group = field.closest('.radio-group');
      if (group) {
        var prev = group.previousElementSibling;
        if (prev && prev.tagName === 'LABEL') {
          return prev.textContent.replace(/\*/g, '').trim();
        }
      }
    }

    /* Checkboxes / radios inside .radio-option: use the visible
       option label (first line only, no sub-text). */
    if (field.type === 'radio' || field.type === 'checkbox') {
      var opt = field.closest('.radio-option');
      if (opt) {
        var roLabel = opt.querySelector('.ro-label');
        if (roLabel) {
          var text = roLabel.textContent.replace(/\*/g, '').trim();
          return text.split('\n')[0].trim() || field.name;
        }
      }
    }

    /* Standard fields: <label for="id"> */
    if (field.id) {
      var label = form.querySelector('label[for="' + field.id + '"]');
      if (label) return label.textContent.replace(/\*/g, '').trim();
    }

    /* Fallback: nearest form-group label */
    var fg = field.closest('.form-group');
    if (fg) {
      var l = fg.querySelector('label');
      if (l) return l.textContent.replace(/\*/g, '').trim();
    }

    return field.name || 'This field';
  }

  function getFieldError(field) {
    var label = getFieldLabel(field);

    /* Radio group invalid because none checked */
    if (field.type === 'radio' && field.name) {
      return 'Please select ' + label;
    }

    var v = field.validity;

    if (v.valueMissing) {
      if (field.type === 'checkbox') return 'Please tick "' + label + '"';
      return label + ' is required';
    }
    if (v.typeMismatch) {
      if (field.type === 'email') return 'Please enter a valid email address';
      if (field.type === 'tel')   return 'Please enter a valid phone number';
      if (field.type === 'url')   return 'Please enter a valid URL';
      return 'Please enter a valid value for ' + label;
    }
    if (v.rangeUnderflow) return label + ' is too low (minimum ' + field.min + ')';
    if (v.rangeOverflow)  return label + ' is too high (maximum ' + field.max + ')';
    if (v.tooShort)       return label + ' is too short (minimum ' + field.minLength + ' characters)';
    if (v.tooLong)        return label + ' is too long';
    if (v.patternMismatch) return label + ' format is incorrect';

    return 'Please check ' + label;
  }

  /* Find (or create) the inline error element for a field. */
  function getErrorEl(field) {
    return errorEls.get(field) || null;
  }

  function getOrCreateErrorEl(field) {
    var existing = getErrorEl(field);
    if (existing) return existing;

    var el = document.createElement('small');
    el.className = 'field-error';
    el.setAttribute('role', 'alert');
    el.style.display = 'none';

    /* Insertion point depends on the field type */
    if (field.type === 'radio') {
      var radioGroup = field.closest('.radio-group');
      if (radioGroup) {
        radioGroup.parentNode.insertBefore(el, radioGroup.nextSibling);
        errorEls.set(field, el);
        return el;
      }
    }

    if (field.type === 'checkbox') {
      var cbList = field.closest('.checkbox-list');
      if (cbList) {
        cbList.parentNode.insertBefore(el, cbList.nextSibling);
        errorEls.set(field, el);
        return el;
      }
      var opt = field.closest('.radio-option');
      if (opt) {
        opt.parentNode.insertBefore(el, opt.nextSibling);
        errorEls.set(field, el);
        return el;
      }
    }

    var fg = field.closest('.form-group');
    if (fg) {
      fg.appendChild(el);
    } else {
      field.parentNode.insertBefore(el, field.nextSibling);
    }

    errorEls.set(field, el);
    return el;
  }

  /* =========================================================
     MARK / CLEAR INVALID
     ========================================================= */

  function markInvalid(field, errorText) {
    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');

    /* Radio groups: highlight every .radio-option in the group */
    if (field.type === 'radio' && field.name) {
      form.querySelectorAll('input[name="' + field.name + '"]').forEach(function (r) {
        var opt = r.closest('.radio-option');
        if (opt) opt.classList.add('is-invalid');
      });
    }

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

    if (field.type === 'radio' && field.name) {
      form.querySelectorAll('input[name="' + field.name + '"]').forEach(function (r) {
        var opt = r.closest('.radio-option');
        if (opt) opt.classList.remove('is-invalid');
      });
    }

    var el = getErrorEl(field);
    if (el) {
      el.textContent = '';
      el.style.display = 'none';
    }

    invalidFields.delete(field);
  }

  /* =========================================================
     VALIDATION
     ========================================================= */

  function radioGroupHasAnyChecked(name) {
    return form.querySelector('input[name="' + name + '"]:checked') !== null;
  }

  function validateForm() {
    var validatedRadioGroups = {};
    var requiredFields = form.querySelectorAll('[required]');
    var firstInvalid = null;
    var valid = true;

    requiredFields.forEach(function (field) {
      /* Skip disabled fields (inside hidden conditional blocks) */
      if (field.disabled) {
        clearInvalid(field);
        return;
      }

      /* Radio groups: validate once per group */
      if (field.type === 'radio' && field.name) {
        if (validatedRadioGroups[field.name]) return;
        validatedRadioGroups[field.name] = true;

        var radios = form.querySelectorAll('input[name="' + field.name + '"]');
        var hasRequired = Array.prototype.some.call(radios, function (r) { return r.required; });
        if (!hasRequired) {
          clearInvalid(field);
          return;
        }

        if (!radioGroupHasAnyChecked(field.name)) {
          markInvalid(field, getFieldError(field));
          valid = false;
          if (!firstInvalid) firstInvalid = field;
        } else {
          clearInvalid(field);
        }
        return;
      }

      /* Standard field */
      if (field.validity.valid) {
        clearInvalid(field);
      } else {
        markInvalid(field, getFieldError(field));
        valid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    updateSummary();
    return { valid: valid, firstInvalid: firstInvalid };
  }

  /* =========================================================
     ERROR SUMMARY
     ========================================================= */

  function updateSummary() {
    if (!msg) return;
    if (invalidFields.size === 0) return;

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
      ' before submitting:</strong>' +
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
        if (field.disabled) {
          clearInvalid(field);
        } else if (field.type === 'radio' && field.name) {
          if (radioGroupHasAnyChecked(field.name)) clearInvalid(field);
        } else if (field.validity.valid) {
          clearInvalid(field);
        }
      });
      updateSummary();
    }, 200);
  }

  form.addEventListener('input', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('is-invalid')) {
      if (e.target.type !== 'radio' && e.target.validity && e.target.validity.valid) {
        clearInvalid(e.target);
      }
    }
    scheduleLiveValidation();
  });

  form.addEventListener('change', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('is-invalid')) {
      if (e.target.type !== 'radio' && e.target.validity && e.target.validity.valid) {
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
      if (msg) msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () {
        if (result.firstInvalid) {
          result.firstInvalid.focus({ preventScroll: true });
        }
      }, 500);
      return;
    }

    submitApplication();
  });

  function submitApplication() {
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting…';
    }

    var firstName = (form.querySelector('#firstName').value || '').trim();
    var lastName  = (form.querySelector('#lastName').value  || '').trim();
    var parentEmail = (form.querySelector('#parentEmail').value || '').trim();
    var level = getEntryLevel();
    var levelLabels = {
      'senior-1': 'Senior 1 (O-Level)',
      'senior-5': 'Senior 5 (A-Level)',
      'transfer': 'Transfer'
    };
    var levelLabel = levelLabels[level] || 'your chosen class';

    /* ---------------------------------------------------------
       >>> SIMULATED SUBMISSION <<<
       Swap this setTimeout for a real fetch() POST when ready:

       fetch('https://your-endpoint.example/apply', {
         method: 'POST',
         body: new FormData(form),
         headers: { 'Accept': 'application/json' }
       })
         .then(function (res) {
           if (!res.ok) throw new Error('Submission failed');
           showSuccess(fullName, levelLabel, parentEmail);
         })
         .catch(function () {
           showMessage('error',
             '<i class="fa-solid fa-circle-exclamation"></i> ' +
             '<strong>Submission failed.</strong> Please try again or contact the school office.');
         })
         .finally(function () {
           if (submitBtn) {
             submitBtn.disabled = false;
             submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Submit Application';
           }
         });
       --------------------------------------------------------- */

    setTimeout(function () {
      var fullName = (firstName + ' ' + lastName).trim() || 'your child';

      showSuccess(fullName, levelLabel, parentEmail);

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Submit Application';
      }
    }, 900);
  }

  function showSuccess(fullName, levelLabel, email) {
    if (!msg) return;

    msg.innerHTML =
      '<i class="fa-solid fa-circle-check"></i> ' +
      '<strong>Application received!</strong> ' +
      'Thank you for applying to Katikamu SDA Secondary School.<br><br>' +
      'We have received the application for <strong>' + escapeHtml(fullName) + '</strong> ' +
      'for <strong>' + escapeHtml(levelLabel) + '</strong>.<br>' +
      'A confirmation has been sent to <strong>' + escapeHtml(email) + '</strong>.<br><br>' +
      'Our admissions team will be in touch within [X] working days.<br><br>' +
      '<strong>Next step:</strong> Please bring your supporting documents to the school office ' +
      'to complete registration. See <a href="requirements.html">Entry Requirements</a> for the full list.';

    msg.classList.remove('error');
    msg.classList.add('success');
    msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* =========================================================
     RESET
     ========================================================= */

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (!confirm('Clear the entire form? Any details you have entered will be lost.')) {
        return;
      }

      form.reset();
      clearSummary();
      submitAttempted = false;
      invalidFields.clear();

      form.querySelectorAll('.is-invalid').forEach(function (el) {
        el.classList.remove('is-invalid');
        el.removeAttribute('aria-invalid');
      });
      form.querySelectorAll('.field-error').forEach(function (el) {
        el.textContent = '';
        el.style.display = 'none';
      });
      form.querySelectorAll('.radio-option.is-invalid').forEach(function (el) {
        el.classList.remove('is-invalid');
      });

      updateConditionalBlocks();
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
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