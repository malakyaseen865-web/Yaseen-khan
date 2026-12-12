/* ==========================================================================
   Yaseen Khan — Digital Marketer Portfolio
   Plain vanilla JavaScript: mobile menu, missing-image handling, contact form
   ========================================================================== */

(function () {
  'use strict';

  var WHATSAPP_NUMBER = '923139514957';
  var CONTACT_EMAIL = 'malakyaseen865@gmail.com';
  var OWNER_NAME = 'Yaseen Khan';

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    var toggle = document.getElementById('menu-toggle');
    var mobileNav = document.getElementById('mobile-nav');
    if (!toggle || !mobileNav) return;

    function setOpen(isOpen) {
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      mobileNav.classList.toggle('is-open', isOpen);
      mobileNav.hidden = !isOpen;
    }

    setOpen(false);

    toggle.addEventListener('click', function () {
      var currentlyOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!currentlyOpen);
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 860 && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Hide Missing Images Neatly (No Broken Image Icons)
     ------------------------------------------------------------------------ */
  function initImageFallbackHiding() {
    var managedImages = document.querySelectorAll('img[data-hide-on-error]');

    function hideImageSlot(img) {
      var frame = img.closest('[data-media-slot]') || img;
      var layoutParent = img.closest('[data-media-layout]');
      frame.hidden = true;
      frame.style.display = 'none';
      if (layoutParent) {
        layoutParent.classList.add('has-no-media');
      }
    }

    managedImages.forEach(function (img) {
      img.addEventListener('error', function () {
        hideImageSlot(img);
      });

      if (img.complete && img.naturalWidth === 0) {
        hideImageSlot(img);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Contact Form Validation & Direct WhatsApp / Email Launch
     ------------------------------------------------------------------------ */
  function openExternalLink(url, newTab) {
    var link = document.createElement('a');
    link.href = url;
    if (newTab) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var nameInput = document.getElementById('visitor-name');
    var serviceSelect = document.getElementById('visitor-service');
    var messageInput = document.getElementById('visitor-message');

    var nameError = document.getElementById('error-name');
    var serviceError = document.getElementById('error-service');
    var messageError = document.getElementById('error-message');
    var formStatus = document.getElementById('form-status');

    var whatsappBtn = document.getElementById('send-whatsapp-btn');
    var emailBtn = document.getElementById('send-email-btn');

    // Pre-select service if passed in URL query (?service=...)
    try {
      var params = new URLSearchParams(window.location.search);
      var preselected = params.get('service');
      if (preselected && serviceSelect) {
        Array.prototype.forEach.call(serviceSelect.options, function (opt) {
          if (opt.value.toLowerCase() === preselected.toLowerCase()) {
            serviceSelect.value = opt.value;
          }
        });
      }
    } catch (_err) {
      // Ignore query parsing errors in restricted environments
    }

    function setFieldError(inputEl, errorEl, message) {
      if (!inputEl || !errorEl) return;
      if (message) {
        inputEl.setAttribute('aria-invalid', 'true');
        errorEl.textContent = message;
      } else {
        inputEl.removeAttribute('aria-invalid');
        errorEl.textContent = '';
      }
    }

    function setStatus(message, isError) {
      if (!formStatus) return;
      formStatus.textContent = message;
      formStatus.classList.toggle('form-status--error', Boolean(isError));
    }

    function validateForm() {
      var nameVal = nameInput ? nameInput.value.trim() : '';
      var serviceVal = serviceSelect ? serviceSelect.value.trim() : '';
      var messageVal = messageInput ? messageInput.value.trim() : '';

      var firstInvalid = null;

      if (!nameVal) {
        setFieldError(nameInput, nameError, 'Please enter your name.');
        firstInvalid = firstInvalid || nameInput;
      } else {
        setFieldError(nameInput, nameError, '');
      }

      if (!serviceVal) {
        setFieldError(serviceSelect, serviceError, 'Please select a service.');
        firstInvalid = firstInvalid || serviceSelect;
      } else {
        setFieldError(serviceSelect, serviceError, '');
      }

      if (!messageVal) {
        setFieldError(messageInput, messageError, 'Please enter a short message about what you need.');
        firstInvalid = firstInvalid || messageInput;
      } else {
        setFieldError(messageInput, messageError, '');
      }

      if (firstInvalid) {
        setStatus('Please complete the highlighted fields before continuing.', true);
        firstInvalid.focus();
        return null;
      }

      setStatus('', false);
      return {
        name: nameVal,
        service: serviceVal,
        message: messageVal
      };
    }

    if (nameInput) {
      nameInput.addEventListener('input', function () {
        if (nameInput.value.trim()) setFieldError(nameInput, nameError, '');
      });
    }

    if (serviceSelect) {
      serviceSelect.addEventListener('change', function () {
        if (serviceSelect.value.trim()) setFieldError(serviceSelect, serviceError, '');
      });
    }

    if (messageInput) {
      messageInput.addEventListener('input', function () {
        if (messageInput.value.trim()) setFieldError(messageInput, messageError, '');
      });
    }

    function handleWhatsApp() {
      var data = validateForm();
      if (!data) return;

      var text =
        'Hello ' + OWNER_NAME + ',\n\n' +
        'Name: ' + data.name + '\n' +
        'Service: ' + data.service + '\n' +
        'Message: ' + data.message;

      var whatsappUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
      setStatus('Opening WhatsApp with your details filled in. Please send the message inside WhatsApp.', false);
      openExternalLink(whatsappUrl, true);
    }

    function handleEmail() {
      var data = validateForm();
      if (!data) return;

      var subject = 'Service Inquiry: ' + data.service + ' - ' + data.name;
      var body =
        'Hello ' + OWNER_NAME + ',\n\n' +
        'Name: ' + data.name + '\n' +
        'Service: ' + data.service + '\n\n' +
        'Message:\n' + data.message;

      var mailtoUrl =
        'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      setStatus('Opening your email app with your message prefilled. Please review and send it from your email client.', false);
      openExternalLink(mailtoUrl, false);
    }

    if (whatsappBtn) {
      whatsappBtn.addEventListener('click', handleWhatsApp);
    }

    if (emailBtn) {
      emailBtn.addEventListener('click', handleEmail);
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      handleWhatsApp();
    });
  }

  /* ------------------------------------------------------------------------
     4. Footer Year Sync
     ------------------------------------------------------------------------ */
  function initCurrentYear() {
    var yearEls = document.querySelectorAll('[data-current-year]');
    var currentYear = String(new Date().getFullYear());
    yearEls.forEach(function (el) {
      el.textContent = currentYear;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initImageFallbackHiding();
    initContactForm();
    initCurrentYear();
  });
})();
