# Backups and recovery

The lessons live in this repository and can always be redeployed from it. The **student data**
does not: it sits in the Supabase project `yvndcqiprmtbiwqwugkm` (free tier, which keeps no
backups of its own). This note says where the copies are and how to put them back.

## Where the copies are

- Drive folder: **English Lessons Backups**, inside **English Lessons**, on `arwaasil2024@gmail.com`.
  It is private: no link sharing, only that account. It holds PINs, so it stays that way.
- One file per run, named `english-students-YYYY-MM-DD_HHMM.json` (JSON, about 30–60 KB).
- Cadence: weekly. The last **four** files are kept; older ones are moved to the Drive trash.

## What is in a file

```json
{
  "backup": { "app": "...", "supabase_project": "...", "exported_at": "...", "counts": { ... } },
  "data": { "students": [ { ... } ] }
}
```

Each entry of `data.students` carries:

| in the file | goes back into the table |
| --- | --- |
| `id`, `name`, `pin`, `book`, `current_lesson`, `created_at`, `last_seen_at` | `students` |
| `lessons[]` (the lesson ids open for that student) | `student_lessons` |
| `progress[]` — `lesson_id`, `sections_done`, `sections_total`, `section_titles`, `stars`, `homework_state`, `homework_at`, `homework_score`, `homework_max`, `homework_detail`, `updated_at` | `progress` |
| `notes[]` — `lesson_id`, `body`, `created_at`, `updated_at` | `notes` |

Not in the file, on purpose: `device_tokens` (students simply log in again with their PIN),
`teacher_auth` and `teacher_sessions` (the teacher password is set again from the panel),
`student_commands` (transient queue).

## Restoring

1. Download the newest `english-students-*.json` from the Drive folder.
2. In Supabase → project `yvndcqiprmtbiwqwugkm` → SQL editor, paste the file's `data` object
   into the script below as `:payload`, and run it. It is safe to run on a project that already
   has rows: students and progress are merged by their keys, unlocks and notes are only added.
3. Tell the students to log in with their PIN. Set the teacher password from the teacher page
   (it goes through `teacher_set_password`, which needs one teacher session: log in first, or
   re-run the `teacher_auth` bootstrap at the top of `schema.sql`).

```sql
-- :payload is the "data" object from the backup file
with payload as (
  select :'payload'::jsonb as j
)
-- students
insert into public.students (id, name, pin, book, current_lesson, created_at)
select (s->>'id')::uuid, s->>'name', s->>'pin', s->>'book', s->>'current_lesson',
       coalesce((s->>'created_at')::timestamptz, now())
from payload, jsonb_array_elements(j->'students') s
on conflict (id) do update
  set name = excluded.name, pin = excluded.pin, book = excluded.book,
      current_lesson = excluded.current_lesson;

-- which lessons are open
with payload as (select :'payload'::jsonb as j)
insert into public.student_lessons (student_id, lesson_id)
select (s->>'id')::uuid, l
from payload, jsonb_array_elements(j->'students') s, jsonb_array_elements_text(s->'lessons') l
on conflict do nothing;

-- progress: sections, stars, homework answers
with payload as (select :'payload'::jsonb as j)
insert into public.progress (student_id, lesson_id, sections_done, sections_total, section_titles,
                             stars, homework_state, homework_at, homework_score, homework_max,
                             homework_detail, updated_at)
select (s->>'id')::uuid, p->>'lesson_id',
       coalesce(array(select jsonb_array_elements_text(p->'sections_done')), '{}'),
       coalesce((p->>'sections_total')::int, 0),
       coalesce(p->'section_titles', '{}'::jsonb),
       coalesce((p->>'stars')::int, 0),
       coalesce(p->>'homework_state', 'none'),
       (p->>'homework_at')::timestamptz,
       (p->>'homework_score')::int,
       (p->>'homework_max')::int,
       p->'homework_detail',
       coalesce((p->>'updated_at')::timestamptz, now())
from payload, jsonb_array_elements(j->'students') s, jsonb_array_elements(s->'progress') p
on conflict (student_id, lesson_id) do update
  set sections_done = excluded.sections_done, sections_total = excluded.sections_total,
      section_titles = excluded.section_titles, stars = excluded.stars,
      homework_state = excluded.homework_state, homework_at = excluded.homework_at,
      homework_score = excluded.homework_score, homework_max = excluded.homework_max,
      homework_detail = excluded.homework_detail, updated_at = excluded.updated_at;

-- parent notes
with payload as (select :'payload'::jsonb as j)
insert into public.notes (student_id, lesson_id, body, created_at, updated_at)
select (s->>'id')::uuid, n->>'lesson_id', n->>'body',
       coalesce((n->>'created_at')::timestamptz, now()),
       coalesce((n->>'updated_at')::timestamptz, now())
from payload, jsonb_array_elements(j->'students') s, jsonb_array_elements(s->'notes') n;
```

Check afterwards: the teacher page should list the same students with their stars, and one
student's lesson page should show her sections, stars and homework answers as before.
