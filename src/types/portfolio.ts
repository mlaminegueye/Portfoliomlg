import type {
  CategoryRow,
  CollaborationRow,
  EditionProjectRow,
  EngagementRow,
  ExperienceRow,
  LocalizedText,
  MediaRow,
  PortfolioEditionRow,
  ProfileRow,
  ProjectRow,
  ProjectSectionRow,
} from '../types/database';

export interface SectionHeadersSettings {
  workEyebrow: LocalizedText;
  workTitle: LocalizedText;
  photoEyebrow: LocalizedText;
  photoTitle: LocalizedText;
  photoIntro: LocalizedText;
  filmEyebrow: LocalizedText;
  filmTitle: LocalizedText;
  commEyebrow: LocalizedText;
  commTitle: LocalizedText;
  expEyebrow: LocalizedText;
  expTitle: LocalizedText;
  collabEyebrow: LocalizedText;
  collabTitle: LocalizedText;
  portEyebrow: LocalizedText;
  portTitle: LocalizedText;
  portIntro: LocalizedText;
}

export interface ContactSectionSettings {
  eyebrow: LocalizedText;
  title: LocalizedText;
  intro: LocalizedText;
}

export interface FooterSettings {
  name: LocalizedText;
  note: LocalizedText;
}

export interface SeoDefaultSettings {
  siteTitle: LocalizedText;
  siteDescription: LocalizedText;
}

export interface PublicProject {
  project: ProjectRow;
  coverMedia: MediaRow | null;
}

export interface PublicCollaboration {
  collaboration: CollaborationRow;
  logoMedia: MediaRow | null;
}

export interface PublicEdition {
  edition: PortfolioEditionRow;
  coverMedia: MediaRow | null;
  pdfMedia: MediaRow | null;
}

export interface PublicPortfolioBundle {
  profile: ProfileRow;
  heroImageUrl: string;
  aboutImageUrl: string;
  contactImageUrl: string;
  cvUrl: string;
  sectionHeaders: SectionHeadersSettings;
  contactSettings: ContactSectionSettings;
  footerSettings: FooterSettings;
  seoDefaults: SeoDefaultSettings;
  selectedProjects: PublicProject[];
  photoSeries: PublicProject[];
  films: PublicProject[];
  engagements: EngagementRow[];
  experiences: ExperienceRow[];
  collaborations: PublicCollaboration[];
  editions: PublicEdition[];
  source: 'supabase' | 'fallback';
}

export interface ProjectDetailData {
  project: ProjectRow;
  coverMedia: MediaRow | null;
  seoImage: MediaRow | null;
  categories: CategoryRow[];
  sections: Array<ProjectSectionRow & { media: MediaRow | null }>;
  mediaMap: Record<string, MediaRow>;
  relatedProjects: PublicProject[];
  isPreview: boolean;
}

export interface EditionDetailItem {
  editionProject: EditionProjectRow;
  project: ProjectRow;
  coverMedia: MediaRow | null;
}

export interface EditionDetailData {
  edition: PortfolioEditionRow;
  coverMedia: MediaRow | null;
  pdfMedia: MediaRow | null;
  items: EditionDetailItem[];
  isPreview: boolean;
}
