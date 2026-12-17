import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  GripVertical,
  Edit3,
  Eye,
  Trash2,
  ArrowUp,
  ArrowDown,
  Briefcase,
  Palette,
  Camera,
  Film,
  Save,
} from 'lucide-react';
import {
  createAdminProject,
  deleteAdminProject,
  fetchAdminProjects,
  reorderProjectsOrder,
  type AdminProjectListItem,
} from '../../../lib/queries/projectsAdmin';
import { moveArrayItem, reorderArray } from '../../../lib/reorder';
import type { ProjectDiscipline } from '../../../types/database';
import { useAdminAuth } from '../AdminAuthContext';
import { StatusBadge } from '../ui/StatusBadge';
import { BilingualInput } from '../ui/BilingualInput';

interface ProjectsManagerProps {
  fixedDiscipline?: ProjectDiscipline;
}

const WORKSPACE_META: Record<
  ProjectDiscipline | 'all',
  { title: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }
> = {
  all: {
    title: 'Gestion des Projets',
    subtitle: 'Tous vos projets, séries et films. Glissez-déposez les cartes pour définir l’ordre d’affichage.',
    icon: Briefcase,
  },
  graphic_design: {
    title: 'Design Graphique',
    subtitle: 'Identités visuelles, systèmes de marque et campagnes graphiques.',
    icon: Palette,
  },
  photography: {
    title: 'Photographie',
    subtitle: 'Séries photographiques, portraits et projets documentaires.',
    icon: Camera,
  },
  filmmaking: {
    title: 'Cinéma & Films',
    subtitle: 'Documentaires, courts-métrages et films à impact social.',
    icon: Film,
  },
  multimedia: {
    title: 'Multimédia & Numérique',
    subtitle: 'Installations et projets interactifs.',
    icon: Briefcase,
  },
  communication: {
    title: 'Communication Visuelle',
    subtitle: 'Campagnes et médiation.',
    icon: Briefcase,
  },
};

export const ProjectsManager: React.FC<ProjectsManagerProps> = ({ fixedDiscipline }) => {
  const navigate = useNavigate();
  const { session } = useAdminAuth();
  const activeDisciplineFilter: ProjectDiscipline | 'all' = fixedDiscipline || 'all';

  const [items, setItems] = useState<AdminProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [disciplineFilter, setDisciplineFilter] = useState<ProjectDiscipline | 'all'>(
    activeDisciplineFilter
  );

  // Drag & Drop state
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  // Quick create modal state
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState({ fr: '', en: '' });
  const [newDiscipline, setNewDiscipline] = useState<ProjectDiscipline>(
    fixedDiscipline || 'photography'
  );
  const [submittingCreate, setSubmittingCreate] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setDisciplineFilter(fixedDiscipline || 'all');
    setNewDiscipline(fixedDiscipline || 'photography');
  }, [fixedDiscipline]);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminProjects(fixedDiscipline || 'all');
      setItems(data);
      setOrderDirty(false);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur chargement projets',
      });
    } finally {
      setLoading(false);
    }
  }, [fixedDiscipline]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const filteredItems = items.filter(({ project }) => {
    if (!fixedDiscipline && disciplineFilter !== 'all' && project.primary_discipline !== disciplineFilter) {
      return false;
    }
    if (statusFilter !== 'all' && project.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        project.title.fr.toLowerCase().includes(q) ||
        project.title.en.toLowerCase().includes(q) ||
        project.slug.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const canReorder = !search.trim() && statusFilter === 'all' && (fixedDiscipline || disciplineFilter === 'all');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (session.isOfflineDemo) {
      setFeedback({
        type: 'error',
        text: 'Création impossible en mode démo hors-ligne. Connectez Supabase pour créer des projets.',
      });
      return;
    }
    if (!newTitle.fr.trim() && !newTitle.en.trim()) return;
    setSubmittingCreate(true);
    try {
      const created = await createAdminProject({
        title: {
          fr: newTitle.fr.trim() || newTitle.en.trim(),
          en: newTitle.en.trim() || newTitle.fr.trim(),
        },
        primary_discipline: newDiscipline,
        show_in_selected_work: newDiscipline !== 'photography',
        show_in_photography: newDiscipline === 'photography',
        show_in_filmmaking: newDiscipline === 'filmmaking',
      });
      setCreating(false);
      setNewTitle({ fr: '', en: '' });
      navigate(`/admin/projects/${created.id}`);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur création projet',
      });
    } finally {
      setSubmittingCreate(false);
    }
  };

  const handleSaveOrder = async () => {
    if (session.isOfflineDemo) {
      setFeedback({ type: 'error', text: 'Sauvegarde impossible en mode démo hors-ligne.' });
      return;
    }
    setSavingOrder(true);
    try {
      await reorderProjectsOrder(items.map((i) => i.project.id));
      setOrderDirty(false);
      setFeedback({ type: 'success', text: 'Ordre d’affichage enregistré.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur sauvegarde ordre',
      });
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDelete = async (item: AdminProjectListItem) => {
    if (session.isOfflineDemo) {
      setFeedback({ type: 'error', text: 'Suppression impossible en mode démo hors-ligne.' });
      return;
    }
    const label = item.project.title.fr || item.project.title.en;
    if (!confirm(`Supprimer définitivement le projet « ${label} » et toutes ses sections ?`)) {
      return;
    }
    try {
      await deleteAdminProject(item.project.id);
      setItems((prev) => prev.filter((p) => p.project.id !== item.project.id));
      setFeedback({ type: 'success', text: 'Projet supprimé.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur suppression projet',
      });
    }
  };

  const meta = WORKSPACE_META[activeDisciplineFilter];
  const HeaderIcon = meta.icon;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <HeaderIcon className="w-5 h-5 text-[#b5762f]" />
            <span>
              {meta.title} ({filteredItems.length})
            </span>
          </h2>
          <p className="text-xs text-white/55 mt-1">{meta.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          {orderDirty && (
            <button
              type="button"
              onClick={handleSaveOrder}
              disabled={savingOrder}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-3.5 py-2 rounded transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{savingOrder ? 'Enregistrement…' : 'Enregistrer l’ordre'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setCreating(!creating)}
            className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2 rounded transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau projet</span>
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

      {/* Quick Create Form */}
      {creating && (
        <form
          onSubmit={handleCreate}
          className="bg-[#1a1a1a] border border-[#b5762f]/40 rounded-lg p-5 space-y-4"
        >
          <h3 className="text-sm font-semibold text-[#e9c88f]">
            Créer un nouveau projet (brouillon initial)
          </h3>
          <BilingualInput label="Titre du projet" value={newTitle} onChange={setNewTitle} required />
          {!fixedDiscipline && (
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">
                Discipline principale
              </label>
              <select
                value={newDiscipline}
                onChange={(e) => setNewDiscipline(e.target.value as ProjectDiscipline)}
                className="bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              >
                <option value="photography">Photographie</option>
                <option value="graphic_design">Design Graphique</option>
                <option value="filmmaking">Cinéma & Films</option>
                <option value="multimedia">Multimédia & Numérique</option>
                <option value="communication">Communication Visuelle</option>
              </select>
            </div>
          )}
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
              disabled={submittingCreate}
              className="px-4 py-2 text-xs bg-[#b5762f] hover:bg-[#9a6225] rounded font-medium text-white"
            >
              {submittingCreate ? 'Création…' : 'Créer et ouvrir le Page Builder'}
            </button>
          </div>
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
            placeholder="Rechercher un projet (titre FR/EN, slug)…"
            className="w-full bg-[#1a1a1a] border border-white/15 rounded pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#b5762f]"
          />
        </div>

        {!fixedDiscipline && (
          <select
            value={disciplineFilter}
            onChange={(e) => setDisciplineFilter(e.target.value as ProjectDiscipline | 'all')}
            className="bg-[#1a1a1a] border border-white/15 rounded px-3 py-2 text-xs text-white"
          >
            <option value="all">Toutes disciplines</option>
            <option value="graphic_design">Design Graphique</option>
            <option value="photography">Photographie</option>
            <option value="filmmaking">Cinéma & Films</option>
            <option value="multimedia">Multimédia</option>
            <option value="communication">Communication</option>
          </select>
        )}

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#1a1a1a] border border-white/15 rounded px-3 py-2 text-xs text-white"
        >
          <option value="all">Tous statuts</option>
          <option value="published">Publiés</option>
          <option value="draft">Brouillons</option>
          <option value="archived">Archivés</option>
        </select>
      </div>

      {/* Projects List */}
      {loading ? (
        <p className="text-sm text-white/50 py-10 text-center">Chargement des projets…</p>
      ) : filteredItems.length === 0 ? (
        <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-10 text-center text-sm text-white/50">
          Aucun projet ne correspond à ces critères.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredItems.map((item, idx) => {
            const { project, coverMedia } = item;
            const isDragTarget = dragOverIndex === idx && dragIndex !== idx;
            const previewHref =
              project.status === 'published'
                ? `/projects/${project.slug}`
                : `/projects/${project.slug}?preview=${project.preview_token}`;

            return (
              <div
                key={project.id}
                draggable={canReorder}
                onDragStart={(e) => {
                  if (!canReorder) return;
                  setDragIndex(idx);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  if (!canReorder) return;
                  e.preventDefault();
                  setDragOverIndex(idx);
                }}
                onDrop={(e) => {
                  if (!canReorder) return;
                  e.preventDefault();
                  if (dragIndex !== null && dragIndex !== idx) {
                    setItems(reorderArray(items, dragIndex, idx));
                    setOrderDirty(true);
                  }
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                className={`bg-[#1a1a1a] border rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isDragTarget
                    ? 'border-[#b5762f] ring-1 ring-[#b5762f]'
                    : 'border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {canReorder && (
                    <span
                      className="cursor-grab active:cursor-grabbing text-white/35 hover:text-white"
                      title="Glisser pour réordonner"
                    >
                      <GripVertical className="w-4 h-4" />
                    </span>
                  )}

                  {coverMedia ? (
                    <img
                      src={coverMedia.public_url}
                      alt=""
                      className="w-20 h-14 object-cover rounded bg-black/40 shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-14 rounded bg-black/30 border border-white/10 flex items-center justify-center text-[10px] text-white/35 shrink-0">
                      Sans image
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/admin/projects/${project.id}`}
                        className="text-sm font-semibold text-white hover:text-[#e9c88f] truncate"
                      >
                        {project.title.fr || project.title.en}
                      </Link>
                      <StatusBadge status={project.status} isDemo={project.is_demo} />
                    </div>
                    <p className="text-[11px] text-white/45 truncate">
                      /{project.slug} · {project.year || '—'} ·{' '}
                      {project.category_label.fr || project.primary_discipline}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  {canReorder && (
                    <>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          setItems(moveArrayItem(items, idx, 'up'));
                          setOrderDirty(true);
                        }}
                        className="p-2 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30"
                        title="Monter"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => {
                          setItems(moveArrayItem(items, idx, 'down'));
                          setOrderDirty(true);
                        }}
                        className="p-2 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30"
                        title="Descendre"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <Link
                    to={previewHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded bg-white/5 hover:bg-white/15 text-white/75 hover:text-white"
                    title="Prévisualiser la page"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/admin/projects/${project.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Éditer</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-2 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400"
                    title="Supprimer le projet"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
