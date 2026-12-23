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
  delete from public.teacher_sessions;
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
