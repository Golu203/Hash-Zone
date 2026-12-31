// Serves sitemap.xml, the standalone wholesale pages and the public app routes
// (/products, /about ...) with text and metadata a crawler can read.
// Read-only: it never writes to the database.

const { getCatalog } = require('./_seo/catalog');
const { ORIGIN, APP_PAGES, ALIASES } = require('./_seo/site');
const { PAGES, bySlug } = require('./_seo/pages');
const { renderAppPage, renderPage, renderNotFound, plainShell, esc } = require('./_seo/render');

const EMPTY = { products: [], business: null };

// Date the fixed page text was last edited. Change it when you edit site.js or
// pages.js. Product and section dates come from the database.
const CONTENT_UPDATED = '2026-12-31';

// One day at the CDN, then refreshed in the background. A deploy clears it.
const CACHE = 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800';

function requestedPath(req) {
  const fromRewrite = req.query && req.query.path;
  const raw = Array.isArray(fromRewrite) ? fromRewrite.join('/') : fromRewrite;
  const p = raw != null ? raw : String(req.url || '/').split('?')[0];
  return `/${String(p).replace(/^\/+|\/+$/g, '')}`;
}

function sitemap(products) {
  const day = (d) => String(d || '').slice(0, 10);
  const latest = (list) =>
    list.reduce((max, p) => (day(p.updatedAt) > max ? day(p.updatedAt) : max), CONTENT_UPDATED);
  const entries = [
    ['/', CONTENT_UPDATED],
    ...Object.entries(APP_PAGES).map(([route, p]) => [route, p.listsProducts ? latest(products) : CONTENT_UPDATED]),
    ...PAGES.map((p) => [`/${p.slug}`, latest(products.filter(p.filter))]),
  ];
  const seen = new Set();
  for (const p of products) {
    if (seen.has(p.slug)) continue;
    seen.add(p.slug);
    entries.push([`/product/${p.slug}`, day(p.updatedAt), p.images]);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries
  .map(
    ([url, lastmod, images]) =>
      `<url><loc>${esc(ORIGIN + url)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${(images || [])
        .map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`)
        .join('')}</url>`
  )
  .join('\n')}
</urlset>
`;
}

module.exports = async (req, res) => {
  const send = (status, body, { type = 'text/html', cache = CACHE } = {}) => {
    res.setHeader('Content-Type', `${type}; charset=utf-8`);
    res.setHeader('Cache-Control', cache);
    return res.status(status).send(body);
  };

  try {
    const route = requestedPath(req);
    const target = ALIASES[route] || route;
    const page = bySlug.get(target.slice(1));
    const appPage = APP_PAGES[target];

    if (!page && !appPage && target !== '/sitemap.xml') {
      // Unknown address: the app shows its own error screen, crawlers get a 404.
      return send(404, renderNotFound(), { cache: 'no-store' });
    }

    let data = EMPTY;
    let cache = CACHE;
    try {
      data = await getCatalog();
    } catch (error) {
      // Text pages still work without products. Do not cache the reduced version.
      console.error('SEO: catalogue unavailable:', error.message);
      cache = 'no-store';
    }

    if (target === '/sitemap.xml') return send(200, sitemap(data.products), { type: 'application/xml', cache });
    if (page) return send(200, renderPage(page, data), { cache });
    return send(200, renderAppPage(target, appPage, data), { cache });
  } catch (error) {
    console.error('SEO: render failed:', error);
    return send(200, plainShell(), { cache: 'no-store' });
  }
};
