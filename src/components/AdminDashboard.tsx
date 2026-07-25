const API_URL = import.meta.env.VITE_API_URL || '';

import React, { useState, useEffect } from 'react';
import {
  Lock,
  LogOut,
  Save,
  RotateCcw,
  Eye,
  Plus,
  Trash2,
  Check,
  AlertCircle,
  MessageSquare,
  Shield,
  Layout,
  User,
  Briefcase,
  Camera,
  Film,
  Users,
  FileText,
  Mail,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  SiteContent,
  PracticeArea,
  SelectedProject,
  PhotoSeries,
  FilmProject,
  TimelineItem,
  PortfolioPdf,
  ContactMessage
} from '../types';

interface AdminDashboardProps {
  initialContent: SiteContent;
  onSaveContent: (newContent: SiteContent) => Promise<boolean>;
  onCloseAdmin: () => void;
  token: string | null;
  onLogin: (token: string) => void;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialContent,
  onSaveContent,
  onCloseAdmin,
  token,
  onLogin,
  onLogout,
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [content, setContent] = useState<SiteContent>(initialContent);
  const [activeTab, setActiveTab] = useState<
    | 'hero'
    | 'about'
    | 'practice'
    | 'work'
    | 'photography'
    | 'film'
    | 'community'
    | 'portfolios'
    | 'contact'
    | 'messages'
    | 'security'
  >('hero');

  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Messages state
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Change password state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  useEffect(() => {
    if (token && activeTab === 'messages') {
      fetchMessages();
    }
  }, [token, activeTab]);

  const fetchMessages = async () => {
    if (!token) return;
    setLoadingMessages(true);
    try {
      const res = await fetch('${API_URL}/api/admin/messages...', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error('Error fetching messages', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!token || !confirm('Voulez-vous vraiment supprimer ce message ?')) return;
    try {
      const res = await fetch(`${API_URL}/api/admin/messages.../${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setMessages(messages.filter((m) => m.id !== id));
      }
    } catch (err) {
      alert('Erreur lors de la suppression');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');

    try {
      const API_URL = import.meta.env.VITE_API_URL || '';

      const res = await fetch(`${API_URL}/api/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password: passwordInput }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        onLogin(data.token);
        setPasswordInput('');
      } else {
        setLoginError(data.error || 'Mot de passe incorrect');
      }
    } catch (err) {
      setLoginError('Impossible de se connecter au serveur');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus(null);
    const success = await onSaveContent(content);
    setSaving(false);
    if (success) {
      setSaveStatus({ type: 'success', message: 'Les modifications ont été enregistrées avec succès !' });
      setTimeout(() => setSaveStatus(null), 4000);
    } else {
      setSaveStatus({ type: 'error', message: "Erreur lors de la sauvegarde. Vérifiez votre session." });
    }
  };

  const handleResetDefault = async () => {
    if (!token) return;
    if (
      !confirm(
        'Êtes-vous sûr de vouloir réinitialiser tout le contenu avec les valeurs d\'origine ? Les modifications récentes seront écrasées.'
      )
    ) {
      return;
    }

    try {
      const res = await fetch('/api/admin/reset-content', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const fetchRes = await fetch('${API_URL}/api/content');
        if (fetchRes.ok) {
          const fresh = await fetchRes.json();
          setContent(fresh);
          alert('Le contenu a été réinitialisé au modèle par défaut.');
        }
      }
    } catch (err) {
      alert('Erreur lors de la réinitialisation');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: currentPass,
          newPassword: newPass,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setPassSuccess('Mot de passe mis à jour avec succès.');
        setCurrentPass('');
        setNewPass('');
        if (data.token) onLogin(data.token);
      } else {
        setPassError(data.error || 'Erreur lors du changement de mot de passe');
      }
    } catch (err) {
      setPassError('Erreur de connexion serveur');
    }
  };

  // IF NOT AUTHENTICATED -> SHOW LOGIN SCREEN
  if (!token) {
    return (
      <div className="min-h-screen bg-[#141414] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#1f1f1f] border border-white/10 rounded-xl p-8 shadow-2xl">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-[#b5762f]/20 text-[#e9c88f] flex items-center justify-center border border-[#b5762f]/30">
              <Lock className="w-8 h-8" />
            </div>
          </div>

          <h2 className="serif text-2xl text-center font-medium mb-2">Espace Administration</h2>
          <p className="text-sm text-center text-white/60 mb-6">
            Connectez-vous pour modifier le contenu du site.
          </p>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-white/70 mb-2 font-medium">
                Mot de passe
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Entrez votre mot de passe"
                className="w-full bg-[#141414] border border-white/20 rounded px-4 py-3 text-sm text-white focus:outline-none focus:border-[#b5762f] transition-colors"
              />
            </div>

            {loginError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="bg-[#2a2a2a] p-3 rounded text-xs text-white/60 border border-white/5">
              💡 <strong>Mot de passe par défaut :</strong> <code className="text-[#e9c88f]">admin</code>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 px-4 bg-[#b5762f] hover:bg-[#9a6225] text-white text-sm font-medium rounded transition-colors disabled:opacity-50"
            >
              {loginLoading ? 'Vérification…' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={onCloseAdmin}
              className="text-xs text-white/50 hover:text-white transition-colors"
            >
              ← Retour au site public
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111] text-white flex flex-col font-sans">
      {/* HEADER */}
      <header className="bg-[#1a1a1a] border-b border-white/10 px-6 py-4 sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-[#b5762f] text-white flex items-center justify-center font-serif text-lg font-bold">
            ML
          </div>
          <div>
            <h1 className="text-base font-semibold">Administration du Site</h1>
            <p className="text-xs text-white/50">Mouhamed Lamine Gueye — Visual Storyteller</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2 rounded transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Enregistrement…' : 'Enregistrer'}</span>
          </button>

          <button
            onClick={onCloseAdmin}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-4 py-2 rounded transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Voir le site</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs font-medium px-3 py-2 rounded transition-colors"
            title="Déconnexion"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* SAVE STATUS BANNER */}
      {saveStatus && (
        <div
          className={`px-6 py-3 text-sm font-medium flex items-center justify-between ${saveStatus.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
        >
          <div className="flex items-center gap-2">
            {saveStatus.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{saveStatus.message}</span>
          </div>
          <button onClick={() => setSaveStatus(null)} className="text-xs underline">
            Fermer
          </button>
        </div>
      )}

      {/* BODY LAYOUT */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* SIDEBAR TABS */}
        <aside className="w-full md:w-64 bg-[#161616] border-r border-white/10 p-4 shrink-0">
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('hero')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'hero' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <Layout className="w-4 h-4" />
              <span>Accueil & Hero</span>
            </button>

            <button
              onClick={() => setActiveTab('about')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'about' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <User className="w-4 h-4" />
              <span>À propos & Bio</span>
            </button>

            <button
              onClick={() => setActiveTab('practice')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'practice' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Domaines de Pratique</span>
            </button>

            <button
              onClick={() => setActiveTab('work')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'work' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Projets Sélectionnés</span>
            </button>

            <button
              onClick={() => setActiveTab('photography')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'photography' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <Camera className="w-4 h-4" />
              <span>Séries Photographiques</span>
            </button>

            <button
              onClick={() => setActiveTab('film')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'film' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <Film className="w-4 h-4" />
              <span>Films & Cinéma</span>
            </button>

            <button
              onClick={() => setActiveTab('community')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'community' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <Users className="w-4 h-4" />
              <span>Communauté & Parcours</span>
            </button>

            <button
              onClick={() => setActiveTab('portfolios')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'portfolios' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <FileText className="w-4 h-4" />
              <span>Portfolios PDF</span>
            </button>

            <button
              onClick={() => setActiveTab('contact')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'contact' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <Mail className="w-4 h-4" />
              <span>Contact & Réseaux</span>
            </button>

            <div className="pt-4 border-t border-white/10 my-2"></div>

            <button
              onClick={() => setActiveTab('messages')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'messages' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Messages Reçus</span>
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium text-left transition-colors ${activeTab === 'security' ? 'bg-[#b5762f] text-white' : 'text-white/70 hover:bg-white/5'
                }`}
            >
              <Shield className="w-4 h-4" />
              <span>Sécurité & Reset</span>
            </button>
          </nav>
        </aside>

        {/* MAIN PANEL CONTENT */}
        <main className="flex-1 p-6 md:p-10 max-w-5xl overflow-y-auto">
          {/* TAB 1: HERO */}
          {activeTab === 'hero' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold border-b border-white/10 pb-3 flex items-center gap-2">
                <Layout className="w-5 h-5 text-[#b5762f]" />
                Section Accueil & Hero
              </h2>

              <div className="space-y-4 bg-[#1a1a1a] p-6 rounded-lg border border-white/10">
                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">Nom / Logo d'en-tête</label>
                  <input
                    type="text"
                    value={content.logoText}
                    onChange={(e) => setContent({ ...content, logoText: e.target.value })}
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">Sur-titre (Eyebrow)</label>
                  <input
                    type="text"
                    value={content.hero.eyebrow}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, eyebrow: e.target.value },
                      })
                    }
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">Titre principal (Hero Title)</label>
                  <textarea
                    rows={2}
                    value={content.hero.title}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, title: e.target.value },
                      })
                    }
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">Sous-titre / Description</label>
                  <textarea
                    rows={3}
                    value={content.hero.subtitle}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, subtitle: e.target.value },
                      })
                    }
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">URL de l'image de fond (Hero Portrait Image)</label>
                  <input
                    type="text"
                    value={content.hero.portrait}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, portrait: e.target.value },
                      })
                    }
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                  {content.hero.portrait && (
                    <div className="mt-2 h-24 w-full rounded overflow-hidden bg-black/40 border border-white/10 relative">
                      <img src={content.hero.portrait} alt="Hero preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Bouton 1</label>
                    <input
                      type="text"
                      value={content.hero.ctaWork}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          hero: { ...content.hero, ctaWork: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Bouton 2</label>
                    <input
                      type="text"
                      value={content.hero.ctaAbout}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          hero: { ...content.hero, ctaAbout: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Bouton 3</label>
                    <input
                      type="text"
                      value={content.hero.ctaContact}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          hero: { ...content.hero, ctaContact: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ABOUT */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold border-b border-white/10 pb-3 flex items-center gap-2">
                <User className="w-5 h-5 text-[#b5762f]" />
                Section À propos & Biographie
              </h2>

              <div className="space-y-4 bg-[#1a1a1a] p-6 rounded-lg border border-white/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Sur-titre</label>
                    <input
                      type="text"
                      value={content.about.eyebrow}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: { ...content.about, eyebrow: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Titre principal / Nom</label>
                    <input
                      type="text"
                      value={content.about.title}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: { ...content.about, title: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">URL Portrait À propos</label>
                  <input
                    type="text"
                    value={content.about.portrait}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        about: { ...content.about, portrait: e.target.value },
                      })
                    }
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                  {content.about.portrait && (
                    <div className="mt-2 h-28 w-24 rounded overflow-hidden bg-black/40 border border-white/10">
                      <img src={content.about.portrait} alt="About portrait preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">Biographie courte (Bio)</label>
                  <textarea
                    rows={3}
                    value={content.about.bio}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        about: { ...content.about, bio: e.target.value },
                      })
                    }
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">Titre Biographie étendue</label>
                  <input
                    type="text"
                    value={content.about.extendedTitle}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        about: { ...content.about, extendedTitle: e.target.value },
                      })
                    }
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">Texte Biographie étendue</label>
                  <textarea
                    rows={4}
                    value={content.about.extendedBio}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        about: { ...content.about, extendedBio: e.target.value },
                      })
                    }
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">URL Téléchargement CV</label>
                    <input
                      type="text"
                      value={content.about.cvUrl}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: { ...content.about, cvUrl: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Libellé bouton CV</label>
                    <input
                      type="text"
                      value={content.about.cvLabel}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          about: { ...content.about, cvLabel: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PRACTICE AREAS */}
          {activeTab === 'practice' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold border-b border-white/10 pb-3 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#b5762f]" />
                Domaines de Pratique (6 cartes)
              </h2>

              <div className="space-y-4">
                {content.practiceAreas.map((prac, index) => (
                  <div key={prac.id} className="bg-[#1a1a1a] p-5 rounded-lg border border-white/10 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-bold text-[#b5762f]">Carte {prac.number || index + 1}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">Numéro</label>
                        <input
                          type="text"
                          value={prac.number}
                          onChange={(e) => {
                            const updated = [...content.practiceAreas];
                            updated[index].number = e.target.value;
                            setContent({ ...content, practiceAreas: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-white/60 mb-1">Titre du domaine</label>
                        <input
                          type="text"
                          value={prac.title}
                          onChange={(e) => {
                            const updated = [...content.practiceAreas];
                            updated[index].title = e.target.value;
                            setContent({ ...content, practiceAreas: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={prac.desc}
                        onChange={(e) => {
                          const updated = [...content.practiceAreas];
                          updated[index].desc = e.target.value;
                          setContent({ ...content, practiceAreas: updated });
                        }}
                        className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SELECTED WORK */}
          {activeTab === 'work' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-[#b5762f]" />
                  Projets Sélectionnés ({content.selectedProjects.length})
                </h2>
                <button
                  onClick={() => {
                    const newProj: SelectedProject = {
                      id: Date.now().toString(),
                      title: 'Nouveau projet',
                      year: new Date().getFullYear().toString(),
                      category: 'Catégorie',
                      desc: 'Description du projet...',
                      image: 'https://images.pexels.com/photos/18267320/pexels-photo-18267320.jpeg?auto=compress&cs=tinysrgb&w=800',
                    };
                    setContent({
                      ...content,
                      selectedProjects: [...content.selectedProjects, newProj],
                    });
                  }}
                  className="flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs px-3 py-2 rounded transition-colors font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un projet
                </button>
              </div>

              <div className="space-y-6">
                {content.selectedProjects.map((proj, index) => (
                  <div key={proj.id} className="bg-[#1a1a1a] p-5 rounded-lg border border-white/10 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-semibold text-white/50">Projet #{index + 1}</span>
                      <button
                        onClick={() => {
                          const updated = content.selectedProjects.filter((p) => p.id !== proj.id);
                          setContent({ ...content, selectedProjects: updated });
                        }}
                        className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Supprimer
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-white/60 mb-1">Titre du projet</label>
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) => {
                            const updated = [...content.selectedProjects];
                            updated[index].title = e.target.value;
                            setContent({ ...content, selectedProjects: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">Année</label>
                        <input
                          type="text"
                          value={proj.year}
                          onChange={(e) => {
                            const updated = [...content.selectedProjects];
                            updated[index].year = e.target.value;
                            setContent({ ...content, selectedProjects: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">Catégorie</label>
                      <input
                        type="text"
                        value={proj.category}
                        onChange={(e) => {
                          const updated = [...content.selectedProjects];
                          updated[index].category = e.target.value;
                          setContent({ ...content, selectedProjects: updated });
                        }}
                        className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={proj.desc}
                        onChange={(e) => {
                          const updated = [...content.selectedProjects];
                          updated[index].desc = e.target.value;
                          setContent({ ...content, selectedProjects: updated });
                        }}
                        className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">URL Image du projet</label>
                      <input
                        type="text"
                        value={proj.image}
                        onChange={(e) => {
                          const updated = [...content.selectedProjects];
                          updated[index].image = e.target.value;
                          setContent({ ...content, selectedProjects: updated });
                        }}
                        className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                      />
                      {proj.image && (
                        <div className="mt-2 h-24 w-36 rounded overflow-hidden bg-black/40 border border-white/10">
                          <img src={proj.image} alt={proj.title} className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: PHOTOGRAPHY */}
          {activeTab === 'photography' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Camera className="w-5 h-5 text-[#b5762f]" />
                  Séries Photographiques ({content.photoSeries.length})
                </h2>
                <button
                  onClick={() => {
                    const newSer: PhotoSeries = {
                      id: Date.now().toString(),
                      title: 'Nouvelle Série',
                      subtitle: 'Description de la série...',
                      image: 'https://images.pexels.com/photos/10641808/pexels-photo-10641808.jpeg?auto=compress&cs=tinysrgb&w=800',
                      gridSpan: 'md:col-span-2',
                      aspect: 'aspect-[3/4]',
                    };
                    setContent({
                      ...content,
                      photoSeries: [...content.photoSeries, newSer],
                    });
                  }}
                  className="flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs px-3 py-2 rounded transition-colors font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter une série
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">Texte d'introduction de la section photo</label>
                  <textarea
                    rows={2}
                    value={content.photoIntro}
                    onChange={(e) => setContent({ ...content, photoIntro: e.target.value })}
                    className="w-full bg-[#1a1a1a] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                </div>

                {content.photoSeries.map((ser, index) => (
                  <div key={ser.id} className="bg-[#1a1a1a] p-5 rounded-lg border border-white/10 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-semibold text-white/50">Série Photo #{index + 1}</span>
                      <button
                        onClick={() => {
                          const updated = content.photoSeries.filter((s) => s.id !== ser.id);
                          setContent({ ...content, photoSeries: updated });
                        }}
                        className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Supprimer
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">Titre de la série</label>
                        <input
                          type="text"
                          value={ser.title}
                          onChange={(e) => {
                            const updated = [...content.photoSeries];
                            updated[index].title = e.target.value;
                            setContent({ ...content, photoSeries: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">Sous-titre / Légende</label>
                        <input
                          type="text"
                          value={ser.subtitle}
                          onChange={(e) => {
                            const updated = [...content.photoSeries];
                            updated[index].subtitle = e.target.value;
                            setContent({ ...content, photoSeries: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">URL Image</label>
                      <input
                        type="text"
                        value={ser.image}
                        onChange={(e) => {
                          const updated = [...content.photoSeries];
                          updated[index].image = e.target.value;
                          setContent({ ...content, photoSeries: updated });
                        }}
                        className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                      />
                      {ser.image && (
                        <div className="mt-2 h-24 w-32 rounded overflow-hidden bg-black/40 border border-white/10">
                          <img src={ser.image} alt={ser.title} className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: FILM */}
          {activeTab === 'film' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Film className="w-5 h-5 text-[#b5762f]" />
                  Films & Cinéma ({content.films.length})
                </h2>
                <button
                  onClick={() => {
                    const newFilm: FilmProject = {
                      id: Date.now().toString(),
                      category: 'Court Métrage',
                      title: 'Nouveau Film',
                      synopsis: 'Synopsis du film...',
                      role: 'Réalisateur',
                      year: new Date().getFullYear().toString(),
                      trailerUrl: 'https://vimeo.com',
                      trailerLabel: 'Regarder le trailer',
                      image: 'https://images.pexels.com/photos/35670095/pexels-photo-35670095.jpeg?auto=compress&cs=tinysrgb&w=800',
                    };
                    setContent({
                      ...content,
                      films: [...content.films, newFilm],
                    });
                  }}
                  className="flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs px-3 py-2 rounded transition-colors font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un film
                </button>
              </div>

              <div className="space-y-6">
                {content.films.map((film, index) => (
                  <div key={film.id} className="bg-[#1a1a1a] p-5 rounded-lg border border-white/10 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-semibold text-white/50">Film #{index + 1}</span>
                      <button
                        onClick={() => {
                          const updated = content.films.filter((f) => f.id !== film.id);
                          setContent({ ...content, films: updated });
                        }}
                        className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Supprimer
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-white/60 mb-1">Titre du film</label>
                        <input
                          type="text"
                          value={film.title}
                          onChange={(e) => {
                            const updated = [...content.films];
                            updated[index].title = e.target.value;
                            setContent({ ...content, films: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">Catégorie</label>
                        <input
                          type="text"
                          value={film.category}
                          onChange={(e) => {
                            const updated = [...content.films];
                            updated[index].category = e.target.value;
                            setContent({ ...content, films: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">Synopsis</label>
                      <textarea
                        rows={2}
                        value={film.synopsis}
                        onChange={(e) => {
                          const updated = [...content.films];
                          updated[index].synopsis = e.target.value;
                          setContent({ ...content, films: updated });
                        }}
                        className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">Rôle (ex: Director / DP)</label>
                        <input
                          type="text"
                          value={film.role}
                          onChange={(e) => {
                            const updated = [...content.films];
                            updated[index].role = e.target.value;
                            setContent({ ...content, films: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">Année</label>
                        <input
                          type="text"
                          value={film.year}
                          onChange={(e) => {
                            const updated = [...content.films];
                            updated[index].year = e.target.value;
                            setContent({ ...content, films: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">URL Bande-annonce (Trailer)</label>
                        <input
                          type="text"
                          value={film.trailerUrl}
                          onChange={(e) => {
                            const updated = [...content.films];
                            updated[index].trailerUrl = e.target.value;
                            setContent({ ...content, films: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">URL Image de couverture</label>
                        <input
                          type="text"
                          value={film.image}
                          onChange={(e) => {
                            const updated = [...content.films];
                            updated[index].image = e.target.value;
                            setContent({ ...content, films: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: COMMUNITY / TIMELINE */}
          {activeTab === 'community' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#b5762f]" />
                  Communauté & Chronologie ({content.timeline.length})
                </h2>
                <button
                  onClick={() => {
                    const newItem: TimelineItem = {
                      id: Date.now().toString(),
                      year: new Date().getFullYear().toString(),
                      title: 'Nouveau projet communautaire',
                      description: 'Description de la démarche...',
                    };
                    setContent({
                      ...content,
                      timeline: [newItem, ...content.timeline],
                    });
                  }}
                  className="flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs px-3 py-2 rounded transition-colors font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un élément
                </button>
              </div>

              <div className="space-y-4">
                {content.timeline.map((item, index) => (
                  <div key={item.id} className="bg-[#1a1a1a] p-5 rounded-lg border border-white/10 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-semibold text-white/50">Étape #{index + 1}</span>
                      <button
                        onClick={() => {
                          const updated = content.timeline.filter((t) => t.id !== item.id);
                          setContent({ ...content, timeline: updated });
                        }}
                        className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Supprimer
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">Année</label>
                        <input
                          type="text"
                          value={item.year}
                          onChange={(e) => {
                            const updated = [...content.timeline];
                            updated[index].year = e.target.value;
                            setContent({ ...content, timeline: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-medium text-white/60 mb-1">Titre de l'initiative</label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const updated = [...content.timeline];
                            updated[index].title = e.target.value;
                            setContent({ ...content, timeline: updated });
                          }}
                          className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...content.timeline];
                          updated[index].description = e.target.value;
                          setContent({ ...content, timeline: updated });
                        }}
                        className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: PORTFOLIOS PDF */}
          {activeTab === 'portfolios' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#b5762f]" />
                  Portfolios PDF Spéciaux ({content.portfolios.length})
                </h2>
                <button
                  onClick={() => {
                    const newPdf: PortfolioPdf = {
                      id: Date.now().toString(),
                      title: 'Nouveau Portfolio PDF',
                      description: 'Description du portfolio dédié...',
                      pdfUrl: '#',
                      btnLabel: 'Download PDF',
                    };
                    setContent({
                      ...content,
                      portfolios: [...content.portfolios, newPdf],
                    });
                  }}
                  className="flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs px-3 py-2 rounded transition-colors font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un portfolio
                </button>
              </div>

              <div className="space-y-4">
                {content.portfolios.map((pf, index) => (
                  <div key={pf.id} className="bg-[#1a1a1a] p-5 rounded-lg border border-white/10 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-semibold text-white/50">Portfolio #{index + 1}</span>
                      <button
                        onClick={() => {
                          const updated = content.portfolios.filter((p) => p.id !== pf.id);
                          setContent({ ...content, portfolios: updated });
                        }}
                        className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Supprimer
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">Titre du portfolio</label>
                      <input
                        type="text"
                        value={pf.title}
                        onChange={(e) => {
                          const updated = [...content.portfolios];
                          updated[index].title = e.target.value;
                          setContent({ ...content, portfolios: updated });
                        }}
                        className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={pf.description}
                        onChange={(e) => {
                          const updated = [...content.portfolios];
                          updated[index].description = e.target.value;
                          setContent({ ...content, portfolios: updated });
                        }}
                        className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">Lien / URL du fichier PDF</label>
                      <input
                        type="text"
                        value={pf.pdfUrl}
                        onChange={(e) => {
                          const updated = [...content.portfolios];
                          updated[index].pdfUrl = e.target.value;
                          setContent({ ...content, portfolios: updated });
                        }}
                        className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 9: CONTACT */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold border-b border-white/10 pb-3 flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#b5762f]" />
                Section Contact & Liens Sociaux
              </h2>

              <div className="space-y-4 bg-[#1a1a1a] p-6 rounded-lg border border-white/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Sur-titre</label>
                    <input
                      type="text"
                      value={content.contact.eyebrow}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: { ...content.contact, eyebrow: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Titre de contact</label>
                    <input
                      type="text"
                      value={content.contact.title}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: { ...content.contact, title: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">Texte d'introduction</label>
                  <textarea
                    rows={2}
                    value={content.contact.intro}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        contact: { ...content.contact, intro: e.target.value },
                      })
                    }
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">URL Image Portrait Contact</label>
                  <input
                    type="text"
                    value={content.contact.portrait}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        contact: { ...content.contact, portrait: e.target.value },
                      })
                    }
                    className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                  />
                  {content.contact.portrait && (
                    <div className="mt-2 h-24 w-20 rounded overflow-hidden bg-black/40 border border-white/10">
                      <img src={content.contact.portrait} alt="Contact preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Adresse e-mail</label>
                    <input
                      type="text"
                      value={content.contact.email}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: { ...content.contact, email: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Lien Instagram</label>
                    <input
                      type="text"
                      value={content.contact.instagram}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: { ...content.contact, instagram: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Lien LinkedIn</label>
                    <input
                      type="text"
                      value={content.contact.linkedin}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: { ...content.contact, linkedin: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Lien Vimeo</label>
                    <input
                      type="text"
                      value={content.contact.vimeo}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          contact: { ...content.contact, vimeo: e.target.value },
                        })
                      }
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: MESSAGES RECEIVED */}
          {activeTab === 'messages' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#b5762f]" />
                  Messages reçus via le formulaire ({messages.length})
                </h2>
                <button
                  onClick={fetchMessages}
                  className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded transition-colors"
                >
                  Actualiser
                </button>
              </div>

              {loadingMessages ? (
                <p className="text-sm text-white/50">Chargement des messages…</p>
              ) : messages.length === 0 ? (
                <div className="bg-[#1a1a1a] p-8 rounded-lg text-center text-white/50 border border-white/10">
                  Aucun message reçu pour le moment.
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((m) => (
                    <div key={m.id} className="bg-[#1a1a1a] p-5 rounded-lg border border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#e9c88f]">{m.name}</span>
                          <span className="text-white/40">({m.email})</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-white/40">
                            {new Date(m.createdAt).toLocaleString('fr-FR')}
                          </span>
                          <button
                            onClick={() => handleDeleteMessage(m.id)}
                            className="text-red-400 hover:text-red-300 transition-colors"
                            title="Supprimer le message"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-white/80 whitespace-pre-wrap pt-2 leading-relaxed">
                        {m.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 11: SECURITY & RESET */}
          {activeTab === 'security' && (
            <div className="space-y-8">
              <h2 className="text-xl font-bold border-b border-white/10 pb-3 flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#b5762f]" />
                Sécurité & Réinitialisation
              </h2>

              <div className="bg-[#1a1a1a] p-6 rounded-lg border border-white/10 space-y-4 max-w-lg">
                <h3 className="font-semibold text-sm text-[#e9c88f]">Changer le mot de passe Administrateur</h3>

                <form onSubmit={handleChangePassword} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Mot de passe actuel</label>
                    <input
                      type="password"
                      required
                      value={currentPass}
                      onChange={(e) => setCurrentPass(e.target.value)}
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1">Nouveau mot de passe</label>
                    <input
                      type="password"
                      required
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#b5762f]"
                    />
                  </div>

                  {passError && <p className="text-xs text-red-400">{passError}</p>}
                  {passSuccess && <p className="text-xs text-emerald-400">{passSuccess}</p>}

                  <button
                    type="submit"
                    className="w-full bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium py-2.5 rounded transition-colors"
                  >
                    Mettre à jour le mot de passe
                  </button>
                </form>
              </div>

              <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-lg space-y-3 max-w-lg">
                <h3 className="font-semibold text-sm text-red-400">Zone de réinitialisation</h3>
                <p className="text-xs text-white/70 leading-relaxed">
                  Cette action rétablira le contenu textuel et les images du site selon le modèle d'origine fourni au démarrage.
                </p>
                <button
                  onClick={handleResetDefault}
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-4 py-2.5 rounded transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Réinitialiser le contenu d'origine
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
