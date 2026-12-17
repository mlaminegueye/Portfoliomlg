import { getSupabaseClient, requireSupabaseClient } from '../supabase';
import { getFallbackEditionDetail, getFallbackPortfolioBundle } from '../fallbackData';
import { slugifyProjectTitle } from './projectsAdmin';
import type {
  CollaborationRow,
  ContactMessageRow,
  ContentVersionRow,
  EditionProjectRow,
  EditionStatus,
  EditionType,
  EngagementRow,
  ExperienceRow,
  ExperienceType,
  LocalizedText,
  MediaRow,
  PortfolioEditionRow,
  PracticeAreaI18n,
  ProfileRow,
  ProjectRow,
  PublishStatus,
  SocialLinks,
} from '../../types/database';
import type {
  ContactSectionSettings,
  FooterSettings,
  SectionHeadersSettings,
  SeoDefaultSettings,
} from '../../types/portfolio';

// ----------------------------------------------------------------------------
// 1. PROFILE & BIOGRAPHY
// ----------------------------------------------------------------------------
export interface AdminProfileBundle {
  profile: ProfileRow;
  mediaMap: Record<string, MediaRow>;
}

export async function fetchAdminProfile(): Promise<AdminProfileBundle> {
  const fb = getFallbackPortfolioBundle();
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { profile: fb.profile, mediaMap: {} };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('slug', 'primary')
    .maybeSingle();

  if (error) throw error;
  const profile = (data as ProfileRow | null) ?? fb.profile;

  const mediaIds = [
    profile.hero_media_id,
    profile.about_media_id,
    profile.contact_media_id,
    profile.cv_media_id,
  ].filter((id): id is string => Boolean(id));

  const mediaMap: Record<string, MediaRow> = {};
  if (mediaIds.length > 0) {
    const { data: mData } = await supabase.from('media').select('*').in('id', mediaIds);
    for (const m of mData ?? []) mediaMap[m.id] = m;
  }

  return { profile, mediaMap };
}

export async function saveAdminProfile(
  profileId: string,
  updates: {
    full_name: string;
    logo_text: string;
    location: string;
    tagline: LocalizedText;
    hero_eyebrow: LocalizedText;
    hero_title: LocalizedText;
    hero_subtitle: LocalizedText;
    hero_cta_work: LocalizedText;
    hero_cta_about: LocalizedText;
    hero_cta_contact: LocalizedText;
    about_eyebrow: LocalizedText;
    short_bio: LocalizedText;
    extended_bio_title: LocalizedText;
    extended_bio: LocalizedText;
    practice_title: LocalizedText;
    practice_areas: PracticeAreaI18n[];
    cv_label: LocalizedText;
    hero_media_id: string | null;
    about_media_id: string | null;
    contact_media_id: string | null;
    cv_media_id: string | null;
    email: string | null;
    social_links: SocialLinks;
    status: PublishStatus;
  }
): Promise<ProfileRow> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, is_demo: false })
    .eq('id', profileId)
    .select('*')
    .single();

  if (error || !data) throw new Error(error?.message || 'Erreur sauvegarde profil');
  return data;
}

// ----------------------------------------------------------------------------
// 2. COMMUNITY & ENGAGEMENT
// ----------------------------------------------------------------------------
export async function fetchAdminEngagements(): Promise<EngagementRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return getFallbackPortfolioBundle().engagements;

  const { data, error } = await supabase
    .from('engagements')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as EngagementRow[];
}

export async function saveEngagementRow(
  item: Partial<EngagementRow> & Pick<EngagementRow, 'year_label' | 'title' | 'description'>
): Promise<EngagementRow> {
  const supabase = requireSupabaseClient();
  if (item.id && !item.id.startsWith('local-')) {
    const { data, error } = await supabase
      .from('engagements')
      .update({
        year_label: item.year_label,
        title: item.title,
        category: item.category ?? { fr: 'Communauté', en: 'Community' },
        organization: item.organization ?? null,
        description: item.description,
        sort_order: item.sort_order ?? 0,
        status: item.status ?? 'published',
        is_demo: false,
      })
      .eq('id', item.id)
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Erreur mise à jour initiative');
    return data;
  }

  const { data, error } = await supabase
    .from('engagements')
    .insert({
      year_label: item.year_label,
      title: item.title,
      category: item.category ?? { fr: 'Communauté', en: 'Community' },
      organization: item.organization ?? null,
      description: item.description,
      sort_order: item.sort_order ?? 0,
      status: item.status ?? 'published',
      is_demo: false,
    })
    .select('*')
    .single();
  if (error || !data) throw new Error(error?.message || 'Erreur création initiative');
  return data;
}

export async function deleteEngagementRow(id: string): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.from('engagements').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function reorderTableRows(
  table: 'engagements' | 'experiences' | 'collaborations' | 'portfolio_editions',
  ids: string[]
): Promise<void> {
  const supabase = requireSupabaseClient();
  if (table === 'portfolio_editions') {
    await Promise.all(
      ids.map((id, idx) =>
        supabase.from('portfolio_editions').update({ display_order: idx + 1 }).eq('id', id)
      )
    );
    return;
  }
  await Promise.all(
    ids.map((id, idx) => supabase.from(table).update({ sort_order: idx + 1 }).eq('id', id))
  );
}

// ----------------------------------------------------------------------------
// 3. ACADEMIC & PROFESSIONAL TIMELINE (EXPERIENCES)
// ----------------------------------------------------------------------------
export async function fetchAdminExperiences(): Promise<ExperienceRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return getFallbackPortfolioBundle().experiences;

  const { data, error } = await supabase
    .from('experiences')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as ExperienceRow[];
}

export async function saveExperienceRow(
  item: Partial<ExperienceRow> &
    Pick<ExperienceRow, 'experience_type' | 'title' | 'period_label' | 'description'>
): Promise<ExperienceRow> {
  const supabase = requireSupabaseClient();
  const payload = {
    experience_type: item.experience_type as ExperienceType,
    title: item.title,
    organization: item.organization ?? null,
    location: item.location ?? null,
    period_label: item.period_label,
    is_current: item.is_current ?? false,
    description: item.description,
    sort_order: item.sort_order ?? 0,
    status: item.status ?? 'published',
    is_demo: false,
  };

  if (item.id && !item.id.startsWith('local-')) {
    const { data, error } = await supabase
      .from('experiences')
      .update(payload)
      .eq('id', item.id)
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Erreur mise à jour expérience');
    return data;
  }

  const { data, error } = await supabase.from('experiences').insert(payload).select('*').single();
  if (error || !data) throw new Error(error?.message || 'Erreur création expérience');
  return data;
}

export async function deleteExperienceRow(id: string): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.from('experiences').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ----------------------------------------------------------------------------
// 4. COLLABORATIONS
// ----------------------------------------------------------------------------
export async function fetchAdminCollaborations(): Promise<{
  items: CollaborationRow[];
  mediaMap: Record<string, MediaRow>;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const fb = getFallbackPortfolioBundle();
    return {
      items: fb.collaborations.map((c) => c.collaboration),
      mediaMap: {},
    };
  }

  const { data, error } = await supabase
    .from('collaborations')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;

  const items = (data ?? []) as CollaborationRow[];
  const logoIds = Array.from(
    new Set(items.map((c) => c.logo_media_id).filter((id): id is string => Boolean(id)))
  );
  const mediaMap: Record<string, MediaRow> = {};
  if (logoIds.length > 0) {
    const { data: mData } = await supabase.from('media').select('*').in('id', logoIds);
    for (const m of mData ?? []) mediaMap[m.id] = m;
  }
  return { items, mediaMap };
}

export async function saveCollaborationRow(
  item: Partial<CollaborationRow> & Pick<CollaborationRow, 'name' | 'role_or_nature' | 'description'>
): Promise<CollaborationRow> {
  const supabase = requireSupabaseClient();
  const payload = {
    name: item.name,
    role_or_nature: item.role_or_nature,
    category: item.category ?? null,
    year_label: item.year_label ?? null,
    description: item.description,
    website_url: item.website_url ?? null,
    logo_media_id: item.logo_media_id ?? null,
    is_featured: item.is_featured ?? true,
    sort_order: item.sort_order ?? 0,
    status: item.status ?? 'published',
    is_demo: false,
  };

  if (item.id && !item.id.startsWith('local-')) {
    const { data, error } = await supabase
      .from('collaborations')
      .update(payload)
      .eq('id', item.id)
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Erreur mise à jour collaboration');
    return data;
  }

  const { data, error } = await supabase.from('collaborations').insert(payload).select('*').single();
  if (error || !data) throw new Error(error?.message || 'Erreur création collaboration');
  return data;
}

export async function deleteCollaborationRow(id: string): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.from('collaborations').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ----------------------------------------------------------------------------
// 5. PORTFOLIO EDITIONS
// ----------------------------------------------------------------------------
export interface AdminEditionEditorBundle {
  edition: PortfolioEditionRow;
  items: Array<{
    editionProject: EditionProjectRow;
    project: ProjectRow;
    coverMedia: MediaRow | null;
  }>;
  allProjects: Array<{ project: ProjectRow; coverMedia: MediaRow | null }>;
  mediaMap: Record<string, MediaRow>;
  versions: ContentVersionRow[];
}

export async function fetchAdminEditions(): Promise<PortfolioEditionRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return getFallbackPortfolioBundle().editions.map((e) => e.edition);

  const { data, error } = await supabase
    .from('portfolio_editions')
    .select('*')
    .order('display_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as PortfolioEditionRow[];
}

export async function createAdminEdition(input: {
  title: LocalizedText;
  edition_type: EditionType;
}): Promise<PortfolioEditionRow> {
  const supabase = requireSupabaseClient();
  const baseSlug = slugifyProjectTitle(input.title.fr || input.title.en || 'edition');
  const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  const { count } = await supabase
    .from('portfolio_editions')
    .select('id', { count: 'exact', head: true });

  const { data, error } = await supabase
    .from('portfolio_editions')
    .insert({
      title: input.title,
      slug: uniqueSlug,
      edition_type: input.edition_type,
      status: 'draft',
      show_on_home: true,
      display_order: (count ?? 0) + 1,
      is_demo: false,
    })
    .select('*')
    .single();

  if (error || !data) throw new Error(error?.message || 'Erreur création édition');
  return data;
}

export async function fetchAdminEditionEditorBundle(
  editionId: string
): Promise<AdminEditionEditorBundle | null> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const fb = getFallbackPortfolioBundle();
    const match = fb.editions.find((e) => e.edition.id === editionId || e.edition.slug === editionId);
    if (!match) return null;
    const detail = getFallbackEditionDetail(match.edition.slug);
    const allProjects = [...fb.selectedProjects, ...fb.photoSeries, ...fb.films];
    return {
      edition: match.edition,
      items: detail?.items ?? [],
      allProjects,
      mediaMap: {},
      versions: [],
    };
  }

  const { data: edition, error } = await supabase
    .from('portfolio_editions')
    .select('*')
    .eq('id', editionId)
    .maybeSingle();
  if (error) throw error;
  if (!edition) return null;

  const [linksRes, allProjRes, versionsRes] = await Promise.all([
    supabase
      .from('edition_projects')
      .select('*')
      .eq('edition_id', edition.id)
      .order('sort_order', { ascending: true }),
    supabase.from('projects').select('*').order('display_order', { ascending: true }),
    supabase
      .from('content_versions')
      .select('*')
      .eq('entity_type', 'edition')
      .eq('entity_id', edition.id)
      .order('version_number', { ascending: false })
      .limit(15),
  ]);

  const allProjRows = (allProjRes.data ?? []) as ProjectRow[];
  const projById = new Map(allProjRows.map((p) => [p.id, p]));

  const mediaIds = Array.from(
    new Set(
      [
        edition.cover_media_id,
        edition.pdf_media_id,
        ...allProjRows.map((p) => p.cover_media_id),
      ].filter((id): id is string => Boolean(id))
    )
  );
  const mediaMap: Record<string, MediaRow> = {};
  if (mediaIds.length > 0) {
    const { data: mData } = await supabase.from('media').select('*').in('id', mediaIds);
    for (const m of mData ?? []) mediaMap[m.id] = m;
  }

  const items = ((linksRes.data ?? []) as EditionProjectRow[])
    .map((ep) => {
      const project = projById.get(ep.project_id);
      if (!project) return null;
      return {
        editionProject: ep,
        project,
        coverMedia: project.cover_media_id ? mediaMap[project.cover_media_id] ?? null : null,
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return {
    edition,
    items,
    allProjects: allProjRows.map((project) => ({
      project,
      coverMedia: project.cover_media_id ? mediaMap[project.cover_media_id] ?? null : null,
    })),
    mediaMap,
    versions: (versionsRes.data ?? []) as ContentVersionRow[],
  };
}

export async function saveAdminEdition(
  editionId: string,
  payload: {
    title: LocalizedText;
    slug: string;
    edition_type: EditionType;
    eyebrow: LocalizedText;
    description: LocalizedText;
    intro: LocalizedText;
    cover_media_id: string | null;
    pdf_media_id: string | null;
    pdf_button_label: LocalizedText;
    status: EditionStatus;
    show_on_home: boolean;
    seo_title: LocalizedText;
    seo_description: LocalizedText;
    items: Array<{
      project_id: string;
      custom_title: LocalizedText | null;
      custom_description: LocalizedText | null;
      curator_note: LocalizedText | null;
    }>;
  }
): Promise<void> {
  const supabase = requireSupabaseClient();
  const cleanSlug = slugifyProjectTitle(payload.slug || payload.title.fr || payload.title.en);

  const { error: edErr } = await supabase
    .from('portfolio_editions')
    .update({
      title: payload.title,
      slug: cleanSlug,
      edition_type: payload.edition_type,
      eyebrow: payload.eyebrow,
      description: payload.description,
      intro: payload.intro,
      cover_media_id: payload.cover_media_id,
      pdf_media_id: payload.pdf_media_id,
      pdf_button_label: payload.pdf_button_label,
      status: payload.status,
      show_on_home: payload.show_on_home,
      seo_title: payload.seo_title,
      seo_description: payload.seo_description,
      is_demo: false,
    })
    .eq('id', editionId);

  if (edErr) throw new Error(edErr.message);

  await supabase.from('edition_projects').delete().eq('edition_id', editionId);
  if (payload.items.length > 0) {
    const { error: linkErr } = await supabase.from('edition_projects').insert(
      payload.items.map((item, idx) => ({
        edition_id: editionId,
        project_id: item.project_id,
        sort_order: idx + 1,
        custom_title: item.custom_title,
        custom_description: item.custom_description,
        curator_note: item.curator_note,
        is_demo: false,
      }))
    );
    if (linkErr) throw new Error(linkErr.message);
  }
}

export async function publishAdminEdition(
  editionId: string,
  status: 'published' | 'unlisted',
  summary = 'Publication édition'
): Promise<number> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase.rpc('publish_edition', {
    p_edition_id: editionId,
    p_status: status,
    p_summary: summary,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteAdminEdition(editionId: string): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.from('portfolio_editions').delete().eq('id', editionId);
  if (error) throw new Error(error.message);
}

// ----------------------------------------------------------------------------
// 6. WEBSITE SETTINGS, INBOX & DEMO CLEANUP
// ----------------------------------------------------------------------------
export interface AdminSiteSettingsBundle {
  sectionHeaders: SectionHeadersSettings;
  contactSettings: ContactSectionSettings;
  footerSettings: FooterSettings;
  seoDefaults: SeoDefaultSettings;
  messages: ContactMessageRow[];
}

export async function fetchAdminSiteSettings(): Promise<AdminSiteSettingsBundle> {
  const fb = getFallbackPortfolioBundle();
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      sectionHeaders: fb.sectionHeaders,
      contactSettings: fb.contactSettings,
      footerSettings: fb.footerSettings,
      seoDefaults: fb.seoDefaults,
      messages: [],
    };
  }

  const [settingsRes, msgRes] = await Promise.all([
    supabase.from('site_settings').select('*'),
    supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
  ]);

  const byKey = new Map<string, Record<string, unknown>>();
  for (const row of settingsRes.data ?? []) {
    byKey.set(row.key, row.value);
  }

  return {
    sectionHeaders: {
      ...fb.sectionHeaders,
      ...(byKey.get('section_headers') as Partial<SectionHeadersSettings> | undefined),
    },
    contactSettings: {
      ...fb.contactSettings,
      ...(byKey.get('contact_section') as Partial<ContactSectionSettings> | undefined),
    },
    footerSettings: {
      ...fb.footerSettings,
      ...(byKey.get('footer') as Partial<FooterSettings> | undefined),
    },
    seoDefaults: {
      ...fb.seoDefaults,
      ...(byKey.get('seo_defaults') as Partial<SeoDefaultSettings> | undefined),
    },
    messages: (msgRes.data ?? []) as ContactMessageRow[],
  };
}

export async function saveAdminSiteSettings(payload: {
  sectionHeaders: SectionHeadersSettings;
  contactSettings: ContactSectionSettings;
  footerSettings: FooterSettings;
  seoDefaults: SeoDefaultSettings;
}): Promise<void> {
  const supabase = requireSupabaseClient();
  const entries = [
    { key: 'section_headers', value: payload.sectionHeaders as unknown as Record<string, unknown> },
    { key: 'contact_section', value: payload.contactSettings as unknown as Record<string, unknown> },
    { key: 'footer', value: payload.footerSettings as unknown as Record<string, unknown> },
    { key: 'seo_defaults', value: payload.seoDefaults as unknown as Record<string, unknown> },
  ];

  for (const entry of entries) {
    const { error } = await supabase
      .from('site_settings')
      .upsert({ key: entry.key, value: entry.value, is_demo: false }, { onConflict: 'key' });
    if (error) throw new Error(error.message);
  }
}

export async function markContactMessageRead(id: string, isRead: boolean): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase
    .from('contact_messages')
    .update({ is_read: isRead })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteContactMessage(id: string): Promise<void> {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.from('contact_messages').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function cleanupAllDemoData(): Promise<Record<string, number>> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase.rpc('cleanup_demo_data');
  if (error) throw new Error(error.message);
  return (data ?? {}) as Record<string, number>;
}
