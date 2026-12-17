import React from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';

interface SiteFooterProps {
  name: string;
  note: string;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ name, note }) => {
  return (
    <footer className="w-full bg-[#141414] text-white/60 py-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
        <p>{name}</p>
        <div className="flex items-center gap-6">
          <p>{note}</p>
          <Link
            to="/admin"
            className="text-white/30 hover:text-[#e9c88f] transition-colors p-1"
            title="Espace Administrateur"
            aria-label="Espace Administrateur"
          >
            <Lock className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </footer>
  );
};
