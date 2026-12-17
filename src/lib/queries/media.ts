import { getSupabaseClient, requireSupabaseClient } from '../supabase';
import { getFallbackPortfolioBundle } from '../fallbackData';
import type { LocalizedText, MediaRow, MediaType } from '../../types/database';

function sanitizeFileBase(name: string): string {
  const base = name.replace(/\.[^/.]+$/, '');
  return (
    base
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'fichier'
  );
}

async function readImageDimensions(file: File): Promise<{ width: number | null; height: number | null }> {
  if (!file.type.startsWith('image/') || typeof window === 'undefined') {
    return { width: null, height: null };
  }
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: img.naturalWidth || null, height: img.naturalHeight || null });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: null, height: null });
    };
    img.src = objectUrl;
  });
}

export async function fetchMediaLibrary(filters?: {
  folder?: string;
  mediaType?: MediaType | 'all';
  search?: string;
}): Promise<MediaRow[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const fb = getFallbackPortfolioBundle();
    const list: MediaRow[] = [];
    const seen = new Set<string>();
    const add = (m: MediaRow | null) => {
      if (m && !seen.has(m.id)) {
        seen.add(m.id);
        list.push(m);
      }
    };
    [...fb.selectedProjects, ...fb.photoSeries, ...fb.films].forEach((p) => add(p.coverMedia));
    return list.filter((item) => {
      if (filters?.folder && filters.folder !== 'all' && item.folder !== filters.folder) return false;
      if (filters?.mediaType && filters.mediaType !== 'all' && item.media_type !== filters.mediaType) {
        return false;
      }
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        return (
          item.file_name.toLowerCase().includes(q) ||
          item.alt_text.fr.toLowerCase().includes(q) ||
          item.alt_text.en.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }

  let query = supabase.from('media').select('*').order('created_at', { ascending: false });

  if (filters?.folder && filters.folder !== 'all') {
    query = query.eq('folder', filters.folder);
  }
  if (filters?.mediaType && filters.mediaType !== 'all') {
    query = query.eq('media_type', filters.mediaType);
  }

  const { data, error } = await query;
  if (error) throw error;

  const rows = (data ?? []) as MediaRow[];
  if (!filters?.search?.trim()) return rows;

  const q = filters.search.trim().toLowerCase();
  return rows.filter(
    (item) =>
      item.file_name.toLowerCase().includes(q) ||
      item.alt_text?.fr?.toLowerCase().includes(q) ||
      item.alt_text?.en?.toLowerCase().includes(q) ||
      (item.credits || '').toLowerCase().includes(q)
  );
}

export async function uploadMediaToStorage(
  file: File,
  options: {
    folder: string;
    altText?: LocalizedText;
    caption?: LocalizedText;
    credits?: string;
  }
): Promise<MediaRow> {
  const supabase = requireSupabaseClient();
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isVideo = file.type.startsWith('video/');
  const mediaType: MediaType = isPdf ? 'pdf' : isVideo ? 'video' : 'image';
  const bucket = isPdf ? 'portfolio-documents' : 'portfolio-media';

  const ext = file.name.split('.').pop()?.toLowerCase() || (isPdf ? 'pdf' : 'jpg');
  const cleanFolder = options.folder.replace(/[^a-z0-9_-]/gi, '') || 'general';
  const storagePath = `${cleanFolder}/${Date.now()}-${sanitizeFileBase(file.name)}.${ext}`;

  const { error: uploadError } = await supabase.storage.from(bucket).upload(storagePath, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  });

  if (uploadError) {
    throw new Error(`Échec téléversement Storage : ${uploadError.message}`);
  }

  const { data: pubData } = supabase.storage.from(bucket).getPublicUrl(storagePath);
  const dimensions = await readImageDimensions(file);

  const { data: inserted, error: dbError } = await supabase
    .from('media')
    .insert({
      bucket,
      storage_path: storagePath,
      public_url: pubData.publicUrl,
      file_name: file.name,
      media_type: mediaType,
      mime_type: file.type || null,
      file_size_bytes: file.size,
      width: dimensions.width,
      height: dimensions.height,
      folder: cleanFolder,
      alt_text: options.altText ?? { fr: file.name, en: file.name },
      caption: options.caption ?? { fr: '', en: '' },
      credits: options.credits?.trim() || null,
      is_external: false,
      is_demo: false,
    })
    .select('*')
    .single();

  if (dbError || !inserted) {
    await supabase.storage.from(bucket).remove([storagePath]);
    throw new Error(`Échec enregistrement média : ${dbError?.message || 'Erreur inconnue'}`);
  }

  return inserted;
}

export async function registerExternalMediaUrl(payload: {
  url: string;
  fileName: string;
  mediaType: MediaType;
  folder: string;
  altText?: LocalizedText;
  caption?: LocalizedText;
  credits?: string;
}): Promise<MediaRow> {
  const supabase = requireSupabaseClient();
  const storagePath = `external/${payload.folder}/${Date.now()}-${sanitizeFileBase(payload.fileName)}`;

  const { data, error } = await supabase
    .from('media')
    .insert({
      bucket: payload.mediaType === 'pdf' ? 'portfolio-documents' : 'portfolio-media',
      storage_path: storagePath,
      public_url: payload.url.trim(),
      file_name: payload.fileName.trim(),
      media_type: payload.mediaType,
      folder: payload.folder,
      alt_text: payload.altText ?? { fr: payload.fileName, en: payload.fileName },
      caption: payload.caption ?? { fr: '', en: '' },
      credits: payload.credits?.trim() || null,
      is_external: true,
      is_demo: false,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Impossible d'ajouter le média externe");
  }
  return data;
}

export async function updateMediaMetadata(
  id: string,
  updates: {
    alt_text: LocalizedText;
    caption: LocalizedText;
    credits: string | null;
    folder: string;
  }
): Promise<MediaRow> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase
    .from('media')
    .update({
      alt_text: updates.alt_text,
      caption: updates.caption,
      credits: updates.credits,
      folder: updates.folder,
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Erreur lors de la mise à jour du média');
  }
  return data;
}

export async function deleteMediaAsset(media: MediaRow): Promise<void> {
  const supabase = requireSupabaseClient();
  if (!media.is_external) {
    await supabase.storage.from(media.bucket).remove([media.storage_path]);
  }
  const { error } = await supabase.from('media').delete().eq('id', media.id);
  if (error) {
    throw new Error(error.message);
  }
}
