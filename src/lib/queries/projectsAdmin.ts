import { getSupabaseClient, requireSupabaseClient } from '../supabase';
import { getFallbackPortfolioBundle, getFallbackProjectDetail } from '../fallbackData';
import type {
  CategoryRow,
  CollaboratorItem,
  ContentVersionRow,
  LayoutPreset,
  LocalizedText,
  MediaRow,
  ProjectDiscipline,
  ProjectRow,
  ProjectSectionContent,
  ProjectSectionRow,
  ProjectStatus,
  SectionType,
} from '../../types/database';

export interface AdminProjectListItem {
  project: ProjectRow;
  coverMedia: MediaRow | null;
}

export interface AdminProjectEditorBundle {
  project: ProjectRow;
  coverMedia: MediaRow | null;
  seoImage: MediaRow | null;
  categoryIds: string[];
  sections: ProjectSectionRow[];
  mediaMap: Record<string, MediaRow>;
  versions: ContentVersionRow[];
}

export function slugifyProjectTitle(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function createEmptySectionContent(type: SectionType): ProjectSectionContent {
  switch (type) {
    case 'text':
      return { body: { fr: '', en: '' }, alignment: 'left' };
    case 'heading':
      return { eyebrow: { fr: '', en: '' }, heading: { fr: '', en: '' }, level: 'h2' };
    case 'image':
      return { caption: { fr: '', en: '' }, alt: { fr: '', en: '' }, credits: '', aspect: 'auto' };
    case 'image_gallery':
      return { columns: 2, items: [] };
    case 'video':
      return { video_url: '', provider: 'vimeo', caption: { fr: '', en: '' } };
    case 'quote':
      return { quote: { fr: '', en: '' }, author: '', role: { fr: '', en: '' } };
    case 'statistics':
      return { items: [{ value: '', label: { fr: '', en: '' } }] };
    case 'credits':
      return { items: [{ role: { fr: '', en: '' }, name: '', url: '' }] };
    case 'two_column':
      return {
        left_type: 'text',
        left_text: { fr: '', en: '' },
        right_type: 'image',
        right_text: { fr: '', en: '' },
        ratio: '50-50',
      };
    case 'full_width_media':
      return { media_kind: 'image', video_url: '', caption: { fr: '', en: '' } };
    default:
      return {};
  }
}

export async function fetchAdminCategories(): Promise<CategoryRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return [
      {
        id: 'demo-cat-graphic',
        slug: 'graphic-design',
        kind: 'discipline',
        name: { fr: 'Design graphique', en: 'Graphic Design' },
        description: { fr: '', en: '' },
        sort_order: 1,
        is_demo: true,
        created_at: '',
        updated_at: '',
      },
      {
        id: 'demo-cat-photo',
        slug: 'photography',
        kind: 'discipline',
        name: { fr: 'Photographie', en: 'Photography' },
        description: { fr: '', en: '' },
        sort_order: 2,
        is_demo: true,
        created_at: '',
        updated_at: '',
      },
      {
        id: 'demo-cat-film',
        slug: 'filmmaking',
        kind: 'discipline',
        name: { fr: 'Cinéma & Documentaire', en: 'Filmmaking' },
        description: { fr: '', en: '' },
        sort_order: 3,
        is_demo: true,
        created_at: '',
        updated_at: '',
      },
    ];
  }

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as CategoryRow[];
}

export async function fetchAdminProjects(
  disciplineFilter?: ProjectDiscipline | 'all'
): Promise<AdminProjectListItem[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const fb = getFallbackPortfolioBundle();
    const all = [...fb.selectedProjects, ...fb.photoSeries, ...fb.films];
    return all.filter((item) =>
      disciplineFilter && disciplineFilter !== 'all'
        ? item.project.primary_discipline === disciplineFilter
        : true
    );
  }

  let query = supabase
    .from('projects')
    .select('*')
    .order('display_order', { ascending: true })
    .order('updated_at', { ascending: false });

  if (disciplineFilter && disciplineFilter !== 'all') {
    query = query.eq('primary_discipline', disciplineFilter);
  }

  const { data: projects, error } = await query;
  if (error) throw error;

  const rows = (projects ?? []) as ProjectRow[];
  const mediaIds = Array.from(
    new Set(rows.map((p) => p.cover_media_id).filter((id): id is string => Boolean(id)))
  );

  const mediaMap: Record<string, MediaRow> = {};
  if (mediaIds.length > 0) {
    const { data: mediaData } = await supabase.from('media').select('*').in('id', mediaIds);
    for (const m of mediaData ?? []) {
      mediaMap[m.id] = m;
    }
  }

  return rows.map((project) => ({
    project,
    coverMedia: project.cover_media_id ? mediaMap[project.cover_media_id] ?? null : null,
  }));
}

export async function fetchAdminProjectEditorBundle(
  projectIdOrSlug: string
): Promise<AdminProjectEditorBundle | null> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const fb = getFallbackPortfolioBundle();
    const all = [...fb.selectedProjects, ...fb.photoSeries, ...fb.films];
    const match = all.find(
      (item) => item.project.id === projectIdOrSlug || item.project.slug === projectIdOrSlug
    );
    if (!match) return null;
    const detail = getFallbackProjectDetail(match.project.slug);
    return {
      project: match.project,
      coverMedia: match.coverMedia,
      seoImage: match.coverMedia,
      categoryIds: [],
      sections: detail?.sections ?? [],
      mediaMap: detail?.mediaMap ?? {},
      versions: [],
    };
  }

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    projectIdOrSlug
  );

  const { data: project, error } = await supabase
    .from('projects')
    .select('*')
    .eq(isUuid ? 'id' : 'slug', projectIdOrSlug)
    .maybeSingle();

  if (error) throw error;
  if (!project) return null;

  const [sectionsRes, catRes, versionsRes] = await Promise.all([
    supabase
      .from('project_sections')
      .select('*')
      .eq('project_id', project.id)
      .order('sort_order', { ascending: true }),
    supabase.from('project_categories').select('category_id').eq('project_id', project.id),
    supabase
      .from('content_versions')
      .select('*')
      .eq('entity_type', 'project')
      .eq('entity_id', project.id)
      .order('version_number', { ascending: false })
      .limit(20),
  ]);

  const sections = (sectionsRes.data ?? []) as ProjectSectionRow[];
  const mediaIds = new Set<string>();
  if (project.cover_media_id) mediaIds.add(project.cover_media_id);
  if (project.seo_image_id) mediaIds.add(project.seo_image_id);
  for (const sec of sections) {
    if (sec.media_id) mediaIds.add(sec.media_id);
    const content = sec.content as Record<string, unknown>;
    if (Array.isArray(content?.items)) {
      for (const item of content.items as Array<{ media_id?: string }>) {
        if (item?.media_id) mediaIds.add(item.media_id);
      }
    }
    if (typeof content?.left_media_id === 'string' && content.left_media_id) {
      mediaIds.add(content.left_media_id);
    }
    if (typeof content?.right_media_id === 'string' && content.right_media_id) {
      mediaIds.add(content.right_media_id);
    }
  }

  const mediaMap: Record<string, MediaRow> = {};
  if (mediaIds.size > 0) {
    const { data: mediaData } = await supabase
      .from('media')
      .select('*')
      .in('id', Array.from(mediaIds));
    for (const m of mediaData ?? []) {
      mediaMap[m.id] = m;
    }
  }

  return {
    project,
    coverMedia: project.cover_media_id ? mediaMap[project.cover_media_id] ?? null : null,
    seoImage: project.seo_image_id ? mediaMap[project.seo_image_id] ?? null : null,
    categoryIds: (catRes.data ?? []).map((c) => c.category_id),
    sections,
    mediaMap,
    versions: (versionsRes.data ?? []) as ContentVersionRow[],
  };
}

export async function createAdminProject(input: {
  title: LocalizedText;
  primary_discipline: ProjectDiscipline;
  show_in_selected_work?: boolean;
  show_in_photography?: boolean;
  show_in_filmmaking?: boolean;
}): Promise<ProjectRow> {
  const supabase = requireSupabaseClient();
  const baseSlug = slugifyProjectTitle(input.title.fr || input.title.en || 'nouveau-projet');
  const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

  const { count } = await supabase.from('projects').select('id', { count: 'exact', head: true });

  const { data, error } = await supabase
    .from('projects')
    .insert({
      title: input.title,
      slug: uniqueSlug,
      primary_discipline: input.primary_discipline,
      year: new Date().getFullYear().toString(),
      status: 'draft',
      show_in_selected_work: input.show_in_selected_work ?? input.primary_discipline !== 'photography',
      show_in_photography: input.show_in_photography ?? input.primary_discipline === 'photography',
      show_in_filmmaking: input.show_in_filmmaking ?? input.primary_discipline === 'filmmaking',
      display_order: (count ?? 0) + 1,
      is_demo: false,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Impossible de créer le projet');
  }
  return data;
}

export interface SaveProjectPayload {
  title: LocalizedText;
  slug: string;
  subtitle: LocalizedText;
  description: LocalizedText;
  year: string;
  primary_discipline: ProjectDiscipline;
  category_label: LocalizedText;
  client_or_organization: string | null;
  my_role: LocalizedText;
  collaborators: CollaboratorItem[];
  cover_media_id: string | null;
  external_video_url: string | null;
  video_cta_label: LocalizedText;
  layout_preset: LayoutPreset;
  show_in_selected_work: boolean;
  show_in_photography: boolean;
  show_in_filmmaking: boolean;
  is_featured: boolean;
  status: ProjectStatus;
  seo_title: LocalizedText;
  seo_description: LocalizedText;
  seo_image_id: string | null;
  categoryIds: string[];
  sections: Array<{
    id?: string;
    section_type: SectionType;
    title: LocalizedText;
    sort_order: number;
    is_visible: boolean;
    media_id: string | null;
    content: ProjectSectionContent;
  }>;
}

export async function saveProjectAndSections(
  projectId: string,
  payload: SaveProjectPayload,
  options?: { createSnapshot?: boolean; summary?: string }
): Promise<{ version: number | null }> {
  const supabase = requireSupabaseClient();

  const cleanSlug = slugifyProjectTitle(payload.slug || payload.title.fr || payload.title.en);

  const { error: projErr } = await supabase
    .from('projects')
    .update({
      title: payload.title,
      slug: cleanSlug,
      subtitle: payload.subtitle,
      description: payload.description,
      year: payload.year,
      primary_discipline: payload.primary_discipline,
      category_label: payload.category_label,
      client_or_organization: payload.client_or_organization,
      my_role: payload.my_role,
      collaborators: payload.collaborators,
      cover_media_id: payload.cover_media_id,
      external_video_url: payload.external_video_url,
      video_cta_label: payload.video_cta_label,
      layout_preset: payload.layout_preset,
      show_in_selected_work: payload.show_in_selected_work,
      show_in_photography: payload.show_in_photography,
      show_in_filmmaking: payload.show_in_filmmaking,
      is_featured: payload.is_featured,
      status: payload.status,
      seo_title: payload.seo_title,
      seo_description: payload.seo_description,
      seo_image_id: payload.seo_image_id,
    })
    .eq('id', projectId);

  if (projErr) throw new Error(projErr.message);

  // Sync categories
  await supabase.from('project_categories').delete().eq('project_id', projectId);
  if (payload.categoryIds.length > 0) {
    const { error: catErr } = await supabase.from('project_categories').insert(
      payload.categoryIds.map((catId, idx) => ({
        project_id: projectId,
        category_id: catId,
        is_primary: idx === 0,
      }))
    );
    if (catErr) throw new Error(catErr.message);
  }

  // Replace sections atomically in ordered sequence
  const { error: delSecErr } = await supabase
    .from('project_sections')
    .delete()
    .eq('project_id', projectId);
  if (delSecErr) throw new Error(delSecErr.message);

  if (payload.sections.length > 0) {
    const { error: insSecErr } = await supabase.from('project_sections').insert(
      payload.sections.map((sec, idx) => ({
        project_id: projectId,
        section_type: sec.section_type,
        title: sec.title,
        sort_order: idx + 1,
        is_visible: sec.is_visible,
        media_id: sec.media_id,
        content: sec.content,
        is_demo: false,
      }))
    );
    if (insSecErr) throw new Error(insSecErr.message);
  }

  let version: number | null = null;
  if (options?.createSnapshot) {
    const { data: v, error: snapErr } = await supabase.rpc('create_project_version_snapshot', {
      p_project_id: projectId,
      p_summary: options.summary || 'Brouillon enregistré',
    });
    if (snapErr) throw new Error(snapErr.message);
    version = v;
  }

  return { version };
}

export async function publishAdminProject(
  projectId: string,
  summary = 'Publication'
): Promise<number> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase.rpc('publish_project', {
    p_project_id: projectId,
    p_summary: summary,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function restoreAdminProjectVersion(versionId: string): Promise<string> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase.rpc('restore_project_version', {
    p_version_id: versionId,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function regenerateProjectPreviewToken(projectId: string): Promise<string> {
  const supabase = requireSupabaseClient();
  const nextToken = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
  const { error } = await supabase
    .from('projects')
    .update({ preview_token: nextToken, preview_expires_at: expiresAt })
    .eq('id', projectId);
  if (error) throw new Error(error.message);
  return nextToken;
}

export async function reorderProjectsOrder(orderedProjectIds: string[]): Promise<void> {
  const supabase = requireSupabaseClient();
  await Promise.all(
    orderedProjectIds.map((id, idx) =>
      supabase
        .from('projects')
        .update({ display_order: idx + 1 })
        .eq('id', id)
    )
  );
}

export async function deleteAdminProject(projectId: string): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.from('projects').delete().eq('id', projectId);
  if (error) throw new Error(error.message);
}
