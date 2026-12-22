/* لعبة الكلمات. لتغيير الكلمات عدّل WORDS فقط: o[0] هو الجواب الصحيح دائماً، والترتيب يُخلط عند العرض */
(function () {
  'use strict';
  var WORDS = [
    { fa: 'خوش', tr: 'khosh', o: ['جيّد', 'خائف', 'مريض'], n: 'تقولها كل يوم: «خوش ولد»، «خوش فكرة».' },
    { fa: 'میز', tr: 'miz', o: ['طاولة', 'ميزان', 'ميزة'], n: 'هو نفسه «الميز» في البيت العراقي.' },
    { fa: 'عکس', tr: 'aks', o: ['صورة', 'العكس', 'مرآة'], n: 'تبدو عربية، لكن الإيراني يقصد بها الصورة.' },
    { fa: 'خسته', tr: 'khasteh', o: ['متعب', 'خسيس', 'خاسر'], n: 'إذا سألوك «خسته‌ای؟» فهم يسألون إن كنت متعباً.' },
    { fa: 'ارز', tr: 'arz', o: ['عملة أجنبية', 'رز', 'أرض'], n: 'ستراها على محلات الصرافة. أما الرز فهو «برنج».' }
  ];
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.querySelector('[data-word-game]');
  if (!root) return;
  var link = root.getAttribute('data-link') || '#', i = 0, score = 0;
  root.innerHTML = '<div class="wg__in"><div><h2>كم كلمة فارسية تعرفها دون أن تدري؟</h2><p class="wg__lead">خمس كلمات قريبة من العربية ومن لهجتنا. بعضها صديق قديم، وبعضها يخدعك.</p><ul class="wg__pips" aria-hidden="true">' +
    WORDS.map(function () { return '<li></li>'; }).join('') + '</ul></div><div class="wg__stage"></div></div>';
  var stage = root.querySelector('.wg__stage'), pips = root.querySelectorAll('.wg__pips li');
  function shuffle(a) { a = a.slice(); for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
  function ask(focus) {
    var w = WORDS[i];
    pips.forEach(function (p, k) { p.classList.toggle('now', k === i); });
    stage.innerHTML = '<p class="wg__word"><b class="ink" lang="fa">' + w.fa + '</b><small>' + w.tr + '</small></p><div class="wg__opts" role="group" aria-label="ما معنى الكلمة؟">' +
      shuffle(w.o).map(function (o) { return '<button type="button" class="wg__opt">' + o + '</button>'; }).join('') + '</div><div class="wg__say" aria-live="polite"><p>ما معناها؟</p></div>';
    if (focus) stage.querySelector('.wg__opt').focus({ preventScroll: true });
  }
  function answer(b) {
    var w = WORDS[i], ok = b.textContent === w.o[0];
    if (ok) { score++; burst(); }
    stage.querySelectorAll('.wg__opt').forEach(function (x) {
      x.disabled = true;
      x.classList.add(x.textContent === w.o[0] ? 'is-ok' : x === b ? 'is-no' : 'is-off');
    });
    pips[i].className = ok ? 'ok' : 'no';
    var say = stage.querySelector('.wg__say');
    say.innerHTML = '<p>' + (ok ? 'صحيح. ' : 'معناها «' + w.o[0] + '». ') + w.n + '</p><button type="button" class="wg__b" data-next>' + (i < WORDS.length - 1 ? 'الكلمة التالية' : 'شاهد نتيجتك') + '</button>';
    say.querySelector('button').focus({ preventScroll: true });
  }
  function end() {
    var t = score === 5 ? 'أذنك جاهزة للفارسية قبل أن تبدأ.' : score >= 3 ? 'نصف الطريق في لهجتك أصلاً. الباقي يأتي بالدروس.' : 'الكلمات المتشابهة تخدع. لهذا نبدأ معك من الحرف الأول.';
    var msg = 'عرفت ' + score + ' من 5 كلمات فارسية. كم تعرف أنت؟ ' + location.origin + location.pathname + '#word-game';
    stage.innerHTML = '<div class="wg__end" tabindex="-1"><strong class="ink">' + score + ' من 5</strong><p>' + t + '</p><div class="wg__acts"><a class="wg__b" ' + (link.charAt(0) === '@' ? 'href="#" data-go="' + link.slice(1) + '"' : 'href="' + link + '"') + '>تعرّف على الدورة</a><a class="wg__b wg__b--line" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">تحدَّ صديقاً</a><button type="button" class="wg__b wg__b--line" data-again>العب ثانية</button></div></div>';
    stage.firstChild.focus({ preventScroll: true });
  }
  function burst() {
    if (calm || !stage.animate) return;
    for (var k = 0; k < 12; k++) (function (k) {
      var s = document.createElement('i'); s.className = 'wg__spark'; stage.appendChild(s);
      var a = k / 12 * Math.PI * 2, d = 110 + Math.random() * 90;
      s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d * .7 + 'px) rotate(120deg) scale(.2)', opacity: 0 }], { duration: 750, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = function () { s.remove(); };
    })(k);
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('wg__opt')) answer(b);
    else if (b.hasAttribute('data-next')) { i++; i < WORDS.length ? ask(true) : end(); }
    else if (b.hasAttribute('data-again')) { i = 0; score = 0; pips.forEach(function (p) { p.className = ''; }); ask(true); }
  });
  ask(false);
})();
