-- Shellin 데이터베이스 (PRD 4장). 저장하는 테이블은 categories, tasks 두 개뿐이다.
-- Supabase 대시보드 > SQL Editor > New query 에 통째로 붙여 넣고 Run.
-- 여러 번 실행해도 안전하다 (이미 있으면 건너뛴다).
-- 보안: Row Level Security로 로그인한 본인 행만 읽고 쓸 수 있다.

-- 카테고리 ---------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  -- 디자인 시스템 시맨틱 컬러 토큰 이름. 예: denotives-violet
  color text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

-- 일정 ------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  description text,
  -- 카테고리를 지우면 일정은 남기고 카테고리만 비운다 (투두리스트 "기본" 그룹으로)
  category_id uuid references public.categories (id) on delete set null,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  is_starred boolean not null default false,
  -- 비어 있으면 인박스, 있으면 투데이, 시작·종료 시간까지 있으면 타임블록
  date date,
  start_time time,
  end_time time,
  due_date date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 메모 (2026-12-04 추가). 이미 만든 테이블에도 열만 더한다
alter table public.tasks add column if not exists memo text;

create index if not exists tasks_user_id_idx on public.tasks (user_id);
create index if not exists categories_user_id_idx on public.categories (user_id);

-- 본인 행만 ----------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.tasks enable row level security;

drop policy if exists "categories: own rows" on public.categories;
create policy "categories: own rows" on public.categories
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "tasks: own rows" on public.tasks;
create policy "tasks: own rows" on public.tasks
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
