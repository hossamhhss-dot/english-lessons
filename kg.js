/* Mrs Asmaa — KG lesson engine (v1). One file for all 36 KG lessons.
   A lesson page declares window.KG = {...} and loads kg.css + kg.js; everything else
   (steps, cards, games, speech, homework record) is built here, so the KG lessons
   never share code or look with the other 105 lessons. */
(function () {
  'use strict';
  var K = window.KG;
  if (!K) return;

  /* a colour scheme per KG group: one family of shades, cheerful and high contrast */
  var COLS = {
    'kg-a': ['#3B5BFF', '#4F6BFF', '#2F4FE0', '#5C7BFF', '#3A57F0', '#2A46CC'],
    'kg-b': ['#E0457B', '#F0872A', '#E8C21A', '#2FA85A', '#2E7BE0', '#7A4BE0'],
    'kg-c': ['#1F9E5A', '#2FB56A', '#187A45', '#37C77A', '#145C34', '#28A05C'],
    'kg-d': ['#E8761F', '#F09A2E', '#D45E12', '#F2B33D', '#C24F0E', '#E8883A'],
    'kg-e': ['#E2653F', '#EE8560', '#C94E2C', '#F09A78', '#B84325', '#E2704C'],
    'kg-f': ['#1B8FD6', '#2AA3E8', '#1373AE', '#3FB6F2', '#0F5F92', '#2496D8'],
    'kg-g': ['#7A4BE0', '#8F63EA', '#6538C4', '#A47DF2', '#5430A8', '#8055E4'],
    'kg-h': ['#4A6C8F', '#5A80A6', '#3B5775', '#6E93B8', '#2F4860', '#52779B']
  };

  function h(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function norm(s) {
    return (s || '').toLowerCase().replace(/\u2019/g, "'").replace(/[.!?,]/g, '').replace(/\s+/g, ' ').trim();
  }
  function badge(w) { var t = String(w || '').trim(); return t ? t.charAt(0).toUpperCase() : '?'; }

  /* ---------- sound: tones and the browser's own voice, no files ---------- */
  var AC = null;
  function tone(freq, ms, type, when) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.value = 0.001;
      o.connect(g); g.connect(AC.destination);
      var t0 = AC.currentTime + (when || 0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000);
      o.start(t0); o.stop(t0 + ms / 1000 + 0.02);
    } catch (e) {}
  }
  function ding() { tone(1040, 90, 'sine'); }
  function yay() { tone(660, 120, 'triangle', 0); tone(880, 160, 'triangle', 0.12); }
  function oops() { tone(300, 150, 'sine', 0); }
  function speak(text) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = 'en-GB';
      u.rate = 0.8;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  var cols = COLS[K.group] || COLS['kg-a'];
  var cards = K.cards || [];
  var words = K.words && K.words.length ? K.words : cards;
  var STEPS = [
    ['cards', '\ud83d\udd24', 'Cards'],
    ['listen', '\ud83d\udc42', 'Listen'],
    ['match', '\ud83e\udde9', 'Match'],
    ['tap', '\ud83d\udc46', 'Tap it'],
    ['hunt', '\ud83c\udfaf', 'Sound hunt'],
    ['pick', '\ud83c\udccf', 'Which one?'],
    ['done', '\u2b50', 'Well done']
  ];

  /* ---------- markup ---------- */
  function cardHtml(it, i) {
    var c = cols[i % cols.length];
    var L = (K.cardLetters && K.cardLetters[i]) || badge(it[1]);
    return '<button class="kgcard" data-say="' + h(it[1]) + '" style="--c:' + c + '">' +
      '<span class="kgbadge">' + h(L) + '</span>' +
      '<span class="pic">' + it[0] + '</span>' +
      '<span class="w">' + h(it[1]) + '</span>' +
      '<span class="m">' + h(it[2]) + '</span></button>';
  }

  function quizHtml(q, extra) {
    var opts = q[2].map(function (o) { return '<button>' + o + '</button>'; }).join('');
    return '<div class="qblock" ' + extra + ' data-answer="' + h(q[1]) + '">' +
      '<p class="stem"><button class="kgsay" data-say="' + h(q[0]) + '">\ud83d\udd0a</button></p>' +
      '<div class="opts">' + opts + '</div>' +
      '<button class="check" data-check>\u2713</button>' +
      '<p class="result" data-result></p></div>';
  }

  function hwHtml(q) {
    var opts = q[2].map(function (o) { return '<button>' + o + '</button>'; }).join('');
    return '<div class="qblock" data-q="' + h(q[0]) + '" data-answer="' + h(q[1]) + '">' +
      '<p class="stem"><button class="kgsay" data-say="' + h(q[0]) + '">\ud83d\udd0a</button></p>' +
      '<div class="opts">' + opts + '</div></div>';
  }

  var nav = '<nav class="kgtabs" aria-label="Lesson sections" data-own-nav>' +
    '<div class="kgscroll">' +
    STEPS.map(function (t, i) {
      var label = (K.labels && K.labels[t[0]]) || t[2];
      return '<button class="kgtab" data-step="' + t[0] + '"' + (i === 0 ? ' aria-current="true"' : '') +
        '><span class="i" aria-hidden="true">' + t[1] + '</span><span class="l">' + label + '</span></button>';
    }).join('') +
    '</div><span class="kgpill">' + h(K.pill || K.title) + '</span></nav>';

  var panes = '';
  panes += '<section class="kgpane on" data-pane="cards">' +
    '<h1 class="kghead">' + h(K.title) + ' <button class="kgsay" data-say="' + h(cards.length ? cards[0][1] : K.title) + '">\ud83d\udd0a</button></h1>' +
    '<div class="kggrid">' + cards.map(cardHtml).join('') + '</div></section>';

  panes += '<section class="kgpane" data-pane="listen">' +
    '<h1 class="kghead">Listen! <button class="kgsay" data-say="' + h(words[0][1]) + '">\ud83d\udd0a</button></h1>' +
    '<div class="kgbig" id="kgbig"><span class="pic">' + words[0][0] + '</span><span class="w">' + h(words[0][1]) +
    '</span><span class="m">' + h(words[0][2]) + '</span></div>' +
    '<div class="kgpager"><button class="kgsay" id="kgprev">\u25c0\ufe0f</button>' +
    '<button class="kgsay" id="kgplay">\ud83d\udd0a</button>' +
    '<button class="kgsay" id="kgnextword">\u25b6\ufe0f</button></div></section>';

  panes += '<section class="kgpane" data-pane="match">' +
    '<h1 class="kghead">Match! <button class="kgsay" data-say="Match the pairs.">\ud83d\udd0a</button></h1>' +
    '<div class="qblock" data-match><div class="mcols">' +
    '<div class="mcol">' + K.match.map(function (m) { return '<button data-key="' + h(m[0]) + '">' + h(m[1]) + '</button>'; }).join('') + '</div>' +
    '<div class="mcol">' + K.match.map(function (m) { return '<button data-key="' + h(m[0]) + '">' + m[2] + '</button>'; }).join('') + '</div>' +
    '</div><p class="result" data-result></p></div></section>';

  panes += '<section class="kgpane" data-pane="tap">' +
    '<h1 class="kghead">Tap it! <button class="kgsay" data-say="Listen and tap.">\ud83d\udd0a</button></h1>' +
    K.tap.map(function (q) { return quizHtml(q, 'data-quiz'); }).join('') +
    '<div data-hw>' +
    K.hw.map(hwHtml).join('') +
    '<button class="check" data-check>\u2705 \u062e\u0644\u0651\u0635\u0646\u0627</button>' +
    '<p class="result" data-result></p></div></section>';

  panes += '<section class="kgpane" data-pane="hunt">' +
    '<h1 class="kghead">Sound hunt <button class="kgsay" data-say="Which picture starts with this sound?">\ud83d\udd0a</button></h1>' +
    K.hunt.map(function (q) { return quizHtml(q, 'data-quiz'); }).join('') + '</section>';

  panes += '<section class="kgpane" data-pane="pick">' +
    '<h1 class="kghead">Which one? <button class="kgsay" data-say="Which one is different?">\ud83d\udd0a</button></h1>' +
    (K.pick || []).map(function (q) { return quizHtml(q, 'data-quiz'); }).join('') + '</section>';

  var letters = K.allLetters || cards.map(function (it, i) {
    return (K.cardLetters && K.cardLetters[i]) || badge(it[1]);
  })
    .filter(function (v, i, a) { return a.indexOf(v) === i; });
  panes += '<section class="kgpane kgdone" data-pane="done">' +
    '<div class="kganimal">\ud83e\udd8a</div><h2>Well done!</h2>' +
    '<div class="kgstars">\u2b50 \ud83c\udf1f \u2b50</div>' +
    '<div class="kgletters">' + letters.map(function (l) { return '<span>' + h(l) + '</span>'; }).join('') + '</div>' +
    '<h1 class="kghead" style="margin-top:6px"><button class="kgsay" data-say="Well done! Yay!">\ud83d\udd0a</button></h1></section>';

  var wrap = document.createElement('div');
  wrap.className = 'kgwrap';
  wrap.innerHTML = nav + panes + '<div class="kgfoot"><button class="kgnext" data-next>Next \u27a1\ufe0f</button></div>';
  document.body.appendChild(wrap);

  /* ---------- steps ---------- */
  var paneEls = [].slice.call(wrap.querySelectorAll('[data-pane]'));
  var tabEls = [].slice.call(wrap.querySelectorAll('.kgtab'));
  var nextBtn = wrap.querySelector('[data-next]');
  var at = 0;
  function show(n) {
    at = (n + paneEls.length) % paneEls.length;
    paneEls.forEach(function (p, k) { p.classList.toggle('on', k === at); });
    tabEls.forEach(function (t, k) {
      if (k === at) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
    if (nextBtn) nextBtn.style.display = (at === paneEls.length - 1) ? 'none' : '';
    try { tabEls[at].scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {}
    window.scrollTo(0, 0);
  }
  tabEls.forEach(function (t, k) { t.addEventListener('click', function () { show(k); }); });
  if (nextBtn) nextBtn.addEventListener('click', function () { show(at + 1); });

  /* ---------- every speaker ---------- */
  document.addEventListener('click', function (e) {
    var s = e.target.closest ? e.target.closest('[data-say]') : null;
    if (s) { speak(s.getAttribute('data-say')); ding(); }
  });

  /* ---------- listen: one big card, paged ---------- */
  var wi = 0, big = wrap.querySelector('#kgbig');
  function paint() {
    big.querySelector('.pic').textContent = words[wi][0];
    big.querySelector('.w').textContent = words[wi][1];
    big.querySelector('.m').textContent = words[wi][2];
  }
  function sayNow() { speak(String(words[wi][1]).replace(/\s*\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()); ding(); }
  wrap.querySelector('#kgnextword').addEventListener('click', function () { wi = (wi + 1) % words.length; paint(); sayNow(); });
  wrap.querySelector('#kgprev').addEventListener('click', function () { wi = (wi + words.length - 1) % words.length; paint(); sayNow(); });
  wrap.querySelector('#kgplay').addEventListener('click', sayNow);
  paint();

  /* ---------- match: a correct pair is never side by side ---------- */
  [].slice.call(wrap.querySelectorAll('[data-match]')).forEach(function (box) {
    var mcols = [].slice.call(box.querySelectorAll('.mcol'));
    if (mcols.length < 2) return;
    (function shuffleRight() {
      var lbtns = [].slice.call(mcols[0].querySelectorAll('button'));
      var items = [].slice.call(mcols[1].querySelectorAll('button'));
      var n = items.length;
      if (n < 2 || lbtns.length !== n) return;
      var keys = lbtns.map(function (b) { return b.getAttribute('data-key'); });
      function sameRow(arr) {
        for (var i = 0; i < n; i++) if (arr[i].getAttribute('data-key') === keys[i]) return true;
        return false;
      }
      function nearRow(arr) {
        if (sameRow(arr)) return true;
        for (var i = 0; i < n; i++) {
          var k = arr[i].getAttribute('data-key');
          if (i + 1 < n && k === keys[i + 1]) return true;
          if (i > 0 && k === keys[i - 1]) return true;
        }
        return false;
      }
      function mix() {
        for (var i = n - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = items[i]; items[i] = items[j]; items[j] = t;
        }
      }
      var ok = false, i;
      for (i = 0; i < 300 && !ok; i++) { mix(); ok = !nearRow(items); }
      for (i = 0; i < 300 && !ok; i++) { mix(); ok = !sameRow(items); }
      items.forEach(function (b) { mcols[1].appendChild(b); });
    })();
    var left = [].slice.call(mcols[0].querySelectorAll('button'));
    var right = [].slice.call(mcols[1].querySelectorAll('button'));
    var picked = null, done = 0, tries = 0;
    function check() {
      if (!picked || !picked.a || !picked.b) return;
      tries++;
      var a = picked.a, b = picked.b;
      if (a.getAttribute('data-key') === b.getAttribute('data-key')) {
        a.classList.add('ok'); b.classList.add('ok');
        a.disabled = true; b.disabled = true;
        done++; yay();
        var out = box.querySelector('[data-result]');
        if (out) out.textContent = done === left.length ? 'All matched! \ud83c\udf89 ' + tries + ' tries' : done + ' of ' + left.length + ' matched';
      } else {
        a.classList.add('no'); b.classList.add('no');
        oops();
        setTimeout(function () { a.classList.remove('no', 'on'); b.classList.remove('no', 'on'); }, 500);
      }
      picked = null;
    }
    left.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        left.forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        picked = picked || {}; picked.a = b;
        if (picked.b) check();
      });
    });
    right.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        right.forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        picked = picked || {}; picked.b = b;
        if (picked.a) check();
      });
    });
  });

  /* ---------- tap it / sound hunt / which one ---------- */
  [].slice.call(wrap.querySelectorAll('[data-quiz]')).forEach(function (box) {
    var opts = [].slice.call(box.querySelectorAll('.opts button'));
    opts.forEach(function (b) {
      b.addEventListener('click', function () {
        if (box.dataset.done === '1') return;
        opts.forEach(function (o) { o.classList.remove('on'); });
        b.classList.add('on');
        ding();
      });
    });
    var checkBtn = box.querySelector('[data-check]');
    if (!checkBtn) return;
    checkBtn.addEventListener('click', function () {
      var right = 0;
      opts.forEach(function (o) {
        var ok = norm(o.textContent) === norm(box.dataset.answer);
        if (o.classList.contains('on')) {
          o.classList.remove('on');
          o.classList.add(ok ? 'ok' : 'no');
          if (ok) right = 1;
        } else if (ok) {
          o.classList.add('ok');
        }
      });
      box.dataset.done = '1';
      var out = box.querySelector('[data-result]');
      if (out) out.textContent = right ? 'Yes! That is right. \u2b50' : 'Not yet \u2014 tap the green one. \ud83d\udfe2';
      if (right) yay(); else oops();
    });
  });

  /* ---------- homework: marked gently, written for the teacher ---------- */
  function hwBox() {
    var box = document.getElementById('hw-record');
    if (!box) {
      box = document.createElement('div');
      box.id = 'hw-record';
      box.style.display = 'none';
      document.body.appendChild(box);
    }
    return box;
  }
  function recordHw(hw) {
    var box = hwBox(), items = [], right = 0;
    var blocks = [].slice.call(hw.querySelectorAll('[data-q]'));
    box.innerHTML = '';
    blocks.forEach(function (block) {
      var ok = block.querySelector('.opts button.ok');
      var no = block.querySelector('.opts button.no');
      var on = block.querySelector('.opts button.on');
      var picked = no || ok || on;
      if (!picked) return;
      items.push({
        q: block.getAttribute('data-q') || '',
        a: picked.textContent.trim(),
        ok: no ? false : (ok ? true : null)
      });
    });
    items.forEach(function (it, i) {
      if (it.ok === true) right++;
      var q = document.createElement('div'); q.className = 'q';
      var qt = document.createElement('div'); qt.className = 'qt';
      qt.textContent = 'H' + (i + 1) + ' \u00b7 ' + it.q;
      var op = document.createElement('span');
      op.className = 'qop picked' + (it.ok === true ? ' correct' : it.ok === false ? ' wrong' : '');
      op.textContent = it.a;
      q.appendChild(qt); q.appendChild(op); box.appendChild(q);
    });
    var sc = document.createElement('div');
    sc.className = 'qscore';
    sc.textContent = right + '/' + (blocks.length || items.length);
    box.appendChild(sc);
  }
  [].slice.call(wrap.querySelectorAll('[data-hw]')).forEach(function (hw) {
    var blocks = [].slice.call(hw.querySelectorAll('[data-q]'));
    var total = blocks.length;
    blocks.forEach(function (block) {
      var opts = [].slice.call(block.querySelectorAll('.opts button'));
      opts.forEach(function (b) {
        b.addEventListener('click', function () {
          if (block.dataset.done === '1') return;
          opts.forEach(function (o) { o.classList.remove('on'); });
          b.classList.add('on');
          setTimeout(function () { recordHw(hw); }, 30);
        });
      });
    });
    var checkBtn = hw.querySelector('[data-check]');
    if (checkBtn) checkBtn.addEventListener('click', function () {
      var right = 0;
      blocks.forEach(function (block) {
        var answer = block.getAttribute('data-answer') || '';
        var opts = [].slice.call(block.querySelectorAll('.opts button'));
        opts.forEach(function (o) {
          var ok = norm(o.textContent) === norm(answer);
          if (o.classList.contains('on')) {
            o.classList.remove('on');
            o.classList.add(ok ? 'ok' : 'no');
            if (ok) right++;
          } else if (ok) {
            o.classList.add('ok');
          }
        });
        block.dataset.done = '1';
      });
      var out = hw.querySelector('[data-result]');
      if (out) out.textContent = right + ' / ' + total + (right === total ? ' \u2014 Perfect! \ud83c\udfc6' : ' \u2014 nearly! the green ones are right.');
      recordHw(hw);
      if (right === total) yay(); else ding();
    });
    recordHw(hw);
  });

  show(0);
})();
