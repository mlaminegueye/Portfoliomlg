import React from 'react';

interface StatusBadgeProps {
  status: string;
  isDemo?: boolean;
}

const STATUS_MAP: Record<string, { label: string; classes: string }> = {
  published: {
    label: 'Publié',
    classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  draft: {
    label: 'Brouillon',
    classes: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  unlisted: {
    label: 'Lien privé',
    classes: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  archived: {
    label: 'Archivé',
    classes: 'bg-white/10 text-white/60 border-white/20',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, isDemo = false }) => {
  const info = STATUS_MAP[status] ?? {
    label: status,
    classes: 'bg-white/10 text-white/70 border-white/20',
  };

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`text-[11px] px-2 py-0.5 rounded border font-medium ${info.classes}`}>
        {info.label}
      </span>
      {isDemo && (
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30 uppercase tracking-wider font-semibold">
          Démo
        </span>
      )}
    </span>
  );
};
