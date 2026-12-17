import React, { useEffect, useState } from 'react';
import { X, Upload, Search, FileText, Check } from 'lucide-react';
import { fetchMediaLibrary, uploadMediaToStorage } from '../../../lib/queries/media';
import type { MediaRow, MediaType } from '../../../types/database';
import { useAdminAuth } from '../AdminAuthContext';

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (media: MediaRow) => void;
  allowedType?: MediaType | 'all';
  defaultFolder?: string;
  title?: string;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  onClose,
  onSelect,
  allowedType,
  defaultFolder = 'projects',
  title = 'Sélectionner un média',
}) => {
  const effectiveType: MediaType | 'all' = allowedType || 'image';
  const { session } = useAdminAuth();
  const [items, setItems] = useState<MediaRow[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    fetchMediaLibrary({ mediaType: effectiveType, search }).then((data) => {
      if (!active) return;
      setItems(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [open, effectiveType, search]);

  if (!open) return null;

  const handleQuickUpload = async (file: File | undefined) => {
    if (!file) return;
    if (session.isOfflineDemo) {
      setError('Téléversement indisponible en mode démo hors-ligne.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const created = await uploadMediaToStorage(file, { folder: defaultFolder });
      setItems((prev) => [created, ...prev]);
      onSelect(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec téléversement');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-[#1a1a1a] border border-white/15 rounded-xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h3 className="text-base font-semibold text-white">{title}</h3>
          <button type="button" onClick={onClose} className="text-white/50 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#151515]">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-white/40 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher dans la médiathèque…"
              className="w-full bg-[#111] border border-white/20 rounded pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#b5762f]"
            />
          </div>

          <label className="cursor-pointer inline-flex items-center gap-2 bg-[#b5762f] hover:bg-[#9a6225] text-white text-xs font-medium px-3.5 py-2 rounded transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Envoi…' : 'Téléverser un nouveau fichier'}</span>
            <input
              type="file"
              accept={effectiveType === 'pdf' ? 'application/pdf' : 'image/*,application/pdf'}
              className="hidden"
              disabled={uploading}
              onChange={(e) => handleQuickUpload(e.target.files?.[0])}
            />
          </label>
        </div>

        {error && (
          <div className="mx-6 mt-3 p-2.5 rounded bg-red-500/15 border border-red-500/30 text-xs text-red-200">
            {error}
          </div>
        )}

        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <p className="text-sm text-white/50 text-center py-10">Chargement…</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-white/50 text-center py-10">Aucun média disponible.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {items.map((media) => (
                <button
                  key={media.id}
                  type="button"
                  onClick={() => {
                    onSelect(media);
                    onClose();
                  }}
                  className="group text-left bg-[#141414] border border-white/10 hover:border-[#b5762f] rounded-lg overflow-hidden transition-colors"
                >
                  <div className="aspect-[4/3] bg-black/40 relative flex items-center justify-center overflow-hidden">
                    {media.media_type === 'image' ? (
                      <img
                        src={media.public_url}
                        alt={media.alt_text?.fr || media.file_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <FileText className="w-8 h-8 text-[#e9c88f]" />
                    )}
                    <div className="absolute inset-0 bg-[#b5762f]/0 group-hover:bg-[#b5762f]/20 flex items-center justify-center transition-colors">
                      <span className="opacity-0 group-hover:opacity-100 bg-[#b5762f] text-white p-1.5 rounded-full">
                        <Check className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                  <p className="p-2 text-[11px] text-white/80 truncate">{media.file_name}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
