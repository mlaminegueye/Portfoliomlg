import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Download, Eye } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { fetchEditionBySlug, fetchPublicPortfolioBundle } from '../lib/queries/public';
import type { EditionDetailData, PublicPortfolioBundle } from '../types/portfolio';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';

const EDITION_TYPE_LABELS = {
  photography: { fr: 'Candidature Photographie', en: 'Photography Application' },
  documentary_filmmaking: { fr: 'Cinéma Documentaire', en: 'Documentary Filmmaking' },
  graphic_design: { fr: 'Design Graphique', en: 'Graphic Design' },
  academic: { fr: 'Candidature Académique', en: 'Academic Application' },
  scholarships_fellowships: { fr: 'Bourses & Fellowships', en: 'Scholarships & Fellowships' },
  artist_residencies: { fr: 'Résidences d’Artistes', en: 'Artist Residencies' },
  general: { fr: 'Édition Spéciale', en: 'Special Edition' },
} as const;

export const EditionDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const previewToken = searchParams.get('preview');

  const { locale, t } = useLocale();
  const [data, setData] = useState<EditionDetailData | null>(null);
  const [bundle, setBundle] = useState<PublicPortfolioBundle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!slug) return;
    let active = true;
    setLoading(true);
    Promise.all([fetchEditionBySlug(slug, previewToken), fetchPublicPortfolioBundle()]).then(
      ([ed, siteBundle]) => {
        if (!active) return;
        setData(ed);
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
    const title = t(data.edition.seo_title) || t(data.edition.title);
    const description = t(data.edition.seo_description) || t(data.edition.description);
    document.title = `${title} — Mouhamed Lamine Gueye`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && description) {
      metaDesc.setAttribute('content', description);
    }
  }, [data, locale, t]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f5f1] flex items-center justify-center font-serif text-[#141414]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-[#b5762f] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm tracking-widest uppercase text-[#b5762f]">
            {locale === 'fr' ? 'Chargement de l’édition…' : 'Loading edition…'}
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
            {locale === 'fr' ? 'Édition introuvable' : 'Edition not found'}
          </h1>
          <Link
            to="/#portfolios"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#141414] text-white text-sm hover:bg-[#b5762f] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{locale === 'fr' ? 'Retour aux portfolios' : 'Back to portfolios'}</span>
          </Link>
        </main>
        <SiteFooter
          name={t(bundle?.footerSettings.name) || 'Mouhamed Lamine Gueye — Visual Storyteller'}
          note={t(bundle?.footerSettings.note) || 'Dakar, Sénégal · © 2026'}
        />
      </div>
    );
  }

  const { edition, pdfMedia, items, isPreview } = data;
  const typeLabel = EDITION_TYPE_LABELS[edition.edition_type]?.[locale] || '';

  return (
    <div className="min-h-screen bg-[#f7f5f1] text-[#141414] flex flex-col">
      <SiteHeader logoText={bundle?.profile.logo_text || 'M. L. Gueye'} />

      {isPreview && (
        <div className="bg-[#b5762f] text-white text-xs py-2 px-6 flex items-center justify-center gap-2 font-medium">
          <Eye className="w-4 h-4" />
          <span>
            {locale === 'fr'
              ? `Prévisualisation de l’édition (Brouillon v${edition.current_version})`
              : `Edition preview (Draft v${edition.current_version})`}
          </span>
        </div>
      )}

      <main className="flex-1">
        <section className="bg-[#efece5] border-b border-black/10 py-20">
          <div className="max-w-5xl mx-auto px-6">
            <Link
              to="/#portfolios"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#666] hover:text-[#b5762f] transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{locale === 'fr' ? 'Tous les portfolios' : 'All portfolios'}</span>
            </Link>

            <p className="eyebrow text-[#b5762f] mb-3 font-medium">
              {t(edition.eyebrow) || typeLabel}
            </p>
            <h1 className="serif text-3xl sm:text-4xl md:text-5xl font-medium accent-line text-[#141414]">
              {t(edition.title)}
            </h1>
            <p className="mt-6 text-lg text-[#333] leading-relaxed max-w-3xl">
              {t(edition.intro) || t(edition.description)}
            </p>

            {pdfMedia && (
              <a
                href={pdfMedia.public_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 text-sm bg-[#141414] text-white hover:bg-[#b5762f] transition-colors"
              >
                <Download className="w-4 h-4" />
                <span className="font-medium">{t(edition.pdf_button_label)}</span>
              </a>
            )}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="flex items-baseline justify-between mb-12 border-b border-black/10 pb-4">
            <h2 className="serif text-2xl font-medium">
              {locale === 'fr'
                ? `Sélection d’œuvres (${items.length})`
                : `Selected Works (${items.length})`}
            </h2>
            <span className="text-xs uppercase tracking-widest text-[#666]">{typeLabel}</span>
          </div>

          {items.length === 0 ? (
            <p className="text-[#666] py-12 text-center border border-black/10 bg-white/50">
              {locale === 'fr'
                ? 'Aucun projet associé à cette édition pour le moment.'
                : 'No projects assigned to this edition yet.'}
            </p>
          ) : (
            <div className="space-y-14">
              {items.map(({ editionProject, project, coverMedia }, idx) => (
                <article
                  key={editionProject.id}
                  className="grid md:grid-cols-12 gap-8 items-center border-b border-black/10 pb-12 last:border-b-0"
                >
                  <div className="md:col-span-5 overflow-hidden bg-black/5">
                    {coverMedia && (
                      <Link to={`/projects/${project.slug}?edition=${edition.slug}`}>
                        <img
                          loading="lazy"
                          src={coverMedia.public_url}
                          alt={t(editionProject.custom_title) || t(project.title)}
                          className="w-full aspect-[16/10] object-cover grayscale-img hover:scale-105 transition-transform duration-700"
                        />
                      </Link>
                    )}
                  </div>
                  <div className="md:col-span-7">
                    <span className="eyebrow text-[#b5762f] font-medium">
                      {String(idx + 1).padStart(2, '0')} · {project.year}
                    </span>
                    <h3 className="serif text-2xl md:text-3xl font-medium mt-2 text-[#141414]">
                      {t(editionProject.custom_title) || t(project.title)}
                    </h3>
                    <p className="text-xs uppercase tracking-wider text-[#666] mt-1">
                      {t(project.category_label)}
                    </p>
                    <p className="text-[#444] mt-4 leading-relaxed">
                      {t(editionProject.custom_description) || t(project.description)}
                    </p>
                    {t(editionProject.curator_note) && (
                      <p className="mt-3 text-sm italic text-[#666] border-l-2 border-[#b5762f] pl-3">
                        {t(editionProject.curator_note)}
                      </p>
                    )}
                    <Link
                      to={`/projects/${project.slug}?edition=${edition.slug}`}
                      className="inline-flex items-center gap-2 mt-6 text-sm font-medium text-[#141414] border-b border-[#b5762f] pb-1 hover:text-[#b5762f] transition-colors"
                    >
                      <span>{locale === 'fr' ? 'Découvrir le projet complet' : 'View full case study'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter
        name={t(bundle?.footerSettings.name) || 'Mouhamed Lamine Gueye — Visual Storyteller'}
        note={t(bundle?.footerSettings.note) || 'Dakar, Sénégal · © 2026'}
      />
    </div>
  );
};
