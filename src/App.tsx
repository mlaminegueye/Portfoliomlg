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
import { Analytics, type BeforeSendEvent } from '@vercel/analytics/react';

const LazyAdminApp = lazy(() =>
  import('./components/admin/AdminApp').then((m) => ({ default: m.AdminApp }))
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

function filterAnalyticsEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  try {
    const parsed = new URL(event.url, window.location.origin);
    if (parsed.pathname.startsWith('/admin')) {
      return null;
    }
    if (parsed.searchParams.has('preview')) {
      parsed.searchParams.delete('preview');
      return { ...event, url: parsed.toString() };
    }
  } catch {
    if (event.url.includes('/admin')) return null;
  }
  return event;
}

export default function App() {
  return (
    <LocaleProvider>
      <BrowserRouter>
        <HashAdminRedirect />
        <Analytics beforeSend={filterAnalyticsEvent} />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/editions/:slug" element={<EditionDetailPage />} />
          <Route
            path="/admin/*"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen bg-[#141414] text-white flex items-center justify-center text-sm">
                    Chargement de l’administration…
                  </div>
                }
              >
                <LazyAdminApp />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LocaleProvider>
  );
}
