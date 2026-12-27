/* Mrs Asmaa lesson kit — behaviour for lessons authored in-house (lesson 32 onwards).
   Everything is wired from data attributes so a lesson page is plain markup:

     [data-ar]              "Show Arabic" button: toggles the .ar block of its .step
     [data-word]            word card: reveals its meaning
     [data-quiz]            a game block: .opts button picks one; [data-check] marks it
     [data-build]           build-the-sentence game: .pick words go into .slot
     [data-hw]              the homework block: [data-check] marks every [data-q] / [data-blank]
                            and writes the app's homework record (#hw-record) with verdicts and score
*/
(function () {
  'use strict';

  function all(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function norm(s) {
    return (s || '')
      .toLowerCase()
      .replace(/\u2019/g, "'")
      .replace(/[.!?,]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }


  /* ---------- sound (no files: tones + the browser's own voice) ---------- */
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
  function yay() { tone(660, 120, 'triangle', 0); tone(880, 160, 'triangle', 0.12); }
  function oops() { tone(240, 200, 'sawtooth', 0); }
  function ding() { tone(1040, 90, 'sine', 0); }
  function speak(text) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB';
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- story / words ---------- */
  document.addEventListener('click', function (e) {
    var ar = e.target.closest('[data-ar]');
    if (ar) {
      var step = ar.closest('.step');
      var box = step && step.querySelector('.ar');
      if (box) {
        box.classList.toggle('open');
        ar.textContent = box.classList.contains('open') ? 'Hide Arabic' : 'Show Arabic';
      }
      return;
    }
    var word = e.target.closest('[data-word]');
    if (word) {
      word.classList.toggle('open');
      var en = word.querySelector('.w');
      if (en) speak(en.textContent.replace(/\s*\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim());
      ding();
    }
    var say = e.target.closest('[data-say]');
    if (say) { speak(say.getAttribute('data-say')); ding(); }
  });

  /* ---------- games ---------- */
  function wireGame(box) {
    var opts = all('.opts button', box);
    opts.forEach(function (b) {
      b.addEventListener('click', function () {
        if (box.dataset.done === '1') return;
        opts.forEach(function (o) { o.classList.remove('on'); });
        b.classList.add('on');
      });
    });
    var check = box.querySelector('[data-check]');
    if (check) check.addEventListener('click', function () {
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
      if (out) out.textContent = right ? 'Yes! That is right. \u2b50' : 'Not yet — the green one is the answer.';
    });
  }

  function wireBuild(box) {
    var slot = box.querySelector('.slot');
    var picks = all('.pick', box);
    var pool = box.querySelector('[data-pool]');
    var answer = norm(box.dataset.answer);
    picks.forEach(function (p) {
      p.addEventListener('click', function () {
        if (box.dataset.done === '1') return;
        slot.textContent = (slot.textContent ? slot.textContent.replace(/\s*$/, ' ') : '') + p.textContent + ' ';
        p.disabled = true;
        p.style.visibility = 'hidden';
      });
    });
    var undo = box.querySelector('[data-undo]');
    if (undo) undo.addEventListener('click', function () {
      if (box.dataset.done === '1') return;
      slot.textContent = '';
      picks.forEach(function (p) { p.disabled = false; p.style.visibility = ''; });
    });
    var check = box.querySelector('[data-check]');
    if (check) check.addEventListener('click', function () {
      var out = box.querySelector('[data-result]');
      var got = norm(slot.textContent);
      var ok = got === answer;
      slot.classList.toggle('pick', ok);
      box.dataset.done = '1';
      if (out) out.textContent = ok ? 'Yes! Perfect sentence. \u2b50' : 'Not yet — press Clear and try again.';
      if (!ok) {
        slot.textContent = '';
        picks.forEach(function (p) { p.disabled = false; p.style.visibility = ''; });
        box.dataset.done = '';
      }
    });
    if (pool) pool.setAttribute('data-ready', '1');
  }


  /* ---------- match the pairs ---------- */
  function wireMatch(box) {
    var cols = all('.mcol', box);
    if (cols.length < 2) return;
    /* Shuffle the second column so a correct pair never sits side by side: not in the same
       row as its partner, and not in the row above or below it either. A real shuffle (new
       order every load), with a relaxed second pass when the pairs are too few to satisfy
       the strict rule (two pairs can never avoid the same row). */
    (function shuffleRight() {
      var lbtns = all('button', cols[0]);
      var items = all('button', cols[1]);
      var n = items.length;
      if (n < 2 || lbtns.length !== n) return;
      var keys = lbtns.map(function (b) { return b.getAttribute('data-key'); });
      function sameRow(arr) { for (var i = 0; i < n; i++) if (arr[i].getAttribute('data-key') === keys[i]) return true; return false; }
      function nearRow(arr) {
        if (sameRow(arr)) return true;
        for (var i = 0; i < n; i++) {
          var k = arr[i].getAttribute('data-key');
          if (i + 1 < n && k === keys[i + 1]) return true;
          if (i > 0 && k === keys[i - 1]) return true;
        }
        return false;
      }
      function mix() { for (var i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = items[i]; items[i] = items[j]; items[j] = t; } }
      var ok = false, i;
      for (i = 0; i < 300 && !ok; i++) { mix(); ok = !nearRow(items); }
      for (i = 0; i < 300 && !ok; i++) { mix(); ok = !sameRow(items); }
      items.forEach(function (b) { cols[1].appendChild(b); });
    })();
    var picked = null, left = all('button', cols[0]), right = all('button', cols[1]);
    var done = 0, tries = 0;
    function clear() {
      left.forEach(function (b) { b.classList.remove('on'); });
      right.forEach(function (b) { b.classList.remove('on'); });
      picked = null;
    }
    function check() {
      if (!picked || !picked.b) return;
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
        picked = picked || {};
        picked.a = b;
        if (picked.b) check();
      });
    });
    right.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        right.forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        picked = picked || {};
        picked.b = b;
        if (picked.a) check();
      });
    });
  }

  /* ---------- race the clock ---------- */
  function wireRace(box) {
    var items = all('.ritem', box);
    if (!items.length) return;
    var secs = parseInt(box.dataset.seconds || '60', 10);
    var timerEl = box.querySelector('.timer');
    var scoreEl = box.querySelector('.score');
    var mascot = box.querySelector('.mascot');
    var out = box.querySelector('[data-result]');
    var idx = 0, score = 0, left = secs, tick = null, running = false;
    function show(i) {
      items.forEach(function (it, k) { it.hidden = k !== i; });
    }
    function end(msg) {
      running = false;
      if (tick) clearInterval(tick);
      items.forEach(function (it) { it.hidden = true; });
      if (mascot) mascot.textContent = score >= items.length ? '\ud83c\udf89' : '\ud83d\udc36';
      if (out) out.textContent = msg + '  Score: ' + score + ' / ' + items.length;
    }
    function start() {
      if (running) return;
      running = true; idx = 0; score = 0; left = secs;
      if (scoreEl) scoreEl.textContent = '0';
      if (timerEl) timerEl.textContent = left;
      show(0);
      tick = setInterval(function () {
        left--;
        if (timerEl) timerEl.textContent = left;
        if (left <= 5 && left > 0) ding();
        if (left <= 0) end('Time is up!');
      }, 1000);
    }
    items.forEach(function (it, i) {
      all('.opts button', it).forEach(function (b) {
        b.addEventListener('click', function () {
          if (!running || it.dataset.done === '1') return;
          var ok = norm(b.textContent) === norm(it.dataset.answer);
          it.dataset.done = '1';
          if (ok) { score++; yay(); } else { oops(); }
          if (scoreEl) scoreEl.textContent = score;
          if (mascot) mascot.textContent = ok ? '\ud83d\ude00' : '\ud83d\ude15';
          all('.opts button', it).forEach(function (o) {
            if (norm(o.textContent) === norm(it.dataset.answer)) o.classList.add('ok');
          });
          b.classList.add(ok ? 'ok' : 'no');
          idx++;
          setTimeout(function () {
            if (idx < items.length && running) show(idx);
            else if (running) end('Finished!');
          }, 650);
        });
      });
    });
    var go = box.querySelector('[data-start]');
    if (go) go.addEventListener('click', function () {
      items.forEach(function (it) { it.dataset.done = ''; all('.opts button', it).forEach(function (o) { o.classList.remove('ok', 'no'); }); });
      if (out) out.textContent = '';
      start();
    });
  }

  /* ---------- homework ---------- */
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

  function questionOf(block) {
    var stem = block.querySelector('.stem');
    if (stem) {
      var c = stem.cloneNode(true);
      all('.blank', c).forEach(function (b) { b.textContent = ' ___ '; });
      return (c.textContent || '').replace(/\s+/g, ' ').trim();
    }
    var row = block;
    var text = '';
    [].slice.call(row.childNodes).forEach(function (n) {
      if (n.nodeType === 1 && n.tagName === 'INPUT') { text += ' ___ '; return; }
      if (n.nodeType === 1 && n.classList && n.classList.contains('fix')) return;
      text += n.textContent || '';
    });
    return text.replace(/\s+/g, ' ').trim();
  }

  function hwItems(hw) {
    var items = [];
    all('[data-q]', hw).forEach(function (block) {
      var on = block.querySelector('.opts button.on');
      var ok = null;
      var picked = block.querySelector('.opts button.ok');
      var wrong = block.querySelector('.opts button.no');
      if (wrong) { picked = wrong; ok = false; } else if (picked) { ok = true; }
      var label = picked ? picked.textContent : (on ? on.textContent : '');
      if (!label && ok === null) return;
      items.push({ q: questionOf(block), a: (label || '').replace(/\s+/g, ' ').trim(), ok: ok });
    });
    all('[data-blank]', hw).forEach(function (row) {
      var inp = row.querySelector('input');
      if (!inp) return;
      var val = (inp.value || '').trim();
      var ok = inp.classList.contains('ok') ? true : (inp.classList.contains('no') ? false : null);
      if (!val && ok === null) return;
      items.push({ q: questionOf(row), a: val, ok: ok });
    });
    return items;
  }

  function record(hw, total) {
    var box = hwBox();
    var items = hwItems(hw);
    box.innerHTML = '';
    var right = 0;
    items.forEach(function (it, i) {
      if (it.ok === true) right++;
      var q = document.createElement('div'); q.className = 'q';
      var qt = document.createElement('div'); qt.className = 'qt';
      qt.textContent = 'H' + (i + 1) + ' \u00b7 ' + it.q;
      q.appendChild(qt);
      var op = document.createElement('span');
      op.className = 'qop picked' + (it.ok === true ? ' correct' : it.ok === false ? ' wrong' : '');
      op.textContent = it.a;
      q.appendChild(op);
      box.appendChild(q);
    });
    var sc = document.createElement('div');
    sc.className = 'qscore';
    sc.textContent = right + '/' + (total || items.length);
    box.appendChild(sc);
  }

  function wireHomework(hw) {
    var total = all('[data-q]', hw).length + all('[data-blank]', hw).length;
    all('.opts button', hw).forEach(function (b) {
      b.addEventListener('click', function () {
        var block = b.closest('[data-q]');
        if (block && block.dataset.done === '1') return;
        all('.opts button', block).forEach(function (o) { o.classList.remove('on'); });
        b.classList.add('on');
        setTimeout(function () { record(hw, total); }, 30);
      });
    });
    all('[data-blank] input', hw).forEach(function (inp) {
      inp.addEventListener('input', function () { setTimeout(function () { record(hw, total); }, 30); });
    });
    var check = hw.querySelector('[data-check]');
    if (check) check.addEventListener('click', function () {
      var right = 0;
      all('[data-q]', hw).forEach(function (block) {
        var answer = block.dataset.answer || '';
        var opts = all('.opts button', block);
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
      all('[data-blank]', hw).forEach(function (row) {
        var inp = row.querySelector('input');
        if (!inp) return;
        var ok = norm(inp.value) === norm(row.dataset.blank);
        inp.classList.remove('ok', 'no');
        inp.classList.add(ok ? 'ok' : 'no');
        if (ok) right++;
        var fix = row.querySelector('.fix');
        if (!ok) {
          if (!fix) {
            fix = document.createElement('span');
            fix.className = 'fix';
            row.appendChild(fix);
          }
          fix.textContent = '\u2717 ' + row.dataset.blank;
        } else if (fix) {
          fix.remove();
        }
      });
      var out = hw.querySelector('[data-result]');
      if (out) out.textContent = right + ' / ' + total + (right === total ? ' — Perfect! \ud83c\udfc6' : ' — Fix the red ones!');
      record(hw, total);
    });
    record(hw, total);
  }

  function navHighlight() {
    var links = all('.nav a');
    if (!links.length) return;
    var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    function tick() {
      var best = 0;
      secs.forEach(function (s, i) {
        if (s && s.getBoundingClientRect().top <= 120) best = i;
      });
      links.forEach(function (a, i) { a.classList.toggle('on', i === best); });
    }
    window.addEventListener('scroll', tick, { passive: true });
    tick();
  }

  document.addEventListener('DOMContentLoaded', function () {
    all('[data-quiz]').forEach(wireGame);
    all('[data-match]').forEach(wireMatch);
    all('[data-race]').forEach(wireRace);
    all('[data-build]').forEach(wireBuild);
    all('[data-hw]').forEach(wireHomework);
    navHighlight();
  });
})();
