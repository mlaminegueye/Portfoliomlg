import React, { useEffect, useState } from 'react';
import { Users, Plus, Save, Trash2, GripVertical } from 'lucide-react';
import {
  deleteEngagementRow,
  fetchAdminEngagements,
  reorderTableRows,
  saveEngagementRow,
} from '../../../lib/queries/cmsAdmin';
import { reorderArray } from '../../../lib/reorder';
import type { EngagementRow, PublishStatus } from '../../../types/database';
import { useAdminAuth } from '../AdminAuthContext';
import { BilingualInput } from '../ui/BilingualInput';
import { StatusBadge } from '../ui/StatusBadge';

export const CommunityManager: React.FC = () => {
  const { session } = useAdminAuth();
  const [items, setItems] = useState<EngagementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchAdminEngagements()
      .then((data) => {
        setItems(data);
        setLoading(false);
      })
      .catch((err) => {
        setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur chargement' });
        setLoading(false);
      });
  }, []);

  const handleAdd = () => {
    const draft: EngagementRow = {
      id: `local-${Date.now()}`,
      year_label: new Date().getFullYear().toString(),
      title: { fr: 'Nouvelle initiative', en: 'New initiative' },
      category: { fr: 'Communauté', en: 'Community' },
      organization: null,
      description: { fr: '', en: '' },
      cover_media_id: null,
      linked_project_id: null,
      sort_order: items.length + 1,
      status: 'published',
      is_demo: false,
      created_at: '',
      updated_at: '',
    };
    setItems([draft, ...items]);
  };

  const updateItem = (idx: number, patch: Partial<EngagementRow>) => {
    const next = [...items];
    next[idx] = { ...next[idx], ...patch };
    setItems(next);
  };

  const handleSave = async (item: EngagementRow, idx: number) => {
    if (session.isOfflineDemo) {
      setFeedback({ type: 'error', text: 'Sauvegarde impossible en mode démo hors-ligne.' });
      return;
    }
    setSavingId(item.id);
    try {
      const saved = await saveEngagementRow({ ...item, sort_order: idx + 1 });
      updateItem(idx, saved);
      setFeedback({ type: 'success', text: 'Initiative enregistrée.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur sauvegarde' });
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (item: EngagementRow) => {
    if (item.id.startsWith('local-')) {
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      return;
    }
    if (session.isOfflineDemo) return;
    if (!confirm('Supprimer cette initiative ?')) return;
    try {
      await deleteEngagementRow(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setFeedback({ type: 'success', text: 'Initiative supprimée.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur suppression' });
    }
  };

  const handleDrop = async (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) return;
    const reordered = reorderArray<EngagementRow>(items, dragIndex, targetIdx);
    setItems(reordered);
    setDragIndex(null);
    if (!session.isOfflineDemo) {
      const persistedIds = reordered.filter((i) => !i.id.startsWith('local-')).map((i) => i.id);
      if (persistedIds.length > 0) {
        await reorderTableRows('engagements', persistedIds).catch(() => {});
      }
    }
  };

  if (loading) {
    return <div className="py-12 text-sm text-white/50">Chargement des initiatives…</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#b5762f]" />
            <span>Communauté & Engagement ({items.length})</span>
          </h2>
          <p className="text-xs text-white/55 mt-1">
            Médiation scientifique, ateliers, initiatives éducatives et projets culturels.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2 rounded"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter une initiative</span>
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

      <div className="space-y-4">
        {items.map((item, idx) => (
          <div
            key={item.id}
            draggable
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(idx)}
            className="bg-[#1a1a1a] border border-white/10 rounded-lg p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <GripVertical className="w-4 h-4 text-white/35 cursor-grab" />
                <span className="text-xs font-semibold text-white/60">Initiative #{idx + 1}</span>
                <StatusBadge status={item.status} isDemo={item.is_demo} />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSave(item, idx)}
                  disabled={savingId === item.id}
                  className="inline-flex items-center gap-1.5 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs px-3 py-1.5 rounded font-medium"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingId === item.id ? 'Enregistrement…' : 'Enregistrer'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="p-1.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Année / Période</label>
                <input
                  type="text"
                  value={item.year_label}
                  onChange={(e) => updateItem(idx, { year_label: e.target.value })}
                  className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Organisation</label>
                <input
                  type="text"
                  value={item.organization || ''}
                  onChange={(e) => updateItem(idx, { organization: e.target.value })}
                  className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Statut</label>
                <select
                  value={item.status}
                  onChange={(e) => updateItem(idx, { status: e.target.value as PublishStatus })}
                  className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
                >
                  <option value="published">Publié</option>
                  <option value="draft">Brouillon</option>
                </select>
              </div>
            </div>

            <BilingualInput
              label="Titre de l’initiative"
              value={item.title}
              onChange={(title) => updateItem(idx, { title })}
            />
            <BilingualInput
              label="Description"
              value={item.description}
              onChange={(description) => updateItem(idx, { description })}
              multiline
              rows={2}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
