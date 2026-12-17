-- ============================================================================
-- Migration 002: PostgreSQL Functions, Triggers, Preview, Publishing & Versioning
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Automatic updated_at trigger
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'media',
    'profiles',
    'categories',
    'projects',
    'project_sections',
    'experiences',
    'engagements',
    'collaborations',
    'portfolio_editions',
    'edition_projects',
    'site_settings'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      tbl,
      tbl
    );
  end loop;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Strict Admin Authorization Helper (used by all RLS policies & RPCs)
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. Versioning & Publishing Workflow for Projects
-- ----------------------------------------------------------------------------
create or replace function public.create_project_version_snapshot(
  p_project_id uuid,
  p_summary text default 'Brouillon enregistré'
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_project public.projects%rowtype;
  v_next_version integer;
  v_sections jsonb;
  v_categories jsonb;
  v_snapshot jsonb;
begin
  if not public.is_admin() then
    raise exception 'Accès refusé : administrateur requis';
  end if;

  select * into v_project
  from public.projects
  where id = p_project_id;

  if not found then
    raise exception 'Projet introuvable (%)', p_project_id;
  end if;

  select coalesce(max(version_number), 0) + 1
  into v_next_version
  from public.content_versions
  where entity_type = 'project' and entity_id = p_project_id;

  select coalesce(
    jsonb_agg(to_jsonb(ps) order by ps.sort_order asc, ps.created_at asc),
    '[]'::jsonb
  )
  into v_sections
  from public.project_sections ps
  where ps.project_id = p_project_id;

  select coalesce(
    jsonb_agg(jsonb_build_object('category_id', pc.category_id, 'is_primary', pc.is_primary)),
    '[]'::jsonb
  )
  into v_categories
  from public.project_categories pc
  where pc.project_id = p_project_id;

  v_snapshot := jsonb_build_object(
    'project', to_jsonb(v_project),
    'sections', v_sections,
    'categories', v_categories
  );

  insert into public.content_versions (
    entity_type,
    entity_id,
    version_number,
    status_at_snapshot,
    snapshot,
    change_summary,
    created_by
  ) values (
    'project',
    p_project_id,
    v_next_version,
    v_project.status,
    v_snapshot,
    p_summary,
    auth.uid()
  );

  update public.projects
  set current_version = v_next_version
  where id = p_project_id;

  return v_next_version;
end;
$$;

create or replace function public.publish_project(
  p_project_id uuid,
  p_summary text default 'Publication'
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_version integer;
begin
  if not public.is_admin() then
    raise exception 'Accès refusé : administrateur requis';
  end if;

  update public.projects
  set
    status = 'published',
    published_at = coalesce(published_at, now())
  where id = p_project_id;

  if not found then
    raise exception 'Projet introuvable (%)', p_project_id;
  end if;

  v_version := public.create_project_version_snapshot(p_project_id, p_summary);
  return v_version;
end;
$$;

create or replace function public.restore_project_version(
  p_version_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.content_versions%rowtype;
  v_proj jsonb;
  v_sections jsonb;
  v_categories jsonb;
  v_sec jsonb;
  v_cat jsonb;
begin
  if not public.is_admin() then
    raise exception 'Accès refusé : administrateur requis';
  end if;

  select * into v_row
  from public.content_versions
  where id = p_version_id and entity_type = 'project';

  if not found then
    raise exception 'Version introuvable (%)', p_version_id;
  end if;

  v_proj := v_row.snapshot -> 'project';
  v_sections := coalesce(v_row.snapshot -> 'sections', '[]'::jsonb);
  v_categories := coalesce(v_row.snapshot -> 'categories', '[]'::jsonb);

  update public.projects
  set
    title = coalesce(v_proj -> 'title', title),
    subtitle = coalesce(v_proj -> 'subtitle', subtitle),
    description = coalesce(v_proj -> 'description', description),
    year = coalesce(v_proj ->> 'year', year),
    primary_discipline = coalesce(v_proj ->> 'primary_discipline', primary_discipline),
    category_label = coalesce(v_proj -> 'category_label', category_label),
    client_or_organization = v_proj ->> 'client_or_organization',
    my_role = coalesce(v_proj -> 'my_role', my_role),
    collaborators = coalesce(v_proj -> 'collaborators', '[]'::jsonb),
    cover_media_id = nullif(v_proj ->> 'cover_media_id', '')::uuid,
    external_video_url = v_proj ->> 'external_video_url',
    video_cta_label = coalesce(v_proj -> 'video_cta_label', video_cta_label),
    layout_preset = coalesce(v_proj ->> 'layout_preset', layout_preset),
    show_in_selected_work = coalesce((v_proj ->> 'show_in_selected_work')::boolean, show_in_selected_work),
    show_in_photography = coalesce((v_proj ->> 'show_in_photography')::boolean, show_in_photography),
    show_in_filmmaking = coalesce((v_proj ->> 'show_in_filmmaking')::boolean, show_in_filmmaking),
    is_featured = coalesce((v_proj ->> 'is_featured')::boolean, is_featured),
    seo_title = coalesce(v_proj -> 'seo_title', seo_title),
    seo_description = coalesce(v_proj -> 'seo_description', seo_description),
    seo_image_id = nullif(v_proj ->> 'seo_image_id', '')::uuid,
    status = 'draft'
  where id = v_row.entity_id;

  delete from public.project_sections where project_id = v_row.entity_id;

  for v_sec in select * from jsonb_array_elements(v_sections) loop
    insert into public.project_sections (
      project_id,
      section_type,
      title,
      sort_order,
      is_visible,
      media_id,
      content,
      is_demo
    ) values (
      v_row.entity_id,
      v_sec ->> 'section_type',
      coalesce(v_sec -> 'title', '{"fr":"","en":""}'::jsonb),
      coalesce((v_sec ->> 'sort_order')::integer, 0),
      coalesce((v_sec ->> 'is_visible')::boolean, true),
      nullif(v_sec ->> 'media_id', '')::uuid,
      coalesce(v_sec -> 'content', '{}'::jsonb),
      coalesce((v_sec ->> 'is_demo')::boolean, false)
    );
  end loop;

  delete from public.project_categories where project_id = v_row.entity_id;

  for v_cat in select * from jsonb_array_elements(v_categories) loop
    insert into public.project_categories (project_id, category_id, is_primary)
    values (
      v_row.entity_id,
      (v_cat ->> 'category_id')::uuid,
      coalesce((v_cat ->> 'is_primary')::boolean, false)
    )
    on conflict do nothing;
  end loop;

  perform public.create_project_version_snapshot(
    v_row.entity_id,
    format('Restauration vers v%s (en brouillon)', v_row.version_number)
  );

  return v_row.entity_id;
end;
$$;

-- ----------------------------------------------------------------------------
-- 4. Versioning & Publishing Workflow for Portfolio Editions
-- ----------------------------------------------------------------------------
create or replace function public.publish_edition(
  p_edition_id uuid,
  p_status text default 'published',
  p_summary text default 'Publication édition'
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_edition public.portfolio_editions%rowtype;
  v_next_version integer;
  v_items jsonb;
begin
  if not public.is_admin() then
    raise exception 'Accès refusé : administrateur requis';
  end if;

  if p_status not in ('published', 'unlisted') then
    raise exception 'Statut invalide pour publication : %', p_status;
  end if;

  update public.portfolio_editions
  set
    status = p_status,
    published_at = coalesce(published_at, now())
  where id = p_edition_id
  returning * into v_edition;

  if not found then
    raise exception 'Édition introuvable (%)', p_edition_id;
  end if;

  select coalesce(max(version_number), 0) + 1
  into v_next_version
  from public.content_versions
  where entity_type = 'edition' and entity_id = p_edition_id;

  select coalesce(
    jsonb_agg(to_jsonb(ep) order by ep.sort_order asc),
    '[]'::jsonb
  )
  into v_items
  from public.edition_projects ep
  where ep.edition_id = p_edition_id;

  insert into public.content_versions (
    entity_type,
    entity_id,
    version_number,
    status_at_snapshot,
    snapshot,
    change_summary,
    created_by
  ) values (
    'edition',
    p_edition_id,
    v_next_version,
    v_edition.status,
    jsonb_build_object('edition', to_jsonb(v_edition), 'edition_projects', v_items),
    p_summary,
    auth.uid()
  );

  update public.portfolio_editions
  set current_version = v_next_version
  where id = p_edition_id;

  return v_next_version;
end;
$$;

-- ----------------------------------------------------------------------------
-- 5. Secure Token-Based Preview RPCs (for Draft Previews without exposing drafts)
-- ----------------------------------------------------------------------------
create or replace function public.get_project_preview(
  p_slug text,
  p_token uuid default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_project public.projects%rowtype;
  v_allowed boolean := false;
  v_cover jsonb;
  v_seo_image jsonb;
  v_sections jsonb;
  v_categories jsonb;
begin
  select * into v_project
  from public.projects
  where slug = p_slug;

  if not found then
    return null;
  end if;

  v_allowed := (
    v_project.status = 'published'
    or public.is_admin()
    or (
      p_token is not null
      and v_project.preview_token = p_token
      and (v_project.preview_expires_at is null or v_project.preview_expires_at > now())
    )
  );

  if not v_allowed then
    return null;
  end if;

  select to_jsonb(m) into v_cover from public.media m where m.id = v_project.cover_media_id;
  select to_jsonb(m) into v_seo_image from public.media m where m.id = v_project.seo_image_id;

  select coalesce(
    jsonb_agg(
      to_jsonb(ps) || jsonb_build_object('media', (select to_jsonb(m) from public.media m where m.id = ps.media_id))
      order by ps.sort_order asc, ps.created_at asc
    ),
    '[]'::jsonb
  )
  into v_sections
  from public.project_sections ps
  where ps.project_id = v_project.id
    and (ps.is_visible = true or public.is_admin());

  select coalesce(
    jsonb_agg(to_jsonb(c) order by c.sort_order asc),
    '[]'::jsonb
  )
  into v_categories
  from public.project_categories pc
  join public.categories c on c.id = pc.category_id
  where pc.project_id = v_project.id;

  return jsonb_build_object(
    'project', to_jsonb(v_project),
    'cover_media', v_cover,
    'seo_image', v_seo_image,
    'sections', v_sections,
    'categories', v_categories
  );
end;
$$;

revoke all on function public.get_project_preview(text, uuid) from public;
grant execute on function public.get_project_preview(text, uuid) to anon, authenticated;

create or replace function public.get_edition_preview(
  p_slug text,
  p_token uuid default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_edition public.portfolio_editions%rowtype;
  v_allowed boolean := false;
  v_cover jsonb;
  v_pdf jsonb;
  v_projects jsonb;
begin
  select * into v_edition
  from public.portfolio_editions
  where slug = p_slug;

  if not found then
    return null;
  end if;

  v_allowed := (
    v_edition.status in ('published', 'unlisted')
    or public.is_admin()
    or (
      p_token is not null
      and v_edition.preview_token = p_token
      and (v_edition.preview_expires_at is null or v_edition.preview_expires_at > now())
    )
  );

  if not v_allowed then
    return null;
  end if;

  select to_jsonb(m) into v_cover from public.media m where m.id = v_edition.cover_media_id;
  select to_jsonb(m) into v_pdf from public.media m where m.id = v_edition.pdf_media_id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'edition_project', to_jsonb(ep),
        'project', to_jsonb(p),
        'cover_media', (select to_jsonb(m) from public.media m where m.id = p.cover_media_id)
      )
      order by ep.sort_order asc
    ),
    '[]'::jsonb
  )
  into v_projects
  from public.edition_projects ep
  join public.projects p on p.id = ep.project_id
  where ep.edition_id = v_edition.id
    and (p.status = 'published' or public.is_admin() or (p_token is not null and v_edition.preview_token = p_token));

  return jsonb_build_object(
    'edition', to_jsonb(v_edition),
    'cover_media', v_cover,
    'pdf_media', v_pdf,
    'projects', v_projects
  );
end;
$$;

revoke all on function public.get_edition_preview(text, uuid) from public;
grant execute on function public.get_edition_preview(text, uuid) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. Admin-Only Cleanup of Clearly Identified Demo Data (is_demo = true)
-- ----------------------------------------------------------------------------
create or replace function public.cleanup_demo_data()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted_projects int := 0;
  v_deleted_editions int := 0;
  v_deleted_experiences int := 0;
  v_deleted_engagements int := 0;
  v_deleted_collaborations int := 0;
  v_deleted_media int := 0;
begin
  if not public.is_admin() then
    raise exception 'Accès refusé : administrateur requis';
  end if;

  delete from public.edition_projects where is_demo = true;
  delete from public.project_sections where is_demo = true;
  delete from public.portfolio_editions where is_demo = true;
  get diagnostics v_deleted_editions = row_count;

  delete from public.projects where is_demo = true;
  get diagnostics v_deleted_projects = row_count;

  delete from public.experiences where is_demo = true;
  get diagnostics v_deleted_experiences = row_count;

  delete from public.engagements where is_demo = true;
  get diagnostics v_deleted_engagements = row_count;

  delete from public.collaborations where is_demo = true;
  get diagnostics v_deleted_collaborations = row_count;

  delete from public.categories where is_demo = true;
  delete from public.media where is_demo = true;
  get diagnostics v_deleted_media = row_count;

  return jsonb_build_object(
    'deleted_projects', v_deleted_projects,
    'deleted_editions', v_deleted_editions,
    'deleted_experiences', v_deleted_experiences,
    'deleted_engagements', v_deleted_engagements,
    'deleted_collaborations', v_deleted_collaborations,
    'deleted_media', v_deleted_media
  );
end;
$$;

revoke all on function public.create_project_version_snapshot(uuid, text) from public;
revoke all on function public.publish_project(uuid, text) from public;
revoke all on function public.restore_project_version(uuid) from public;
revoke all on function public.publish_edition(uuid, text, text) from public;
revoke all on function public.cleanup_demo_data() from public;

grant execute on function public.create_project_version_snapshot(uuid, text) to authenticated;
grant execute on function public.publish_project(uuid, text) to authenticated;
grant execute on function public.restore_project_version(uuid) to authenticated;
grant execute on function public.publish_edition(uuid, text, text) to authenticated;
grant execute on function public.cleanup_demo_data() to authenticated;
