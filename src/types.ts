export interface PracticeArea {
  id: string;
  number: string;
  title: string;
  desc: string;
  sectionId?: string;
}

export interface SelectedProject {
  id: string;
  title: string;
  year: string;
  category: string;
  desc: string;
  image: string;
}

export interface PhotoSeries {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  gridSpan?: string;
  aspect?: string;
}

export interface DesignItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
}

export interface FilmProject {
  id: string;
  category: string;
  title: string;
  synopsis: string;
  role: string;
  year: string;
  trailerUrl: string;
  trailerLabel: string;
  image: string;
}

export interface CommItem {
  id: string;
  category: string;
  title: string;
  desc: string;
  image: string;
  alt: string;
}

export interface AdditionalColumn {
  id: string;
  title: string;
  items: string[];
}

export interface TimelineItem {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface PortfolioPdf {
  id: string;
  title: string;
  description: string;
  pdfUrl: string;
  btnLabel: string;
}

export interface ContactInfo {
  eyebrow: string;
  title: string;
  intro: string;
  portrait: string;
  email: string;
  instagram: string;
  linkedin: string;
  vimeo: string;
}

export interface HeroSection {
  eyebrow: string;
  title: string;
  subtitle: string;
  portrait: string;
  ctaWork: string;
  ctaAbout: string;
  ctaContact: string;
}

export interface AboutSection {
  eyebrow: string;
  title: string;
  portrait: string;
  bio: string;
  extendedTitle: string;
  extendedBio: string;
  cvUrl: string;
  cvLabel: string;
  practiceTitle: string;
}

export interface FooterSection {
  name: string;
  note: string;
}

export interface SiteContent {
  logoText: string;
  hero: HeroSection;
  about: AboutSection;
  practiceAreas: PracticeArea[];
  workEyebrow: string;
  workTitle: string;
  selectedProjects: SelectedProject[];
  photoEyebrow: string;
  photoTitle: string;
  photoIntro: string;
  photoSeries: PhotoSeries[];
  designEyebrow: string;
  designTitle: string;
  designIntro: string;
  designItems: DesignItem[];
  filmEyebrow: string;
  filmTitle: string;
  films: FilmProject[];
  commEyebrow: string;
  commTitle: string;
  commIntro: string;
  commItems: CommItem[];
  timeline: TimelineItem[];
  portEyebrow: string;
  portTitle: string;
  portIntro: string;
  portfolios: PortfolioPdf[];
  additionalColumns: AdditionalColumn[];
  contact: ContactInfo;
  footer: FooterSection;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read?: boolean;
}
