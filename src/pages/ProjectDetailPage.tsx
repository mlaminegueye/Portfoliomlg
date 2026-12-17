import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Play, X, Eye } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { fetchProjectBySlug, fetchPublicPortfolioBundle } from '../lib/queries/public';
import type { ProjectDetailData, PublicPortfolioBundle } from '../types/portfolio';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { SectionRenderer } from '../components/sections/SectionRenderer';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const previewToken = searchParams.get('preview');
  const editionSlug = searchParams.get('edition');

  const { locale, t } = useLocale();
  const [data, setData] = useState<ProjectDetailData | null>(null);
  const [bundle, setBundle] = useState<PublicPortfolioBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!slug) return;
    let active = true;
    setLoading(true);
    Promise.all([fetchProjectBySlug(slug, previewToken), fetchPublicPortfolioBundle()]).then(
      ([proj, siteBundle]) => {
        if (!active) return;
        setData(proj);
        setBundle(siteBundle);
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, [slug, previewToken]);

  useEffect(() => {
    if (!data) return;
    const title = t(data.project.seo_title) || t(data.project.title);
    const description = t(data.project.seo_description) || t(data.project.description);
    document.title = `${title} — Mouhamed Lamine Gueye`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && description) {
      metaDesc.setAttribute('content', description);
    }
  }, [data, locale, t]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f5f1] flex items-center justify-center font-serif text-[#141414]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-[#b5762f] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm tracking-widest uppercase text-[#b5762f]">
            {locale === 'fr' ? 'Chargement du projet…' : 'Loading project…'}
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#f7f5f1] text-[#141414] flex flex-col">
        <SiteHeader logoText={bundle?.profile.logo_text || 'M. L. Gueye'} />
        <main className="flex-1 max-w-4xl mx-auto px-6 py-24 text-center">
          <p className="eyebrow text-[#b5762f] mb-4">404</p>
          <h1 className="serif text-4xl font-medium mb-4">
            {locale === 'fr' ? 'Projet introuvable' : 'Project not found'}
          </h1>
          <p className="text-[#555] mb-8">
            {locale === 'fr'
              ? 'Ce projet n’est pas disponible ou n’est pas encore publié.'
              : 'This project is unavailable or has not been published yet.'}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#141414] text-white text-sm hover:bg-[#b5762f] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{locale === 'fr' ? 'Retour au portfolio' : 'Back to portfolio'}</span>
          </Link>
        </main>
        <SiteFooter
          name={t(bundle?.footerSettings.name) || 'Mouhamed Lamine Gueye — Visual Storyteller'}
          note={t(bundle?.footerSettings.note) || 'Dakar, Sénégal · © 2026'}
        />
      </div>
    );
  }

  const { project, coverMedia, sections, mediaMap, relatedProjects, isPreview } = data;
  const collaborators = Array.isArray(project.collaborators) ? project.collaborators : [];

  return (
    <div className="min-h-screen bg-[#f7f5f1] text-[#141414] flex flex-col">
      <SiteHeader logoText={bundle?.profile.logo_text || 'M. L. Gueye'} />

      {isPreview && (
        <div className="bg-[#b5762f] text-white text-xs py-2 px-6 flex items-center justify-center gap-2 font-medium">
          <Eye className="w-4 h-4" />
          <span>
            {locale === 'fr'
              ? `Mode prévisualisation (Brouillon v${project.current_version}) — Non visible par le public`
              : `Preview mode (Draft v${project.current_version}) — Not publicly visible`}
          </span>
        </div>
      )}

      <main className="flex-1">
        {/* Top Hero & Metadata */}
        <section className="bg-[#141414] text-white pt-12 pb-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="mb-10">
              <Link
                to={editionSlug ? `/editions/${editionSlug}` : '/#work'}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-white/60 hover:text-[#e9c88f] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>
                  {editionSlug
                    ? locale === 'fr'
                      ? 'Retour à l’édition'
                      : 'Back to edition'
                    : locale === 'fr'
                      ? 'Retour aux projets'
                      : 'Back to projects'}
                </span>
              </Link>
            </div>

            <div className="grid md:grid-cols-12 gap-10 items-end">
              <div className="md:col-span-7">
                <p className="eyebrow text-[#e9c88f] mb-4 font-medium">
                  {t(project.category_label) || project.primary_discipline}
                </p>
                <h1 className="serif text-3xl sm:text-4xl md:text-5xl font-medium leading-[1.1]">
                  {t(project.title)}
                </h1>
                {t(project.subtitle) && (
                  <p className="mt-4 text-lg text-white/80 font-light">{t(project.subtitle)}</p>
                )}
                <p className="mt-6 text-white/70 leading-relaxed max-w-2xl">
                  {t(project.description)}
                </p>

                {project.external_video_url && (
                  <a
                    href={project.external_video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-6 text-sm border-b border-[#b5762f] pb-1 text-white hover:text-[#e9c88f] transition-colors"
                  >
                    <Play className="w-4 h-4 text-[#b5762f]" />
                    <span>{t(project.video_cta_label)}</span>
                  </a>
                )}
              </div>

              <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-white/15 pt-6 md:pt-0 md:pl-8 space-y-4 text-sm">
                <div>
                  <span className="block text-[11px] uppercase tracking-widest text-white/45">
                    {locale === 'fr' ? 'Année' : 'Year'}
                  </span>
                  <span className="text-white/90">{project.year || '—'}</span>
                </div>
                {t(project.my_role) && (
                  <div>
                    <span className="block text-[11px] uppercase tracking-widest text-white/45">
                      {locale === 'fr' ? 'Rôle' : 'My Role'}
                    </span>
                    <span className="text-white/90">{t(project.my_role)}</span>
                  </div>
                )}
                {project.client_or_organization && (
                  <div>
                    <span className="block text-[11px] uppercase tracking-widest text-white/45">
                      {locale === 'fr' ? 'Client / Organisation' : 'Client / Organization'}
                    </span>
                    <span className="text-white/90">{project.client_or_organization}</span>
                  </div>
                )}
                {collaborators.length > 0 && (
                  <div>
                    <span className="block text-[11px] uppercase tracking-widest text-white/45">
                      {locale === 'fr' ? 'Collaborateurs' : 'Collaborators'}
                    </span>
                    <ul className="mt-1 space-y-1 text-white/85">
                      {collaborators.map((c, idx) => (
                        <li key={idx}>
                          {c.name}
                          {c.role ? ` — ${typeof c.role === 'string' ? c.role : t(c.role)}` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {coverMedia && (
              <div
                onClick={() => setLightbox({ url: coverMedia.public_url, caption: t(project.title) })}
                className="mt-12 overflow-hidden cursor-zoom-in group"
              >
                <img
                  src={coverMedia.public_url}
                  alt={t(coverMedia.alt_text) || t(project.title)}
                  className="w-full max-h-[75vh] object-cover grayscale-img group-hover:scale-[1.01] transition-transform duration-700"
                />
              </div>
            )}
          </div>
        </section>

        {/* Modular Content Sections */}
        <div className="py-20">
          <SectionRenderer
            sections={sections}
            mediaMap={mediaMap}
            onOpenLightbox={(url, caption) => setLightbox({ url, caption })}
          />
        </div>

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <section className="bg-[#efece5] py-20 border-t border-black/10">
            <div className="max-w-7xl mx-auto px-6">
              <p className="eyebrow text-[#b5762f] mb-3 font-medium">
                {locale === 'fr' ? 'Continuer l’exploration' : 'Continue Exploring'}
              </p>
              <h2 className="serif text-2xl md:text-3xl font-medium mb-10">
                {locale === 'fr' ? 'Autres projets' : 'Related Projects'}
              </h2>
              <div className="grid md:grid-cols-2 gap-8">
                {relatedProjects.map(({ project: rel, coverMedia: relCover }) => (
                  <Link
                    key={rel.id}
                    to={`/projects/${rel.slug}`}
                    className="group block bg-[#f7f5f1] border border-black/10 p-6 hover:border-[#b5762f] transition-colors"
                  >
                    {relCover && (
                      <div className="overflow-hidden mb-4">
                        <img
                          loading="lazy"
                          src={relCover.public_url}
                          alt={t(rel.title)}
                          className="w-full aspect-[16/10] object-cover grayscale-img group-hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                    )}
                    <div className="flex items-baseline justify-between">
                      <h3 className="serif text-xl font-medium text-[#141414]">{t(rel.title)}</h3>
                      <span className="text-xs text-[#666]">{rel.year}</span>
                    </div>
                    <p className="eyebrow text-[#b5762f] mt-1">{t(rel.category_label)}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter
        name={t(bundle?.footerSettings.name) || 'Mouhamed Lamine Gueye — Visual Storyteller'}
        note={t(bundle?.footerSettings.note) || 'Dakar, Sénégal · © 2026'}
      />

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-6 cursor-zoom-out"
        >
          <img
            src={lightbox.url}
            alt={lightbox.caption || ''}
            className="max-w-full max-h-[85vh] object-contain"
          />
          {lightbox.caption && (
            <p className="mt-4 text-sm text-white/75 text-center max-w-xl">{lightbox.caption}</p>
          )}
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="absolute top-6 right-6 text-white/80 hover:text-white p-2"
            aria-label={locale === 'fr' ? 'Fermer' : 'Close'}
          >
            <X className="w-8 h-8" />
          </button>
        </div>
      )}
    </div>
  );
};
