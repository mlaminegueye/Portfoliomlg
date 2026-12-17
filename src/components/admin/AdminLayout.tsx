import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Briefcase,
  Palette,
  Camera,
  Film,
  Users,
  GraduationCap,
  Handshake,
  BookOpen,
  Image as ImageIcon,
  Settings,
  Eye,
  LogOut,
  Menu,
  X,
  Database,
} from 'lucide-react';
import { useAdminAuth } from './AdminAuthContext';

interface AdminNavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const ADMIN_MODULES: Array<{ group: string; items: AdminNavItem[] }> = [
  {
    group: 'Général',
    items: [
      { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
      { to: '/admin/profile', label: 'Profil & Biographie', icon: User },
    ],
  },
  {
    group: 'Créations & Projets',
    items: [
      { to: '/admin/projects', label: 'Gestion des Projets', icon: Briefcase },
      { to: '/admin/graphic-design', label: 'Design Graphique', icon: Palette },
      { to: '/admin/photography', label: 'Photographie', icon: Camera },
      { to: '/admin/filmmaking', label: 'Cinéma & Films', icon: Film },
    ],
  },
  {
    group: 'Parcours & Réseau',
    items: [
      { to: '/admin/community', label: 'Communauté & Engagement', icon: Users },
      { to: '/admin/timeline', label: 'Parcours Académique & Pro', icon: GraduationCap },
      { to: '/admin/collaborations', label: 'Collaborations', icon: Handshake },
    ],
  },
  {
    group: 'Diffusion & Système',
    items: [
      { to: '/admin/editions', label: 'Éditions de Portfolio', icon: BookOpen },
      { to: '/admin/media', label: 'Médiathèque', icon: ImageIcon },
      { to: '/admin/settings', label: 'Paramètres du Site', icon: Settings },
    ],
  },
];

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#111] text-white flex flex-col font-sans">
      {/* Top Bar */}
      <header className="bg-[#1a1a1a] border-b border-white/10 px-4 sm:px-6 py-3.5 sticky top-0 z-30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded bg-white/5 hover:bg-white/10 text-white"
            aria-label="Menu administration"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="w-9 h-9 rounded bg-[#b5762f] text-white flex items-center justify-center serif text-base font-bold shrink-0">
            ML
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-semibold leading-tight">
              Administration du Portfolio
            </h1>
            <p className="text-[11px] text-white/50 hidden sm:block">
              Mouhamed Lamine Gueye · CMS Bilingue FR / EN
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span
            className={`hidden md:inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded border ${
              session.isOfflineDemo
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>
              {session.isOfflineDemo ? 'Mode Démo (Supabase non connecté)' : 'Supabase Connecté'}
            </span>
          </span>

          {session.userEmail && (
            <span className="hidden xl:inline text-xs text-white/50">{session.userEmail}</span>
          )}

          <Link
            to="/"
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-3 py-2 rounded transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Voir le site</span>
          </Link>

          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-medium px-3 py-2 rounded transition-colors"
            title="Déconnexion"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </header>

      {session.isOfflineDemo && (
        <div className="bg-amber-500/15 border-b border-amber-500/25 px-6 py-2 text-xs text-amber-200 flex items-center justify-center text-center">
          <span>
            Mode aperçu hors-ligne : les données affichées proviennent du jeu de démonstration local.
            Connectez votre projet Supabase dans <code className="text-white">.env.local</code> pour
            activer les sauvegardes PostgreSQL et le stockage des fichiers.
          </span>
        </div>
      )}

      <div className="flex-1 flex relative">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } fixed lg:static inset-y-0 left-0 top-[61px] lg:top-0 z-20 w-68 bg-[#161616] border-r border-white/10 p-4 overflow-y-auto transition-transform duration-200 shrink-0`}
        >
          <nav className="space-y-6">
            {ADMIN_MODULES.map((section) => (
              <div key={section.group}>
                <p className="px-3 mb-2 text-[10px] uppercase tracking-widest text-white/40 font-semibold">
                  {section.group}
                </p>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                          `w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-[#b5762f] text-white'
                              : 'text-white/70 hover:bg-white/5 hover:text-white'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main workspace */}
        <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-6xl w-full overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};
