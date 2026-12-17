import React, { useEffect, useState } from 'react';
import {
  Settings,
  Save,
  Mail,
  Shield,
  Trash2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  cleanupAllDemoData,
  deleteContactMessage,
  fetchAdminProfile,
  fetchAdminSiteSettings,
  markContactMessageRead,
  saveAdminProfile,
  saveAdminSiteSettings,
} from '../../../lib/queries/cmsAdmin';
import { updateAdminPassword } from '../../../lib/queries/admin';
import type { ContactMessageRow, ProfileRow } from '../../../types/database';
import type {
  ContactSectionSettings,
  FooterSettings,
  SectionHeadersSettings,
  SeoDefaultSettings,
} from '../../../types/portfolio';
import { useAdminAuth } from '../AdminAuthContext';
import { BilingualInput } from '../ui/BilingualInput';

type SettingsTab = 'general' | 'contact' | 'messages' | 'security';

export const SiteSettingsManager: React.FC = () => {
  const { session } = useAdminAuth();
  const [tab, setTab] = useState<SettingsTab>('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [sectionHeaders, setSectionHeaders] = useState<SectionHeadersSettings | null>(null);
  const [contactSettings, setContactSettings] = useState<ContactSectionSettings | null>(null);
  const [footerSettings, setFooterSettings] = useState<FooterSettings | null>(null);
  const [seoDefaults, setSeoDefaults] = useState<SeoDefaultSettings | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [messages, setMessages] = useState<ContactMessageRow[]>([]);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    Promise.all([fetchAdminSiteSettings(), fetchAdminProfile()])
      .then(([settingsRes, profileRes]) => {
        setSectionHeaders(settingsRes.sectionHeaders);
        setContactSettings(settingsRes.contactSettings);
        setFooterSettings(settingsRes.footerSettings);
        setSeoDefaults(settingsRes.seoDefaults);
        setMessages(settingsRes.messages);
        setProfile(profileRes.profile);
        setLoading(false);
      })
      .catch((err) => {
        setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur chargement' });
        setLoading(false);
      });
  }, []);

  const handleSaveSettings = async () => {
    if (!sectionHeaders || !contactSettings || !footerSettings || !seoDefaults || !profile) return;
    if (session.isOfflineDemo) {
      setFeedback({ type: 'error', text: 'Sauvegarde impossible en mode démo hors-ligne.' });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      await saveAdminSiteSettings({
        sectionHeaders,
        contactSettings,
        footerSettings,
        seoDefaults,
      });

      await saveAdminProfile(profile.id, {
        full_name: profile.full_name,
        logo_text: profile.logo_text,
        location: profile.location,
        tagline: profile.tagline,
        hero_eyebrow: profile.hero_eyebrow,
        hero_title: profile.hero_title,
        hero_subtitle: profile.hero_subtitle,
        hero_cta_work: profile.hero_cta_work,
        hero_cta_about: profile.hero_cta_about,
        hero_cta_contact: profile.hero_cta_contact,
        about_eyebrow: profile.about_eyebrow,
        short_bio: profile.short_bio,
        extended_bio_title: profile.extended_bio_title,
        extended_bio: profile.extended_bio,
        practice_title: profile.practice_title,
        practice_areas: profile.practice_areas,
        cv_label: profile.cv_label,
        hero_media_id: profile.hero_media_id,
        about_media_id: profile.about_media_id,
        contact_media_id: profile.contact_media_id,
        cv_media_id: profile.cv_media_id,
        email: profile.email,
        social_links: profile.social_links,
        status: profile.status,
      });

      setFeedback({ type: 'success', text: 'Paramètres du site enregistrés.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur sauvegarde' });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (session.isOfflineDemo) return;
    if (newPassword.length < 8) {
      setFeedback({
        type: 'error',
        text: 'Le nouveau mot de passe doit contenir au moins 8 caractères.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'error', text: 'Les mots de passe ne correspondent pas.' });
      return;
    }

    const res = await updateAdminPassword(newPassword);
    if (res.ok) {
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({ type: 'success', text: 'Mot de passe administrateur mis à jour.' });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Erreur mise à jour mot de passe' });
    }
  };

  const handleCleanupDemo = async () => {
    if (session.isOfflineDemo) return;
    if (
      !confirm(
        'Supprimer toutes les données marquées DÉMO (is_demo = true) ? Vos contenus réels créés manuellement seront conservés.'
      )
    ) {
      return;
    }

    try {
      const summary = await cleanupAllDemoData();
      setFeedback({
        type: 'success',
        text: `Nettoyage terminé : ${summary.deleted_projects ?? 0} projet(s), ${
          summary.deleted_editions ?? 0
        } édition(s) et ${summary.deleted_media ?? 0} média(s) de démonstration supprimé(s).`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur nettoyage démo' });
    }
  };

  if (loading || !sectionHeaders || !contactSettings || !footerSettings || !seoDefaults || !profile) {
    return <div className="py-12 text-sm text-white/50">Chargement des paramètres…</div>;
  }

  const unreadCount = messages.filter((m) => !m.is_read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#b5762f]" />
            <span>Paramètres du Site & Boîte de réception</span>
          </h2>
          <p className="text-xs text-white/55 mt-1">
            Titres des sections FR/EN, contact, réseaux sociaux, messages reçus et sécurité.
          </p>
        </div>

        {(tab === 'general' || tab === 'contact') && (
          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2.5 rounded"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Enregistrement…' : 'Enregistrer les paramètres'}</span>
          </button>
        )}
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

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {(
          [
            { id: 'general', label: 'Sections & SEO' },
            { id: 'contact', label: 'Contact & Réseaux' },
            { id: 'messages', label: `Messages reçus (${unreadCount} non lu${unreadCount > 1 ? 's' : ''})` },
            { id: 'security', label: 'Sécurité & Démo' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded text-xs font-medium transition-colors ${
              tab === t.id
                ? 'bg-[#b5762f] text-white'
                : 'bg-[#1a1a1a] text-white/70 hover:text-white border border-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SECTION HEADERS & SEO */}
      {tab === 'general' && (
        <div className="space-y-6">
          <section className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#e9c88f]">SEO Global & Pied de page</h3>
            <BilingualInput
              label="Titre principal du site (<title>)"
              value={seoDefaults.siteTitle}
              onChange={(siteTitle) => setSeoDefaults({ ...seoDefaults, siteTitle })}
            />
            <BilingualInput
              label="Meta description par défaut"
              value={seoDefaults.siteDescription}
              onChange={(siteDescription) => setSeoDefaults({ ...seoDefaults, siteDescription })}
              multiline
              rows={2}
            />
            <div className="grid sm:grid-cols-2 gap-4">
              <BilingualInput
                label="Nom pied de page"
                value={footerSettings.name}
                onChange={(name) => setFooterSettings({ ...footerSettings, name })}
              />
              <BilingualInput
                label="Mention / Copyright pied de page"
                value={footerSettings.note}
                onChange={(note) => setFooterSettings({ ...footerSettings, note })}
              />
            </div>
          </section>

          <section className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#e9c88f]">En-têtes des sections publiques</h3>
            <BilingualInput
              label="Projets — Sur-titre"
              value={sectionHeaders.workEyebrow}
              onChange={(workEyebrow) => setSectionHeaders({ ...sectionHeaders, workEyebrow })}
            />
            <BilingualInput
              label="Projets — Titre"
              value={sectionHeaders.workTitle}
              onChange={(workTitle) => setSectionHeaders({ ...sectionHeaders, workTitle })}
            />
            <BilingualInput
              label="Photographie — Titre"
              value={sectionHeaders.photoTitle}
              onChange={(photoTitle) => setSectionHeaders({ ...sectionHeaders, photoTitle })}
            />
            <BilingualInput
              label="Photographie — Introduction"
              value={sectionHeaders.photoIntro}
              onChange={(photoIntro) => setSectionHeaders({ ...sectionHeaders, photoIntro })}
              multiline
              rows={2}
            />
            <BilingualInput
              label="Cinéma — Titre"
              value={sectionHeaders.filmTitle}
              onChange={(filmTitle) => setSectionHeaders({ ...sectionHeaders, filmTitle })}
            />
            <BilingualInput
              label="Communauté — Titre"
              value={sectionHeaders.commTitle}
              onChange={(commTitle) => setSectionHeaders({ ...sectionHeaders, commTitle })}
            />
            <BilingualInput
              label="Portfolios — Titre"
              value={sectionHeaders.portTitle}
              onChange={(portTitle) => setSectionHeaders({ ...sectionHeaders, portTitle })}
            />
            <BilingualInput
              label="Portfolios — Introduction"
              value={sectionHeaders.portIntro}
              onChange={(portIntro) => setSectionHeaders({ ...sectionHeaders, portIntro })}
              multiline
              rows={2}
            />
          </section>
        </div>
      )}

      {/* TAB 2: CONTACT & SOCIAL LINKS */}
      {tab === 'contact' && (
        <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-5">
          <BilingualInput
            label="Sur-titre section Contact"
            value={contactSettings.eyebrow}
            onChange={(eyebrow) => setContactSettings({ ...contactSettings, eyebrow })}
          />
          <BilingualInput
            label="Titre section Contact"
            value={contactSettings.title}
            onChange={(title) => setContactSettings({ ...contactSettings, title })}
          />
          <BilingualInput
            label="Texte d’introduction"
            value={contactSettings.intro}
            onChange={(intro) => setContactSettings({ ...contactSettings, intro })}
            multiline
            rows={2}
          />

          <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-white/10">
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">E-mail public</label>
              <input
                type="email"
                value={profile.email || ''}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">Instagram</label>
              <input
                type="url"
                value={profile.social_links?.instagram || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    social_links: { ...profile.social_links, instagram: e.target.value },
                  })
                }
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">LinkedIn</label>
              <input
                type="url"
                value={profile.social_links?.linkedin || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    social_links: { ...profile.social_links, linkedin: e.target.value },
                  })
                }
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">Vimeo</label>
              <input
                type="url"
                value={profile.social_links?.vimeo || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    social_links: { ...profile.social_links, vimeo: e.target.value },
                  })
                }
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONTACT MESSAGES INBOX */}
      {tab === 'messages' && (
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-10 text-center text-sm text-white/50">
              <Mail className="w-6 h-6 mx-auto mb-2 opacity-40" />
              Aucun message reçu pour le moment.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`bg-[#1a1a1a] border rounded-lg p-5 space-y-2 ${
                  msg.is_read ? 'border-white/10 opacity-80' : 'border-[#b5762f]/50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#e9c88f]">{msg.name}</span>
                    <span className="text-white/50">({msg.email})</span>
                    <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-white/10 text-white/60">
                      {msg.locale}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-white/40">
                      {new Date(msg.created_at).toLocaleString('fr-FR')}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        if (session.isOfflineDemo) return;
                        await markContactMessageRead(msg.id, !msg.is_read);
                        setMessages((prev) =>
                          prev.map((m) => (m.id === msg.id ? { ...m, is_read: !m.is_read } : m))
                        );
                      }}
                      className="p-1 rounded bg-white/5 hover:bg-white/15 text-emerald-300"
                      title={msg.is_read ? 'Marquer comme non lu' : 'Marquer comme lu'}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (session.isOfflineDemo || !confirm('Supprimer ce message ?')) return;
                        await deleteContactMessage(msg.id);
                        setMessages((prev) => prev.filter((m) => m.id !== msg.id));
                      }}
                      className="p-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-white/85 whitespace-pre-wrap leading-relaxed">
                  {msg.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: SECURITY & DEMO CLEANUP */}
      {tab === 'security' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <form
            onSubmit={handlePasswordChange}
            className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4"
          >
            <h3 className="text-sm font-semibold text-[#e9c88f] flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Changer le mot de passe administrateur</span>
            </h3>
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">
                Nouveau mot de passe (min. 8 caractères)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1">
                Confirmer le nouveau mot de passe
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              disabled={session.isOfflineDemo}
              className="bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2.5 rounded disabled:opacity-40"
            >
              Mettre à jour le mot de passe
            </button>
          </form>

          <div className="bg-purple-500/10 border border-purple-500/25 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-semibold text-purple-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Nettoyage des données de démonstration</span>
            </h3>
            <p className="text-xs text-purple-200/80 leading-relaxed">
              Lorsque vous aurez publié vos propres projets, séries et éditions, ce bouton supprime
              uniquement les lignes initiales marquées <code className="text-white">is_demo = true</code>{' '}
              via la fonction PostgreSQL sécurisée <code className="text-white">cleanup_demo_data()</code>.
              Vos vrais contenus et médias uploadés ne sont jamais touchés.
            </p>
            <button
              type="button"
              onClick={handleCleanupDemo}
              disabled={session.isOfflineDemo}
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium px-4 py-2.5 rounded disabled:opacity-40"
            >
              <Trash2 className="w-4 h-4" />
              <span>Supprimer les données de démonstration</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
