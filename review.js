/* Brings back the items a student missed on an end-of-level test.

   When a test is checked, every question she got wrong is kept for her in this browser,
   under her own name, and the next time the test opens those items come first. Each one
   leaves the list as soon as she answers it right. Nothing here touches her progress,
   stars or homework record: the test score is recorded by the lesson itself, as always. */
(function () {
  'use strict';

  function session() {
    try { return JSON.parse(localStorage.getItem('el.session') || 'null'); } catch (e) { return null; }
  }
  function who() {
    var s = session();
    return (s && (s.studentId || s.name)) || 'guest';
  }
  function key(test) { return 'el.missed.' + who() + '.' + test; }
  function load(test) {
    try {
      var v = JSON.parse(localStorage.getItem(key(test)) || '[]');
      return Object.prototype.toString.call(v) === '[object Array]' ? v : [];
    } catch (e) { return []; }
  }
  function save(test, list) {
    try { localStorage.setItem(key(test), JSON.stringify(list)); } catch (e) {}
  }

  function norm(s) {
    return String(s || '').toLowerCase().replace(/\u2019/g, "'").replace(/[.!?,]/g, '').replace(/\s+/g, ' ').trim();
  }

  /* what she got wrong, read from the marking the lesson itself put on the page */
  function collect(hw) {
    var out = [];
    [].slice.call(hw.querySelectorAll('[data-q]')).forEach(function (b) {
      if (!b.querySelector('.opts button.no')) return;
      var stem = b.querySelector('.stem');
      var opts = [].slice.call(b.querySelectorAll('.opts button')).map(function (o) {
        return (o.textContent || '').replace(/\s+/g, ' ').trim();
      });
      out.push({
        q: stem ? (stem.textContent || '').replace(/\s+/g, ' ').trim() : '',
        a: (b.getAttribute('data-answer') || '').trim(),
        opts: opts
      });
    });
    return out;
  }

  window.REVIEW = {
    remember: function (test, hw) {
      var missed = collect(hw);
      if (!missed.length) return 0;
      var kept = {}, list = load(test);
      list.forEach(function (it) { kept[it.q] = it; });
      missed.forEach(function (it) { kept[it.q] = it; });
      var out = [];
      Object.keys(kept).forEach(function (k) { if (k) out.push(kept[k]); });
      save(test, out);
      return out.length;
    },
    count: function (test) { return load(test).length; },
    render: function (test, host) {
      if (!host) return;
      var list = load(test);
      host.innerHTML = '';
      if (!list.length) return;

      var head = document.createElement('p');
      head.className = 'partnote';
      head.textContent = 'You have ' + list.length + ' thing' + (list.length === 1 ? '' : 's') +
        ' to practise from last time. Get one right and it goes away.';
      host.appendChild(head);

      list.forEach(function (it) {
        var box = document.createElement('div');
        box.className = 'qblock';
        box.style.cssText = 'margin:12px 0';

        var stem = document.createElement('p');
        stem.className = 'stem';
        stem.textContent = it.q;
        box.appendChild(stem);

        var opts = document.createElement('div');
        opts.className = 'opts';
        (it.opts && it.opts.length ? it.opts : [it.a]).forEach(function (label) {
          var b = document.createElement('button');
          b.type = 'button';
          b.textContent = label;
          b.addEventListener('click', function () {
            var ok = norm(label) === norm(it.a);
            if (ok) {
              b.classList.add('ok');
              [].slice.call(opts.querySelectorAll('button')).forEach(function (o) { o.disabled = true; });
              var rest = load(test).filter(function (x) { return x.q !== it.q; });
              save(test, rest);
              setTimeout(function () { box.style.opacity = '0.45'; }, 400);
            } else {
              b.classList.add('no');
            }
          });
          opts.appendChild(b);
        });
        box.appendChild(opts);
        host.appendChild(box);
      });
    }
  };
})();
