(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Año dinámico en el footer ---------- */
  var yearEl = document.getElementById('footerYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Navbar: sombra al hacer scroll ---------- */
  var navbar = document.getElementById('siteNavbar');
  if (navbar) {
    var onScrollNavbar = function () {
      navbar.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    onScrollNavbar();
    window.addEventListener('scroll', onScrollNavbar, { passive: true });
  }

  /* ---------- Navbar: resaltar enlace activo según la sección visible ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main [id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link-custom'));

  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.getAttribute('id');
        navLinks.forEach(function (link) {
          var isMatch = link.getAttribute('href') === '#' + id;
          link.classList.toggle('active', isMatch);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  /* ---------- Animación de aparición al hacer scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  revealEls.forEach(function (el) {
    var delay = el.getAttribute('data-reveal-delay');
    if (delay) el.style.setProperty('--reveal-delay', delay + 'ms');
  });

  if (revealEls.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Carrusel del hero: pausar autoplay si el usuario prefiere menos movimiento ---------- */
  var heroCarouselEl = document.getElementById('heroCarousel');
  if (heroCarouselEl && window.bootstrap) {
    var heroCarousel = window.bootstrap.Carousel.getOrCreateInstance(heroCarouselEl, {
      ride: prefersReducedMotion ? false : 'carousel',
      pause: 'hover'
    });
    if (prefersReducedMotion) {
      heroCarousel.pause();
    }
  }

  /* ---------- Carrusel de servicios (scroll horizontal con flechas) ---------- */
  var servicesTrack = document.getElementById('servicesCarousel');
  var servicesPrev = document.getElementById('servicesPrev');
  var servicesNext = document.getElementById('servicesNext');

  if (servicesTrack && servicesPrev && servicesNext) {
    var scrollByCard = function (direction) {
      var card = servicesTrack.querySelector('.service-card');
      var gap = 24; /* 1.5rem */
      var amount = card ? card.getBoundingClientRect().width + gap : 300;
      servicesTrack.scrollBy({ left: direction * amount, behavior: 'smooth' });
    };

    servicesPrev.addEventListener('click', function () { scrollByCard(-1); });
    servicesNext.addEventListener('click', function () { scrollByCard(1); });
  }

  /* ---------- Formulario de contacto: validación Bootstrap + confirmación simulada ---------- */
  var leadForm = document.getElementById('leadForm');
  var leadFormSuccess = document.getElementById('leadFormSuccess');

  if (leadForm) {
    leadForm.addEventListener('submit', function (event) {
      event.preventDefault();
      event.stopPropagation();

      if (!leadForm.checkValidity()) {
        leadForm.classList.add('was-validated');
        var firstInvalid = leadForm.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      leadForm.classList.add('was-validated');

      /* No hay backend todavía: se simula el envío y se muestra confirmación. */
      if (leadFormSuccess) {
        leadFormSuccess.classList.remove('d-none');
        leadFormSuccess.setAttribute('tabindex', '-1');
        leadFormSuccess.focus();
      }

      leadForm.reset();
      leadForm.classList.remove('was-validated');
    });
  }

  /* ---------- Cerrar el menú móvil al navegar a un enlace interno ---------- */
  var siteMenuEl = document.getElementById('siteNav');
  if (siteMenuEl && window.bootstrap) {
    siteMenuEl.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () {
        var instance = window.bootstrap.Offcanvas.getInstance(siteMenuEl);
        if (instance) instance.hide();
      });
    });
  }

})();
