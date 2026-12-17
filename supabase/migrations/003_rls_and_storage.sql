-- ============================================================================
-- Migration 003: Row Level Security (RLS) Policies & Supabase Storage Setup
-- ============================================================================

-- Enable RLS on ALL tables
alter table public.media enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_categories enable row level security;
alter table public.project_sections enable row level security;
alter table public.experiences enable row level security;
alter table public.engagements enable row level security;
alter table public.collaborations enable row level security;
alter table public.portfolio_editions enable row level security;
alter table public.edition_projects enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;
alter table public.admin_users enable row level security;
alter table public.content_versions enable row level security;

-- ----------------------------------------------------------------------------
-- 1. MEDIA
-- ----------------------------------------------------------------------------
drop policy if exists "media_public_read" on public.media;
create policy "media_public_read"
  on public.media for select
  to anon, authenticated
  using (true);

drop policy if exists "media_admin_all" on public.media;
create policy "media_admin_all"
  on public.media for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. PROFILES
-- ----------------------------------------------------------------------------
drop policy if exists "profiles_public_read" on public.profiles;
create policy "profiles_public_read"
  on public.profiles for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. CATEGORIES
-- ----------------------------------------------------------------------------
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "categories_admin_all" on public.categories;
create policy "categories_admin_all"
  on public.categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. PROJECTS
-- ----------------------------------------------------------------------------
drop policy if exists "projects_public_read" on public.projects;
create policy "projects_public_read"
  on public.projects for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "projects_admin_all" on public.projects;
create policy "projects_admin_all"
  on public.projects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. PROJECT_CATEGORIES
-- ----------------------------------------------------------------------------
drop policy if exists "project_categories_public_read" on public.project_categories;
create policy "project_categories_public_read"
  on public.project_categories for select
  to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.projects p
      where p.id = project_categories.project_id
        and p.status = 'published'
    )
  );

drop policy if exists "project_categories_admin_all" on public.project_categories;
create policy "project_categories_admin_all"
  on public.project_categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. PROJECT_SECTIONS
-- ----------------------------------------------------------------------------
drop policy if exists "project_sections_public_read" on public.project_sections;
create policy "project_sections_public_read"
  on public.project_sections for select
  to anon, authenticated
  using (
    public.is_admin()
    or (
      is_visible = true
      and exists (
        select 1 from public.projects p
        where p.id = project_sections.project_id
          and p.status = 'published'
      )
    )
  );

drop policy if exists "project_sections_admin_all" on public.project_sections;
create policy "project_sections_admin_all"
  on public.project_sections for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. EXPERIENCES
-- ----------------------------------------------------------------------------
drop policy if exists "experiences_public_read" on public.experiences;
create policy "experiences_public_read"
  on public.experiences for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "experiences_admin_all" on public.experiences;
create policy "experiences_admin_all"
  on public.experiences for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. ENGAGEMENTS
-- ----------------------------------------------------------------------------
drop policy if exists "engagements_public_read" on public.engagements;
create policy "engagements_public_read"
  on public.engagements for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "engagements_admin_all" on public.engagements;
create policy "engagements_admin_all"
  on public.engagements for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. COLLABORATIONS
-- ----------------------------------------------------------------------------
drop policy if exists "collaborations_public_read" on public.collaborations;
create policy "collaborations_public_read"
  on public.collaborations for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "collaborations_admin_all" on public.collaborations;
create policy "collaborations_admin_all"
  on public.collaborations for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. PORTFOLIO_EDITIONS
-- ----------------------------------------------------------------------------
drop policy if exists "portfolio_editions_public_read" on public.portfolio_editions;
create policy "portfolio_editions_public_read"
  on public.portfolio_editions for select
  to anon, authenticated
  using (status in ('published', 'unlisted') or public.is_admin());

drop policy if exists "portfolio_editions_admin_all" on public.portfolio_editions;
create policy "portfolio_editions_admin_all"
  on public.portfolio_editions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 11. EDITION_PROJECTS
-- ----------------------------------------------------------------------------
drop policy if exists "edition_projects_public_read" on public.edition_projects;
create policy "edition_projects_public_read"
  on public.edition_projects for select
  to anon, authenticated
  using (
    public.is_admin()
    or (
      exists (
        select 1 from public.portfolio_editions pe
        where pe.id = edition_projects.edition_id
          and pe.status in ('published', 'unlisted')
      )
      and exists (
        select 1 from public.projects p
        where p.id = edition_projects.project_id
          and p.status = 'published'
      )
    )
  );

drop policy if exists "edition_projects_admin_all" on public.edition_projects;
create policy "edition_projects_admin_all"
  on public.edition_projects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 12. SITE_SETTINGS
-- ----------------------------------------------------------------------------
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "site_settings_admin_all" on public.site_settings;
create policy "site_settings_admin_all"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 13. CONTACT_MESSAGES (Anon INSERT only, Admin SELECT/UPDATE/DELETE)
-- ----------------------------------------------------------------------------
drop policy if exists "contact_messages_public_insert" on public.contact_messages;
create policy "contact_messages_public_insert"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) > 0
    and char_length(trim(email)) > 2
    and char_length(trim(message)) > 0
  );

drop policy if exists "contact_messages_admin_read" on public.contact_messages;
create policy "contact_messages_admin_read"
  on public.contact_messages for select
  to authenticated
  using (public.is_admin());

drop policy if exists "contact_messages_admin_update" on public.contact_messages;
create policy "contact_messages_admin_update"
  on public.contact_messages for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "contact_messages_admin_delete" on public.contact_messages;
create policy "contact_messages_admin_delete"
  on public.contact_messages for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 14. ADMIN_USERS (Strictly private self-check only)
-- ----------------------------------------------------------------------------
drop policy if exists "admin_users_self_read" on public.admin_users;
create policy "admin_users_self_read"
  on public.admin_users for select
  to authenticated
  using (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 15. CONTENT_VERSIONS (Admin only)
-- ----------------------------------------------------------------------------
drop policy if exists "content_versions_admin_all" on public.content_versions;
create policy "content_versions_admin_all"
  on public.content_versions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- SUPABASE STORAGE BUCKETS & RLS POLICIES
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'portfolio-media',
    'portfolio-media',
    true,
    15728640, -- 15 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml', 'video/mp4', 'video/webm']
  ),
  (
    'portfolio-documents',
    'portfolio-documents',
    true,
    31457280, -- 30 MB
    array['application/pdf']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "storage_public_read_portfolio_buckets" on storage.objects;
create policy "storage_public_read_portfolio_buckets"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('portfolio-media', 'portfolio-documents'));

drop policy if exists "storage_admin_insert_portfolio_buckets" on storage.objects;
create policy "storage_admin_insert_portfolio_buckets"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('portfolio-media', 'portfolio-documents')
    and public.is_admin()
  );

drop policy if exists "storage_admin_update_portfolio_buckets" on storage.objects;
create policy "storage_admin_update_portfolio_buckets"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('portfolio-media', 'portfolio-documents')
    and public.is_admin()
  )
  with check (
    bucket_id in ('portfolio-media', 'portfolio-documents')
    and public.is_admin()
  );

drop policy if exists "storage_admin_delete_portfolio_buckets" on storage.objects;
create policy "storage_admin_delete_portfolio_buckets"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('portfolio-media', 'portfolio-documents')
    and public.is_admin()
  );
