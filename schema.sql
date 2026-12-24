-- English Lessons app: schema + access functions
-- All data access goes through SECURITY DEFINER functions below.
-- Direct table access is revoked from anon/authenticated; RLS is on as a second lock.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  sort_order int not null default 0,
  current_lesson text,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create table if not exists public.progress (
  student_id uuid not null references public.students(id) on delete cascade,
  lesson_id text not null,
  sections_done text[] not null default '{}',
  sections_total int not null default 0,
  section_titles jsonb not null default '{}'::jsonb,
  stars int not null default 0,
  homework_state text not null default 'none' check (homework_state in ('none','printed','done')),
  homework_at timestamptz,
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

create table if not exists public.device_tokens (
  token_hash text primary key,
  student_id uuid not null references public.students(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index if not exists device_tokens_student_idx on public.device_tokens(student_id);

create table if not exists public.teacher_auth (
  id int primary key check (id = 1),
  password_hash text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.teacher_sessions (
  token_hash text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

alter table public.students enable row level security;
alter table public.progress enable row level security;
alter table public.device_tokens enable row level security;
alter table public.teacher_auth enable row level security;
alter table public.teacher_sessions enable row level security;

revoke all on public.students, public.progress, public.device_tokens, public.teacher_auth, public.teacher_sessions from anon, authenticated;

-- ---------- student side ----------

create or replace function public.app_students()
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.sort_order, s.created_at), '[]'::jsonb)
  from public.students s
  where s.archived_at is null;
$$;

create or replace function public._student_from_token(p_token text)
returns uuid language sql security definer set search_path = public, pg_temp as $$
  select dt.student_id from public.device_tokens dt
  where dt.token_hash = md5(coalesce(p_token, '')) limit 1;
$$;

create or replace function public.student_enter(p_student uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_name text; v_token text;
begin
  select s.name into v_name from public.students s where s.id = p_student and s.archived_at is null;
  if v_name is null then raise exception 'student_not_found'; end if;
  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.device_tokens(token_hash, student_id) values (md5(v_token), p_student);
  return jsonb_build_object('token', v_token, 'student', jsonb_build_object('id', p_student, 'name', v_name));
end $$;

create or replace function public.student_state(p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid; v jsonb;
begin
  v_sid := public._student_from_token(p_token);
  if v_sid is null then raise exception 'bad_token'; end if;
  update public.device_tokens set last_seen_at = now() where token_hash = md5(p_token);
  select jsonb_build_object(
    'student', (select jsonb_build_object('id', s.id, 'name', s.name, 'current_lesson', s.current_lesson)
                from public.students s where s.id = v_sid),
    'progress', coalesce((select jsonb_agg(jsonb_build_object(
        'lesson_id', p.lesson_id,
        'sections_done', p.sections_done,
        'sections_total', p.sections_total,
        'section_titles', p.section_titles,
        'stars', p.stars,
        'homework_state', p.homework_state,
        'homework_at', p.homework_at,
        'updated_at', p.updated_at) order by p.lesson_id)
      from public.progress p where p.student_id = v_sid), '[]'::jsonb)
  ) into v;
  return v;
end $$;

create or replace function public.save_progress(
  p_token text,
  p_lesson text,
  p_sections text[] default null,
  p_stars int default null,
  p_homework text default null,
  p_sections_total int default null,
  p_titles jsonb default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid; v_row public.progress; v_all text[];
begin
  v_sid := public._student_from_token(p_token);
  if v_sid is null then raise exception 'bad_token'; end if;
  if p_lesson is null or char_length(p_lesson) > 64 then raise exception 'bad_lesson'; end if;
  if p_homework is not null and p_homework not in ('none', 'printed', 'done') then raise exception 'bad_homework'; end if;

  insert into public.progress(student_id, lesson_id) values (v_sid, p_lesson)
  on conflict (student_id, lesson_id) do nothing;

  select coalesce(array_agg(distinct x order by x), '{}') into v_all
  from unnest(
    coalesce((select p.sections_done from public.progress p where p.student_id = v_sid and p.lesson_id = p_lesson), '{}'::text[])
    || coalesce(p_sections, '{}'::text[])) x
  where x is not null and char_length(x) between 1 and 64;

  update public.progress p set
    sections_done = v_all[1:60],
    sections_total = greatest(p.sections_total, least(coalesce(p_sections_total, 0), 200)),
    section_titles = coalesce(p.section_titles, '{}'::jsonb) || coalesce(p_titles, '{}'::jsonb),
    stars = greatest(p.stars, least(coalesce(p_stars, 0), 999)),
    homework_state = case
      when p_homework is null or p_homework = 'none' then p.homework_state
      when p.homework_state = 'done' then 'done'
      else p_homework end,
    homework_at = case
      when p_homework is not null and p_homework <> 'none' and p.homework_state <> p_homework then now()
      else p.homework_at end,
    updated_at = now()
  where p.student_id = v_sid and p.lesson_id = p_lesson
  returning * into v_row;

  return jsonb_build_object(
    'lesson_id', v_row.lesson_id,
    'sections_done', v_row.sections_done,
    'sections_total', v_row.sections_total,
    'section_titles', v_row.section_titles,
    'stars', v_row.stars,
    'homework_state', v_row.homework_state,
    'homework_at', v_row.homework_at,
    'updated_at', v_row.updated_at);
end $$;

-- ---------- teacher side ----------

create or replace function public._teacher_ok(p_token text)
returns boolean language sql security definer set search_path = public, pg_temp as $$
  select exists(select 1 from public.teacher_sessions ts
                where ts.token_hash = md5(coalesce(p_token, '')) and ts.expires_at > now());
$$;

create or replace function public.teacher_login(p_password text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_hash text; v_token text; v_exp timestamptz;
begin
  select ta.password_hash into v_hash from public.teacher_auth ta where ta.id = 1;
  if v_hash is null then raise exception 'not_configured'; end if;
  if p_password is null or extensions.crypt(p_password, v_hash) <> v_hash then
    perform pg_sleep(0.7);
    raise exception 'bad_password';
  end if;
  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  v_exp := now() + interval '90 days';
  delete from public.teacher_sessions where expires_at < now();
  insert into public.teacher_sessions(token_hash, expires_at) values (md5(v_token), v_exp);
  return jsonb_build_object('token', v_token, 'expires_at', v_exp);
end $$;

create or replace function public.teacher_dashboard(p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v jsonb;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  select jsonb_build_object('students', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', s.id,
      'name', s.name,
      'current_lesson', s.current_lesson,
      'created_at', s.created_at,
      'progress', coalesce((select jsonb_agg(jsonb_build_object(
          'lesson_id', p.lesson_id,
          'sections_done', p.sections_done,
          'sections_total', p.sections_total,
          'section_titles', p.section_titles,
          'stars', p.stars,
          'homework_state', p.homework_state,
          'homework_at', p.homework_at,
          'updated_at', p.updated_at) order by p.lesson_id)
        from public.progress p where p.student_id = s.id), '[]'::jsonb))
      order by s.sort_order, s.created_at)
    from public.students s where s.archived_at is null), '[]'::jsonb))
  into v;
  return v;
end $$;

create or replace function public.teacher_add_student(p_token text, p_name text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_name text; v_id uuid; v_sort int;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  v_name := btrim(coalesce(p_name, ''));
  if char_length(v_name) < 1 or char_length(v_name) > 60 then raise exception 'bad_name'; end if;
  select coalesce(max(s.sort_order) + 1, 0) into v_sort from public.students s;
  insert into public.students(name, sort_order) values (v_name, v_sort) returning id into v_id;
  return jsonb_build_object('id', v_id, 'name', v_name);
end $$;

create or replace function public.teacher_rename_student(p_token text, p_student uuid, p_name text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_name text;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  v_name := btrim(coalesce(p_name, ''));
  if char_length(v_name) < 1 or char_length(v_name) > 60 then raise exception 'bad_name'; end if;
  update public.students set name = v_name where id = p_student and archived_at is null;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.teacher_remove_student(p_token text, p_student uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  delete from public.students where id = p_student;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.teacher_set_lesson(p_token text, p_student uuid, p_lesson text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  if p_lesson is not null and char_length(p_lesson) > 64 then raise exception 'bad_lesson'; end if;
  update public.students set current_lesson = p_lesson where id = p_student and archived_at is null;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.teacher_reset_progress(p_token text, p_student uuid, p_lesson text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  if p_lesson is null then
    delete from public.progress where student_id = p_student;
  else
    delete from public.progress where student_id = p_student and lesson_id = p_lesson;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.teacher_set_password(p_token text, p_new_password text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  if p_new_password is null or char_length(p_new_password) < 6 then raise exception 'weak_password'; end if;
  update public.teacher_auth set password_hash = extensions.crypt(p_new_password, extensions.gen_salt('bf', 10)), updated_at = now() where id = 1;
  -- "where true" keeps Supabase's safeupdate guard happy; it still clears every session
  delete from public.teacher_sessions where true;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.teacher_logout(p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  delete from public.teacher_sessions where token_hash = md5(coalesce(p_token, ''));
  return jsonb_build_object('ok', true);
end $$;

-- ---------- teacher password ----------
-- The teacher password is not stored in this file. Set it once from the SQL editor:
--
--   insert into public.teacher_auth(id, password_hash)
--   values (1, extensions.crypt('YOUR-PASSWORD', extensions.gen_salt('bf', 10)))
--   on conflict (id) do update set password_hash = excluded.password_hash, updated_at = now();
--
-- To change it later, sign in to the app as the teacher and call
--   select public.teacher_set_password('<your current teacher token>', 'new-password');
-- Student PIN + per-student lesson locks

alter table public.students add column if not exists pin text;
alter table public.students add column if not exists failed_attempts int not null default 0;
alter table public.students add column if not exists locked_until timestamptz;

create table if not exists public.student_lessons (
  student_id uuid not null references public.students(id) on delete cascade,
  lesson_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);
alter table public.student_lessons enable row level security;
revoke all on public.student_lessons from anon, authenticated;

update public.students set pin = lpad((floor(random() * 10000))::int::text, 4, '0') where pin is null;

insert into public.student_lessons(student_id, lesson_id)
select s.id, coalesce(s.current_lesson, 'present-simple') from public.students s
on conflict do nothing;

drop function if exists public.student_enter(uuid);

create or replace function public.student_enter(p_student uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v public.students; v_token text;
begin
  select * into v from public.students where id = p_student and archived_at is null;
  if v.id is null then raise exception 'student_not_found'; end if;
  if v.locked_until is not null and v.locked_until > now() then raise exception 'locked_out'; end if;
  if v.pin is null or btrim(coalesce(p_pin, '')) <> v.pin then
    update public.students s set
      failed_attempts = s.failed_attempts + 1,
      locked_until = case when s.failed_attempts + 1 >= 8 then now() + interval '5 minutes' else s.locked_until end
    where s.id = p_student;
    raise exception 'bad_pin';
  end if;
  update public.students s set failed_attempts = 0, locked_until = null where s.id = p_student;
  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.device_tokens(token_hash, student_id) values (md5(v_token), p_student);
  return jsonb_build_object('token', v_token, 'student', jsonb_build_object('id', v.id, 'name', v.name));
end $$;

create or replace function public.student_state(p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid; v jsonb;
begin
  v_sid := public._student_from_token(p_token);
  if v_sid is null then raise exception 'bad_token'; end if;
  update public.device_tokens set last_seen_at = now() where token_hash = md5(p_token);
  select jsonb_build_object(
    'student', (select jsonb_build_object('id', s.id, 'name', s.name, 'current_lesson', s.current_lesson)
                from public.students s where s.id = v_sid),
    'lessons', coalesce((select jsonb_agg(sl.lesson_id) from public.student_lessons sl where sl.student_id = v_sid), '[]'::jsonb),
    'progress', coalesce((select jsonb_agg(jsonb_build_object(
        'lesson_id', p.lesson_id,
        'sections_done', p.sections_done,
        'sections_total', p.sections_total,
        'section_titles', p.section_titles,
        'stars', p.stars,
        'homework_state', p.homework_state,
        'homework_at', p.homework_at,
        'updated_at', p.updated_at) order by p.lesson_id)
      from public.progress p where p.student_id = v_sid), '[]'::jsonb)
  ) into v;
  return v;
end $$;

create or replace function public.save_progress(
  p_token text,
  p_lesson text,
  p_sections text[] default null,
  p_stars int default null,
  p_homework text default null,
  p_sections_total int default null,
  p_titles jsonb default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid; v_row public.progress; v_all text[];
begin
  v_sid := public._student_from_token(p_token);
  if v_sid is null then raise exception 'bad_token'; end if;
  if p_lesson is null or char_length(p_lesson) > 64 then raise exception 'bad_lesson'; end if;
  if p_homework is not null and p_homework not in ('none', 'printed', 'done') then raise exception 'bad_homework'; end if;
  if not exists (select 1 from public.student_lessons sl where sl.student_id = v_sid and sl.lesson_id = p_lesson) then
    raise exception 'lesson_locked';
  end if;

  insert into public.progress(student_id, lesson_id) values (v_sid, p_lesson)
  on conflict (student_id, lesson_id) do nothing;

  select coalesce(array_agg(x order by first_at), '{}') into v_all
  from (
    select x, min(o) as first_at
    from unnest(
      coalesce((select p.sections_done from public.progress p where p.student_id = v_sid and p.lesson_id = p_lesson), '{}'::text[])
      || coalesce(p_sections, '{}'::text[])) with ordinality as t(x, o)
    where x is not null and char_length(x) between 1 and 64
    group by x
  ) s;

  update public.progress p set
    sections_done = v_all[1:60],
    sections_total = greatest(p.sections_total, least(coalesce(p_sections_total, 0), 200)),
    section_titles = coalesce(p.section_titles, '{}'::jsonb) || coalesce(p_titles, '{}'::jsonb),
    stars = greatest(p.stars, least(coalesce(p_stars, 0), 999)),
    homework_state = case
      when p_homework is null or p_homework = 'none' then p.homework_state
      when p.homework_state = 'done' then 'done'
      else p_homework end,
    homework_at = case
      when p_homework is not null and p_homework <> 'none' and p.homework_state <> p_homework then now()
      else p.homework_at end,
    updated_at = now()
  where p.student_id = v_sid and p.lesson_id = p_lesson
  returning * into v_row;

  return jsonb_build_object(
    'lesson_id', v_row.lesson_id,
    'sections_done', v_row.sections_done,
    'sections_total', v_row.sections_total,
    'section_titles', v_row.section_titles,
    'stars', v_row.stars,
    'homework_state', v_row.homework_state,
    'homework_at', v_row.homework_at,
    'updated_at', v_row.updated_at);
end $$;

drop function if exists public.teacher_add_student(text, text);

create or replace function public.teacher_add_student(p_token text, p_name text, p_pin text default null, p_first_lesson text default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_name text; v_pin text; v_id uuid; v_sort int;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  v_name := btrim(coalesce(p_name, ''));
  if char_length(v_name) < 1 or char_length(v_name) > 60 then raise exception 'bad_name'; end if;
  v_pin := btrim(coalesce(p_pin, ''));
  if v_pin = '' then v_pin := lpad((floor(random() * 10000))::int::text, 4, '0'); end if;
  if v_pin !~ '^[0-9]{4,8}$' then raise exception 'bad_pin_format'; end if;
  select coalesce(max(s.sort_order) + 1, 0) into v_sort from public.students s;
  insert into public.students(name, sort_order, pin, current_lesson)
  values (v_name, v_sort, v_pin, p_first_lesson) returning id into v_id;
  if p_first_lesson is not null then
    insert into public.student_lessons(student_id, lesson_id) values (v_id, p_first_lesson) on conflict do nothing;
  end if;
  return jsonb_build_object('id', v_id, 'name', v_name, 'pin', v_pin);
end $$;

create or replace function public.teacher_set_pin(p_token text, p_student uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  if p_pin is null or p_pin !~ '^[0-9]{4,8}$' then raise exception 'bad_pin_format'; end if;
  update public.students set pin = p_pin, failed_attempts = 0, locked_until = null where id = p_student;
  return jsonb_build_object('pin', p_pin);
end $$;

create or replace function public.teacher_new_pin(p_token text, p_student uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_pin text;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  v_pin := lpad((floor(random() * 10000))::int::text, 4, '0');
  update public.students set pin = v_pin, failed_attempts = 0, locked_until = null where id = p_student;
  return jsonb_build_object('pin', v_pin);
end $$;

create or replace function public.teacher_set_lessons(p_token text, p_student uuid, p_lessons text[])
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  delete from public.student_lessons where student_id = p_student;
  insert into public.student_lessons(student_id, lesson_id)
  select p_student, x from unnest(coalesce(p_lessons, '{}'::text[])) x
  where x is not null and char_length(x) between 1 and 64;
  return jsonb_build_object('lessons', (select coalesce(jsonb_agg(sl.lesson_id), '[]'::jsonb) from public.student_lessons sl where sl.student_id = p_student));
end $$;

create or replace function public.teacher_dashboard(p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v jsonb;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  select jsonb_build_object('students', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', s.id,
      'name', s.name,
      'pin', s.pin,
      'current_lesson', s.current_lesson,
      'created_at', s.created_at,
      'lessons', coalesce((select jsonb_agg(sl.lesson_id) from public.student_lessons sl where sl.student_id = s.id), '[]'::jsonb),
      'progress', coalesce((select jsonb_agg(jsonb_build_object(
          'lesson_id', p.lesson_id,
          'sections_done', p.sections_done,
          'sections_total', p.sections_total,
          'section_titles', p.section_titles,
          'stars', p.stars,
          'homework_state', p.homework_state,
          'homework_at', p.homework_at,
          'updated_at', p.updated_at) order by p.lesson_id)
        from public.progress p where p.student_id = s.id), '[]'::jsonb))
      order by s.sort_order, s.created_at)
    from public.students s where s.archived_at is null), '[]'::jsonb))
  into v;
  return v;
end $$;
create or replace function public.teacher_set_pin(p_token text, p_student uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  if p_pin is null or p_pin !~ '^[0-9]{4,8}$' then raise exception 'bad_pin_format'; end if;
  update public.students set pin = p_pin, failed_attempts = 0, locked_until = null where id = p_student;
  delete from public.device_tokens where student_id = p_student;
  return jsonb_build_object('pin', p_pin);
end $$;

create or replace function public.teacher_new_pin(p_token text, p_student uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_pin text;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  v_pin := lpad((floor(random() * 10000))::int::text, 4, '0');
  update public.students set pin = v_pin, failed_attempts = 0, locked_until = null where id = p_student;
  delete from public.device_tokens where student_id = p_student;
  return jsonb_build_object('pin', v_pin);
end $$;
-- Live control from the teacher dashboard

alter table public.students add column if not exists last_seen_at timestamptz;

create table if not exists public.student_commands (
  id bigserial primary key,
  student_id uuid not null references public.students(id) on delete cascade,
  kind text not null check (kind in ('open_lesson', 'goto_section')),
  lesson_id text,
  section_id text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '10 minutes',
  consumed_at timestamptz
);
create index if not exists student_commands_student_idx on public.student_commands(student_id, id desc);
alter table public.student_commands enable row level security;
revoke all on public.student_commands from anon, authenticated;

create or replace function public.student_state(p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid; v jsonb;
begin
  v_sid := public._student_from_token(p_token);
  if v_sid is null then raise exception 'bad_token'; end if;
  update public.device_tokens set last_seen_at = now() where token_hash = md5(p_token);
  update public.students set last_seen_at = now() where id = v_sid;
  select jsonb_build_object(
    'student', (select jsonb_build_object('id', s.id, 'name', s.name, 'current_lesson', s.current_lesson)
                from public.students s where s.id = v_sid),
    'lessons', coalesce((select jsonb_agg(sl.lesson_id) from public.student_lessons sl where sl.student_id = v_sid), '[]'::jsonb),
    'progress', coalesce((select jsonb_agg(jsonb_build_object(
        'lesson_id', p.lesson_id,
        'sections_done', p.sections_done,
        'sections_total', p.sections_total,
        'section_titles', p.section_titles,
        'stars', p.stars,
        'homework_state', p.homework_state,
        'homework_at', p.homework_at,
        'updated_at', p.updated_at) order by p.lesson_id)
      from public.progress p where p.student_id = v_sid), '[]'::jsonb)
  ) into v;
  return v;
end $$;

create or replace function public.student_poll(p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid; v_row public.student_commands;
begin
  v_sid := public._student_from_token(p_token);
  if v_sid is null then raise exception 'bad_token'; end if;
  update public.students set last_seen_at = now() where id = v_sid;
  delete from public.student_commands where expires_at < now() - interval '1 day';
  update public.student_commands c set consumed_at = now()
  where c.id = (select sc.id from public.student_commands sc
                where sc.student_id = v_sid and sc.consumed_at is null and sc.expires_at > now()
                order by sc.id limit 1)
  returning * into v_row;
  if v_row.id is null then return jsonb_build_object('command', null); end if;
  return jsonb_build_object('command', jsonb_build_object(
    'id', v_row.id, 'kind', v_row.kind, 'lesson_id', v_row.lesson_id, 'section_id', v_row.section_id));
end $$;

create or replace function public.teacher_send_command(p_token text, p_student uuid, p_kind text, p_lesson text, p_section text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id bigint;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  if p_kind not in ('open_lesson', 'goto_section') then raise exception 'bad_kind'; end if;
  if p_kind = 'open_lesson' and (p_lesson is null or char_length(p_lesson) > 64) then raise exception 'bad_lesson'; end if;
  if p_kind = 'goto_section' and (p_section is null or char_length(p_section) > 64) then raise exception 'bad_section'; end if;
  delete from public.student_commands where student_id = p_student and consumed_at is null;
  insert into public.student_commands(student_id, kind, lesson_id, section_id)
  values (p_student, p_kind, p_lesson, p_section) returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

create or replace function public.teacher_dashboard(p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v jsonb;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  select jsonb_build_object('students', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', s.id,
      'name', s.name,
      'pin', s.pin,
      'current_lesson', s.current_lesson,
      'created_at', s.created_at,
      'last_seen_at', s.last_seen_at,
      'lessons', coalesce((select jsonb_agg(sl.lesson_id) from public.student_lessons sl where sl.student_id = s.id), '[]'::jsonb),
      'progress', coalesce((select jsonb_agg(jsonb_build_object(
          'lesson_id', p.lesson_id,
          'sections_done', p.sections_done,
          'sections_total', p.sections_total,
          'section_titles', p.section_titles,
          'stars', p.stars,
          'homework_state', p.homework_state,
          'homework_at', p.homework_at,
          'updated_at', p.updated_at) order by p.lesson_id)
        from public.progress p where p.student_id = s.id), '[]'::jsonb))
      order by s.sort_order, s.created_at)
    from public.students s where s.archived_at is null), '[]'::jsonb))
  into v;
  return v;
end $$;
-- Homework result captured from the lesson's own check + notes for the parent

alter table public.progress add column if not exists homework_score int;
alter table public.progress add column if not exists homework_max int;
alter table public.progress add column if not exists homework_detail jsonb;

create table if not exists public.notes (
  id bigserial primary key,
  student_id uuid not null references public.students(id) on delete cascade,
  lesson_id text not null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists notes_student_idx on public.notes(student_id, lesson_id, created_at desc);
alter table public.notes enable row level security;
revoke all on public.notes from anon, authenticated;

create or replace function public.save_homework(p_token text, p_lesson text, p_score int, p_max int, p_detail jsonb default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid; v_row public.progress;
begin
  v_sid := public._student_from_token(p_token);
  if v_sid is null then raise exception 'bad_token'; end if;
  if p_lesson is null or char_length(p_lesson) > 64 then raise exception 'bad_lesson'; end if;
  if p_score is null or p_max is null or p_max < 1 or p_max > 200 or p_score < 0 or p_score > p_max then
    raise exception 'bad_score';
  end if;
  if p_detail is not null and octet_length(p_detail::text) > 20000 then
    raise exception 'detail_too_big';
  end if;
  if not exists (select 1 from public.student_lessons sl where sl.student_id = v_sid and sl.lesson_id = p_lesson) then
    raise exception 'lesson_locked';
  end if;

  insert into public.progress(student_id, lesson_id) values (v_sid, p_lesson)
  on conflict (student_id, lesson_id) do nothing;

  update public.progress p set
    homework_max = case
      when p.homework_max is null then p_max
      when (p_score::numeric / p_max) > (coalesce(p.homework_score, 0)::numeric / greatest(coalesce(p.homework_max, 1), 1)) then p_max
      else p.homework_max end,
    homework_score = case
      when p.homework_score is null then p_score
      when (p_score::numeric / p_max) > (p.homework_score::numeric / greatest(coalesce(p.homework_max, 1), 1)) then p_score
      else p.homework_score end,
    homework_detail = coalesce(p_detail, p.homework_detail),
    updated_at = now()
  where p.student_id = v_sid and p.lesson_id = p_lesson
  returning * into v_row;

  return jsonb_build_object('lesson_id', v_row.lesson_id,
    'homework_score', v_row.homework_score, 'homework_max', v_row.homework_max,
    'homework_detail', v_row.homework_detail);
end $$;

create or replace function public.teacher_add_note(p_token text, p_student uuid, p_lesson text, p_body text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_body text; v_row public.notes;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  if p_lesson is null or char_length(p_lesson) > 64 then raise exception 'bad_lesson'; end if;
  v_body := left(btrim(coalesce(p_body, '')), 800);
  if char_length(v_body) = 0 then raise exception 'empty_note'; end if;
  insert into public.notes(student_id, lesson_id, body) values (p_student, p_lesson, v_body)
  returning * into v_row;
  return jsonb_build_object('id', v_row.id, 'body', v_row.body, 'created_at', v_row.created_at);
end $$;

create or replace function public.teacher_edit_note(p_token text, p_note bigint, p_body text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_body text; v_row public.notes;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  v_body := left(btrim(coalesce(p_body, '')), 800);
  if char_length(v_body) = 0 then raise exception 'empty_note'; end if;
  update public.notes set body = v_body, updated_at = now() where id = p_note returning * into v_row;
  if v_row.id is null then raise exception 'not_found'; end if;
  return jsonb_build_object('id', v_row.id, 'body', v_row.body, 'created_at', v_row.created_at);
end $$;

create or replace function public.student_state(p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_sid uuid; v jsonb;
begin
  v_sid := public._student_from_token(p_token);
  if v_sid is null then raise exception 'bad_token'; end if;
  update public.device_tokens set last_seen_at = now() where token_hash = md5(p_token);
  update public.students set last_seen_at = now() where id = v_sid;
  select jsonb_build_object(
    'student', (select jsonb_build_object('id', s.id, 'name', s.name, 'current_lesson', s.current_lesson)
                from public.students s where s.id = v_sid),
    'lessons', coalesce((select jsonb_agg(sl.lesson_id) from public.student_lessons sl where sl.student_id = v_sid), '[]'::jsonb),
    'progress', coalesce((select jsonb_agg(jsonb_build_object(
        'lesson_id', p.lesson_id,
        'sections_done', p.sections_done,
        'sections_total', p.sections_total,
        'section_titles', p.section_titles,
        'stars', p.stars,
        'homework_state', p.homework_state,
        'homework_score', p.homework_score,
        'homework_max', p.homework_max,
        'homework_detail', p.homework_detail,
        'homework_at', p.homework_at,
        'updated_at', p.updated_at) order by p.lesson_id)
      from public.progress p where p.student_id = v_sid), '[]'::jsonb),
    'notes', coalesce((select jsonb_agg(jsonb_build_object(
        'id', n.id, 'lesson_id', n.lesson_id, 'body', n.body,
        'created_at', n.created_at, 'updated_at', n.updated_at) order by n.created_at desc)
      from public.notes n where n.student_id = v_sid), '[]'::jsonb)
  ) into v;
  return v;
end $$;

create or replace function public.teacher_dashboard(p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v jsonb;
begin
  if not public._teacher_ok(p_token) then raise exception 'unauthorized'; end if;
  select jsonb_build_object('students', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', s.id,
      'name', s.name,
      'pin', s.pin,
      'current_lesson', s.current_lesson,
      'created_at', s.created_at,
      'last_seen_at', s.last_seen_at,
      'lessons', coalesce((select jsonb_agg(sl.lesson_id) from public.student_lessons sl where sl.student_id = s.id), '[]'::jsonb),
      'progress', coalesce((select jsonb_agg(jsonb_build_object(
          'lesson_id', p.lesson_id,
          'sections_done', p.sections_done,
          'sections_total', p.sections_total,
          'section_titles', p.section_titles,
          'stars', p.stars,
          'homework_state', p.homework_state,
          'homework_score', p.homework_score,
          'homework_max', p.homework_max,
          'homework_detail', p.homework_detail,
          'homework_at', p.homework_at,
          'updated_at', p.updated_at) order by p.lesson_id)
        from public.progress p where p.student_id = s.id), '[]'::jsonb),
      'notes', coalesce((select jsonb_agg(jsonb_build_object(
          'id', n.id, 'lesson_id', n.lesson_id, 'body', n.body,
          'created_at', n.created_at, 'updated_at', n.updated_at) order by n.created_at desc)
        from public.notes n where n.student_id = s.id), '[]'::jsonb))
      order by s.sort_order, s.created_at)
    from public.students s where s.archived_at is null), '[]'::jsonb))
  into v;
  return v;
end $$;
-- Login by name + PIN instead of picking a name from a list.

create or replace function public._norm_name(p text)
returns text language sql immutable as $$
  select regexp_replace(
    translate(lower(coalesce(p, '')), 'أإآةىؤئًٌٍَُِّْـ', 'اااهيوي'),
    '\s+', '', 'g');
$$;

create or replace function public.student_enter_by_name(p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v public.students; v_token text; v_key text; v_pin text;
begin
  v_key := public._norm_name(p_name);
  v_pin := btrim(coalesce(p_pin, ''));
  if char_length(v_key) < 1 or char_length(v_key) > 60 then raise exception 'bad_login'; end if;
  if v_pin !~ '^[0-9]{4,8}$' then raise exception 'bad_login'; end if;

  select s.* into v
    from public.students s
   where s.archived_at is null
     and public._norm_name(s.name) = v_key
     and s.pin = v_pin
   order by s.sort_order, s.created_at
   limit 1;

  if v.id is null then
    update public.students s set
      failed_attempts = s.failed_attempts + 1,
      locked_until = case when s.failed_attempts + 1 >= 8 then now() + interval '5 minutes' else s.locked_until end
    where s.archived_at is null and public._norm_name(s.name) = v_key;
    raise exception 'bad_login';
  end if;

  if v.locked_until is not null and v.locked_until > now() then raise exception 'bad_login'; end if;

  update public.students s set failed_attempts = 0, locked_until = null where s.id = v.id;
  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.device_tokens(token_hash, student_id) values (md5(v_token), v.id);
  return jsonb_build_object('token', v_token,
    'student', jsonb_build_object('id', v.id, 'name', v.name));
end $$;

-- The public list of names is no longer needed and must not be callable.
drop function if exists public.app_students();
