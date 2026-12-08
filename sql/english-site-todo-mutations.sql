-- English-site ONLY: project kveotksbvqsxchztmwez
-- Do not run this on Production (lsdbzqclynycrfdtrwpd).
--
-- Lets the allowed signed-in account add, rename, and delete personal
-- homepage todos. Completion stays on public.workspace_set_todo_tick:
-- is_done is still the caller's workspace.todo_ticks row, and a missing
-- tick still means not done.
--
-- workspace_get_state already returns every workspace.todos row, so this
-- script does not replace it. New and renamed rows show up on the next
-- read. Deleting a todo removes its ticks through the existing
-- todo_ticks.todo_id ON DELETE CASCADE foreign key.
--
-- Auth matches workspace_set_todo_tick: SECURITY INVOKER, auth.uid()
-- required, and the user must be in workspace.allowed_account.
-- authenticated gains insert (title, sort_order), update (title), and
-- delete on workspace.todos, with RLS policies for those commands.
-- anon is not granted. id, created_at, and tick rows are not writable
-- through those column grants.
--
-- The transaction aborts unless the cascade foreign key is still in
-- place, existing todo rows already satisfy the title check, and this
-- script does not change todos, ticks, or the two existing todo functions.
-- Apply the whole file in the Supabase SQL editor for kveotksbvqsxchztmwez.
-- It commits only when every check passes.

begin;

do $$
declare
  name text;
begin
  foreach name in array array[
    'todo_mut_row_guard',
    'todo_mut_tick_guard',
    'todo_mut_fn_guard'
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

create temp table todo_mut_row_guard as
select id, title, sort_order, created_at
from workspace.todos;

create temp table todo_mut_tick_guard as
select todo_id, user_id, is_done, ticked_at
from workspace.todo_ticks;

create temp table todo_mut_fn_guard as
select
  md5(pg_get_functiondef('public.workspace_get_state()'::regprocedure)) as get_state,
  md5(pg_get_functiondef('public.workspace_set_todo_tick(uuid, boolean)'::regprocedure)) as set_tick;

do $$
declare
  fk text;
  bad_titles integer;
begin
  select pg_get_constraintdef(oid) into fk
  from pg_constraint
  where conname = 'todo_ticks_todo_id_fkey'
    and conrelid = 'workspace.todo_ticks'::regclass;

  if fk is null or position('ON DELETE CASCADE' in upper(fk)) = 0
     or position('REFERENCES workspace.todos(id)' in fk) = 0
  then
    raise exception
      'safety check failed: todo_ticks.todo_id must reference workspace.todos(id) on delete cascade (found %)',
      coalesce(fk, 'missing');
  end if;

  select count(*) into bad_titles
  from workspace.todos
  where title is distinct from btrim(title)
     or char_length(title) < 1
     or char_length(title) > 200;

  if bad_titles <> 0 then
    raise exception
      'safety check failed: % existing todo title(s) are blank, untrimmed, or longer than 200 characters',
      bad_titles;
  end if;

  if position('from workspace.todos' in pg_get_functiondef('public.workspace_get_state()'::regprocedure)) = 0
     or position('coalesce(k.is_done, false)' in pg_get_functiondef('public.workspace_get_state()'::regprocedure)) = 0
  then
    raise exception 'safety check failed: workspace_get_state no longer returns todos with coalesce(k.is_done, false)';
  end if;
end
$$;

alter table workspace.todos
  drop constraint if exists todos_title_present;

alter table workspace.todos
  add constraint todos_title_present
  check (
    title = btrim(title)
    and char_length(title) between 1 and 200
  );

comment on constraint todos_title_present on workspace.todos is
  'Stored titles are trimmed and at most 200 characters. The create and rename RPCs trim before writing.';

drop policy if exists todos_insert_allowed on workspace.todos;
create policy todos_insert_allowed
  on workspace.todos
  for insert
  to authenticated
  with check (
    auth.uid() is not null
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null and a.user_id = auth.uid()
    )
  );

drop policy if exists todos_update_allowed on workspace.todos;
create policy todos_update_allowed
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

drop policy if exists todos_delete_allowed on workspace.todos;
create policy todos_delete_allowed
  on workspace.todos
  for delete
  to authenticated
  using (
    auth.uid() is not null
    and exists (
      select 1
      from workspace.allowed_account a
      where a.user_id is not null and a.user_id = auth.uid()
    )
  );

grant insert (title, sort_order), update (title), delete
  on table workspace.todos to authenticated;

create or replace function public.workspace_create_todo(p_title text)
returns jsonb
language plpgsql
volatile
security invoker
set search_path to 'public', 'workspace', 'pg_temp'
as $function$
declare
  v_title text;
  v_sort integer;
  v_id uuid;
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

  v_title := btrim(coalesce(p_title, ''));
  if char_length(v_title) < 1 or char_length(v_title) > 200 then
    raise exception 'invalid_title' using errcode = '22023';
  end if;

  select coalesce(max(t.sort_order), 0) + 10
    into v_sort
  from workspace.todos t;

  insert into workspace.todos (title, sort_order)
  values (v_title, v_sort)
  returning id into v_id;

  return jsonb_build_object(
    'ok', true,
    'id', v_id,
    'title', v_title,
    'sort_order', v_sort,
    'is_done', false
  );
end;
$function$;

create or replace function public.workspace_update_todo_title(p_todo_id uuid, p_title text)
returns jsonb
language plpgsql
volatile
security invoker
set search_path to 'public', 'workspace', 'pg_temp'
as $function$
declare
  v_title text;
  v_count integer;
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

  if p_todo_id is null then
    raise exception 'not_found' using errcode = 'P0002';
  end if;

  v_title := btrim(coalesce(p_title, ''));
  if char_length(v_title) < 1 or char_length(v_title) > 200 then
    raise exception 'invalid_title' using errcode = '22023';
  end if;

  update workspace.todos
  set title = v_title
  where id = p_todo_id;

  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'not_found' using errcode = 'P0002';
  end if;

  return jsonb_build_object(
    'ok', true,
    'id', p_todo_id,
    'title', v_title
  );
end;
$function$;

create or replace function public.workspace_delete_todo(p_todo_id uuid)
returns jsonb
language plpgsql
volatile
security invoker
set search_path to 'public', 'workspace', 'pg_temp'
as $function$
declare
  v_count integer;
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

  if p_todo_id is null then
    raise exception 'not_found' using errcode = 'P0002';
  end if;

  delete from workspace.todos
  where id = p_todo_id;

  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'not_found' using errcode = 'P0002';
  end if;

  return jsonb_build_object('ok', true, 'id', p_todo_id);
end;
$function$;

revoke all on function public.workspace_create_todo(text) from public, anon;
revoke all on function public.workspace_update_todo_title(uuid, text) from public, anon;
revoke all on function public.workspace_delete_todo(uuid) from public, anon;

grant execute on function public.workspace_create_todo(text) to authenticated, service_role;
grant execute on function public.workspace_update_todo_title(uuid, text) to authenticated, service_role;
grant execute on function public.workspace_delete_todo(uuid) to authenticated, service_role;

comment on function public.workspace_create_todo(text) is
  'Inserts one shared workspace todo for an allowed signed-in account. Sort order is ten past the current maximum. is_done stays false until workspace_set_todo_tick.';
comment on function public.workspace_update_todo_title(uuid, text) is
  'Renames one shared workspace todo for an allowed signed-in account. Does not change sort order or ticks.';
comment on function public.workspace_delete_todo(uuid) is
  'Deletes one shared workspace todo for an allowed signed-in account. Ticks are removed by ON DELETE CASCADE.';

notify pgrst, 'reload schema';

do $$
declare
  changed integer;
  guard_get_state text;
  guard_set_tick text;
  definer_count integer;
begin
  select count(*) into changed
  from workspace.todos t
  full join todo_mut_row_guard g on g.id = t.id
  where t.id is null
     or g.id is null
     or t.title is distinct from g.title
     or t.sort_order is distinct from g.sort_order
     or t.created_at is distinct from g.created_at;

  if changed <> 0 then
    raise exception 'safety check failed: workspace.todos changed (% row differences)', changed;
  end if;

  select count(*) into changed
  from workspace.todo_ticks t
  full join todo_mut_tick_guard g
    on g.todo_id = t.todo_id and g.user_id = t.user_id
  where t.todo_id is null
     or g.todo_id is null
     or t.is_done is distinct from g.is_done
     or t.ticked_at is distinct from g.ticked_at;

  if changed <> 0 then
    raise exception 'safety check failed: workspace.todo_ticks changed';
  end if;

  select g.get_state, g.set_tick into guard_get_state, guard_set_tick
  from todo_mut_fn_guard g;
  if guard_get_state is distinct from md5(pg_get_functiondef('public.workspace_get_state()'::regprocedure))
     or guard_set_tick is distinct from md5(pg_get_functiondef('public.workspace_set_todo_tick(uuid, boolean)'::regprocedure))
  then
    raise exception 'safety check failed: workspace_get_state or workspace_set_todo_tick was replaced';
  end if;

  select count(*) into definer_count
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.proname in (
      'workspace_create_todo',
      'workspace_update_todo_title',
      'workspace_delete_todo'
    )
    and p.prosecdef;

  if definer_count <> 0 then
    raise exception 'safety check failed: todo mutation functions must be security invoker';
  end if;

  if has_function_privilege('anon', 'public.workspace_create_todo(text)', 'execute')
     or has_function_privilege('anon', 'public.workspace_update_todo_title(uuid, text)', 'execute')
     or has_function_privilege('anon', 'public.workspace_delete_todo(uuid)', 'execute')
     or has_function_privilege('public', 'public.workspace_create_todo(text)', 'execute')
     or has_function_privilege('public', 'public.workspace_update_todo_title(uuid, text)', 'execute')
     or has_function_privilege('public', 'public.workspace_delete_todo(uuid)', 'execute')
  then
    raise exception 'safety check failed: anon or public can execute a todo mutation';
  end if;

  if not has_function_privilege('authenticated', 'public.workspace_create_todo(text)', 'execute')
     or not has_function_privilege('authenticated', 'public.workspace_update_todo_title(uuid, text)', 'execute')
     or not has_function_privilege('authenticated', 'public.workspace_delete_todo(uuid)', 'execute')
  then
    raise exception 'safety check failed: authenticated cannot execute a todo mutation';
  end if;

  if not has_column_privilege('authenticated', 'workspace.todos', 'title', 'insert')
     or not has_column_privilege('authenticated', 'workspace.todos', 'sort_order', 'insert')
     or not has_column_privilege('authenticated', 'workspace.todos', 'title', 'update')
     or not has_table_privilege('authenticated', 'workspace.todos', 'delete')
  then
    raise exception 'safety check failed: authenticated is missing a required todo grant';
  end if;

  if has_column_privilege('authenticated', 'workspace.todos', 'id', 'insert')
     or has_column_privilege('authenticated', 'workspace.todos', 'id', 'update')
     or has_column_privilege('authenticated', 'workspace.todos', 'created_at', 'update')
     or has_column_privilege('authenticated', 'workspace.todos', 'sort_order', 'update')
     or has_table_privilege('anon', 'workspace.todos', 'insert')
     or has_table_privilege('anon', 'workspace.todos', 'update')
     or has_table_privilege('anon', 'workspace.todos', 'delete')
  then
    raise exception 'safety check failed: todo grants are wider than title insert/update and row delete';
  end if;

  if (
    select count(*)
    from pg_policy pol
    join pg_class c on c.oid = pol.polrelid
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'workspace'
      and c.relname = 'todos'
      and pol.polname in (
        'todos_insert_allowed',
        'todos_update_allowed',
        'todos_delete_allowed'
      )
  ) <> 3 then
    raise exception 'safety check failed: expected three new todo policies';
  end if;
end
$$;

commit;
