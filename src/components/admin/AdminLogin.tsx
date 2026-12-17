import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, AlertCircle, Database, Eye, ArrowLeft } from 'lucide-react';
import type { AdminSessionState } from '../../lib/queries/admin';

interface AdminLoginProps {
  configured: boolean;
  initialError?: string | null;
  onSignIn: (email: string, password: string) => Promise<AdminSessionState>;
  onEnterOfflineDemo?: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  configured,
  initialError,
  onSignIn,
  onEnterOfflineDemo,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) return;
    setLoading(true);
    setError(null);
    const res = await onSignIn(email, password);
    setLoading(false);
    if (!res.authenticated) {
      setError(res.error || 'Échec de la connexion.');
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#1f1f1f] border border-white/10 rounded-xl p-8 shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-[#b5762f]/20 text-[#e9c88f] flex items-center justify-center border border-[#b5762f]/30">
            <Lock className="w-8 h-8" />
          </div>
        </div>

        <h1 className="serif text-2xl text-center font-medium mb-2">
          Espace Administration
        </h1>
        <p className="text-sm text-center text-white/60 mb-6">
          Mouhamed Lamine Gueye — Gestion du Portfolio
        </p>

        {!configured ? (
          <div className="space-y-4">
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 text-xs text-amber-200 space-y-2 leading-relaxed">
              <div className="flex items-center gap-2 font-semibold text-amber-300">
                <Database className="w-4 h-4 shrink-0" />
                <span>Projet Supabase non encore connecté</span>
              </div>
              <p>
                Les migrations SQL et la structure du back-office sont prêtes. Dès que vous aurez créé
                votre projet Supabase, renseignez <code className="text-white">VITE_SUPABASE_URL</code>{' '}
                et <code className="text-white">VITE_SUPABASE_ANON_KEY</code> dans{' '}
                <code className="text-white">.env.local</code> pour activer l’authentification réelle.
              </p>
            </div>

            {onEnterOfflineDemo && (
              <button
                type="button"
                onClick={onEnterOfflineDemo}
                className="w-full py-3 px-4 bg-[#b5762f] hover:bg-[#9a6225] text-white text-sm font-medium rounded transition-colors flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span>Explorer l’interface CMS (Mode Démo hors-ligne)</span>
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs uppercase tracking-wider text-white/70 mb-2 font-medium">
                Adresse e-mail administrateur
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@exemple.com"
                className="w-full bg-[#141414] border border-white/20 rounded px-4 py-3 text-sm text-white focus:outline-none focus:border-[#b5762f] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs uppercase tracking-wider text-white/70 mb-2 font-medium">
                Mot de passe
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#141414] border border-white/20 rounded px-4 py-3 text-sm text-white focus:outline-none focus:border-[#b5762f] transition-colors"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-xs p-3 rounded flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#b5762f] hover:bg-[#9a6225] text-white text-sm font-medium rounded transition-colors disabled:opacity-50"
            >
              {loading ? 'Vérification Supabase Auth…' : 'Se connecter'}
            </button>

            <p className="text-[11px] text-white/40 text-center pt-1">
              Inscriptions publiques désactivées · Accès réservé via Supabase RLS
            </p>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour au portfolio public</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
