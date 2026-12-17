-- ============================================================================
-- RLS Security Verification Suite (Run in Supabase SQL Editor inside a transaction)
-- Wraps tests in BEGIN ... ROLLBACK so no test rows persist.
-- ============================================================================

begin;

-- Prepare synthetic draft & published test projects as superuser/postgres
insert into public.projects (id, slug, title, status, is_demo)
values
  ('11111111-1111-1111-1111-111111111111', 'rls-test-published', '{"fr":"Publié","en":"Published"}'::jsonb, 'published', true),
  ('22222222-2222-2222-2222-222222222222', 'rls-test-draft', '{"fr":"Brouillon","en":"Draft"}'::jsonb, 'draft', true)
on conflict (id) do nothing;

insert into public.contact_messages (id, name, email, message, locale)
values ('33333333-3333-3333-3333-333333333333', 'RLS Test', 'test@example.com', 'Secret message', 'fr')
on conflict (id) do nothing;

-- 1. Test ANON role
set local role anon;

do $$
declare
  v_count int;
begin
  -- Anon MUST NOT see draft projects
  select count(*) into v_count from public.projects where id = '22222222-2222-2222-2222-222222222222';
  if v_count <> 0 then
    raise exception 'RLS FAIL: anon can read draft project';
  end if;

  -- Anon CAN see published projects
  select count(*) into v_count from public.projects where id = '11111111-1111-1111-1111-111111111111';
  if v_count <> 1 then
    raise exception 'RLS FAIL: anon cannot read published project';
  end if;

  -- Anon MUST NOT read contact_messages (blocked either by REVOKE or by RLS)
  begin
    select count(*) into v_count from public.contact_messages;
    if v_count <> 0 then
      raise exception 'RLS FAIL: anon can read contact_messages';
    end if;
  exception when insufficient_privilege then
    -- Expected when SELECT is revoked from anon
  end;

  -- Anon MUST NOT insert into projects
  begin
    insert into public.projects (slug, title, status) values ('anon-hack', '{"fr":"x","en":"x"}'::jsonb, 'published');
    raise exception 'RLS FAIL: anon inserted into projects';
  exception when insufficient_privilege then
    -- Expected
  end;

  -- Anon CAN insert into contact_messages
  insert into public.contact_messages (name, email, message, locale)
  values ('Visitor', 'visitor@example.com', 'Hello', 'fr');
end $$;

reset role;

-- 2. Test AUTHENTICATED non-admin user (not in admin_users)
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"99999999-9999-9999-9999-999999999999","role":"authenticated"}', true);

do $$
declare
  v_count int;
begin
  if public.is_admin() then
    raise exception 'RLS FAIL: non-admin recognized as admin';
  end if;

  select count(*) into v_count from public.projects where id = '22222222-2222-2222-2222-222222222222';
  if v_count <> 0 then
    raise exception 'RLS FAIL: non-admin authenticated user can read draft project';
  end if;

  select count(*) into v_count from public.contact_messages;
  if v_count <> 0 then
    raise exception 'RLS FAIL: non-admin authenticated user can read contact_messages';
  end if;

  begin
    update public.projects set status = 'published' where id = '22222222-2222-2222-2222-222222222222';
    -- If 0 rows updated because USING blocked it, check row count
    if found then
      raise exception 'RLS FAIL: non-admin updated project';
    end if;
  exception when insufficient_privilege then
    -- Expected
  end;
end $$;

reset role;
rollback;

-- If script reaches here without exceptions, all RLS checks passed!
select 'RLS VERIFICATION PASSED' as status;
