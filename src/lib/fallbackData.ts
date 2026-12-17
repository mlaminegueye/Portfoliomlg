import { defaultSiteContent } from '../data/defaultContent';
import type {
  CategoryRow,
  CollaborationRow,
  EditionProjectRow,
  EngagementRow,
  ExperienceRow,
  MediaRow,
  PortfolioEditionRow,
  ProfileRow,
  ProjectRow,
  ProjectSectionRow,
} from '../types/database';
import type {
  EditionDetailData,
  ProjectDetailData,
  PublicPortfolioBundle,
} from '../types/portfolio';

const NOW_ISO = '2026-01-01T00:00:00.000Z';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function makeFallbackMedia(
  id: string,
  url: string,
  fileName: string,
  folder: string,
  altFr: string,
  altEn: string
): MediaRow {
  return {
    id,
    bucket: 'portfolio-media',
    storage_path: `demo/${folder}/${fileName}`,
    public_url: url,
    file_name: fileName,
    media_type: 'image',
    mime_type: 'image/jpeg',
    file_size_bytes: null,
    width: null,
    height: null,
    folder,
    alt_text: { fr: altFr, en: altEn },
    caption: { fr: '', en: '' },
    credits: 'Pexels (Demo)',
    is_external: true,
    is_demo: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  };
}

export function getFallbackPortfolioBundle(): PublicPortfolioBundle {
  const s = defaultSiteContent;

  const heroMedia = makeFallbackMedia(
    'demo-media-hero',
    s.hero.portrait,
    'hero-portrait.jpg',
    'profile',
    'Portrait principal',
    'Hero portrait'
  );
  const aboutMedia = makeFallbackMedia(
    'demo-media-about',
    s.about.portrait,
    'about-portrait.jpg',
    'profile',
    s.about.title,
    s.about.title
  );
  const contactMedia = makeFallbackMedia(
    'demo-media-contact',
    s.contact.portrait,
    'contact-portrait.jpg',
    'profile',
    'Portrait avec appareil photo',
    'Monochrome portrait using a camera'
  );

  const profile: ProfileRow = {
    id: 'demo-profile-primary',
    slug: 'primary',
    full_name: s.about.title,
    logo_text: s.logoText,
    location: 'Dakar, Sénégal',
    tagline: { fr: 'Visual Storyteller', en: 'Visual Storyteller' },
    hero_eyebrow: { fr: s.hero.eyebrow, en: s.hero.eyebrow },
    hero_title: {
      fr: 'Narration visuelle, design & pratique documentaire',
      en: s.hero.title,
    },
    hero_subtitle: {
      fr: 'Je crée des expériences visuelles qui relient communautés, culture, éducation et récits africains contemporains.',
      en: s.hero.subtitle,
    },
    hero_cta_work: { fr: 'Voir les projets', en: s.hero.ctaWork },
    hero_cta_about: { fr: 'À propos', en: s.hero.ctaAbout },
    hero_cta_contact: { fr: 'Contact', en: s.hero.ctaContact },
    about_eyebrow: { fr: s.about.eyebrow, en: 'About' },
    short_bio: {
      fr: 'Mouhamed Lamine Gueye est un créateur visuel pluridisciplinaire basé à Dakar, au Sénégal. Sa pratique associe design graphique, photographie, réalisation cinématographique et communication créative pour documenter les personnes, les communautés et les transformations sociales.',
      en: s.about.bio,
    },
    extended_bio_title: { fr: 'Biographie étendue', en: s.about.extendedTitle },
    extended_bio: {
      fr: "Attiré par les images dès son plus jeune âge, Mouhamed pratique la photographie depuis 2013, construisant progressivement un parcours en design graphique avant de poursuivre des études en multimédia et communication numérique. Son travail est ancré dans l'engagement communautaire et un profond intérêt pour la pratique documentaire — raconter des histoires africaines contemporaines à la croisée de la mémoire, de l'éducation, de la culture et de la transformation numérique.",
      en: s.about.extendedBio,
    },
    practice_title: { fr: 'Domaines de pratique', en: s.about.practiceTitle },
    practice_areas: s.practiceAreas.map((pa) => ({
      id: pa.id,
      number: pa.number,
      title: { fr: pa.title, en: pa.title },
      desc: { fr: pa.desc, en: pa.desc },
    })),
    cv_label: { fr: 'Télécharger le CV', en: s.about.cvLabel },
    hero_media_id: heroMedia.id,
    about_media_id: aboutMedia.id,
    contact_media_id: contactMedia.id,
    cv_media_id: null,
    email: s.contact.email,
    social_links: {
      instagram: s.contact.instagram,
      linkedin: s.contact.linkedin,
      vimeo: s.contact.vimeo,
    },
    status: 'published',
    current_version: 1,
    is_demo: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  };

  const selectedProjects = s.selectedProjects.map((item, idx) => {
    const media = makeFallbackMedia(
      `demo-media-work-${item.id}`,
      item.image,
      `${slugify(item.title)}.jpg`,
      'projects',
      item.title,
      item.title
    );
    const project: ProjectRow = {
      id: `demo-project-work-${item.id}`,
      title: { fr: item.title, en: item.title },
      slug: slugify(item.title),
      subtitle: { fr: item.category, en: item.category },
      description: { fr: item.desc, en: item.desc },
      year: item.year,
      primary_discipline: item.category.toLowerCase().includes('multimedia')
        ? 'multimedia'
        : item.category.toLowerCase().includes('communication')
          ? 'communication'
          : item.category.toLowerCase().includes('campaign')
            ? 'graphic_design'
            : 'photography',
      category_label: { fr: item.category, en: item.category },
      client_or_organization: null,
      my_role: { fr: 'Direction visuelle', en: 'Visual Direction' },
      collaborators: [],
      cover_media_id: media.id,
      external_video_url: null,
      video_cta_label: { fr: 'Voir la bande-annonce', en: 'Watch trailer' },
      layout_preset: 'standard',
      show_in_selected_work: true,
      show_in_photography: false,
      show_in_filmmaking: false,
      is_featured: idx < 4,
      status: 'published',
      display_order: idx + 1,
      seo_title: { fr: item.title, en: item.title },
      seo_description: { fr: item.desc, en: item.desc },
      seo_image_id: media.id,
      preview_token: '00000000-0000-0000-0000-000000000000',
      preview_expires_at: null,
      current_version: 1,
      published_at: NOW_ISO,
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
    };
    return { project, coverMedia: media };
  });

  const photoSeries = s.photoSeries.map((ser, idx) => {
    const media = makeFallbackMedia(
      `demo-media-photo-${ser.id}`,
      ser.image,
      `${slugify(ser.title)}.jpg`,
      'photography',
      ser.title,
      ser.title
    );
    const project: ProjectRow = {
      id: `demo-project-photo-${ser.id}`,
      title: { fr: ser.title, en: ser.title },
      slug: `series-${slugify(ser.title)}`,
      subtitle: { fr: ser.subtitle, en: ser.subtitle },
      description: { fr: ser.subtitle, en: ser.subtitle },
      year: 'Ongoing',
      primary_discipline: 'photography',
      category_label: { fr: 'Photographie', en: 'Photography' },
      client_or_organization: null,
      my_role: { fr: 'Photographe', en: 'Photographer' },
      collaborators: [],
      cover_media_id: media.id,
      external_video_url: null,
      video_cta_label: { fr: 'Voir la bande-annonce', en: 'Watch trailer' },
      layout_preset: ser.gridSpan?.includes('col-span-4') ? 'featured_wide' : 'portrait',
      show_in_selected_work: false,
      show_in_photography: true,
      show_in_filmmaking: false,
      is_featured: idx === 0,
      status: 'published',
      display_order: idx + 1,
      seo_title: { fr: ser.title, en: ser.title },
      seo_description: { fr: ser.subtitle, en: ser.subtitle },
      seo_image_id: media.id,
      preview_token: '00000000-0000-0000-0000-000000000000',
      preview_expires_at: null,
      current_version: 1,
      published_at: NOW_ISO,
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
    };
    return { project, coverMedia: media };
  });

  const films = s.films.map((film, idx) => {
    const media = makeFallbackMedia(
      `demo-media-film-${film.id}`,
      film.image,
      `${slugify(film.title)}.jpg`,
      'films',
      film.title,
      film.title
    );
    const project: ProjectRow = {
      id: `demo-project-film-${film.id}`,
      title: { fr: film.title, en: film.title },
      slug: `film-${slugify(film.title)}`,
      subtitle: { fr: film.category, en: film.category },
      description: { fr: film.synopsis, en: film.synopsis },
      year: film.year,
      primary_discipline: 'filmmaking',
      category_label: { fr: film.category, en: film.category },
      client_or_organization: null,
      my_role: { fr: film.role, en: film.role },
      collaborators: [],
      cover_media_id: media.id,
      external_video_url: film.trailerUrl,
      video_cta_label: { fr: 'Voir la bande-annonce', en: film.trailerLabel || 'Watch trailer' },
      layout_preset: 'landscape',
      show_in_selected_work: false,
      show_in_photography: false,
      show_in_filmmaking: true,
      is_featured: idx === 0,
      status: 'published',
      display_order: idx + 1,
      seo_title: { fr: film.title, en: film.title },
      seo_description: { fr: film.synopsis, en: film.synopsis },
      seo_image_id: media.id,
      preview_token: '00000000-0000-0000-0000-000000000000',
      preview_expires_at: null,
      current_version: 1,
      published_at: NOW_ISO,
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
    };
    return { project, coverMedia: media };
  });

  const engagements: EngagementRow[] = s.timeline.map((item, idx) => ({
    id: `demo-engagement-${item.id}`,
    year_label: item.year,
    title: { fr: item.title, en: item.title },
    category: { fr: 'Communauté', en: 'Community' },
    organization: null,
    description: { fr: item.description, en: item.description },
    cover_media_id: null,
    linked_project_id: null,
    sort_order: idx + 1,
    status: 'published',
    is_demo: true,
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  }));

  const experiences: ExperienceRow[] = [
    {
      id: 'demo-exp-1',
      experience_type: 'professional',
      title: {
        fr: 'Créateur visuel indépendant & Réalisateur',
        en: 'Independent Visual Storyteller & Filmmaker',
      },
      organization: 'Studio Indépendant',
      location: 'Dakar, Sénégal',
      period_label: '2021–Présent',
      start_date: null,
      end_date: null,
      is_current: true,
      description: {
        fr: 'Direction artistique, photographie documentaire et réalisation de films à impact social.',
        en: 'Creative direction, documentary photography and social-impact filmmaking.',
      },
      sort_order: 1,
      status: 'published',
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
    },
    {
      id: 'demo-exp-2',
      experience_type: 'academic',
      title: {
        fr: 'Études en Multimédia & Communication Numérique',
        en: 'Studies in Multimedia & Digital Communication',
      },
      organization: 'Formation Supérieure',
      location: 'Sénégal',
      period_label: '2018–2022',
      start_date: null,
      end_date: null,
      is_current: false,
      description: {
        fr: 'Parcours académique croisant design graphique, narration multimédia et communication sociale.',
        en: 'Academic training combining graphic design, multimedia storytelling and social communication.',
      },
      sort_order: 2,
      status: 'published',
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
    },
  ];

  const collaborations: Array<{ collaboration: CollaborationRow; logoMedia: MediaRow | null }> = [
    {
      collaboration: {
        id: 'demo-collab-1',
        name: 'SeeSD',
        role_or_nature: {
          fr: 'Médiation scientifique & communication visuelle',
          en: 'Science mediation & visual communication',
        },
        category: 'Science & Éducation',
        year_label: '2021–2024',
        description: {
          fr: 'Campagnes visuelles, installations multimédias et récits documentaires autour des sciences.',
          en: 'Visual campaigns, multimedia installations and science-mediation storytelling.',
        },
        website_url: null,
        logo_media_id: null,
        is_featured: true,
        sort_order: 1,
        status: 'published',
        is_demo: true,
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
      logoMedia: null,
    },
    {
      collaboration: {
        id: 'demo-collab-2',
        name: 'Initiatives Communautaires Dakar',
        role_or_nature: {
          fr: 'Ateliers participatifs & documentaire',
          en: 'Participatory workshops & documentary',
        },
        category: 'Communauté',
        year_label: '2022–2023',
        description: {
          fr: 'Collaborations terrain dédiées à la transmission, à l’éducation et à la mémoire collective.',
          en: 'Field collaborations dedicated to education, youth and collective memory.',
        },
        website_url: null,
        logo_media_id: null,
        is_featured: true,
        sort_order: 2,
        status: 'published',
        is_demo: true,
        created_at: NOW_ISO,
        updated_at: NOW_ISO,
      },
      logoMedia: null,
    },
  ];

  const editions = s.portfolios.map((pf, idx) => {
    const lower = pf.title.toLowerCase();
    const edition_type = lower.includes('film')
      ? ('documentary_filmmaking' as const)
      : lower.includes('photo')
        ? ('photography' as const)
        : lower.includes('design')
          ? ('graphic_design' as const)
          : lower.includes('fellow')
            ? ('scholarships_fellowships' as const)
            : ('academic' as const);

    const edition: PortfolioEditionRow = {
      id: `demo-edition-${pf.id}`,
      title: { fr: pf.title, en: pf.title },
      slug: slugify(pf.title),
      edition_type,
      eyebrow: { fr: 'Édition Spéciale', en: 'Special Edition' },
      description: { fr: pf.description, en: pf.description },
      intro: { fr: pf.description, en: pf.description },
      cover_media_id: null,
      pdf_media_id: null,
      pdf_button_label: { fr: 'Télécharger le PDF', en: pf.btnLabel || 'Download PDF' },
      status: 'published',
      show_on_home: true,
      display_order: idx + 1,
      seo_title: { fr: pf.title, en: pf.title },
      seo_description: { fr: pf.description, en: pf.description },
      preview_token: '00000000-0000-0000-0000-000000000000',
      preview_expires_at: null,
      current_version: 1,
      published_at: NOW_ISO,
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
    };

    const pdfMedia: MediaRow | null =
      pf.pdfUrl && pf.pdfUrl !== '#'
        ? {
            id: `demo-pdf-${pf.id}`,
            bucket: 'portfolio-documents',
            storage_path: `demo/editions/${edition.slug}.pdf`,
            public_url: pf.pdfUrl,
            file_name: `${edition.slug}.pdf`,
            media_type: 'pdf',
            mime_type: 'application/pdf',
            file_size_bytes: null,
            width: null,
            height: null,
            folder: 'editions',
            alt_text: { fr: pf.title, en: pf.title },
            caption: { fr: '', en: '' },
            credits: null,
            is_external: true,
            is_demo: true,
            created_at: NOW_ISO,
            updated_at: NOW_ISO,
          }
        : null;

    return { edition, coverMedia: null, pdfMedia };
  });

  return {
    profile,
    heroImageUrl: s.hero.portrait,
    aboutImageUrl: s.about.portrait,
    contactImageUrl: s.contact.portrait,
    cvUrl: s.about.cvUrl,
    sectionHeaders: {
      workEyebrow: { fr: 'Travaux choisis', en: s.workEyebrow },
      workTitle: { fr: 'Projets & Récits', en: s.workTitle },
      photoEyebrow: { fr: 'Photographie', en: s.photoEyebrow },
      photoTitle: { fr: 'Séries Visuelles', en: s.photoTitle },
      photoIntro: {
        fr: 'Les photographies sont rassemblées en séries plutôt qu’en images isolées — chacune est un chapitre d’une histoire plus vaste de personnes, de lieux et de mémoire.',
        en: s.photoIntro,
      },
      filmEyebrow: { fr: 'Cinéma', en: s.filmEyebrow },
      filmTitle: { fr: 'Études de Cas Cinématographiques', en: s.filmTitle },
      commEyebrow: { fr: 'Communauté & Recherche', en: s.commEyebrow },
      commTitle: { fr: 'Engagement & Initiatives', en: s.commTitle },
      expEyebrow: { fr: 'Parcours', en: 'Background' },
      expTitle: { fr: 'Parcours Académique & Professionnel', en: 'Academic & Professional Timeline' },
      collabEyebrow: { fr: 'Collaborations', en: 'Collaborations' },
      collabTitle: { fr: 'Partenaires & Institutions', en: 'Partners & Institutions' },
      portEyebrow: { fr: 'Portfolios Spéciaux', en: s.portEyebrow },
      portTitle: { fr: 'Portfolios sur Mesure', en: s.portTitle },
      portIntro: {
        fr: 'Des sélections de portfolio préparées pour des opportunités précises — consultables en ligne ou téléchargeables en PDF.',
        en: s.portIntro,
      },
    },
    contactSettings: {
      eyebrow: { fr: s.contact.eyebrow, en: s.contact.eyebrow },
      title: { fr: 'Créons ensemble', en: s.contact.title },
      intro: {
        fr: 'Disponible pour des projets documentaires, de design et de commande. Écrivez-moi — je serai ravi de découvrir votre projet.',
        en: s.contact.intro,
      },
    },
    footerSettings: {
      name: { fr: s.footer.name, en: s.footer.name },
      note: { fr: s.footer.note, en: s.footer.note },
    },
    seoDefaults: {
      siteTitle: {
        fr: 'Mouhamed Lamine Gueye — Visual Storyteller',
        en: 'Mouhamed Lamine Gueye — Visual Storyteller',
      },
      siteDescription: {
        fr: 'Portfolio de Mouhamed Lamine Gueye, créateur visuel à Dakar : design graphique, photographie documentaire et cinéma.',
        en: 'Portfolio of Mouhamed Lamine Gueye, Dakar-based visual storyteller.',
      },
    },
    selectedProjects,
    photoSeries,
    films,
    engagements,
    experiences,
    collaborations,
    editions,
    source: 'fallback',
  };
}

export function getFallbackProjectDetail(slug: string): ProjectDetailData | null {
  const bundle = getFallbackPortfolioBundle();
  const all = [...bundle.selectedProjects, ...bundle.photoSeries, ...bundle.films];
  const found = all.find((item) => item.project.slug === slug);
  if (!found) return null;

  const categories: CategoryRow[] = [
    {
      id: `demo-cat-${found.project.primary_discipline}`,
      name: found.project.category_label,
      slug: found.project.primary_discipline,
      kind: 'discipline',
      description: { fr: '', en: '' },
      sort_order: 1,
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
    },
  ];

  const sections: Array<ProjectSectionRow & { media: MediaRow | null }> = [
    {
      id: `${found.project.id}-sec-1`,
      project_id: found.project.id,
      section_type: 'heading',
      title: { fr: 'Présentation', en: 'Overview' },
      sort_order: 1,
      is_visible: true,
      media_id: null,
      content: {
        eyebrow: found.project.category_label,
        heading: found.project.subtitle,
        level: 'h2',
      },
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
      media: null,
    },
    {
      id: `${found.project.id}-sec-2`,
      project_id: found.project.id,
      section_type: 'text',
      title: { fr: 'Note de projet', en: 'Project Note' },
      sort_order: 2,
      is_visible: true,
      media_id: null,
      content: {
        body: found.project.description,
        alignment: 'left',
      },
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
      media: null,
    },
  ];

  if (found.coverMedia) {
    sections.push({
      id: `${found.project.id}-sec-3`,
      project_id: found.project.id,
      section_type: 'full_width_media',
      title: { fr: 'Visuel principal', en: 'Featured Visual' },
      sort_order: 3,
      is_visible: true,
      media_id: found.coverMedia.id,
      content: {
        media_kind: 'image',
        caption: found.project.subtitle,
      },
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
      media: found.coverMedia,
    });
  }

  const mediaMap: Record<string, MediaRow> = {};
  if (found.coverMedia) {
    mediaMap[found.coverMedia.id] = found.coverMedia;
  }

  return {
    project: found.project,
    coverMedia: found.coverMedia,
    seoImage: found.coverMedia,
    categories,
    sections,
    mediaMap,
    relatedProjects: all.filter((p) => p.project.slug !== slug).slice(0, 2),
    isPreview: false,
  };
}

export function getFallbackEditionDetail(slug: string): EditionDetailData | null {
  const bundle = getFallbackPortfolioBundle();
  const found = bundle.editions.find((ed) => ed.edition.slug === slug);
  if (!found) return null;

  const allProjects = [...bundle.selectedProjects, ...bundle.photoSeries, ...bundle.films];
  const filtered =
    found.edition.edition_type === 'documentary_filmmaking'
      ? bundle.films
      : found.edition.edition_type === 'photography'
        ? bundle.photoSeries
        : bundle.selectedProjects.slice(0, 3);

  const chosen = filtered.length > 0 ? filtered : allProjects.slice(0, 3);

  const items = chosen.map((p, idx) => {
    const editionProject: EditionProjectRow = {
      id: `demo-ep-${found.edition.id}-${idx}`,
      edition_id: found.edition.id,
      project_id: p.project.id,
      sort_order: idx + 1,
      custom_title: null,
      custom_description: null,
      curator_note: null,
      is_demo: true,
      created_at: NOW_ISO,
      updated_at: NOW_ISO,
    };
    return {
      editionProject,
      project: p.project,
      coverMedia: p.coverMedia,
    };
  });

  return {
    edition: found.edition,
    coverMedia: found.coverMedia,
    pdfMedia: found.pdfMedia,
    items,
    isPreview: false,
  };
}
