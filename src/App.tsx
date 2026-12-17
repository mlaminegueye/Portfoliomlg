import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import { LocaleProvider, useLocale } from './context/LocaleContext';
import { PublicPortfolio } from './components/PublicPortfolio';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { EditionDetailPage } from './pages/EditionDetailPage';
import { fetchPublicPortfolioBundle } from './lib/queries/public';
import { getFallbackPortfolioBundle } from './lib/fallbackData';
import type { PublicPortfolioBundle } from './types/portfolio';
import type { SiteContent } from './types';
import { defaultSiteContent } from './data/defaultContent';

const LazyLegacyAdmin = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

const HashAdminRedirect: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (window.location.hash === '#admin' && location.pathname !== '/admin') {
      navigate('/admin', { replace: true });
    }
  }, [location, navigate]);

  return null;
};

const HomePage: React.FC = () => {
  const { locale } = useLocale();
  const [bundle, setBundle] = useState<PublicPortfolioBundle>(() => getFallbackPortfolioBundle());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicPortfolioBundle().then((data) => {
      if (!active) return;
      setBundle(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f5f1] flex items-center justify-center font-serif text-[#141414]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-[#b5762f] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm tracking-widest uppercase text-[#b5762f]">
            {locale === 'fr' ? 'Chargement du portfolio…' : 'Loading portfolio…'}
          </p>
        </div>
      </div>
    );
  }

  return <PublicPortfolio bundle={bundle} />;
};

/**
 * Temporary wrapper preserving the existing AdminDashboard at /admin
 * until Phases 3–5 replace it with the Supabase Auth + 12-module CMS.
 */
const LegacyAdminBridge: React.FC = () => {
  const navigate = useNavigate();
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('admin_token'));

  useEffect(() => {
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setContent(data);
      })
      .catch(() => {});
  }, []);

  const handleSaveContent = async (newContent: SiteContent): Promise<boolean> => {
    if (!token) return false;
    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newContent),
      });
      if (res.ok) {
        setContent(newContent);
        return true;
      }
      if (res.status === 401) {
        setToken(null);
        localStorage.removeItem('admin_token');
      }
      return false;
    } catch {
      return false;
    }
  };

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#141414] text-white flex items-center justify-center text-sm">
          Chargement de l’administration…
        </div>
      }
    >
      <LazyLegacyAdmin
        initialContent={content}
        onSaveContent={handleSaveContent}
        onCloseAdmin={() => navigate('/')}
        token={token}
        onLogin={(newToken) => {
          setToken(newToken);
          localStorage.setItem('admin_token', newToken);
        }}
        onLogout={() => {
          setToken(null);
          localStorage.removeItem('admin_token');
        }}
      />
    </Suspense>
  );
};

export default function App() {
  return (
    <LocaleProvider>
      <BrowserRouter>
        <HashAdminRedirect />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/editions/:slug" element={<EditionDetailPage />} />
          <Route path="/admin/*" element={<LegacyAdminBridge />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LocaleProvider>
  );
}
