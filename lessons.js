/* Lesson list. To add a lesson: drop its .html file in the repository root and add one
   entry here. Nothing else in the app needs to change. */
/* Books a student can be given by the teacher. A lesson that belongs to a book carries
   `book: '<book id>'`; lessons without a `book` are the general course. */
window.BOOKS = [
  { id: 'connect-plus-2p', title: 'Connect plus 2p', titleAr: 'Connect plus 2p', emoji: '📘' }
];

window.LESSONS = [
  {
    id: 'connect-plus-2p-u1',
    order: 1,
    emoji: '🐘',
    title: 'Unit 1 — English Adventure',
    titleAr: 'الوحدة ١ — مغامرة إنجليزية',
    file: 'connect-plus-2p-u1.html',
    book: 'connect-plus-2p',
    noHomework: true
  },
  {
    id: 'connect-plus-2p-u2',
    order: 2,
    emoji: '🦁',
    title: 'Unit 1 — Review & Homework',
    titleAr: 'الوحدة ١ — مراجعة وواجب',
    file: 'connect-plus-2p-u2.html',
    book: 'connect-plus-2p'
  },
  {
    id: 'present-simple',
    order: 1,
    emoji: '☀️',
    title: 'Present Simple — Review',
    titleAr: 'المضارع البسيط',
    file: 'present-simple.html'
  },
  {
    id: 'present-continuous',
    order: 3,
    emoji: '🌤️',
    title: 'Present Continuous Kids',
    titleAr: 'المضارع المستمر',
    file: 'present-continuous-kids.html'
  },
  {
    id: 'present-continuous-review',
    order: 4,
    emoji: '🌈',
    title: 'Present Continuous — Review',
    titleAr: 'المضارع المستمر · مراجعة',
    file: 'present-continuous-review.html'
  },
  {
    id: 'present-simple-kids',
    order: 2,
    emoji: '🎈',
    title: 'Present Simple Kids',
    titleAr: 'المضارع البسيط · لينا وميمى',
    file: 'present-simple-kids.html'
  },
  {
    id: 'past-simple-1',
    order: 5,
    emoji: '🪁',
    title: 'Past Simple — Lesson 1',
    titleAr: 'الماضي البسيط — الدرس ١',
    file: 'past-simple-1.html'
  },
  {
    id: 'past-simple-review',
    order: 6,
    emoji: '🦁',
    title: 'Past Simple — Review',
    titleAr: 'الماضي البسيط · مراجعة',
    file: 'past-simple-review.html'
  },
  {
    id: 'past-continuous-kids',
    order: 7,
    emoji: '🐱',
    title: 'Past Continuous — Lesson 1',
    titleAr: 'الماضي المستمر — الدرس ١',
    file: 'past-continuous-kids.html'
  },
  {
    id: 'past-continuous-review',
    order: 8,
    emoji: '🐶',
    title: 'Past Continuous — Review',
    titleAr: 'الماضي المستمر · مراجعة',
    file: 'past-continuous-review.html'
  },
  {
    id: 'can-cant-kids',
    order: 11,
    emoji: '💪',
    title: "Can / Can't — Lesson 1",
    titleAr: 'أقدر / ما أقدرش — الدرس ١',
    file: 'can-cant-kids.html'
  },
  {
    id: 'can-cant-review',
    order: 12,
    emoji: '🏆',
    title: "Can / Can't — Review",
    titleAr: 'أقدر / ما أقدرش · مراجعة',
    file: 'can-cant-review.html'
  },
  {
    id: 'future-simple-1',
    order: 9,
    emoji: '🎈',
    title: 'Future Simple — Lesson 1',
    titleAr: 'المستقبل البسيط — الدرس ١',
    file: 'future-simple-1.html'
  },
  {
    id: 'future-simple-review',
    order: 10,
    emoji: '🌊',
    title: 'Future Simple — Review',
    titleAr: 'المستقبل البسيط · مراجعة',
    file: 'future-simple-review.html'
  }
];

window.lessonById = function (id) {
  for (var i = 0; i < window.LESSONS.length; i++) {
    if (window.LESSONS[i].id === id) return window.LESSONS[i];
  }
  return null;
};

window.firstLesson = function () {
  /* the general course's first lesson — a book lesson is never "first" for a student */
  var gen = window.LESSONS.filter(function (l) { return !l.book; });
  return (gen.length ? gen : window.LESSONS).slice().sort(function (a, b) { return a.order - b.order; })[0];
};
/* Lesson list. To add a lesson: drop its .html file in the repository root and add one
   entry here. Nothing else in the app needs to change. */
/* Books a student can be given by the teacher. A lesson that belongs to a book carries
   `book: '<book id>'`; lessons without a `book` are the general course. */
window.BOOKS = [
  { id: 'connect-plus-2p', title: 'Connect plus 2p', titleAr: 'Connect plus 2p', emoji: '📘' }
];

window.LESSONS = [
  {
    id: 'connect-plus-2p-u1',
    order: 1,
    emoji: '🐘',
    title: 'Unit 1 — English Adventure',
    titleAr: 'الوحدة ١ — مغامرة إنجليزية',
    file: 'connect-plus-2p-u1.html',
    book: 'connect-plus-2p',
    noHomework: true
  },
  {
    id: 'connect-plus-2p-u2',
    order: 2,
    emoji: '🦁',
    title: 'Unit 1 — Review & Homework',
    titleAr: 'الوحدة ١ — مراجعة وواجب',
    file: 'connect-plus-2p-u2.html',
    book: 'connect-plus-2p'
  },
  {
    id: 'present-simple',
    order: 1,
    emoji: '☀️',
    title: 'Present Simple — Review',
    titleAr: 'المضارع البسيط',
    file: 'present-simple.html'
  },
  {
    id: 'present-continuous',
    order: 3,
    emoji: '🌤️',
    title: 'Present Continuous Kids',
    titleAr: 'المضارع المستمر',
    file: 'present-continuous-kids.html'
  },
  {
    id: 'present-continuous-review',
    order: 4,
    emoji: '🌈',
    title: 'Present Continuous — Review',
    titleAr: 'المضارع المستمر · مراجعة',
    file: 'present-continuous-review.html'
  },
  {
    id: 'present-simple-kids',
    order: 2,
    emoji: '🎈',
    title: 'Present Simple Kids',
    titleAr: 'المضارع البسيط · لينا وميمى',
    file: 'present-simple-kids.html'
  },
  {
    id: 'past-simple-1',
    order: 5,
    emoji: '🪁',
    title: 'Past Simple — Lesson 1',
    titleAr: 'الماضي البسيط — الدرس ١',
    file: 'past-simple-1.html'
  },
  {
    id: 'past-simple-review',
    order: 6,
    emoji: '🦁',
    title: 'Past Simple — Review',
    titleAr: 'الماضي البسيط · مراجعة',
    file: 'past-simple-review.html'
  },
  {
    id: 'past-continuous-kids',
    order: 7,
    emoji: '🐱',
    title: 'Past Continuous — Lesson 1',
    titleAr: 'الماضي المستمر — الدرس ١',
    file: 'past-continuous-kids.html'
  },
  {
    id: 'past-continuous-review',
    order: 8,
    emoji: '🐶',
    title: 'Past Continuous — Review',
    titleAr: 'الماضي المستمر · مراجعة',
    file: 'past-continuous-review.html'
  },
  {
    id: 'can-cant-kids',
    order: 11,
    emoji: '💪',
    title: "Can / Can't — Lesson 1",
    titleAr: 'أقدر / ما أقدرش — الدرس ١',
    file: 'can-cant-kids.html'
  },
  {
    id: 'future-simple-1',
    order: 9,
    emoji: '🎈',
    title: 'Future Simple — Lesson 1',
    titleAr: 'المستقبل البسيط — الدرس ١',
    file: 'future-simple-1.html'
  },
  {
    id: 'future-simple-review',
    order: 10,
    emoji: '🌊',
    title: 'Future Simple — Review',
    titleAr: 'المستقبل البسيط · مراجعة',
    file: 'future-simple-review.html'
  }
];

window.lessonById = function (id) {
  for (var i = 0; i < window.LESSONS.length; i++) {
    if (window.LESSONS[i].id === id) return window.LESSONS[i];
  }
  return null;
};

window.firstLesson = function () {
  /* the general course's first lesson — a book lesson is never "first" for a student */
  var gen = window.LESSONS.filter(function (l) { return !l.book; });
  return (gen.length ? gen : window.LESSONS).slice().sort(function (a, b) { return a.order - b.order; })[0];
};
