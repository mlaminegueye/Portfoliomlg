import React, { useState } from 'react';
import {
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  ChevronUp,
  Plus,
} from 'lucide-react';
import type {
  ImageGallerySectionContent,
  MediaRow,
  SectionType,
} from '../../../types/database';
import { createEmptySectionContent } from '../../../lib/queries/projectsAdmin';
import { moveArrayItem, reorderArray } from '../../../lib/reorder';
import { MediaPickerModal } from '../media/MediaPickerModal';
import { SectionContentEditor, type EditableSection } from './SectionContentEditor';

const SECTION_TYPE_CATALOG: Array<{ type: SectionType; label: string; hint: string }> = [
  { type: 'heading', label: 'Titre / Chapitre', hint: 'Sur-titre et titre éditorial' },
  { type: 'text', label: 'Texte', hint: 'Paragraphe narratif FR/EN' },
  { type: 'image', label: 'Image', hint: 'Visuel unique avec légende & crédits' },
  { type: 'image_gallery', label: 'Galerie d’images', hint: 'Grille 2 ou 3 colonnes' },
  { type: 'video', label: 'Vidéo', hint: 'Vimeo, YouTube ou MP4' },
  { type: 'quote', label: 'Citation', hint: 'Exergue avec auteur & contexte' },
  { type: 'statistics', label: 'Statistiques', hint: 'Chiffres clés en grille' },
  { type: 'credits', label: 'Crédits', hint: 'Équipe, rôles et liens' },
  { type: 'two_column', label: 'Deux colonnes', hint: 'Texte + image ou double colonne' },
  { type: 'full_width_media', label: 'Média pleine largeur', hint: 'Bandeau immersif fond sombre' },
];

interface SectionBuilderProps {
  sections: EditableSection[];
  mediaMap: Record<string, MediaRow>;
  onChangeSections: (next: EditableSection[]) => void;
  onRegisterMedia: (media: MediaRow) => void;
}

export const SectionBuilder: React.FC<SectionBuilderProps> = ({
  sections,
  mediaMap,
  onChangeSections,
  onRegisterMedia,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(
    sections[0]?.localId ?? null
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const [pickerTarget, setPickerTarget] = useState<{
    sectionLocalId: string;
    kind: 'section' | 'gallery' | 'two_left' | 'two_right';
  } | null>(null);

  const addSection = (type: SectionType) => {
    const localId = `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const next: EditableSection = {
      localId,
      section_type: type,
      title: { fr: '', en: '' },
      is_visible: true,
      media_id: null,
      content: createEmptySectionContent(type),
    };
    onChangeSections([...sections, next]);
    setExpandedId(localId);
  };

  const updateSection = (localId: string, patch: Partial<EditableSection>) => {
    onChangeSections(
      sections.map((s) => (s.localId === localId ? { ...s, ...patch } : s))
    );
  };

  const removeSection = (localId: string) => {
    if (!confirm('Supprimer cette section du projet ?')) return;
    onChangeSections(sections.filter((s) => s.localId !== localId));
  };

  const handleMediaPicked = (media: MediaRow) => {
    onRegisterMedia(media);
    if (!pickerTarget) return;
    const targetSec = sections.find((s) => s.localId === pickerTarget.sectionLocalId);
    if (!targetSec) return;

    if (pickerTarget.kind === 'section') {
      updateSection(targetSec.localId, { media_id: media.id });
    } else if (pickerTarget.kind === 'gallery') {
      const content = targetSec.content as ImageGallerySectionContent;
      const items = Array.isArray(content?.items) ? content.items : [];
      updateSection(targetSec.localId, {
        content: {
          ...content,
          items: [
            ...items,
            {
              media_id: media.id,
              url: media.public_url,
              caption: media.caption || { fr: '', en: '' },
              alt: media.alt_text || { fr: '', en: '' },
              credits: media.credits || '',
            },
          ],
        },
      });
    } else if (pickerTarget.kind === 'two_left') {
      updateSection(targetSec.localId, {
        content: { ...(targetSec.content as Record<string, unknown>), left_media_id: media.id },
      });
    } else if (pickerTarget.kind === 'two_right') {
      updateSection(targetSec.localId, {
        content: { ...(targetSec.content as Record<string, unknown>), right_media_id: media.id },
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Section Palette */}
      <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Constructeur de page projet (Project Page Builder)
            </h3>
            <p className="text-xs text-white/50">
              Glissez-déposez les blocs pour réorganiser l’ordre d’affichage sur la page publique.
            </p>
          </div>
          <span className="text-xs text-[#e9c88f] font-medium">
            {sections.length} section(s)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-2">
          {SECTION_TYPE_CATALOG.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => addSection(item.type)}
              className="text-left bg-[#141414] hover:bg-[#222] border border-white/10 hover:border-[#b5762f] rounded p-2.5 transition-colors group"
            >
              <div className="flex items-center justify-between text-xs font-medium text-white group-hover:text-[#e9c88f]">
                <span>{item.label}</span>
                <Plus className="w-3.5 h-3.5 shrink-0" />
              </div>
              <p className="text-[10px] text-white/45 mt-1 line-clamp-1">{item.hint}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Draggable Section Stack */}
      {sections.length === 0 ? (
        <div className="bg-[#1a1a1a] border border-dashed border-white/15 rounded-lg p-10 text-center text-sm text-white/50">
          Aucune section pour le moment. Cliquez sur un type de bloc ci-dessus pour composer la page du projet.
        </div>
      ) : (
        <div className="space-y-3">
          {sections.map((section, idx) => {
            const typeMeta = SECTION_TYPE_CATALOG.find((t) => t.type === section.section_type);
            const isExpanded = expandedId === section.localId;
            const isDragTarget = dragOverIndex === idx && dragIndex !== idx;

            return (
              <div
                key={section.localId}
                draggable
                onDragStart={(e) => {
                  setDragIndex(idx);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverIndex(idx);
                }}
                onDragLeave={() => {
                  if (dragOverIndex === idx) setDragOverIndex(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIndex !== null && dragIndex !== idx) {
                    onChangeSections(reorderArray(sections, dragIndex, idx));
                  }
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                className={`bg-[#1a1a1a] border rounded-lg transition-colors ${
                  isDragTarget
                    ? 'border-[#b5762f] ring-1 ring-[#b5762f]'
                    : section.is_visible
                      ? 'border-white/10'
                      : 'border-white/5 opacity-65'
                }`}
              >
                {/* Section Header Bar */}
                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="cursor-grab active:cursor-grabbing text-white/40 hover:text-white p-1"
                      title="Glisser pour réordonner"
                    >
                      <GripVertical className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-mono text-white/40">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-[#b5762f]/20 text-[#e9c88f] border border-[#b5762f]/30 font-medium shrink-0">
                      {typeMeta?.label || section.section_type}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : section.localId)}
                      className="text-sm font-medium text-white truncate text-left hover:text-[#e9c88f]"
                    >
                      {section.title.fr || section.title.en || 'Section sans titre'}
                    </button>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onChangeSections(moveArrayItem(sections, idx, 'up'))}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30"
                      title="Monter"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={() => onChangeSections(moveArrayItem(sections, idx, 'down'))}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30"
                      title="Descendre"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(section.localId, { is_visible: !section.is_visible })
                      }
                      className={`p-1.5 rounded ${
                        section.is_visible
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-white/5 text-white/40'
                      }`}
                      title={section.is_visible ? 'Masquer cette section' : 'Afficher cette section'}
                    >
                      {section.is_visible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSection(section.localId)}
                      className="p-1.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400"
                      title="Supprimer la section"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : section.localId)}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/15 text-white/70"
                      title={isExpanded ? 'Replier' : 'Déplier'}
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Editor Body */}
                {isExpanded && (
                  <div className="px-5 py-5 border-t border-white/10 bg-[#151515]">
                    <SectionContentEditor
                      section={section}
                      mediaMap={mediaMap}
                      onChange={(patch) => updateSection(section.localId, patch)}
                      onOpenMediaPicker={({ kind }) =>
                        setPickerTarget({ sectionLocalId: section.localId, kind })
                      }
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        onSelect={handleMediaPicked}
        allowedType="image"
        defaultFolder="projects"
        title="Choisir une image pour la section"
      />
    </div>
  );
};
