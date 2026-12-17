import React, { useEffect, useState, useCallback } from 'react';
import {
  getAdminSessionStatus,
  signInAdmin,
  signOutAdmin,
  type AdminSessionState,
} from '../../lib/queries/admin';
import { getSupabaseClient } from '../../lib/supabase';
import { AdminAuthContext } from './AdminAuthContext';
import { AdminLogin } from './AdminLogin';

export const AdminAuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<AdminSessionState>({
    configured: false,
    authenticated: false,
    isOfflineDemo: false,
    userEmail: null,
    adminRole: null,
    error: null,
  });

  const refreshSession = useCallback(async () => {
    const status = await getAdminSessionStatus();
    setSession(status);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshSession();
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      refreshSession();
    });
    return () => {
      listener.subscription.unsubscribe();
    };
  }, [refreshSession]);

  const handleSignIn = async (email: string, password: string) => {
    const result = await signInAdmin(email, password);
    setSession(result);
    return result;
  };

  const handleEnterOfflineDemo = () => {
    if (session.configured) return;
    setSession({
      configured: false,
      authenticated: true,
      isOfflineDemo: true,
      userEmail: 'mode-demo@local',
      adminRole: 'admin',
      error: null,
    });
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setSession((prev) => ({
      ...prev,
      authenticated: false,
      isOfflineDemo: false,
      userEmail: null,
      adminRole: null,
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#141414] text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#b5762f] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-widest text-white/60">
            Vérification de session…
          </p>
        </div>
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <AdminLogin
        configured={session.configured}
        initialError={session.error}
        onSignIn={handleSignIn}
        onEnterOfflineDemo={!session.configured ? handleEnterOfflineDemo : undefined}
      />
    );
  }

  return (
    <AdminAuthContext.Provider value={{ session, refreshSession, logout: handleLogout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};
