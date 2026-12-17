import React from 'react';
import { ExternalLink, Quote as QuoteIcon } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import type {
  CreditsSectionContent,
  FullWidthMediaSectionContent,
  HeadingSectionContent,
  ImageGallerySectionContent,
  ImageSectionContent,
  MediaRow,
  ProjectSectionRow,
  QuoteSectionContent,
  StatisticsSectionContent,
  TextSectionContent,
  TwoColumnSectionContent,
  VideoSectionContent,
} from '../../types/database';

interface SectionRendererProps {
  sections: Array<ProjectSectionRow & { media?: MediaRow | null }>;
  mediaMap: Record<string, MediaRow>;
  onOpenLightbox?: (imageUrl: string, caption?: string) => void;
}

function toEmbedUrl(rawUrl: string): { kind: 'iframe' | 'video'; src: string } | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch) {
    return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }
  const ytMatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]+)/i);
  if (ytMatch) {
    return { kind: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}` };
  }
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
    return { kind: 'video', src: trimmed };
  }
  return null;
}

export const SectionRenderer: React.FC<SectionRendererProps> = ({
  sections,
  mediaMap,
  onOpenLightbox,
}) => {
  const { locale, t } = useLocale();

  const resolveMedia = (mediaId?: string | null, directMedia?: MediaRow | null): MediaRow | null => {
    if (directMedia) return directMedia;
    if (mediaId && mediaMap[mediaId]) return mediaMap[mediaId];
    return null;
  };

  return (
    <div className="space-y-16">
      {sections.map((section) => {
        if (!section.is_visible) return null;

        switch (section.section_type) {
          case 'heading': {
            const c = section.content as HeadingSectionContent;
            const eyebrow = t(c?.eyebrow);
            const heading = t(c?.heading) || t(section.title);
            if (!heading && !eyebrow) return null;
            return (
              <section key={section.id} className="max-w-4xl mx-auto px-6 pt-4">
                {eyebrow && (
                  <p className="eyebrow text-[#b5762f] mb-3 font-medium">{eyebrow}</p>
                )}
                {c?.level === 'h3' ? (
                  <h3 className="serif text-2xl md:text-3xl font-medium text-[#141414]">
                    {heading}
                  </h3>
                ) : (
                  <h2 className="serif text-3xl md:text-4xl font-medium text-[#141414] accent-line">
                    {heading}
                  </h2>
                )}
              </section>
            );
          }

          case 'text': {
            const c = section.content as TextSectionContent;
            const body = t(c?.body);
            if (!body) return null;
            return (
              <section
                key={section.id}
                className={`max-w-3xl mx-auto px-6 ${
                  c?.alignment === 'center' ? 'text-center' : ''
                }`}
              >
                {t(section.title) && (
                  <h3 className="serif text-xl font-medium text-[#141414] mb-4">
                    {t(section.title)}
                  </h3>
                )}
                <div className="text-base md:text-lg leading-relaxed text-[#333] whitespace-pre-line">
                  {body}
                </div>
              </section>
            );
          }

          case 'image': {
            const c = section.content as ImageSectionContent;
            const media = resolveMedia(section.media_id, section.media);
            if (!media) return null;
            const caption = t(c?.caption) || t(media.caption);
            const alt = t(c?.alt) || t(media.alt_text) || t(section.title);
            return (
              <figure key={section.id} className="max-w-5xl mx-auto px-6">
                <div
                  onClick={() => onOpenLightbox?.(media.public_url, caption)}
                  className="overflow-hidden cursor-zoom-in group bg-black/5"
                >
                  <img
                    loading="lazy"
                    src={media.public_url}
                    alt={alt}
                    className="w-full max-h-[80vh] object-cover grayscale-img group-hover:scale-[1.02] transition-transform duration-700"
                  />
                </div>
                {(caption || c?.credits || media.credits) && (
                  <figcaption className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-[#666]">
                    <span>{caption}</span>
                    {(c?.credits || media.credits) && (
                      <span className="uppercase tracking-wider">
                        {c?.credits || media.credits}
                      </span>
                    )}
                  </figcaption>
                )}
              </figure>
            );
          }

          case 'image_gallery': {
            const c = section.content as ImageGallerySectionContent;
            const items = Array.isArray(c?.items) ? c.items : [];
            if (items.length === 0) return null;
            const colsClass = c?.columns === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2';
            return (
              <section key={section.id} className="max-w-6xl mx-auto px-6">
                {t(section.title) && (
                  <h3 className="serif text-2xl font-medium text-[#141414] mb-6">
                    {t(section.title)}
                  </h3>
                )}
                <div className={`grid grid-cols-1 ${colsClass} gap-6`}>
                  {items.map((item, idx) => {
                    const media = resolveMedia(item.media_id);
                    const imgUrl = media?.public_url || item.url;
                    if (!imgUrl) return null;
                    const caption = t(item.caption) || t(media?.caption);
                    const alt = t(item.alt) || t(media?.alt_text) || `Gallery ${idx + 1}`;
                    return (
                      <figure
                        key={`${item.media_id}-${idx}`}
                        onClick={() => onOpenLightbox?.(imgUrl, caption)}
                        className="group cursor-zoom-in"
                      >
                        <div className="overflow-hidden bg-black/5">
                          <img
                            loading="lazy"
                            src={imgUrl}
                            alt={alt}
                            className="w-full aspect-[4/3] object-cover grayscale-img group-hover:scale-105 transition-transform duration-700"
                          />
                        </div>
                        {caption && (
                          <figcaption className="mt-2 text-xs text-[#666]">{caption}</figcaption>
                        )}
                      </figure>
                    );
                  })}
                </div>
              </section>
            );
          }

          case 'video': {
            const c = section.content as VideoSectionContent;
            const embed = c?.video_url ? toEmbedUrl(c.video_url) : null;
            const caption = t(c?.caption);
            return (
              <section key={section.id} className="max-w-5xl mx-auto px-6">
                {t(section.title) && (
                  <h3 className="serif text-2xl font-medium text-[#141414] mb-6">
                    {t(section.title)}
                  </h3>
                )}
                {embed?.kind === 'iframe' ? (
                  <div className="aspect-video w-full bg-black overflow-hidden border border-black/10">
                    <iframe
                      src={embed.src}
                      title={t(section.title) || 'Video'}
                      className="w-full h-full"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : embed?.kind === 'video' ? (
                  <video
                    controls
                    playsInline
                    className="w-full aspect-video bg-black"
                    src={embed.src}
                  />
                ) : c?.video_url ? (
                  <a
                    href={c.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#141414] text-white text-sm hover:bg-[#b5762f] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{locale === 'fr' ? 'Visionner la vidéo' : 'Watch video'}</span>
                  </a>
                ) : null}
                {caption && <p className="mt-3 text-xs text-[#666]">{caption}</p>}
              </section>
            );
          }

          case 'quote': {
            const c = section.content as QuoteSectionContent;
            const quoteText = t(c?.quote);
            if (!quoteText) return null;
            return (
              <section key={section.id} className="max-w-4xl mx-auto px-6">
                <blockquote className="bg-[#efece5] border-l-2 border-[#b5762f] px-8 py-10">
                  <QuoteIcon className="w-6 h-6 text-[#b5762f] mb-4" />
                  <p className="serif text-xl md:text-2xl italic leading-relaxed text-[#141414]">
                    “{quoteText}”
                  </p>
                  {(c?.author || t(c?.role)) && (
                    <footer className="mt-4 text-sm text-[#555]">
                      {c?.author && <span className="font-medium text-[#141414]">{c.author}</span>}
                      {c?.author && t(c?.role) && <span> · </span>}
                      {t(c?.role) && <span>{t(c?.role)}</span>}
                    </footer>
                  )}
                </blockquote>
              </section>
            );
          }

          case 'statistics': {
            const c = section.content as StatisticsSectionContent;
            const items = Array.isArray(c?.items) ? c.items : [];
            if (items.length === 0) return null;
            return (
              <section key={section.id} className="max-w-5xl mx-auto px-6">
                {t(section.title) && (
                  <p className="eyebrow text-[#b5762f] mb-6 font-medium">{t(section.title)}</p>
                )}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-black/10 border border-black/10">
                  {items.map((stat, idx) => (
                    <div key={idx} className="bg-[#f7f5f1] p-6">
                      <p className="serif text-3xl md:text-4xl font-medium text-[#141414]">
                        {stat.value}
                      </p>
                      <p className="text-xs uppercase tracking-wider text-[#666] mt-2">
                        {t(stat.label)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          case 'credits': {
            const c = section.content as CreditsSectionContent;
            const items = Array.isArray(c?.items) ? c.items : [];
            if (items.length === 0) return null;
            return (
              <section key={section.id} className="max-w-4xl mx-auto px-6">
                <div className="border-t border-b border-black/15 py-8">
                  <p className="eyebrow text-[#b5762f] mb-6 font-medium">
                    {t(section.title) || (locale === 'fr' ? 'Crédits' : 'Credits')}
                  </p>
                  <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                    {items.map((credit, idx) => (
                      <div key={idx} className="flex justify-between gap-4 border-b border-black/5 pb-2">
                        <dt className="text-[#666]">{t(credit.role)}</dt>
                        <dd className="font-medium text-[#141414] text-right">
                          {credit.url ? (
                            <a
                              href={credit.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline hover:text-[#b5762f]"
                            >
                              {credit.name}
                            </a>
                          ) : (
                            credit.name
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </section>
            );
          }

          case 'two_column': {
            const c = section.content as TwoColumnSectionContent;
            const leftMedia = resolveMedia(c?.left_media_id);
            const rightMedia = resolveMedia(c?.right_media_id);
            return (
              <section key={section.id} className="max-w-6xl mx-auto px-6">
                {t(section.title) && (
                  <h3 className="serif text-2xl font-medium text-[#141414] mb-6">
                    {t(section.title)}
                  </h3>
                )}
                <div className="grid md:grid-cols-2 gap-10 items-center">
                  <div>
                    {c?.left_type === 'image' && leftMedia ? (
                      <img
                        loading="lazy"
                        src={leftMedia.public_url}
                        alt={t(leftMedia.alt_text)}
                        onClick={() => onOpenLightbox?.(leftMedia.public_url, t(leftMedia.caption))}
                        className="w-full aspect-[4/3] object-cover grayscale-img cursor-zoom-in"
                      />
                    ) : (
                      <div className="text-base leading-relaxed text-[#333] whitespace-pre-line">
                        {t(c?.left_text)}
                      </div>
                    )}
                  </div>
                  <div>
                    {c?.right_type === 'image' && rightMedia ? (
                      <img
                        loading="lazy"
                        src={rightMedia.public_url}
                        alt={t(rightMedia.alt_text)}
                        onClick={() => onOpenLightbox?.(rightMedia.public_url, t(rightMedia.caption))}
                        className="w-full aspect-[4/3] object-cover grayscale-img cursor-zoom-in"
                      />
                    ) : (
                      <div className="text-base leading-relaxed text-[#333] whitespace-pre-line">
                        {t(c?.right_text)}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            );
          }

          case 'full_width_media': {
            const c = section.content as FullWidthMediaSectionContent;
            const media = resolveMedia(section.media_id, section.media);
            if (!media && !c?.video_url) return null;
            const caption = t(c?.caption) || t(media?.caption);
            return (
              <section key={section.id} className="w-full bg-[#141414] text-white py-12">
                <div className="max-w-7xl mx-auto px-6">
                  {c?.media_kind === 'video' && c?.video_url ? (
                    (() => {
                      const embed = toEmbedUrl(c.video_url);
                      if (embed?.kind === 'iframe') {
                        return (
                          <div className="aspect-video w-full">
                            <iframe
                              src={embed.src}
                              title={t(section.title) || 'Media'}
                              className="w-full h-full"
                              allowFullScreen
                            />
                          </div>
                        );
                      }
                      return (
                        <video controls playsInline className="w-full max-h-[80vh]" src={c.video_url} />
                      );
                    })()
                  ) : media ? (
                    <div
                      onClick={() => onOpenLightbox?.(media.public_url, caption)}
                      className="overflow-hidden cursor-zoom-in group"
                    >
                      <img
                        loading="lazy"
                        src={media.public_url}
                        alt={t(media.alt_text) || t(section.title)}
                        className="w-full max-h-[85vh] object-cover grayscale-img"
                      />
                    </div>
                  ) : null}
                  {caption && <p className="mt-4 text-xs text-white/60">{caption}</p>}
                </div>
              </section>
            );
          }

          default:
            return null;
        }
      })}
    </div>
  );
};
