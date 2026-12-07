-- English-site only: project kveotksbvqsxchztmwez
-- Do not run this on Production (lsdbzqclynycrfdtrwpd).
--
-- Checkable list for 團隊任務追蹤
--   page 2487d11b-f286-5557-894d-d86bb321a2b6
--   area tasks, slug team-tasks
--
-- 個人待辦完整列表 (d6cb2fac-a879-55ea-8b66-5d25a250b48c) is not seeded here.
-- That page reads the existing homepage batch: workspace.todos + workspace.todo_ticks
-- via public.workspace_set_todo_tick. This script does not INSERT into
-- workspace.todos and does not modify todo ticks, pages, or workspace_get_state.
--
-- Team tasks stay out of workspace.todos so they cannot appear on the homepage
-- personal list. New objects:
--   workspace.team_tasks
--   workspace.team_task_ticks
--   public.workspace_get_team_tasks()
--   public.workspace_set_team_task_tick(text, boolean)
--
-- Seed is the locked 21-item list (1 unstarted, 20 completed, source order).
-- Completion is not a column on team_tasks. Same rule as personal todos:
-- no tick means not done. The 20 completed items get a tick for the single
-- allowed account. team-u01 (template todo／brick 摘要, Leo, 2026-10-04) is
-- not ticked.
--
-- A second run refreshes those 21 task texts and does not overwrite an
-- existing tick. The transaction aborts if personal todos, personal ticks,
-- pages, or workspace_get_state change.

begin;

-- Drop only this session's temporary guards. Never an unqualified drop:
-- a same-named permanent table must be left alone.
do $$
declare
  name text;
begin
  foreach name in array array[
    'nl_page_guard',
    'nl_todo_guard',
    'nl_todo_tick_guard',
    'nl_fn_guard',
    'nl_expected',
    'nl_u01_ticks_before'
  ]
  loop
    if exists (
      select 1
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where c.relname = name
        and n.nspname like 'pg_temp_%'
    ) then
      execute format('drop table if exists pg_temp.%I', name);
    end if;
  end loop;
end
$$;

create temp table nl_page_guard as
select id, title, area, slug, sort_order, parent_id, body_text, body_html, link_url
from workspace.pages;

create temp table nl_todo_guard as
select id, title, sort_order
from workspace.todos;

create temp table nl_todo_tick_guard as
select todo_id, user_id, is_done, ticked_at
from workspace.todo_ticks;

create temp table nl_fn_guard as
select md5(pg_get_functiondef('public.workspace_get_state()'::regprocedure)) as digest;

create table if not exists workspace.team_tasks (
  id text primary key,
  title text not null,
  owner text,
  task_date date,
  note text,
  sort_order integer not null,
  created_at timestamptz not null default now(),
  constraint team_tasks_id_len check (char_length(id) between 1 and 64),
  constraint team_tasks_title_nonempty check (char_length(btrim(title)) > 0),
  constraint team_tasks_sort_order_pos check (sort_order > 0)
);

create table if not exists workspace.team_task_ticks (
  task_id text not null references workspace.team_tasks (id) on delete cascade,
  user_id uuid not null,
  is_done boolean not null default true,
  ticked_at timestamptz not null default now(),
  primary key (task_id, user_id)
);

-- task_id is the leading primary-key column, so the foreign key is indexed.
-- user_id is the row-level security predicate and is not covered by that key.
create index if not exists team_task_ticks_user_id_idx
  on workspace.team_task_ticks (user_id);

comment on table workspace.team_tasks is
  'Team task list for 團隊任務追蹤. Not personal homepage todos. Tick state lives in team_task_ticks.';
comment on column workspace.team_tasks.task_date is
  'Optional calendar date from the locked list, not a due-date engine.';
comment on table workspace.team_task_ticks is
  'Saved ticks for team tasks, belonging to the allowed account, with a timestamp. No row means not done.';

alter table workspace.team_tasks enable row level security;
alter table workspace.team_tasks force row level security;
alter table workspace.team_task_ticks enable row level security;
alter table workspace.team_task_ticks force row level security;

drop policy if exists team_tasks_select_allowed on workspace.team_tasks;
create policy team_tasks_select_allowed
  on workspace.team_tasks
  for select
  to authenticated
  using (
    auth.uid() is not null
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null and a.user_id = auth.uid()
    )
  );

drop policy if exists team_task_ticks_select_own on workspace.team_task_ticks;
create policy team_task_ticks_select_own
  on workspace.team_task_ticks
  for select
  to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null and a.user_id = auth.uid()
    )
  );

drop policy if exists team_task_ticks_insert_own on workspace.team_task_ticks;
create policy team_task_ticks_insert_own
  on workspace.team_task_ticks
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null and a.user_id = auth.uid()
    )
  );

drop policy if exists team_task_ticks_update_own on workspace.team_task_ticks;
create policy team_task_ticks_update_own
  on workspace.team_task_ticks
  for update
  to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null and a.user_id = auth.uid()
    )
  )
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null and a.user_id = auth.uid()
    )
  );

revoke all on table workspace.team_tasks from public, anon, authenticated;
revoke all on table workspace.team_task_ticks from public, anon, authenticated;
grant select on table workspace.team_tasks to authenticated;
grant select, insert, update on table workspace.team_task_ticks to authenticated;
grant all on table workspace.team_tasks to service_role;
grant all on table workspace.team_task_ticks to service_role;

create or replace function public.workspace_get_team_tasks()
returns jsonb
language plpgsql
stable
security invoker
set search_path to 'public', 'workspace', 'pg_temp'
as $function$
declare
  result jsonb;
begin
  if auth.uid() is null
     or not exists (
       select 1
       from workspace.allowed_account a
       where a.user_id is not null and a.user_id = auth.uid()
     )
  then
    return jsonb_build_object('allowed', false);
  end if;

  select coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', t.id,
        'title', t.title,
        'owner', t.owner,
        'date', to_char(t.task_date, 'YYYY-MM-DD'),
        'note', t.note,
        'sort_order', t.sort_order,
        'is_done', coalesce(k.is_done, false)
      )
      order by t.sort_order, t.created_at
    )
    from workspace.team_tasks t
    left join workspace.team_task_ticks k
      on k.task_id = t.id and k.user_id = auth.uid()
  ), '[]'::jsonb)
  into result;

  return jsonb_build_object('allowed', true, 'tasks', result);
end;
$function$;

create or replace function public.workspace_set_team_task_tick(p_task_id text, p_is_done boolean)
returns jsonb
language plpgsql
volatile
security invoker
set search_path to 'public', 'workspace', 'pg_temp'
as $function$
begin
  if auth.uid() is null
     or not exists (
       select 1
       from workspace.allowed_account a
       where a.user_id is not null and a.user_id = auth.uid()
     )
  then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if p_task_id is null
     or not exists (select 1 from workspace.team_tasks t where t.id = p_task_id)
  then
    raise exception 'not_found' using errcode = 'P0002';
  end if;

  insert into workspace.team_task_ticks (task_id, user_id, is_done, ticked_at)
  values (p_task_id, auth.uid(), coalesce(p_is_done, true), now())
  on conflict (task_id, user_id)
  do update set is_done = excluded.is_done, ticked_at = excluded.ticked_at;

  return jsonb_build_object(
    'ok', true,
    'task_id', p_task_id,
    'is_done', coalesce(p_is_done, true)
  );
end;
$function$;

revoke all on function public.workspace_get_team_tasks() from public, anon;
revoke all on function public.workspace_set_team_task_tick(text, boolean) from public, anon;
grant execute on function public.workspace_get_team_tasks() to authenticated, service_role;
grant execute on function public.workspace_set_team_task_tick(text, boolean) to authenticated, service_role;

comment on function public.workspace_get_team_tasks() is
  'Returns team tasks and the allowed account''s ticks. Returns {allowed:false} otherwise. No personal todos.';
comment on function public.workspace_set_team_task_tick(text, boolean) is
  'Saves a team-task tick for the allowed signed-in account.';

-- Locked seed. team-u01 stays not done. The other twenty are the completed set.
create temp table nl_expected (
  id text primary key,
  title text not null,
  owner text,
  task_date date,
  note text,
  sort_order integer not null,
  seed_done boolean not null
);

insert into nl_expected (id, title, owner, task_date, note, sort_order, seed_done) values
  ('team-u01', 'template todo／brick 摘要', 'Leo', date '2026-10-04', '待 Cynthia 批准後開始', 1, false),
  ('team-d01', '分析搜尋詞成效', 'Nick', null, null, 2, true),
  ('team-d02', '分析 App Store screenshot 本土化', 'Nick', null, null, 3, true),
  ('team-d03', '日本／韓國本土化 App Store 截圖', 'Ella', null, '10/6 已合併到「App Store 截圖（本土化及重新設計）」，改由 Chloe 負責', 4, true),
  ('team-d04', 'JP／KR／EN Description＋paywall 初步核對（Leo｜Cynthia 2026-10-22 啟動）', 'Leo', null, null, 5, true),
  ('team-d05', 'ASO 關鍵字研究（試用後硬牆上架前）', 'Leo', null, null, 6, true),
  ('team-d06', '試用後硬牆畫面設計：trial／提醒／硬鎖 paywall', 'Wu', null, null, 7, true),
  ('team-d07', '報告 10 按 10/6 最終功能分配更新，重新評估定價', 'Nick', null, null, 8, true),
  ('team-d08', '根據最新 Freemium 劃分更新報告 10 定價建議', 'Nick', null, null, 9, true),
  ('team-d09', '研究 Freemium（免費增值模式）免費與付費功能劃分', 'Nick', null, null, 10, true),
  ('team-d10', '同類 app AI 功能調查', 'Leo', null, null, 11, true),
  ('team-d11', '競品 widget 整理與 Bricks widget 建議', 'Leo', null, null, 12, true),
  ('team-d12', '整合 Bricks 定位（11）', 'Nick', null, null, 13, true),
  ('team-d13', '已發布社交媒體內容盤點（保留／修改／下架）', 'Ella', null, null, 14, true),
  ('team-d14', '重整 Dashboard 為個人工作空間', 'Nick', null, null, 15, true),
  ('team-d15', 'App Pricing Strategy', 'Nick', null, null, 16, true),
  ('team-d16', '歐美市場選國分析', 'Nick', null, null, 17, true),
  ('team-d17', '檢視 04 App Store Brief 結構', 'Nick', null, null, 18, true),
  ('team-d18', 'TimeTree 獨立分析', 'Nick', null, null, 19, true),
  ('team-d19', 'Structured 獨立分析', 'Nick', null, null, 20, true),
  ('team-d20', '分析類 MiniCal app 社交媒體與下載關係', 'Nick', null, null, 21, true);

create temp table nl_u01_ticks_before as
select count(*)::integer as n
from workspace.team_task_ticks
where task_id = 'team-u01';

insert into workspace.team_tasks (id, title, owner, task_date, note, sort_order)
select id, title, owner, task_date, note, sort_order
from nl_expected
on conflict (id) do update set
  title = excluded.title,
  owner = excluded.owner,
  task_date = excluded.task_date,
  note = excluded.note,
  sort_order = excluded.sort_order;

insert into workspace.team_task_ticks (task_id, user_id, is_done, ticked_at)
select t.id, a.user_id, true, now()
from workspace.team_tasks t
join nl_expected e on e.id = t.id and e.seed_done
cross join workspace.allowed_account a
where a.user_id is not null
on conflict (task_id, user_id) do nothing;

do $$
declare
  allowed_n integer;
  task_n integer;
  done_n integer;
  tick_n integer;
  u01_before integer;
  u01_after integer;
  drift integer;
begin
  if has_schema_privilege('authenticated', 'workspace', 'USAGE') is not true then
    raise exception 'safety check failed: authenticated cannot use schema workspace';
  end if;

  if has_table_privilege('anon', 'workspace.team_tasks', 'SELECT')
     or has_table_privilege('anon', 'workspace.team_task_ticks', 'SELECT')
     or has_table_privilege('authenticated', 'workspace.team_tasks', 'INSERT')
     or has_table_privilege('authenticated', 'workspace.team_task_ticks', 'DELETE')
  then
    raise exception 'safety check failed: team task grants are wider than the personal todo pattern';
  end if;

  if has_table_privilege('authenticated', 'workspace.team_tasks', 'SELECT') is not true
     or has_table_privilege('authenticated', 'workspace.team_task_ticks', 'SELECT') is not true
     or has_table_privilege('authenticated', 'workspace.team_task_ticks', 'INSERT') is not true
     or has_table_privilege('authenticated', 'workspace.team_task_ticks', 'UPDATE') is not true
  then
    raise exception 'safety check failed: authenticated is missing a required team-task grant';
  end if;

  if has_function_privilege('anon', 'public.workspace_get_team_tasks()', 'EXECUTE')
     or has_function_privilege('anon', 'public.workspace_set_team_task_tick(text, boolean)', 'EXECUTE')
     or exists (
       select 1
       from pg_proc p
       join pg_namespace n on n.oid = p.pronamespace
       cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) acl
       where n.nspname = 'public'
         and p.proname in ('workspace_get_team_tasks', 'workspace_set_team_task_tick')
         and acl.privilege_type = 'EXECUTE'
         and acl.grantee = 0
     )
  then
    raise exception 'safety check failed: anon or public can execute a team-task function';
  end if;

  if has_function_privilege('authenticated', 'public.workspace_get_team_tasks()', 'EXECUTE') is not true
     or has_function_privilege('authenticated', 'public.workspace_set_team_task_tick(text, boolean)', 'EXECUTE') is not true
  then
    raise exception 'safety check failed: authenticated cannot execute a team-task function';
  end if;

  if not exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'workspace'
      and c.relname = 'team_tasks'
      and c.relrowsecurity
      and c.relforcerowsecurity
  ) or not exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'workspace'
      and c.relname = 'team_task_ticks'
      and c.relrowsecurity
      and c.relforcerowsecurity
  ) then
    raise exception 'safety check failed: row level security is not forced on the team task tables';
  end if;

  select count(*) into allowed_n
  from workspace.allowed_account
  where user_id is not null;
  if allowed_n <> 1 then
    raise exception 'safety check failed: expected exactly 1 allowed account with user_id, found %', allowed_n;
  end if;

  select count(*) into task_n from workspace.team_tasks;
  if task_n <> 21 then
    raise exception 'safety check failed: expected 21 team tasks, found %', task_n;
  end if;

  if exists (
    select 1
    from nl_expected e
    full join workspace.team_tasks t on t.id = e.id
    where e.id is null
       or t.id is null
       or t.title is distinct from e.title
       or t.owner is distinct from e.owner
       or t.task_date is distinct from e.task_date
       or t.note is distinct from e.note
       or t.sort_order is distinct from e.sort_order
  ) then
    raise exception 'safety check failed: team task rows do not match the locked seed';
  end if;

  select count(*) into done_n from nl_expected where seed_done;
  if done_n <> 20 or exists (select 1 from nl_expected where id = 'team-u01' and seed_done) then
    raise exception 'safety check failed: the unstarted item was included in the done seed';
  end if;

  select n into u01_before from nl_u01_ticks_before;
  select count(*) into u01_after
  from workspace.team_task_ticks
  where task_id = 'team-u01';
  if u01_before = 0 and u01_after <> 0 then
    raise exception 'safety check failed: seed wrote a tick for the unstarted item team-u01';
  end if;

  select count(*) into tick_n
  from workspace.team_task_ticks k
  join workspace.allowed_account a on a.user_id = k.user_id
  join nl_expected e on e.id = k.task_id and e.seed_done;
  if tick_n <> 20 then
    raise exception 'safety check failed: expected 20 seed ticks for the allowed account, found %', tick_n;
  end if;

  select count(*) into drift
  from workspace.todos t
  full join nl_todo_guard g on g.id = t.id
  where t.id is null
     or g.id is null
     or t.title is distinct from g.title
     or t.sort_order is distinct from g.sort_order;
  if drift <> 0 then
    raise exception 'safety check failed: workspace.todos changed';
  end if;

  select count(*) into drift
  from workspace.todo_ticks t
  full join nl_todo_tick_guard g
    on g.todo_id = t.todo_id and g.user_id = t.user_id
  where t.todo_id is null
     or g.todo_id is null
     or t.is_done is distinct from g.is_done
     or t.ticked_at is distinct from g.ticked_at;
  if drift <> 0 then
    raise exception 'safety check failed: workspace.todo_ticks changed';
  end if;

  select count(*) into drift
  from workspace.pages p
  full join nl_page_guard g on g.id = p.id
  where p.id is null
     or g.id is null
     or p.title is distinct from g.title
     or p.area is distinct from g.area
     or p.slug is distinct from g.slug
     or p.sort_order is distinct from g.sort_order
     or p.parent_id is distinct from g.parent_id
     or p.body_text is distinct from g.body_text
     or p.body_html is distinct from g.body_html
     or p.link_url is distinct from g.link_url;
  if drift <> 0 then
    raise exception 'safety check failed: workspace.pages changed';
  end if;

  if md5(pg_get_functiondef('public.workspace_get_state()'::regprocedure))
     is distinct from (select digest from nl_fn_guard) then
    raise exception 'safety check failed: workspace_get_state changed';
  end if;
end
$$;

-- Personal homepage todos are not inserted. Report any of the nine that are
-- absent so they can be checked by hand. This does not write workspace.todos.
do $$
declare
  missing text;
begin
  select string_agg(e.id::text || ' ' || e.title, '; ' order by e.sort_order)
    into missing
  from (
    values
      ('f6cf42eb-1c38-5f0a-97f5-3301ed3655d9'::uuid, '現時策略分析', 10),
      ('902d6e5c-696c-516a-a549-d12327b060ee'::uuid, '日本/韓國本土化截圖', 20),
      ('52f26acb-50b4-5b1c-9585-9e7cde12f770'::uuid, 'APP 安全問題', 30),
      ('20af9a65-8de6-53b2-8a77-3119bb4d0b4d'::uuid, '官網 SEO：品牌搜尋驗收', 40),
      ('c2a8827e-a843-54d6-be64-c9d55640e421'::uuid, '申請 SBP（Small Business Program，小型企業計劃）', 50),
      ('55debf50-b688-57cc-9666-3a4b2297715c'::uuid, '確認 widget 是否免費', 60),
      ('969ab06c-322a-5c2e-8162-6d9418b36ac2'::uuid, 'App store優化決定', 70),
      ('b1f47f0a-1459-5284-808a-4015b576f50d'::uuid, '日本新條款', 80),
      ('38311eed-8ece-5679-8fbe-24cd50c932e4'::uuid, '下一版是否加入 app 內評分提示（T7）— 待定', 90)
  ) as e(id, title, sort_order)
  where not exists (
    select 1 from workspace.todos t where t.id = e.id and t.title = e.title
  );

  if missing is not null then
    raise notice 'personal todos missing or retitled (not inserted by this script): %', missing;
  end if;
end
$$;

notify pgrst, 'reload schema';

commit;
