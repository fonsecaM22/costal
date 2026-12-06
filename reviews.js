(function () {
  var root = document.getElementById('reviews');
  if (!root) return;
  var stage = root.querySelector('.reviews__stage');
  var dotsEl = root.querySelector('.reviews__dots');
  var summary = root.querySelector('.reviews__summary');
  var link = root.querySelector('.reviews__link');
  var yelpLink = root.querySelector('.reviews__link--yelp');
  var INTERVAL = 6000;
  var LONG = 400;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slides = [], dots = [], index = 0, timer = null, paused = false, expanded = false;

  function stars(n) {
    var s = '';
    for (var i = 0; i < n; i++) s += '\u2605';
    return s;
  }

  function collapse() {
    slides.forEach(function (fig) {
      if (!fig.classList.contains('is-expanded')) return;
      fig.classList.remove('is-expanded');
      var btn = fig.querySelector('.reviews__more');
      if (btn) {
        btn.setAttribute('aria-expanded', 'false');
        btn.textContent = 'Read more';
      }
    });
    expanded = false;
  }

  function toggleMore(fig, btn) {
    var open = !fig.classList.contains('is-expanded');
    collapse();
    if (open) {
      fig.classList.add('is-expanded');
      btn.setAttribute('aria-expanded', 'true');
      btn.textContent = 'Read less';
      expanded = true;
    }
  }

  function build(data) {
    var list = (data && data.reviews) || [];
    if (!list.length) return;
    stage.textContent = '';
    dotsEl.textContent = '';
    list.forEach(function (r, i) {
      var fig = document.createElement('figure');
      var long = (r.text || '').length > LONG;
      fig.className = 'reviews__slide' + (i === 0 ? ' is-active' : '') + (long ? ' is-long' : '');
      if (i !== 0) fig.setAttribute('aria-hidden', 'true');
      if (r.rating) {
        var st = document.createElement('div');
        st.className = 'reviews__stars';
        st.setAttribute('role', 'img');
        st.setAttribute('aria-label', r.rating + ' out of 5 stars');
        st.textContent = stars(r.rating);
        fig.appendChild(st);
      }
      var bq = document.createElement('blockquote');
      bq.className = 'reviews__quote';
      if (long) bq.id = 'review-quote-' + i;
      bq.textContent = '\u201C' + r.text + '\u201D';
      fig.appendChild(bq);
      if (long) {
        var more = document.createElement('button');
        more.type = 'button';
        more.className = 'reviews__more';
        more.setAttribute('aria-expanded', 'false');
        more.setAttribute('aria-controls', bq.id);
        more.textContent = 'Read more';
        more.addEventListener('click', function (e) {
          e.stopPropagation();
          toggleMore(fig, more);
        });
        fig.appendChild(more);
      }
      var cap = document.createElement('figcaption');
      cap.textContent = r.name + ' on ' + r.source;
      fig.appendChild(cap);
      stage.appendChild(fig);
      slides.push(fig);

      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'reviews__dot' + (i === 0 ? ' is-active' : '');
      d.setAttribute('aria-label', 'Show review ' + (i + 1) + ' of ' + list.length);
      d.addEventListener('click', function () { show(i); restart(); });
      dotsEl.appendChild(d);
      dots.push(d);
    });
    if (data.google) {
      if (summary && data.google.rating && data.google.count) {
        summary.textContent = '\u2605 ' + data.google.rating + ' stars on Google from ' + data.google.count + ' reviews';
      }
      if (link && data.google.url) link.href = data.google.url;
    }
    if (yelpLink && data.yelp && data.yelp.url) yelpLink.href = data.yelp.url;
    if (slides.length > 1 && !reduce) start();
  }

  function show(i) {
    collapse();
    slides[index].classList.remove('is-active');
    slides[index].setAttribute('aria-hidden', 'true');
    dots[index].classList.remove('is-active');
    index = (i + slides.length) % slides.length;
    slides[index].classList.add('is-active');
    slides[index].removeAttribute('aria-hidden');
    dots[index].classList.add('is-active');
  }

  function start() {
    stop();
    timer = setInterval(function () { if (!paused && !expanded) show(index + 1); }, INTERVAL);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function restart() { if (slides.length > 1 && !reduce) start(); }

  root.addEventListener('mouseenter', function () { paused = true; });
  root.addEventListener('mouseleave', function () { paused = false; });
  root.addEventListener('focusin', function () { paused = true; });
  root.addEventListener('focusout', function () { paused = false; });
  root.addEventListener('touchstart', function () { paused = true; }, { passive: true });
  root.addEventListener('touchend', function () { setTimeout(function () { paused = false; }, 8000); }, { passive: true });
  document.addEventListener('visibilitychange', function () { paused = document.hidden; });

  fetch('reviews.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(build)
    .catch(function () {});
})();
