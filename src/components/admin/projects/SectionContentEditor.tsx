import React from 'react';
import { Image as ImageIcon, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import type {
  CreditsSectionContent,
  FullWidthMediaSectionContent,
  GalleryItem,
  HeadingSectionContent,
  ImageGallerySectionContent,
  ImageSectionContent,
  LocalizedText,
  MediaRow,
  ProjectSectionContent,
  QuoteSectionContent,
  SectionType,
  StatisticsSectionContent,
  TextSectionContent,
  TwoColumnSectionContent,
  VideoSectionContent,
} from '../../../types/database';
import { BilingualInput } from '../ui/BilingualInput';
import { moveArrayItem } from '../../../lib/reorder';

export interface EditableSection {
  localId: string;
  id?: string;
  section_type: SectionType;
  title: LocalizedText;
  is_visible: boolean;
  media_id: string | null;
  content: ProjectSectionContent;
}

interface SectionContentEditorProps {
  section: EditableSection;
  mediaMap: Record<string, MediaRow>;
  onChange: (updates: Partial<EditableSection>) => void;
  onOpenMediaPicker: (target: { kind: 'section' | 'gallery' | 'two_left' | 'two_right' }) => void;
}

export const SectionContentEditor: React.FC<SectionContentEditorProps> = ({
  section,
  mediaMap,
  onChange,
  onOpenMediaPicker,
}) => {
  const updateContent = (patch: Record<string, unknown>) => {
    onChange({
      content: {
        ...(section.content as Record<string, unknown>),
        ...patch,
      } as ProjectSectionContent,
    });
  };

  switch (section.section_type) {
    case 'heading': {
      const c = section.content as HeadingSectionContent;
      return (
        <div className="space-y-4">
          <BilingualInput
            label="Sur-titre (Eyebrow)"
            value={c.eyebrow}
            onChange={(eyebrow) => updateContent({ eyebrow })}
          />
          <BilingualInput
            label="Titre de section"
            value={c.heading}
            onChange={(heading) => updateContent({ heading })}
            required
          />
          <div>
            <label className="block text-xs font-medium text-white/75 mb-1">Niveau hiérarchique</label>
            <select
              value={c.level || 'h2'}
              onChange={(e) => updateContent({ level: e.target.value })}
              className="bg-[#111] border border-white/20 rounded px-3 py-2 text-xs text-white"
            >
              <option value="h2">Titre principal (H2 avec ligne accent)</option>
              <option value="h3">Sous-titre (H3)</option>
            </select>
          </div>
        </div>
      );
    }

    case 'text': {
      const c = section.content as TextSectionContent;
      return (
        <div className="space-y-4">
          <BilingualInput
            label="Titre optionnel du paragraphe"
            value={section.title}
            onChange={(title) => onChange({ title })}
          />
          <BilingualInput
            label="Contenu texte"
            value={c.body}
            onChange={(body) => updateContent({ body })}
            multiline
            rows={5}
            required
          />
          <div>
            <label className="block text-xs font-medium text-white/75 mb-1">Alignement</label>
            <select
              value={c.alignment || 'left'}
              onChange={(e) => updateContent({ alignment: e.target.value })}
              className="bg-[#111] border border-white/20 rounded px-3 py-2 text-xs text-white"
            >
              <option value="left">Aligné à gauche</option>
              <option value="center">Centré</option>
            </select>
          </div>
        </div>
      );
    }

    case 'image': {
      const c = section.content as ImageSectionContent;
      const media = section.media_id ? mediaMap[section.media_id] : null;
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            {media ? (
              <img
                src={media.public_url}
                alt={media.file_name}
                className="w-36 h-24 object-cover rounded border border-white/15"
              />
            ) : (
              <div className="w-36 h-24 rounded border border-dashed border-white/20 flex items-center justify-center text-xs text-white/40">
                Aucune image
              </div>
            )}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onOpenMediaPicker({ kind: 'section' })}
                className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs px-3 py-2 rounded font-medium"
              >
                <ImageIcon className="w-4 h-4" />
                <span>{media ? 'Changer l’image' : 'Choisir dans la médiathèque'}</span>
              </button>
              {media && (
                <p className="text-[11px] text-white/50">{media.file_name}</p>
              )}
            </div>
          </div>

          <BilingualInput
            label="Légende (Caption)"
            value={c.caption}
            onChange={(caption) => updateContent({ caption })}
          />
          <BilingualInput
            label="Texte alternatif (Alt)"
            value={c.alt}
            onChange={(alt) => updateContent({ alt })}
          />
          <div>
            <label className="block text-xs font-medium text-white/75 mb-1">Crédits photo</label>
            <input
              type="text"
              value={c.credits || ''}
              onChange={(e) => updateContent({ credits: e.target.value })}
              placeholder="Ex : © Mouhamed Lamine Gueye"
              className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
            />
          </div>
        </div>
      );
    }

    case 'image_gallery': {
      const c = section.content as ImageGallerySectionContent;
      const items = Array.isArray(c.items) ? c.items : [];
      return (
        <div className="space-y-4">
          <BilingualInput
            label="Titre de la galerie"
            value={section.title}
            onChange={(title) => onChange({ title })}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">Colonnes</label>
              <select
                value={c.columns || 2}
                onChange={(e) => updateContent({ columns: Number(e.target.value) })}
                className="bg-[#111] border border-white/20 rounded px-3 py-2 text-xs text-white"
              >
                <option value={2}>2 colonnes</option>
                <option value={3}>3 colonnes</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => onOpenMediaPicker({ kind: 'gallery' })}
              className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs px-3 py-2 rounded font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter une image à la galerie</span>
            </button>
          </div>

          {items.length === 0 ? (
            <p className="text-xs text-white/45 border border-dashed border-white/15 rounded p-4 text-center">
              Aucune image dans cette galerie.
            </p>
          ) : (
            <div className="space-y-3">
              {items.map((item: GalleryItem, idx: number) => {
                const media = item.media_id ? mediaMap[item.media_id] : null;
                const imgUrl = media?.public_url || item.url;
                return (
                  <div
                    key={`${item.media_id}-${idx}`}
                    className="bg-[#111] border border-white/10 rounded p-3 flex flex-col sm:flex-row gap-3 items-start"
                  >
                    {imgUrl && (
                      <img
                        src={imgUrl}
                        alt=""
                        className="w-24 h-18 object-cover rounded shrink-0"
                      />
                    )}
                    <div className="flex-1 w-full">
                      <BilingualInput
                        label={`Légende image #${idx + 1}`}
                        value={item.caption}
                        onChange={(caption) => {
                          const next = [...items];
                          next[idx] = { ...next[idx], caption };
                          updateContent({ items: next });
                        }}
                      />
                    </div>
                    <div className="flex sm:flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => updateContent({ items: moveArrayItem(items, idx, 'up') })}
                        className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30"
                        title="Monter"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => updateContent({ items: moveArrayItem(items, idx, 'down') })}
                        className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30"
                        title="Descendre"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateContent({ items: items.filter((_, i) => i !== idx) })
                        }
                        className="p-1.5 rounded bg-red-500/15 hover:bg-red-500/25 text-red-300"
                        title="Retirer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    case 'video': {
      const c = section.content as VideoSectionContent;
      return (
        <div className="space-y-4">
          <BilingualInput
            label="Titre de la vidéo"
            value={section.title}
            onChange={(title) => onChange({ title })}
          />
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-white/75 mb-1">
                URL de la vidéo (Vimeo, YouTube ou MP4)
              </label>
              <input
                type="url"
                value={c.video_url || ''}
                onChange={(e) => updateContent({ video_url: e.target.value })}
                placeholder="https://vimeo.com/..."
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">Source</label>
              <select
                value={c.provider || 'vimeo'}
                onChange={(e) => updateContent({ provider: e.target.value })}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              >
                <option value="vimeo">Vimeo</option>
                <option value="youtube">YouTube</option>
                <option value="mp4">Fichier MP4/WebM</option>
              </select>
            </div>
          </div>
          <BilingualInput
            label="Légende vidéo"
            value={c.caption}
            onChange={(caption) => updateContent({ caption })}
          />
        </div>
      );
    }

    case 'quote': {
      const c = section.content as QuoteSectionContent;
      return (
        <div className="space-y-4">
          <BilingualInput
            label="Citation"
            value={c.quote}
            onChange={(quote) => updateContent({ quote })}
            multiline
            rows={3}
            required
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">Auteur</label>
              <input
                type="text"
                value={c.author || ''}
                onChange={(e) => updateContent({ author: e.target.value })}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
            <BilingualInput
              label="Rôle / Contexte"
              value={c.role}
              onChange={(role) => updateContent({ role })}
            />
          </div>
        </div>
      );
    }

    case 'statistics': {
      const c = section.content as StatisticsSectionContent;
      const items = Array.isArray(c.items) ? c.items : [];
      return (
        <div className="space-y-4">
          <BilingualInput
            label="Titre du bloc chiffres clés"
            value={section.title}
            onChange={(title) => onChange({ title })}
          />
          <div className="space-y-3">
            {items.map((stat, idx) => (
              <div key={idx} className="bg-[#111] border border-white/10 rounded p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={stat.value}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...next[idx], value: e.target.value };
                      updateContent({ items: next });
                    }}
                    placeholder="Valeur (ex: 12+, 2024, 45 min)"
                    className="w-48 bg-[#1a1a1a] border border-white/20 rounded px-3 py-1.5 text-sm text-white font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => updateContent({ items: items.filter((_, i) => i !== idx) })}
                    className="text-red-400 hover:text-red-300 text-xs inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Supprimer</span>
                  </button>
                </div>
                <BilingualInput
                  label="Libellé de la statistique"
                  value={stat.label}
                  onChange={(label) => {
                    const next = [...items];
                    next[idx] = { ...next[idx], label };
                    updateContent({ items: next });
                  }}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              updateContent({ items: [...items, { value: '', label: { fr: '', en: '' } }] })
            }
            className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 px-3 py-2 rounded"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter un chiffre</span>
          </button>
        </div>
      );
    }

    case 'credits': {
      const c = section.content as CreditsSectionContent;
      const items = Array.isArray(c.items) ? c.items : [];
      return (
        <div className="space-y-4">
          <BilingualInput
            label="Titre du bloc crédits"
            value={section.title}
            onChange={(title) => onChange({ title })}
          />
          <div className="space-y-3">
            {items.map((credit, idx) => (
              <div key={idx} className="bg-[#111] border border-white/10 rounded p-3 space-y-2">
                <div className="flex justify-between gap-2">
                  <div className="grid sm:grid-cols-2 gap-2 flex-1">
                    <input
                      type="text"
                      value={credit.name}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = { ...next[idx], name: e.target.value };
                        updateContent({ items: next });
                      }}
                      placeholder="Nom / Personne / Structure"
                      className="bg-[#1a1a1a] border border-white/20 rounded px-3 py-1.5 text-sm text-white"
                    />
                    <input
                      type="url"
                      value={credit.url || ''}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = { ...next[idx], url: e.target.value };
                        updateContent({ items: next });
                      }}
                      placeholder="Lien externe (optionnel)"
                      className="bg-[#1a1a1a] border border-white/20 rounded px-3 py-1.5 text-sm text-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => updateContent({ items: items.filter((_, i) => i !== idx) })}
                    className="text-red-400 hover:text-red-300 text-xs px-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <BilingualInput
                  label="Rôle / Fonction"
                  value={credit.role}
                  onChange={(role) => {
                    const next = [...items];
                    next[idx] = { ...next[idx], role };
                    updateContent({ items: next });
                  }}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              updateContent({
                items: [...items, { role: { fr: '', en: '' }, name: '', url: '' }],
              })
            }
            className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 px-3 py-2 rounded"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter un crédit</span>
          </button>
        </div>
      );
    }

    case 'two_column': {
      const c = section.content as TwoColumnSectionContent;
      const leftMedia = c.left_media_id ? mediaMap[c.left_media_id] : null;
      const rightMedia = c.right_media_id ? mediaMap[c.right_media_id] : null;
      return (
        <div className="space-y-4">
          <BilingualInput
            label="Titre de la section"
            value={section.title}
            onChange={(title) => onChange({ title })}
          />
          <div className="grid md:grid-cols-2 gap-4">
            {/* Left column */}
            <div className="bg-[#111] border border-white/10 rounded p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#e9c88f]">Colonne gauche</span>
                <select
                  value={c.left_type || 'text'}
                  onChange={(e) => updateContent({ left_type: e.target.value })}
                  className="bg-[#1a1a1a] border border-white/20 rounded px-2 py-1 text-xs text-white"
                >
                  <option value="text">Texte</option>
                  <option value="image">Image</option>
                </select>
              </div>
              {c.left_type === 'image' ? (
                <div className="space-y-2">
                  {leftMedia && (
                    <img
                      src={leftMedia.public_url}
                      alt=""
                      className="w-full h-32 object-cover rounded"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenMediaPicker({ kind: 'two_left' })}
                    className="inline-flex items-center gap-2 bg-[#b5762f] text-white text-xs px-3 py-1.5 rounded"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{leftMedia ? 'Changer image' : 'Choisir image'}</span>
                  </button>
                </div>
              ) : (
                <BilingualInput
                  label="Texte gauche"
                  value={c.left_text}
                  onChange={(left_text) => updateContent({ left_text })}
                  multiline
                  rows={4}
                />
              )}
            </div>

            {/* Right column */}
            <div className="bg-[#111] border border-white/10 rounded p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#e9c88f]">Colonne droite</span>
                <select
                  value={c.right_type || 'image'}
                  onChange={(e) => updateContent({ right_type: e.target.value })}
                  className="bg-[#1a1a1a] border border-white/20 rounded px-2 py-1 text-xs text-white"
                >
                  <option value="text">Texte</option>
                  <option value="image">Image</option>
                </select>
              </div>
              {c.right_type === 'image' ? (
                <div className="space-y-2">
                  {rightMedia && (
                    <img
                      src={rightMedia.public_url}
                      alt=""
                      className="w-full h-32 object-cover rounded"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenMediaPicker({ kind: 'two_right' })}
                    className="inline-flex items-center gap-2 bg-[#b5762f] text-white text-xs px-3 py-1.5 rounded"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{rightMedia ? 'Changer image' : 'Choisir image'}</span>
                  </button>
                </div>
              ) : (
                <BilingualInput
                  label="Texte droite"
                  value={c.right_text}
                  onChange={(right_text) => updateContent({ right_text })}
                  multiline
                  rows={4}
                />
              )}
            </div>
          </div>
        </div>
      );
    }

    case 'full_width_media': {
      const c = section.content as FullWidthMediaSectionContent;
      const media = section.media_id ? mediaMap[section.media_id] : null;
      return (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">Type de média</label>
              <select
                value={c.media_kind || 'image'}
                onChange={(e) => updateContent({ media_kind: e.target.value })}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-xs text-white"
              >
                <option value="image">Image pleine largeur</option>
                <option value="video">Vidéo pleine largeur</option>
              </select>
            </div>
          </div>

          {c.media_kind === 'video' ? (
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">URL Vidéo</label>
              <input
                type="url"
                value={c.video_url || ''}
                onChange={(e) => updateContent({ video_url: e.target.value })}
                placeholder="https://vimeo.com/..."
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              {media && (
                <img
                  src={media.public_url}
                  alt=""
                  className="w-40 h-24 object-cover rounded border border-white/15"
                />
              )}
              <button
                type="button"
                onClick={() => onOpenMediaPicker({ kind: 'section' })}
                className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs px-3 py-2 rounded font-medium"
              >
                <ImageIcon className="w-4 h-4" />
                <span>{media ? 'Changer le visuel' : 'Choisir dans la médiathèque'}</span>
              </button>
            </div>
          )}

          <BilingualInput
            label="Légende"
            value={c.caption}
            onChange={(caption) => updateContent({ caption })}
          />
        </div>
      );
    }

    default:
      return null;
  }
};
