import React, { useEffect, useState, useCallback } from 'react';
import {
  Upload,
  Search,
  Image as ImageIcon,
  FileText,
  Film,
  Trash2,
  Copy,
  Check,
  Link2,
  Edit3,
  X,
} from 'lucide-react';
import {
  deleteMediaAsset,
  fetchMediaLibrary,
  registerExternalMediaUrl,
  updateMediaMetadata,
  uploadMediaToStorage,
} from '../../../lib/queries/media';
import type { LocalizedText, MediaRow, MediaType } from '../../../types/database';
import { useAdminAuth } from '../AdminAuthContext';
import { BilingualInput } from '../ui/BilingualInput';

const FOLDERS = [
  { id: 'all', label: 'Tous les dossiers' },
  { id: 'profile', label: 'Profil & Portraits' },
  { id: 'projects', label: 'Projets' },
  { id: 'photography', label: 'Photographie' },
  { id: 'films', label: 'Films' },
  { id: 'collaborations', label: 'Collaborations' },
  { id: 'editions', label: 'Éditions PDF' },
  { id: 'general', label: 'Général' },
];

export const MediaLibrary: React.FC = () => {
  const { session } = useAdminAuth();
  const [items, setItems] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [folderFilter, setFolderFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<MediaType | 'all'>('all');
  const [search, setSearch] = useState('');

  // Upload state
  const [uploadFolder, setUploadFolder] = useState('projects');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // External URL modal
  const [showExternalForm, setShowExternalForm] = useState(false);
  const [extUrl, setExtUrl] = useState('');
  const [extName, setExtName] = useState('');
  const [extType, setExtType] = useState<MediaType>('image');
  const [extCredits, setExtCredits] = useState('');

  // Metadata edit modal
  const [editing, setEditing] = useState<MediaRow | null>(null);
  const [editAlt, setEditAlt] = useState<LocalizedText>({ fr: '', en: '' });
  const [editCaption, setEditCaption] = useState<LocalizedText>({ fr: '', en: '' });
  const [editCredits, setEditCredits] = useState('');
  const [editFolder, setEditFolder] = useState('general');
  const [savingMeta, setSavingMeta] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMediaLibrary({
        folder: folderFilter,
        mediaType: typeFilter,
        search,
      });
      setItems(data);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur chargement médiathèque',
      });
    } finally {
      setLoading(false);
    }
  }, [folderFilter, typeFilter, search]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    if (session.isOfflineDemo) {
      setFeedback({
        type: 'error',
        text: 'Téléversement impossible en mode démo hors-ligne. Connectez Supabase pour activer Storage.',
      });
      return;
    }

    setUploading(true);
    setFeedback(null);
    let count = 0;
    try {
      for (const file of Array.from(fileList)) {
        await uploadMediaToStorage(file, { folder: uploadFolder });
        count += 1;
      }
      setFeedback({
        type: 'success',
        text: `${count} fichier(s) téléversé(s) dans Supabase Storage.`,
      });
      await loadMedia();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors du téléversement',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleAddExternal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (session.isOfflineDemo) {
      setFeedback({
        type: 'error',
        text: 'Ajout impossible en mode démo hors-ligne.',
      });
      return;
    }
    try {
      await registerExternalMediaUrl({
        url: extUrl,
        fileName: extName || 'media-externe',
        mediaType: extType,
        folder: uploadFolder,
        credits: extCredits,
      });
      setShowExternalForm(false);
      setExtUrl('');
      setExtName('');
      setExtCredits('');
      setFeedback({ type: 'success', text: 'Média externe enregistré.' });
      await loadMedia();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur ajout média externe',
      });
    }
  };

  const openEditor = (media: MediaRow) => {
    setEditing(media);
    setEditAlt(media.alt_text || { fr: '', en: '' });
    setEditCaption(media.caption || { fr: '', en: '' });
    setEditCredits(media.credits || '');
    setEditFolder(media.folder || 'general');
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || session.isOfflineDemo) return;
    setSavingMeta(true);
    try {
      await updateMediaMetadata(editing.id, {
        alt_text: editAlt,
        caption: editCaption,
        credits: editCredits.trim() || null,
        folder: editFolder,
      });
      setEditing(null);
      setFeedback({ type: 'success', text: 'Métadonnées du média mises à jour.' });
      await loadMedia();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur sauvegarde métadonnées',
      });
    } finally {
      setSavingMeta(false);
    }
  };

  const handleDelete = async (media: MediaRow) => {
    if (session.isOfflineDemo) {
      setFeedback({ type: 'error', text: 'Suppression désactivée en mode démo hors-ligne.' });
      return;
    }
    if (!confirm(`Supprimer définitivement « ${media.file_name} » ?`)) return;
    try {
      await deleteMediaAsset(media);
      setItems((prev) => prev.filter((item) => item.id !== media.id));
      setFeedback({ type: 'success', text: 'Média supprimé.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur suppression média',
      });
    }
  };

  const handleCopyUrl = (media: MediaRow) => {
    navigator.clipboard.writeText(media.public_url);
    setCopiedId(media.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#b5762f]" />
            <span>Médiathèque ({items.length})</span>
          </h2>
          <p className="text-xs text-white/55 mt-1">
            Images, galeries, documents PDF et URLs vidéo gérés via Supabase Storage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowExternalForm(!showExternalForm)}
          className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-3.5 py-2 rounded transition-colors"
        >
          <Link2 className="w-4 h-4" />
          <span>Ajouter une URL externe</span>
        </button>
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

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed rounded-lg p-6 transition-colors ${
          dragActive
            ? 'border-[#b5762f] bg-[#b5762f]/10'
            : 'border-white/15 bg-[#1a1a1a] hover:border-white/30'
        }`}
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-[#b5762f]/20 text-[#e9c88f] flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">
                {uploading
                  ? 'Téléversement vers Supabase Storage en cours…'
                  : 'Glissez-déposez vos images ou PDF ici'}
              </p>
              <p className="text-xs text-white/50 mt-0.5">
                Images (JPG, PNG, WebP, AVIF ≤ 15 Mo) · Documents PDF (≤ 30 Mo)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value)}
              className="bg-[#111] border border-white/20 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#b5762f]"
              aria-label="Dossier de destination"
            >
              {FOLDERS.filter((f) => f.id !== 'all').map((f) => (
                <option key={f.id} value={f.id}>
                  Dossier : {f.label}
                </option>
              ))}
            </select>

            <label className="cursor-pointer bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2 rounded transition-colors shrink-0">
              <span>Choisir des fichiers</span>
              <input
                type="file"
                multiple
                accept="image/*,application/pdf,video/mp4,video/webm"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
                disabled={uploading}
              />
            </label>
          </div>
        </div>
      </div>

      {/* External URL form */}
      {showExternalForm && (
        <form
          onSubmit={handleAddExternal}
          className="bg-[#1a1a1a] border border-white/10 rounded-lg p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#e9c88f]">
              Enregistrer un média externe (URL image / vidéo / PDF)
            </h3>
            <button type="button" onClick={() => setShowExternalForm(false)}>
              <X className="w-4 h-4 text-white/50 hover:text-white" />
            </button>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="url"
              required
              value={extUrl}
              onChange={(e) => setExtUrl(e.target.value)}
              placeholder="https://..."
              className="sm:col-span-2 bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
            />
            <select
              value={extType}
              onChange={(e) => setExtType(e.target.value as MediaType)}
              className="bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
            >
              <option value="image">Image</option>
              <option value="video">Vidéo</option>
              <option value="pdf">Document PDF</option>
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={extName}
              onChange={(e) => setExtName(e.target.value)}
              placeholder="Nom du fichier / titre"
              className="bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
            />
            <input
              type="text"
              value={extCredits}
              onChange={(e) => setExtCredits(e.target.value)}
              placeholder="Crédits (optionnel)"
              className="bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
            />
          </div>
          <button
            type="submit"
            className="bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2 rounded"
          >
            Enregistrer le lien
          </button>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-white/40 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, alt ou crédits…"
            className="w-full bg-[#1a1a1a] border border-white/15 rounded pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#b5762f]"
          />
        </div>

        <select
          value={folderFilter}
          onChange={(e) => setFolderFilter(e.target.value)}
          className="bg-[#1a1a1a] border border-white/15 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#b5762f]"
        >
          {FOLDERS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as MediaType | 'all')}
          className="bg-[#1a1a1a] border border-white/15 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#b5762f]"
        >
          <option value="all">Tous types</option>
          <option value="image">Images</option>
          <option value="pdf">Documents PDF</option>
          <option value="video">Vidéos</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <p className="text-sm text-white/50 py-10 text-center">Chargement des médias…</p>
      ) : items.length === 0 ? (
        <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-10 text-center text-sm text-white/50">
          Aucun média trouvé pour ces filtres.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((media) => (
            <div
              key={media.id}
              className="bg-[#1a1a1a] border border-white/10 rounded-lg overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-black/50 relative overflow-hidden flex items-center justify-center">
                {media.media_type === 'image' ? (
                  <img
                    src={media.public_url}
                    alt={media.alt_text?.fr || media.file_name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : media.media_type === 'pdf' ? (
                  <FileText className="w-10 h-10 text-[#e9c88f]" />
                ) : (
                  <Film className="w-10 h-10 text-[#e9c88f]" />
                )}

                <span className="absolute top-2 left-2 text-[10px] px-1.5 py-0.5 rounded bg-black/70 text-white/80">
                  {media.folder}
                </span>
                {media.is_demo && (
                  <span className="absolute top-2 right-2 text-[10px] px-1.5 py-0.5 rounded bg-purple-600/85 text-white font-semibold">
                    DÉMO
                  </span>
                )}
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-white truncate" title={media.file_name}>
                    {media.file_name}
                  </p>
                  {media.credits && (
                    <p className="text-[10px] text-white/45 truncate mt-0.5">
                      © {media.credits}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(media)}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/15 text-white/70 hover:text-white"
                      title="Copier l'URL"
                    >
                      {copiedId === media.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditor(media)}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/15 text-white/70 hover:text-white"
                      title="Éditer alt, légende & crédits"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(media)}
                    className="p-1.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400"
                    title="Supprimer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Metadata Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMeta}
            className="w-full max-w-xl bg-[#1a1a1a] border border-white/15 rounded-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-semibold text-white truncate">
                Métadonnées : {editing.file_name}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5 text-white/50 hover:text-white" />
              </button>
            </div>

            <BilingualInput
              label="Texte alternatif (Alt text)"
              value={editAlt}
              onChange={setEditAlt}
            />

            <BilingualInput
              label="Légende (Caption)"
              value={editCaption}
              onChange={setEditCaption}
              multiline
              rows={2}
            />

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Crédits</label>
                <input
                  type="text"
                  value={editCredits}
                  onChange={(e) => setEditCredits(e.target.value)}
                  className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Dossier</label>
                <select
                  value={editFolder}
                  onChange={(e) => setEditFolder(e.target.value)}
                  className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                >
                  {FOLDERS.filter((f) => f.id !== 'all').map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs bg-white/10 hover:bg-white/20 rounded"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={savingMeta || session.isOfflineDemo}
                className="px-4 py-2 text-xs bg-[#b5762f] hover:bg-[#9a6225] rounded font-medium disabled:opacity-50"
              >
                {savingMeta ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
