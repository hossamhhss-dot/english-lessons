/* Word bank for the lessons whose content is a stored artifact (the older Level 1 grammar
   lessons and the two book units). It adds one Words block at the end of the page and uses
   the same behaviour as the in-house lessons: tap a card to hear the word and see its
   meaning. Nothing in the lesson itself is changed, and it never runs twice. */
(function () {
  'use strict';
  if (window.WBmount) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }

  var AC = null;
  function tone(freq, ms) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.value = 0.0001; o.connect(g); g.connect(AC.destination);
      var t0 = AC.currentTime;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000);
      o.start(t0); o.stop(t0 + ms / 1000 + 0.02);
    } catch (e) {}
  }
  function speak(text) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = 'en-GB'; u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* Some artifact lessons carry their own Words station. There the lesson's own word list is
     the one with the content, so this block must not mount at all - not even when the lesson
     paints its stations a moment after this script runs. */
  function wbNorm(t) {
    return String(t == null ? '' : t).toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function ownWordsSection() {
    var els;
    try {
      els = document.querySelectorAll('section[id], [data-lesson-section], nav button, nav a, button, a, [role="tab"]');
    } catch (e) { return false; }
    for (var i = 0; i < els.length; i++) {
      if (els[i].id === 'wordbank') continue;
      if (els[i].closest && els[i].closest('#wordbank')) continue;
      var t = els[i].getAttribute('data-lesson-title') || els[i].textContent || '';
      if (wbNorm(t) === 'words') return true;
    }
    return false;
  }

  window.WBmount = function () {
    var data = window.WB_DATA;
    if (!data || !data.words || !data.words.length) return;
    if (!document.body) return;
    if (document.getElementById('wordbank')) return;
    if (ownWordsSection()) return;

    var sec = document.createElement('section');
    sec.id = 'wordbank';
    sec.setAttribute('dir', 'ltr');
    sec.style.cssText = 'margin:28px 16px 44px;padding:18px 14px 22px;border-radius:24px;' +
      'background:#FFF9EC;border:2px solid #F0DFC2;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1E2A5A';

    var h2 = document.createElement('h2');
    h2.style.cssText = 'margin:0 0 4px;font-size:1.35rem;font-weight:900';
    h2.textContent = (data.title ? data.title + ' · ' : '') + 'Words \ud83d\uddc2\ufe0f';
    sec.appendChild(h2);

    var p = document.createElement('p');
    p.style.cssText = 'margin:0 0 14px;font-size:.95rem;color:#5B6488';
    p.textContent = 'Tap a word to hear it and see the meaning. \ud83d\udd0a';
    sec.appendChild(p);

    var grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px';

    data.words.forEach(function (w) {
      var card = document.createElement('button');
      card.type = 'button';
      card.setAttribute('data-word', '');
      card.style.cssText = 'all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;' +
        'justify-content:center;gap:2px;padding:12px 8px;min-height:86px;border:2px solid #E8D9B8;border-radius:18px;' +
        'background:#fff;cursor:pointer;text-align:center;font:inherit';
      var em = document.createElement('span');
      em.style.cssText = 'font-size:26px;line-height:1.1';
      em.textContent = w[0] || '\u2b50';
      var en = document.createElement('span');
      en.className = 'w';
      en.style.cssText = 'font-weight:900;font-size:1rem;line-height:1.25';
      en.textContent = w[1];
      var ar = document.createElement('span');
      ar.className = 'm';
      ar.setAttribute('dir', 'rtl');
      ar.style.cssText = 'font-size:.92rem;font-weight:700;color:#0F9D58;display:none';
      ar.textContent = w[2];
      card.appendChild(em); card.appendChild(en); card.appendChild(ar);
      card.addEventListener('click', function () {
        var open = ar.style.display !== 'none';
        ar.style.display = open ? 'none' : 'block';
        if (!open) { speak(w[1]); tone(1040, 90); } else { tone(420, 90); }
      });
      grid.appendChild(card);
    });

    sec.appendChild(grid);
    document.body.appendChild(sec);

    /* the lesson may paint its own Words station after us: step aside if it does */
    var tries = 0;
    var watcher = setInterval(function () {
      tries++;
      if (ownWordsSection()) {
        try { if (sec.parentNode) sec.parentNode.removeChild(sec); } catch (e) {}
        clearInterval(watcher);
      } else if (tries >= 40) {
        clearInterval(watcher);
      }
    }, 300);
  };
})();
