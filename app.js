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

/* ---------- lesson groups ----------
   The course is one track (1..105) but it is shown in collapsible groups: the placement
   test, level 1, then the twelve level 2 units. A lesson may name its group with a
   `group: '<id>'` field in lessons.js; when it does not, the group is worked out from its
   id, so a lesson added the usual way (file + one lessons.js entry) still lands somewhere
   sensible instead of vanishing. */
window.GROUPS = [
  { id: 'start', emoji: '\u{1F3AF}', title: 'Placement Test' },
  { id: 'kg-a', emoji: '🔤', title: 'KG · Letters and Sounds' },
  { id: 'kg-b', emoji: '🎨', title: 'KG · Colours and Numbers' },
  { id: 'kg-c', emoji: '🐾', title: 'KG · Animals' },
  { id: 'kg-d', emoji: '🍎', title: 'KG · Food and Drink' },
  { id: 'kg-e', emoji: '👀', title: 'KG · Body and Family' },
  { id: 'kg-f', emoji: '👋', title: 'KG · Greetings and Classroom' },
  { id: 'kg-g', emoji: '🧸', title: 'KG · Toys and Clothes' },
  { id: 'kg-h', emoji: '🌦', title: 'KG · Weather and Actions' },
  { id: 'read-01', emoji: '\u{1F508}', title: 'Reading · Letter Sounds' },
  { id: 'read-02', emoji: '\u{1F9E9}', title: 'Reading · Blending' },
  { id: 'read-03', emoji: '\u{1F440}', title: 'Reading · Sight Words' },
  { id: 'read-04', emoji: '\u{1F4D6}', title: 'Reading · First Sentences' },
  { id: 'read-05', emoji: '\u{1F308}', title: 'Reading · Vowel Teams' },
  { id: 'read-06', emoji: '\u{1F517}', title: 'Reading · Blends and Clusters' },
  { id: 'read-07', emoji: '\u{1F511}', title: 'Reading · Silent e' },
  { id: 'read-08', emoji: '\u{1F4DC}', title: 'Reading · First Paragraphs' },
  { id: 'l1-01', emoji: '☀️', title: 'Present Tenses' },
  { id: 'l1-02', emoji: '\u{1F570}\u{FE0F}', title: 'Past Tenses' },
  { id: 'l1-03', emoji: '\u{1F52E}', title: 'Future' },
  { id: 'l1-04', emoji: '\u{1F4AA}', title: 'Ability and Requests' },
  { id: 'l1-05', emoji: '\u2696\u{FE0F}', title: 'Comparing and Describing' },
  { id: 'l1-06', emoji: '\u{1F524}', title: 'Pronouns and Articles' },
  { id: 'l1-07', emoji: '\u{1F9EE}', title: 'Quantities' },
  { id: 'l1-08', emoji: '❓', title: 'Questions and Sentences' },
  { id: 'l1', emoji: '\u{1F4D7}', title: 'Level 1 · More Lessons' },
  { id: 'l2-01', emoji: '\u{1F3E0}', title: 'Unit 1 · Home' },
  { id: 'l2-02', emoji: '\u{1F3EB}', title: 'Unit 2 · School' },
  { id: 'l2-03', emoji: '\u{23F0}', title: 'Unit 3 · Time' },
  { id: 'l2-04', emoji: '\u{1F3D9}\u{FE0F}', title: 'Unit 4 · Around Town' },
  { id: 'l2-05', emoji: '\u{1F326}\u{FE0F}', title: 'Unit 5 · Weather' },
  { id: 'l2-06', emoji: '\u{1F4D6}', title: 'Unit 6 · My Story' },
  { id: 'l2-07', emoji: '\u{1FA7A}', title: 'Unit 7 · Health and Body' },
  { id: 'l2-08', emoji: '\u{1F4BC}', title: 'Unit 8 · Jobs' },
  { id: 'l2-09', emoji: '\u{1F60A}', title: 'Unit 9 · Feelings' },
  { id: 'l2-10', emoji: '\u2708\u{FE0F}', title: 'Unit 10 · Travel' },
  { id: 'l2-11', emoji: '\u{1F6D2}', title: 'Unit 11 · Shopping' },
  { id: 'l2-12', emoji: '\u{1F3C6}', title: 'Unit 12 · Big Review' },
  { id: 'l1-09', emoji: '\u{1F517}', title: 'Present Perfect and Conditionals' },
  { id: 'l1-10', emoji: '\u{1F389}', title: 'Final Reviews' },
  { id: 'l3-01', emoji: '\u{1F4D8}', title: 'B1 Grammar' },
  { id: 'l3-02', emoji: '\u{1F501}', title: 'Final Reviews' },
];

window.arNum = function (n) {
  return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(Number(d)); });
};

window.groupKeyOf = function (l) {
  if (l.group) return l.group;
  if (l.book) return 'book:' + l.book;
  if (l.id === 'placement-test') return 'start';
  var m = /^l2-(\d\d)-/.exec(l.id);
  if (m) {
    var unit = Math.ceil(Number(m[1]) / 5);   /* lessons 01-05 -> unit 1, 06-10 -> unit 2, ... */
    return 'l2-' + ('0' + unit).slice(-2);
  }
  return 'l1';
};

/* ---------- levels ----------
   The whole course is four steps: KG, Level 1, Level 2, Level 3. A level is shown as one
   collapsible block holding its groups, so the page opens on four headings instead of the
   whole track. The order inside is untouched; only what a person reads changes: the lesson
   number restarts inside each level. */
window.LEVELS = [
  { id: 'start', emoji: '\u{1F3AF}', title: 'Placement Test' },
  { id: 'kg', emoji: '\u{1F9F8}', title: 'KG' },
  { id: 'read', emoji: '\u{1F4D6}', title: 'First Reading' },
  { id: 'l1', emoji: '\u{1F4D7}', title: 'Level 1' },
  { id: 'l2', emoji: '\u{1F4D8}', title: 'Level 2' },
  { id: 'l3', emoji: '\u{1F680}', title: 'Level 3' }
];

window.levelKeyOf = function (l) {
  if (!l) return 'l1';
  /* a school book sits outside the course: it is shown in its own section, never in a level */
  if (l.book) return 'book';
  /* the placement test comes before everything else, in its own section */
  if (l.id === 'placement-test') return 'start';
  /* lessons.js already carries a level on some lessons, as 1 / 2 or kg; normalise it */
  if (l.level != null) {
    var v = String(l.level);
    if (v === 'start') return 'start';
    if (v === 'kg') return 'kg';
    if (v === 'read') return 'read';
    if (v === '1' || v === 'l1') return 'l1';
    if (v === '2' || v === 'l2') return 'l2';
    if (v === '3' || v === 'l3') return 'l3';
  }
  if (/^kg-/.test(l.id)) return 'kg';
  if (/^l2-/.test(l.id)) return 'l2';
  return 'l1';
};

window.levelOfGroup = function (g) {
  if (!g || !g.lessons || !g.lessons.length) return 'l1';
  return window.levelKeyOf(g.lessons[0]);
};

window.groupLessons = function (list) {
  /* Split lessons into display groups, in GROUPS order, each group keeping the order it
     was given. A book's lessons get a group named after the book; anything unrecognised
     still shows up at the end instead of vanishing. */
  var defs = window.GROUPS || [], books = window.BOOKS || [];
  var out = [], byId = {};
  function slot(key, def) {
    if (!byId[key]) { byId[key] = { id: key, emoji: def.emoji || '\u{1F4D8}', title: def.title || 'دروس', lessons: [] }; out.push(byId[key]); }
    return byId[key];
  }
  defs.forEach(function (d) { slot(d.id, d); });
  (list || []).forEach(function (l) {
    var key = window.groupKeyOf(l), def = null, i;
    for (i = 0; i < defs.length; i++) if (defs[i].id === key) def = defs[i];
    if (!def && l.book) {
      var b = null;
      for (i = 0; i < books.length; i++) if (books[i].id === l.book) b = books[i];
      def = { emoji: (b && b.emoji) || '\u{1F4D8}', title: 'Book: ' + ((b && (b.titleAr || b.title)) || l.book) };
    }
    if (!def) def = { emoji: '\u{1F4D8}', title: 'More Lessons' };
    slot(key, def).lessons.push(l);
  });
  return out.filter(function (g) { return g.lessons.length; });
};

UI.arNum = window.arNum;
UI.groupLessons = window.groupLessons;

/* The visible track is numbered 1, 2, 3 ... with no holes: the reserved slots for lessons
   that do not exist yet must not show up as a jump in the list. `order` still decides the
   sequence; `num` is only what a person reads. */
window.numberLessons = function (list) {
  /* a lesson list with a hole in it (a stray comma in lessons.js) must never blank the page:
     an empty slot is dropped instead of breaking the numbering. */
  var i, k, sorted = (list || window.LESSONS || []).filter(function (l) { return !!l; })
    .slice().sort(function (a, b) { return a.order - b.order; });
  var perLevel = {};
  for (i = 0; i < sorted.length; i++) {
    /* a school book is numbered inside itself, so a second book starts again at 1 and the
       first book's numbers never move */
    k = sorted[i].book ? 'book:' + sorted[i].book : window.levelKeyOf(sorted[i]);
    perLevel[k] = (perLevel[k] || 0) + 1;
    sorted[i].num = perLevel[k];      /* what a person reads: 1, 2, 3 inside its own level */
    sorted[i].numGlobal = i + 1;      /* its place in the whole track, kept for reference */
  }
  return sorted;
};
UI.numberLessons = window.numberLessons;
UI.groupKeyOf = window.groupKeyOf;

/* The student page: the course as four levels, each holding its groups, the group she is
   working in open. A level shows how many of its lessons she has finished. */
UI.grouped = function (host, lessons, makeCard, opts) {
  opts = opts || {};
  var progress = opts.progress || [];
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(opts.openKey + opts.studentKey) || '{}') || {}; } catch (e) { saved = {}; }
  var groups = UI.groupLessons(lessons);
  var cur = null;
  groups.forEach(function (g) { g.lessons.forEach(function (l) { if (l.id === opts.currentId) cur = g.id; }); });
  if (!cur && groups.length) cur = groups[0].id;

  function finishedIn(list) {
    var n = 0;
    list.forEach(function (l) {
      var p = UI.progressOf(progress, l.id);
      var t = p ? (p.sections_total || 0) : 0;
      if (t && UI.doneCount(p) >= t) n++;
    });
    return n;
  }

  var byLevel = {};
  groups.forEach(function (g) {
    var k = window.levelOfGroup(g);
    (byLevel[k] = byLevel[k] || []).push(g);
  });

  function sectionBlock(L, gl) {
    if (!gl.length) return;
    var all = [];
    gl.forEach(function (g) { all = all.concat(g.lessons); });
    var hasCur = gl.some(function (g) { return g.id === cur; });
    var lvKey = 'lvl:' + L.id;
    var lv = document.createElement('details');
    lv.className = 'lvl';
    lv.open = (lvKey in saved) ? !!saved[lvKey] : hasCur;
    var sum = document.createElement('summary');
    sum.className = 'lvlhead';
    sum.innerHTML = '<span class="lemoji">' + (L.emoji || '\u{1F4D8}') + '</span>' +
      '<span class="lname">' + UI.esc(L.title) + '</span>' +
      (hasCur ? '<span class="here">هنا 📍</span>' : '') +
      '<span class="lcount">' + UI.arNum(finishedIn(all)) + ' من ' + UI.arNum(all.length) + '</span>' +
      '<span class="gchev">▾</span>';
    lv.appendChild(sum);
    var lvBody = document.createElement('div');
    lvBody.className = 'lvlbody';
    gl.forEach(function (g) {
      var finished = finishedIn(g.lessons);
      /* a section holding one group that carries the same name would say it twice: the
         lessons go straight into the section instead */
      if (gl.length === 1 && g.title === L.title) {
        g.lessons.forEach(function (l) { lvBody.appendChild(makeCard(l)); });
        return;
      }
      var wrap = document.createElement('details');
      wrap.className = 'grp';
      wrap.open = (g.id in saved) ? !!saved[g.id] : (g.id === cur);
      var gsum = document.createElement('summary');
      gsum.className = 'grphead';
      gsum.innerHTML = '<span class="gemoji">' + (g.emoji || '\u{1F4D8}') + '</span>' +
        '<span class="gname">' + UI.esc(g.title) + '</span>' +
        (g.id === cur ? '<span class="here">هنا 📍</span>' : '') +
        '<span class="gcount">' + (finished ? '✓ ' : '') + UI.arNum(finished) + ' من ' + UI.arNum(g.lessons.length) + '</span>' +
        '<span class="gchev">▾</span>';
      wrap.appendChild(gsum);
      var body = document.createElement('div');
      body.className = 'grpbody';
      g.lessons.forEach(function (l) { body.appendChild(makeCard(l)); });
      wrap.appendChild(body);
      wrap.addEventListener('toggle', function () {
        saved[g.id] = wrap.open;
        try { localStorage.setItem(opts.openKey + opts.studentKey, JSON.stringify(saved)); } catch (e) {}
      });
      lvBody.appendChild(wrap);
    });
    lv.appendChild(lvBody);
    lv.addEventListener('toggle', function () {
      saved[lvKey] = lv.open;
      try { localStorage.setItem(opts.openKey + opts.studentKey, JSON.stringify(saved)); } catch (e) {}
    });
    host.appendChild(lv);
  }

  var shownLevels = {};
  (window.LEVELS || []).forEach(function (L) {
    shownLevels[L.id] = 1;
    sectionBlock(L, byLevel[L.id] || []);
  });

  /* A book sits outside the course, so it has no level of its own. Anything whose level is not
     in the course list is drawn in its own block instead of being dropped: a lesson the teacher
     opened must never disappear from her page. */
  Object.keys(byLevel).forEach(function (k) {
    if (shownLevels[k]) return;
    var gl = byLevel[k] || [];
    if (!gl.length) return;
    var first = gl[0];
    sectionBlock({ id: k, emoji: first.emoji || '\u{1F4D8}', title: first.title || 'School Books' }, gl);
  });
  return groups;
};

/* The teacher panel: one student's lesson rows, folded into the same levels and groups. */
UI.groupDetails = function (groups, items, curId) {
  var byG = {};
  items.forEach(function (it) { (byG[it.g] = byG[it.g] || []).push(it); });

  /* which groups sit in which level, so a section can be drawn as one block */
  var byLevel = {}, levelTitle = {};
  (window.LEVELS || []).forEach(function (L) { levelTitle[L.id] = L.title; });
  groups.forEach(function (g) {
    var k = window.levelOfGroup(g);
    (byLevel[k] = byLevel[k] || []).push(g);
  });

  var startedByGroup = {}, openByGroup = {}, countByGroup = {}, htmlByGroup = {};
  groups.forEach(function (g) {
    var rows = byG[g.id] || [];
    countByGroup[g.id] = g.lessons.length;
    var started = 0, open = 0;
    rows.forEach(function (it) { if (it.started) started++; if (it.open) open++; });
    startedByGroup[g.id] = started;
    openByGroup[g.id] = open;
    if (!rows.length) { htmlByGroup[g.id] = ''; return; }
    var body = '<ul class="plist">' + rows.map(function (it) { return it.html; }).join('') + '</ul>';
    var lv = window.levelOfGroup(g);
    var solo = (byLevel[lv] || []).length === 1 && g.title === levelTitle[lv];
    /* a section holding one group with the same name would say it twice: no group row */
    htmlByGroup[g.id] = solo ? body :
      '<details class="grp"' + (g.id === curId ? ' open' : '') + '>' +
        '<summary class="grphead">' +
          '<span class="gemoji">' + (g.emoji || '\u{1F4D8}') + '</span>' +
          '<span class="gname">' + UI.esc(g.title) + '</span>' +
          '<span class="gcount">' + UI.arNum(started) + ' بدأت · ' + UI.arNum(open) + ' مفتوحة</span>' +
          '<span class="gchev">▾</span>' +
        '</summary>' + body +
      '</details>';
  });

  var curGroup = null;
  groups.forEach(function (g) { if (g.id === curId) curGroup = g; });
  var curLevel = curGroup ? window.levelOfGroup(curGroup) : null;

  function section(id, emoji, title, gl) {
    if (!gl.length) return '';
    var started = 0, total = 0;
    gl.forEach(function (g) { started += startedByGroup[g.id] || 0; total += countByGroup[g.id] || g.lessons.length; });
    return '<details class="lvl' + (id === 'book' ? ' books' : '') + '"' + (id === curLevel ? ' open' : '') + '>' +
      '<summary class="lvlhead">' +
        '<span class="lemoji">' + emoji + '</span>' +
        '<span class="lname">' + UI.esc(title) + '</span>' +
        (id === curLevel ? '<span class="here">هنا 📍</span>' : '') +
        '<span class="lcount">' + UI.arNum(started) + ' بدأت من ' + UI.arNum(total) + '</span>' +
        '<span class="gchev">▾</span>' +
      '</summary>' +
      '<div class="lvlbody">' + gl.map(function (g) { return htmlByGroup[g.id] || ''; }).join('') + '</div>' +
    '</details>';
  }

  var levelsHtml = (window.LEVELS || []).map(function (L) {
    return section(L.id, L.emoji || '\u{1F4D8}', L.title, byLevel[L.id] || []);
  }).join('');
  return levelsHtml + section('book', '\u{1F4DA}', 'School Books', byLevel['book'] || []);
};

/* The teacher panel: the open/lock chips per group, each with a whole-group switch. */
UI.lockGroups = function (groups, unlocked, curId, stId) {
  return groups.map(function (g) {
    var openN = 0, chips = '';
    g.lessons.forEach(function (l) {
      var on = unlocked.indexOf(l.id) >= 0;
      if (on) openN++;
      chips += '<label class="' + (on ? 'on' : '') + '">' +
        '<input type="checkbox" data-act="unlock" data-id="' + UI.esc(stId) + '" data-lesson="' + UI.esc(l.id) + '"' + (on ? ' checked' : '') + '>' +
        UI.esc(l.title) + '</label>';
    });
    return '<details class="grp"' + (g.id === curId ? ' open' : '') + '>' +
      '<summary class="grphead">' +
        '<span class="gemoji">' + (g.emoji || '\u{1F4D8}') + '</span>' +
        '<span class="gname">' + UI.esc(g.title) + '</span>' +
        '<span class="gcount" data-gcount="' + UI.esc(g.id) + '">' + UI.arNum(openN) + ' من ' + UI.arNum(g.lessons.length) + ' مفتوحة</span>' +
        '<span class="gbtns">' +
          '<button type="button" class="gbtn" data-act="grpopen" data-id="' + UI.esc(stId) + '" data-group="' + UI.esc(g.id) + '">افتح الكل</button>' +
          '<button type="button" class="gbtn off" data-act="grpclose" data-id="' + UI.esc(stId) + '" data-group="' + UI.esc(g.id) + '">اقفل الكل</button>' +
        '</span>' +
        '<span class="gchev">▾</span>' +
      '</summary>' +
      '<div class="grpbody chips">' + chips + '</div>' +
    '</details>';
  }).join('');
};

/* The teacher panel: the "current lesson" picker, grouped the same way. */
UI.lessonOptions = function (currentId, list) {
  var opts = '<option value="">— اختار درس —</option>';
  UI.groupLessons(list || window.LESSONS).forEach(function (g) {
    opts += '<optgroup label="' + UI.esc(g.title) + '">';
    g.lessons.forEach(function (l) {
      opts += '<option value="' + UI.esc(l.id) + '"' + (currentId === l.id ? ' selected' : '') + '>' + UI.esc(l.title) + '</option>';
    });
    opts += '</optgroup>';
  });
  return opts;
};
