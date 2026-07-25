const API_URL = import.meta.env.VITE_API_URL || '';

import React, { useState, useEffect } from 'react';
import { Download, Mail, Instagram, Linkedin, Video, Play, Menu, X, Lock } from 'lucide-react';
import { SiteContent } from '../types';

interface PublicPortfolioProps {
  content: SiteContent;
  onOpenAdmin: () => void;
}

export const PublicPortfolio: React.FC<PublicPortfolioProps> = ({ content, onOpenAdmin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  // Handle ESC key for lightbox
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

    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          email: formEmail,
          message: formMessage,
        }),
      });

      if (res.ok) {
        setFormSuccess(true);
        setFormName('');
        setFormEmail('');
        setFormMessage('');
      } else {
        const err = await res.json();
        setFormError(err.error || "Erreur lors de l'envoi du message.");
      }
    } catch (err) {
      setFormError("Impossible de contacter le serveur. Veuillez réessayer.");
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#f7f5f1] text-[#141414] antialiased">
      {/* HEADER / NAV */}
      <header className="sticky top-0 z-40 w-full bg-[#f7f5f1]/90 backdrop-blur border-b border-black/10">
        <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#home" className="canva-text serif text-xl tracking-tight font-medium text-[#141414]">
            {content.logoText}
          </a>

          <ul className="hidden md:flex items-center gap-7 text-sm font-normal">
            <li><a href="#home" className="nav-link transition-colors">Accueil</a></li>
            <li><a href="#about" className="nav-link transition-colors">À propos</a></li>
            <li><a href="#work" className="nav-link transition-colors">Projets</a></li>
            <li><a href="#photography" className="nav-link transition-colors">Photographie</a></li>
            <li><a href="#film" className="nav-link transition-colors">Films</a></li>
            <li><a href="#community" className="nav-link transition-colors">Communauté</a></li>
            <li><a href="#portfolios" className="nav-link transition-colors">Portfolios</a></li>
            <li><a href="#contact" className="nav-link transition-colors">Contact</a></li>
          </ul>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#141414]"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-black/10 px-6 py-4 flex flex-col gap-3 text-sm bg-[#f7f5f1]">
            <a href="#home" onClick={() => setMobileMenuOpen(false)} className="block py-1">Accueil</a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="block py-1">À propos</a>
            <a href="#work" onClick={() => setMobileMenuOpen(false)} className="block py-1">Projets</a>
            <a href="#photography" onClick={() => setMobileMenuOpen(false)} className="block py-1">Photographie</a>
            <a href="#film" onClick={() => setMobileMenuOpen(false)} className="block py-1">Films</a>
            <a href="#community" onClick={() => setMobileMenuOpen(false)} className="block py-1">Communauté</a>
            <a href="#portfolios" onClick={() => setMobileMenuOpen(false)} className="block py-1">Portfolios</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="block py-1">Contact</a>
          </div>
        )}
      </header>

      <main className="w-full">
        {/* HERO */}
        <section id="home" className="hero-h relative w-full flex items-end overflow-hidden min-h-[85vh]">
          <img
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover grayscale-img"
            src={content.hero.portrait}
            alt="Portrait"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/40"></div>
          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pb-16 md:pb-24 text-white">
            <p className="eyebrow fade-up d1 mb-5 text-[#e9c88f] font-medium">
              {content.hero.eyebrow}
            </p>
            <h1 className="serif fade-up d2 max-w-4xl text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[1.08] font-medium">
              {content.hero.title}
            </h1>
            <p className="fade-up d3 mt-6 max-w-2xl text-white/85 text-lg font-light">
              {content.hero.subtitle}
            </p>
            <div className="fade-up d4 mt-9 flex flex-wrap gap-4">
              <a
                href="#work"
                className="px-7 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
                style={{ background: '#b5762f' }}
              >
                {content.hero.ctaWork}
              </a>
              <a
                href="#about"
                className="px-7 py-3 text-sm font-medium text-[#141414] bg-white transition-opacity hover:opacity-90"
              >
                {content.hero.ctaAbout}
              </a>
              <a
                href="#contact"
                className="px-7 py-3 text-sm font-medium text-white bg-transparent border border-white/30 hover:border-white transition-colors"
              >
                {content.hero.ctaContact}
              </a>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="w-full max-w-7xl mx-auto px-6 py-24">
          <p className="eyebrow text-[#b5762f] mb-4 font-medium">
            {content.about.eyebrow}
          </p>
          <div className="grid md:grid-cols-12 gap-12">
            <div className="md:col-span-5">
              <img
                loading="lazy"
                className="w-full aspect-[4/5] object-cover grayscale-img shadow-sm"
                src={content.about.portrait}
                alt={content.about.title}
              />
            </div>
            <div className="md:col-span-7">
              <h2 className="serif text-3xl md:text-4xl accent-line font-medium text-[#141414]">
                {content.about.title}
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-[#333]">
                {content.about.bio}
              </p>
              <h3 className="serif mt-10 text-xl font-medium text-[#141414]">
                {content.about.extendedTitle}
              </h3>
              <p className="mt-3 leading-relaxed text-[#444]">
                {content.about.extendedBio}
              </p>
              <a
                href={content.about.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 text-sm bg-[#141414] text-white hover:bg-black transition-colors"
              >
                <Download className="w-4 h-4" />
                <span className="font-medium">{content.about.cvLabel}</span>
              </a>
            </div>
          </div>

          <h3 className="serif mt-20 mb-8 text-2xl font-medium text-[#141414]">
            {content.about.practiceTitle || 'Areas of Practice'}
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-black/10 border border-black/10">
            {content.practiceAreas.map((prac) => (
              <div key={prac.id} className="bg-[#f7f5f1] p-7 transition-colors hover:bg-white/80">
                <span className="eyebrow text-[#b5762f]">{prac.number}</span>
                <h4 className="serif text-xl mt-3 text-[#141414]">{prac.title}</h4>
                <p className="text-sm text-[#555] mt-2 leading-relaxed">{prac.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SELECTED WORK */}
        <section id="work" className="w-full bg-[#141414] text-white py-24">
          <div className="max-w-7xl mx-auto px-6">
            <p className="eyebrow text-[#e9c88f] mb-4 font-medium">
              {content.workEyebrow}
            </p>
            <h2 className="serif text-3xl md:text-4xl mb-14 text-white font-medium">
              {content.workTitle}
            </h2>
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-14">
              {content.selectedProjects.map((work) => (
                <article
                  key={work.id}
                  onClick={() => setLightboxImg(work.image)}
                  className="group cursor-pointer lb-trigger"
                >
                  <div className="overflow-hidden">
                    <img
                      loading="lazy"
                      className="w-full aspect-[16/10] object-cover grayscale-img transform group-hover:scale-105 transition-all duration-700"
                      src={work.image}
                      alt={work.title}
                    />
                  </div>
                  <div className="flex items-baseline justify-between mt-4">
                    <h3 className="serif text-2xl text-white font-normal">{work.title}</h3>
                    <span className="text-sm text-white/50">{work.year}</span>
                  </div>
                  <p className="eyebrow text-[#e9c88f] mt-1">{work.category}</p>
                  <p className="text-white/65 mt-2 text-sm leading-relaxed">{work.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PHOTOGRAPHY */}
        <section id="photography" className="w-full max-w-7xl mx-auto px-6 py-24">
          <p className="eyebrow text-[#b5762f] mb-4 font-medium">
            {content.photoEyebrow}
          </p>
          <h2 className="serif text-3xl md:text-4xl mb-3 text-[#141414] font-medium">
            {content.photoTitle}
          </h2>
          <p className="max-w-2xl text-[#555] mb-14 leading-relaxed">
            {content.photoIntro}
          </p>
          <div className="grid md:grid-cols-6 gap-6">
            {content.photoSeries.map((ser) => (
              <figure
                key={ser.id}
                onClick={() => setLightboxImg(ser.image)}
                className={`${ser.gridSpan || 'md:col-span-2'} group cursor-pointer lb-trigger`}
              >
                <div className="overflow-hidden">
                  <img
                    loading="lazy"
                    className={`w-full ${ser.aspect || 'aspect-[3/4]'} object-cover grayscale-img transform group-hover:scale-105 transition-all duration-700`}
                    src={ser.image}
                    alt={ser.title}
                  />
                </div>
                <figcaption className="mt-3">
                  <h3 className="serif text-xl text-[#141414] font-medium">{ser.title}</h3>
                  <p className="text-sm text-[#666] mt-1">{ser.subtitle}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* FILM */}
        <section id="film" className="w-full bg-[#0f0f0f] text-white py-24">
          <div className="max-w-7xl mx-auto px-6">
            <p className="eyebrow text-[#e9c88f] mb-4 font-medium">
              {content.filmEyebrow}
            </p>
            <h2 className="serif text-3xl md:text-4xl mb-14 text-white font-medium">
              {content.filmTitle}
            </h2>
            <div className="space-y-16">
              {content.films.map((film, idx) => (
                <article key={film.id} className="grid md:grid-cols-12 gap-8 items-center">
                  <div
                    onClick={() => setLightboxImg(film.image)}
                    className={`md:col-span-5 overflow-hidden group lb-trigger cursor-pointer ${idx % 2 === 1 ? 'md:order-2' : ''
                      }`}
                  >
                    <img
                      loading="lazy"
                      className="w-full aspect-[3/2] object-cover grayscale-img transform group-hover:scale-105 transition-all duration-700"
                      src={film.image}
                      alt={film.title}
                    />
                  </div>
                  <div className={`md:col-span-7 ${idx % 2 === 1 ? 'md:order-1' : ''}`}>
                    <p className="eyebrow text-[#e9c88f]">{film.category}</p>
                    <h3 className="serif text-3xl mt-2 text-white font-medium">{film.title}</h3>
                    <p className="text-white/70 mt-4 leading-relaxed">{film.synopsis}</p>
                    <div className="flex gap-8 mt-5 text-sm text-white/50">
                      <span>Role — {film.role}</span>
                      <span>{film.year}</span>
                    </div>
                    {film.trailerUrl && (
                      <a
                        href={film.trailerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 mt-5 text-sm border-b border-[#b5762f] pb-1 text-white hover:text-[#e9c88f] transition-colors"
                      >
                        <Play className="w-4 h-4 text-[#b5762f]" />
                        <span>{film.trailerLabel || 'Watch trailer'}</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* COMMUNITY & RESEARCH */}
        <section id="community" className="w-full max-w-7xl mx-auto px-6 py-24">
          <p className="eyebrow text-[#b5762f] mb-4 font-medium">
            {content.commEyebrow}
          </p>
          <h2 className="serif text-3xl md:text-4xl mb-14 text-[#141414] font-medium">
            {content.commTitle}
          </h2>
          <div className="border-l-2 border-black/15 pl-8 md:pl-12 space-y-12">
            {content.timeline.map((item) => (
              <div key={item.id} className="relative">
                <span className="absolute -left-[41px] md:-left-[57px] top-1.5 w-3 h-3 rounded-full bg-[#b5762f]"></span>
                <span className="eyebrow text-[#b5762f] font-medium">{item.year}</span>
                <h3 className="serif text-xl mt-1 text-[#141414] font-medium">{item.title}</h3>
                <p className="text-[#555] mt-2 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* PORTFOLIOS */}
        <section id="portfolios" className="w-full bg-[#efece5] py-24">
          <div className="max-w-7xl mx-auto px-6">
            <p className="eyebrow text-[#b5762f] mb-4 font-medium">
              {content.portEyebrow}
            </p>
            <h2 className="serif text-3xl md:text-4xl mb-3 text-[#141414] font-medium">
              {content.portTitle}
            </h2>
            <p className="max-w-2xl text-[#555] mb-12 leading-relaxed">
              {content.portIntro}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {content.portfolios.map((pf) => (
                <div key={pf.id} className="bg-[#f7f5f1] border border-black/10 p-7 flex flex-col justify-between">
                  <div>
                    <h3 className="serif text-xl text-[#141414] font-medium">{pf.title}</h3>
                    <p className="text-sm text-[#666] mt-2 leading-relaxed">{pf.description}</p>
                  </div>
                  <a
                    href={pf.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 text-sm bg-[#141414] text-white hover:bg-black transition-colors self-start"
                  >
                    <Download className="w-4 h-4" />
                    <span className="font-medium">{pf.btnLabel || 'Download PDF'}</span>
                  </a>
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
                className="w-full aspect-[4/5] object-cover grayscale-img shadow-sm"
                src={content.contact.portrait}
                alt="Monochrome portrait using a camera"
              />
            </div>
            <div className="md:col-span-7">
              <p className="eyebrow text-[#b5762f] mb-4 font-medium">
                {content.contact.eyebrow}
              </p>
              <h2 className="serif text-3xl md:text-4xl accent-line font-medium text-[#141414]">
                {content.contact.title}
              </h2>
              <p className="mt-6 text-[#555] leading-relaxed">
                {content.contact.intro}
              </p>

              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                <a
                  href={`mailto:${content.contact.email}`}
                  className="inline-flex items-center gap-2 text-[#141414] hover:text-[#b5762f] transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>{content.contact.email}</span>
                </a>
                {content.contact.instagram && (
                  <a
                    href={content.contact.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#141414] hover:text-[#b5762f] transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                    <span>Instagram</span>
                  </a>
                )}
                {content.contact.linkedin && (
                  <a
                    href={content.contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#141414] hover:text-[#b5762f] transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {content.contact.vimeo && (
                  <a
                    href={content.contact.vimeo}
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
                    Name
                  </label>
                  <input
                    id="cf-name"
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full border border-black/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[#b5762f]"
                    placeholder="Your name"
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
                    placeholder="you@example.com"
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
                    placeholder="Tell me about your project…"
                  />
                </div>

                {formError && <p className="text-sm text-red-600">{formError}</p>}

                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-7 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                  style={{ background: '#b5762f' }}
                >
                  {formSubmitting ? 'Envoi en cours…' : 'Send message'}
                </button>

                {formSuccess && (
                  <p className="text-sm text-[#b5762f] mt-2 font-medium">
                    Thank you — your message has been sent.
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="w-full bg-[#141414] text-white/60 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
          <p>{content.footer.name}</p>
          <div className="flex items-center gap-6">
            <p>{content.footer.note}</p>
            <button
              onClick={onOpenAdmin}
              className="text-white/30 hover:text-[#e9c88f] transition-colors p-1"
              title="Espace Administrateur"
              aria-label="Espace Administrateur"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>

      {/* LIGHTBOX MODAL */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-6 cursor-zoom-out animate-fadeIn"
        >
          <img
            src={lightboxImg}
            alt="Aperçu agrandi"
            className="max-w-full max-h-full object-contain"
          />
          <button
            onClick={() => setLightboxImg(null)}
            className="absolute top-6 right-6 text-white/80 hover:text-white p-2"
            aria-label="Fermer"
          >
            <X className="w-8 h-8" />
          </button>
        </div>
      )}
    </div>
  );
};
