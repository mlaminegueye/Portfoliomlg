-- ============================================================================
-- Migration 004: Explicit Least-Privilege PostgreSQL Table Grants
-- Required when Supabase default schema grants do not auto-grant public tables
-- to anon / authenticated roles. All row access remains governed by RLS.
-- ============================================================================

grant usage on schema public to anon, authenticated;

-- 1. Publicly readable content tables (RLS filters to published / unlisted only)
grant select on
  public.media,
  public.profiles,
  public.categories,
  public.projects,
  public.project_categories,
  public.project_sections,
  public.experiences,
  public.engagements,
  public.collaborations,
  public.portfolio_editions,
  public.edition_projects,
  public.site_settings
to anon;

-- Explicitly ensure anon has NO write privileges on content tables
revoke insert, update, delete, truncate on
  public.media,
  public.profiles,
  public.categories,
  public.projects,
  public.project_categories,
  public.project_sections,
  public.experiences,
  public.engagements,
  public.collaborations,
  public.portfolio_editions,
  public.edition_projects,
  public.site_settings
from anon;

-- 2. Contact Messages: anon can ONLY insert (never select/update/delete)
revoke all on public.contact_messages from anon;
grant insert on public.contact_messages to anon;

-- 3. Admin-only / private tables: anon has ZERO privileges
revoke all on public.admin_users from anon;
revoke all on public.content_versions from anon;

-- 4. Authenticated role grants (RLS enforces public.is_admin() on every write/draft)
grant select, insert, update, delete on
  public.media,
  public.profiles,
  public.categories,
  public.projects,
  public.project_categories,
  public.project_sections,
  public.experiences,
  public.engagements,
  public.collaborations,
  public.portfolio_editions,
  public.edition_projects,
  public.site_settings,
  public.contact_messages,
  public.content_versions
to authenticated;

-- admin_users is read-only (self-check) even for authenticated users
revoke all on public.admin_users from authenticated;
grant select on public.admin_users to authenticated;
