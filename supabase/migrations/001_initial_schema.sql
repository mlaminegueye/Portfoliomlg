-- ============================================================================
-- Migration 001: Initial PostgreSQL Schema for Portfolio & CMS
-- Bilingual (FR / EN) relational schema with Draft/Preview/Publish/Versioning
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Media Library (centralized asset catalog synced with Supabase Storage)
-- ----------------------------------------------------------------------------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'portfolio-media',
  storage_path text not null unique,
  public_url text not null,
  file_name text not null,
  media_type text not null default 'image'
    check (media_type in ('image', 'video', 'pdf', 'other')),
  mime_type text,
  file_size_bytes bigint,
  width integer,
  height integer,
  folder text not null default 'general',
  alt_text jsonb not null default '{"fr":"","en":""}'::jsonb,
  caption jsonb not null default '{"fr":"","en":""}'::jsonb,
  credits text,
  is_external boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_media_folder on public.media(folder);
create index if not exists idx_media_type on public.media(media_type);
create index if not exists idx_media_is_demo on public.media(is_demo);

-- ----------------------------------------------------------------------------
-- 2. Profiles (Creator biography, hero, portraits, CV, practice areas)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default 'primary',
  full_name text not null,
  logo_text text not null default 'M. L. Gueye',
  location text not null default 'Dakar, Sénégal',
  tagline jsonb not null default '{"fr":"","en":""}'::jsonb,
  hero_eyebrow jsonb not null default '{"fr":"","en":""}'::jsonb,
  hero_title jsonb not null default '{"fr":"","en":""}'::jsonb,
  hero_subtitle jsonb not null default '{"fr":"","en":""}'::jsonb,
  hero_cta_work jsonb not null default '{"fr":"","en":""}'::jsonb,
  hero_cta_about jsonb not null default '{"fr":"","en":""}'::jsonb,
  hero_cta_contact jsonb not null default '{"fr":"","en":""}'::jsonb,
  about_eyebrow jsonb not null default '{"fr":"","en":""}'::jsonb,
  short_bio jsonb not null default '{"fr":"","en":""}'::jsonb,
  extended_bio_title jsonb not null default '{"fr":"","en":""}'::jsonb,
  extended_bio jsonb not null default '{"fr":"","en":""}'::jsonb,
  practice_title jsonb not null default '{"fr":"","en":""}'::jsonb,
  practice_areas jsonb not null default '[]'::jsonb,
  cv_label jsonb not null default '{"fr":"Télécharger le CV","en":"Download CV"}'::jsonb,
  hero_media_id uuid references public.media(id) on delete set null,
  about_media_id uuid references public.media(id) on delete set null,
  contact_media_id uuid references public.media(id) on delete set null,
  cv_media_id uuid references public.media(id) on delete set null,
  email text,
  social_links jsonb not null default '{}'::jsonb,
  status text not null default 'published' check (status in ('draft', 'published')),
  current_version integer not null default 1,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. Categories (Disciplines & Topics)
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null default '{"fr":"","en":""}'::jsonb,
  slug text not null unique,
  kind text not null default 'discipline' check (kind in ('discipline', 'topic')),
  description jsonb not null default '{"fr":"","en":""}'::jsonb,
  sort_order integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_sort on public.categories(sort_order);

-- ----------------------------------------------------------------------------
-- 4. Projects (Selected Work, Graphic Design, Photography Series, Films)
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{"fr":"","en":""}'::jsonb,
  slug text not null unique,
  subtitle jsonb not null default '{"fr":"","en":""}'::jsonb,
  description jsonb not null default '{"fr":"","en":""}'::jsonb,
  year text not null default '',
  primary_discipline text not null default 'photography'
    check (primary_discipline in ('graphic_design', 'photography', 'filmmaking', 'multimedia', 'communication')),
  category_label jsonb not null default '{"fr":"","en":""}'::jsonb,
  client_or_organization text,
  my_role jsonb not null default '{"fr":"","en":""}'::jsonb,
  collaborators jsonb not null default '[]'::jsonb,
  cover_media_id uuid references public.media(id) on delete set null,
  external_video_url text,
  video_cta_label jsonb not null default '{"fr":"Voir la bande-annonce","en":"Watch trailer"}'::jsonb,
  layout_preset text not null default 'standard'
    check (layout_preset in ('standard', 'featured_wide', 'portrait', 'landscape')),
  show_in_selected_work boolean not null default true,
  show_in_photography boolean not null default false,
  show_in_filmmaking boolean not null default false,
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  display_order integer not null default 0,
  seo_title jsonb not null default '{"fr":"","en":""}'::jsonb,
  seo_description jsonb not null default '{"fr":"","en":""}'::jsonb,
  seo_image_id uuid references public.media(id) on delete set null,
  preview_token uuid not null default gen_random_uuid(),
  preview_expires_at timestamptz,
  current_version integer not null default 1,
  published_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_status_order on public.projects(status, display_order);
create index if not exists idx_projects_discipline on public.projects(primary_discipline);
create index if not exists idx_projects_featured on public.projects(is_featured);
create index if not exists idx_projects_is_demo on public.projects(is_demo);

-- ----------------------------------------------------------------------------
-- 5. Project Categories (M:N join table)
-- ----------------------------------------------------------------------------
create table if not exists public.project_categories (
  project_id uuid not null references public.projects(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  is_primary boolean not null default false,
  primary key (project_id, category_id)
);

-- ----------------------------------------------------------------------------
-- 6. Project Sections (Modular, reorderable, typed case-study blocks)
-- ----------------------------------------------------------------------------
create table if not exists public.project_sections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  section_type text not null check (section_type in (
    'text',
    'heading',
    'image',
    'image_gallery',
    'video',
    'quote',
    'statistics',
    'credits',
    'two_column',
    'full_width_media'
  )),
  title jsonb not null default '{"fr":"","en":""}'::jsonb,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  media_id uuid references public.media(id) on delete set null,
  content jsonb not null default '{}'::jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_project_sections_order on public.project_sections(project_id, sort_order);

-- ----------------------------------------------------------------------------
-- 7. Experiences (Academic & Professional Timeline)
-- ----------------------------------------------------------------------------
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  experience_type text not null default 'professional'
    check (experience_type in ('academic', 'professional', 'award', 'exhibition', 'residency')),
  title jsonb not null default '{"fr":"","en":""}'::jsonb,
  organization text,
  location text,
  period_label text not null default '',
  start_date date,
  end_date date,
  is_current boolean not null default false,
  description jsonb not null default '{"fr":"","en":""}'::jsonb,
  sort_order integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_experiences_status_order on public.experiences(status, sort_order);

-- ----------------------------------------------------------------------------
-- 8. Engagements (Community & Research Initiatives)
-- ----------------------------------------------------------------------------
create table if not exists public.engagements (
  id uuid primary key default gen_random_uuid(),
  year_label text not null default '',
  title jsonb not null default '{"fr":"","en":""}'::jsonb,
  category jsonb not null default '{"fr":"","en":""}'::jsonb,
  organization text,
  description jsonb not null default '{"fr":"","en":""}'::jsonb,
  cover_media_id uuid references public.media(id) on delete set null,
  linked_project_id uuid references public.projects(id) on delete set null,
  sort_order integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_engagements_status_order on public.engagements(status, sort_order);

-- ----------------------------------------------------------------------------
-- 9. Collaborations (Partners, Clients, Collectives & Institutions)
-- ----------------------------------------------------------------------------
create table if not exists public.collaborations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_or_nature jsonb not null default '{"fr":"","en":""}'::jsonb,
  category text,
  year_label text,
  description jsonb not null default '{"fr":"","en":""}'::jsonb,
  website_url text,
  logo_media_id uuid references public.media(id) on delete set null,
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_collaborations_status_order on public.collaborations(status, sort_order);

-- ----------------------------------------------------------------------------
-- 10. Portfolio Editions (Curated selections for applications & juries)
-- ----------------------------------------------------------------------------
create table if not exists public.portfolio_editions (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{"fr":"","en":""}'::jsonb,
  slug text not null unique,
  edition_type text not null default 'general' check (edition_type in (
    'photography',
    'documentary_filmmaking',
    'graphic_design',
    'academic',
    'scholarships_fellowships',
    'artist_residencies',
    'general'
  )),
  eyebrow jsonb not null default '{"fr":"","en":""}'::jsonb,
  description jsonb not null default '{"fr":"","en":""}'::jsonb,
  intro jsonb not null default '{"fr":"","en":""}'::jsonb,
  cover_media_id uuid references public.media(id) on delete set null,
  pdf_media_id uuid references public.media(id) on delete set null,
  pdf_button_label jsonb not null default '{"fr":"Télécharger le PDF","en":"Download PDF"}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published', 'unlisted')),
  show_on_home boolean not null default true,
  display_order integer not null default 0,
  seo_title jsonb not null default '{"fr":"","en":""}'::jsonb,
  seo_description jsonb not null default '{"fr":"","en":""}'::jsonb,
  preview_token uuid not null default gen_random_uuid(),
  preview_expires_at timestamptz,
  current_version integer not null default 1,
  published_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_editions_status_order on public.portfolio_editions(status, display_order);

-- ----------------------------------------------------------------------------
-- 11. Edition Projects (M:N join table with per-edition custom descriptions)
-- ----------------------------------------------------------------------------
create table if not exists public.edition_projects (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.portfolio_editions(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  sort_order integer not null default 0,
  custom_title jsonb,
  custom_description jsonb,
  curator_note jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (edition_id, project_id)
);

create index if not exists idx_edition_projects_order on public.edition_projects(edition_id, sort_order);

-- ----------------------------------------------------------------------------
-- 12. Site Settings (Global navigation, section headers, footer, SEO)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 13. Contact Messages (Public contact form submissions)
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 200),
  email text not null check (char_length(trim(email)) between 3 and 254),
  subject text,
  message text not null check (char_length(trim(message)) between 1 and 5000),
  locale text not null default 'fr' check (locale in ('fr', 'en')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created on public.contact_messages(created_at desc);

-- ----------------------------------------------------------------------------
-- 14. Admin Users (Explicit allowlist beyond auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'admin' check (role in ('super_admin', 'admin')),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 15. Content Versions (Snapshots for Draft / Preview / Publish / Restore)
-- ----------------------------------------------------------------------------
create table if not exists public.content_versions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('project', 'edition', 'profile')),
  entity_id uuid not null,
  version_number integer not null,
  status_at_snapshot text not null,
  snapshot jsonb not null,
  change_summary text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (entity_type, entity_id, version_number)
);

create index if not exists idx_content_versions_lookup
  on public.content_versions(entity_type, entity_id, version_number desc);
