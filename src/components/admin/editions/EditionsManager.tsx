import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  Edit3,
  Eye,
  Trash2,
  Copy,
  Check,
  GripVertical,
} from 'lucide-react';
import {
  createAdminEdition,
  deleteAdminEdition,
  fetchAdminEditions,
  reorderTableRows,
} from '../../../lib/queries/cmsAdmin';
import { reorderArray } from '../../../lib/reorder';
import type { EditionType, PortfolioEditionRow } from '../../../types/database';
import { useAdminAuth } from '../AdminAuthContext';
import { StatusBadge } from '../ui/StatusBadge';
import { BilingualInput } from '../ui/BilingualInput';

const EDITION_TYPES: Array<{ value: EditionType; label: string }> = [
  { value: 'photography', label: 'Candidatures Photographie' },
  { value: 'documentary_filmmaking', label: 'Cinéma Documentaire' },
  { value: 'graphic_design', label: 'Design Graphique' },
  { value: 'academic', label: 'Candidatures Académiques / Master' },
  { value: 'scholarships_fellowships', label: 'Bourses & Fellowships' },
  { value: 'artist_residencies', label: 'Résidences d’Artistes' },
  { value: 'general', label: 'Sélection générale' },
];

export const EditionsManager: React.FC = () => {
  const navigate = useNavigate();
  const { session } = useAdminAuth();
  const [editions, setEditions] = useState<PortfolioEditionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState({ fr: '', en: '' });
  const [newType, setNewType] = useState<EditionType>('photography');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchAdminEditions()
      .then((data) => {
        setEditions(data);
        setLoading(false);
      })
      .catch((err) => {
        setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur chargement' });
        setLoading(false);
      });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (session.isOfflineDemo) {
      setFeedback({ type: 'error', text: 'Création impossible en mode démo hors-ligne.' });
      return;
    }
    if (!newTitle.fr.trim() && !newTitle.en.trim()) return;
    try {
      const created = await createAdminEdition({
        title: {
          fr: newTitle.fr.trim() || newTitle.en.trim(),
          en: newTitle.en.trim() || newTitle.fr.trim(),
        },
        edition_type: newType,
      });
      navigate(`/admin/editions/${created.id}`);
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur création' });
    }
  };

  const handleDelete = async (ed: PortfolioEditionRow) => {
    if (session.isOfflineDemo) return;
    if (!confirm(`Supprimer l’édition « ${ed.title.fr || ed.title.en} » ?`)) return;
    try {
      await deleteAdminEdition(ed.id);
      setEditions((prev) => prev.filter((item) => item.id !== ed.id));
      setFeedback({ type: 'success', text: 'Édition supprimée.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur suppression' });
    }
  };

  const handleDrop = async (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) return;
    const reordered = reorderArray<PortfolioEditionRow>(editions, dragIndex, targetIdx);
    setEditions(reordered);
    setDragIndex(null);
    if (!session.isOfflineDemo) {
      await reorderTableRows('portfolio_editions', reordered.map((e) => e.id)).catch(() => {});
    }
  };

  const copyEditionUrl = (ed: PortfolioEditionRow) => {
    const url = `${window.location.origin}/editions/${ed.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(ed.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return <div className="py-12 text-sm text-white/50">Chargement des éditions…</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#b5762f]" />
            <span>Éditions de Portfolio ({editions.length})</span>
          </h2>
          <p className="text-xs text-white/55 mt-1">
            Sélections indépendantes pour candidatures, bourses, résidences et jurys avec URL dédiée.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(!creating)}
          className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2 rounded"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle édition</span>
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

      {creating && (
        <form
          onSubmit={handleCreate}
          className="bg-[#1a1a1a] border border-[#b5762f]/40 rounded-lg p-5 space-y-4"
        >
          <h3 className="text-sm font-semibold text-[#e9c88f]">
            Créer une nouvelle édition de portfolio
          </h3>
          <BilingualInput label="Titre de l’édition" value={newTitle} onChange={setNewTitle} required />
          <div>
            <label className="block text-xs font-medium text-white/75 mb-1">
              Type de candidature / sélection
            </label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as EditionType)}
              className="bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
            >
              {EDITION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="px-4 py-2 text-xs bg-white/10 hover:bg-white/20 rounded"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs bg-[#b5762f] hover:bg-[#9a6225] rounded font-medium text-white"
            >
              Créer et configurer
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {editions.map((ed, idx) => {
          const typeLabel =
            EDITION_TYPES.find((t) => t.value === ed.edition_type)?.label || ed.edition_type;
          const previewHref =
            ed.status === 'draft'
              ? `/editions/${ed.slug}?preview=${ed.preview_token}`
              : `/editions/${ed.slug}`;

          return (
            <div
              key={ed.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(idx)}
              className="bg-[#1a1a1a] border border-white/10 hover:border-white/25 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <GripVertical className="w-4 h-4 text-white/35 cursor-grab mt-1 shrink-0" />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/admin/editions/${ed.id}`}
                      className="text-sm font-semibold text-white hover:text-[#e9c88f]"
                    >
                      {ed.title.fr || ed.title.en}
                    </Link>
                    <StatusBadge status={ed.status} isDemo={ed.is_demo} />
                  </div>
                  <p className="text-[11px] text-white/50">
                    {typeLabel} · <span className="font-mono text-[#e9c88f]">/editions/{ed.slug}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => copyEditionUrl(ed)}
                  className="p-2 rounded bg-white/5 hover:bg-white/15 text-white/75"
                  title="Copier le lien partageable"
                >
                  {copiedId === ed.id ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
                <Link
                  to={previewHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded bg-white/5 hover:bg-white/15 text-white/75"
                  title="Ouvrir l’édition"
                >
                  <Eye className="w-4 h-4" />
                </Link>
                <Link
                  to={`/admin/editions/${ed.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Configurer</span>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(ed)}
                  className="p-2 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
