import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Send,
  Eye,
  Plus,
  Trash2,
  GripVertical,
  ArrowUp,
  ArrowDown,
  FileText,
} from 'lucide-react';
import {
  fetchAdminEditionEditorBundle,
  publishAdminEdition,
  saveAdminEdition,
} from '../../../lib/queries/cmsAdmin';
import { slugifyProjectTitle } from '../../../lib/queries/projectsAdmin';
import { moveArrayItem, reorderArray } from '../../../lib/reorder';
import type {
  EditionStatus,
  EditionType,
  LocalizedText,
  MediaRow,
  PortfolioEditionRow,
  ProjectRow,
} from '../../../types/database';
import { useAdminAuth } from '../AdminAuthContext';
import { BilingualInput } from '../ui/BilingualInput';
import { StatusBadge } from '../ui/StatusBadge';
import { MediaPickerModal } from '../media/MediaPickerModal';

interface SelectedEditionProject {
  project: ProjectRow;
  coverMedia: MediaRow | null;
  custom_title: LocalizedText;
  custom_description: LocalizedText;
  curator_note: LocalizedText;
}

export const EditionEditor: React.FC = () => {
  const { editionId } = useParams<{ editionId: string }>();
  const navigate = useNavigate();
  const { session } = useAdminAuth();

  const [loading, setLoading] = useState(true);
  const [edition, setEdition] = useState<PortfolioEditionRow | null>(null);
  const [allProjects, setAllProjects] = useState<
    Array<{ project: ProjectRow; coverMedia: MediaRow | null }>
  >([]);
  const [mediaMap, setMediaMap] = useState<Record<string, MediaRow>>({});

  // Fields
  const [title, setTitle] = useState<LocalizedText>({ fr: '', en: '' });
  const [slug, setSlug] = useState('');
  const [editionType, setEditionType] = useState<EditionType>('general');
  const [eyebrow, setEyebrow] = useState<LocalizedText>({ fr: '', en: '' });
  const [description, setDescription] = useState<LocalizedText>({ fr: '', en: '' });
  const [intro, setIntro] = useState<LocalizedText>({ fr: '', en: '' });
  const [pdfMediaId, setPdfMediaId] = useState<string | null>(null);
  const [pdfLabel, setPdfLabel] = useState<LocalizedText>({
    fr: 'Télécharger le PDF',
    en: 'Download PDF',
  });
  const [status, setStatus] = useState<EditionStatus>('draft');
  const [showOnHome, setShowOnHome] = useState(true);
  const [seoTitle, setSeoTitle] = useState<LocalizedText>({ fr: '', en: '' });
  const [seoDesc, setSeoDesc] = useState<LocalizedText>({ fr: '', en: '' });
  const [selectedItems, setSelectedItems] = useState<SelectedEditionProject[]>([]);

  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadEdition = useCallback(async () => {
    if (!editionId) return;
    setLoading(true);
    try {
      const bundle = await fetchAdminEditionEditorBundle(editionId);
      if (!bundle) {
        setEdition(null);
        setLoading(false);
        return;
      }

      const ed = bundle.edition;
      setEdition(ed);
      setTitle(ed.title);
      setSlug(ed.slug);
      setEditionType(ed.edition_type);
      setEyebrow(ed.eyebrow);
      setDescription(ed.description);
      setIntro(ed.intro);
      setPdfMediaId(ed.pdf_media_id);
      setPdfLabel(ed.pdf_button_label);
      setStatus(ed.status);
      setShowOnHome(ed.show_on_home);
      setSeoTitle(ed.seo_title);
      setSeoDesc(ed.seo_description);
      setAllProjects(bundle.allProjects);
      setMediaMap(bundle.mediaMap);
      setSelectedItems(
        bundle.items.map((item) => ({
          project: item.project,
          coverMedia: item.coverMedia,
          custom_title: item.editionProject.custom_title ?? { fr: '', en: '' },
          custom_description: item.editionProject.custom_description ?? { fr: '', en: '' },
          curator_note: item.editionProject.curator_note ?? { fr: '', en: '' },
        }))
      );
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur chargement' });
    } finally {
      setLoading(false);
    }
  }, [editionId]);

  useEffect(() => {
    loadEdition();
  }, [loadEdition]);

  const toNullableLocalized = (val: LocalizedText): LocalizedText | null => {
    if (!val.fr?.trim() && !val.en?.trim()) return null;
    return val;
  };

  const handleSave = async (overrideStatus?: EditionStatus) => {
    if (!edition) return;
    if (session.isOfflineDemo) {
      setFeedback({ type: 'error', text: 'Sauvegarde impossible en mode démo hors-ligne.' });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const nextStatus = overrideStatus ?? status;
      await saveAdminEdition(edition.id, {
        title,
        slug,
        edition_type: editionType,
        eyebrow,
        description,
        intro,
        cover_media_id: edition.cover_media_id,
        pdf_media_id: pdfMediaId,
        pdf_button_label: pdfLabel,
        status: nextStatus,
        show_on_home: showOnHome,
        seo_title: seoTitle,
        seo_description: seoDesc,
        items: selectedItems.map((item) => ({
          project_id: item.project.id,
          custom_title: toNullableLocalized(item.custom_title),
          custom_description: toNullableLocalized(item.custom_description),
          curator_note: toNullableLocalized(item.curator_note),
        })),
      });

      if (overrideStatus === 'published' || overrideStatus === 'unlisted') {
        await publishAdminEdition(edition.id, overrideStatus);
        setStatus(overrideStatus);
      }

      setFeedback({ type: 'success', text: 'Édition enregistrée avec succès.' });
      await loadEdition();
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur sauvegarde' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-sm text-white/50">Chargement de l’édition…</div>;
  }

  if (!edition) {
    return (
      <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-8 text-center space-y-3">
        <p className="text-sm text-white/70">Édition introuvable.</p>
        <button
          type="button"
          onClick={() => navigate('/admin/editions')}
          className="px-4 py-2 text-xs bg-[#b5762f] rounded text-white"
        >
          Retour aux éditions
        </button>
      </div>
    );
  }

  const selectedIds = new Set(selectedItems.map((i) => i.project.id));
  const availableProjects = allProjects.filter((p) => !selectedIds.has(p.project.id));
  const pdfMedia = pdfMediaId ? mediaMap[pdfMediaId] : null;
  const previewHref =
    status === 'draft'
      ? `/editions/${slug || edition.slug}?preview=${edition.preview_token}`
      : `/editions/${slug || edition.slug}`;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <Link
            to="/admin/editions"
            className="inline-flex items-center gap-1.5 text-xs text-white/55 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour aux éditions</span>
          </Link>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">{title.fr || title.en}</h2>
            <StatusBadge status={status} isDemo={edition.is_demo} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={previewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-3.5 py-2 rounded"
          >
            <Eye className="w-4 h-4" />
            <span>Prévisualiser</span>
          </Link>
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-medium px-3.5 py-2 rounded"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Enregistrement…' : 'Enregistrer'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave('published')}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2 rounded"
          >
            <Send className="w-4 h-4" />
            <span>Publier</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded text-xs border flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
              : 'bg-red-500/15 border-red-500/30 text-red-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="underline">
            Fermer
          </button>
        </div>
      )}

      {/* Edition Metadata */}
      <section className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
        <BilingualInput label="Titre de l’édition" value={title} onChange={setTitle} required />

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-white/75 mb-1">
              URL (/editions/…)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="flex-1 bg-[#111] border border-white/20 rounded px-3 py-2 text-xs text-white font-mono"
              />
              <button
                type="button"
                onClick={() => setSlug(slugifyProjectTitle(title.fr || title.en))}
                className="px-2.5 py-2 text-xs bg-white/10 rounded"
              >
                Auto
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-white/75 mb-1">Type</label>
            <select
              value={editionType}
              onChange={(e) => setEditionType(e.target.value as EditionType)}
              className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
            >
              <option value="photography">Photographie</option>
              <option value="documentary_filmmaking">Cinéma Documentaire</option>
              <option value="graphic_design">Design Graphique</option>
              <option value="academic">Candidatures Académiques</option>
              <option value="scholarships_fellowships">Bourses & Fellowships</option>
              <option value="artist_residencies">Résidences d’Artistes</option>
              <option value="general">Général</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-white/75 mb-1">Visibilité</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as EditionStatus)}
              className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
            >
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
              <option value="unlisted">Lien direct uniquement (non listé)</option>
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-white/80 cursor-pointer">
          <input
            type="checkbox"
            checked={showOnHome}
            onChange={(e) => setShowOnHome(e.target.checked)}
          />
          <span>Afficher cette édition sur la page d’accueil publique (#portfolios)</span>
        </label>

        <BilingualInput label="Sur-titre (Eyebrow)" value={eyebrow} onChange={setEyebrow} />
        <BilingualInput
          label="Description courte (carte d’accueil)"
          value={description}
          onChange={setDescription}
          multiline
          rows={2}
        />
        <BilingualInput
          label="Introduction curatoriale de l’édition"
          value={intro}
          onChange={setIntro}
          multiline
          rows={4}
        />

        {/* PDF Attachment */}
        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-[#e9c88f]" />
            <div className="text-xs">
              <p className="font-medium text-white">Document PDF téléchargeable (optionnel)</p>
              <p className="text-white/50">
                {pdfMedia ? pdfMedia.file_name : 'Aucun PDF associé'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="px-3 py-1.5 text-xs bg-white/10 hover:bg-white/20 rounded"
            >
              {pdfMedia ? 'Changer le PDF' : 'Associer un PDF'}
            </button>
            {pdfMedia && (
              <button
                type="button"
                onClick={() => setPdfMediaId(null)}
                className="text-xs text-red-400 hover:underline"
              >
                Retirer
              </button>
            )}
          </div>
        </div>
        <BilingualInput label="Libellé du bouton PDF" value={pdfLabel} onChange={setPdfLabel} />
      </section>

      {/* Selected Projects Picker & Reorder */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white">
            Projets inclus dans cette édition ({selectedItems.length})
          </h3>
          <p className="text-xs text-white/50">
            Glissez-déposez pour ordonner les projets et personnalisez éventuellement leur description pour ce jury.
          </p>

          {selectedItems.length === 0 ? (
            <p className="text-xs text-white/45 py-8 text-center border border-dashed border-white/15 rounded">
              Ajoutez des projets depuis la colonne de droite.
            </p>
          ) : (
            <div className="space-y-4">
              {selectedItems.map((item, idx) => (
                <div
                  key={item.project.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      setSelectedItems(reorderArray(selectedItems, dragIndex, idx));
                    }
                    setDragIndex(null);
                  }}
                  className="bg-[#111] border border-white/10 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <GripVertical className="w-4 h-4 text-white/35 cursor-grab shrink-0" />
                      <span className="text-xs font-mono text-[#e9c88f]">#{idx + 1}</span>
                      <span className="text-sm font-medium text-white truncate">
                        {item.project.title.fr || item.project.title.en}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => setSelectedItems(moveArrayItem(selectedItems, idx, 'up'))}
                        className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === selectedItems.length - 1}
                        onClick={() => setSelectedItems(moveArrayItem(selectedItems, idx, 'down'))}
                        className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedItems(
                            selectedItems.filter((s) => s.project.id !== item.project.id)
                          )
                        }
                        className="p-1.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <BilingualInput
                    label="Description personnalisée pour cette édition (optionnel)"
                    value={item.custom_description}
                    onChange={(val) => {
                      const next = [...selectedItems];
                      next[idx] = { ...next[idx], custom_description: val };
                      setSelectedItems(next);
                    }}
                    multiline
                    rows={2}
                  />
                  <BilingualInput
                    label="Note curatoriale / contexte jury (optionnel)"
                    value={item.curator_note}
                    onChange={(val) => {
                      const next = [...selectedItems];
                      next[idx] = { ...next[idx], curator_note: val };
                      setSelectedItems(next);
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Available projects picker */}
        <div className="lg:col-span-4 bg-[#1a1a1a] border border-white/10 rounded-lg p-5 space-y-3 h-fit">
          <h3 className="text-sm font-semibold text-[#e9c88f]">
            Ajouter un projet ({availableProjects.length})
          </h3>
          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {availableProjects.map(({ project, coverMedia }) => (
              <button
                key={project.id}
                type="button"
                onClick={() =>
                  setSelectedItems([
                    ...selectedItems,
                    {
                      project,
                      coverMedia,
                      custom_title: { fr: '', en: '' },
                      custom_description: { fr: '', en: '' },
                      curator_note: { fr: '', en: '' },
                    },
                  ])
                }
                className="w-full text-left bg-[#111] hover:bg-[#222] border border-white/10 hover:border-[#b5762f] rounded p-2.5 flex items-center justify-between gap-2 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate">
                    {project.title.fr || project.title.en}
                  </p>
                  <p className="text-[10px] text-white/45">{project.year}</p>
                </div>
                <Plus className="w-4 h-4 text-[#e9c88f] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(media) => {
          setMediaMap((prev) => ({ ...prev, [media.id]: media }));
          setPdfMediaId(media.id);
        }}
        allowedType="pdf"
        defaultFolder="editions"
        title="Choisir le PDF de l’édition"
      />
    </div>
  );
};
