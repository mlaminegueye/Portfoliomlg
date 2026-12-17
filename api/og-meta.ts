import type { IncomingMessage, ServerResponse } from 'http';
import { getFallbackEditionDetail, getFallbackProjectDetail } from '../src/lib/fallbackData.js';
import type { Locale, LocalizedText } from '../src/types/database.js';

interface VercelReq extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
}

interface VercelRes extends ServerResponse {
  status?: (code: number) => VercelRes;
  send?: (body: string) => void;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pickLocalized(field: LocalizedText | string | null | undefined, lang: Locale): string {
  if (!field) return '';
  if (typeof field === 'string') return field;
  return field[lang]?.trim() || field[lang === 'fr' ? 'en' : 'fr']?.trim() || '';
}

function getQueryParam(req: VercelReq, key: string): string {
  if (req.query && req.query[key]) {
    const val = req.query[key];
    return Array.isArray(val) ? val[0] || '' : val;
  }
  const url = new URL(req.url || '/', 'https://work.mouhamedlaminegueye.online');
  return url.searchParams.get(key) || '';
}

async function fetchSupabaseMeta(type: 'project' | 'edition', slug: string, lang: Locale) {
  const supabaseUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').trim();
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (!supabaseUrl || !anonKey) {
    return null;
  }

  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
  };

  if (type === 'project') {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/projects?slug=eq.${encodeURIComponent(slug)}&status=eq.published&select=title,description,seo_title,seo_description,cover_media_id,seo_image_id`,
      { headers }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{
      title: LocalizedText;
      description: LocalizedText;
      seo_title: LocalizedText;
      seo_description: LocalizedText;
      cover_media_id: string | null;
      seo_image_id: string | null;
    }>;
    const row = rows[0];
    if (!row) return null;

    let imageUrl = '';
    const mediaId = row.seo_image_id || row.cover_media_id;
    if (mediaId) {
      const mRes = await fetch(
        `${supabaseUrl}/rest/v1/media?id=eq.${encodeURIComponent(mediaId)}&select=public_url`,
        { headers }
      );
      if (mRes.ok) {
        const mediaRows = (await mRes.json()) as Array<{ public_url: string }>;
        imageUrl = mediaRows[0]?.public_url || '';
      }
    }

    return {
      title: pickLocalized(row.seo_title, lang) || pickLocalized(row.title, lang),
      description: pickLocalized(row.seo_description, lang) || pickLocalized(row.description, lang),
      imageUrl,
    };
  }

  const res = await fetch(
    `${supabaseUrl}/rest/v1/portfolio_editions?slug=eq.${encodeURIComponent(slug)}&status=in.(published,unlisted)&select=title,description,intro,seo_title,seo_description,cover_media_id`,
    { headers }
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{
    title: LocalizedText;
    description: LocalizedText;
    intro: LocalizedText;
    seo_title: LocalizedText;
    seo_description: LocalizedText;
    cover_media_id: string | null;
  }>;
  const row = rows[0];
  if (!row) return null;

  let imageUrl = '';
  if (row.cover_media_id) {
    const mRes = await fetch(
      `${supabaseUrl}/rest/v1/media?id=eq.${encodeURIComponent(row.cover_media_id)}&select=public_url`,
      { headers }
    );
    if (mRes.ok) {
      const mediaRows = (await mRes.json()) as Array<{ public_url: string }>;
      imageUrl = mediaRows[0]?.public_url || '';
    }
  }

  return {
    title: pickLocalized(row.seo_title, lang) || pickLocalized(row.title, lang),
    description:
      pickLocalized(row.seo_description, lang) ||
      pickLocalized(row.intro, lang) ||
      pickLocalized(row.description, lang),
    imageUrl,
  };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  const typeParam = getQueryParam(req, 'type') === 'edition' ? 'edition' : 'project';
  const slug = getQueryParam(req, 'slug');
  const langParam = getQueryParam(req, 'lang') === 'en' ? 'en' : 'fr';

  const host = req.headers.host || 'work.mouhamedlaminegueye.online';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const canonicalPath = typeParam === 'edition' ? `/editions/${slug}` : `/projects/${slug}`;
  const canonicalUrl = `${protocol}://${host}${canonicalPath}${langParam === 'en' ? '?lang=en' : ''}`;

  let meta = slug ? await fetchSupabaseMeta(typeParam, slug, langParam).catch(() => null) : null;

  if (!meta && slug) {
    if (typeParam === 'project') {
      const fb = getFallbackProjectDetail(slug);
      if (fb) {
        meta = {
          title: pickLocalized(fb.project.seo_title, langParam) || pickLocalized(fb.project.title, langParam),
          description:
            pickLocalized(fb.project.seo_description, langParam) ||
            pickLocalized(fb.project.description, langParam),
          imageUrl: fb.coverMedia?.public_url || '',
        };
      }
    } else {
      const fb = getFallbackEditionDetail(slug);
      if (fb) {
        meta = {
          title: pickLocalized(fb.edition.seo_title, langParam) || pickLocalized(fb.edition.title, langParam),
          description:
            pickLocalized(fb.edition.seo_description, langParam) ||
            pickLocalized(fb.edition.intro, langParam) ||
            pickLocalized(fb.edition.description, langParam),
          imageUrl: fb.coverMedia?.public_url || '',
        };
      }
    }
  }

  const pageTitle = meta?.title
    ? `${meta.title} — Mouhamed Lamine Gueye`
    : 'Mouhamed Lamine Gueye — Visual Storyteller';
  const pageDescription =
    meta?.description ||
    'Portfolio de Mouhamed Lamine Gueye, Visual Storyteller à Dakar : design graphique, photographie documentaire et cinéma.';
  const ogImage = meta?.imageUrl || '';

  const html = `<!doctype html>
<html lang="${langParam}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeHtml(pageDescription)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Mouhamed Lamine Gueye" />
    <meta property="og:title" content="${escapeHtml(pageTitle)}" />
    <meta property="og:description" content="${escapeHtml(pageDescription)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    ${ogImage ? `<meta property="og:image" content="${escapeHtml(ogImage)}" />` : ''}
    <meta name="twitter:card" content="${ogImage ? 'summary_large_image' : 'summary'}" />
    <meta name="twitter:title" content="${escapeHtml(pageTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(pageDescription)}" />
    ${ogImage ? `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />` : ''}
  </head>
  <body>
    <main>
      <h1>${escapeHtml(pageTitle)}</h1>
      <p>${escapeHtml(pageDescription)}</p>
      <a href="${escapeHtml(canonicalUrl)}">Voir le portfolio</a>
    </main>
  </body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  if (res.status && res.send) {
    res.status(200).send(html);
  } else {
    res.statusCode = 200;
    res.end(html);
  }
}
