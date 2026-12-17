import { getSupabaseClient, isSupabaseConfigured } from '../supabase';
import { getFallbackPortfolioBundle } from '../fallbackData';
import type { AdminUserRow } from '../../types/database';

export interface AdminSessionState {
  configured: boolean;
  authenticated: boolean;
  isOfflineDemo: boolean;
  userEmail: string | null;
  adminRole: AdminUserRow['role'] | null;
  error: string | null;
}

export interface DashboardStats {
  publishedProjects: number;
  draftProjects: number;
  demoProjects: number;
  editionsCount: number;
  engagementsCount: number;
  experiencesCount: number;
  collaborationsCount: number;
  mediaCount: number;
  unreadMessagesCount: number;
  recentMessages: Array<{
    id: string;
    name: string;
    email: string;
    message: string;
    created_at: string;
    is_read: boolean;
  }>;
  recentProjects: Array<{
    id: string;
    slug: string;
    title: { fr: string; en: string };
    status: string;
    primary_discipline: string;
    is_demo: boolean;
    updated_at: string;
  }>;
}

export async function getAdminSessionStatus(): Promise<AdminSessionState> {
  if (!isSupabaseConfigured) {
    return {
      configured: false,
      authenticated: false,
      isOfflineDemo: false,
      userEmail: null,
      adminRole: null,
      error: null,
    };
  }

  const supabase = getSupabaseClient()!;
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !sessionData.session) {
    return {
      configured: true,
      authenticated: false,
      isOfflineDemo: false,
      userEmail: null,
      adminRole: null,
      error: sessionError?.message ?? null,
    };
  }

  const user = sessionData.session.user;
  const { data: adminRow, error: adminError } = await supabase
    .from('admin_users')
    .select('user_id, email, role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError) {
    await supabase.auth.signOut();
    return {
      configured: true,
      authenticated: false,
      isOfflineDemo: false,
      userEmail: null,
      adminRole: null,
      error: `Erreur vérification admin_users : ${adminError.message}`,
    };
  }

  if (!adminRow) {
    await supabase.auth.signOut();
    return {
      configured: true,
      authenticated: false,
      isOfflineDemo: false,
      userEmail: null,
      adminRole: null,
      error: "Accès refusé : ce compte n'est pas enregistré dans admin_users.",
    };
  }

  return {
    configured: true,
    authenticated: true,
    isOfflineDemo: false,
    userEmail: user.email ?? adminRow.email,
    adminRole: adminRow.role,
    error: null,
  };
}

export async function signInAdmin(email: string, password: string): Promise<AdminSessionState> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      configured: false,
      authenticated: false,
      isOfflineDemo: false,
      userEmail: null,
      adminRole: null,
      error: 'Supabase non configuré.',
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    return {
      configured: true,
      authenticated: false,
      isOfflineDemo: false,
      userEmail: null,
      adminRole: null,
      error: error?.message === 'Invalid login credentials'
        ? 'Identifiants incorrects.'
        : error?.message || 'Erreur de connexion.',
    };
  }

  return getAdminSessionStatus();
}

export async function signOutAdmin(): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
}

export async function updateAdminPassword(newPassword: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, error: 'Supabase non configuré.' };
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const fb = getFallbackPortfolioBundle();
    const all = [...fb.selectedProjects, ...fb.photoSeries, ...fb.films];
    return {
      publishedProjects: all.length,
      draftProjects: 0,
      demoProjects: all.length,
      editionsCount: fb.editions.length,
      engagementsCount: fb.engagements.length,
      experiencesCount: fb.experiences.length,
      collaborationsCount: fb.collaborations.length,
      mediaCount: 17,
      unreadMessagesCount: 0,
      recentMessages: [],
      recentProjects: all.slice(0, 6).map(({ project }) => ({
        id: project.id,
        slug: project.slug,
        title: project.title,
        status: project.status,
        primary_discipline: project.primary_discipline,
        is_demo: project.is_demo,
        updated_at: project.updated_at,
      })),
    };
  }

  const [
    projectsRes,
    editionsRes,
    engagementsRes,
    experiencesRes,
    collaborationsRes,
    mediaRes,
    messagesRes,
  ] = await Promise.all([
    supabase
      .from('projects')
      .select('id, slug, title, status, primary_discipline, is_demo, updated_at')
      .order('updated_at', { ascending: false }),
    supabase.from('portfolio_editions').select('id', { count: 'exact', head: true }),
    supabase.from('engagements').select('id', { count: 'exact', head: true }),
    supabase.from('experiences').select('id', { count: 'exact', head: true }),
    supabase.from('collaborations').select('id', { count: 'exact', head: true }),
    supabase.from('media').select('id', { count: 'exact', head: true }),
    supabase
      .from('contact_messages')
      .select('id, name, email, message, created_at, is_read')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const projects = projectsRes.data ?? [];
  const messages = messagesRes.data ?? [];

  return {
    publishedProjects: projects.filter((p) => p.status === 'published').length,
    draftProjects: projects.filter((p) => p.status === 'draft').length,
    demoProjects: projects.filter((p) => p.is_demo).length,
    editionsCount: editionsRes.count ?? 0,
    engagementsCount: engagementsRes.count ?? 0,
    experiencesCount: experiencesRes.count ?? 0,
    collaborationsCount: collaborationsRes.count ?? 0,
    mediaCount: mediaRes.count ?? 0,
    unreadMessagesCount: messages.filter((m) => !m.is_read).length,
    recentMessages: messages,
    recentProjects: projects.slice(0, 6),
  };
}
