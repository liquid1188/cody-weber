(function () {
  var bar = document.querySelector('.bar');
  var onScroll = function () { bar.classList.toggle('is-solid', window.scrollY > 40); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  var btn = document.querySelector('.menu-btn');
  btn.addEventListener('click', function () {
    var open = bar.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // desktop toggle
  var dt = document.querySelector('.desk-toggle');
  var isDesk = false; try { isDesk = localStorage.getItem('cw-desktop') === '1'; } catch (e) {}
  if (isDesk) { document.documentElement.classList.add('is-desktop'); dt.textContent = 'View mobile version'; }
  dt.addEventListener('click', function () {
    try { localStorage.setItem('cw-desktop', isDesk ? '0' : '1'); } catch (e) {}
    location.reload();
  });

  // spotlight follows pointer on the hero
  var stage = document.querySelector('[data-spot]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (stage && !reduce) {
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      stage.style.setProperty('--sx', ((e.clientX - r.left) / r.width * 100) + '%');
      stage.style.setProperty('--sy', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  }

  // reveal
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en, i) { if (en.isIntersecting) { setTimeout(function () { en.target.classList.add('is-in'); }, i * 90); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('is-in'); }); }

  // schedule filters
  document.querySelectorAll('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      document.querySelectorAll('.chip').forEach(function (x) { x.classList.remove('is-on'); });
      c.classList.add('is-on');
      var f = c.dataset.filter;
      document.querySelectorAll('[data-filterable] .bill-row').forEach(function (row) {
        row.classList.toggle('is-hidden', f !== 'all' && row.dataset.kind !== f);
      });
    });
  });

  // repertoire tabs (with #hash support)
  var tabs = document.querySelectorAll('[role="tab"]');
  function show(id) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('aria-controls') === id;
      t.setAttribute('aria-selected', on);
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.getAttribute('aria-controls')); history.replaceState(null, '', '#' + t.getAttribute('aria-controls')); }); });
  if (tabs.length && location.hash && document.getElementById(location.hash.slice(1))) show(location.hash.slice(1));

  // audio tracks
  var audio = new Audio(), current = null;
  document.querySelectorAll('.track-play').forEach(function (b) {
    b.addEventListener('click', function () {
      if (current === b && !audio.paused) { audio.pause(); b.classList.remove('is-playing'); return; }
      if (current) current.classList.remove('is-playing');
      if (current !== b) audio.src = b.dataset.src;
      current = b; audio.play(); b.classList.add('is-playing');
    });
  });
  audio.addEventListener('timeupdate', function () {
    if (!current || !audio.duration) return;
    current.parentElement.querySelector('.track-bar span').style.width = (audio.currentTime / audio.duration * 100) + '%';
  });

  // contact form
  var form = document.querySelector('.form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = form.querySelector('.form-msg');
    if (form.dataset.key.indexOf('REPLACE') === 0) { msg.textContent = 'The form will start sending once the site goes live.'; return; }
    msg.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new FormData(form) })
      .then(function (r) { return r.json(); })
      .then(function (d) { msg.textContent = d.success ? 'Thank you. Your message was sent.' : 'Something went wrong. Please try again.'; if (d.success) form.reset(); })
      .catch(function () { msg.textContent = 'Something went wrong. Please try again.'; });
  });
})();
