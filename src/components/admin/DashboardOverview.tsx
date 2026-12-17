import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  BookOpen,
  Image as ImageIcon,
  Mail,
  Plus,
  ArrowRight,
  Sparkles,
  FileEdit,
} from 'lucide-react';
import { fetchDashboardStats, type DashboardStats } from '../../lib/queries/admin';
import { StatusBadge } from './ui/StatusBadge';

export const DashboardOverview: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchDashboardStats().then((res) => {
      if (!active) return;
      setStats(res);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading || !stats) {
    return (
      <div className="py-12 text-sm text-white/50">Chargement du tableau de bord…</div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Tableau de bord</h2>
          <p className="text-xs text-white/55 mt-1">
            Vue d’ensemble de votre portfolio, de vos éditions et des messages reçus.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-3.5 py-2 rounded transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Gérer les projets</span>
          </Link>
          <Link
            to="/admin/media"
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-3.5 py-2 rounded transition-colors"
          >
            <ImageIcon className="w-4 h-4" />
            <span>Médiathèque</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-5">
          <div className="flex items-center justify-between text-white/50 text-xs">
            <span>Projets publiés</span>
            <Briefcase className="w-4 h-4 text-[#e9c88f]" />
          </div>
          <p className="text-3xl font-bold mt-2">{stats.publishedProjects}</p>
          <p className="text-[11px] text-white/45 mt-1">
            {stats.draftProjects} brouillon(s) en cours
          </p>
        </div>

        <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-5">
          <div className="flex items-center justify-between text-white/50 text-xs">
            <span>Éditions de Portfolio</span>
            <BookOpen className="w-4 h-4 text-[#e9c88f]" />
          </div>
          <p className="text-3xl font-bold mt-2">{stats.editionsCount}</p>
          <p className="text-[11px] text-white/45 mt-1">
            Sélections candidatures & jurys
          </p>
        </div>

        <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-5">
          <div className="flex items-center justify-between text-white/50 text-xs">
            <span>Médias indexés</span>
            <ImageIcon className="w-4 h-4 text-[#e9c88f]" />
          </div>
          <p className="text-3xl font-bold mt-2">{stats.mediaCount}</p>
          <p className="text-[11px] text-white/45 mt-1">
            Images, vidéos & documents PDF
          </p>
        </div>

        <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-5">
          <div className="flex items-center justify-between text-white/50 text-xs">
            <span>Messages non lus</span>
            <Mail className="w-4 h-4 text-[#e9c88f]" />
          </div>
          <p className="text-3xl font-bold mt-2">{stats.unreadMessagesCount}</p>
          <p className="text-[11px] text-white/45 mt-1">
            Formulaire de contact public
          </p>
        </div>
      </div>

      {/* Demo Data Notice */}
      {stats.demoProjects > 0 && (
        <div className="bg-purple-500/10 border border-purple-500/25 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-purple-300 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-purple-200">
                {stats.demoProjects} projet(s) de démonstration détecté(s)
              </p>
              <p className="text-purple-200/75">
                Les données initiales sont clairement marquées <code className="text-white">is_demo = true</code>{' '}
                pour ne pas être confondues avec vos futurs projets réels.
              </p>
            </div>
          </div>
          <Link
            to="/admin/settings"
            className="text-xs font-medium px-3 py-1.5 rounded bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 transition-colors"
          >
            Gérer le nettoyage démo →
          </Link>
        </div>
      )}

      {/* Two-Column Summary */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <section className="bg-[#1a1a1a] border border-white/10 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <FileEdit className="w-4 h-4 text-[#b5762f]" />
              <span>Projets récents</span>
            </h3>
            <Link
              to="/admin/projects"
              className="text-xs text-[#e9c88f] hover:underline inline-flex items-center gap-1"
            >
              <span>Tout voir</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {stats.recentProjects.map((proj) => (
              <div
                key={proj.id}
                className="flex items-center justify-between gap-3 bg-[#141414] border border-white/5 rounded px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {proj.title.fr || proj.title.en}
                  </p>
                  <p className="text-[11px] text-white/45 truncate">/{proj.slug}</p>
                </div>
                <StatusBadge status={proj.status} isDemo={proj.is_demo} />
              </div>
            ))}
          </div>
        </section>

        {/* Recent Contact Messages */}
        <section className="bg-[#1a1a1a] border border-white/10 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#b5762f]" />
              <span>Messages récents</span>
            </h3>
            <Link
              to="/admin/settings"
              className="text-xs text-[#e9c88f] hover:underline inline-flex items-center gap-1"
            >
              <span>Boîte de réception</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats.recentMessages.length === 0 ? (
            <p className="text-xs text-white/45 py-8 text-center">
              Aucun message reçu pour le moment.
            </p>
          ) : (
            <div className="space-y-2.5">
              {stats.recentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="bg-[#141414] border border-white/5 rounded px-3.5 py-2.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#e9c88f]">{msg.name}</span>
                    <span className="text-[11px] text-white/40">
                      {new Date(msg.created_at).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <p className="text-xs text-white/70 line-clamp-2">{msg.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
