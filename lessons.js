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
    order: 3,
    emoji: '🐘',
    title: 'Unit 1 — English Adventure',
    titleAr: 'الوحدة ١ — مغامرة إنجليزية',
    file: 'connect-plus-2p-u1.html',
    book: 'connect-plus-2p',
    noHomework: true
  },
  {
    id: 'connect-plus-2p-u2',
    order: 4,
    emoji: '🦁',
    title: 'Unit 1 — Review & Homework',
    titleAr: 'الوحدة ١ — مراجعة وواجب',
    file: 'connect-plus-2p-u2.html',
    book: 'connect-plus-2p'
  },
  {
    id: 'kg-08-numbers-1-6',
    group: 'kg-b',
    order: 12,
    emoji: '🔢',
    title: 'KG · Numbers 1–6',
    titleAr: 'الأرقام من ١ لـ ٦',
    file: 'kg-08-numbers-1-6.html'
  },
  {
    id: 'kg-09-numbers-7-10',
    group: 'kg-b',
    order: 13,
    emoji: '🔟',
    title: 'KG · Numbers 7–10',
    titleAr: 'الأرقام من ٧ لـ ١٠',
    file: 'kg-09-numbers-7-10.html'
  },
  {
    id: 'kg-10-colours-1',
    group: 'kg-b',
    order: 14,
    emoji: '🎨',
    title: 'KG · Colours 1',
    titleAr: 'الألوان: أحمر · أصفر · أخضر · أزرق',
    file: 'kg-10-colours-1.html'
  },
  {
    id: 'kg-11-colours-2',
    group: 'kg-b',
    order: 15,
    emoji: '🌈',
    title: 'KG · Colours 2',
    titleAr: 'الألوان: برتقاني · بنفسجي · بني · أسود · أبيض · بمبي',
    file: 'kg-11-colours-2.html'
  },
  {
    id: 'kg-12-how-many',
    group: 'kg-b',
    order: 16,
    emoji: '🧮',
    title: 'KG · How Many?',
    titleAr: 'فيه كام؟ — عدد من ١ لـ ١٠',
    file: 'kg-12-how-many.html'
  },
  {
    id: 'kg-13-numbers-colours-review',
    group: 'kg-b',
    order: 17,
    emoji: '🏆',
    title: 'KG · Numbers and Colours Review',
    titleAr: 'مراجعة الأرقام والألوان',
    file: 'kg-13-numbers-colours-review.html'
  },
  {
    id: 'kg-14-pets',
    group: 'kg-c',
    order: 18,
    emoji: '🐱',
    title: 'KG · Pets',
    titleAr: 'الحيوانات اللي في البيت',
    file: 'kg-14-pets.html'
  },
  {
    id: 'kg-15-farm-animals',
    group: 'kg-c',
    order: 19,
    emoji: '🐄',
    title: 'KG · Farm Animals',
    titleAr: 'حيوانات المزرعة',
    file: 'kg-15-farm-animals.html'
  },
  {
    id: 'kg-16-wild-animals',
    group: 'kg-c',
    order: 20,
    emoji: '🦁',
    title: 'KG · Wild Animals',
    titleAr: 'الحيوانات في الجنينة',
    file: 'kg-16-wild-animals.html'
  },
  {
    id: 'kg-17-animals-review',
    group: 'kg-c',
    order: 21,
    emoji: '🐾',
    title: 'KG · Animals Review',
    titleAr: 'مراجعة الحيوانات: كبير · صغير · بيطير · بيعوم',
    file: 'kg-17-animals-review.html'
  },
  {
    id: 'kg-18-fruit',
    group: 'kg-d',
    order: 22,
    emoji: '🍎',
    title: 'KG · Fruit',
    titleAr: 'الفواكه',
    file: 'kg-18-fruit.html'
  },
  {
    id: 'kg-19-drinks',
    group: 'kg-d',
    order: 23,
    emoji: '🥛',
    title: 'KG · Drinks',
    titleAr: 'المشروبات',
    file: 'kg-19-drinks.html'
  },
  {
    id: 'kg-20-food',
    group: 'kg-d',
    order: 24,
    emoji: '🍞',
    title: 'KG · Food',
    titleAr: 'الأكل',
    file: 'kg-20-food.html'
  },
  {
    id: 'kg-21-food-review',
    group: 'kg-d',
    order: 25,
    emoji: '🍽',
    title: 'KG · Food Review',
    titleAr: 'مراجعة الأكل: بحب · مش بحب',
    file: 'kg-21-food-review.html'
  },
  {
    id: 'kg-22-my-face',
    group: 'kg-e',
    order: 26,
    emoji: '🙂',
    title: 'KG · My Face',
    titleAr: 'وشي: عين · مناخير · بق · ودن',
    file: 'kg-22-my-face.html'
  },
  {
    id: 'kg-23-my-body',
    group: 'kg-e',
    order: 27,
    emoji: '💪',
    title: 'KG · My Body',
    titleAr: 'جسمي: إيد · رجل · دراع · رِجل',
    file: 'kg-23-my-body.html'
  },
  {
    id: 'kg-24-my-family',
    group: 'kg-e',
    order: 28,
    emoji: '👪',
    title: 'KG · My Family',
    titleAr: 'عيلتي: ماما · بابا · أخت · أخ',
    file: 'kg-24-my-family.html'
  },
  {
    id: 'kg-25-body-family-review',
    group: 'kg-e',
    order: 29,
    emoji: '🧑',
    title: 'KG · Body and Family Review',
    titleAr: 'مراجعة الجسم والعيلة',
    file: 'kg-25-body-family-review.html'
  },
  {
    id: 'kg-26-hello',
    group: 'kg-f',
    order: 30,
    emoji: '👋',
    title: 'KG · Hello and Goodbye',
    titleAr: 'أهلاً · سلام · صباح الخير · تصبح على خير',
    file: 'kg-26-hello.html'
  },
  {
    id: 'kg-27-classroom',
    group: 'kg-f',
    order: 31,
    emoji: '📚',
    title: 'KG · In the Classroom',
    titleAr: 'في الفصل: كتاب · قلم · شنطة · كرسي',
    file: 'kg-27-classroom.html'
  },
  {
    id: 'kg-28-class-actions',
    group: 'kg-f',
    order: 32,
    emoji: '🧍',
    title: 'KG · Sit, Stand, Open',
    titleAr: 'اقعد · اقف · افتح · اقفل · اسمع · بص',
    file: 'kg-28-class-actions.html'
  },
  {
    id: 'kg-29-greetings-review',
    group: 'kg-f',
    order: 33,
    emoji: '🏫',
    title: 'KG · Greetings and Classroom Review',
    titleAr: 'مراجعة: أهلاً وسلام وأدوات الفصل',
    file: 'kg-29-greetings-review.html'
  },
  {
    id: 'kg-30-toys',
    group: 'kg-g',
    order: 34,
    emoji: '🧸',
    title: 'KG · Toys',
    titleAr: 'اللعب: كورة · عروسة · عربية · طيارة ورقية',
    file: 'kg-30-toys.html'
  },
  {
    id: 'kg-31-clothes',
    group: 'kg-g',
    order: 35,
    emoji: '👕',
    title: 'KG · Clothes',
    titleAr: 'الهدوم: تيشيرت · فستان · بنطلون · جزمة',
    file: 'kg-31-clothes.html'
  },
  {
    id: 'kg-32-toys-clothes',
    group: 'kg-g',
    order: 36,
    emoji: '🧥',
    title: 'KG · Put It On',
    titleAr: 'ألبس · اقلع · عندي لعبة',
    file: 'kg-32-toys-clothes.html'
  },
  {
    id: 'kg-33-toys-clothes-review',
    group: 'kg-g',
    order: 37,
    emoji: '🎁',
    title: 'KG · Toys and Clothes Review',
    titleAr: 'مراجعة اللعب والهدوم',
    file: 'kg-33-toys-clothes-review.html'
  },
  {
    id: 'kg-34-weather',
    group: 'kg-h',
    order: 38,
    emoji: '🌦',
    title: 'KG · Weather',
    titleAr: 'الجو: شمس · مطر · ريح · سحاب',
    file: 'kg-34-weather.html'
  },
  {
    id: 'kg-35-hot-cold',
    group: 'kg-h',
    order: 39,
    emoji: '🧊',
    title: 'KG · Hot and Cold',
    titleAr: 'حر · برد',
    file: 'kg-35-hot-cold.html'
  },
  {
    id: 'kg-36-actions',
    group: 'kg-h',
    order: 40,
    emoji: '🏃',
    title: 'KG · Actions',
    titleAr: 'أفعال: يجري · ينط · يعوم · يرقص',
    file: 'kg-36-actions.html'
  },
  {
    id: 'kg-37-weather-actions-review',
    group: 'kg-h',
    order: 41,
    emoji: '🌈',
    title: 'KG · Weather and Actions Review',
    titleAr: 'مراجعة الجو والأفعال',
    file: 'kg-37-weather-actions-review.html'
  },
  {
    id: 'kg-test',
    group: 'kg-h',
    order: 41.5,
    emoji: '🏁',
    level: 'kg',
    title: 'KG · End of Level Test',
    titleAr: 'اختبار آخر مستوى KG',
    file: 'kg-test.html'
  },
  {
    id: 'read-01-sounds-1',
    group: 'read-01',
    order: 42,
    emoji: '🔈',
    level: 'read',
    title: 'Reading · Sounds s a t p i n',
    titleAr: 'أصوات s a t p i n',
    file: 'read-01-sounds-1.html'
  },
  {
    id: 'read-02-sounds-2',
    group: 'read-01',
    order: 43,
    emoji: '🔉',
    level: 'read',
    title: 'Reading · Sounds m d g o c k',
    titleAr: 'أصوات m d g o c k',
    file: 'read-02-sounds-2.html'
  },
  {
    id: 'read-03-sounds-3',
    group: 'read-01',
    order: 44,
    emoji: '🔊',
    level: 'read',
    title: 'Reading · Sounds e u r h b f l',
    titleAr: 'أصوات e u r h b f l',
    file: 'read-03-sounds-3.html'
  },
  {
    id: 'read-04-blend-two',
    group: 'read-02',
    order: 45,
    emoji: '🧩',
    level: 'read',
    title: 'Reading · Blend two sounds',
    titleAr: 'اقرأ صوتين مع بعض',
    file: 'read-04-blend-two.html'
  },
  {
    id: 'read-05-blend-at',
    group: 'read-02',
    order: 46,
    emoji: '🐱',
    level: 'read',
    title: 'Reading · Blend · at family',
    titleAr: 'اقرأ · عيلة at',
    file: 'read-05-blend-at.html'
  },
  {
    id: 'read-06-blend-an-in',
    group: 'read-02',
    order: 47,
    emoji: '🍳',
    level: 'read',
    title: 'Reading · Blend · an and in',
    titleAr: 'اقرأ · an و in',
    file: 'read-06-blend-an-in.html'
  },
  {
    id: 'read-07-blend-ot-un',
    group: 'read-02',
    order: 48,
    emoji: '🌞',
    level: 'read',
    title: 'Reading · Blend · ot and un',
    titleAr: 'اقرأ · ot و un',
    file: 'read-07-blend-ot-un.html'
  },
  {
    id: 'read-08-blend-ig-ed-op',
    group: 'read-02',
    order: 49,
    emoji: '🐷',
    level: 'read',
    title: 'Reading · Blend · ig ed op',
    titleAr: 'اقرأ · ig و ed و op',
    file: 'read-08-blend-ig-ed-op.html'
  },
  {
    id: 'read-09-sight-1',
    group: 'read-03',
    order: 50,
    emoji: '👀',
    level: 'read',
    title: 'Reading · Sight words · the a I and',
    titleAr: 'كلمات نشوفها كتير',
    file: 'read-09-sight-1.html'
  },
  {
    id: 'read-10-sight-2',
    group: 'read-03',
    order: 51,
    emoji: '🟰',
    level: 'read',
    title: 'Reading · Sight words · is it in on',
    titleAr: 'كلمات نشوفها كتير ٢',
    file: 'read-10-sight-2.html'
  },
  {
    id: 'read-11-sentences',
    group: 'read-04',
    order: 52,
    emoji: '📖',
    level: 'read',
    title: 'Reading · My first sentences',
    titleAr: 'أول جمل أقراها',
    file: 'read-11-sentences.html'
  },
  {
    id: 'read-12-first-book',
    group: 'read-04',
    order: 53,
    emoji: '📚',
    level: 'read',
    title: 'Reading · My first book',
    titleAr: 'أول كتاب أقراه',
    file: 'read-12-first-book.html'
  },
  {
    id: 'read-13-vowel-ai-ay',
    group: 'read-05',
    order: 54,
    emoji: '🌧️',
    level: 'read',
    title: 'Reading · Vowel team · ai and ay',
    titleAr: 'الصوت الطويل · ai و ay',
    file: 'read-13-vowel-ai-ay.html'
  },
  {
    id: 'read-14-vowel-ee-ea',
    group: 'read-05',
    order: 55,
    emoji: '🌳',
    level: 'read',
    title: 'Reading · Vowel team · ee and ea',
    titleAr: 'الصوت الطويل · ee و ea',
    file: 'read-14-vowel-ee-ea.html'
  },
  {
    id: 'read-15-vowel-oa-ow',
    group: 'read-05',
    order: 56,
    emoji: '⛵',
    level: 'read',
    title: 'Reading · Vowel team · oa and ow',
    titleAr: 'الصوت الطويل · oa و ow',
    file: 'read-15-vowel-oa-ow.html'
  },
  {
    id: 'read-16-cluster-s',
    group: 'read-06',
    order: 57,
    emoji: '🛑',
    level: 'read',
    title: 'Reading · Clusters · st sp sn sm',
    titleAr: 'حروف مع بعض · st sp sn sm',
    file: 'read-16-cluster-s.html'
  },
  {
    id: 'read-17-cluster-lr',
    group: 'read-06',
    order: 58,
    emoji: '🐸',
    level: 'read',
    title: 'Reading · Clusters · fr fl dr cr',
    titleAr: 'حروف مع بعض · fr fl dr cr',
    file: 'read-17-cluster-lr.html'
  },
  {
    id: 'read-18-cluster-end',
    group: 'read-06',
    order: 59,
    emoji: '🤸',
    level: 'read',
    title: 'Reading · Clusters · mp nd lk nt sk',
    titleAr: 'حروف في الآخر',
    file: 'read-18-cluster-end.html'
  },
  {
    id: 'read-19-silent-e-a-i',
    group: 'read-07',
    order: 60,
    emoji: '🎂',
    level: 'read',
    title: 'Reading · Silent e · a and i',
    titleAr: 'الـ e الساكتة · a و i',
    file: 'read-19-silent-e-a-i.html'
  },
  {
    id: 'read-20-silent-e-o-u',
    group: 'read-07',
    order: 61,
    emoji: '🏠',
    level: 'read',
    title: 'Reading · Silent e · o and u',
    titleAr: 'الـ e الساكتة · o و u',
    file: 'read-20-silent-e-o-u.html'
  },
  {
    id: 'read-21-para-cat',
    group: 'read-08',
    order: 62,
    emoji: '🐱',
    level: 'read',
    title: 'Reading · Read a paragraph · My cat',
    titleAr: 'اقرا فقرة · قطتي',
    file: 'read-21-para-cat.html'
  },
  {
    id: 'read-22-para-rain',
    group: 'read-08',
    order: 63,
    emoji: '🌧️',
    level: 'read',
    title: 'Reading · Read a paragraph · Rain',
    titleAr: 'اقرا فقرة · المطر',
    file: 'read-22-para-rain.html'
  },
  {
    id: 'read-test',
    group: 'read-08',
    order: 63.5,
    emoji: '🏁',
    level: 'read',
    title: 'Reading · End of Level Test',
    titleAr: 'اختبار آخر مستوى القراءة',
    file: 'read-test.html'
  },
  {
    id: 'present-simple',
    group: 'l1-01',
    order: 64,
    emoji: '☀️',
    title: 'Present Simple — Review',
    titleAr: 'المضارع البسيط',
    file: 'present-simple.html'
  },
  {
    id: 'present-continuous',
    group: 'l1-01',
    order: 67,
    emoji: '🌤️',
    title: 'Present Continuous Kids',
    titleAr: 'المضارع المستمر',
    file: 'present-continuous-kids.html'
  },
  {
    id: 'present-continuous-review',
    group: 'l1-01',
    order: 68,
    emoji: '🌈',
    title: 'Present Continuous — Review',
    titleAr: 'المضارع المستمر · مراجعة',
    file: 'present-continuous-review.html'
  },
  {
    id: 'present-simple-kids',
    group: 'l1-01',
    order: 65,
    emoji: '🎈',
    title: 'Present Simple Kids',
    titleAr: 'المضارع البسيط · لينا وميمى',
    file: 'present-simple-kids.html'
  },
  {
    id: 'what-time-is-it',
    group: 'l1-01',
    order: 71,
    emoji: '⏰',
    level: 1,
    title: 'What Time Is It?',
    titleAr: 'الساعة كام؟ — الساعة كاملة ونص والديچيتال',
    file: 'what-time-is-it.html'
  },
  {
    id: 'past-simple-1',
    group: 'l1-02',
    order: 72,
    emoji: '🪁',
    title: 'Past Simple — Lesson 1',
    titleAr: 'الماضي البسيط — الدرس ١',
    file: 'past-simple-1.html'
  },
  {
    id: 'past-simple-review',
    group: 'l1-02',
    order: 73,
    emoji: '🦁',
    title: 'Past Simple — Review',
    titleAr: 'الماضي البسيط · مراجعة',
    file: 'past-simple-review.html'
  },
  {
    id: 'past-continuous-kids',
    group: 'l1-02',
    order: 75,
    emoji: '🐱',
    title: 'Past Continuous — Lesson 1',
    titleAr: 'الماضي المستمر — الدرس ١',
    file: 'past-continuous-kids.html'
  },
  {
    id: 'past-continuous-review',
    group: 'l1-02',
    order: 76,
    emoji: '🐶',
    title: 'Past Continuous — Review',
    titleAr: 'الماضي المستمر · مراجعة',
    file: 'past-continuous-review.html'
  },
  {
    id: 'can-cant-kids',
    group: 'l1-04',
    order: 80,
    emoji: '💪',
    title: "Can / Can't — Lesson 1",
    titleAr: 'أقدر / ما أقدرش — الدرس ١',
    file: 'can-cant-kids.html'
  },
  {
    id: 'can-cant-review',
    group: 'l1-04',
    order: 81,
    emoji: '🏆',
    title: "Can / Can't — Review",
    titleAr: 'أقدر / ما أقدرش · مراجعة',
    file: 'can-cant-review.html'
  },
  {
    id: 'comparatives',
    group: 'l1-05',
    order: 86,
    emoji: '🐇',
    title: 'Comparatives',
    titleAr: 'المقارنة — الدرس ١',
    file: 'comparatives.html'
  },
  {
    id: 'as-as-kids',
    group: 'l1-05',
    order: 87,
    emoji: '👧',
    title: 'As … as',
    titleAr: 'المقارنة — as … as',
    file: 'as-as-kids.html'
  },
  {
    id: 'comparisons-review',
    group: 'l1-05',
    order: 88,
    emoji: '🐭',
    title: 'Comparisons — Review',
    titleAr: 'المقارنة · مراجعة',
    file: 'comparisons-review.html'
  },
  {
    id: 'there-is-are',
    group: 'l1-01',
    order: 66,
    emoji: '🌳',
    title: 'There is / There are',
    titleAr: 'فيه واحد · فيه كتير',
    file: 'there-is-are.html'
  },
  {
    id: 'this-that-these-those',
    group: 'l1-08',
    order: 97,
    emoji: '🪁',
    title: 'This · That · These · Those',
    titleAr: 'ده · دهاك · دول · دولاك',
    file: 'this-that-these-those.html'
  },
  {
    id: 'magic-box',
    group: 'l1-08',
    order: 102,
    emoji: '🎁',
    title: 'The Magic Box — Review',
    titleAr: 'الصندوق السحري · مراجعة',
    file: 'magic-box.html'
  },
  {
    id: 'l1-test',
    group: 'l1-08',
    order: 102.5,
    emoji: '🏁',
    level: '1',
    title: 'Level 1 · End of Level Test',
    titleAr: 'اختبار آخر مستوى ١',
    file: 'l1-test.html'
  },
  {
    id: 'prepositions',
    group: 'l1-08',
    order: 98,
    emoji: '🐱',
    title: 'Prepositions',
    titleAr: 'حروف المكان',
    file: 'prepositions.html'
  },
  {
    id: 'do-does-questions',
    group: 'l1-08',
    order: 99,
    emoji: '❓',
    title: 'Do you …? Does she …?',
    titleAr: 'هل …؟ — do و does',
    file: 'do-does-questions.html'
  },
  {
    id: 'wh-questions',
    group: 'l1-08',
    order: 100,
    emoji: '❓',
    title: 'Wh- Questions',
    titleAr: 'كلمات السؤال — What · Where · When · Who',
    file: 'wh-questions.html'
  },
  {
    id: 'wh-questions-review',
    group: 'l1-08',
    order: 101,
    emoji: '🔎',
    title: 'Wh- Questions Review',
    titleAr: 'كلمات السؤال · مراجعة',
    file: 'wh-questions-review.html'
  },
  {
    id: 'possessive-adjectives',
    group: 'l1-06',
    order: 91,
    emoji: '🎒',
    title: 'Possessive Adjectives',
    titleAr: 'صفات الملكية — my · your · his · her · its · our · their',
    file: 'possessive-adjectives.html'
  },
  {
    id: 'aan-some-any',
    group: 'l1-06',
    order: 89,
    emoji: '🧺',
    title: 'a / an / some / any',
    titleAr: 'a · an · some · any — سلة ميلو ولينا',
    file: 'aan-some-any.html'
  },
  {
    id: 'aan-some-any-review',
    group: 'l1-06',
    order: 90,
    emoji: '🦊',
    title: 'Review: a / an / some / any',
    titleAr: 'مراجعة a · an · some · any — سلة البيك نيك',
    file: 'aan-some-any-review.html'
  },
  {
    id: 'how-much-many',
    group: 'l1-07',
    order: 95,
    emoji: '🌋',
    title: 'How much? How many?',
    titleAr: 'How much · How many — بركان جبل بوب',
    file: 'how-much-many.html'
  },
  {
    id: 'much-many-a-lot-of',
    group: 'l1-07',
    order: 94,
    emoji: '🐉',
    title: 'Much · Many · A Lot Of',
    titleAr: 'much · many · a lot of — قصة بيب',
    file: 'much-many-a-lot-of.html'
  },
  {
    id: 'quantities-review',
    group: 'l1-07',
    order: 96,
    emoji: '🥭',
    title: 'Quantities Review',
    titleAr: 'مراجعة الكميات — many · much · some · any · a few · a little',
    file: 'quantities-review.html'
  },
  {
    id: 'must-mustnt',
    group: 'l1-04',
    order: 83,
    emoji: '🦓',
    title: "Must / Mustn't",
    titleAr: "must · mustn't — قواعد الحديقة",
    file: 'must-mustnt.html'
  },
  {
    id: 'imperatives',
    group: 'l1-04',
    order: 85,
    emoji: '🐶',
    title: 'Imperatives',
    titleAr: "الأوامر — sit · don't · let's · please",
    file: 'imperatives.html'
  },
  {
    id: 'have-got',
    group: 'l1-04',
    order: 82,
    emoji: '🗺️',
    title: 'Have Got / Has Got',
    titleAr: 'have got · has got — خريطة الكنز',
    file: 'have-got.html'
  },
  {
    id: 'should-shouldnt',
    group: 'l1-04',
    order: 84,
    emoji: '🩺',
    title: "Should / Shouldn't",
    titleAr: "should · shouldn't — نصايح لليو",
    file: 'should-shouldnt.html'
  },
  {
    id: 'review-more-words-1',
    level: 'l3',
    group: 'l1-10',
    order: 168,
    emoji: '📝',
    title: 'Review — More Words',
    titleAr: 'مراجعة — كلمات أكتر: must · الأوامر · have got · should',
    file: 'review-more-words-1.html'
  },
  {
    id: 'adverbs-of-frequency',
    group: 'l1-01',
    order: 69,
    emoji: '⏰',
    title: 'Adverbs of Frequency',
    titleAr: 'ظروف التكرار — always · usually · often · sometimes · rarely · never',
    file: 'adverbs-of-frequency.html'
  },
  {
    id: 'object-pronouns',
    group: 'l1-06',
    order: 93,
    emoji: '🐈',
    title: 'Object Pronouns',
    titleAr: 'ضمائر المفعول — me · him · her · us · them',
    file: 'object-pronouns.html'
  },
  {
    id: 'possessive-pronouns',
    group: 'l1-06',
    order: 92,
    emoji: '🧣',
    title: 'Possessive Pronouns',
    titleAr: 'ضمائر الملكية — mine · yours · his · hers · ours · theirs',
    file: 'possessive-pronouns.html'
  },
  {
    id: 'prepositions-of-time',
    group: 'l1-01',
    order: 70,
    emoji: '🎂',
    title: 'Prepositions of Time',
    titleAr: 'حروف الجر للزمن — at · on · in',
    file: 'prepositions-of-time.html'
  },
  {
    id: 'going-to',
    group: 'l1-03',
    order: 79,
    emoji: '🗓️',
    title: 'Going To',
    titleAr: 'المستقبل القريب — going to',
    file: 'going-to.html'
  },
  {
    id: 'present-perfect-review-2',
    level: 'l3',
    group: 'l1-09',
    order: 163,
    emoji: '🏅',
    title: 'Present Perfect Review — More Words',
    titleAr: 'مراجعة المضارع التام — كلمات أكتر',
    file: 'present-perfect-review-2.html'
  },
  {
    id: 'past-simple-irregular',
    group: 'l1-02',
    order: 74,
    emoji: '🚜',
    title: 'Past Simple — Irregular Verbs',
    titleAr: 'الماضي البسيط — أفعال شاذة',
    file: 'past-simple-irregular.html'
  },
  {
    id: 'zero-conditional',
    level: 'l3',
    group: 'l1-09',
    order: 164,
    emoji: '🧪',
    title: 'Zero Conditional',
    titleAr: 'الحالة الصفرية — If + مضارع',
    file: 'zero-conditional.html'
  },
  {
    id: 'first-conditional',
    level: 'l3',
    group: 'l1-09',
    order: 165,
    emoji: '⛅',
    title: 'First Conditional',
    titleAr: 'الحالة الأولى — If + will',
    file: 'first-conditional.html'
  },
  {
    id: 'gerund-infinitive',
    level: 'l3',
    group: 'l1-09',
    order: 166,
    emoji: '🎨',
    title: 'Gerund and Infinitive',
    titleAr: 'المصدر — enjoy + ing · want + to',
    file: 'gerund-infinitive.html'
  },
  {
    id: 'too-enough',
    level: 'l3',
    group: 'l1-09',
    order: 167,
    emoji: '📦',
    title: 'Too and Enough',
    titleAr: 'too · enough — أكتر من اللازم وكفاية',
    file: 'too-enough.html'
  },
  {
    id: 'l2-01-welcome-home',
    order: 103,
    emoji: '🏠',
    level: 2,
    title: 'L2 · Welcome Home',
    titleAr: 'المستوى ٢ · أهلاً بالبيت — a · an · the',
    file: 'l2-01-welcome-home.html'
  },
  {
    id: 'l2-02-where-is-it',
    order: 104,
    emoji: '🐾',
    level: 2,
    title: 'L2 · Whose Is It?',
    titleAr: "المستوى ٢ · بتاعة مين؟ — 's",
    file: 'l2-02-where-is-it.html'
  },
  {
    id: 'l2-03-my-room',
    order: 105,
    emoji: '🛏️',
    level: 2,
    title: 'L2 · My Room',
    titleAr: 'المستوى ٢ · أوضتي — the مع الحاجات المعروفة',
    file: 'l2-03-my-room.html'
  },
  {
    id: 'l2-04-write-about-your-home',
    order: 106,
    emoji: '✍️',
    level: 2,
    title: 'L2 · Write About Your Home',
    titleAr: 'المستوى ٢ · اكتب عن بيتك',
    file: 'l2-04-write-about-your-home.html'
  },
  {
    id: 'l2-05-unit-1-review',
    order: 107,
    emoji: '🏅',
    level: 2,
    title: 'L2 · Unit 1 Review & Test',
    titleAr: 'المستوى ٢ · اختبار الوحدة ١',
    file: 'l2-05-unit-1-review.html'
  },
  {
    id: 'placement-test',
    order: 1,
    emoji: '🎯',
    level: 1,
    title: 'Placement Test · Where Do I Start?',
    titleAr: 'اختبار تحديد المستوى',
    file: 'placement-test.html'
  },
  {
    id: 'kg-01-letters-a-f',
    group: 'kg-a',
    order: 5,
    emoji: '🔤',
    title: 'KG · A–F',
    titleAr: 'الحروف A · B · C · D · E · F',
    file: 'kg-01-letters-a-f.html'
  },
  {
    id: 'kg-07-day-and-night',
    group: 'kg-b',
    order: 11,
    emoji: '🌅',
    title: 'KG · Day and Night',
    titleAr: 'الصبح · بعد الضهر · المغرب · بالليل',
    file: 'kg-07-day-and-night.html'
  },
  {
    id: 'kg-02-letters-g-l',
    group: 'kg-a',
    order: 6,
    emoji: '🔤',
    title: 'KG · G–L',
    titleAr: 'الحروف G · H · I · J · K · L',
    file: 'kg-02-letters-g-l.html'
  },
  {
    id: 'kg-03-letters-m-r',
    group: 'kg-a',
    order: 7,
    emoji: '🔤',
    title: 'KG · M–R',
    titleAr: 'الحروف M · N · O · P · Q · R',
    file: 'kg-03-letters-m-r.html'
  },
  {
    id: 'kg-04-letters-s-x',
    group: 'kg-a',
    order: 8,
    emoji: '🔤',
    title: 'KG · S–X',
    titleAr: 'الحروف S · T · U · V · W · X',
    file: 'kg-04-letters-s-x.html'
  },
  {
    id: 'kg-05-letters-y-z',
    group: 'kg-a',
    order: 9,
    emoji: '🔤',
    title: 'KG · Y–Z',
    titleAr: 'الحروف Y · Z',
    file: 'kg-05-letters-y-z.html'
  },
  {
    id: 'kg-06-review-a-z',
    group: 'kg-a',
    order: 10,
    emoji: '⭐',
    title: 'KG · Review A–Z',
    titleAr: 'مراجعة الحروف A – Z',
    file: 'kg-06-review-a-z.html'
  },
  {
    id: 'l2-06-one-and-many',
    order: 108,
    emoji: '🧸',
    level: 2,
    title: 'L2 · One and Many',
    titleAr: 'المستوى ٢ · الجمع: s · es · ies · children',
    file: 'l2-06-one-and-many.html'
  },
  {
    id: 'l2-07-at-school',
    order: 109,
    emoji: '🏫',
    level: 2,
    title: 'L2 · At School',
    titleAr: 'المستوى ٢ · المدرسة: المواد والأماكن',
    file: 'l2-07-at-school.html'
  },
  {
    id: 'l2-08-i-have-to',
    order: 110,
    emoji: '✅',
    level: 2,
    title: 'L2 · I Have To',
    titleAr: 'المستوى ٢ · لازم: have to / has to',
    file: 'l2-08-i-have-to.html'
  },
  {
    id: 'l2-09-my-school-day',
    order: 111,
    emoji: '✍️',
    level: 2,
    title: 'L2 · My School Day',
    titleAr: 'المستوى ٢ · اكتب عن يومك في المدرسة',
    file: 'l2-09-my-school-day.html'
  },
  {
    id: 'l2-10-unit-2-review',
    order: 112,
    emoji: '🏅',
    level: 2,
    title: 'L2 · Unit 2 Review & Test',
    titleAr: 'المستوى ٢ · اختبار الوحدة ٢',
    file: 'l2-10-unit-2-review.html'
  },
  {
    id: 'l2-11-what-time-is-it',
    order: 113,
    emoji: '🕢',
    level: 2,
    title: 'L2 · What Time Is It?',
    titleAr: 'المستوى ٢ · الساعة كام؟ ونص وربع',
    file: 'l2-11-what-time-is-it.html'
  },
  {
    id: 'l2-12-yesterday-at-home',
    order: 114,
    emoji: '🏚️',
    level: 2,
    title: 'L2 · Yesterday at Home',
    titleAr: 'المستوى ٢ · امبارح: there was / there were',
    file: 'l2-12-yesterday-at-home.html'
  },
  {
    id: 'l2-13-will-or-going-to',
    order: 115,
    emoji: '🔮',
    level: 2,
    title: 'L2 · Will or Going To?',
    titleAr: 'المستوى ٢ · will ولا going to؟',
    file: 'l2-13-will-or-going-to.html'
  },
  {
    id: 'l2-14-my-day-in-order',
    order: 116,
    emoji: '✍️',
    level: 2,
    title: 'L2 · My Day in Order',
    titleAr: 'المستوى ٢ · اكتب: امبارح · النهاردة · بكرة',
    file: 'l2-14-my-day-in-order.html'
  },
  {
    id: 'l2-15-unit-3-review',
    order: 117,
    emoji: '🏅',
    level: 2,
    title: 'L2 · Unit 3 Review & Test',
    titleAr: 'المستوى ٢ · اختبار الوحدة ٣',
    file: 'l2-15-unit-3-review.html'
  },
  {
    id: 'l2-16-out-and-about',
    order: 118,
    emoji: '🚶',
    level: 2,
    title: 'L2 · Out and About',
    titleAr: 'المستوى ٢ · كلمات الحركة: into · out of · along',
    file: 'l2-16-out-and-about.html'
  },
  {
    id: 'l2-17-excuse-me-where-is-it',
    order: 119,
    emoji: '🧭',
    level: 2,
    title: 'L2 · Excuse Me, Where Is It?',
    titleAr: 'المستوى ٢ · اسأل عن الطريق بأدب',
    file: 'l2-17-excuse-me-where-is-it.html'
  },
  {
    id: 'l2-18-do-you-does-she',
    order: 120,
    emoji: '❓',
    level: 2,
    title: 'L2 · Do You? Does She?',
    titleAr: 'المستوى ٢ · أسئلة do / does',
    file: 'l2-18-do-you-does-she.html'
  },
  {
    id: 'l2-19-a-note-to-my-friend',
    order: 121,
    emoji: '✍️',
    level: 2,
    title: 'L2 · A Note to My Friend',
    titleAr: 'المستوى ٢ · اكتب ورقة فيها الطريق',
    file: 'l2-19-a-note-to-my-friend.html'
  },
  {
    id: 'l2-20-unit-4-review',
    order: 122,
    emoji: '🏅',
    level: 2,
    title: 'L2 · Unit 4 Review & Test',
    titleAr: 'المستوى ٢ · اختبار الوحدة ٤',
    file: 'l2-20-unit-4-review.html'
  },
  {
    id: 'l2-21-whats-the-weather-like',
    order: 123,
    emoji: '🌤️',
    level: 2,
    title: "L2 · What's the Weather Like?",
    titleAr: 'المستوى ٢ · الجو عامل إيه؟',
    file: 'l2-21-whats-the-weather-like.html'
  },
  {
    id: 'l2-22-four-seasons',
    order: 124,
    emoji: '🍂',
    level: 2,
    title: 'L2 · Four Seasons',
    titleAr: 'المستوى ٢ · الفصول الأربعة واللبس',
    file: 'l2-22-four-seasons.html'
  },
  {
    id: 'l2-23-now-or-always',
    order: 125,
    emoji: '⏰',
    level: 2,
    title: 'L2 · Now or Always',
    titleAr: 'المستوى ٢ · دلوقتي ولا دايمًا؟',
    file: 'l2-23-now-or-always.html'
  },
  {
    id: 'l2-24-my-weather-diary',
    order: 126,
    emoji: '📔',
    level: 2,
    title: 'L2 · My Weather Diary',
    titleAr: 'المستوى ٢ · اكتب يوميات الجو',
    file: 'l2-24-my-weather-diary.html'
  },
  {
    id: 'l2-25-unit-5-review',
    order: 127,
    emoji: '🏅',
    level: 2,
    title: 'L2 · Unit 5 Review & Test',
    titleAr: 'المستوى ٢ · اختبار الوحدة ٥',
    file: 'l2-25-unit-5-review.html'
  },
  {
    id: 'l2-26-when-i-was-little',
    order: 128,
    emoji: '🧒',
    level: 2,
    title: "L2 · When I Was Little",
    titleAr: 'المستوى ٢ · used to: لما كنت صغير',
    file: 'l2-26-when-i-was-little.html'
  },
  {
    id: 'l2-27-i-couldnt-then',
    order: 129,
    emoji: '💪',
    level: 2,
    title: "L2 · I Couldn't Then",
    titleAr: "المستوى ٢ · could / couldn't",
    file: 'l2-27-i-couldnt-then.html'
  },
  {
    id: 'l2-28-the-red-one',
    order: 130,
    emoji: '🛍️',
    level: 2,
    title: "L2 · The Red One",
    titleAr: 'المستوى ٢ · one / ones: أنهي واحدة؟',
    file: 'l2-28-the-red-one.html'
  },
  {
    id: 'l2-29-my-story',
    order: 131,
    emoji: '📖',
    level: 2,
    title: "L2 · My Story",
    titleAr: 'المستوى ٢ · اكتب قصتك',
    file: 'l2-29-my-story.html'
  },
  {
    id: 'l2-30-unit-6-review',
    order: 132,
    emoji: '🏅',
    level: 2,
    title: "L2 · Unit 6 Review & Test",
    titleAr: 'المستوى ٢ · اختبار الوحدة ٦',
    file: 'l2-30-unit-6-review.html'
  },
  {
    id: 'l2-31-my-body',
    order: 133,
    emoji: '🩺',
    level: 2,
    title: "L2 · My Body",
    titleAr: 'المستوى ٢ · الجسم: فيه إيه؟',
    file: 'l2-31-my-body.html'
  },
  {
    id: 'l2-32-how-long-how-far',
    order: 134,
    emoji: '📏',
    level: 2,
    title: "L2 · How Long? How Far?",
    titleAr: 'المستوى ٢ · قد إيه؟ وقت ومسافة',
    file: 'l2-32-how-long-how-far.html'
  },
  {
    id: 'l2-33-at-the-doctors',
    order: 135,
    emoji: '🏥',
    level: 2,
    title: "L2 · At the Doctor's",
    titleAr: 'المستوى ٢ · ميعاد الدكتور والجدول',
    file: 'l2-33-at-the-doctors.html'
  },
  {
    id: 'l2-34-im-not-feeling-well',
    order: 136,
    emoji: '✍️',
    level: 2,
    title: "L2 · I'm Not Feeling Well",
    titleAr: 'المستوى ٢ · اكتب رسالة لصاحبك',
    file: 'l2-34-im-not-feeling-well.html'
  },
  {
    id: 'l2-35-unit-7-review',
    order: 137,
    emoji: '🏅',
    level: 2,
    title: "L2 · Unit 7 Review & Test",
    titleAr: 'المستوى ٢ · اختبار الوحدة ٧',
    file: 'l2-35-unit-7-review.html'
  },
  {
    id: 'l2-36-jobs',
    order: 138,
    emoji: '👷',
    level: 2,
    title: "L2 · Jobs",
    titleAr: 'المستوى ٢ · المهن: بيشتغل إيه؟',
    file: 'l2-36-jobs.html'
  },
  {
    id: 'l2-37-a-job-advert',
    order: 139,
    emoji: '📰',
    level: 2,
    title: "L2 · A Job Advert",
    titleAr: 'المستوى ٢ · اقرا إعلان شغل',
    file: 'l2-37-a-job-advert.html'
  },
  {
    id: 'l2-38-who-is-it',
    order: 140,
    emoji: '🎧',
    level: 2,
    title: "L2 · Who Is It?",
    titleAr: 'المستوى ٢ · اسمع وخمّن المهنة',
    file: 'l2-38-who-is-it.html'
  },
  {
    id: 'l2-39-the-job-i-want',
    order: 141,
    emoji: '✍️',
    level: 2,
    title: "L2 · The Job I Want",
    titleAr: 'المستوى ٢ · اكتب عن الشغل اللي عايزه',
    file: 'l2-39-the-job-i-want.html'
  },
  {
    id: 'l2-40-unit-8-review',
    order: 142,
    emoji: '🏅',
    level: 2,
    title: "L2 · Unit 8 Review & Test",
    titleAr: 'المستوى ٢ · اختبار الوحدة ٨',
    file: 'l2-40-unit-8-review.html'
  },
  {
    id: 'l2-41-how-do-you-feel',
    order: 143,
    emoji: '😊',
    level: 2,
    title: "L2 · How Do You Feel?",
    titleAr: 'المستوى ٢ · إحساسك إيه؟',
    file: 'l2-41-how-do-you-feel.html'
  },
  {
    id: 'l2-42-two-friends',
    order: 144,
    emoji: '🤝',
    level: 2,
    title: "L2 · Two Friends",
    titleAr: 'المستوى ٢ · قصة صاحبين: مشكلة وحل',
    file: 'l2-42-two-friends.html'
  },
  {
    id: 'l2-43-how-does-he-feel',
    order: 145,
    emoji: '🎧',
    level: 2,
    title: "L2 · How Does He Feel?",
    titleAr: 'المستوى ٢ · اسمع السبب واعرف الإحساس',
    file: 'l2-43-how-does-he-feel.html'
  },
  {
    id: 'l2-44-a-message-to-a-friend',
    order: 146,
    emoji: '✍️',
    level: 2,
    title: "L2 · A Message to a Friend",
    titleAr: 'المستوى ٢ · اكتب رسالة طيبة لصاحبك',
    file: 'l2-44-a-message-to-a-friend.html'
  },
  {
    id: 'l2-45-unit-9-review',
    order: 147,
    emoji: '🏅',
    level: 2,
    title: "L2 · Unit 9 Review & Test",
    titleAr: 'المستوى ٢ · اختبار الوحدة ٩',
    file: 'l2-45-unit-9-review.html'
  },
  {
    id: 'l2-46-how-do-you-travel',
    order: 148,
    emoji: '🚌',
    level: 2,
    title: "L2 · How Do You Travel?",
    titleAr: 'المستوى ٢ · بتروح إزاي؟ by bus / on foot',
    file: 'l2-46-how-do-you-travel.html'
  },
  {
    id: 'l2-47-my-journey',
    order: 149,
    emoji: '🎫',
    level: 2,
    title: "L2 · My Journey",
    titleAr: 'المستوى ٢ · اقرا تذكرة وخط سير',
    file: 'l2-47-my-journey.html'
  },
  {
    id: 'l2-48-the-announcement',
    order: 150,
    emoji: '📢',
    level: 2,
    title: "L2 · The Announcement",
    titleAr: 'المستوى ٢ · اسمع الإعلان واعرف الوسيلة',
    file: 'l2-48-the-announcement.html'
  },
  {
    id: 'l2-49-my-trip',
    order: 151,
    emoji: '✍️',
    level: 2,
    title: "L2 · My Trip",
    titleAr: 'المستوى ٢ · اكتب عن رحلتك',
    file: 'l2-49-my-trip.html'
  },
  {
    id: 'l2-50-unit-10-review',
    order: 152,
    emoji: '🏅',
    level: 2,
    title: "L2 · Unit 10 Review & Test",
    titleAr: 'المستوى ٢ · اختبار الوحدة ١٠',
    file: 'l2-50-unit-10-review.html'
  },
  {
    id: 'l2-51-at-the-shop',
    order: 153,
    emoji: '🛒',
    level: 2,
    title: "L2 · At the Shop",
    titleAr: 'المستوى ٢ · في المحل: سعر وباقي وفاتورة',
    file: 'l2-51-at-the-shop.html'
  },
  {
    id: 'l2-52-the-shopping-list',
    order: 154,
    emoji: '📝',
    level: 2,
    title: "L2 · The Shopping List",
    titleAr: 'المستوى ٢ · لستة وإجمالي',
    file: 'l2-52-the-shopping-list.html'
  },
  {
    id: 'l2-53-how-much-is-it',
    order: 155,
    emoji: '🎧',
    level: 2,
    title: "L2 · How Much Is It?",
    titleAr: 'المستوى ٢ · اسمع السعر واعرف الحاجة',
    file: 'l2-53-how-much-is-it.html'
  },
  {
    id: 'l2-54-my-shopping-list',
    order: 156,
    emoji: '✍️',
    level: 2,
    title: "L2 · My Shopping List",
    titleAr: 'المستوى ٢ · اكتب لستة بأسعار',
    file: 'l2-54-my-shopping-list.html'
  },
  {
    id: 'l2-55-unit-11-review',
    order: 157,
    emoji: '🏅',
    level: 2,
    title: "L2 · Unit 11 Review & Test",
    titleAr: 'المستوى ٢ · اختبار الوحدة ١١',
    file: 'l2-55-unit-11-review.html'
  },
  {
    id: 'l2-56-the-big-review-story',
    order: 158,
    emoji: '📖',
    level: 2,
    title: "L2 · The Big Review Story",
    titleAr: 'المستوى ٢ · قصة مراجعة لكل المستوى',
    file: 'l2-56-the-big-review-story.html'
  },
  {
    id: 'l2-57-listen-and-choose',
    order: 159,
    emoji: '🎧',
    level: 2,
    title: "L2 · Listen and Choose",
    titleAr: 'المستوى ٢ · اسمع واختار',
    file: 'l2-57-listen-and-choose.html'
  },
  {
    id: 'l2-58-tell-me-about-you',
    order: 160,
    emoji: '🗣️',
    level: 2,
    title: "L2 · Tell Me About You",
    titleAr: 'المستوى ٢ · اتكلم عن نفسك',
    file: 'l2-58-tell-me-about-you.html'
  },
  {
    id: 'l2-59-about-me',
    order: 161,
    emoji: '✍️',
    level: 2,
    title: "L2 · About Me",
    titleAr: 'المستوى ٢ · اكتب فقرة عنك',
    file: 'l2-59-about-me.html'
  },
  {
    id: 'l2-60-final-test',
    order: 162,
    emoji: '🏆',
    level: 2,
    title: "L2 · Final Test",
    titleAr: 'المستوى ٢ · الاختبار النهائي للمستوى ٢',
    file: 'l2-60-final-test.html'
  },
  {
    id: 'review-more-words-2',
    level: 'l3',
    group: 'l1-10',
    order: 169,
    emoji: '🏆',
    title: 'Review — More Words (All of It)',
    titleAr: 'مراجعة كبيرة — كل اللي فات',
    file: 'review-more-words-2.html'
  },
  {
    id: 'future-simple-1',
    group: 'l1-03',
    order: 77,
    emoji: '🎈',
    title: 'Future Simple — Lesson 1',
    titleAr: 'المستقبل البسيط — الدرس ١',
    file: 'future-simple-1.html'
  },
  {
    id: 'future-simple-review',
    group: 'l1-03',
    order: 78,
    emoji: '🌊',
    title: 'Future Simple — Review',
    titleAr: 'المستقبل البسيط · مراجعة',
    file: 'future-simple-review.html'
  },
  {
    id: 'l3-01-used-to',
    group: 'l3-01',
    order: 170,
    emoji: '📘',
    level: 'l3',
    title: 'Used To',
    titleAr: 'قواعد B1 · Used To',
    file: 'l3-01-used-to.html'
  },
  {
    id: 'l3-02-past-perfect',
    group: 'l3-01',
    order: 171,
    emoji: '📘',
    level: 'l3',
    title: 'Past Perfect',
    titleAr: 'قواعد B1 · Past Perfect',
    file: 'l3-02-past-perfect.html'
  },
  {
    id: 'l3-03-second-conditional',
    group: 'l3-01',
    order: 172,
    emoji: '📘',
    level: 'l3',
    title: 'Second Conditional',
    titleAr: 'قواعد B1 · Second Conditional',
    file: 'l3-03-second-conditional.html'
  },
  {
    id: 'l3-04-passive-voice',
    group: 'l3-01',
    order: 173,
    emoji: '📘',
    level: 'l3',
    title: 'Passive Voice',
    titleAr: 'قواعد B1 · Passive Voice',
    file: 'l3-04-passive-voice.html'
  },
  {
    id: 'l3-05-relative-clauses',
    group: 'l3-01',
    order: 174,
    emoji: '📘',
    level: 'l3',
    title: 'Relative Clauses',
    titleAr: 'قواعد B1 · Relative Clauses',
    file: 'l3-05-relative-clauses.html'
  },
  {
    id: 'l3-06-reported-speech',
    group: 'l3-01',
    order: 175,
    emoji: '📘',
    level: 'l3',
    title: 'Reported Speech',
    titleAr: 'قواعد B1 · Reported Speech',
    file: 'l3-06-reported-speech.html'
  },
  {
    id: 'l3-07-question-tags',
    group: 'l3-01',
    order: 176,
    emoji: '📘',
    level: 'l3',
    title: 'Question Tags',
    titleAr: 'قواعد B1 · Question Tags',
    file: 'l3-07-question-tags.html'
  },
  {
    id: 'l3-08-present-perfect-continuous',
    group: 'l3-01',
    order: 177,
    emoji: '📘',
    level: 'l3',
    title: 'Present Perfect Continuous',
    titleAr: 'قواعد B1 · Present Perfect Continuous',
    file: 'l3-08-present-perfect-continuous.html'
  },
  {
    id: 'l3-09-linking-words',
    group: 'l3-01',
    order: 178,
    emoji: '📘',
    level: 'l3',
    title: 'Linking Words',
    titleAr: 'قواعد B1 · Linking Words',
    file: 'l3-09-linking-words.html'
  },
  {
    id: 'l3-test',
    group: 'l3-01',
    order: 178.5,
    emoji: '🏁',
    level: 'l3',
    title: 'Level 3 · End of Level Test',
    titleAr: 'اختبار آخر مستوى ٣',
    file: 'l3-test.html'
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
