/* طبقة الحياة في صفحات الموقع: الكتابة بالحبر، الكلمة الحيّة، شريط العبارات، الباقات */
(function () {
  'use strict';
  var d = document, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PH = [['سلام', 'مرحباً'], ['خوش آمدید', 'أهلاً بك'], ['ممنون', 'شكراً'], ['ببخشید', 'عذراً'], ['چقدر می‌شود؟', 'بكم هذا؟'], ['لطفاً', 'من فضلك'], ['خسته نباشید', 'الله يقوّيك'], ['خداحافظ', 'مع السلامة']];
  function all(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }

  /* خط القراءة أسفل الهيدر */
  var hdr = d.querySelector('.site-header');
  if (hdr) {
    var bar = d.createElement('i'); bar.className = 'al-bar'; bar.setAttribute('aria-hidden', 'true'); hdr.appendChild(bar);
    var tick = false, read = function () { tick = false; var h = d.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--read', h > 0 ? Math.min(1, scrollY / h) : 0); };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(read); } }, { passive: true }); read();
  }

  /* الكلمة الحيّة */
  var live = d.querySelector('[data-live-word]');
  if (live) {
    var n = 0, paint = function () { live.innerHTML = '<b class="ink" lang="fa">' + PH[n][0] + '</b><span>' + PH[n][1] + '</span>'; };
    paint();
    if (!calm) setInterval(function () { if (d.hidden) return; n = (n + 1) % PH.length; paint(); }, 3400);
  }

  /* شريط العبارات */
  var rib = d.querySelector('[data-ribbon]');
  if (rib) {
    var one = PH.map(function (p) { return '<div class="al-ribbon__i"><b lang="fa">' + p[0] + '</b><span>' + p[1] + '</span></div>'; }).join('');
    rib.innerHTML = '<div class="al-ribbon__t">' + one + one + one + one + '</div>';
  }

  /* ضوء يتبع المؤشر */
  if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) all('.ac-field').forEach(function (c) {
    c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--px', e.clientX - r.left + 'px'); c.style.setProperty('--py', e.clientY - r.top + 'px'); });
    c.addEventListener('pointerleave', function () { c.style.removeProperty('--px'); c.style.removeProperty('--py'); });
  });

  /* مجالات الاهتمام */
  var tabs = all('.int-tab');
  if (tabs.length) {
    var desc = d.getElementById('intDesc'), top = d.getElementById('intTopics'), btn = d.getElementById('intBtn'), pan = d.getElementById('intPanel');
    var pick = function (t, f) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      pan.setAttribute('aria-labelledby', t.id);
      desc.textContent = t.dataset.desc; top.innerHTML = '';
      t.dataset.topics.split('|').forEach(function (x) { var li = d.createElement('li'); li.textContent = x; top.appendChild(li); });
      btn.textContent = 'سجّل باهتمام: ' + t.dataset.name; btn.setAttribute('data-interest', t.dataset.name);
      if (!calm) { desc.classList.remove('ink'); void desc.offsetWidth; desc.classList.add('ink'); }
      if (f) t.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) { var k = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (k) { e.preventDefault(); pick(tabs[(i + k + tabs.length) % tabs.length], true); } });
    });
  }

  /* الظهور عند التمرير */
  if (calm || !('IntersectionObserver' in window)) return;
  d.documentElement.classList.add('al');
  all('.section-title h2').forEach(function (x) { x.classList.add('al-ink'); });
  all('.ac-fig,.ac-course__media,.instructor-image-frame').forEach(function (x) { x.classList.add('al-open'); x.style.overflow = 'hidden'; });
  function count(el) {
    var to = +el.dataset.count, t0;
    requestAnimationFrame(function step(t) { t0 = t0 || t; var p = Math.min((t - t0) / 1100, 1), v = to * (.6 + .4 * (1 - Math.pow(1 - p, 3))); el.textContent = (Math.round(v / 1000) * 1000).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(step); });
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); var c = e.target.classList.contains('plan') && e.target.querySelector('[data-count]'); if (c) count(c); });
  }, { threshold: .25, rootMargin: '0px 0px -6% 0px' });
  /* العناصر المقصوصة لا تُرصد بنفسها في بعض المتصفحات، لذلك نرصد الحاوية */
  all('.section-title').forEach(function (s) { var h = s.querySelector('.al-ink'); if (!h) return; new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { h.classList.add('in'); o.disconnect(); } }, { threshold: .2 }).observe(s); });
  all('.al-open,.ac-steps,.plan').forEach(function (x) { io.observe(x); });
})();
