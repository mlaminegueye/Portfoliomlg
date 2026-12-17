import React, { useEffect, useState } from 'react';
import { User, Save, Image as ImageIcon, FileText, Plus, Trash2 } from 'lucide-react';
import { fetchAdminProfile, saveAdminProfile } from '../../../lib/queries/cmsAdmin';
import type {
  MediaRow,
  PracticeAreaI18n,
  ProfileRow,
  PublishStatus,
} from '../../../types/database';
import { useAdminAuth } from '../AdminAuthContext';
import { BilingualInput } from '../ui/BilingualInput';
import { MediaPickerModal } from '../media/MediaPickerModal';

export const ProfileManager: React.FC = () => {
  const { session } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [mediaMap, setMediaMap] = useState<Record<string, MediaRow>>({});
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [pickerTarget, setPickerTarget] = useState<
    'hero_media_id' | 'about_media_id' | 'contact_media_id' | 'cv_media_id' | null
  >(null);

  useEffect(() => {
    let active = true;
    fetchAdminProfile()
      .then((res) => {
        if (!active) return;
        setProfile(res.profile);
        setMediaMap(res.mediaMap);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erreur chargement profil' });
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    if (session.isOfflineDemo) {
      setFeedback({
        type: 'error',
        text: 'Sauvegarde impossible en mode démo hors-ligne. Connectez Supabase.',
      });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const updated = await saveAdminProfile(profile.id, {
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
      setProfile(updated);
      setFeedback({ type: 'success', text: 'Profil & biographie enregistrés.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors de l’enregistrement',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return <div className="py-12 text-sm text-white/50">Chargement du profil…</div>;
  }

  const updatePractice = (idx: number, patch: Partial<PracticeAreaI18n>) => {
    const next = [...(profile.practice_areas || [])];
    next[idx] = { ...next[idx], ...patch };
    setProfile({ ...profile, practice_areas: next });
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-[#b5762f]" />
            <span>Profil & Biographie</span>
          </h2>
          <p className="text-xs text-white/55 mt-1">
            Identité éditoriale, section Hero, biographies FR/EN, CV PDF et domaines de pratique.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-4 py-2.5 rounded transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Enregistrement…' : 'Enregistrer le profil'}</span>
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

      {/* Identity */}
      <section className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
        <h3 className="text-sm font-semibold text-[#e9c88f]">Identité & En-tête</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-white/75 mb-1">Nom complet</label>
            <input
              type="text"
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-white/75 mb-1">Logo / Monogramme</label>
            <input
              type="text"
              value={profile.logo_text}
              onChange={(e) => setProfile({ ...profile, logo_text: e.target.value })}
              className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-white/75 mb-1">Statut</label>
            <select
              value={profile.status}
              onChange={(e) => setProfile({ ...profile, status: e.target.value as PublishStatus })}
              className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 text-sm text-white"
            >
              <option value="published">Publié</option>
              <option value="draft">Brouillon</option>
            </select>
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
        <h3 className="text-sm font-semibold text-[#e9c88f]">Section Hero (Accueil)</h3>
        <BilingualInput
          label="Sur-titre (Eyebrow)"
          value={profile.hero_eyebrow}
          onChange={(hero_eyebrow) => setProfile({ ...profile, hero_eyebrow })}
        />
        <BilingualInput
          label="Titre principal (Hero Title)"
          value={profile.hero_title}
          onChange={(hero_title) => setProfile({ ...profile, hero_title })}
          multiline
          rows={2}
        />
        <BilingualInput
          label="Sous-titre"
          value={profile.hero_subtitle}
          onChange={(hero_subtitle) => setProfile({ ...profile, hero_subtitle })}
          multiline
          rows={2}
        />

        <div className="grid sm:grid-cols-3 gap-4">
          <BilingualInput
            label="Bouton 1 (Projets)"
            value={profile.hero_cta_work}
            onChange={(hero_cta_work) => setProfile({ ...profile, hero_cta_work })}
          />
          <BilingualInput
            label="Bouton 2 (À propos)"
            value={profile.hero_cta_about}
            onChange={(hero_cta_about) => setProfile({ ...profile, hero_cta_about })}
          />
          <BilingualInput
            label="Bouton 3 (Contact)"
            value={profile.hero_cta_contact}
            onChange={(hero_cta_contact) => setProfile({ ...profile, hero_cta_contact })}
          />
        </div>
      </section>

      {/* Portraits & CV */}
      <section className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
        <h3 className="text-sm font-semibold text-[#e9c88f]">Portraits & Curriculum Vitae</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(
            [
              { key: 'hero_media_id', label: 'Image Hero', type: 'image' },
              { key: 'about_media_id', label: 'Portrait À propos', type: 'image' },
              { key: 'contact_media_id', label: 'Portrait Contact', type: 'image' },
              { key: 'cv_media_id', label: 'Fichier CV (PDF)', type: 'pdf' },
            ] as const
          ).map((slot) => {
            const mediaId = profile[slot.key];
            const media = mediaId ? mediaMap[mediaId] : null;
            return (
              <div key={slot.key} className="bg-[#111] border border-white/10 rounded p-3 space-y-2">
                <p className="text-xs font-medium text-white/80">{slot.label}</p>
                {media ? (
                  slot.type === 'image' ? (
                    <img src={media.public_url} alt="" className="w-full h-24 object-cover rounded" />
                  ) : (
                    <div className="h-24 flex flex-col items-center justify-center bg-black/30 rounded text-xs text-[#e9c88f] px-2 text-center">
                      <FileText className="w-6 h-6 mb-1" />
                      <span className="truncate w-full">{media.file_name}</span>
                    </div>
                  )
                ) : (
                  <div className="h-24 flex items-center justify-center bg-black/20 rounded text-[11px] text-white/35">
                    Défaut / Non défini
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setPickerTarget(slot.key)}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 text-xs py-1.5 rounded"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Sélectionner</span>
                </button>
              </div>
            );
          })}
        </div>

        <BilingualInput
          label="Libellé du bouton CV"
          value={profile.cv_label}
          onChange={(cv_label) => setProfile({ ...profile, cv_label })}
        />
      </section>

      {/* Biographies */}
      <section className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
        <h3 className="text-sm font-semibold text-[#e9c88f]">Biographies</h3>
        <BilingualInput
          label="Sur-titre À propos"
          value={profile.about_eyebrow}
          onChange={(about_eyebrow) => setProfile({ ...profile, about_eyebrow })}
        />
        <BilingualInput
          label="Biographie courte"
          value={profile.short_bio}
          onChange={(short_bio) => setProfile({ ...profile, short_bio })}
          multiline
          rows={3}
        />
        <BilingualInput
          label="Titre Biographie étendue"
          value={profile.extended_bio_title}
          onChange={(extended_bio_title) => setProfile({ ...profile, extended_bio_title })}
        />
        <BilingualInput
          label="Texte Biographie étendue"
          value={profile.extended_bio}
          onChange={(extended_bio) => setProfile({ ...profile, extended_bio })}
          multiline
          rows={5}
        />
      </section>

      {/* Practice Areas */}
      <section className="bg-[#1a1a1a] border border-white/10 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#e9c88f]">
            Domaines de pratique ({profile.practice_areas?.length || 0})
          </h3>
          <button
            type="button"
            onClick={() =>
              setProfile({
                ...profile,
                practice_areas: [
                  ...(profile.practice_areas || []),
                  {
                    id: Date.now().toString(),
                    number: String((profile.practice_areas?.length || 0) + 1).padStart(2, '0'),
                    title: { fr: '', en: '' },
                    desc: { fr: '', en: '' },
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter un domaine</span>
          </button>
        </div>

        <BilingualInput
          label="Titre de section Domaines"
          value={profile.practice_title}
          onChange={(practice_title) => setProfile({ ...profile, practice_title })}
        />

        <div className="space-y-3">
          {(profile.practice_areas || []).map((prac, idx) => (
            <div key={prac.id} className="bg-[#111] border border-white/10 rounded p-4 space-y-3">
              <div className="flex items-center justify-between">
                <input
                  type="text"
                  value={prac.number}
                  onChange={(e) => updatePractice(idx, { number: e.target.value })}
                  className="w-20 bg-[#1a1a1a] border border-white/20 rounded px-2.5 py-1 text-xs text-[#e9c88f] font-mono"
                />
                <button
                  type="button"
                  onClick={() =>
                    setProfile({
                      ...profile,
                      practice_areas: profile.practice_areas.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-400 hover:text-red-300 text-xs"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <BilingualInput
                label="Titre du domaine"
                value={prac.title}
                onChange={(title) => updatePractice(idx, { title })}
              />
              <BilingualInput
                label="Description"
                value={prac.desc}
                onChange={(desc) => updatePractice(idx, { desc })}
                multiline
                rows={2}
              />
            </div>
          ))}
        </div>
      </section>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        onSelect={(media) => {
          setMediaMap((prev) => ({ ...prev, [media.id]: media }));
          if (pickerTarget) {
            setProfile({ ...profile, [pickerTarget]: media.id });
          }
        }}
        allowedType={pickerTarget === 'cv_media_id' ? 'pdf' : 'image'}
        defaultFolder={pickerTarget === 'cv_media_id' ? 'cv' : 'profile'}
        title={pickerTarget === 'cv_media_id' ? 'Choisir le CV (PDF)' : 'Choisir un portrait'}
      />
    </form>
  );
};
