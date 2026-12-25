/* Облако слов на главной: слово под курсором увеличивается на тёмной плашке. */
(function () {
  var svg = document.querySelector('.wc');
  if (!svg) return;
  var SPEED = 110;        // скорость появления, мс
  var MIN_HEIGHT = 34;    // до какой высоты увеличивать мелкие слова
  var GROW = 1.06;        // увеличение крупных слов
  var NS = 'http://www.w3.org/2000/svg';
  var W = svg.viewBox.baseVal.width, H = svg.viewBox.baseVal.height;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var current = null;

  function make(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }

  var words = Array.prototype.map.call(svg.querySelectorAll('.wc-w'), function (el) {
    var b = el.getBBox(), m = el.transform.baseVal.consolidate().matrix;
    return { el: el, x: m.e + b.x * m.a, y: m.f + (b.y + b.height) * m.d, w: b.width * m.a, h: -b.height * m.d,
      m: m, bx: b.x + b.width / 2, by: b.y + b.height / 2 };
  });
  var hits = make('g', { fill: 'transparent' }, svg);
  var tip = make('g', { 'pointer-events': 'none' }, svg);

  function hide() { current = null; tip.textContent = ''; }

  function show(o) {
    if (current === o) return;
    current = o;
    tip.textContent = '';
    var px = 14, py = 10;
    var k = Math.min(Math.max(GROW, MIN_HEIGHT / o.h), (W - 2 * px) / o.w);
    var bw = o.w * k + 2 * px, bh = o.h * k + 2 * py;
    var cx = Math.min(W - bw / 2, Math.max(bw / 2, o.x + o.w / 2));   // не выходит за край облака
    var cy = Math.min(H - bh / 2, Math.max(bh / 2, o.y + o.h / 2));
    var pop = make('g', {}, make('g', { transform: 'translate(' + cx + ' ' + cy + ')' }, tip));
    make('rect', { x: -bw / 2, y: -bh / 2, width: bw, height: bh, rx: 8, fill: '#323232', 'fill-opacity': 0.88 }, pop);
    var copy = o.el.cloneNode(true);
    copy.removeAttribute('class');
    copy.setAttribute('fill', '#fff');
    copy.setAttribute('transform', 'scale(' + k * o.m.a + ' ' + k * o.m.d + ') translate(' + -o.bx + ' ' + -o.by + ')');
    pop.appendChild(copy);
    if (!still && pop.animate) {
      pop.animate([{ transform: 'scale(' + Math.max(0.6, 1 / k) + ')', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: SPEED, easing: 'ease-out' });
    }
  }

  words.sort(function (a, b) { return b.h - a.h; }).forEach(function (o) {   // мелкие слова сверху
    var r = make('rect', { x: o.x - 2, y: o.y - 2, width: o.w + 4, height: o.h + 4 }, hits);
    r.addEventListener('pointerenter', function () { show(o); });
    r.addEventListener('pointerdown', function () { show(o); });
    r.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
  });
  document.addEventListener('pointerdown', function (e) { if (!hits.contains(e.target)) hide(); });
})();
