import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Send,
  Eye,
  History,
  RotateCcw,
  Image as ImageIcon,
  Plus,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import {
  fetchAdminCategories,
  fetchAdminProjectEditorBundle,
  publishAdminProject,
  regenerateProjectPreviewToken,
  restoreAdminProjectVersion,
  saveProjectAndSections,
  slugifyProjectTitle,
} from '../../../lib/queries/projectsAdmin';
import { LAYOUT_PRESET_CLASSES } from '../../../lib/layoutPresets';
import type {
  CategoryRow,
  CollaboratorItem,
  ContentVersionRow,
  LayoutPreset,
  LocalizedText,
  MediaRow,
  ProjectDiscipline,
  ProjectRow,
  ProjectStatus,
} from '../../../types/database';
import { useAdminAuth } from '../AdminAuthContext';
import { BilingualInput } from '../ui/BilingualInput';
import { StatusBadge } from '../ui/StatusBadge';
import { MediaPickerModal } from '../media/MediaPickerModal';
import { SectionBuilder } from './SectionBuilder';
import type { EditableSection } from './SectionContentEditor';

type EditorTab = 'general' | 'sections' | 'display' | 'seo_versions';

export const ProjectEditor: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { session } = useAdminAuth();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<EditorTab>('general');
  const [project, setProject] = useState<ProjectRow | null>(null);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [sections, setSections] = useState<EditableSection[]>([]);
  const [mediaMap, setMediaMap] = useState<Record<string, MediaRow>>({});
  const [versions, setVersions] = useState<ContentVersionRow[]>([]);

  // Editable project fields
  const [title, setTitle] = useState<LocalizedText>({ fr: '', en: '' });
  const [slug, setSlug] = useState('');
  const [subtitle, setSubtitle] = useState<LocalizedText>({ fr: '', en: '' });
  const [description, setDescription] = useState<LocalizedText>({ fr: '', en: '' });
  const [year, setYear] = useState('');
  const [discipline, setDiscipline] = useState<ProjectDiscipline>('photography');
  const [categoryLabel, setCategoryLabel] = useState<LocalizedText>({ fr: '', en: '' });
  const [clientOrg, setClientOrg] = useState('');
  const [myRole, setMyRole] = useState<LocalizedText>({ fr: '', en: '' });
  const [collaborators, setCollaborators] = useState<CollaboratorItem[]>([]);
  const [coverMediaId, setCoverMediaId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoCtaLabel, setVideoCtaLabel] = useState<LocalizedText>({
    fr: 'Voir la bande-annonce',
    en: 'Watch trailer',
  });
  const [layoutPreset, setLayoutPreset] = useState<LayoutPreset>('standard');
  const [showSelected, setShowSelected] = useState(true);
  const [showPhoto, setShowPhoto] = useState(false);
  const [showFilm, setShowFilm] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<ProjectStatus>('draft');
  const [seoTitle, setSeoTitle] = useState<LocalizedText>({ fr: '', en: '' });
  const [seoDesc, setSeoDesc] = useState<LocalizedText>({ fr: '', en: '' });
  const [seoImageId, setSeoImageId] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pickerMode, setPickerMode] = useState<'cover' | 'seo' | null>(null);

  const loadProject = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const [bundle, cats] = await Promise.all([
        fetchAdminProjectEditorBundle(projectId),
        fetchAdminCategories(),
      ]);
      setCategories(cats);
      if (!bundle) {
        setProject(null);
        setLoading(false);
        return;
      }

      const p = bundle.project;
      setProject(p);
      setTitle(p.title);
      setSlug(p.slug);
      setSubtitle(p.subtitle);
      setDescription(p.description);
      setYear(p.year);
      setDiscipline(p.primary_discipline);
      setCategoryLabel(p.category_label);
      setClientOrg(p.client_or_organization || '');
      setMyRole(p.my_role);
      setCollaborators(Array.isArray(p.collaborators) ? p.collaborators : []);
      setCoverMediaId(p.cover_media_id);
      setVideoUrl(p.external_video_url || '');
      setVideoCtaLabel(p.video_cta_label);
      setLayoutPreset(p.layout_preset);
      setShowSelected(p.show_in_selected_work);
      setShowPhoto(p.show_in_photography);
      setShowFilm(p.show_in_filmmaking);
      setIsFeatured(p.is_featured);
      setStatus(p.status);
      setSeoTitle(p.seo_title);
      setSeoDesc(p.seo_description);
      setSeoImageId(p.seo_image_id);

      setSelectedCategoryIds(bundle.categoryIds);
      setMediaMap(bundle.mediaMap);
      setVersions(bundle.versions);
      setSections(
        bundle.sections.map((sec) => ({
          localId: sec.id,
          id: sec.id,
          section_type: sec.section_type,
          title: sec.title,
          is_visible: sec.is_visible,
          media_id: sec.media_id,
          content: sec.content,
        }))
      );
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur chargement projet',
      });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const registerMedia = (media: MediaRow) => {
    setMediaMap((prev) => ({ ...prev, [media.id]: media }));
  };

  const buildPayload = (overrideStatus?: ProjectStatus) => ({
    title,
    slug,
    subtitle,
    description,
    year,
    primary_discipline: discipline,
    category_label: categoryLabel,
    client_or_organization: clientOrg.trim() || null,
    my_role: myRole,
    collaborators,
    cover_media_id: coverMediaId,
    external_video_url: videoUrl.trim() || null,
    video_cta_label: videoCtaLabel,
    layout_preset: layoutPreset,
    show_in_selected_work: showSelected,
    show_in_photography: showPhoto,
    show_in_filmmaking: showFilm,
    is_featured: isFeatured,
    status: overrideStatus ?? status,
    seo_title: seoTitle,
    seo_description: seoDesc,
    seo_image_id: seoImageId,
    categoryIds: selectedCategoryIds,
    sections: sections.map((sec, idx) => ({
      id: sec.id,
      section_type: sec.section_type,
      title: sec.title,
      sort_order: idx + 1,
      is_visible: sec.is_visible,
      media_id: sec.media_id,
      content: sec.content,
    })),
  });

  const handleSaveDraft = async (createSnapshot = true) => {
    if (!project) return;
    if (session.isOfflineDemo) {
      setFeedback({
        type: 'error',
        text: 'Sauvegarde impossible en mode démo hors-ligne. Connectez Supabase pour persister vos modifications.',
      });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const res = await saveProjectAndSections(project.id, buildPayload(), {
        createSnapshot,
        summary: status === 'draft' ? 'Brouillon enregistré' : 'Mise à jour enregistrée',
      });
      setFeedback({
        type: 'success',
        text: res.version
          ? `Modifications enregistrées (Version v${res.version}).`
          : 'Modifications enregistrées.',
      });
      await loadProject();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors de la sauvegarde',
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!project) return;
    if (session.isOfflineDemo) {
      setFeedback({
        type: 'error',
        text: 'Publication impossible en mode démo hors-ligne.',
      });
      return;
    }

    setPublishing(true);
    setFeedback(null);
    try {
      await saveProjectAndSections(project.id, buildPayload('published'));
      const ver = await publishAdminProject(project.id, 'Publication depuis CMS');
      setStatus('published');
      setFeedback({
        type: 'success',
        text: `Projet publié avec succès (Version v${ver}).`,
      });
      await loadProject();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors de la publication',
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleRestoreVersion = async (version: ContentVersionRow) => {
    if (session.isOfflineDemo) return;
    if (
      !confirm(
        `Restaurer la version v${version.version_number} ? Le projet passera en brouillon avec ce contenu.`
      )
    ) {
      return;
    }
    try {
      await restoreAdminProjectVersion(version.id);
      setFeedback({
        type: 'success',
        text: `Version v${version.version_number} restaurée en brouillon.`,
      });
      await loadProject();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur restauration version',
      });
    }
  };

  const handleRegeneratePreview = async () => {
    if (!project || session.isOfflineDemo) return;
    try {
      const nextToken = await regenerateProjectPreviewToken(project.id);
      setProject({ ...project, preview_token: nextToken });
      setFeedback({ type: 'success', text: 'Nouveau lien de prévisualisation généré (valide 7 jours).' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur génération token',
      });
    }
  };

  if (loading) {
    return <div className="py-12 text-sm text-white/50">Chargement de l’éditeur projet…</div>;
  }

  if (!project) {
    return (
      <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-8 text-center space-y-4">
        <p className="text-sm text-white/70">Projet introuvable.</p>
        <button
          type="button"
          onClick={() => navigate('/admin/projects')}
          className="px-4 py-2 text-xs bg-[#b5762f] rounded text-white"
        >
          Retour aux projets
        </button>
      </div>
    );
  }

  const coverMedia = coverMediaId ? mediaMap[coverMediaId] : null;
  const seoImage = seoImageId ? mediaMap[seoImageId] : null;
  const previewPath =
    project.status === 'published'
      ? `/projects/${slug || project.slug}`
      : `/projects/${slug || project.slug}?preview=${project.preview_token}`;

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1.5 text-xs text-white/55 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour à la liste des projets</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold text-white">
              {title.fr || title.en || 'Projet sans titre'}
            </h2>
            <StatusBadge status={status} isDemo={project.is_demo} />
            <span className="text-[11px] text-white/40">v{project.current_version}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={previewPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-3.5 py-2 rounded transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>Prévisualiser</span>
          </Link>

          <button
            type="button"
            onClick={() => handleSaveDraft(true)}
            disabled={saving || publishing}
            className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-medium px-3.5 py-2 rounded transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Enregistrement…' : 'Enregistrer (version)'}</span>
          </button>

          <button
            type="button"
            onClick={handlePublish}
            disabled={saving || publishing}
            className="inline-flex items-center gap-1.5 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2 rounded transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{publishing ? 'Publication…' : 'Publier'}</span>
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

      {/* Editor Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {(
          [
            { id: 'general', label: '1. Informations générales' },
            { id: 'sections', label: `2. Page Builder (${sections.length} sections)` },
            { id: 'display', label: '3. Couverture & Affichage' },
            { id: 'seo_versions', label: `4. SEO & Versions (${versions.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-[#b5762f] text-white'
                : 'bg-[#1a1a1a] text-white/70 hover:text-white border border-white/10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: GENERAL METADATA */}
      {activeTab === 'general' && (
        <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-5">
          <BilingualInput label="Titre du projet" value={title} onChange={setTitle} required />

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">
                Slug URL (/projects/…)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="flex-1 bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white font-mono"
                />
                <button
                  type="button"
                  onClick={() => setSlug(slugifyProjectTitle(title.fr || title.en))}
                  className="px-3 py-2 text-xs bg-white/10 hover:bg-white/20 rounded shrink-0"
                >
                  Générer
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Année</label>
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="2024 / Ongoing"
                  className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Statut</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
                >
                  <option value="draft">Brouillon</option>
                  <option value="published">Publié</option>
                  <option value="archived">Archivé</option>
                </select>
              </div>
            </div>
          </div>

          <BilingualInput label="Sous-titre / Accroche" value={subtitle} onChange={setSubtitle} />

          <BilingualInput
            label="Description / Synopsis"
            value={description}
            onChange={setDescription}
            multiline
            rows={4}
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">
                Discipline principale
              </label>
              <select
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value as ProjectDiscipline)}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              >
                <option value="graphic_design">Design Graphique</option>
                <option value="photography">Photographie</option>
                <option value="filmmaking">Cinéma & Films</option>
                <option value="multimedia">Multimédia & Numérique</option>
                <option value="communication">Communication Visuelle</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">
                Client / Organisation
              </label>
              <input
                type="text"
                value={clientOrg}
                onChange={(e) => setClientOrg(e.target.value)}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <BilingualInput
            label="Étiquette de catégorie affichée sur la carte"
            value={categoryLabel}
            onChange={setCategoryLabel}
          />

          <BilingualInput label="Mon rôle sur le projet" value={myRole} onChange={setMyRole} />

          {/* Categories M:N */}
          {categories.length > 0 && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-white/75">
                Catégories relationnelles
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const checked = selectedCategoryIds.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        setSelectedCategoryIds((prev) =>
                          checked ? prev.filter((id) => id !== cat.id) : [...prev, cat.id]
                        )
                      }
                      className={`px-3 py-1.5 rounded text-xs border transition-colors ${
                        checked
                          ? 'bg-[#b5762f]/20 border-[#b5762f] text-[#e9c88f]'
                          : 'bg-[#111] border-white/15 text-white/60 hover:text-white'
                      }`}
                    >
                      {cat.name.fr || cat.name.en}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Collaborators */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-white/75">
                Collaborateurs ({collaborators.length})
              </label>
              <button
                type="button"
                onClick={() =>
                  setCollaborators([...collaborators, { name: '', role: '' }])
                }
                className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter un collaborateur</span>
              </button>
            </div>

            {collaborators.map((collab, idx) => (
              <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={collab.name}
                  onChange={(e) => {
                    const next = [...collaborators];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setCollaborators(next);
                  }}
                  placeholder="Nom"
                  className="sm:col-span-5 bg-[#111] border border-white/20 rounded px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={typeof collab.role === 'string' ? collab.role : collab.role?.fr || ''}
                  onChange={(e) => {
                    const next = [...collaborators];
                    next[idx] = { ...next[idx], role: e.target.value };
                    setCollaborators(next);
                  }}
                  placeholder="Rôle"
                  className="sm:col-span-6 bg-[#111] border border-white/20 rounded px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => setCollaborators(collaborators.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 p-2 text-red-400 hover:text-red-300 justify-self-end"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PROJECT PAGE BUILDER */}
      {activeTab === 'sections' && (
        <SectionBuilder
          sections={sections}
          mediaMap={mediaMap}
          onChangeSections={setSections}
          onRegisterMedia={registerMedia}
        />
      )}

      {/* TAB 3: COVER, VIDEO & DISPLAY SETTINGS */}
      {activeTab === 'display' && (
        <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-6">
          {/* Cover image */}
          <div className="space-y-3">
            <label className="block text-xs font-medium text-white/75">Image de couverture</label>
            <div className="flex flex-wrap items-center gap-4">
              {coverMedia ? (
                <img
                  src={coverMedia.public_url}
                  alt={coverMedia.file_name}
                  className="w-48 h-32 object-cover rounded border border-white/15"
                />
              ) : (
                <div className="w-48 h-32 rounded border border-dashed border-white/20 flex items-center justify-center text-xs text-white/40">
                  Aucune couverture
                </div>
              )}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setPickerMode('cover')}
                  className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-3.5 py-2 rounded"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>{coverMedia ? 'Changer la couverture' : 'Choisir une image'}</span>
                </button>
                {coverMedia && (
                  <button
                    type="button"
                    onClick={() => setCoverMediaId(null)}
                    className="block text-xs text-red-400 hover:underline"
                  >
                    Retirer la couverture
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Layout Preset */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">
                Format de grille (Photographie / Cartes)
              </label>
              <select
                value={layoutPreset}
                onChange={(e) => setLayoutPreset(e.target.value as LayoutPreset)}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              >
                {Object.entries(LAYOUT_PRESET_CLASSES).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.labelFr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">
                URL Vidéo / Bande-annonce externe
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://vimeo.com/..."
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <BilingualInput
            label="Libellé du bouton vidéo"
            value={videoCtaLabel}
            onChange={setVideoCtaLabel}
          />

          {/* Placement Flags */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <p className="text-xs font-medium text-white/75">
              Emplacements sur le portfolio public
            </p>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-center gap-2.5 bg-[#111] border border-white/10 rounded p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSelected}
                  onChange={(e) => setShowSelected(e.target.checked)}
                />
                <span>Afficher dans « Projets & Récits » (Selected Work)</span>
              </label>
              <label className="flex items-center gap-2.5 bg-[#111] border border-white/10 rounded p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPhoto}
                  onChange={(e) => setShowPhoto(e.target.checked)}
                />
                <span>Afficher dans « Photographie » (Séries Visuelles)</span>
              </label>
              <label className="flex items-center gap-2.5 bg-[#111] border border-white/10 rounded p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showFilm}
                  onChange={(e) => setShowFilm(e.target.checked)}
                />
                <span>Afficher dans « Cinéma & Films »</span>
              </label>
              <label className="flex items-center gap-2.5 bg-[#111] border border-white/10 rounded p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span>Mettre en avant (Projet phare / Featured)</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SEO, PREVIEW TOKEN & VERSION HISTORY */}
      {activeTab === 'seo_versions' && (
        <div className="space-y-6">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-5">
            <h3 className="text-sm font-semibold text-white">Métadonnées SEO (FR / EN)</h3>
            <BilingualInput label="Titre SEO" value={seoTitle} onChange={setSeoTitle} />
            <BilingualInput
              label="Description SEO"
              value={seoDesc}
              onChange={setSeoDesc}
              multiline
              rows={2}
            />

            <div className="flex flex-wrap items-center gap-4">
              {seoImage && (
                <img
                  src={seoImage.public_url}
                  alt=""
                  className="w-32 h-20 object-cover rounded border border-white/15"
                />
              )}
              <button
                type="button"
                onClick={() => setPickerMode('seo')}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-2 rounded"
              >
                <ImageIcon className="w-4 h-4" />
                <span>{seoImage ? 'Changer l’image OpenGraph' : 'Image OpenGraph dédiée'}</span>
              </button>
            </div>
          </div>

          <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Lien de prévisualisation sécurisé
                </h3>
                <p className="text-xs text-white/50">
                  Permet de partager un brouillon avant publication sans exposer le projet publiquement.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRegeneratePreview}
                disabled={session.isOfflineDemo}
                className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded disabled:opacity-40"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Régénérer le jeton</span>
              </button>
            </div>
            <code className="block bg-[#111] border border-white/10 rounded px-3 py-2 text-xs text-[#e9c88f] break-all">
              {previewPath}
            </code>
          </div>

          <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-[#b5762f]" />
              <span>Historique des versions ({versions.length})</span>
            </h3>

            {versions.length === 0 ? (
              <p className="text-xs text-white/45">
                Aucune version enregistrée pour le moment. Cliquez sur « Enregistrer (version) » ou « Publier » pour créer un instantané restaurable.
              </p>
            ) : (
              <div className="space-y-2">
                {versions.map((ver) => (
                  <div
                    key={ver.id}
                    className="flex flex-wrap items-center justify-between gap-3 bg-[#111] border border-white/10 rounded px-4 py-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#e9c88f]">v{ver.version_number}</span>
                        <StatusBadge status={ver.status_at_snapshot} />
                        <span className="text-white/80">{ver.change_summary || 'Instantané'}</span>
                      </div>
                      <p className="text-[11px] text-white/45">
                        {new Date(ver.created_at).toLocaleString('fr-FR')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreVersion(ver)}
                      disabled={session.isOfflineDemo}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white disabled:opacity-40"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restaurer</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(pickerMode)}
        onClose={() => setPickerMode(null)}
        onSelect={(media) => {
          registerMedia(media);
          if (pickerMode === 'cover') setCoverMediaId(media.id);
          if (pickerMode === 'seo') setSeoImageId(media.id);
        }}
        allowedType="image"
        defaultFolder={discipline === 'photography' ? 'photography' : discipline === 'filmmaking' ? 'films' : 'projects'}
        title={
          pickerMode === 'seo'
            ? 'Choisir l’image OpenGraph / SEO'
            : 'Choisir l’image de couverture'
        }
      />
    </div>
  );
};
