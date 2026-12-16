-- Нээлттэй Цонх: судалгааны өгөгдлийн сан
-- Supabase > SQL Editor дээр нэг удаа ажиллуулна.

-- 1) Хариултын хүснэгт
create table if not exists public.responses (
  id          bigint generated always as identity primary key,
  survey_id   int         not null default 1,
  age_group   text        not null,
  answers     jsonb       not null,      -- { sleep, stress, move, delay }
  total_score int         not null,
  created_at  timestamptz not null default now(),
  constraint responses_score_range check (total_score between 0 and 8),
  constraint responses_age_group_valid check (age_group in ('under_18','18-24','25-34','35-44','45-59','60+'))
);

-- 2) Row Level Security: нийтэд зөвхөн нэмэх эрхтэй, унших эрхгүй
alter table public.responses enable row level security;

drop policy if exists "anon can insert responses" on public.responses;
create policy "anon can insert responses"
  on public.responses
  for insert
  to anon
  with check (survey_id = 1 and total_score between 0 and 8);

-- (SELECT policy зориуд үүсгээгүй: хүн бүр бүх мөрийг татаж чадахгүй)

-- 3) Сайт дээр нэгтгэсэн дүн харуулах функц (мөр биш, зөвхөн тоо буцаана)
create or replace function public.survey_summary(p_survey_id int)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'total',     (select count(*) from public.responses where survey_id = p_survey_id),
    'avg_score', (select coalesce(round(avg(total_score)::numeric, 1), 0) from public.responses where survey_id = p_survey_id),
    'sleep',  (select coalesce(jsonb_object_agg(k, c), '{}'::jsonb) from (select answers->>'sleep'  as k, count(*) as c from public.responses where survey_id = p_survey_id group by 1) t),
    'stress', (select coalesce(jsonb_object_agg(k, c), '{}'::jsonb) from (select answers->>'stress' as k, count(*) as c from public.responses where survey_id = p_survey_id group by 1) t),
    'move',   (select coalesce(jsonb_object_agg(k, c), '{}'::jsonb) from (select answers->>'move'   as k, count(*) as c from public.responses where survey_id = p_survey_id group by 1) t),
    'delay',  (select coalesce(jsonb_object_agg(k, c), '{}'::jsonb) from (select answers->>'delay'  as k, count(*) as c from public.responses where survey_id = p_survey_id group by 1) t)
  );
$$;

revoke all on function public.survey_summary(int) from public;
grant execute on function public.survey_summary(int) to anon;
