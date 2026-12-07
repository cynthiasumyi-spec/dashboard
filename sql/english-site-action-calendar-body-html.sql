-- English-site ONLY: project kveotksbvqsxchztmwez
-- Do not run this on Production (lsdbzqclynycrfdtrwpd).
--
-- The live site reads pages from public.workspace_get_state(). That
-- function currently returns body_text and briefing_slides, not body_html.
-- workspace.pages has no body_html column. authenticated SELECT is granted
-- per column, so a new column is invisible until it is granted.
--
-- This script:
--   1. Adds nullable text column workspace.pages.body_html (no default;
--      metadata-only on Postgres 17).
--   2. Grants the same read/write column privileges the other page columns
--      already have. anon is not granted.
--   3. Sets body_html on exactly one row: 行動日曆
--      03e98d35-ee41-55ec-b13d-ff16f91fe5aa, area tasks, slug action-calendar,
--      and only if that row has no native briefing markup.
--   4. Leaves body_text, slides, and every other page untouched.
--   5. Returns body_html from workspace_get_state. The rest of the function
--      matches the English-site definition read on 2026-12-07.
--
-- The statement aborts (and rolls back) unless that exact row is updated
-- once. Review the final SELECT, then commit is automatic only if every
-- check passes.
--
-- Mount fragment the site renders inside .page-body:
--   <div data-acc-mount class="acc-mount" aria-label="行動日曆"></div>

begin;

alter table workspace.pages
  add column if not exists body_html text;

comment on column workspace.pages.body_html is
  'Optional HTML fragment for a non-briefing page. The site renders it only when the page has no native briefing markup.';

grant select (body_html) on table workspace.pages to authenticated;

grant select (body_html), insert (body_html), update (body_html), references (body_html)
  on table workspace.pages to service_role;

do $$
declare
  matched integer;
  native_slides integer;
  updated integer;
begin
  select count(*) into matched
  from workspace.pages
  where id = '03e98d35-ee41-55ec-b13d-ff16f91fe5aa'::uuid
    and title = '行動日曆'
    and area = 'tasks'
    and slug = 'action-calendar';

  if matched <> 1 then
    raise exception
      'safety check failed: expected exactly 1 行動日曆 row (03e98d35-ee41-55ec-b13d-ff16f91fe5aa, area tasks), found %',
      matched;
  end if;

  select count(*) into native_slides
  from workspace.page_slides
  where page_id = '03e98d35-ee41-55ec-b13d-ff16f91fe5aa'::uuid
    and markup is not null
    and length(trim(markup)) > 0;

  if native_slides <> 0 then
    raise exception
      'safety check failed: 行動日曆 has % native briefing slide(s); body_html was not set',
      native_slides;
  end if;

  update workspace.pages
  set body_html = '<div data-acc-mount class="acc-mount" aria-label="行動日曆"></div>',
      updated_at = now()
  where id = '03e98d35-ee41-55ec-b13d-ff16f91fe5aa'::uuid
    and title = '行動日曆'
    and area = 'tasks'
    and slug = 'action-calendar';

  get diagnostics updated = row_count;
  if updated <> 1 then
    raise exception 'safety check failed: update touched % rows', updated;
  end if;
end
$$;

do $$
declare
  def text;
  known_md5 constant text := '277346aee24068c20dd4615d0a1afc1a';
begin
  def := pg_get_functiondef('public.workspace_get_state()'::regprocedure);
  if md5(def) is distinct from known_md5
     and position('''body_html'', p.body_html' in def) = 0
  then
    raise exception
      'safety check failed: workspace_get_state no longer matches the 2026-12-07 definition (md5 %); refusing to replace it',
      md5(def);
  end if;
end
$$;

create or replace function public.workspace_get_state()
returns jsonb
language plpgsql
stable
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

do $$
declare
  row_title text;
  row_area text;
  row_slug text;
  row_html text;
  slide_count integer;
begin
  select title, area, slug, body_html
    into row_title, row_area, row_slug, row_html
  from workspace.pages
  where id = '03e98d35-ee41-55ec-b13d-ff16f91fe5aa'::uuid;

  if row_title is distinct from '行動日曆'
     or row_area is distinct from 'tasks'
     or row_slug is distinct from 'action-calendar'
     or row_html is distinct from '<div data-acc-mount class="acc-mount" aria-label="行動日曆"></div>'
  then
    raise exception 'safety check failed: 行動日曆 body_html did not stick';
  end if;

  select count(*) into slide_count
  from workspace.page_slides
  where page_id = '03e98d35-ee41-55ec-b13d-ff16f91fe5aa'::uuid;

  if slide_count <> 0 then
    raise exception 'safety check failed: 行動日曆 slide count changed to %', slide_count;
  end if;

  if position('''body_html'', p.body_html' in pg_get_functiondef('public.workspace_get_state()'::regprocedure)) = 0 then
    raise exception 'safety check failed: workspace_get_state does not return body_html';
  end if;

  if has_column_privilege('authenticated', 'workspace.pages', 'body_html', 'SELECT') is not true then
    raise exception 'safety check failed: authenticated cannot select body_html';
  end if;
end
$$;

commit;
