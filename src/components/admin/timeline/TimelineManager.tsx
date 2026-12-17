import React, { useEffect, useState } from 'react';
import { GraduationCap, Plus, Save, Trash2, GripVertical } from 'lucide-react';
import {
  deleteExperienceRow,
  fetchAdminExperiences,
  reorderTableRows,
  saveExperienceRow,
} from '../../../lib/queries/cmsAdmin';
import { reorderArray } from '../../../lib/reorder';
import type { ExperienceRow, ExperienceType, PublishStatus } from '../../../types/database';
import { useAdminAuth } from '../AdminAuthContext';
import { BilingualInput } from '../ui/BilingualInput';
import { StatusBadge } from '../ui/StatusBadge';

export const TimelineManager: React.FC = () => {
  const { session } = useAdminAuth();
  const [items, setItems] = useState<ExperienceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchAdminExperiences()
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
    const draft: ExperienceRow = {
      id: `local-${Date.now()}`,
      experience_type: 'professional',
      title: { fr: 'Nouvelle étape', en: 'New milestone' },
      organization: '',
      location: 'Dakar, Sénégal',
      period_label: new Date().getFullYear().toString(),
      start_date: null,
      end_date: null,
      is_current: false,
      description: { fr: '', en: '' },
      sort_order: items.length + 1,
      status: 'published',
      is_demo: false,
      created_at: '',
      updated_at: '',
    };
    setItems([draft, ...items]);
  };

  const updateItem = (idx: number, patch: Partial<ExperienceRow>) => {
    const next = [...items];
    next[idx] = { ...next[idx], ...patch };
    setItems(next);
  };

  const handleSave = async (item: ExperienceRow, idx: number) => {
    if (session.isOfflineDemo) {
      setFeedback({ type: 'error', text: 'Sauvegarde impossible en mode démo hors-ligne.' });
      return;
    }
    setSavingId(item.id);
    try {
      const saved = await saveExperienceRow({ ...item, sort_order: idx + 1 });
      updateItem(idx, saved);
      setFeedback({ type: 'success', text: 'Étape de parcours enregistrée.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur sauvegarde' });
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (item: ExperienceRow) => {
    if (item.id.startsWith('local-')) {
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      return;
    }
    if (session.isOfflineDemo) return;
    if (!confirm('Supprimer cette étape du parcours ?')) return;
    try {
      await deleteExperienceRow(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setFeedback({ type: 'success', text: 'Étape supprimée.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur suppression' });
    }
  };

  const handleDrop = async (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) return;
    const reordered = reorderArray<ExperienceRow>(items, dragIndex, targetIdx);
    setItems(reordered);
    setDragIndex(null);
    if (!session.isOfflineDemo) {
      const ids = reordered.filter((i) => !i.id.startsWith('local-')).map((i) => i.id);
      if (ids.length > 0) await reorderTableRows('experiences', ids).catch(() => {});
    }
  };

  if (loading) {
    return <div className="py-12 text-sm text-white/50">Chargement du parcours…</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#b5762f]" />
            <span>Parcours Académique & Professionnel ({items.length})</span>
          </h2>
          <p className="text-xs text-white/55 mt-1">
            Diplômes, expériences professionnelles, résidences, expositions et distinctions.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2 rounded"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter une étape</span>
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
                <span className="text-xs font-semibold text-white/60">Étape #{idx + 1}</span>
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
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Type</label>
                <select
                  value={item.experience_type}
                  onChange={(e) =>
                    updateItem(idx, { experience_type: e.target.value as ExperienceType })
                  }
                  className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
                >
                  <option value="professional">Professionnel</option>
                  <option value="academic">Académique</option>
                  <option value="residency">Résidence</option>
                  <option value="exhibition">Exposition</option>
                  <option value="award">Prix / Bourse</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Période</label>
                <input
                  type="text"
                  value={item.period_label}
                  onChange={(e) => updateItem(idx, { period_label: e.target.value })}
                  placeholder="2021–Présent"
                  className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Institution / Structure</label>
                <input
                  type="text"
                  value={item.organization || ''}
                  onChange={(e) => updateItem(idx, { organization: e.target.value })}
                  className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/75 mb-1">Lieu & Statut</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={item.location || ''}
                    onChange={(e) => updateItem(idx, { location: e.target.value })}
                    placeholder="Dakar"
                    className="flex-1 bg-[#111] border border-white/20 rounded px-2 py-2 text-xs text-white"
                  />
                  <select
                    value={item.status}
                    onChange={(e) => updateItem(idx, { status: e.target.value as PublishStatus })}
                    className="bg-[#111] border border-white/20 rounded px-2 py-2 text-xs text-white"
                  >
                    <option value="published">Publié</option>
                    <option value="draft">Brouillon</option>
                  </select>
                </div>
              </div>
            </div>

            <BilingualInput
              label="Intitulé / Diplôme / Poste"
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
