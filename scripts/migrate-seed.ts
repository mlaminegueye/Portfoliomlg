/**
 * One-time / idempotent CLI seed & migration script for Supabase.
 *
 * Usage:
 *   npx tsx scripts/migrate-seed.ts --dry-run
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npx tsx scripts/migrate-seed.ts
 *
 * Security:
 *   Uses SUPABASE_SERVICE_ROLE_KEY strictly on the CLI (never in src/ frontend).
 */
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { defaultSiteContent } from '../src/data/defaultContent.ts';
import type { SiteContent } from '../src/types.ts';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildSeedPayload(source: SiteContent) {
  const mediaEntries: Array<{
    storage_path: string;
    public_url: string;
    file_name: string;
    folder: string;
    alt_text: { fr: string; en: string };
    credits: string;
  }> = [];

  const registerImage = (url: string, folder: string, name: string, altEn: string) => {
    const cleanName = `${slugify(name) || 'asset'}.jpg`;
    const storagePath = `demo/${folder}/${cleanName}`;
    if (!mediaEntries.some((m) => m.storage_path === storagePath)) {
      mediaEntries.push({
        storage_path: storagePath,
        public_url: url,
        file_name: cleanName,
        folder,
        alt_text: { fr: `${altEn} [DÉMO]`, en: `${altEn} [DEMO]` },
        credits: 'Pexels (Demo Placeholder)',
      });
    }
    return storagePath;
  };

  const heroPath = registerImage(source.hero.portrait, 'profile', 'hero-portrait', 'Hero portrait');
  const aboutPath = registerImage(source.about.portrait, 'profile', 'about-portrait', source.about.title);
  const contactPath = registerImage(source.contact.portrait, 'profile', 'contact-portrait', 'Contact portrait');

  const projects = [
    ...source.selectedProjects.map((p, idx) => ({
      slug: slugify(p.title),
      title: { fr: `${p.title} [DÉMO]`, en: `${p.title} [DEMO]` },
      subtitle: { fr: p.category, en: p.category },
      description: { fr: p.desc, en: p.desc },
      year: p.year,
      primary_discipline: p.category.toLowerCase().includes('multimedia')
        ? ('multimedia' as const)
        : p.category.toLowerCase().includes('communication')
          ? ('communication' as const)
          : p.category.toLowerCase().includes('campaign')
            ? ('graphic_design' as const)
            : ('photography' as const),
      category_label: { fr: p.category, en: p.category },
      mediaPath: registerImage(p.image, 'projects', p.title, p.title),
      layout_preset: 'standard' as const,
      show_in_selected_work: true,
      show_in_photography: false,
      show_in_filmmaking: false,
      is_featured: idx < 4,
      display_order: idx + 1,
      external_video_url: null as string | null,
      my_role: { fr: 'Direction visuelle', en: 'Visual Direction' },
    })),
    ...source.photoSeries.map((s, idx) => ({
      slug: `series-${slugify(s.title)}`,
      title: { fr: `${s.title} [DÉMO]`, en: `${s.title} [DEMO]` },
      subtitle: { fr: s.subtitle, en: s.subtitle },
      description: { fr: s.subtitle, en: s.subtitle },
      year: 'Ongoing',
      primary_discipline: 'photography' as const,
      category_label: { fr: 'Série Photo', en: 'Photo Series' },
      mediaPath: registerImage(s.image, 'photography', s.title, s.title),
      layout_preset: s.gridSpan?.includes('col-span-4')
        ? ('featured_wide' as const)
        : ('portrait' as const),
      show_in_selected_work: false,
      show_in_photography: true,
      show_in_filmmaking: false,
      is_featured: idx === 0,
      display_order: source.selectedProjects.length + idx + 1,
      external_video_url: null as string | null,
      my_role: { fr: 'Photographe', en: 'Photographer' },
    })),
    ...source.films.map((f, idx) => ({
      slug: `film-${slugify(f.title)}`,
      title: { fr: `${f.title} [DÉMO]`, en: `${f.title} [DEMO]` },
      subtitle: { fr: f.category, en: f.category },
      description: { fr: f.synopsis, en: f.synopsis },
      year: f.year,
      primary_discipline: 'filmmaking' as const,
      category_label: { fr: f.category, en: f.category },
      mediaPath: registerImage(f.image, 'films', f.title, f.title),
      layout_preset: 'landscape' as const,
      show_in_selected_work: false,
      show_in_photography: false,
      show_in_filmmaking: true,
      is_featured: idx === 0,
      display_order: source.selectedProjects.length + source.photoSeries.length + idx + 1,
      external_video_url: f.trailerUrl,
      my_role: { fr: f.role, en: f.role },
    })),
  ];

  const engagements = source.timeline.map((t, idx) => ({
    year_label: t.year,
    title: { fr: `${t.title} [DÉMO]`, en: `${t.title} [DEMO]` },
    category: { fr: 'Communauté', en: 'Community' },
    description: { fr: t.description, en: t.description },
    sort_order: idx + 1,
    status: 'published' as const,
    is_demo: true,
  }));

  const editions = source.portfolios.map((pf, idx) => {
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

    return {
      slug: slugify(pf.title),
      edition_type,
      title: { fr: `${pf.title} [DÉMO]`, en: `${pf.title} [DEMO]` },
      eyebrow: { fr: 'Édition Spéciale', en: 'Special Edition' },
      description: { fr: pf.description, en: pf.description },
      intro: { fr: pf.description, en: pf.description },
      pdf_button_label: { fr: 'Télécharger le PDF', en: pf.btnLabel || 'Download PDF' },
      status: 'published' as const,
      show_on_home: true,
      display_order: idx + 1,
      is_demo: true,
    };
  });

  return {
    mediaEntries,
    heroPath,
    aboutPath,
    contactPath,
    projects,
    engagements,
    editions,
  };
}

async function main() {
  const isDryRun = process.argv.includes('--dry-run');
  const payload = buildSeedPayload(defaultSiteContent);

  if (isDryRun) {
    console.log('--- DRY RUN: Supabase Demo Migration Summary ---');
    console.log(`Media assets (demo external): ${payload.mediaEntries.length}`);
    console.log(`Projects (work + photo + film): ${payload.projects.length}`);
    console.log(`Engagements (timeline): ${payload.engagements.length}`);
    console.log(`Portfolio editions: ${payload.editions.length}`);
    console.log('Slugs:', payload.projects.map((p) => p.slug));
    console.log('Edition slugs:', payload.editions.map((e) => e.slug));
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      'Erreur : SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis (utilisez --dry-run sans connexion).'
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Upsert media
  const mediaIdByPath = new Map<string, string>();
  for (const m of payload.mediaEntries) {
    const { data, error } = await supabase
      .from('media')
      .upsert(
        {
          bucket: 'portfolio-media',
          storage_path: m.storage_path,
          public_url: m.public_url,
          file_name: m.file_name,
          media_type: 'image',
          mime_type: 'image/jpeg',
          folder: m.folder,
          alt_text: m.alt_text,
          credits: m.credits,
          is_external: true,
          is_demo: true,
        },
        { onConflict: 'storage_path' }
      )
      .select('id, storage_path')
      .single();

    if (error) throw error;
    mediaIdByPath.set(data.storage_path, data.id);
  }

  // 2. Upsert primary profile
  const { error: profileError } = await supabase.from('profiles').upsert(
    {
      slug: 'primary',
      full_name: defaultSiteContent.about.title,
      logo_text: defaultSiteContent.logoText,
      location: 'Dakar, Sénégal',
      hero_eyebrow: { fr: defaultSiteContent.hero.eyebrow, en: defaultSiteContent.hero.eyebrow },
      hero_title: { fr: defaultSiteContent.hero.title, en: defaultSiteContent.hero.title },
      hero_subtitle: { fr: defaultSiteContent.hero.subtitle, en: defaultSiteContent.hero.subtitle },
      hero_cta_work: { fr: 'Voir les projets', en: defaultSiteContent.hero.ctaWork },
      hero_cta_about: { fr: 'À propos', en: defaultSiteContent.hero.ctaAbout },
      hero_cta_contact: { fr: 'Contact', en: defaultSiteContent.hero.ctaContact },
      about_eyebrow: { fr: defaultSiteContent.about.eyebrow, en: 'About' },
      short_bio: { fr: defaultSiteContent.about.bio, en: defaultSiteContent.about.bio },
      extended_bio_title: { fr: 'Biographie étendue', en: defaultSiteContent.about.extendedTitle },
      extended_bio: { fr: defaultSiteContent.about.extendedBio, en: defaultSiteContent.about.extendedBio },
      practice_title: { fr: 'Domaines de pratique', en: defaultSiteContent.about.practiceTitle },
      practice_areas: defaultSiteContent.practiceAreas.map((pa) => ({
        id: pa.id,
        number: pa.number,
        title: { fr: pa.title, en: pa.title },
        desc: { fr: pa.desc, en: pa.desc },
      })),
      cv_label: { fr: 'Télécharger le CV', en: defaultSiteContent.about.cvLabel },
      hero_media_id: mediaIdByPath.get(payload.heroPath) ?? null,
      about_media_id: mediaIdByPath.get(payload.aboutPath) ?? null,
      contact_media_id: mediaIdByPath.get(payload.contactPath) ?? null,
      email: defaultSiteContent.contact.email,
      social_links: {
        instagram: defaultSiteContent.contact.instagram,
        linkedin: defaultSiteContent.contact.linkedin,
        vimeo: defaultSiteContent.contact.vimeo,
      },
      status: 'published',
      is_demo: true,
    },
    { onConflict: 'slug' }
  );
  if (profileError) throw profileError;

  // 3. Upsert projects
  for (const proj of payload.projects) {
    const { mediaPath, ...rest } = proj;
    const { error } = await supabase.from('projects').upsert(
      {
        ...rest,
        cover_media_id: mediaIdByPath.get(mediaPath) ?? null,
        status: 'published',
        published_at: new Date().toISOString(),
        is_demo: true,
      },
      { onConflict: 'slug' }
    );
    if (error) throw error;
  }

  // 4. Insert engagements if table is empty for demo
  const { count: engCount } = await supabase
    .from('engagements')
    .select('id', { count: 'exact', head: true })
    .eq('is_demo', true);
  if (!engCount) {
    const { error } = await supabase.from('engagements').insert(payload.engagements);
    if (error) throw error;
  }

  // 5. Upsert editions
  for (const ed of payload.editions) {
    const { error } = await supabase.from('portfolio_editions').upsert(
      {
        ...ed,
        published_at: new Date().toISOString(),
      },
      { onConflict: 'slug' }
    );
    if (error) throw error;
  }

  console.log('Migration de démonstration terminée avec succès.');
}

main().catch((err) => {
  console.error('Échec de la migration :', err);
  process.exit(1);
});
