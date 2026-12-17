import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Mail,
  Instagram,
  Linkedin,
  Video,
  Play,
  ArrowUpRight,
  X,
  Briefcase,
  GraduationCap,
  Award,
} from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { getLayoutPresetClasses } from '../lib/layoutPresets';
import { submitContactMessage } from '../lib/queries/public';
import type { PublicPortfolioBundle } from '../types/portfolio';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

interface PublicPortfolioProps {
  bundle: PublicPortfolioBundle;
}

export const PublicPortfolio: React.FC<PublicPortfolioProps> = ({ bundle }) => {
  const { locale, t } = useLocale();
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  // Contact form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const title = t(bundle.seoDefaults.siteTitle) || 'Mouhamed Lamine Gueye — Visual Storyteller';
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t(bundle.seoDefaults.siteDescription));
    }
  }, [bundle, locale, t]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImg(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');
    setFormSuccess(false);

    const res = await submitContactMessage({
      name: formName,
      email: formEmail,
      message: formMessage,
      locale,
    });

    if (res.ok) {
      setFormSuccess(true);
      setFormName('');
      setFormEmail('');
      setFormMessage('');
    } else {
      setFormError(
        res.error ||
          (locale === 'fr'
            ? "Erreur lors de l'envoi du message."
            : 'Error sending your message.')
      );
    }
    setFormSubmitting(false);
  };

  const { profile, sectionHeaders, contactSettings, footerSettings } = bundle;

  return (
    <div className="w-full bg-[#f7f5f1] text-[#141414] antialiased">
      <SiteHeader logoText={profile.logo_text} />

      <main className="w-full">
        {/* HERO */}
        <section id="home" className="hero-h relative w-full flex items-end overflow-hidden min-h-[85vh]">
          <img
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover grayscale-img"
            src={bundle.heroImageUrl}
            alt={profile.full_name}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/40" />
          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pb-16 md:pb-24 text-white">
            <p className="eyebrow fade-up d1 mb-5 text-[#e9c88f] font-medium">
              {t(profile.hero_eyebrow)}
            </p>
            <h1 className="serif fade-up d2 max-w-4xl text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[1.08] font-medium">
              {t(profile.hero_title)}
            </h1>
            <p className="fade-up d3 mt-6 max-w-2xl text-white/85 text-lg font-light">
              {t(profile.hero_subtitle)}
            </p>
            <div className="fade-up d4 mt-9 flex flex-wrap gap-4">
              <a
                href="#work"
                className="px-7 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
                style={{ background: '#b5762f' }}
              >
                {t(profile.hero_cta_work)}
              </a>
              <a
                href="#about"
                className="px-7 py-3 text-sm font-medium text-[#141414] bg-white transition-opacity hover:opacity-90"
              >
                {t(profile.hero_cta_about)}
              </a>
              <a
                href="#contact"
                className="px-7 py-3 text-sm font-medium text-white bg-transparent border border-white/30 hover:border-white transition-colors"
              >
                {t(profile.hero_cta_contact)}
              </a>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="w-full max-w-7xl mx-auto px-6 py-24">
          <p className="eyebrow text-[#b5762f] mb-4 font-medium">{t(profile.about_eyebrow)}</p>
          <div className="grid md:grid-cols-12 gap-12">
            <div className="md:col-span-5">
              <img
                loading="lazy"
                className="w-full aspect-[4/5] object-cover grayscale-img shadow-sm"
                src={bundle.aboutImageUrl}
                alt={profile.full_name}
              />
            </div>
            <div className="md:col-span-7">
              <h2 className="serif text-3xl md:text-4xl accent-line font-medium text-[#141414]">
                {profile.full_name}
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-[#333]">{t(profile.short_bio)}</p>
              <h3 className="serif mt-10 text-xl font-medium text-[#141414]">
                {t(profile.extended_bio_title)}
              </h3>
              <p className="mt-3 leading-relaxed text-[#444]">{t(profile.extended_bio)}</p>
              <a
                href={bundle.cvUrl || '#'}
                target={bundle.cvUrl && bundle.cvUrl !== '#' ? '_blank' : undefined}
                rel={bundle.cvUrl && bundle.cvUrl !== '#' ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 text-sm bg-[#141414] text-white hover:bg-black transition-colors"
              >
                <Download className="w-4 h-4" />
                <span className="font-medium">{t(profile.cv_label)}</span>
              </a>
            </div>
          </div>

          <h3 className="serif mt-20 mb-8 text-2xl font-medium text-[#141414]">
            {t(profile.practice_title) || (locale === 'fr' ? 'Domaines de pratique' : 'Areas of Practice')}
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-black/10 border border-black/10">
            {(profile.practice_areas || []).map((prac) => (
              <div key={prac.id} className="bg-[#f7f5f1] p-7 transition-colors hover:bg-white/80">
                <span className="eyebrow text-[#b5762f]">{prac.number}</span>
                <h4 className="serif text-xl mt-3 text-[#141414]">{t(prac.title)}</h4>
                <p className="text-sm text-[#555] mt-2 leading-relaxed">{t(prac.desc)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SELECTED WORK */}
        <section id="work" className="w-full bg-[#141414] text-white py-24">
          <div className="max-w-7xl mx-auto px-6">
            <p className="eyebrow text-[#e9c88f] mb-4 font-medium">
              {t(sectionHeaders.workEyebrow)}
            </p>
            <h2 className="serif text-3xl md:text-4xl mb-14 text-white font-medium">
              {t(sectionHeaders.workTitle)}
            </h2>
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-14">
              {bundle.selectedProjects.map(({ project: work, coverMedia }) => (
                <article key={work.id} className="group lb-trigger">
                  <Link to={`/projects/${work.slug}`} className="block">
                    <div className="overflow-hidden relative">
                      {coverMedia && (
                        <img
                          loading="lazy"
                          className="w-full aspect-[16/10] object-cover grayscale-img transform group-hover:scale-105 transition-all duration-700"
                          src={coverMedia.public_url}
                          alt={t(coverMedia.alt_text) || t(work.title)}
                        />
                      )}
                    </div>
                    <div className="flex items-baseline justify-between mt-4">
                      <h3 className="serif text-2xl text-white font-normal group-hover:text-[#e9c88f] transition-colors">
                        {t(work.title)}
                      </h3>
                      <span className="text-sm text-white/50">{work.year}</span>
                    </div>
                    <p className="eyebrow text-[#e9c88f] mt-1">{t(work.category_label)}</p>
                    <p className="text-white/65 mt-2 text-sm leading-relaxed">
                      {t(work.description)}
                    </p>
                    <span className="inline-flex items-center gap-1.5 mt-3 text-xs uppercase tracking-widest text-white/50 group-hover:text-[#e9c88f] transition-colors">
                      <span>{locale === 'fr' ? 'Voir le projet' : 'View case study'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PHOTOGRAPHY */}
        <section id="photography" className="w-full max-w-7xl mx-auto px-6 py-24">
          <p className="eyebrow text-[#b5762f] mb-4 font-medium">
            {t(sectionHeaders.photoEyebrow)}
          </p>
          <h2 className="serif text-3xl md:text-4xl mb-3 text-[#141414] font-medium">
            {t(sectionHeaders.photoTitle)}
          </h2>
          <p className="max-w-2xl text-[#555] mb-14 leading-relaxed">
            {t(sectionHeaders.photoIntro)}
          </p>
          <div className="grid md:grid-cols-6 gap-6">
            {bundle.photoSeries.map(({ project: ser, coverMedia }) => {
              const preset = getLayoutPresetClasses(ser.layout_preset);
              return (
                <figure key={ser.id} className={`${preset.gridSpan} group lb-trigger`}>
                  <Link to={`/projects/${ser.slug}`} className="block">
                    <div className="overflow-hidden">
                      {coverMedia && (
                        <img
                          loading="lazy"
                          className={`w-full ${preset.aspect} object-cover grayscale-img transform group-hover:scale-105 transition-all duration-700`}
                          src={coverMedia.public_url}
                          alt={t(coverMedia.alt_text) || t(ser.title)}
                        />
                      )}
                    </div>
                    <figcaption className="mt-3">
                      <h3 className="serif text-xl text-[#141414] font-medium group-hover:text-[#b5762f] transition-colors">
                        {t(ser.title)}
                      </h3>
                      <p className="text-sm text-[#666] mt-1">
                        {t(ser.subtitle) || t(ser.description)}
                      </p>
                    </figcaption>
                  </Link>
                </figure>
              );
            })}
          </div>
        </section>

        {/* FILM */}
        <section id="film" className="w-full bg-[#0f0f0f] text-white py-24">
          <div className="max-w-7xl mx-auto px-6">
            <p className="eyebrow text-[#e9c88f] mb-4 font-medium">
              {t(sectionHeaders.filmEyebrow)}
            </p>
            <h2 className="serif text-3xl md:text-4xl mb-14 text-white font-medium">
              {t(sectionHeaders.filmTitle)}
            </h2>
            <div className="space-y-16">
              {bundle.films.map(({ project: film, coverMedia }, idx) => (
                <article key={film.id} className="grid md:grid-cols-12 gap-8 items-center">
                  <Link
                    to={`/projects/${film.slug}`}
                    className={`md:col-span-5 overflow-hidden group lb-trigger block ${
                      idx % 2 === 1 ? 'md:order-2' : ''
                    }`}
                  >
                    {coverMedia && (
                      <img
                        loading="lazy"
                        className="w-full aspect-[3/2] object-cover grayscale-img transform group-hover:scale-105 transition-all duration-700"
                        src={coverMedia.public_url}
                        alt={t(coverMedia.alt_text) || t(film.title)}
                      />
                    )}
                  </Link>
                  <div className={`md:col-span-7 ${idx % 2 === 1 ? 'md:order-1' : ''}`}>
                    <p className="eyebrow text-[#e9c88f]">{t(film.category_label)}</p>
                    <Link to={`/projects/${film.slug}`}>
                      <h3 className="serif text-3xl mt-2 text-white font-medium hover:text-[#e9c88f] transition-colors">
                        {t(film.title)}
                      </h3>
                    </Link>
                    <p className="text-white/70 mt-4 leading-relaxed">{t(film.description)}</p>
                    <div className="flex gap-8 mt-5 text-sm text-white/50">
                      <span>
                        {locale === 'fr' ? 'Rôle' : 'Role'} — {t(film.my_role)}
                      </span>
                      <span>{film.year}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-6 mt-5">
                      {film.external_video_url && (
                        <a
                          href={film.external_video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm border-b border-[#b5762f] pb-1 text-white hover:text-[#e9c88f] transition-colors"
                        >
                          <Play className="w-4 h-4 text-[#b5762f]" />
                          <span>{t(film.video_cta_label)}</span>
                        </a>
                      )}
                      <Link
                        to={`/projects/${film.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-white transition-colors"
                      >
                        <span>{locale === 'fr' ? 'Dossier du film' : 'Film case study'}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* COMMUNITY & RESEARCH + ACADEMIC/PRO TIMELINE */}
        <section id="community" className="w-full max-w-7xl mx-auto px-6 py-24">
          <div className="grid lg:grid-cols-12 gap-16">
            <div className={bundle.experiences.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}>
              <p className="eyebrow text-[#b5762f] mb-4 font-medium">
                {t(sectionHeaders.commEyebrow)}
              </p>
              <h2 className="serif text-3xl md:text-4xl mb-14 text-[#141414] font-medium">
                {t(sectionHeaders.commTitle)}
              </h2>
              <div className="border-l-2 border-black/15 pl-8 md:pl-12 space-y-12">
                {bundle.engagements.map((item) => (
                  <div key={item.id} className="relative">
                    <span className="absolute -left-[41px] md:-left-[57px] top-1.5 w-3 h-3 rounded-full bg-[#b5762f]" />
                    <span className="eyebrow text-[#b5762f] font-medium">{item.year_label}</span>
                    <h3 className="serif text-xl mt-1 text-[#141414] font-medium">
                      {t(item.title)}
                    </h3>
                    <p className="text-[#555] mt-2 leading-relaxed">{t(item.description)}</p>
                  </div>
                ))}
              </div>
            </div>

            {bundle.experiences.length > 0 && (
              <div className="lg:col-span-5">
                <p className="eyebrow text-[#b5762f] mb-4 font-medium">
                  {t(sectionHeaders.expEyebrow)}
                </p>
                <h2 className="serif text-2xl md:text-3xl mb-10 text-[#141414] font-medium">
                  {t(sectionHeaders.expTitle)}
                </h2>
                <div className="space-y-6">
                  {bundle.experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className="bg-white/60 border border-black/10 p-6 transition-colors hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#b5762f] font-medium uppercase tracking-wider">
                        <span className="inline-flex items-center gap-1.5">
                          {exp.experience_type === 'academic' ? (
                            <GraduationCap className="w-3.5 h-3.5" />
                          ) : exp.experience_type === 'award' ? (
                            <Award className="w-3.5 h-3.5" />
                          ) : (
                            <Briefcase className="w-3.5 h-3.5" />
                          )}
                          {exp.period_label}
                        </span>
                        {exp.location && <span className="text-[#666]">{exp.location}</span>}
                      </div>
                      <h3 className="serif text-lg mt-2 text-[#141414] font-medium">
                        {t(exp.title)}
                      </h3>
                      {exp.organization && (
                        <p className="text-xs text-[#666] mt-0.5">{exp.organization}</p>
                      )}
                      {t(exp.description) && (
                        <p className="text-sm text-[#555] mt-2 leading-relaxed">
                          {t(exp.description)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* COLLABORATIONS */}
          {bundle.collaborations.length > 0 && (
            <div className="mt-24 pt-16 border-t border-black/10">
              <p className="eyebrow text-[#b5762f] mb-3 font-medium">
                {t(sectionHeaders.collabEyebrow)}
              </p>
              <h3 className="serif text-2xl md:text-3xl mb-10 text-[#141414] font-medium">
                {t(sectionHeaders.collabTitle)}
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {bundle.collaborations.map(({ collaboration: col, logoMedia }) => (
                  <div
                    key={col.id}
                    className="border border-black/10 bg-[#f7f5f1] p-6 hover:bg-white transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="eyebrow text-[#b5762f]">
                          {col.year_label || col.category || ''}
                        </span>
                        <h4 className="serif text-xl mt-2 text-[#141414] font-medium">
                          {col.name}
                        </h4>
                      </div>
                      {logoMedia && (
                        <img
                          loading="lazy"
                          src={logoMedia.public_url}
                          alt={col.name}
                          className="h-9 w-auto object-contain grayscale"
                        />
                      )}
                    </div>
                    {t(col.role_or_nature) && (
                      <p className="text-xs uppercase tracking-wider text-[#666] mt-1">
                        {t(col.role_or_nature)}
                      </p>
                    )}
                    {t(col.description) && (
                      <p className="text-sm text-[#555] mt-3 leading-relaxed">
                        {t(col.description)}
                      </p>
                    )}
                    {col.website_url && (
                      <a
                        href={col.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 mt-4 text-xs font-medium text-[#141414] hover:text-[#b5762f]"
                      >
                        <span>{locale === 'fr' ? 'Site partenaire' : 'Partner website'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* PORTFOLIOS EDITIONS */}
        <section id="portfolios" className="w-full bg-[#efece5] py-24">
          <div className="max-w-7xl mx-auto px-6">
            <p className="eyebrow text-[#b5762f] mb-4 font-medium">
              {t(sectionHeaders.portEyebrow)}
            </p>
            <h2 className="serif text-3xl md:text-4xl mb-3 text-[#141414] font-medium">
              {t(sectionHeaders.portTitle)}
            </h2>
            <p className="max-w-2xl text-[#555] mb-12 leading-relaxed">
              {t(sectionHeaders.portIntro)}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bundle.editions.map(({ edition, pdfMedia }) => (
                <div
                  key={edition.id}
                  className="bg-[#f7f5f1] border border-black/10 p-7 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="serif text-xl text-[#141414] font-medium">
                      {t(edition.title)}
                    </h3>
                    <p className="text-sm text-[#666] mt-2 leading-relaxed">
                      {t(edition.description)}
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      to={`/editions/${edition.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm bg-[#141414] text-white hover:bg-[#b5762f] transition-colors"
                    >
                      <span className="font-medium">
                        {locale === 'fr' ? 'Ouvrir l’édition' : 'Open Edition'}
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                    {pdfMedia && (
                      <a
                        href={pdfMedia.public_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm border border-black/20 text-[#141414] hover:border-[#b5762f] transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        <span className="font-medium">{t(edition.pdf_button_label)}</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="w-full max-w-7xl mx-auto px-6 py-24">
          <div className="grid md:grid-cols-12 gap-12">
            <div className="md:col-span-5">
              <img
                loading="lazy"
                className="w-full aspect-[4/5] object-cover grayscale-img shadow-sm cursor-zoom-in"
                src={bundle.contactImageUrl}
                alt={locale === 'fr' ? 'Portrait avec appareil photo' : 'Monochrome portrait using a camera'}
                onClick={() => setLightboxImg(bundle.contactImageUrl)}
              />
            </div>
            <div className="md:col-span-7">
              <p className="eyebrow text-[#b5762f] mb-4 font-medium">
                {t(contactSettings.eyebrow)}
              </p>
              <h2 className="serif text-3xl md:text-4xl accent-line font-medium text-[#141414]">
                {t(contactSettings.title)}
              </h2>
              <p className="mt-6 text-[#555] leading-relaxed">{t(contactSettings.intro)}</p>

              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-2 text-[#141414] hover:text-[#b5762f] transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{profile.email}</span>
                  </a>
                )}
                {profile.social_links?.instagram && (
                  <a
                    href={profile.social_links.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#141414] hover:text-[#b5762f] transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                    <span>Instagram</span>
                  </a>
                )}
                {profile.social_links?.linkedin && (
                  <a
                    href={profile.social_links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#141414] hover:text-[#b5762f] transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {profile.social_links?.vimeo && (
                  <a
                    href={profile.social_links.vimeo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#141414] hover:text-[#b5762f] transition-colors"
                  >
                    <Video className="w-4 h-4" />
                    <span>Vimeo</span>
                  </a>
                )}
              </div>

              <form onSubmit={handleContactSubmit} className="mt-9 space-y-4 max-w-lg">
                <div>
                  <label htmlFor="cf-name" className="block text-sm mb-1 text-[#141414]">
                    {locale === 'fr' ? 'Nom' : 'Name'}
                  </label>
                  <input
                    id="cf-name"
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full border border-black/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[#b5762f]"
                    placeholder={locale === 'fr' ? 'Votre nom' : 'Your name'}
                  />
                </div>
                <div>
                  <label htmlFor="cf-email" className="block text-sm mb-1 text-[#141414]">
                    Email
                  </label>
                  <input
                    id="cf-email"
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full border border-black/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[#b5762f]"
                    placeholder={locale === 'fr' ? 'vous@exemple.com' : 'you@example.com'}
                  />
                </div>
                <div>
                  <label htmlFor="cf-msg" className="block text-sm mb-1 text-[#141414]">
                    Message
                  </label>
                  <textarea
                    id="cf-msg"
                    rows={4}
                    required
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    className="w-full border border-black/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[#b5762f]"
                    placeholder={
                      locale === 'fr' ? 'Parlez-moi de votre projet…' : 'Tell me about your project…'
                    }
                  />
                </div>

                {formError && <p className="text-sm text-red-600">{formError}</p>}

                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-7 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                  style={{ background: '#b5762f' }}
                >
                  {formSubmitting
                    ? locale === 'fr'
                      ? 'Envoi en cours…'
                      : 'Sending…'
                    : locale === 'fr'
                      ? 'Envoyer le message'
                      : 'Send message'}
                </button>

                {formSuccess && (
                  <p className="text-sm text-[#b5762f] mt-2 font-medium">
                    {locale === 'fr'
                      ? 'Merci — votre message a bien été envoyé.'
                      : 'Thank you — your message has been sent.'}
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter name={t(footerSettings.name)} note={t(footerSettings.note)} />

      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-6 cursor-zoom-out"
        >
          <img
            src={lightboxImg}
            alt={locale === 'fr' ? 'Aperçu agrandi' : 'Enlarged preview'}
            className="max-w-full max-h-full object-contain"
          />
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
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
