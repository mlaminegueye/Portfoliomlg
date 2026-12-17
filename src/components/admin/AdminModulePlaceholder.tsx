import React from 'react';
import { Wrench } from 'lucide-react';

interface AdminModulePlaceholderProps {
  title: string;
  phaseLabel: string;
  description: string;
}

export const AdminModulePlaceholder: React.FC<AdminModulePlaceholderProps> = ({
  title,
  phaseLabel,
  description,
}) => {
  return (
    <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-8 space-y-3">
      <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#e9c88f]">
        <Wrench className="w-4 h-4" />
        <span>{phaseLabel}</span>
      </div>
      <h2 className="text-xl font-bold text-white">{title}</h2>
      <p className="text-sm text-white/65 max-w-2xl leading-relaxed">{description}</p>
    </div>
  );
};
