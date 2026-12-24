-- 001-library-books.sql
-- Módulo Minha Biblioteca: tabela public.books, coluna study_sessions.book_id,
-- bucket privado book-covers, políticas RLS e RPCs atômicas.

-- 1. Tabela public.books
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  goal_id uuid null references public.goals(id) on delete set null,
  course_id uuid null references public.courses(id) on delete set null,
  title text not null check (char_length(btrim(title)) > 0),
  author text null,
  status text not null default 'want_to_read' check (status in ('want_to_read', 'reading', 'finished')),
  total_pages integer null check (total_pages is null or total_pages > 0),
  current_page integer not null default 0 check (current_page >= 0),
  cover_path text null,
  cover_color text not null default '#EFE6D2',
  description text null,
  rating smallint null check (rating is null or (rating >= 1 and rating <= 5)),
  notes text null,
  started_at date null,
  finished_at date null,
  deleted_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint books_current_page_le_total check (total_pages is null or current_page <= total_pages),
  constraint books_finished_ge_started check (finished_at is null or started_at is null or finished_at >= started_at)
);

-- Índices parciais (P1/query performance em soft delete)
create index if not exists books_user_active_idx
  on public.books (user_id)
  where deleted_at is null;

create index if not exists books_user_status_active_idx
  on public.books (user_id, status)
  where deleted_at is null;

create index if not exists books_goal_active_idx
  on public.books (goal_id)
  where deleted_at is null and goal_id is not null;

create index if not exists books_course_active_idx
  on public.books (course_id)
  where deleted_at is null and course_id is not null;

-- RLS em public.books
alter table public.books enable row level security;

drop policy if exists books_select_own on public.books;
create policy books_select_own
  on public.books for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists books_insert_own on public.books;
create policy books_insert_own
  on public.books for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists books_update_own on public.books;
create policy books_update_own
  on public.books for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists books_delete_own on public.books;
create policy books_delete_own
  on public.books for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Trigger updated_at
create or replace function public.set_books_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_books_updated_at on public.books;
create trigger trg_books_updated_at
  before update on public.books
  for each row
  execute function public.set_books_updated_at();

-- 2. Coluna book_id em public.study_sessions
alter table public.study_sessions
  add column if not exists book_id uuid null references public.books(id) on delete set null;

create index if not exists study_sessions_book_active_idx
  on public.study_sessions (book_id)
  where deleted_at is null and book_id is not null;

-- 3. Bucket privado book-covers + RLS
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'book-covers',
  'book-covers',
  false,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "book_covers_select_own" on storage.objects;
create policy "book_covers_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'book-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "book_covers_insert_own" on storage.objects;
create policy "book_covers_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'book-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "book_covers_update_own" on storage.objects;
create policy "book_covers_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'book-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'book-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "book_covers_delete_own" on storage.objects;
create policy "book_covers_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'book-covers'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 4. Helper atômico para aplicar delta de páginas em public.books (R6, R11, R12)
create or replace function public.apply_book_page_delta(
  p_user_id uuid,
  p_book_id uuid,
  p_delta integer,
  p_reference_date date default current_date
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_book public.books;
  v_next_page integer;
  v_next_status text;
  v_next_started date;
  v_next_finished date;
begin
  if p_book_id is null or coalesce(p_delta, 0) = 0 then
    return;
  end if;

  select *
  into v_book
  from public.books b
  where b.id = p_book_id
    and b.user_id = p_user_id
    and b.deleted_at is null
  for update;

  if not found then
    return;
  end if;

  v_next_page := greatest(0, v_book.current_page + p_delta);
  if v_book.total_pages is not null then
    v_next_page := least(v_book.total_pages, v_next_page);
  end if;

  v_next_status := v_book.status;
  v_next_started := v_book.started_at;
  v_next_finished := v_book.finished_at;

  if v_book.total_pages is not null and v_next_page >= v_book.total_pages then
    v_next_status := 'finished';
    v_next_started := coalesce(v_next_started, p_reference_date);
    v_next_finished := coalesce(v_next_finished, p_reference_date);
  elsif v_book.status = 'want_to_read' and v_next_page > 0 then
    v_next_status := 'reading';
    v_next_started := coalesce(v_next_started, p_reference_date);
  elsif v_book.status = 'finished' and v_book.total_pages is not null and v_next_page < v_book.total_pages then
    v_next_status := 'reading';
    v_next_finished := null;
    v_next_started := coalesce(v_next_started, p_reference_date);
  end if;

  update public.books
  set
    current_page = v_next_page,
    status = v_next_status,
    started_at = v_next_started,
    finished_at = v_next_finished
  where id = v_book.id
    and user_id = p_user_id;
end;
$$;

-- 5. soft_delete_book (R13: soft delete sem tocar em study_sessions)
create or replace function public.soft_delete_book(p_book_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'Usuário não autenticado.' using errcode = '42501';
  end if;

  update public.books
  set deleted_at = now()
  where id = p_book_id
    and user_id = v_uid
    and deleted_at is null;

  return found;
end;
$$;

-- 6. Atualizar soft_delete_goal e soft_delete_course para desvincular livros (R10)
create or replace function public.soft_delete_goal(
  p_goal_id uuid,
  p_delete_open_activities boolean default false
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Usuário não autenticado.' using errcode = '42501';
  end if;

  update public.goals
  set deleted_at = now()
  where id = p_goal_id
    and user_id = v_uid
    and deleted_at is null;

  if not found then
    return false;
  end if;

  if p_delete_open_activities then
    update public.activities
    set deleted_at = now()
    where user_id = v_uid
      and goal_id = p_goal_id
      and deleted_at is null
      and status in ('planned', 'in_progress');

    update public.activities
    set goal_id = null
    where user_id = v_uid
      and goal_id = p_goal_id
      and deleted_at is null
      and status in ('completed', 'cancelled');
  else
    update public.activities
    set goal_id = null
    where user_id = v_uid
      and goal_id = p_goal_id
      and deleted_at is null;
  end if;

  update public.books
  set goal_id = null
  where user_id = v_uid
    and goal_id = p_goal_id
    and deleted_at is null;

  return true;
end;
$$;

create or replace function public.soft_delete_course(
  p_course_id uuid,
  p_delete_open_activities boolean default false
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Usuário não autenticado.' using errcode = '42501';
  end if;

  update public.courses
  set deleted_at = now()
  where id = p_course_id
    and user_id = v_uid
    and deleted_at is null;

  if not found then
    return false;
  end if;

  if p_delete_open_activities then
    update public.activities
    set deleted_at = now()
    where user_id = v_uid
      and course_id = p_course_id
      and deleted_at is null
      and status in ('planned', 'in_progress');

    update public.activities
    set course_id = null
    where user_id = v_uid
      and course_id = p_course_id
      and deleted_at is null
      and status in ('completed', 'cancelled');
  else
    update public.activities
    set course_id = null
    where user_id = v_uid
      and course_id = p_course_id
      and deleted_at is null;
  end if;

  update public.books
  set course_id = null
  where user_id = v_uid
    and course_id = p_course_id
    and deleted_at is null;

  return true;
end;
$$;

-- Remover sobrecargas antigas antes de recriar com p_book_id (evita ambiguidade PGRST203)
do $$
declare
  r record;
begin
  for r in
    select p.oid::regprocedure as sig
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and (
        (p.proname = 'start_study_session' and p.pronargs < 6)
        or (p.proname = 'complete_study_session' and p.pronargs < 11)
      )
  loop
    execute format('drop function %s;', r.sig);
  end loop;
end;
$$;

-- 7. Atualizar start_study_session (aceita p_book_id opcional)
create or replace function public.start_study_session(
  p_goal_id uuid default null,
  p_course_id uuid default null,
  p_activity_id uuid default null,
  p_content_topic text default null,
  p_session_date date default null,
  p_book_id uuid default null
)
returns public.study_sessions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_tz text;
  v_session_date date;
  v_act_status text;
  v_act_goal uuid;
  v_act_course uuid;
  v_session public.study_sessions;
begin
  if v_uid is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if exists (
    select 1
    from public.study_sessions s
    where s.user_id = v_uid
      and s.status in ('in_progress', 'paused')
      and s.deleted_at is null
  ) then
    raise exception 'Já existe uma sessão de estudo ativa.';
  end if;

  select coalesce(nullif(btrim(p.timezone), ''), 'America/Sao_Paulo')
  into v_tz
  from public.profiles p
  where p.id = v_uid;

  v_session_date := coalesce(
    p_session_date,
    (now() at time zone coalesce(v_tz, 'America/Sao_Paulo'))::date
  );

  if p_activity_id is not null then
    select a.status, a.goal_id, a.course_id
    into v_act_status, v_act_goal, v_act_course
    from public.activities a
    where a.id = p_activity_id
      and a.user_id = v_uid
      and a.deleted_at is null;

    if not found then
      raise exception 'Atividade não encontrada.';
    end if;

    if v_act_status not in ('planned', 'in_progress') then
      raise exception 'Apenas atividades planejadas ou em andamento podem iniciar uma sessão.';
    end if;
  end if;

  insert into public.study_sessions (
    user_id,
    goal_id,
    course_id,
    activity_id,
    book_id,
    content_topic,
    status,
    source,
    session_date,
    started_at
  )
  values (
    v_uid,
    coalesce(p_goal_id, v_act_goal),
    coalesce(p_course_id, v_act_course),
    p_activity_id,
    p_book_id,
    p_content_topic,
    'in_progress',
    'timer',
    v_session_date,
    now()
  )
  returning * into v_session;

  if p_activity_id is not null and v_act_status = 'planned' then
    update public.activities
    set status = 'in_progress'
    where id = p_activity_id
      and user_id = v_uid
      and status = 'planned'
      and deleted_at is null;
  end if;

  return v_session;
end;
$$;

-- 8. Atualizar complete_study_session (aceita p_book_id opcional e aplica delta R11)
create or replace function public.complete_study_session(
  p_session_id uuid,
  p_duration_minutes integer,
  p_content_topic text default null,
  p_pages_read integer default null,
  p_video_minutes integer default null,
  p_questions_total integer default null,
  p_questions_correct integer default null,
  p_is_review boolean default false,
  p_notes text default null,
  p_complete_activity boolean default false,
  p_book_id uuid default null
)
returns public.study_sessions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_session public.study_sessions;
  v_now timestamptz := now();
  v_extra_pause integer := 0;
  v_total_paused integer;
  v_tracked_seconds integer;
  v_final_book_id uuid;
begin
  if v_uid is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_duration_minutes is null or p_duration_minutes < 1 or p_duration_minutes > 1440 then
    raise exception 'O tempo estudado deve ficar entre 1 minuto e 24 horas.';
  end if;

  if p_video_minutes is not null and p_video_minutes > p_duration_minutes then
    raise exception 'O tempo de vídeo assistido não pode ultrapassar o tempo estudado da sessão.';
  end if;

  select *
  into v_session
  from public.study_sessions s
  where s.id = p_session_id
    and s.user_id = v_uid
    and s.deleted_at is null
  for update;

  if not found then
    raise exception 'Sessão não encontrada.';
  end if;

  if v_session.status not in ('in_progress', 'paused') then
    raise exception 'Esta sessão já foi finalizada.';
  end if;

  if v_session.status = 'paused' and v_session.paused_at is not null then
    v_extra_pause := greatest(0, floor(extract(epoch from (v_now - v_session.paused_at)))::integer);
  end if;

  v_total_paused := v_session.paused_seconds + v_extra_pause;
  v_tracked_seconds := greatest(
    0,
    floor(extract(epoch from (v_now - v_session.started_at)))::integer - v_total_paused
  );

  v_final_book_id := coalesce(p_book_id, v_session.book_id);

  update public.study_sessions
  set
    status = 'completed',
    ended_at = v_now,
    paused_at = null,
    paused_seconds = v_total_paused,
    tracked_seconds = v_tracked_seconds,
    duration_minutes = p_duration_minutes,
    content_topic = p_content_topic,
    pages_read = p_pages_read,
    video_minutes = p_video_minutes,
    questions_total = p_questions_total,
    questions_correct = p_questions_correct,
    is_review = coalesce(p_is_review, false),
    notes = p_notes,
    book_id = v_final_book_id
  where id = p_session_id
    and user_id = v_uid
  returning * into v_session;

  if coalesce(p_complete_activity, false) and v_session.activity_id is not null then
    update public.activities
    set
      status = 'completed',
      completed_at = coalesce(completed_at, v_now)
    where id = v_session.activity_id
      and user_id = v_uid
      and deleted_at is null
      and status <> 'cancelled';
  end if;

  if v_final_book_id is not null and coalesce(p_pages_read, 0) > 0 then
    perform public.apply_book_page_delta(
      v_uid,
      v_final_book_id,
      p_pages_read,
      v_session.session_date
    );
  end if;

  return v_session;
end;
$$;

-- 9. Nova RPC update_study_session (atômica com sincronização de páginas R12)
create or replace function public.update_study_session(
  p_session_id uuid,
  p_duration_minutes integer,
  p_goal_id uuid default null,
  p_course_id uuid default null,
  p_activity_id uuid default null,
  p_book_id uuid default null,
  p_content_topic text default null,
  p_pages_read integer default null,
  p_video_minutes integer default null,
  p_questions_total integer default null,
  p_questions_correct integer default null,
  p_is_review boolean default false,
  p_notes text default null
)
returns public.study_sessions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_prev public.study_sessions;
  v_updated public.study_sessions;
  v_old_pages integer;
  v_new_pages integer;
begin
  if v_uid is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_duration_minutes is null or p_duration_minutes < 1 or p_duration_minutes > 1440 then
    raise exception 'O tempo estudado deve ficar entre 1 minuto e 24 horas.';
  end if;

  if p_video_minutes is not null and p_video_minutes > p_duration_minutes then
    raise exception 'O tempo de vídeo assistido não pode ultrapassar o tempo estudado da sessão.';
  end if;

  select *
  into v_prev
  from public.study_sessions s
  where s.id = p_session_id
    and s.user_id = v_uid
    and s.status = 'completed'
    and s.deleted_at is null
  for update;

  if not found then
    raise exception 'Sessão não encontrada.';
  end if;

  update public.study_sessions
  set
    goal_id = p_goal_id,
    course_id = p_course_id,
    activity_id = p_activity_id,
    book_id = p_book_id,
    content_topic = p_content_topic,
    duration_minutes = p_duration_minutes,
    pages_read = p_pages_read,
    video_minutes = p_video_minutes,
    questions_total = p_questions_total,
    questions_correct = p_questions_correct,
    is_review = coalesce(p_is_review, false),
    notes = p_notes
  where id = p_session_id
    and user_id = v_uid
  returning * into v_updated;

  v_old_pages := coalesce(v_prev.pages_read, 0);
  v_new_pages := coalesce(p_pages_read, 0);

  if v_prev.book_id is not distinct from p_book_id then
    if p_book_id is not null and (v_new_pages - v_old_pages) <> 0 then
      perform public.apply_book_page_delta(
        v_uid,
        p_book_id,
        v_new_pages - v_old_pages,
        v_updated.session_date
      );
    end if;
  else
    if v_prev.book_id is not null and v_old_pages > 0 then
      perform public.apply_book_page_delta(
        v_uid,
        v_prev.book_id,
        -v_old_pages,
        v_updated.session_date
      );
    end if;
    if p_book_id is not null and v_new_pages > 0 then
      perform public.apply_book_page_delta(
        v_uid,
        p_book_id,
        v_new_pages,
        v_updated.session_date
      );
    end if;
  end if;

  return v_updated;
end;
$$;

-- 10. Atualizar soft_delete_study_session para descontar páginas do livro vinculado (R12)
create or replace function public.soft_delete_study_session(p_session_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_session public.study_sessions;
begin
  if v_uid is null then
    raise exception 'Usuário não autenticado.';
  end if;

  update public.study_sessions
  set deleted_at = now()
  where id = p_session_id
    and user_id = v_uid
    and status = 'completed'
    and deleted_at is null
  returning * into v_session;

  if not found then
    return false;
  end if;

  if v_session.book_id is not null and coalesce(v_session.pages_read, 0) > 0 then
    perform public.apply_book_page_delta(
      v_uid,
      v_session.book_id,
      -v_session.pages_read,
      v_session.session_date
    );
  end if;

  return true;
end;
$$;

-- 11. Permissões para PostgREST (authenticated e service_role)
grant select, insert, update, delete on table public.books to authenticated, service_role;
grant execute on function public.soft_delete_book(uuid) to authenticated, service_role;
grant execute on function public.update_study_session(uuid, integer, uuid, uuid, uuid, uuid, text, integer, integer, integer, integer, boolean, text) to authenticated, service_role;
grant execute on function public.start_study_session(uuid, uuid, uuid, text, date, uuid) to authenticated, service_role;
grant execute on function public.complete_study_session(uuid, integer, text, integer, integer, integer, integer, boolean, text, boolean, uuid) to authenticated, service_role;
grant execute on function public.soft_delete_study_session(uuid) to authenticated, service_role;
grant execute on function public.soft_delete_goal(uuid, boolean) to authenticated, service_role;
grant execute on function public.soft_delete_course(uuid, boolean) to authenticated, service_role;
notify pgrst, 'reload schema';
