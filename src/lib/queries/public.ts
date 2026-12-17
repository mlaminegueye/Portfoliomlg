import { getSupabaseClient } from '../supabase';
import {
  getFallbackEditionDetail,
  getFallbackPortfolioBundle,
  getFallbackProjectDetail,
} from '../fallbackData';
import type {
  CategoryRow,
  CollaborationRow,
  EditionProjectRow,
  EngagementRow,
  ExperienceRow,
  ImageGallerySectionContent,
  Locale,
  MediaRow,
  PortfolioEditionRow,
  ProfileRow,
  ProjectRow,
  ProjectSectionRow,
  SiteSettingRow,
  TwoColumnSectionContent,
} from '../../types/database';
import type {
  ContactSectionSettings,
  EditionDetailData,
  FooterSettings,
  ProjectDetailData,
  PublicPortfolioBundle,
  PublicProject,
  SectionHeadersSettings,
  SeoDefaultSettings,
} from '../../types/portfolio';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUuid(value?: string | null): value is string {
  return Boolean(value && UUID_REGEX.test(value.trim()));
}

async function fetchMediaMapByIds(ids: Array<string | null | undefined>): Promise<Record<string, MediaRow>> {
  const supabase = getSupabaseClient();
  const uniqueIds = Array.from(new Set(ids.filter((id): id is string => Boolean(id))));
  if (!supabase || uniqueIds.length === 0) return {};

  const { data, error } = await supabase.from('media').select('*').in('id', uniqueIds);
  if (error || !data) return {};

  const map: Record<string, MediaRow> = {};
  for (const row of data) {
    map[row.id] = row;
  }
  return map;
}

function collectSectionMediaIds(sections: ProjectSectionRow[]): string[] {
  const ids: string[] = [];
  for (const sec of sections) {
    if (sec.media_id) ids.push(sec.media_id);
    if (sec.section_type === 'image_gallery') {
      const content = sec.content as ImageGallerySectionContent;
      if (Array.isArray(content?.items)) {
        for (const item of content.items) {
          if (item?.media_id) ids.push(item.media_id);
        }
      }
    }
    if (sec.section_type === 'two_column') {
      const content = sec.content as TwoColumnSectionContent;
      if (content?.left_media_id) ids.push(content.left_media_id);
      if (content?.right_media_id) ids.push(content.right_media_id);
    }
  }
  return ids;
}

export async function fetchPublicPortfolioBundle(): Promise<PublicPortfolioBundle> {
  const fallback = getFallbackPortfolioBundle();
  const supabase = getSupabaseClient();
  if (!supabase) return fallback;

  try {
    const [
      profileRes,
      projectsRes,
      engagementsRes,
      experiencesRes,
      collaborationsRes,
      editionsRes,
      settingsRes,
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('slug', 'primary').eq('status', 'published').maybeSingle(),
      supabase.from('projects').select('*').eq('status', 'published').order('display_order', { ascending: true }),
      supabase.from('engagements').select('*').eq('status', 'published').order('sort_order', { ascending: true }),
      supabase.from('experiences').select('*').eq('status', 'published').order('sort_order', { ascending: true }),
      supabase.from('collaborations').select('*').eq('status', 'published').order('sort_order', { ascending: true }),
      supabase
        .from('portfolio_editions')
        .select('*')
        .eq('status', 'published')
        .eq('show_on_home', true)
        .order('display_order', { ascending: true }),
      supabase.from('site_settings').select('*'),
    ]);

    if (profileRes.error || !profileRes.data) {
      return fallback;
    }

    const profile = profileRes.data as ProfileRow;
    const projects = (projectsRes.data ?? []) as ProjectRow[];
    const engagements = (engagementsRes.data ?? []) as EngagementRow[];
    const experiences = (experiencesRes.data ?? []) as ExperienceRow[];
    const collaborations = (collaborationsRes.data ?? []) as CollaborationRow[];
    const editions = (editionsRes.data ?? []) as PortfolioEditionRow[];
    const settings = (settingsRes.data ?? []) as SiteSettingRow[];

    const mediaIds = [
      profile.hero_media_id,
      profile.about_media_id,
      profile.contact_media_id,
      profile.cv_media_id,
      ...projects.map((p) => p.cover_media_id),
      ...collaborations.map((c) => c.logo_media_id),
      ...editions.flatMap((e) => [e.cover_media_id, e.pdf_media_id]),
    ];

    const mediaMap = await fetchMediaMapByIds(mediaIds);

    const settingsByKey = new Map<string, Record<string, unknown>>();
    for (const row of settings) {
      settingsByKey.set(row.key, row.value);
    }

    const sectionHeaders = {
      ...fallback.sectionHeaders,
      ...(settingsByKey.get('section_headers') as Partial<SectionHeadersSettings> | undefined),
    };
    const contactSettings = {
      ...fallback.contactSettings,
      ...(settingsByKey.get('contact_section') as Partial<ContactSectionSettings> | undefined),
    };
    const footerSettings = {
      ...fallback.footerSettings,
      ...(settingsByKey.get('footer') as Partial<FooterSettings> | undefined),
    };
    const seoDefaults = {
      ...fallback.seoDefaults,
      ...(settingsByKey.get('seo_defaults') as Partial<SeoDefaultSettings> | undefined),
    };

    const toPublicProject = (p: ProjectRow): PublicProject => ({
      project: p,
      coverMedia: p.cover_media_id ? mediaMap[p.cover_media_id] ?? null : null,
    });

    return {
      profile,
      heroImageUrl:
        (profile.hero_media_id && mediaMap[profile.hero_media_id]?.public_url) || fallback.heroImageUrl,
      aboutImageUrl:
        (profile.about_media_id && mediaMap[profile.about_media_id]?.public_url) || fallback.aboutImageUrl,
      contactImageUrl:
        (profile.contact_media_id && mediaMap[profile.contact_media_id]?.public_url) || fallback.contactImageUrl,
      cvUrl: (profile.cv_media_id && mediaMap[profile.cv_media_id]?.public_url) || fallback.cvUrl,
      sectionHeaders,
      contactSettings,
      footerSettings,
      seoDefaults,
      selectedProjects: projects.filter((p) => p.show_in_selected_work).map(toPublicProject),
      photoSeries: projects.filter((p) => p.show_in_photography).map(toPublicProject),
      films: projects.filter((p) => p.show_in_filmmaking).map(toPublicProject),
      engagements,
      experiences,
      collaborations: collaborations.map((c) => ({
        collaboration: c,
        logoMedia: c.logo_media_id ? mediaMap[c.logo_media_id] ?? null : null,
      })),
      editions: editions.map((e) => ({
        edition: e,
        coverMedia: e.cover_media_id ? mediaMap[e.cover_media_id] ?? null : null,
        pdfMedia: e.pdf_media_id ? mediaMap[e.pdf_media_id] ?? null : null,
      })),
      source: 'supabase',
    };
  } catch (err) {
    console.warn('Repli vers les données locales :', err);
    return fallback;
  }
}

export async function fetchProjectBySlug(
  slug: string,
  previewToken?: string | null
): Promise<ProjectDetailData | null> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return getFallbackProjectDetail(slug);
  }

  try {
    if (isValidUuid(previewToken)) {
      const { data, error } = await supabase.rpc('get_project_preview', {
        p_slug: slug,
        p_token: previewToken.trim(),
      });

      if (!error && data && typeof data === 'object' && !Array.isArray(data)) {
        const payload = data as unknown as {
          project: ProjectRow;
          cover_media: MediaRow | null;
          seo_image: MediaRow | null;
          sections: Array<ProjectSectionRow & { media: MediaRow | null }>;
          categories: CategoryRow[];
        };
        const mediaMap = await fetchMediaMapByIds(collectSectionMediaIds(payload.sections || []));
        if (payload.cover_media) mediaMap[payload.cover_media.id] = payload.cover_media;

        return {
          project: payload.project,
          coverMedia: payload.cover_media ?? null,
          seoImage: payload.seo_image ?? payload.cover_media ?? null,
          categories: payload.categories ?? [],
          sections: payload.sections ?? [],
          mediaMap,
          relatedProjects: [],
          isPreview: payload.project.status !== 'published',
        };
      }
    }

    const { data: project, error } = await supabase
      .from('projects')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      return getFallbackProjectDetail(slug);
    }
    if (!project) {
      return null;
    }

    const [sectionsRes, catLinksRes, relatedRes] = await Promise.all([
      supabase
        .from('project_sections')
        .select('*')
        .eq('project_id', project.id)
        .order('sort_order', { ascending: true }),
      supabase.from('project_categories').select('category_id').eq('project_id', project.id),
      supabase
        .from('projects')
        .select('*')
        .eq('status', 'published')
        .neq('id', project.id)
        .order('display_order', { ascending: true })
        .limit(2),
    ]);

    const sections = (sectionsRes.data ?? []) as ProjectSectionRow[];
    const related = (relatedRes.data ?? []) as ProjectRow[];
    const catIds = (catLinksRes.data ?? []).map((r) => r.category_id);

    const [categoriesRes, mediaMap] = await Promise.all([
      catIds.length > 0
        ? supabase.from('categories').select('*').in('id', catIds)
        : Promise.resolve({ data: [] as CategoryRow[], error: null }),
      fetchMediaMapByIds([
        project.cover_media_id,
        project.seo_image_id,
        ...related.map((r) => r.cover_media_id),
        ...collectSectionMediaIds(sections),
      ]),
    ]);

    return {
      project,
      coverMedia: project.cover_media_id ? mediaMap[project.cover_media_id] ?? null : null,
      seoImage: project.seo_image_id
        ? mediaMap[project.seo_image_id] ?? null
        : project.cover_media_id
          ? mediaMap[project.cover_media_id] ?? null
          : null,
      categories: (categoriesRes.data ?? []) as CategoryRow[],
      sections: sections.map((sec) => ({
        ...sec,
        media: sec.media_id ? mediaMap[sec.media_id] ?? null : null,
      })),
      mediaMap,
      relatedProjects: related.map((r) => ({
        project: r,
        coverMedia: r.cover_media_id ? mediaMap[r.cover_media_id] ?? null : null,
      })),
      isPreview: project.status !== 'published',
    };
  } catch (err) {
    console.warn('Repli projet local :', err);
    return getFallbackProjectDetail(slug);
  }
}

export async function fetchEditionBySlug(
  slug: string,
  previewToken?: string | null
): Promise<EditionDetailData | null> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return getFallbackEditionDetail(slug);
  }

  try {
    if (isValidUuid(previewToken)) {
      const { data, error } = await supabase.rpc('get_edition_preview', {
        p_slug: slug,
        p_token: previewToken.trim(),
      });

      if (!error && data && typeof data === 'object' && !Array.isArray(data)) {
        const payload = data as unknown as {
          edition: PortfolioEditionRow;
          cover_media: MediaRow | null;
          pdf_media: MediaRow | null;
          projects: Array<{
            edition_project: EditionProjectRow;
            project: ProjectRow;
            cover_media: MediaRow | null;
          }>;
        };

        return {
          edition: payload.edition,
          coverMedia: payload.cover_media ?? null,
          pdfMedia: payload.pdf_media ?? null,
          items: (payload.projects ?? []).map((item) => ({
            editionProject: item.edition_project,
            project: item.project,
            coverMedia: item.cover_media ?? null,
          })),
          isPreview: payload.edition.status === 'draft',
        };
      }
    }

    const { data: edition, error } = await supabase
      .from('portfolio_editions')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      return getFallbackEditionDetail(slug);
    }
    if (!edition) {
      return null;
    }

    const { data: links } = await supabase
      .from('edition_projects')
      .select('*')
      .eq('edition_id', edition.id)
      .order('sort_order', { ascending: true });

    const editionLinks = (links ?? []) as EditionProjectRow[];
    const projectIds = editionLinks.map((l) => l.project_id);

    const { data: projectsData } =
      projectIds.length > 0
        ? await supabase.from('projects').select('*').in('id', projectIds)
        : { data: [] as ProjectRow[] };

    const projects = (projectsData ?? []) as ProjectRow[];
    const projectById = new Map(projects.map((p) => [p.id, p]));

    const mediaMap = await fetchMediaMapByIds([
      edition.cover_media_id,
      edition.pdf_media_id,
      ...projects.map((p) => p.cover_media_id),
    ]);

    const items = editionLinks
      .map((ep) => {
        const proj = projectById.get(ep.project_id);
        if (!proj) return null;
        return {
          editionProject: ep,
          project: proj,
          coverMedia: proj.cover_media_id ? mediaMap[proj.cover_media_id] ?? null : null,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    return {
      edition,
      coverMedia: edition.cover_media_id ? mediaMap[edition.cover_media_id] ?? null : null,
      pdfMedia: edition.pdf_media_id ? mediaMap[edition.pdf_media_id] ?? null : null,
      items,
      isPreview: edition.status === 'draft',
    };
  } catch (err) {
    console.warn('Repli édition locale :', err);
    return getFallbackEditionDetail(slug);
  }
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject?: string;
  message: string;
  locale: Locale;
}): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseClient();

  if (supabase) {
    const { error } = await supabase.from('contact_messages').insert({
      name: payload.name.trim(),
      email: payload.email.trim(),
      subject: payload.subject?.trim() || null,
      message: payload.message.trim(),
      locale: payload.locale,
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }

  // Fallback to legacy local Express server if running in dev without Supabase
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        message: payload.message,
      }),
    });
    if (res.ok) return { ok: true };
    const data = await res.json().catch(() => ({}));
    return { ok: false, error: data.error || 'Erreur serveur' };
  } catch {
    return {
      ok: false,
      error:
        payload.locale === 'fr'
          ? 'Le formulaire de contact nécessite la connexion Supabase (en mode démo hors-ligne).'
          : 'Contact form requires Supabase connection in offline demo mode.',
    };
  }
}
