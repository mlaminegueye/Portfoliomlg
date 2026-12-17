import React, { useEffect, useState } from 'react';
import { Handshake, Plus, Save, Trash2, Image as ImageIcon, GripVertical } from 'lucide-react';
import {
  deleteCollaborationRow,
  fetchAdminCollaborations,
  reorderTableRows,
  saveCollaborationRow,
} from '../../../lib/queries/cmsAdmin';
import { reorderArray } from '../../../lib/reorder';
import type { CollaborationRow, MediaRow, PublishStatus } from '../../../types/database';
import { useAdminAuth } from '../AdminAuthContext';
import { BilingualInput } from '../ui/BilingualInput';
import { StatusBadge } from '../ui/StatusBadge';
import { MediaPickerModal } from '../media/MediaPickerModal';

export const CollaborationsManager: React.FC = () => {
  const { session } = useAdminAuth();
  const [items, setItems] = useState<CollaborationRow[]>([]);
  const [mediaMap, setMediaMap] = useState<Record<string, MediaRow>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchAdminCollaborations()
      .then((res) => {
        setItems(res.items);
        setMediaMap(res.mediaMap);
        setLoading(false);
      })
      .catch((err) => {
        setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur chargement' });
        setLoading(false);
      });
  }, []);

  const handleAdd = () => {
    const draft: CollaborationRow = {
      id: `local-${Date.now()}`,
      name: 'Nouveau partenaire',
      role_or_nature: { fr: '', en: '' },
      category: '',
      year_label: new Date().getFullYear().toString(),
      description: { fr: '', en: '' },
      website_url: '',
      logo_media_id: null,
      is_featured: true,
      sort_order: items.length + 1,
      status: 'published',
      is_demo: false,
      created_at: '',
      updated_at: '',
    };
    setItems([draft, ...items]);
  };

  const updateItem = (idx: number, patch: Partial<CollaborationRow>) => {
    const next = [...items];
    next[idx] = { ...next[idx], ...patch };
    setItems(next);
  };

  const handleSave = async (item: CollaborationRow, idx: number) => {
    if (session.isOfflineDemo) {
      setFeedback({ type: 'error', text: 'Sauvegarde impossible en mode démo hors-ligne.' });
      return;
    }
    setSavingId(item.id);
    try {
      const saved = await saveCollaborationRow({ ...item, sort_order: idx + 1 });
      updateItem(idx, saved);
      setFeedback({ type: 'success', text: 'Collaboration enregistrée.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur sauvegarde' });
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (item: CollaborationRow) => {
    if (item.id.startsWith('local-')) {
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      return;
    }
    if (session.isOfflineDemo) return;
    if (!confirm(`Supprimer la collaboration « ${item.name} » ?`)) return;
    try {
      await deleteCollaborationRow(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setFeedback({ type: 'success', text: 'Collaboration supprimée.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur suppression' });
    }
  };

  const handleDrop = async (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) return;
    const reordered = reorderArray<CollaborationRow>(items, dragIndex, targetIdx);
    setItems(reordered);
    setDragIndex(null);
    if (!session.isOfflineDemo) {
      const ids = reordered.filter((i) => !i.id.startsWith('local-')).map((i) => i.id);
      if (ids.length > 0) await reorderTableRows('collaborations', ids).catch(() => {});
    }
  };

  if (loading) {
    return <div className="py-12 text-sm text-white/50">Chargement des collaborations…</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Handshake className="w-5 h-5 text-[#b5762f]" />
            <span>Collaborations ({items.length})</span>
          </h2>
          <p className="text-xs text-white/55 mt-1">
            Partenaires, institutions, collectifs, clients et logos associés.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2 rounded"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un partenaire</span>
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
        {items.map((item, idx) => {
          const logo = item.logo_media_id ? mediaMap[item.logo_media_id] : null;
          return (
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
                  <span className="text-xs font-semibold text-white/60">#{idx + 1}</span>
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

              <div className="grid sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-white/75 mb-1">
                    Nom de l’organisation / partenaire
                  </label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateItem(idx, { name: e.target.value })}
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/75 mb-1">Année(s)</label>
                  <input
                    type="text"
                    value={item.year_label || ''}
                    onChange={(e) => updateItem(idx, { year_label: e.target.value })}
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

              <div className="grid sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-xs font-medium text-white/75 mb-1">Site web</label>
                  <input
                    type="url"
                    value={item.website_url || ''}
                    onChange={(e) => updateItem(idx, { website_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
                  />
                </div>
                <div className="flex items-center gap-3">
                  {logo && (
                    <img
                      src={logo.public_url}
                      alt={item.name}
                      className="h-10 w-16 object-contain bg-white/10 rounded p-1"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setPickerIndex(idx)}
                    className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-xs px-3 py-2 rounded"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{logo ? 'Changer le logo' : 'Ajouter un logo'}</span>
                  </button>
                </div>
              </div>

              <BilingualInput
                label="Nature de la collaboration / Rôle"
                value={item.role_or_nature}
                onChange={(role_or_nature) => updateItem(idx, { role_or_nature })}
              />
              <BilingualInput
                label="Description"
                value={item.description}
                onChange={(description) => updateItem(idx, { description })}
                multiline
                rows={2}
              />
            </div>
          );
        })}
      </div>

      <MediaPickerModal
        open={pickerIndex !== null}
        onClose={() => setPickerIndex(null)}
        onSelect={(media) => {
          setMediaMap((prev) => ({ ...prev, [media.id]: media }));
          if (pickerIndex !== null) updateItem(pickerIndex, { logo_media_id: media.id });
        }}
        allowedType="image"
        defaultFolder="collaborations"
        title="Choisir le logo partenaire"
      />
    </div>
  );
};
