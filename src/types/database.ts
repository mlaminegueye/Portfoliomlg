export type Locale = 'fr' | 'en';

export interface LocalizedText {
  fr: string;
  en: string;
}

export type ProjectDiscipline =
  | 'graphic_design'
  | 'photography'
  | 'filmmaking'
  | 'multimedia'
  | 'communication';

export type ProjectStatus = 'draft' | 'published' | 'archived';
export type EditionStatus = 'draft' | 'published' | 'unlisted';
export type PublishStatus = 'draft' | 'published';

export type LayoutPreset = 'standard' | 'featured_wide' | 'portrait' | 'landscape';

export type MediaType = 'image' | 'video' | 'pdf' | 'other';

export type SectionType =
  | 'text'
  | 'heading'
  | 'image'
  | 'image_gallery'
  | 'video'
  | 'quote'
  | 'statistics'
  | 'credits'
  | 'two_column'
  | 'full_width_media';

export type ExperienceType =
  | 'academic'
  | 'professional'
  | 'award'
  | 'exhibition'
  | 'residency';

export type EditionType =
  | 'photography'
  | 'documentary_filmmaking'
  | 'graphic_design'
  | 'academic'
  | 'scholarships_fellowships'
  | 'artist_residencies'
  | 'general';

export interface CollaboratorItem {
  name: string;
  role: string | LocalizedText;
  url?: string;
}

export interface PracticeAreaI18n {
  id: string;
  number: string;
  title: LocalizedText;
  desc: LocalizedText;
}

export interface SocialLinks {
  instagram?: string;
  linkedin?: string;
  vimeo?: string;
  youtube?: string;
  website?: string;
}

// ----------------------------------------------------------------------------
// Typed Section Content Payloads (Project Page Builder)
// ----------------------------------------------------------------------------
export interface TextSectionContent {
  body: LocalizedText;
  alignment?: 'left' | 'center';
}

export interface HeadingSectionContent {
  eyebrow?: LocalizedText;
  heading: LocalizedText;
  level?: 'h2' | 'h3';
}

export interface ImageSectionContent {
  caption?: LocalizedText;
  alt?: LocalizedText;
  credits?: string;
  aspect?: 'auto' | '16/9' | '4/3' | '3/2' | '4/5';
}

export interface GalleryItem {
  media_id: string;
  url?: string;
  caption?: LocalizedText;
  alt?: LocalizedText;
  credits?: string;
}

export interface ImageGallerySectionContent {
  columns?: 2 | 3;
  items: GalleryItem[];
}

export interface VideoSectionContent {
  video_url: string;
  provider?: 'vimeo' | 'youtube' | 'mp4';
  caption?: LocalizedText;
  autoplay?: boolean;
}

export interface QuoteSectionContent {
  quote: LocalizedText;
  author?: string;
  role?: LocalizedText;
}

export interface StatItem {
  value: string;
  label: LocalizedText;
}

export interface StatisticsSectionContent {
  items: StatItem[];
}

export interface CreditItem {
  role: LocalizedText;
  name: string;
  url?: string;
}

export interface CreditsSectionContent {
  items: CreditItem[];
}

export interface TwoColumnSectionContent {
  left_type: 'text' | 'image';
  left_text?: LocalizedText;
  left_media_id?: string;
  right_type: 'text' | 'image';
  right_text?: LocalizedText;
  right_media_id?: string;
  ratio?: '50-50' | '40-60' | '60-40';
}

export interface FullWidthMediaSectionContent {
  media_kind: 'image' | 'video';
  video_url?: string;
  caption?: LocalizedText;
  overlay_text?: LocalizedText;
}

export type ProjectSectionContent =
  | TextSectionContent
  | HeadingSectionContent
  | ImageSectionContent
  | ImageGallerySectionContent
  | VideoSectionContent
  | QuoteSectionContent
  | StatisticsSectionContent
  | CreditsSectionContent
  | TwoColumnSectionContent
  | FullWidthMediaSectionContent
  | Record<string, unknown>;

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// ----------------------------------------------------------------------------
// Row Interfaces matching PostgreSQL Tables
// ----------------------------------------------------------------------------
export type MediaRow = {
  id: string;
  bucket: string;
  storage_path: string;
  public_url: string;
  file_name: string;
  media_type: MediaType;
  mime_type: string | null;
  file_size_bytes: number | null;
  width: number | null;
  height: number | null;
  folder: string;
  alt_text: LocalizedText;
  caption: LocalizedText;
  credits: string | null;
  is_external: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type ProfileRow = {
  id: string;
  slug: string;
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
  current_version: number;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type CategoryRow = {
  id: string;
  name: LocalizedText;
  slug: string;
  kind: 'discipline' | 'topic';
  description: LocalizedText;
  sort_order: number;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type ProjectRow = {
  id: string;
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
  display_order: number;
  seo_title: LocalizedText;
  seo_description: LocalizedText;
  seo_image_id: string | null;
  preview_token: string;
  preview_expires_at: string | null;
  current_version: number;
  published_at: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type ProjectCategoryRow = {
  project_id: string;
  category_id: string;
  is_primary: boolean;
}

export type ProjectSectionRow = {
  id: string;
  project_id: string;
  section_type: SectionType;
  title: LocalizedText;
  sort_order: number;
  is_visible: boolean;
  media_id: string | null;
  content: ProjectSectionContent;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type ExperienceRow = {
  id: string;
  experience_type: ExperienceType;
  title: LocalizedText;
  organization: string | null;
  location: string | null;
  period_label: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  description: LocalizedText;
  sort_order: number;
  status: PublishStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type EngagementRow = {
  id: string;
  year_label: string;
  title: LocalizedText;
  category: LocalizedText;
  organization: string | null;
  description: LocalizedText;
  cover_media_id: string | null;
  linked_project_id: string | null;
  sort_order: number;
  status: PublishStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type CollaborationRow = {
  id: string;
  name: string;
  role_or_nature: LocalizedText;
  category: string | null;
  year_label: string | null;
  description: LocalizedText;
  website_url: string | null;
  logo_media_id: string | null;
  is_featured: boolean;
  sort_order: number;
  status: PublishStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type PortfolioEditionRow = {
  id: string;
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
  display_order: number;
  seo_title: LocalizedText;
  seo_description: LocalizedText;
  preview_token: string;
  preview_expires_at: string | null;
  current_version: number;
  published_at: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type EditionProjectRow = {
  id: string;
  edition_id: string;
  project_id: string;
  sort_order: number;
  custom_title: LocalizedText | null;
  custom_description: LocalizedText | null;
  curator_note: LocalizedText | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type SiteSettingRow = {
  id: string;
  key: string;
  value: Record<string, unknown>;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type ContactMessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  locale: Locale;
  is_read: boolean;
  created_at: string;
}

export type AdminUserRow = {
  user_id: string;
  email: string;
  role: 'super_admin' | 'admin';
  created_at: string;
}

export type ContentVersionRow = {
  id: string;
  entity_type: 'project' | 'edition' | 'profile';
  entity_id: string;
  version_number: number;
  status_at_snapshot: string;
  snapshot: Record<string, unknown>;
  change_summary: string | null;
  created_by: string | null;
  created_at: string;
}

// ----------------------------------------------------------------------------
// Supabase Client Database Generic Type
// ----------------------------------------------------------------------------
export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '12';
  };
  public: {
    Tables: {
      media: {
        Row: MediaRow;
        Insert: Partial<MediaRow> & Pick<MediaRow, 'storage_path' | 'public_url' | 'file_name'>;
        Update: Partial<MediaRow>;
        Relationships: [];
      };
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & Pick<ProfileRow, 'full_name'>;
        Update: Partial<ProfileRow>;
        Relationships: [];
      };
      categories: {
        Row: CategoryRow;
        Insert: Partial<CategoryRow> & Pick<CategoryRow, 'slug' | 'name'>;
        Update: Partial<CategoryRow>;
        Relationships: [];
      };
      projects: {
        Row: ProjectRow;
        Insert: Partial<ProjectRow> & Pick<ProjectRow, 'slug' | 'title'>;
        Update: Partial<ProjectRow>;
        Relationships: [];
      };
      project_categories: {
        Row: ProjectCategoryRow;
        Insert: ProjectCategoryRow;
        Update: Partial<ProjectCategoryRow>;
        Relationships: [];
      };
      project_sections: {
        Row: ProjectSectionRow;
        Insert: Partial<ProjectSectionRow> & Pick<ProjectSectionRow, 'project_id' | 'section_type'>;
        Update: Partial<ProjectSectionRow>;
        Relationships: [];
      };
      experiences: {
        Row: ExperienceRow;
        Insert: Partial<ExperienceRow> & Pick<ExperienceRow, 'title' | 'period_label'>;
        Update: Partial<ExperienceRow>;
        Relationships: [];
      };
      engagements: {
        Row: EngagementRow;
        Insert: Partial<EngagementRow> & Pick<EngagementRow, 'title' | 'year_label'>;
        Update: Partial<EngagementRow>;
        Relationships: [];
      };
      collaborations: {
        Row: CollaborationRow;
        Insert: Partial<CollaborationRow> & Pick<CollaborationRow, 'name'>;
        Update: Partial<CollaborationRow>;
        Relationships: [];
      };
      portfolio_editions: {
        Row: PortfolioEditionRow;
        Insert: Partial<PortfolioEditionRow> & Pick<PortfolioEditionRow, 'slug' | 'title'>;
        Update: Partial<PortfolioEditionRow>;
        Relationships: [];
      };
      edition_projects: {
        Row: EditionProjectRow;
        Insert: Partial<EditionProjectRow> & Pick<EditionProjectRow, 'edition_id' | 'project_id'>;
        Update: Partial<EditionProjectRow>;
        Relationships: [];
      };
      site_settings: {
        Row: SiteSettingRow;
        Insert: Partial<SiteSettingRow> & Pick<SiteSettingRow, 'key' | 'value'>;
        Update: Partial<SiteSettingRow>;
        Relationships: [];
      };
      contact_messages: {
        Row: ContactMessageRow;
        Insert: Pick<ContactMessageRow, 'name' | 'email' | 'message'> & Partial<ContactMessageRow>;
        Update: Partial<Pick<ContactMessageRow, 'is_read'>>;
        Relationships: [];
      };
      admin_users: {
        Row: AdminUserRow;
        Insert: AdminUserRow;
        Update: Partial<AdminUserRow>;
        Relationships: [];
      };
      content_versions: {
        Row: ContentVersionRow;
        Insert: Partial<ContentVersionRow> &
          Pick<ContentVersionRow, 'entity_type' | 'entity_id' | 'version_number' | 'status_at_snapshot' | 'snapshot'>;
        Update: Partial<ContentVersionRow>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      create_project_version_snapshot: {
        Args: { p_project_id: string; p_summary?: string };
        Returns: number;
      };
      publish_project: {
        Args: { p_project_id: string; p_summary?: string };
        Returns: number;
      };
      restore_project_version: {
        Args: { p_version_id: string };
        Returns: string;
      };
      publish_edition: {
        Args: { p_edition_id: string; p_status?: string; p_summary?: string };
        Returns: number;
      };
      get_project_preview: {
        Args: { p_slug: string; p_token?: string | null };
        Returns: Json | null;
      };
      get_edition_preview: {
        Args: { p_slug: string; p_token?: string | null };
        Returns: Json | null;
      };
      cleanup_demo_data: {
        Args: Record<string, never>;
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
