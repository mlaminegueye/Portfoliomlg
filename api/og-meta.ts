import type { IncomingMessage, ServerResponse } from 'http';

type Locale = 'fr' | 'en';
type LocalizedText = { fr?: string; en?: string } | string | null | undefined;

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

function pickLocalized(field: LocalizedText, lang: Locale): string {
  if (!field) return '';
  if (typeof field === 'string') return field;
  const primary = field[lang]?.trim();
  if (primary) return primary;
  const fallback = field[lang === 'fr' ? 'en' : 'fr']?.trim();
  return fallback || '';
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

  if (!supabaseUrl || !anonKey || !slug) {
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
  const langParam: Locale = getQueryParam(req, 'lang') === 'en' ? 'en' : 'fr';

  const host = req.headers.host || 'work.mouhamedlaminegueye.online';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const canonicalPath =
    slug && typeParam === 'edition'
      ? `/editions/${slug}`
      : slug
        ? `/projects/${slug}`
        : '/';
  const canonicalUrl = `${protocol}://${host}${canonicalPath}${langParam === 'en' ? '?lang=en' : ''}`;

  let meta: { title: string; description: string; imageUrl: string } | null = null;
  try {
    meta = await fetchSupabaseMeta(typeParam, slug, langParam);
  } catch {
    meta = null;
  }

  const pageTitle = meta?.title
    ? `${meta.title} — Mouhamed Lamine Gueye`
    : 'Mouhamed Lamine Gueye — Visual Storyteller';
  const pageDescription =
    meta?.description ||
    (langParam === 'en'
      ? 'Portfolio of Mouhamed Lamine Gueye, Dakar-based visual storyteller: graphic design, documentary photography and filmmaking.'
      : 'Portfolio de Mouhamed Lamine Gueye, Visual Storyteller à Dakar : design graphique, photographie documentaire et cinéma.');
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
