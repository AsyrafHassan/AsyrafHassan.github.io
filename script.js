// Small enhancements. The page still shows all content without JavaScript.
(function () {
  var $ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hide photos that are missing so the placeholder shows
  $('.portrait img, .preview img').forEach(function (img) {
    var hide = function () { img.style.display = 'none'; };
    if (img.complete && !img.naturalWidth) hide();
    img.addEventListener('error', hide);
  });

  // Background video: pause button, and stay still for reduced motion
  var video = document.querySelector('.hero-video');
  var vbtn = document.querySelector('.video-toggle');
  if (calm) { video.removeAttribute('autoplay'); video.pause(); }
  vbtn.hidden = false;
  function vlabel() { vbtn.textContent = video.paused ? 'Play video' : 'Pause video'; }
  video.addEventListener('play', vlabel);
  video.addEventListener('pause', vlabel);
  vbtn.addEventListener('click', function () {
    if (video.paused) video.play(); else video.pause();
  });
  vlabel();

  // Reading progress bar and active menu item
  var links = $('.nav-links a');
  function onScroll() {
    var max = root.scrollHeight - innerHeight;
    root.style.setProperty('--p', max > 0 ? scrollY / max : 0);
    var current = 'home';
    $('main section[id]').forEach(function (s) {
      if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id;
    });
    links.forEach(function (a) { a.classList.toggle('active', a.hash === '#' + current); });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Cursor glow and card spotlight
  var glow = document.querySelector('.cursor-glow');
  if (!calm && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', function (e) {
      glow.style.setProperty('--x', e.clientX + 'px');
      glow.style.setProperty('--y', e.clientY + 'px');
      var card = e.target.closest && e.target.closest('.card');
      if (card) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - r.left + 'px');
        card.style.setProperty('--my', e.clientY - r.top + 'px');
      }
    });
  }

  // Blur-in reveal and number count-up
  if (!calm && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        el.classList.add('in');
        // remove afterwards so hover effects work normally
        setTimeout(function () { el.classList.remove('reveal', 'in'); }, 900);
        var num = el.querySelector('[data-count]');
        if (num) {
          var end = +num.dataset.count, start = performance.now();
          (function tick(now) {
            var t = Math.min((now - start) / 900, 1);
            num.textContent = Math.max(0, Math.round(end * t));
            if (t < 1) requestAnimationFrame(tick);
          })(start);
        }
      });
    }, { threshold: 0.08 });
    $('.section:not(.hero) h2, .section:not(.hero) .lead, .card, .sources-list li, .about-text > p, .portrait').forEach(function (el) {
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  // Work filters
  var filters = document.querySelector('.filters');
  filters.hidden = false;
  filters.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    $('.filters button').forEach(function (b) { b.setAttribute('aria-pressed', b === btn); });
    $('.project').forEach(function (p) {
      p.classList.remove('reveal');
      p.hidden = btn.dataset.filter !== 'all' && p.textContent.indexOf(btn.dataset.filter) === -1;
    });
  });

  // Reflections: open the one you link to, open all, and open all when printing
  var items = $('details.reflection');
  var toggle = document.querySelector('.toggle-all');
  function label() {
    toggle.textContent = items.every(function (d) { return d.open; }) ? 'Close all reflections' : 'Open all reflections';
  }
  toggle.hidden = false;
  toggle.addEventListener('click', function () {
    var open = !items.every(function (d) { return d.open; });
    items.forEach(function (d) { d.open = open; });
  });
  items.forEach(function (d) { d.addEventListener('toggle', label); });
  function openTarget(hash) {
    var el = hash && document.getElementById(hash.slice(1));
    if (el && el.tagName === 'DETAILS') el.open = true;
    // a filtered-out project should reappear when linked to
    if (el && el.hidden) document.querySelector('[data-filter="all"]').click();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (a) openTarget(a.hash);
  });
  addEventListener('hashchange', function () { openTarget(location.hash); });
  openTarget(location.hash);
  addEventListener('beforeprint', function () { items.forEach(function (d) { d.open = true; }); });
})();
