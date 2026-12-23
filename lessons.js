/* Lesson list. To add a lesson: drop its .html file in the repository root and add one
   entry here. Nothing else in the app needs to change. */
window.LESSONS = [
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
  }
];

window.lessonById = function (id) {
  for (var i = 0; i < window.LESSONS.length; i++) {
    if (window.LESSONS[i].id === id) return window.LESSONS[i];
  }
  return null;
};

window.firstLesson = function () {
  return window.LESSONS.slice().sort(function (a, b) { return a.order - b.order; })[0];
};
