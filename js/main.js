(function () {
  var NAV_ICONS = {"Menu": "<path d=\"M4 5h16\"/><path d=\"M4 12h16\"/><path d=\"M4 19h16\"/>", "X": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>"};
  function svg(inner) {
    return '<svg class="lucide" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Mobile navigation
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    function setOpen(open) {
      nav.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      toggle.innerHTML = svg(open ? NAV_ICONS.X : NAV_ICONS.Menu);
    }
    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('nav-open'));
    });
    nav.querySelectorAll('a:not(.mobile-call)').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });
  }

  // Scroll reveal
  var reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { observer.observe(el); });
  }

  // Before / after sliders
  document.querySelectorAll('.comparison').forEach(function (box) {
    var range = box.querySelector('.comparison-range');
    var before = box.querySelector('.comparison-before');
    var divider = box.querySelector('.comparison-divider');
    if (!range) return;
    range.addEventListener('input', function () {
      var position = Number(range.value);
      before.style.clipPath = 'inset(0 ' + (100 - position) + '% 0 0)';
      divider.style.left = position + '%';
    });
  });
})();
