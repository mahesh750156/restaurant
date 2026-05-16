(function () {
  'use strict';

  /* Show all content immediately — prevents blank page if animations fail */
  document.querySelectorAll('.reveal').forEach(function (el) {
    el.classList.add('in-view');
  });

  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const bookingForm = document.getElementById('bookingForm');
  const formSuccess = document.getElementById('formSuccess');
  const dateInput = document.getElementById('date');

  if (dateInput) {
    dateInput.setAttribute('min', new Date().toISOString().split('T')[0]);
  }

  function handleScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 50);
    updateActiveNav();
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  function closeMobileMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      closeMobileMenu();

      const headerHeight = header ? header.offsetHeight : 72;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  const sections = document.querySelectorAll('section[id]');

  function updateActiveNav() {
    if (!header) return;
    const scrollPos = window.scrollY + header.offsetHeight + 100;

    sections.forEach(function (section) {
      const id = section.getAttribute('id');
      const top = section.offsetTop;
      const height = section.offsetHeight;

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }

  /* Optional scroll animations — only after content is already visible */
  const revealElements = document.querySelectorAll('.reveal');

  function enableScrollAnimations() {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
      );

      revealElements.forEach(function (el) {
        el.classList.add('is-animated');
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.classList.add('in-view');
        } else {
          observer.observe(el);
        }
      });
    } else {
      revealElements.forEach(function (el) {
        el.classList.add('in-view');
      });
    }
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealElements.forEach(function (el) {
      el.classList.add('in-view');
    });
  } else {
    requestAnimationFrame(enableScrollAnimations);
  }

  /* Image fallbacks */
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    img.addEventListener('load', function () {
      img.classList.add('is-loaded');
    });

    if (img.complete && img.naturalWidth > 0) {
      img.classList.add('is-loaded');
    }

    img.addEventListener('error', function onError() {
      const fallback = img.getAttribute('data-fallback');
      if (fallback && img.src !== fallback) {
        img.src = fallback;
        return;
      }
      img.removeEventListener('error', onError);
    });
  });

  if (bookingForm) {
    const validators = {
      name: function (value) {
        if (!value.trim()) return 'Please enter your name.';
        if (value.trim().length < 2) return 'Name must be at least 2 characters.';
        return '';
      },
      phone: function (value) {
        if (!value.trim()) return 'Please enter your phone number.';
        const cleaned = value.replace(/[\s\-()]/g, '');
        if (!/^(\+91)?[6-9]\d{9}$/.test(cleaned) && !/^\+?\d{10,15}$/.test(cleaned)) {
          return 'Please enter a valid phone number.';
        }
        return '';
      },
      email: function (value) {
        if (!value.trim()) return '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address.';
        return '';
      },
      date: function (value) {
        if (!value) return 'Please select a date.';
        const selected = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selected < today) return 'Please select a future date.';
        return '';
      },
      time: function (value) {
        if (!value) return 'Please select a time.';
        return '';
      },
      guests: function (value) {
        if (!value) return 'Please select number of guests.';
        return '';
      }
    };

    function showError(fieldId, message) {
      const input = document.getElementById(fieldId);
      const errorEl = document.getElementById(fieldId + 'Error');
      if (input) input.classList.toggle('error', !!message);
      if (errorEl) errorEl.textContent = message;
    }

    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();

      ['name', 'phone', 'email', 'date', 'time', 'guests'].forEach(function (f) {
        showError(f, '');
      });

      let isValid = true;
      Object.keys(validators).forEach(function (field) {
        const input = document.getElementById(field);
        if (!input) return;
        const error = validators[field](input.value);
        if (error) {
          showError(field, error);
          isValid = false;
        }
      });

      if (!isValid) {
        const firstError = bookingForm.querySelector('.error');
        if (firstError) firstError.focus();
        return;
      }

      if (formSuccess) {
        formSuccess.hidden = false;
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      bookingForm.reset();

      setTimeout(function () {
        if (formSuccess) formSuccess.hidden = true;
        if (submitBtn) submitBtn.disabled = false;
      }, 8000);
    });

    ['name', 'phone', 'email', 'date', 'time', 'guests'].forEach(function (field) {
      const input = document.getElementById(field);
      if (input) {
        input.addEventListener('input', function () {
          showError(field, '');
        });
      }
    });
  }

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 768) closeMobileMenu();
  });
})();
