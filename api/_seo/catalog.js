// Read-only catalogue access for the SEO pages.
//
// Uses the same public Firestore REST endpoint the product preview already used.
// Results are kept in memory for a few minutes so that a crawler walking the
// whole site does not re-read every product for every page it visits.

const BASE =
  'https://firestore.googleapis.com/v1/projects/hashzone/databases/(default)/documents';
const TTL_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 6000;

// Several live products carry a bundle price of 1 as a stand-in for "not priced
// yet". Anything below this is treated as "price on request" in SEO output.
const MIN_REAL_BUNDLE_PRICE = 100;

let cache = null;
let inflight = null;

function decode(value) {
  if (!value) return null;
  if ('mapValue' in value) return decodeFields(value.mapValue.fields);
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decode);
  if ('integerValue' in value) return Number(value.integerValue);
  if ('nullValue' in value) return null;
  return Object.values(value)[0];
}

function decodeFields(fields) {
  const out = {};
  for (const key of Object.keys(fields || {})) out[key] = decode(fields[key]);
  return out;
}

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`Firestore responded ${res.status}`);
  return res.json();
}

async function listCollection(name) {
  const docs = [];
  let token = '';
  do {
    const page = await getJson(
      `${BASE}/${name}?pageSize=300${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`
    );
    for (const doc of page.documents || []) {
      docs.push({
        ...decodeFields(doc.fields),
        id: doc.name.split('/').pop(),
        updatedAt: doc.updateTime || doc.createTime || null,
      });
    }
    token = page.nextPageToken || '';
  } while (token);
  return docs;
}

// ── Slugs ────────────────────────────────────────────────────────────────────
// These follow `Product.slug` in lib/models/product.dart, with one difference.
// Products without a stored code get "HZ-<hash of the id>" when the app loads
// them. That number depends on the Dart compiler, so it is accepted in incoming
// links but left out of the address given to search engines.
// `SeoHelper.productPath` in the app does the same. Keep the two in step.
const GENERATED_CODE = /(^|-)hz-\d+$/;

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function titleSlug(product) {
  const s = slugify(product.title);
  return s.endsWith('-') ? s.slice(0, -1) : s;
}

function productSlug(product) {
  const sku = slugify(String(product.sku || '').trim());
  const code = String(product.uniqueProductCode || '')
    .toLowerCase()
    .trim()
    .replace(GENERATED_CODE, '');
  return [titleSlug(product), sku, code].filter(Boolean).join('-');
}

function coverImage(product) {
  const images = product.images || [];
  const cover = images.find((i) => i.isCover === true) || images[0];
  return cover && cover.url ? cover.url : '';
}

function resizeImage(url, width) {
  return url && url.includes('/upload/')
    ? url.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_limit/`)
    : url;
}

function normaliseProduct(raw, departments, categories) {
  const bundle = raw.bundle && raw.bundle.bundleName ? raw.bundle : null;
  const price =
    bundle && Number(bundle.bundlePrice) >= MIN_REAL_BUNDLE_PRICE
      ? Math.round(Number(bundle.bundlePrice))
      : null;
  const pieces = bundle ? Number(bundle.totalPieces) || 0 : 0;
  const department = departments.find((d) => d.id === raw.departmentId);
  const category = categories.find((c) => c.id === raw.categoryId);
  return {
    id: raw.id,
    title: String(raw.title || '').replace(/\s+/g, ' ').trim(),
    sku: String(raw.sku || '').trim(),
    description: String(raw.description || '').trim(),
    slug: productSlug(raw),
    titleSlug: titleSlug(raw),
    departmentSlug: department ? department.slug : '',
    categorySlug: category ? category.slug : '',
    image: coverImage(raw),
    images: (raw.images || []).map((i) => i.url).filter(Boolean),
    sizes: bundle ? (bundle.sizes || []).map((s) => String(s).toUpperCase()) : raw.availableSizes || [],
    pieces,
    price,
    perPiece: price && pieces ? Math.round(price / pieces) : null,
    createdAt: raw.createdAt || raw.updatedAt || '',
    updatedAt: raw.updatedAt,
  };
}

async function load() {
  const [products, departments, categories, business] = await Promise.all([
    listCollection('products'),
    listCollection('departments'),
    listCollection('categories'),
    // Contact details are optional: site.js has fallbacks for them.
    getJson(`${BASE}/settings/business`).then((d) => decodeFields(d.fields), () => null),
  ]);
  const list = products
    .filter((p) => p.title)
    .map((p) => normaliseProduct(p, departments, categories))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return { products: list, business };
}

async function getCatalog() {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.data;
  if (!inflight) {
    inflight = load()
      .then((data) => {
        cache = { at: Date.now(), data };
        return data;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

// Same matching rules, in the same order, as ProductDetailScreen in the app.
function findProduct(products, idOrSlug) {
  const match = (wanted) =>
    products.find((p) => {
      if (p.id === idOrSlug || p.slug === wanted || p.titleSlug === wanted) return true;
      const sku = slugify(p.sku);
      return Boolean(sku) && `${p.titleSlug}-${sku}` === wanted;
    });
  const wanted = String(idOrSlug || '').toLowerCase().trim();
  return match(wanted) || match(wanted.replace(GENERATED_CODE, '')) || null;
}

module.exports = { getCatalog, findProduct, resizeImage, productSlug };
