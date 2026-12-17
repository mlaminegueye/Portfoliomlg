-- ============================================================================
-- Seed Demo Data (Bilingual FR/EN, clearly identified with is_demo = true)
-- Safe & idempotent (uses ON CONFLICT DO NOTHING / DO UPDATE).
-- All existing Pexels URLs from defaultContent.ts are preserved.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. MEDIA ASSETS (Existing Pexels URLs preserved as external demo assets)
-- ----------------------------------------------------------------------------
insert into public.media (id, bucket, storage_path, public_url, file_name, media_type, mime_type, folder, alt_text, caption, credits, is_external, is_demo)
values
  ('a0000000-0000-0000-0000-000000000001', 'portfolio-media', 'demo/hero-portrait.jpg', 'https://images.pexels.com/photos/18267320/pexels-photo-18267320.jpeg?auto=compress&cs=tinysrgb&w=1920', 'hero-portrait.jpg', 'image', 'image/jpeg', 'profile', '{"fr":"Portrait principal — Mouhamed Lamine Gueye [DÉMO]","en":"Hero portrait — Mouhamed Lamine Gueye [DEMO]"}'::jsonb, '{"fr":"Visuel d''ouverture (donnée de démonstration)","en":"Opening visual (demo asset)"}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000002', 'portfolio-media', 'demo/about-portrait.jpg', 'https://images.pexels.com/photos/36514956/pexels-photo-36514956.jpeg?auto=compress&cs=tinysrgb&w=800', 'about-portrait.jpg', 'image', 'image/jpeg', 'profile', '{"fr":"Portrait À propos [DÉMO]","en":"About portrait [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000003', 'portfolio-media', 'demo/contact-portrait.jpg', 'https://images.pexels.com/photos/2505377/pexels-photo-2505377.jpeg?auto=compress&cs=tinysrgb&w=800', 'contact-portrait.jpg', 'image', 'image/jpeg', 'profile', '{"fr":"Portrait monochrome avec appareil photo [DÉMO]","en":"Monochrome portrait using a camera [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000004', 'portfolio-media', 'demo/project-njangaan.jpg', 'https://images.pexels.com/photos/32293359/pexels-photo-32293359.jpeg?auto=compress&cs=tinysrgb&w=800', 'project-njangaan.jpg', 'image', 'image/jpeg', 'projects', '{"fr":"Njàngaan, Kanam yu yees [DÉMO]","en":"Njàngaan, Kanam yu yees [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000005', 'portfolio-media', 'demo/project-ndongo.jpg', 'https://images.pexels.com/photos/30253027/pexels-photo-30253027.jpeg?auto=compress&cs=tinysrgb&w=800', 'project-ndongo.jpg', 'image', 'image/jpeg', 'projects', '{"fr":"Ndongo [DÉMO]","en":"Ndongo [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000006', 'portfolio-media', 'demo/project-mars-virtuel.jpg', 'https://images.pexels.com/photos/13136106/pexels-photo-13136106.jpeg?auto=compress&cs=tinysrgb&w=800', 'project-mars-virtuel.jpg', 'image', 'image/jpeg', 'projects', '{"fr":"Mars Virtuel [DÉMO]","en":"Mars Virtuel [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000007', 'portfolio-media', 'demo/project-seesd.jpg', 'https://images.pexels.com/photos/13080475/pexels-photo-13080475.jpeg?auto=compress&cs=tinysrgb&w=800', 'project-seesd.jpg', 'image', 'image/jpeg', 'projects', '{"fr":"SeeSD Communication [DÉMO]","en":"SeeSD Communication [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000008', 'portfolio-media', 'demo/project-mosquee.jpg', 'https://images.pexels.com/photos/33972547/pexels-photo-33972547.jpeg?auto=compress&cs=tinysrgb&w=800', 'project-mosquee.jpg', 'image', 'image/jpeg', 'projects', '{"fr":"Mosquée de la Divinité [DÉMO]","en":"Mosquée de la Divinité [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000009', 'portfolio-media', 'demo/project-daily-life.jpg', 'https://images.pexels.com/photos/28075371/pexels-photo-28075371.jpeg?auto=compress&cs=tinysrgb&w=800', 'project-daily-life.jpg', 'image', 'image/jpeg', 'projects', '{"fr":"Daily Life [DÉMO]","en":"Daily Life [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000010', 'portfolio-media', 'demo/photo-doc.jpg', 'https://images.pexels.com/photos/32968668/pexels-photo-32968668.jpeg?auto=compress&cs=tinysrgb&w=1280', 'photo-doc.jpg', 'image', 'image/jpeg', 'photography', '{"fr":"Photographie documentaire [DÉMO]","en":"Documentary Photography [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000011', 'portfolio-media', 'demo/photo-portraits.jpg', 'https://images.pexels.com/photos/10641808/pexels-photo-10641808.jpeg?auto=compress&cs=tinysrgb&w=800', 'photo-portraits.jpg', 'image', 'image/jpeg', 'photography', '{"fr":"Portraits [DÉMO]","en":"Portraits [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000012', 'portfolio-media', 'demo/photo-community.jpg', 'https://images.pexels.com/photos/27879059/pexels-photo-27879059.jpeg?auto=compress&cs=tinysrgb&w=800', 'photo-community.jpg', 'image', 'image/jpeg', 'photography', '{"fr":"Communauté & Culture [DÉMO]","en":"Community & Culture [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000013', 'portfolio-media', 'demo/photo-education.jpg', 'https://images.pexels.com/photos/34379886/pexels-photo-34379886.jpeg?auto=compress&cs=tinysrgb&w=800', 'photo-education.jpg', 'image', 'image/jpeg', 'photography', '{"fr":"Éducation & Jeunesse [DÉMO]","en":"Education & Youth [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000014', 'portfolio-media', 'demo/photo-personal.jpg', 'https://images.pexels.com/photos/36969840/pexels-photo-36969840.jpeg?auto=compress&cs=tinysrgb&w=800', 'photo-personal.jpg', 'image', 'image/jpeg', 'photography', '{"fr":"Projets personnels [DÉMO]","en":"Personal Projects [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000015', 'portfolio-media', 'demo/film-njangaan.jpg', 'https://images.pexels.com/photos/35670095/pexels-photo-35670095.jpeg?auto=compress&cs=tinysrgb&w=800', 'film-njangaan.jpg', 'image', 'image/jpeg', 'films', '{"fr":"Film Njàngaan [DÉMO]","en":"Njàngaan Film [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000016', 'portfolio-media', 'demo/film-ndongo.jpg', 'https://images.pexels.com/photos/31325259/pexels-photo-31325259.jpeg?auto=compress&cs=tinysrgb&w=800', 'film-ndongo.jpg', 'image', 'image/jpeg', 'films', '{"fr":"Film Ndongo [DÉMO]","en":"Ndongo Film [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true),
  ('a0000000-0000-0000-0000-000000000017', 'portfolio-media', 'demo/film-seesd.jpg', 'https://images.pexels.com/photos/8042458/pexels-photo-8042458.jpeg?auto=compress&cs=tinysrgb&w=800', 'film-seesd.jpg', 'image', 'image/jpeg', 'films', '{"fr":"Film SeeSD Stories [DÉMO]","en":"SeeSD Stories Film [DEMO]"}'::jsonb, '{"fr":"","en":""}'::jsonb, 'Pexels (Demo Placeholder)', true, true)
on conflict (storage_path) do nothing;

-- ----------------------------------------------------------------------------
-- 2. PROFILE (Mouhamed Lamine Gueye)
-- ----------------------------------------------------------------------------
insert into public.profiles (
  slug, full_name, logo_text, location,
  tagline, hero_eyebrow, hero_title, hero_subtitle,
  hero_cta_work, hero_cta_about, hero_cta_contact,
  about_eyebrow, short_bio, extended_bio_title, extended_bio,
  practice_title, practice_areas, cv_label,
  hero_media_id, about_media_id, contact_media_id,
  email, social_links, status, is_demo
) values (
  'primary',
  'Mouhamed Lamine Gueye',
  'M. L. Gueye',
  'Dakar, Sénégal',
  '{"fr":"Visual Storyteller","en":"Visual Storyteller"}'::jsonb,
  '{"fr":"Dakar, Sénégal · Visual Storyteller","en":"Dakar, Sénégal · Visual Storyteller"}'::jsonb,
  '{"fr":"Narration visuelle, design & pratique documentaire","en":"Visual Storytelling, Design & Documentary Practice"}'::jsonb,
  '{"fr":"Je crée des expériences visuelles qui relient communautés, culture, éducation et récits africains contemporains.","en":"I create visual experiences that connect communities, culture, education, and contemporary African narratives."}'::jsonb,
  '{"fr":"Voir les projets","en":"View Projects"}'::jsonb,
  '{"fr":"À propos","en":"About"}'::jsonb,
  '{"fr":"Contact","en":"Contact"}'::jsonb,
  '{"fr":"À propos","en":"About"}'::jsonb,
  '{"fr":"Mouhamed Lamine Gueye est un créateur visuel pluridisciplinaire basé à Dakar, au Sénégal. Sa pratique associe design graphique, photographie, réalisation cinématographique et communication créative pour documenter les personnes, les communautés et les transformations sociales.","en":"Mouhamed Lamine Gueye is a multidisciplinary visual creator based in Dakar, Senegal. His practice combines graphic design, photography, filmmaking, and creative communication to document people, communities, and social transformations."}'::jsonb,
  '{"fr":"Biographie étendue","en":"Extended Biography"}'::jsonb,
  '{"fr":"Attiré par les images dès son plus jeune âge, Mouhamed pratique la photographie depuis 2013, construisant progressivement un parcours en design graphique avant de poursuivre des études en multimédia et communication numérique. Son travail est ancré dans l''engagement communautaire et un profond intérêt pour la pratique documentaire — raconter des histoires africaines contemporaines à la croisée de la mémoire, de l''éducation, de la culture et de la transformation numérique.","en":"Drawn to images from an early age, Mouhamed has been practising photography since 2013, gradually building a background in graphic design and later pursuing studies in multimedia and digital communication. His work is rooted in community engagement and a deep interest in documentary practice — telling contemporary African stories at the intersection of memory, education, culture, and digital transformation."}'::jsonb,
  '{"fr":"Domaines de pratique","en":"Areas of Practice"}'::jsonb,
  '[
    {"id":"1","number":"01","title":{"fr":"Design graphique","en":"Graphic Design"},"desc":{"fr":"Systèmes de marque, mises en page éditoriales et identités visuelles.","en":"Brand systems, editorial layouts and visual identities."}},
    {"id":"2","number":"02","title":{"fr":"Photographie","en":"Photography"},"desc":{"fr":"Documentaire, portraits et séries ancrées dans les communautés.","en":"Documentary, portraits and community-driven series."}},
    {"id":"3","number":"03","title":{"fr":"Réalisation / Cinéma","en":"Filmmaking"},"desc":{"fr":"Documentaires, courts-métrages et films à impact social.","en":"Documentaries, short films and social-impact pieces."}},
    {"id":"4","number":"04","title":{"fr":"Communication visuelle","en":"Visual Communication"},"desc":{"fr":"Campagnes et messages porteurs de sens pour les communautés.","en":"Campaigns and messaging for causes and communities."}},
    {"id":"5","number":"05","title":{"fr":"Direction artistique","en":"Creative Direction"},"desc":{"fr":"Orientation du concept, du ton et de la cohérence visuelle multi-supports.","en":"Guiding concept, tone and visual coherence across media."}},
    {"id":"6","number":"06","title":{"fr":"Projets communautaires","en":"Community Projects"},"desc":{"fr":"Ateliers, médiation scientifique et initiatives culturelles.","en":"Workshops, mediation and cultural initiatives."}}
  ]'::jsonb,
  '{"fr":"Télécharger le CV","en":"Download CV"}'::jsonb,
  'a0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000002',
  'a0000000-0000-0000-0000-000000000003',
  'hello@mlgueye.com',
  '{"instagram":"https://instagram.com","linkedin":"https://linkedin.com","vimeo":"https://vimeo.com"}'::jsonb,
  'published',
  true
)
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- 3. CATEGORIES
-- ----------------------------------------------------------------------------
insert into public.categories (id, slug, kind, name, description, sort_order, is_demo)
values
  ('b0000000-0000-0000-0000-000000000001', 'graphic-design', 'discipline', '{"fr":"Design graphique","en":"Graphic Design"}'::jsonb, '{"fr":"Identités visuelles, édition et design de marque.","en":"Visual identities, editorial and brand systems."}'::jsonb, 1, true),
  ('b0000000-0000-0000-0000-000000000002', 'photography', 'discipline', '{"fr":"Photographie","en":"Photography"}'::jsonb, '{"fr":"Séries documentaires et portraits.","en":"Documentary series and portraiture."}'::jsonb, 2, true),
  ('b0000000-0000-0000-0000-000000000003', 'filmmaking', 'discipline', '{"fr":"Cinéma & Documentaire","en":"Filmmaking"}'::jsonb, '{"fr":"Documentaires, courts-métrages et récits à impact.","en":"Documentaries, short films and impact storytelling."}'::jsonb, 3, true),
  ('b0000000-0000-0000-0000-000000000004', 'visual-communication', 'discipline', '{"fr":"Communication visuelle","en":"Visual Communication"}'::jsonb, '{"fr":"Campagnes, médiation scientifique et sensibilisation.","en":"Campaigns, science mediation and advocacy."}'::jsonb, 4, true),
  ('b0000000-0000-0000-0000-000000000005', 'multimedia', 'discipline', '{"fr":"Multimédia & Numérique","en":"Multimedia & Digital"}'::jsonb, '{"fr":"Installations immersives et narration interactive.","en":"Immersive installations and digital narratives."}'::jsonb, 5, true),
  ('b0000000-0000-0000-0000-000000000006', 'education-community', 'topic', '{"fr":"Éducation & Communauté","en":"Education & Community"}'::jsonb, '{"fr":"Initiatives éducatives et dynamiques communautaires.","en":"Educational initiatives and community life."}'::jsonb, 6, true)
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- 4. PROJECTS (Demo Seed from defaultContent.ts)
-- ----------------------------------------------------------------------------
insert into public.projects (
  id, slug, title, subtitle, description, year, primary_discipline, category_label,
  client_or_organization, my_role, collaborators, cover_media_id, external_video_url,
  layout_preset, show_in_selected_work, show_in_photography, show_in_filmmaking,
  is_featured, status, display_order, seo_title, seo_description, published_at, is_demo
) values
  (
    'c0000000-0000-0000-0000-000000000001',
    'njangaan-kanam-yu-yees',
    '{"fr":"Njàngaan, Kanam yu yees [DÉMO]","en":"Njàngaan, Kanam yu yees [DEMO]"}'::jsonb,
    '{"fr":"Exploration visuelle de l''apprentissage au Sénégal","en":"Visual exploration of learning in Senegal"}'::jsonb,
    '{"fr":"Une exploration visuelle de l''apprentissage et des nouvelles perspectives au sein des communautés sénégalaises.","en":"A visual exploration of learning and new perspectives within Senegalese communities."}'::jsonb,
    '2023', 'photography',
    '{"fr":"Documentaire · Éducation","en":"Documentary · Education"}'::jsonb,
    'Programme Communautaire Sénégal',
    '{"fr":"Photographe & Direction visuelle","en":"Photographer & Visual Direction"}'::jsonb,
    '[{"name":"Collectif Éducation Dakar","role":"Partenaire terrain"}]'::jsonb,
    'a0000000-0000-0000-0000-000000000004', null,
    'standard', true, false, false, true, 'published', 1,
    '{"fr":"Njàngaan, Kanam yu yees — Mouhamed Lamine Gueye","en":"Njàngaan, Kanam yu yees — Mouhamed Lamine Gueye"}'::jsonb,
    '{"fr":"Exploration visuelle autour de l''éducation au Sénégal.","en":"Visual exploration of learning and new perspectives within Senegalese communities."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000002',
    'ndongo',
    '{"fr":"Ndongo [DÉMO]","en":"Ndongo [DEMO]"}'::jsonb,
    '{"fr":"Série de portraits dans les rues de Dakar","en":"Portrait series through the streets of Dakar"}'::jsonb,
    '{"fr":"Une série de portraits intimes suivant un jeune homme à travers les rues de Dakar.","en":"An intimate portrait series following a young man through the streets of Dakar."}'::jsonb,
    '2022', 'photography',
    '{"fr":"Portrait · Documentaire","en":"Portrait · Documentary"}'::jsonb,
    'Projet indépendant',
    '{"fr":"Photographe","en":"Photographer"}'::jsonb,
    '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000005', null,
    'standard', true, false, false, true, 'published', 2,
    '{"fr":"Ndongo — Série Portrait","en":"Ndongo — Portrait Series"}'::jsonb,
    '{"fr":"Portraits intimes à Dakar.","en":"An intimate portrait series following a young man through the streets of Dakar."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000003',
    'mars-virtuel',
    '{"fr":"Mars Virtuel [DÉMO]","en":"Mars Virtuel [DEMO]"}'::jsonb,
    '{"fr":"Expérience multimédia immersive","en":"Immersive multimedia experience"}'::jsonb,
    '{"fr":"Une expérience multimédia immersive mêlant projection, son et narration numérique.","en":"An immersive multimedia experience blending projection, sound and digital narrative."}'::jsonb,
    '2024', 'multimedia',
    '{"fr":"Multimédia · Numérique","en":"Multimedia · Digital"}'::jsonb,
    'SeeSD / Médiation Scientifique',
    '{"fr":"Direction artistique & Multimédia","en":"Creative Direction & Multimedia"}'::jsonb,
    '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000006', null,
    'standard', true, false, false, true, 'published', 3,
    '{"fr":"Mars Virtuel — Expérience Multimédia","en":"Mars Virtuel — Multimedia Experience"}'::jsonb,
    '{"fr":"Projection, son et narration numérique.","en":"An immersive multimedia experience blending projection, sound and digital narrative."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000004',
    'seesd-communication',
    '{"fr":"SeeSD Communication [DÉMO]","en":"SeeSD Communication [DEMO]"}'::jsonb,
    '{"fr":"Médiation scientifique et engagement public","en":"Science mediation & public engagement"}'::jsonb,
    '{"fr":"Projets de médiation scientifique et de communication conçus pour l''engagement du public.","en":"Science-mediation and communication projects designed for public engagement."}'::jsonb,
    '2021–2023', 'communication',
    '{"fr":"Campagne · Communication","en":"Campaign · Communication"}'::jsonb,
    'SeeSD',
    '{"fr":"Designer graphique & Stratège visuel","en":"Graphic Designer & Visual Strategist"}'::jsonb,
    '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000007', null,
    'standard', true, false, false, true, 'published', 4,
    '{"fr":"SeeSD Communication","en":"SeeSD Communication"}'::jsonb,
    '{"fr":"Communication et médiation scientifique.","en":"Science-mediation and communication projects designed for public engagement."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000005',
    'mosquee-de-la-divinite',
    '{"fr":"Mosquée de la Divinité [DÉMO]","en":"Mosquée de la Divinité [DEMO]"}'::jsonb,
    '{"fr":"Campagne visuelle autour d''un repère emblématique de Dakar","en":"Visual campaign documenting a Dakar landmark"}'::jsonb,
    '{"fr":"Campagnes visuelles documentant un haut lieu de foi et de vie communautaire à Dakar.","en":"Visual campaigns documenting a landmark of faith and community life in Dakar."}'::jsonb,
    '2022', 'graphic_design',
    '{"fr":"Campagne Visuelle","en":"Visual Campaign"}'::jsonb,
    'Communauté de Ouakam',
    '{"fr":"Direction artistique & Photographie","en":"Creative Direction & Photography"}'::jsonb,
    '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000008', null,
    'standard', true, false, false, false, 'published', 5,
    '{"fr":"Mosquée de la Divinité","en":"Mosquée de la Divinité"}'::jsonb,
    '{"fr":"Campagne visuelle et vie communautaire à Dakar.","en":"Visual campaigns documenting a landmark of faith and community life in Dakar."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000006',
    'daily-life',
    '{"fr":"Daily Life [DÉMO]","en":"Daily Life [DEMO]"}'::jsonb,
    '{"fr":"Chronique documentaire urbaine continue","en":"Ongoing urban documentary chronicle"}'::jsonb,
    '{"fr":"Travail documentaire et photographique continu capturant la vie quotidienne à travers la ville.","en":"Ongoing documentary and photography work capturing everyday life across the city."}'::jsonb,
    'Ongoing', 'photography',
    '{"fr":"Documentaire · Photographie","en":"Documentary · Photography"}'::jsonb,
    'Série personnelle',
    '{"fr":"Photographe documentaire","en":"Documentary Photographer"}'::jsonb,
    '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000009', null,
    'standard', true, false, false, false, 'published', 6,
    '{"fr":"Daily Life — Photographie Documentaire","en":"Daily Life — Documentary Photography"}'::jsonb,
    '{"fr":"Capturer le quotidien urbain à Dakar.","en":"Ongoing documentary and photography work capturing everyday life across the city."}'::jsonb,
    now(), true
  ),
  -- Photography Series (5 series)
  (
    'c0000000-0000-0000-0000-000000000007',
    'series-documentary-photography',
    '{"fr":"Photographie Documentaire [DÉMO]","en":"Documentary Photography [DEMO]"}'::jsonb,
    '{"fr":"Vie de rue et rythmes quotidiens à travers le Sénégal.","en":"Street life and daily rhythms across Senegal."}'::jsonb,
    '{"fr":"Série au long cours explorant les rues, les marchés et les espaces partagés au Sénégal.","en":"Long-form series exploring street life and daily rhythms across Senegal."}'::jsonb,
    'Ongoing', 'photography',
    '{"fr":"Série Photo · Documentaire","en":"Photo Series · Documentary"}'::jsonb,
    null, '{"fr":"Photographe","en":"Photographer"}'::jsonb, '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000010', null,
    'featured_wide', false, true, false, true, 'published', 7,
    '{"fr":"Photographie Documentaire","en":"Documentary Photography"}'::jsonb,
    '{"fr":"Vie de rue et rythmes quotidiens à travers le Sénégal.","en":"Street life and daily rhythms across Senegal."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000008',
    'series-portraits',
    '{"fr":"Portraits [DÉMO]","en":"Portraits [DEMO]"}'::jsonb,
    '{"fr":"Visages, présence et intimité silencieuse.","en":"Faces, presence and quiet intimacy."}'::jsonb,
    '{"fr":"Portraits documentaires mettant en lumière la dignité et la présence singulière de chaque sujet.","en":"Faces, presence and quiet intimacy."}'::jsonb,
    'Ongoing', 'photography',
    '{"fr":"Série Photo · Portraits","en":"Photo Series · Portraits"}'::jsonb,
    null, '{"fr":"Photographe","en":"Photographer"}'::jsonb, '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000011', null,
    'portrait', false, true, false, false, 'published', 8,
    '{"fr":"Portraits — Série Photographique","en":"Portraits — Photo Series"}'::jsonb,
    '{"fr":"Visages, présence et intimité silencieuse.","en":"Faces, presence and quiet intimacy."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000009',
    'series-community-culture',
    '{"fr":"Communauté & Culture [DÉMO]","en":"Community & Culture [DEMO]"}'::jsonb,
    '{"fr":"Célébrations, rituels et vie collective.","en":"Celebration, ritual and collective life."}'::jsonb,
    '{"fr":"Regards sur les rituels culturels, célébrations et espaces de solidarité collective.","en":"Celebration, ritual and collective life."}'::jsonb,
    'Ongoing', 'photography',
    '{"fr":"Série Photo · Culture","en":"Photo Series · Culture"}'::jsonb,
    null, '{"fr":"Photographe","en":"Photographer"}'::jsonb, '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000012', null,
    'portrait', false, true, false, false, 'published', 9,
    '{"fr":"Communauté & Culture","en":"Community & Culture"}'::jsonb,
    '{"fr":"Célébrations, rituels et vie collective.","en":"Celebration, ritual and collective life."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000010',
    'series-education-youth',
    '{"fr":"Éducation & Jeunesse [DÉMO]","en":"Education & Youth [DEMO]"}'::jsonb,
    '{"fr":"Apprentissage, curiosité et nouvelle génération.","en":"Learning, curiosity and the next generation."}'::jsonb,
    '{"fr":"Documentation des espaces éducatifs et de la créativité des jeunes générations.","en":"Learning, curiosity and the next generation."}'::jsonb,
    'Ongoing', 'photography',
    '{"fr":"Série Photo · Éducation","en":"Photo Series · Education"}'::jsonb,
    null, '{"fr":"Photographe","en":"Photographer"}'::jsonb, '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000013', null,
    'portrait', false, true, false, false, 'published', 10,
    '{"fr":"Éducation & Jeunesse","en":"Education & Youth"}'::jsonb,
    '{"fr":"Apprentissage, curiosité et nouvelle génération.","en":"Learning, curiosity and the next generation."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000011',
    'series-personal-projects',
    '{"fr":"Projets Personnels [DÉMO]","en":"Personal Projects [DEMO]"}'::jsonb,
    '{"fr":"Lumière, ombre et expérimentations silencieuses.","en":"Light, shadow and quiet experiments."}'::jsonb,
    '{"fr":"Recherches plastiques autour de la lumière, de l''ombre et des formes contemporaines.","en":"Light, shadow and quiet experiments."}'::jsonb,
    'Ongoing', 'photography',
    '{"fr":"Série Photo · Expérimental","en":"Photo Series · Experimental"}'::jsonb,
    null, '{"fr":"Photographe","en":"Photographer"}'::jsonb, '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000014', null,
    'portrait', false, true, false, false, 'published', 11,
    '{"fr":"Projets Personnels","en":"Personal Projects"}'::jsonb,
    '{"fr":"Lumière, ombre et expérimentations silencieuses.","en":"Light, shadow and quiet experiments."}'::jsonb,
    now(), true
  ),
  -- Filmmaking (3 films)
  (
    'c0000000-0000-0000-0000-000000000012',
    'film-njangaan',
    '{"fr":"Njàngaan (Film) [DÉMO]","en":"Njàngaan (Film) [DEMO]"}'::jsonb,
    '{"fr":"Documentaire sur l''éducation au Sénégal","en":"Documentary on education in contemporary Senegal"}'::jsonb,
    '{"fr":"Un documentaire retraçant les parcours de jeunes apprenants et la transformation de l''éducation dans le Sénégal contemporain.","en":"A documentary tracing the paths of young learners and the transformation of education in contemporary Senegal."}'::jsonb,
    '2023', 'filmmaking',
    '{"fr":"Documentaire","en":"Documentary"}'::jsonb,
    null, '{"fr":"Réalisateur / Directeur photo","en":"Director / DP"}'::jsonb, '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000015', 'https://vimeo.com',
    'landscape', false, false, true, true, 'published', 12,
    '{"fr":"Njàngaan — Film Documentaire","en":"Njàngaan — Documentary Film"}'::jsonb,
    '{"fr":"Documentaire sur les parcours d''apprentissage au Sénégal.","en":"A documentary tracing the paths of young learners in contemporary Senegal."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000013',
    'film-ndongo',
    '{"fr":"Ndongo (Court-métrage) [DÉMO]","en":"Ndongo (Short Film) [DEMO]"}'::jsonb,
    '{"fr":"Identité, mémoire et appartenance urbaine","en":"Identity, memory and belonging within the city"}'::jsonb,
    '{"fr":"Un court-métrage suivant un jeune homme entre identité, mémoire et appartenance au cœur de la ville.","en":"A short film following a young man navigating identity, memory and belonging within the city."}'::jsonb,
    '2022', 'filmmaking',
    '{"fr":"Court-métrage","en":"Short Film"}'::jsonb,
    null, '{"fr":"Réalisateur","en":"Director"}'::jsonb, '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000016', 'https://vimeo.com',
    'landscape', false, false, true, false, 'published', 13,
    '{"fr":"Ndongo — Court-métrage","en":"Ndongo — Short Film"}'::jsonb,
    '{"fr":"Un court-métrage entre identité, mémoire et ville.","en":"A short film following a young man navigating identity, memory and belonging."}'::jsonb,
    now(), true
  ),
  (
    'c0000000-0000-0000-0000-000000000014',
    'film-seesd-stories',
    '{"fr":"SeeSD Stories [DÉMO]","en":"SeeSD Stories [DEMO]"}'::jsonb,
    '{"fr":"Film à impact social & médiation scientifique","en":"Social-impact film & science mediation"}'::jsonb,
    '{"fr":"Un film à impact social amplifiant les initiatives de médiation scientifique et d''engagement communautaire.","en":"A social-impact piece amplifying science mediation and community engagement initiatives."}'::jsonb,
    '2023', 'filmmaking',
    '{"fr":"Film à impact social","en":"Social Impact Film"}'::jsonb,
    'SeeSD', '{"fr":"Réalisateur / Monteur","en":"Director / Editor"}'::jsonb, '[]'::jsonb,
    'a0000000-0000-0000-0000-000000000017', 'https://vimeo.com',
    'landscape', false, false, true, false, 'published', 14,
    '{"fr":"SeeSD Stories — Film à impact social","en":"SeeSD Stories — Social Impact Film"}'::jsonb,
    '{"fr":"Amplifier la médiation scientifique par le cinéma.","en":"A social-impact piece amplifying science mediation and community engagement."}'::jsonb,
    now(), true
  )
on conflict (slug) do nothing;

-- Sample modular sections on the flagship demo project (all 10 types showcased safely)
insert into public.project_sections (project_id, section_type, title, sort_order, is_visible, media_id, content, is_demo)
values
  (
    'c0000000-0000-0000-0000-000000000001',
    'heading',
    '{"fr":"Contexte & Intention [DÉMO]","en":"Context & Intention [DEMO]"}'::jsonb,
    1, true, null,
    '{"eyebrow":{"fr":"Chapitre 01","en":"Chapter 01"},"heading":{"fr":"Documenter les nouveaux visages de l''apprentissage","en":"Documenting new perspectives in learning"},"level":"h2"}'::jsonb,
    true
  ),
  (
    'c0000000-0000-0000-0000-000000000001',
    'text',
    '{"fr":"Note d''intention","en":"Artist Statement"}'::jsonb,
    2, true, null,
    '{"body":{"fr":"Ce projet de démonstration illustre la structure modulaire d''une page projet. Vous pouvez réordonner, masquer ou ajouter des sections librement depuis l''éditeur /admin.","en":"This demo case study illustrates the modular section architecture. You can reorder, hide, or add new blocks directly from the /admin Project Page Builder."}}'::jsonb,
    true
  ),
  (
    'c0000000-0000-0000-0000-000000000001',
    'quote',
    '{"fr":"Citation","en":"Quote"}'::jsonb,
    3, true, null,
    '{"quote":{"fr":"Raconter nos communautés par l''image, c''est préserver la mémoire vivante de nos transformations.","en":"Storytelling rooted in communities preserves the living memory of our transformations."},"author":"Mouhamed Lamine Gueye","role":{"fr":"Note de démarche","en":"Practice note"}}'::jsonb,
    true
  ),
  (
    'c0000000-0000-0000-0000-000000000001',
    'statistics',
    '{"fr":"Repères clés","en":"Key Figures"}'::jsonb,
    4, true, null,
    '{"items":[{"value":"2023","label":{"fr":"Année de réalisation","en":"Year produced"}},{"value":"12+","label":{"fr":"Communautés rencontrées","en":"Communities met"}},{"value":"Dakar","label":{"fr":"Territoire d''ancrage","en":"Primary location"}}]}'::jsonb,
    true
  )
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- 5. ENGAGEMENTS (Community & Research Timeline from defaultContent.ts)
-- ----------------------------------------------------------------------------
insert into public.engagements (id, year_label, title, category, organization, description, sort_order, status, is_demo)
values
  ('d0000000-0000-0000-0000-000000000001', '2024', '{"fr":"Projets de médiation scientifique [DÉMO]","en":"Science Mediation Projects [DEMO]"}'::jsonb, '{"fr":"Médiation scientifique","en":"Science Mediation"}'::jsonb, 'SeeSD', '{"fr":"Traduire la recherche et les savoirs en expériences visuelles et multimédias accessibles.","en":"Translating research and knowledge into accessible visual and multimedia experiences."}'::jsonb, 1, 'published', true),
  ('d0000000-0000-0000-0000-000000000002', '2023', '{"fr":"Initiatives éducatives [DÉMO]","en":"Educational Initiatives [DEMO]"}'::jsonb, '{"fr":"Éducation","en":"Education"}'::jsonb, null, '{"fr":"Programmes accompagnant l''apprentissage des jeunes grâce aux images, à la narration et aux outils créatifs.","en":"Programmes supporting youth learning through images, storytelling and creative tools."}'::jsonb, 2, 'published', true),
  ('d0000000-0000-0000-0000-000000000003', '2022', '{"fr":"Ateliers [DÉMO]","en":"Workshops [DEMO]"}'::jsonb, '{"fr":"Atelier","en":"Workshop"}'::jsonb, null, '{"fr":"Ateliers pratiques de photographie et de design avec les communautés locales et les étudiants.","en":"Hands-on photography and design workshops with local communities and students."}'::jsonb, 3, 'published', true),
  ('d0000000-0000-0000-0000-000000000004', '2021', '{"fr":"Projets culturels [DÉMO]","en":"Cultural Projects [DEMO]"}'::jsonb, '{"fr":"Culture","en":"Culture"}'::jsonb, null, '{"fr":"Collaborations célébrant le patrimoine, la mémoire et la culture africaine contemporaine.","en":"Collaborations celebrating heritage, memory and contemporary African culture."}'::jsonb, 4, 'published', true)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 6. EXPERIENCES (Academic & Professional Timeline Demo)
-- ----------------------------------------------------------------------------
insert into public.experiences (id, experience_type, title, organization, location, period_label, description, sort_order, status, is_demo)
values
  ('e0000000-0000-0000-0000-000000000001', 'professional', '{"fr":"Créateur visuel indépendant & Réalisateur [DÉMO]","en":"Independent Visual Storyteller & Filmmaker [DEMO]"}'::jsonb, 'Studio Indépendant', 'Dakar, Sénégal', '2021–Présent', '{"fr":"Direction artistique, photographie documentaire et réalisation de films à impact social.","en":"Creative direction, documentary photography and social-impact filmmaking."}'::jsonb, 1, 'published', true),
  ('e0000000-0000-0000-0000-000000000002', 'academic', '{"fr":"Études en Multimédia & Communication Numérique [DÉMO]","en":"Studies in Multimedia & Digital Communication [DEMO]"}'::jsonb, 'Formation Supérieure', 'Sénégal', '2018–2022', '{"fr":"Parcours académique croisant design graphique, narration multimédia et communication sociale.","en":"Academic training combining graphic design, multimedia storytelling and social communication."}'::jsonb, 2, 'published', true),
  ('e0000000-0000-0000-0000-000000000003', 'professional', '{"fr":"Pratique photographique & Design graphique [DÉMO]","en":"Photography & Graphic Design Practice [DEMO]"}'::jsonb, 'Pratique indépendante', 'Dakar, Sénégal', '2013–2020', '{"fr":"Débuts en photographie documentaire et construction d''une expertise en identité visuelle.","en":"Early documentary photography practice and foundational work in graphic identity."}'::jsonb, 3, 'published', true)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 7. COLLABORATIONS (Demo Partners)
-- ----------------------------------------------------------------------------
insert into public.collaborations (id, name, role_or_nature, category, year_label, description, is_featured, sort_order, status, is_demo)
values
  ('f0000000-0000-0000-0000-000000000001', 'SeeSD [DÉMO]', '{"fr":"Médiation scientifique & communication visuelle","en":"Science mediation & visual communication"}'::jsonb, 'Science & Éducation', '2021–2024', '{"fr":"Conception de campagnes visuelles, installations multimédias et films de médiation.","en":"Design of visual campaigns, multimedia installations and mediation films."}'::jsonb, true, 1, 'published', true),
  ('f0000000-0000-0000-0000-000000000002', 'Initiatives Communautaires Dakar [DÉMO]', '{"fr":"Ateliers participatifs & documentaire","en":"Participatory workshops & documentary"}'::jsonb, 'Communauté', '2022–2023', '{"fr":"Collaboration terrain autour de l''éducation et de la mémoire collective.","en":"Field collaboration focused on education and collective memory."}'::jsonb, true, 2, 'published', true)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 8. PORTFOLIO EDITIONS (5 Tailored Portfolios from defaultContent.ts)
-- ----------------------------------------------------------------------------
insert into public.portfolio_editions (
  id, slug, edition_type, title, eyebrow, description, intro,
  pdf_button_label, status, show_on_home, display_order, published_at, is_demo
) values
  ('10000000-0000-0000-0000-000000000001', 'masters-applications', 'academic', '{"fr":"Candidatures Master [DÉMO]","en":"Master''s Applications [DEMO]"}'::jsonb, '{"fr":"Édition Académique","en":"Academic Edition"}'::jsonb, '{"fr":"Une sélection ciblée préparée pour les candidatures en programmes de Master.","en":"A focused selection tailored for graduate programme applications."}'::jsonb, '{"fr":"Cette sélection rassemble des travaux de recherche visuelle, design et narration documentaire destinés aux jurys universitaires.","en":"This curated selection gathers visual research, design and documentary storytelling prepared for graduate admissions committees."}'::jsonb, '{"fr":"Télécharger le PDF","en":"Download PDF"}'::jsonb, 'published', true, 1, now(), true),
  ('10000000-0000-0000-0000-000000000002', 'film-school-applications', 'documentary_filmmaking', '{"fr":"Écoles de Cinéma [DÉMO]","en":"Film School Applications [DEMO]"}'::jsonb, '{"fr":"Édition Cinéma Documentaire","en":"Documentary Filmmaking Edition"}'::jsonb, '{"fr":"Études de cas cinématographiques et photogrammes sélectionnés pour les écoles de cinéma.","en":"Cinematic case studies and stills curated for film school review."}'::jsonb, '{"fr":"Sélection axée sur la réalisation documentaire, le cadrage et l''approche sensible des récits filmiques.","en":"A selection focused on documentary direction, cinematography and narrative craft."}'::jsonb, '{"fr":"Télécharger le PDF","en":"Download PDF"}'::jsonb, 'published', true, 2, now(), true),
  ('10000000-0000-0000-0000-000000000003', 'photography-grants', 'photography', '{"fr":"Bourses de Photographie [DÉMO]","en":"Photography Grants [DEMO]"}'::jsonb, '{"fr":"Édition Photographie","en":"Photography Edition"}'::jsonb, '{"fr":"Séries documentaires et essais photographiques réunis pour les jurys de bourses.","en":"Documentary series and photo essays assembled for grant panels."}'::jsonb, '{"fr":"Portfolio photographique dédié aux candidatures de bourses et prix documentaires.","en":"Photographic portfolio dedicated to documentary grant panels and awards."}'::jsonb, '{"fr":"Télécharger le PDF","en":"Download PDF"}'::jsonb, 'published', true, 3, now(), true),
  ('10000000-0000-0000-0000-000000000004', 'fellowships', 'scholarships_fellowships', '{"fr":"Bourses & Fellowships [DÉMO]","en":"Fellowships [DEMO]"}'::jsonb, '{"fr":"Édition Fellowships","en":"Fellowship Edition"}'::jsonb, '{"fr":"Un panorama complet de la pratique et de son impact pour les programmes de fellowship.","en":"A broad overview of practice and impact for fellowship consideration."}'::jsonb, '{"fr":"Vue transversale reliant pratique artistique, engagement communautaire et médiation.","en":"Cross-disciplinary selection connecting visual practice, community engagement and mediation."}'::jsonb, '{"fr":"Télécharger le PDF","en":"Download PDF"}'::jsonb, 'published', true, 4, now(), true),
  ('10000000-0000-0000-0000-000000000005', 'design-opportunities', 'graphic_design', '{"fr":"Opportunités Design [DÉMO]","en":"Design Opportunities [DEMO]"}'::jsonb, '{"fr":"Édition Design Graphique","en":"Graphic Design Edition"}'::jsonb, '{"fr":"Travaux de marque, d''édition et de campagnes sélectionnés pour des postes en design.","en":"Brand, editorial and campaign work selected for design roles."}'::jsonb, '{"fr":"Sélection orientée identité visuelle, systèmes éditoriaux et direction artistique.","en":"Curated design selection highlighting visual identity, editorial systems and creative direction."}'::jsonb, '{"fr":"Télécharger le PDF","en":"Download PDF"}'::jsonb, 'published', true, 5, now(), true)
on conflict (slug) do nothing;

-- Link demo projects into demo editions
insert into public.edition_projects (edition_id, project_id, sort_order, is_demo)
values
  ('10000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 1, true),
  ('10000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003', 2, true),
  ('10000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000012', 1, true),
  ('10000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000013', 2, true),
  ('10000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000007', 1, true),
  ('10000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000008', 2, true),
  ('10000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000001', 1, true),
  ('10000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000014', 2, true),
  ('10000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000004', 1, true),
  ('10000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000005', 2, true)
on conflict (edition_id, project_id) do nothing;

-- ----------------------------------------------------------------------------
-- 9. SITE SETTINGS (Bilingual section headers, nav, contact copy, footer, SEO)
-- ----------------------------------------------------------------------------
insert into public.site_settings (key, value, is_demo)
values
  (
    'section_headers',
    '{
      "workEyebrow": {"fr":"Travaux choisis","en":"Selected Work"},
      "workTitle": {"fr":"Projets & Récits","en":"Projects & Stories"},
      "photoEyebrow": {"fr":"Photographie","en":"Photography"},
      "photoTitle": {"fr":"Séries Visuelles","en":"Visual Series"},
      "photoIntro": {"fr":"Les photographies sont rassemblées en séries plutôt qu''en images isolées — chacune est un chapitre d''une histoire plus vaste de personnes, de lieux et de mémoire.","en":"Photographs are gathered into series rather than isolated frames — each a chapter in a longer story of people, place and memory."},
      "filmEyebrow": {"fr":"Cinéma","en":"Filmmaking"},
      "filmTitle": {"fr":"Études de Cas Cinématographiques","en":"Cinematic Case Studies"},
      "commEyebrow": {"fr":"Communauté & Recherche","en":"Community & Research"},
      "commTitle": {"fr":"Engagement & Initiatives","en":"Engagement & Initiatives"},
      "expEyebrow": {"fr":"Parcours","en":"Background"},
      "expTitle": {"fr":"Parcours Académique & Professionnel","en":"Academic & Professional Timeline"},
      "collabEyebrow": {"fr":"Collaborations","en":"Collaborations"},
      "collabTitle": {"fr":"Partenaires & Institutions","en":"Partners & Institutions"},
      "portEyebrow": {"fr":"Portfolios Spéciaux","en":"Special Portfolios"},
      "portTitle": {"fr":"Portfolios sur Mesure","en":"Tailored Portfolios"},
      "portIntro": {"fr":"Des sélections de portfolio préparées pour des opportunités précises — consultables en ligne ou téléchargeables en PDF.","en":"Curated portfolio selections prepared for specific opportunities — each available online or as a downloadable PDF."}
    }'::jsonb,
    true
  ),
  (
    'contact_section',
    '{
      "eyebrow": {"fr":"Contact","en":"Contact"},
      "title": {"fr":"Créons ensemble","en":"Let''s create together"},
      "intro": {"fr":"Disponible pour des projets documentaires, de design et de commande. Écrivez-moi — je serai ravi de découvrir votre projet.","en":"Available for documentary, design and commissioned work. Reach out — I''d love to hear about your story."}
    }'::jsonb,
    true
  ),
  (
    'footer',
    '{
      "name": {"fr":"Mouhamed Lamine Gueye — Visual Storyteller","en":"Mouhamed Lamine Gueye — Visual Storyteller"},
      "note": {"fr":"Dakar, Sénégal · © 2026","en":"Dakar, Sénégal · © 2026"}
    }'::jsonb,
    true
  ),
  (
    'seo_defaults',
    '{
      "siteTitle": {"fr":"Mouhamed Lamine Gueye — Visual Storyteller","en":"Mouhamed Lamine Gueye — Visual Storyteller"},
      "siteDescription": {"fr":"Portfolio de Mouhamed Lamine Gueye, créateur visuel à Dakar : design graphique, photographie documentaire et cinéma.","en":"Portfolio of Mouhamed Lamine Gueye, Dakar-based visual storyteller: graphic design, documentary photography and filmmaking."},
      "defaultLanguage": "fr"
    }'::jsonb,
    true
  )
on conflict (key) do nothing;

commit;
