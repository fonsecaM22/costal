(function () {
  var root = document.getElementById('reviews');
  if (!root) return;
  var stage = root.querySelector('.reviews__stage');
  var dotsEl = root.querySelector('.reviews__dots');
  var summary = root.querySelector('.reviews__summary');
  var link = root.querySelector('.reviews__link');
  var INTERVAL = 6000;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slides = [], dots = [], index = 0, timer = null, paused = false;

  function stars(n) {
    var s = '';
    for (var i = 0; i < n; i++) s += '\u2605';
    return s;
  }

  function build(data) {
    var list = (data && data.reviews) || [];
    if (!list.length) return;
    stage.textContent = '';
    dotsEl.textContent = '';
    list.forEach(function (r, i) {
      var fig = document.createElement('figure');
      fig.className = 'reviews__slide' + (i === 0 ? ' is-active' : '');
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
      bq.textContent = '\u201C' + r.text + '\u201D';
      var cap = document.createElement('figcaption');
      cap.textContent = r.name + ' on ' + r.source;
      fig.appendChild(bq);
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
    if (slides.length > 1 && !reduce) start();
  }

  function show(i) {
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
    timer = setInterval(function () { if (!paused) show(index + 1); }, INTERVAL);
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
