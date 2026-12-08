-- English-site only: project kveotksbvqsxchztmwez
-- Do not run this on Production (lsdbzqclynycrfdtrwpd).
-- Do not change Notion.
--
-- Personal todos gain a note: the work to do, not an approval status.
-- The site shows that note only after the row is opened.
-- Apply after sql/english-site-action-calendar-body-html.sql and
-- sql/english-site-team-task-ticks.sql.
-- Do not re-run english-site-team-task-ticks.sql afterwards: its seed
-- would put the old team titles and the approval note back.
--
-- This file does not insert todos. It retitles a row only when the
-- existing title is one of the known long forms, and it refuses if more
-- than one row matches.

begin;

alter table workspace.todos
  add column if not exists note text;

alter table workspace.todos
  drop constraint if exists todos_note_len;

alter table workspace.todos
  add constraint todos_note_len
  check (note is null or char_length(note) <= 500);

comment on column workspace.todos.note is
  'Actionable work for this personal todo. Not an approval or progress status. Null when there is no note.';

do $$
declare
  def text;
  is_definer boolean;
begin
  if to_regprocedure('public.workspace_get_state()') is null then
    raise exception 'workspace_get_state() is missing';
  end if;

  select p.prosecdef
    into is_definer
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.proname = 'workspace_get_state'
    and pg_get_function_identity_arguments(p.oid) = '';

  if is_definer then
    raise exception 'workspace_get_state() is security definer; refusing to replace it';
  end if;

  def := pg_get_functiondef('public.workspace_get_state()'::regprocedure);
  if position('''body_html'', p.body_html' in def) = 0 then
    raise exception 'apply sql/english-site-action-calendar-body-html.sql first';
  end if;
end
$$;

create or replace function public.workspace_get_state()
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

  select jsonb_build_object(
    'allowed', true,
    'home', (
      select jsonb_build_object(
        'week_start_pacific', h.week_start_pacific,
        'week_end_pacific', h.week_end_pacific,
        'summary_text', h.summary_text,
        'first_downloads_total', h.first_downloads_total,
        'first_downloads_period_label', h.first_downloads_period_label,
        'first_downloads_wow_pct', h.first_downloads_wow_pct,
        'first_downloads_regions', h.first_downloads_regions,
        'active_users', h.active_users,
        'active_users_unknown_label', h.active_users_unknown_label,
        'active_users_window', h.active_users_window,
        'active_users_note', h.active_users_note,
        'paid_users', h.paid_users,
        'paid_users_window', h.paid_users_window,
        'paid_users_note', h.paid_users_note,
        'top_regions', h.top_regions,
        'top_regions_window', h.top_regions_window,
        'top_regions_note', h.top_regions_note,
        'trend_window', h.trend_window,
        'trend_weeks', h.trend_weeks,
        'trend_series', h.trend_series
      )
      from workspace.home_weeks h
      where h.is_current
      order by h.week_start_pacific desc
      limit 1
    ),
    'todos', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', t.id,
          'title', t.title,
          'note', t.note,
          'sort_order', t.sort_order,
          'is_done', coalesce(k.is_done, false),
          'ticked_at', k.ticked_at
        )
        order by t.sort_order, t.created_at
      )
      from workspace.todos t
      left join workspace.todo_ticks k
        on k.todo_id = t.id and k.user_id = auth.uid()
    ), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', p.id,
          'area', p.area,
          'parent_id', p.parent_id,
          'title', p.title,
          'slug', p.slug,
          'sort_order', p.sort_order,
          'body_text', p.body_text,
          'body_html', p.body_html,
          'link_url', p.link_url,
          'has_body', (p.body_text is not null and length(trim(p.body_text)) > 0),
          'briefing_slides', coalesce((
            select jsonb_agg(
              case
                when s.markup is not null and length(trim(s.markup)) > 0 then
                  jsonb_build_object(
                    'title', s.title,
                    'path', s.storage_path,
                    'bucket', 'workspace-briefings',
                    'html', s.markup
                  )
                else
                  jsonb_build_object(
                    'title', s.title,
                    'path', s.storage_path,
                    'bucket', 'workspace-briefings'
                  )
              end
              order by s.sort_order, s.created_at
            )
            from workspace.page_slides s
            where s.page_id = p.id
          ), '[]'::jsonb)
        )
        order by p.sort_order, p.created_at
      )
      from workspace.pages p
    ), '[]'::jsonb),
    'decisions', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', d.id,
          'page_id', d.page_id,
          'prompt', d.prompt,
          'sort_order', d.sort_order,
          'is_ticked', coalesce(k.is_ticked, false),
          'ticked_at', k.ticked_at
        )
        order by d.sort_order, d.created_at
      )
      from workspace.decisions d
      left join workspace.decision_ticks k
        on k.decision_id = d.id and k.user_id = auth.uid()
      where d.used_at is null
    ), '[]'::jsonb)
  )
  into result;

  return result;
end;
$function$;

revoke all on function public.workspace_get_state() from public, anon;
grant execute on function public.workspace_get_state() to authenticated, service_role;

-- Column privilege only. Title and other columns stay as they were.
grant update (note) on table workspace.todos to authenticated;

drop policy if exists todos_update_note_allowed on workspace.todos;
create policy todos_update_note_allowed
  on workspace.todos
  for update
  to authenticated
  using (
    auth.uid() is not null
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null and a.user_id = auth.uid()
    )
  )
  with check (
    auth.uid() is not null
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null and a.user_id = auth.uid()
    )
  );

create or replace function public.workspace_set_todo_note(p_todo_id uuid, p_note text)
returns jsonb
language plpgsql
volatile
security invoker
set search_path to 'public', 'workspace', 'pg_temp'
as $function$
declare
  cleaned text;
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

  if p_todo_id is null
     or not exists (select 1 from workspace.todos t where t.id = p_todo_id)
  then
    raise exception 'not_found' using errcode = 'P0002';
  end if;

  cleaned := nullif(btrim(coalesce(p_note, '')), '');
  if cleaned is not null and char_length(cleaned) > 500 then
    raise exception 'note_too_long' using errcode = '22001';
  end if;

  update workspace.todos
  set note = cleaned
  where id = p_todo_id;

  return jsonb_build_object('ok', true, 'id', p_todo_id, 'note', cleaned);
end;
$function$;

revoke all on function public.workspace_set_todo_note(uuid, text) from public, anon;
grant execute on function public.workspace_set_todo_note(uuid, text) to authenticated, service_role;

comment on function public.workspace_set_todo_note(uuid, text) is
  'Sets the actionable note on one personal todo for the allowed signed-in account. Empty clears it.';

-- Known long titles become the short title plus the action note.
-- At most one row each. Missing rows are reported and do not abort.
do $$
declare
  n integer;
begin
  update workspace.todos
  set title = '更新商店名稱／關鍵字',
      note = '下一版把五語名稱、副標題、keywords 貼上；德國名稱先請德語母語審稿再貼。'
  where title in (
      '更新商店名稱／關鍵字',
      '隨下一版。已批准（10/3）；五語商店文案已寫好，貼上日期未記錄；德國名稱待德語母語審稿。',
      '隨下一版。已批准（10/3）；五語商店文案已寫好，貼上日期未記錄；德國名稱待德語母語審稿'
    )
     or position('五語商店文案已寫好' in title) > 0
     or position('德國名稱待德語母語審稿' in title) > 0
     or (
       position('更新商店名稱' in title) > 0
       and position('關鍵字' in title) > 0
     );

  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'refusing to retitle % store-name todos; expected at most one', n;
  elsif n = 0 then
    raise notice 'store-name personal todo not found; note column is ready, title was not changed';
  end if;

  update workspace.todos
  set title = '日本截圖重拍',
      note = '下一版重拍日本截圖，並做出韓國版。'
  where title in (
      '日本截圖重拍',
      '隨下一版。日本 → 韓國；待 Cynthia 批准 07。',
      '隨下一版。日本 → 韓國；待 Cynthia 批准 07'
    )
     or position('日本截圖重拍' in title) > 0
     or position('待 Cynthia 批准 07' in title) > 0;

  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'refusing to retitle % japan-screenshot todos; expected at most one', n;
  elsif n = 0 then
    raise notice 'japan-screenshot personal todo not found; note column is ready, title was not changed';
  end if;
end
$$;

-- Team rows Cynthia already approved in the sample. Other team titles stay.
do $$
declare
  n integer;
begin
  if to_regclass('workspace.team_tasks') is null then
    raise exception 'apply sql/english-site-team-task-ticks.sql first';
  end if;

  update workspace.team_tasks
  set title = 'template／brick 摘要',
      note = '寫 template todo 與 brick「最近變更」摘要。'
  where id = 'team-u01'
     or title in ('template todo／brick 摘要', 'template／brick 摘要');

  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'refusing to retitle % brick-summary team tasks; expected at most one', n;
  elsif n = 0 then
    raise notice 'team-u01 not found; other team titles were left as stored';
  end if;

  update workspace.team_tasks
  set title = '日韓截圖本土化',
      note = '日本、韓國截圖併入「App Store 截圖（本土化及重新設計）」，這部分由 Chloe 做。'
  where id = 'team-d03'
     or title in (
       '日本／韓國本土化 App Store 截圖',
       '日韓截圖本土化'
     );

  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'refusing to retitle % jp-kr screenshot team tasks; expected at most one', n;
  elsif n = 0 then
    raise notice 'team-d03 not found; other team titles were left as stored';
  end if;
end
$$;

do $$
declare
  def text;
begin
  def := pg_get_functiondef('public.workspace_get_state()'::regprocedure);
  if position('''note'', t.note' in def) = 0 then
    raise exception 'safety check failed: workspace_get_state does not return todo note';
  end if;

  if has_function_privilege('anon', 'public.workspace_set_todo_note(uuid, text)', 'EXECUTE') then
    raise exception 'safety check failed: anon can execute workspace_set_todo_note';
  end if;

  if has_function_privilege('authenticated', 'public.workspace_set_todo_note(uuid, text)', 'EXECUTE') is not true then
    raise exception 'safety check failed: authenticated cannot execute workspace_set_todo_note';
  end if;

  if has_column_privilege('authenticated', 'workspace.todos', 'note', 'UPDATE') is not true then
    raise exception 'safety check failed: authenticated cannot update todos.note';
  end if;

  -- A pre-existing table-level UPDATE grant would already include title.
  -- This script only adds UPDATE (note). It does not grant title.
  if has_column_privilege('authenticated', 'workspace.todos', 'title', 'UPDATE') then
    raise notice 'authenticated can already update todos.title; this script did not add that grant';
  end if;
end
$$;

notify pgrst, 'reload schema';

commit;
