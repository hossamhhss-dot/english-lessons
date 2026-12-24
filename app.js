/* Shared helpers: session storage, formatting, small DOM helpers. */
window.UI = (function () {

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }
  function write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
  function drop(key) { try { localStorage.removeItem(key); } catch (e) {} }

  function fmtWhen(iso) {
    if (!iso) return 'لسه ما بدأش';
    var d = new Date(iso);
    var diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 0) return 'دلوقتي';
    if (diff < 90) return 'دلوقتي';
    if (diff < 3600) return 'من ' + Math.round(diff / 60) + ' دقيقة';
    if (diff < 86400) {
      var h = Math.round(diff / 3600);
      return 'من ' + h + (h === 1 ? ' ساعة' : ' ساعات');
    }
    var days = Math.floor(diff / 86400);
    if (days === 1) return 'امبارح';
    if (days < 7) return 'من ' + days + ' أيام';
    if (days < 30) return 'من ' + Math.floor(days / 7) + ' أسابيع';
    return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  }

  function progressOf(progressList, lessonId) {
    for (var i = 0; i < (progressList || []).length; i++) {
      if (progressList[i].lesson_id === lessonId) return progressList[i];
    }
    return null;
  }

  function doneCount(p) { return (p && p.sections_done) ? p.sections_done.length : 0; }

  function totalFor(p, lesson) {
    if (p && p.sections_total) return p.sections_total;
    return 0;
  }

  function pct(done, total) {
    if (!total) return 0;
    return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
  }

  function homeworkLabel(state) {
    if (state === 'done') return 'عمل الواجب';
    if (state === 'printed') return 'طبعت الورقة';
    return 'لسه';
  }

  function homeworkClass(state) {
    if (state === 'done') return 'hw-done';
    if (state === 'printed') return 'hw-printed';
    return 'hw-none';
  }

  function lastActivity(progressList) {
    var best = null;
    (progressList || []).forEach(function (p) {
      if (p.updated_at && (!best || new Date(p.updated_at) > new Date(best))) best = p.updated_at;
    });
    return best;
  }

  function avatarColor(name) {
    var palette = ['#FFC531', '#FF6B4A', '#2BB3A3', '#8B7BE8', '#4FA3F7', '#2FBF71', '#F06292'];
    var sum = 0;
    for (var i = 0; i < (name || '').length; i++) sum += name.charCodeAt(i);
    return palette[sum % palette.length];
  }

  function initial(name) {
    var n = (name || '').trim();
    return n ? n.charAt(0) : '?';
  }

  function qs(name) {
    var m = new URLSearchParams(location.search);
    return m.get(name);
  }

  return {
    esc: esc,
    session: function () { return read('el.session'); },
    setSession: function (s) { write('el.session', s); },
    clearSession: function () { drop('el.session'); },
    teacher: function () { return read('el.teacher'); },
    setTeacher: function (t) { write('el.teacher', t); },
    clearTeacher: function () { drop('el.teacher'); },
    fmtWhen: fmtWhen,
    progressOf: progressOf,
    doneCount: doneCount,
    totalFor: totalFor,
    pct: pct,
    homeworkLabel: homeworkLabel,
    homeworkClass: homeworkClass,
    lastActivity: lastActivity,
    avatarColor: avatarColor,
    initial: initial,
    qs: qs
  };
})();

/* Live refresh helper.
   Calls fn() every ms while the tab is visible, and once immediately when the tab
   comes back. Nothing runs while the tab is hidden. Overlapping runs are skipped. */
window.POLL = function (fn, ms) {
  var timer = null, busy = false, stopped = false;
  function tick() {
    if (stopped || document.hidden || busy) return;
    busy = true;
    Promise.resolve()
      .then(fn)
      .catch(function (e) { console.error('poll', e); })
      .then(function () { busy = false; });
  }
  function start() {
    if (stopped || timer) return;
    timer = setInterval(tick, ms);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { stop(); } else { start(); tick(); }
  });
  start();
  return {
    stop: function () { stopped = true; stop(); },
    tick: tick
  };
};
