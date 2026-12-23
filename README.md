# Mrs Asmaa — English Lessons

The English lessons app for Mrs Asmaa's class. Students open it, tap their name, and continue from
where they stopped. The teacher signs in with a password and sees every student's progress.

Live: https://hossamhhss-dot.github.io/english-lessons/

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Student landing page: the list of names. |
| `student.html` | One student's lessons, progress and "continue" button. |
| `lesson.html` | The lesson shell: opens a lesson, tracks sections, stars and homework. |
| `teacher.html` | Teacher login and dashboard (add/remove students, set each student's lesson, reset progress). |
| `present-simple.html` | Lesson 1: Present Simple review. |
| `lessons.js` | The lesson list. One entry per lesson. |
| `schema.sql` | Database schema and access functions (already applied to the Supabase project). |

## Adding a lesson

1. Put the lesson's `.html` file in the repository root.
2. Add one entry to `lessons.js`:

```js
{ id: 'my-lesson', order: 2, emoji: '🌤️', title: 'My Lesson', titleAr: 'اسم الدرس', file: 'my-lesson.html' }
```

Nothing else changes: the shell finds the lesson's sections, its star counter and its
homework button by itself. See the table below.

| What | How it is found | Optional override |
| --- | --- | --- |
| Sections | every `<section id="...">` | `<section data-lesson-section="id" data-lesson-title="Name">` |
| Section name | the section's `<h2>` or `<h3>` | `data-lesson-title` |
| Stars | the element `#starCount` | `<span data-lesson-stars>12</span>` |
| Homework sheet | first button/link whose text contains "Homework" | `id="openHwTop"` or `id="openHwBody"` |

Keep lessons self-contained (no CDN, no web fonts, no remote images) so they work on a
phone with weak internet.

## How the data is protected

Data and login state live in Supabase (project `english-lessons`). The browser only holds
the public publishable key. Every table is closed to `anon` and `authenticated`; the app
talks only to the functions in `schema.sql`, which run as the table owner.

- A student token is created when a student taps their name and is stored on that device.
  It maps to exactly one student, and the functions refuse to write to any other row.
- Progress only moves forward: sections are added (never removed), stars keep the maximum,
  homework only goes none → printed → done. A student cannot wipe or edit anything.
- Deleting students, resetting progress and setting the current lesson need the teacher
  token, which only the password login issues.

## Local preview

```bash
python3 -m http.server 8000
```
