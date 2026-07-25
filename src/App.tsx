const API_URL = import.meta.env.VITE_API_URL || '';

import React, { useState, useEffect } from 'react';
import { PublicPortfolio } from './components/PublicPortfolio';
import { AdminDashboard } from './components/AdminDashboard';
import { SiteContent } from './types';
import { defaultSiteContent } from './data/defaultContent';

export default function App() {
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);
  const [loading, setLoading] = useState(true);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('admin_token'));

  // Fetch content on mount
  useEffect(() => {
    fetchContent();

    // Listen for hash change for #admin route
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setIsAdminOpen(true);
      }
    };

    if (window.location.hash === '#admin') {
      setIsAdminOpen(true);
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const fetchContent = async () => {
    try {
      const res = await fetch('${API_URL}${API_URL}/api/content');
      if (res.ok) {
        const data = await res.json();
        setContent(data);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des données', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (newToken: string) => {
    setToken(newToken);
    localStorage.setItem('admin_token', newToken);
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('admin_token');
  };

  const handleSaveContent = async (newContent: SiteContent): Promise<boolean> => {
    if (!token) return false;

    try {
      const res = await fetch(`${API_URL}/api/content`, {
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
      } else {
        if (res.status === 401) {
          handleLogout();
        }
        return false;
      }
    } catch (err) {
      console.error('Erreur lors de la sauvegarde', err);
      return false;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f5f1] flex items-center justify-center font-serif text-[#141414]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-[#b5762f] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm tracking-widest uppercase text-[#b5762f]">Chargement du portfolio…</p>
        </div>
      </div>
    );
  }

  if (isAdminOpen) {
    return (
      <AdminDashboard
        initialContent={content}
        onSaveContent={handleSaveContent}
        onCloseAdmin={() => {
          setIsAdminOpen(false);
          window.location.hash = '';
        }}
        token={token}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <PublicPortfolio
      content={content}
      onOpenAdmin={() => {
        setIsAdminOpen(true);
        window.location.hash = 'admin';
      }}
    />
  );
}
