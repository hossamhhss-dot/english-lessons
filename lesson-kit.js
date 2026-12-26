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
    if (word) word.classList.toggle('open');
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
    all('[data-build]').forEach(wireBuild);
    all('[data-hw]').forEach(wireHomework);
    navHighlight();
  });
})();
