-- English-site ONLY: project kveotksbvqsxchztmwez
-- Do not run this on Production (lsdbzqclynycrfdtrwpd). Do not write to Notion.
--
-- Turns the two repeating 行動日曆 series into open-ended rules
-- (until_on null = until further notice). Stored calendar_items rows
-- stay as history and as per-date status/note overrides. The site
-- expands any date the rule still owes.
--
-- Series installed by this script:
--   Bricks Analytics 週更新
--     id b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21
--     every Monday 08:58 Asia/Hong_Kong, from 2026-10-05, until_on null
--   App Store Brief（月刊）
--     id c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32
--     first Monday of each month, date only, from 2026-11-02, until_on null
--
-- Stop one series later (keeps stored rows, stops dates that have no row):
--   update workspace.calendar_recurrences
--   set until_on = '2027-01-04', updated_at = now()
--   where id = 'b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21';
-- Use a date before the next occurrence to stop immediately. Delete the
-- rule only when no calendar_items.series_id still points at it
-- (on delete restrict). Deleting a stored occurrence row removes that
-- date's status/note; the rule shows the date again until until_on.
--
-- Apply the whole file in the SQL editor for kveotksbvqsxchztmwez.
-- It commits only when every check passes.

begin;

do $$
begin
  if to_regclass('workspace.calendar_recurrences') is not null then
    raise exception 'safety check failed: workspace.calendar_recurrences already exists';
  end if;
  if position('''recurrences''' in pg_get_functiondef('public.workspace_get_calendar_items()'::regprocedure)) > 0 then
    raise exception 'safety check failed: workspace_get_calendar_items already returns recurrences';
  end if;
end
$$;

create temp table calendar_recur_guard as
select
  id, name, status, category, markets, note, source, notion_url,
  date_start, date_end, is_datetime, source_order
from workspace.calendar_items;

do $$
declare
  repeating text;
  analytics_n integer;
  brief_n integer;
begin
  select string_agg(name, ' | ' order by name) into repeating
  from (
    select name
    from workspace.calendar_items
    group by name
    having count(*) > 1
       and name not in ('Bricks Analytics 週更新', 'App Store Brief（月刊）')
  ) extra;

  if repeating is not null then
    raise exception
      'safety check failed: unexpected repeating calendar name(s): %',
      repeating;
  end if;

  select count(*) into analytics_n
  from workspace.calendar_items
  where name = 'Bricks Analytics 週更新'
    and is_datetime
    and extract(isodow from (timezone('Asia/Hong_Kong', date_start))::date)::int = 1
    and (timezone('Asia/Hong_Kong', date_start))::time = time '08:58:00'
    and category = '數據檢視'
    and status = '已確認'
    and note = '每週一 08:58 HKT 自動更新';

  if analytics_n <> 14 then
    raise exception
      'safety check failed: expected 14 Monday 08:58 analytics rows, found %',
      analytics_n;
  end if;

  select count(*) into brief_n
  from workspace.calendar_items
  where name = 'App Store Brief（月刊）'
    and not is_datetime
    and category = 'App Store'
    and status = '計劃中'
    and note = '每月第一個週一，05 更新後撰寫'
    and (date_start at time zone 'UTC')::date =
      date_trunc('month', (date_start at time zone 'UTC'))::date
      + ((1 - extract(isodow from date_trunc('month', (date_start at time zone 'UTC'))::date)::int + 7) % 7);

  if brief_n <> 3 then
    raise exception
      'safety check failed: expected 3 first-Monday brief rows, found %',
      brief_n;
  end if;
end
$$;

create table workspace.calendar_recurrences (
  id uuid primary key,
  name text not null,
  status text not null,
  category text,
  markets text[] not null default '{}',
  note text,
  source text,
  date_start timestamptz not null,
  is_datetime boolean not null default false,
  freq text not null,
  interval_n integer not null default 1,
  byday smallint not null,
  bysetpos smallint,
  until_on date,
  source_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint calendar_recurrences_name_check check (length(btrim(name)) > 0),
  constraint calendar_recurrences_status_check check (
    status in ('未開始', '計劃中', '已確認', '已完成', '待確認', '進行中', '待後續')
  ),
  constraint calendar_recurrences_freq_check check (freq in ('weekly', 'monthly')),
  constraint calendar_recurrences_interval_check check (interval_n between 1 and 24),
  constraint calendar_recurrences_byday_check check (byday between 1 and 7),
  constraint calendar_recurrences_bysetpos_check check (
    bysetpos is null or (bysetpos between -5 and 5 and bysetpos <> 0)
  ),
  constraint calendar_recurrences_shape_check check (
    (freq = 'weekly' and bysetpos is null)
    or (freq = 'monthly' and bysetpos is not null)
  )
);

comment on table workspace.calendar_recurrences is
  'Open-ended 行動日曆 series. until_on null means until further notice. Dates with a calendar_items row (series_id + occurrence_on) keep that row''s status and note.';

comment on column workspace.calendar_recurrences.byday is
  'ISO weekday, Monday = 1 through Sunday = 7, in Asia/Hong_Kong.';

comment on column workspace.calendar_recurrences.bysetpos is
  'Monthly only. 1 = first byday of the month, -1 = last. Null for weekly.';

comment on column workspace.calendar_recurrences.until_on is
  'Last calendar date still generated, inclusive. Null = until further notice.';

alter table workspace.calendar_recurrences enable row level security;

create policy calendar_recurrences_select_allowed
  on workspace.calendar_recurrences
  for select
  to authenticated
  using (
    (select auth.uid()) is not null
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null
        and a.user_id = (select auth.uid())
    )
  );

grant select on table workspace.calendar_recurrences to authenticated;

grant select, insert, update, delete on table workspace.calendar_recurrences to service_role;

alter table workspace.calendar_items
  add column series_id uuid,
  add column occurrence_on date;

alter table workspace.calendar_items
  add constraint calendar_items_series_id_fkey
  foreign key (series_id) references workspace.calendar_recurrences (id)
  on delete restrict;

alter table workspace.calendar_items
  add constraint calendar_items_series_pair
  check (
    (series_id is null and occurrence_on is null)
    or (series_id is not null and occurrence_on is not null)
  );

alter table workspace.calendar_items
  add constraint calendar_items_series_occurrence_key
  unique (series_id, occurrence_on);

comment on column workspace.calendar_items.series_id is
  'When set, this row is one date of workspace.calendar_recurrences. The rule fills dates that have no row.';

comment on column workspace.calendar_items.occurrence_on is
  'Hong Kong calendar date for a series row. Date-only series use the UTC date, matching the existing date-only rows.';

create policy calendar_items_insert_allowed
  on workspace.calendar_items
  for insert
  to authenticated
  with check (
    (select auth.uid()) is not null
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null
        and a.user_id = (select auth.uid())
    )
  );

create policy calendar_items_update_allowed
  on workspace.calendar_items
  for update
  to authenticated
  using (
    (select auth.uid()) is not null
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null
        and a.user_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) is not null
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null
        and a.user_id = (select auth.uid())
    )
  );

grant insert (
  id, name, status, category, markets, note, source,
  date_start, date_end, is_datetime, source_order,
  series_id, occurrence_on
) on table workspace.calendar_items to authenticated;

grant update (status, note, updated_at)
  on table workspace.calendar_items to authenticated;

create function workspace.calendar_series_includes(p_series_id uuid, p_day date)
returns boolean
language plpgsql
stable
set search_path to pg_catalog, workspace, pg_temp
as $function$
declare
  r workspace.calendar_recurrences%rowtype;
  anchor date;
  month_start date;
  month_end date;
  nth date;
  months_apart integer;
begin
  select * into r
  from workspace.calendar_recurrences
  where id = p_series_id;

  if not found or p_day is null then
    return false;
  end if;

  if r.is_datetime then
    anchor := (timezone('Asia/Hong_Kong', r.date_start))::date;
  else
    anchor := (r.date_start at time zone 'UTC')::date;
  end if;

  if p_day < anchor then
    return false;
  end if;
  if r.until_on is not null and p_day > r.until_on then
    return false;
  end if;

  if r.freq = 'weekly' then
    return extract(isodow from p_day)::int = r.byday
      and ((p_day - anchor) % (7 * r.interval_n) = 0);
  end if;

  if r.freq = 'monthly' then
    if r.bysetpos is null or r.bysetpos = 0 then
      return false;
    end if;
    months_apart :=
      (extract(year from p_day)::int * 12 + extract(month from p_day)::int)
      - (extract(year from anchor)::int * 12 + extract(month from anchor)::int);
    if months_apart < 0 or (months_apart % r.interval_n) <> 0 then
      return false;
    end if;
    month_start := date_trunc('month', p_day)::date;
    if r.bysetpos > 0 then
      nth := month_start
        + ((r.byday - extract(isodow from month_start)::int + 7) % 7)
        + (r.bysetpos - 1) * 7;
      if nth >= (month_start + interval '1 month')::date then
        return false;
      end if;
      return nth = p_day;
    end if;
    month_end := (month_start + interval '1 month' - interval '1 day')::date;
    nth := month_end
      - ((extract(isodow from month_end)::int - r.byday + 7) % 7)
      + (r.bysetpos + 1) * 7;
    if nth < month_start then
      return false;
    end if;
    return nth = p_day;
  end if;

  return false;
end;
$function$;

revoke all on function workspace.calendar_series_includes(uuid, date) from public;
revoke all on function workspace.calendar_series_includes(uuid, date) from anon;
revoke all on function workspace.calendar_series_includes(uuid, date) from authenticated;
grant execute on function workspace.calendar_series_includes(uuid, date) to authenticated;

create or replace function public.workspace_get_calendar_items()
returns jsonb
language plpgsql
stable
set search_path to public, workspace, pg_temp
as $function$
declare
  result jsonb;
begin
  if auth.uid() is null
     or not exists (
       select 1 from workspace.allowed_account a
       where a.user_id is not null and a.user_id = auth.uid()
     )
  then
    return jsonb_build_object('allowed', false);
  end if;

  select jsonb_build_object(
    'allowed', true,
    'items', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', i.id,
          'name', i.name,
          'status', i.status,
          'category', i.category,
          'markets', to_jsonb(i.markets),
          'note', i.note,
          'source', i.source,
          'notion_url', i.notion_url,
          'date_start', i.date_start,
          'date_end', i.date_end,
          'is_datetime', i.is_datetime,
          'source_order', i.source_order,
          'updated_at', i.updated_at,
          'series_id', i.series_id,
          'occurrence_on', i.occurrence_on
        )
        order by i.source_order, i.created_at
      )
      from workspace.calendar_items i
    ), '[]'::jsonb),
    'recurrences', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', r.id,
          'name', r.name,
          'status', r.status,
          'category', r.category,
          'markets', to_jsonb(r.markets),
          'note', r.note,
          'source', r.source,
          'date_start', r.date_start,
          'is_datetime', r.is_datetime,
          'freq', r.freq,
          'interval_n', r.interval_n,
          'byday', r.byday,
          'bysetpos', r.bysetpos,
          'until_on', r.until_on,
          'source_order', r.source_order
        )
        order by r.source_order, r.created_at
      )
      from workspace.calendar_recurrences r
    ), '[]'::jsonb)
  )
  into result;

  return result;
end;
$function$;

create function public.workspace_save_calendar_occurrence(
  p_series_id uuid,
  p_occurrence_on date,
  p_status text,
  p_note text,
  p_touch text
)
returns jsonb
language plpgsql
set search_path to public, workspace, pg_temp
as $function$
declare
  r workspace.calendar_recurrences%rowtype;
  occ_start timestamptz;
  occ_status text;
  occ_note text;
  new_id uuid;
  result jsonb;
begin
  if auth.uid() is null
     or not exists (
       select 1 from workspace.allowed_account a
       where a.user_id is not null and a.user_id = auth.uid()
     )
  then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if p_touch is null or p_touch not in ('status', 'note') then
    raise exception 'bad_touch' using errcode = '22023';
  end if;

  if p_touch = 'status' and (
    p_status is null
    or p_status not in ('未開始', '計劃中', '已確認', '已完成', '待確認', '進行中', '待後續')
  ) then
    raise exception 'bad_status' using errcode = '22023';
  end if;

  if p_touch = 'note' and p_note is not null and char_length(p_note) > 500 then
    raise exception 'bad_note' using errcode = '22023';
  end if;

  select * into r
  from workspace.calendar_recurrences
  where id = p_series_id;

  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;

  if p_occurrence_on is null
     or not workspace.calendar_series_includes(p_series_id, p_occurrence_on)
  then
    raise exception 'bad_date' using errcode = '22023';
  end if;

  if r.is_datetime then
    occ_start := (
      p_occurrence_on::timestamp + (timezone('Asia/Hong_Kong', r.date_start))::time
    ) at time zone 'Asia/Hong_Kong';
  else
    occ_start := (p_occurrence_on::timestamp) at time zone 'UTC';
  end if;

  occ_status := case when p_touch = 'status' then p_status else r.status end;
  occ_note := case when p_touch = 'note' then p_note else r.note end;

  insert into workspace.calendar_items (
    id, name, status, category, markets, note, source,
    date_start, date_end, is_datetime, source_order,
    series_id, occurrence_on
  )
  values (
    gen_random_uuid(), r.name, occ_status, r.category, r.markets, occ_note, r.source,
    occ_start, null, r.is_datetime, r.source_order,
    r.id, p_occurrence_on
  )
  on conflict on constraint calendar_items_series_occurrence_key do update
  set
    status = case
      when p_touch = 'status' then excluded.status
      else calendar_items.status
    end,
    note = case
      when p_touch = 'note' then excluded.note
      else calendar_items.note
    end,
    updated_at = now()
  returning id into new_id;

  select jsonb_build_object(
    'ok', true,
    'id', i.id,
    'status', i.status,
    'note', i.note,
    'item', jsonb_build_object(
      'id', i.id,
      'name', i.name,
      'status', i.status,
      'category', i.category,
      'markets', to_jsonb(i.markets),
      'note', i.note,
      'source', i.source,
      'notion_url', i.notion_url,
      'date_start', i.date_start,
      'date_end', i.date_end,
      'is_datetime', i.is_datetime,
      'source_order', i.source_order,
      'updated_at', i.updated_at,
      'series_id', i.series_id,
      'occurrence_on', i.occurrence_on
    )
  )
  into result
  from workspace.calendar_items i
  where i.id = new_id;

  return result;
end;
$function$;

revoke all on function public.workspace_save_calendar_occurrence(uuid, date, text, text, text) from public;
revoke all on function public.workspace_save_calendar_occurrence(uuid, date, text, text, text) from anon;
revoke all on function public.workspace_save_calendar_occurrence(uuid, date, text, text, text) from authenticated;
grant execute on function public.workspace_save_calendar_occurrence(uuid, date, text, text, text) to authenticated;

insert into workspace.calendar_recurrences (
  id, name, status, category, markets, note, source,
  date_start, is_datetime, freq, interval_n, byday, bysetpos,
  until_on, source_order
)
select
  'b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21'::uuid,
  i.name,
  i.status,
  i.category,
  i.markets,
  i.note,
  i.source,
  i.date_start,
  i.is_datetime,
  'weekly',
  1,
  1,
  null,
  null,
  (select min(source_order) from workspace.calendar_items where name = i.name)
from workspace.calendar_items i
where i.name = 'Bricks Analytics 週更新'
order by i.date_start
limit 1;

insert into workspace.calendar_recurrences (
  id, name, status, category, markets, note, source,
  date_start, is_datetime, freq, interval_n, byday, bysetpos,
  until_on, source_order
)
select
  'c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32'::uuid,
  i.name,
  i.status,
  i.category,
  i.markets,
  i.note,
  i.source,
  i.date_start,
  i.is_datetime,
  'monthly',
  1,
  1,
  1,
  null,
  (select min(source_order) from workspace.calendar_items where name = i.name)
from workspace.calendar_items i
where i.name = 'App Store Brief（月刊）'
order by i.date_start
limit 1;

update workspace.calendar_items
set
  series_id = 'b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21',
  occurrence_on = (timezone('Asia/Hong_Kong', date_start))::date
where name = 'Bricks Analytics 週更新';

update workspace.calendar_items
set
  series_id = 'c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32',
  occurrence_on = (date_start at time zone 'UTC')::date
where name = 'App Store Brief（月刊）';

do $$
declare
  linked integer;
  drifted integer;
begin
  select count(*) into linked
  from workspace.calendar_items
  where series_id = 'b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21'
    and occurrence_on is not null;

  if linked <> 14 then
    raise exception 'safety check failed: analytics linkage updated % rows', linked;
  end if;

  select count(*) into linked
  from workspace.calendar_items
  where series_id = 'c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32'
    and occurrence_on is not null;

  if linked <> 3 then
    raise exception 'safety check failed: brief linkage updated % rows', linked;
  end if;

  if (select count(*) from workspace.calendar_items where series_id is not null) <> 17 then
    raise exception 'safety check failed: unexpected series_id rows';
  end if;

  if (select count(*) from workspace.calendar_items) <> (select count(*) from calendar_recur_guard) then
    raise exception 'safety check failed: calendar row count changed';
  end if;

  select count(*) into drifted
  from workspace.calendar_items i
  join calendar_recur_guard g on g.id = i.id
  where i.name is distinct from g.name
     or i.status is distinct from g.status
     or i.category is distinct from g.category
     or i.markets is distinct from g.markets
     or i.note is distinct from g.note
     or i.source is distinct from g.source
     or i.notion_url is distinct from g.notion_url
     or i.date_start is distinct from g.date_start
     or i.date_end is distinct from g.date_end
     or i.is_datetime is distinct from g.is_datetime
     or i.source_order is distinct from g.source_order;

  if drifted <> 0 then
    raise exception 'safety check failed: % calendar row(s) changed besides series linkage', drifted;
  end if;

  if not workspace.calendar_series_includes('b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21', '2026-10-05')
     or not workspace.calendar_series_includes('b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21', '2027-01-04')
     or not workspace.calendar_series_includes('b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21', '2027-01-11')
     or not workspace.calendar_series_includes('b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21', '2028-06-26')
     or workspace.calendar_series_includes('b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21', '2027-01-12')
     or workspace.calendar_series_includes('b7c1a4e2-6f08-4c3d-9a55-1e8d0c7b4a21', '2026-10-04')
  then
    raise exception 'safety check failed: weekly analytics dates';
  end if;

  if not workspace.calendar_series_includes('c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32', '2026-11-02')
     or not workspace.calendar_series_includes('c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32', '2026-12-07')
     or not workspace.calendar_series_includes('c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32', '2027-01-04')
     or not workspace.calendar_series_includes('c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32', '2027-02-01')
     or not workspace.calendar_series_includes('c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32', '2027-04-05')
     or workspace.calendar_series_includes('c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32', '2027-01-11')
     or workspace.calendar_series_includes('c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32', '2026-12-14')
     or workspace.calendar_series_includes('c8d2b5f3-7a19-4d4e-8b66-2f9e1d8c5b32', '2026-10-05')
  then
    raise exception 'safety check failed: monthly brief dates';
  end if;
end
$$;

notify pgrst, 'reload schema';

commit;
