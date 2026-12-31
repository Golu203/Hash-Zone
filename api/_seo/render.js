// HTML rendering for the SEO layer. Two kinds of output:
//
//  * renderShell  - the normal Flutter app page (web/index.html) with the right
//                   title, canonical, schema and readable text for that URL. The
//                   app still loads and runs exactly as before.
//  * renderPage   - a light standalone page (sections, Tirupur, cities, guide).

const fs = require('fs');
const path = require('path');
const { ORIGIN, LOGO, contactFrom } = require('./site');
const { PAGES, bySlug } = require('./pages');
const { resizeImage } = require('./catalog');

// web/index.html is bundled with the function (see "includeFiles" in vercel.json).
const TEMPLATE = fs
  .readFileSync(path.join(process.cwd(), 'web', 'index.html'), 'utf8')
  .replace('$FLUTTER_BASE_HREF', '/');

const ORG_ID = `${ORIGIN}/#organization`;

const esc = (value) =>
  String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// "<" is escaped so product text can never close the script tag.
const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const absolute = (p) => `${ORIGIN}${p}`;
const digits = (phone) => String(phone).replace(/[^\d]/g, '');

const waLink = (contact, text) =>
  `https://wa.me/${digits(contact.whatsApp)}?text=${encodeURIComponent(text)}`;

function sizeLabel(product) {
  const s = product.sizes;
  if (!s.length) return '';
  return s.length === 1 ? s[0] : `${s[0]} to ${s[s.length - 1]}`;
}

function bundleText(product) {
  const parts = [];
  if (product.pieces) parts.push(`Bundle of ${product.pieces} pieces`);
  if (sizeLabel(product)) parts.push(`sizes ${sizeLabel(product)}`);
  return parts.join(', ');
}

function imageAlt(product) {
  const who = { menswear: "men's", womenswear: "women's", boyswear: "boys'", girlswear: "girls'" }[
    product.departmentSlug
  ];
  return `${product.title}${product.sku ? ` ${product.sku}` : ''}, ${who ? `${who} ` : ''}wholesale from Tiruppur`;
}

function contactBlock(contact) {
  return `<address>
    <strong>Sree Meenakshi Textiles (HASH ZONE)</strong><br>${esc(contact.address)}<br>
    Phone: ${contact.phones.map((p) => `<a href="tel:${esc(p)}">${esc(p)}</a>`).join(', ')}<br>
    WhatsApp: <a href="${esc(waLink(contact, 'Hello, I have a wholesale enquiry.'))}">${esc(contact.whatsApp)}</a><br>
    Email: <a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a><br>
    <a href="${esc(contact.maps)}">Open in Google Maps</a></address>`;
}

function breadcrumbSchema(crumbs) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, url], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absolute(url),
    })),
  };
}

function faqSchema(faqs) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

function itemListSchema(products) {
  return {
    '@type': 'ItemList',
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: absolute(`/product/${p.slug}`),
      name: p.title,
    })),
  };
}

const faqHtml = (faqs) =>
  faqs.length
    ? `<h2>Frequently asked questions</h2>${faqs
        .map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`)
        .join('')}`
    : '';

// ── App shell ────────────────────────────────────────────────────────────────

function replaceBlock(html, name, content) {
  const open = `<!--seo:${name}-->`;
  const close = `<!--/seo:${name}-->`;
  const start = html.indexOf(open);
  const end = html.indexOf(close);
  if (start === -1 || end === -1) throw new Error(`Missing ${name} markers in web/index.html`);
  return html.slice(0, start + open.length) + content + html.slice(end);
}

function shellHead({ title, description, url, image, graph, robots, ogType }) {
  const canonical = absolute(url);
  return `
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">${robots ? `\n  <meta name="robots" content="${robots}">` : ''}
  <link rel="canonical" href="${esc(canonical)}">
  <meta name="hz-seo-path" content="${esc(url)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="${ogType || 'website'}">
  <meta property="og:image" content="${esc(image || LOGO)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:site_name" content="HASH ZONE">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(image || LOGO)}">
  ${graph && graph.length ? `<script type="application/ld+json" id="hz-page-jsonld" data-path="${esc(url)}">${jsonLd({ '@context': 'https://schema.org', '@graph': graph })}</script>` : ''}
  `;
}

const shellNav = () =>
  `<nav aria-label="Sections"><ul>${[
    ['/products', 'Shop by category'],
    ...PAGES.filter((p) => p.primary).map((p) => [`/${p.slug}`, p.nav]),
    ['/about', 'About us'],
    ['/contact', 'Contact'],
  ]
    .map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`)
    .join('')}</ul></nav>`;

function renderShell(head, body) {
  return replaceBlock(replaceBlock(TEMPLATE, 'head', shellHead(head)), 'body', body);
}

// The untouched app page. Used whenever anything goes wrong, so the app loads.
const plainShell = () => TEMPLATE;

function productGroups(products) {
  return [
    ['menswear', "Men's wear", 'mens-wear-wholesale'],
    ['womenswear', "Women's wear", 'womens-wear-wholesale'],
    ['boyswear', "Boys' wear", 'boys-wear-wholesale'],
    ['girlswear', "Girls' wear", 'girls-wear-wholesale'],
  ]
    .map(([slug, label, page]) => {
      const list = products.filter((p) => p.departmentSlug === slug);
      if (!list.length) return '';
      return `<h2><a href="/${page}">${label} wholesale</a></h2><ul>${list
        .map(
          (p) =>
            `<li><a href="/product/${esc(p.slug)}">${esc(p.title)} ${esc(p.sku)}</a>${bundleText(p) ? `: ${esc(bundleText(p))}` : ''}</li>`
        )
        .join('')}</ul>`;
    })
    .join('');
}

function renderAppPage(route, page, { products, business }) {
  const contact = contactFrom(business);
  const faqs = page.faqs || [];
  const graph = [
    {
      '@type': page.type,
      '@id': `${absolute(route)}#webpage`,
      url: absolute(route),
      name: page.title,
      description: page.description,
      isPartOf: { '@id': `${ORIGIN}/#website` },
      about: { '@id': ORG_ID },
    },
    breadcrumbSchema([['Home', '/'], [page.h1, route]]),
  ];
  if (faqs.length) graph.push(faqSchema(faqs));
  if (page.listsProducts && products.length) graph.push(itemListSchema(products));

  const body = `
    <h1>${esc(page.h1)}</h1>
    ${page.body({ contact, contactBlock: contactBlock(contact), productGroups: productGroups(products) })}
    ${faqHtml(faqs)}
    ${shellNav()}`;
  return renderShell({ title: page.title, description: page.description, url: route, graph }, body);
}

const SECTION_FOR = {
  menswear: 'mens-wear-wholesale',
  womenswear: 'womens-wear-wholesale',
  boyswear: 'boys-wear-wholesale',
  girlswear: 'girls-wear-wholesale',
};

function productMeta(p) {
  const name = `${p.title}${p.sku ? ` ${p.sku}` : ''}`;
  const bundle = bundleText(p);
  return {
    title: `${name} Wholesale | HASH ZONE`,
    description: `${name} wholesale from HASH ZONE, a clothing manufacturer in Tiruppur.${bundle ? ` ${bundle}${p.price ? `, ${inr(p.price)} per bundle` : ''}.` : ''} Dispatched across India.`,
  };
}

function renderProduct(p, products) {
  const url = `/product/${p.slug}`;
  const meta = productMeta(p);
  const section = bySlug.get(SECTION_FOR[p.departmentSlug]);
  const image = p.image ? resizeImage(p.image, 1200) : '';
  const product = {
    '@type': 'Product',
    '@id': `${absolute(url)}#product`,
    name: p.title,
    description: p.description || meta.description,
    sku: p.sku || p.id,
    brand: { '@type': 'Brand', name: 'HASH ZONE' },
    manufacturer: { '@id': ORG_ID },
    ...(p.images.length ? { image: p.images.map((i) => resizeImage(i, 1200)) } : {}),
    ...(p.sizes.length ? { size: p.sizes.join(', ') } : {}),
  };
  // No price means no offer. Publishing a placeholder price would be misleading.
  if (p.price) {
    product.offers = {
      '@type': 'Offer',
      url: absolute(url),
      priceCurrency: 'INR',
      price: String(p.price),
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': ORG_ID },
      ...(p.pieces
        ? { eligibleQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: `bundle of ${p.pieces} pieces` } }
        : {}),
    };
  }
  const crumbs = [['Home', '/'], ['Products', '/products']];
  if (section) crumbs.push([section.nav, `/${section.slug}`]);
  crumbs.push([p.title, url]);

  const related = products
    .filter((o) => o.slug !== p.slug && o.departmentSlug === p.departmentSlug)
    .sort((a, b) => Number(b.categorySlug === p.categorySlug) - Number(a.categorySlug === p.categorySlug))
    .slice(0, 8);

  const body = `
    <p>${crumbs
      .slice(0, -1)
      .map(([name, href]) => `<a href="${href}">${esc(name)}</a>`)
      .join(' / ')} / ${esc(p.title)}</p>
    <h1>${esc(p.title)}</h1>
    ${p.image ? `<img src="${esc(resizeImage(p.image, 600))}" alt="${esc(imageAlt(p))}" width="300" height="400" loading="lazy">` : ''}
    <ul>
      ${p.sku ? `<li>SKU: ${esc(p.sku)}</li>` : ''}
      ${bundleText(p) ? `<li>${esc(bundleText(p))}</li>` : ''}
      <li>${p.price ? `Bundle price: ${inr(p.price)}` : 'Price on request'}</li>
    </ul>
    ${p.description ? `<p>${esc(p.description)}</p>` : ''}
    <p>Made in Tiruppur, Tamil Nadu. Dispatched within 1 to 3 business days of payment confirmation. See the <a href="/shipping-policy">shipping policy</a>.</p>
    ${related.length ? `<h2>Related products</h2><ul>${related.map((r) => `<li><a href="/product/${esc(r.slug)}">${esc(r.title)} ${esc(r.sku)}</a></li>`).join('')}</ul>` : ''}
    ${shellNav()}`;

  return renderShell(
    { ...meta, url, image, graph: [product, breadcrumbSchema(crumbs)], ogType: 'product' },
    body
  );
}

const renderNotFound = () =>
  renderShell(
    {
      title: 'Page Not Found | HASH ZONE',
      description: 'The requested page could not be found on HASH ZONE.',
      url: '/404',
      robots: 'noindex',
    },
    `<h1>Page not found</h1><p><a href="/products">Browse the wholesale catalogue</a></p>${shellNav()}`
  );

// ── Standalone pages ─────────────────────────────────────────────────────────

const CSS = `
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:#1a1a1a;font:16px/1.65 Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
a{color:inherit;text-underline-offset:3px}
.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid #e5e5e5}
.bar{display:flex;align-items:center;gap:24px;flex-wrap:wrap;padding-top:14px;padding-bottom:14px}
.logo{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:.16em;text-decoration:none}
.logo img{border-radius:8px}
.nav{display:flex;flex-wrap:wrap;gap:4px 20px;list-style:none;margin:0;padding:0;font-size:14px}
.nav a{display:inline-block;padding:10px 0;text-decoration:none}.nav a:hover,.nav [aria-current]{text-decoration:underline}
.crumbs{font-size:13px;color:#5c5c5c;padding:18px 0 0}
h1,h2{font-family:"Cormorant Garamond",Georgia,"Times New Roman",serif;line-height:1.2;color:#000;text-wrap:balance}
h1{font-size:clamp(30px,5vw,46px);margin:18px 0 14px}
h2{font-size:clamp(23px,3vw,30px);margin:44px 0 12px}
h3{font-size:16px;margin:24px 0 4px}
.lead{font-size:18px;max-width:68ch;margin:0 0 22px}
.text{max-width:72ch}.text li{margin:6px 0}
.cta{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 8px}
.btn{display:inline-block;padding:13px 22px;border:1.5px solid #000;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px}
.btn.dark{background:#000;color:#fff}.btn:hover{text-decoration:underline}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:24px 18px;list-style:none;padding:0;margin:18px 0 0}
.card{text-decoration:none;display:block;font-size:14px;line-height:1.45}
.card img{width:100%;height:auto;aspect-ratio:3/4;object-fit:cover;background:#f4f4f5;border-radius:8px;display:block;margin-bottom:10px}
.card b{display:block;font-size:15px}.card span{display:block;color:#5c5c5c}.card:hover b{text-decoration:underline}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px;margin:12px 0}
th,td{text-align:left;padding:10px 12px;border-bottom:1px solid #e5e5e5;vertical-align:top}th{font-weight:600}
.links{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.links a{display:block;height:100%;border:1px solid #d9d9d9;border-radius:8px;padding:14px 16px;text-decoration:none}
.links a:hover{border-color:#000}.links span{display:block;color:#5c5c5c;font-size:14px}
footer{margin-top:64px;background:#0f0f0f;color:#d8d8d8;font-size:14px}
footer .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:28px;padding-top:40px;padding-bottom:40px}
footer h2{font:600 13px/1.4 inherit;font-family:inherit;color:#fff;margin:0 0 10px}
footer ul{list-style:none;margin:0;padding:0}footer li a{display:inline-block;padding:5px 0;text-decoration:none}footer a:hover{text-decoration:underline}
address{font-style:normal}
a:focus-visible{outline:3px solid #2563eb;outline-offset:2px}
@media(max-width:520px){.grid{grid-template-columns:1fr 1fr;gap:20px 12px}}
`.trim();

// Uses the same GA4 ID as the app. Nothing is loaded while the placeholder is set.
const GA_ID = (TEMPLATE.match(/gtag\/js\?id=(G-[A-Z0-9]{6,})"/) || [])[1];
const analytics = GA_ID
  ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
  : '';

// The business schema lives once, in web/index.html, and is reused here.
const ORG_SCHEMA = (TEMPLATE.match(/<script type="application\/ld\+json" id="hz-org-jsonld">([\s\S]*?)<\/script>/) || [])[1];

function statsFor(products) {
  const withBundle = products.filter((p) => p.pieces);
  const priced = products.filter((p) => p.perPiece).map((p) => p.perPiece);
  const pieces = withBundle.map((p) => p.pieces);
  return {
    count: products.length,
    minPieces: pieces.length ? Math.min(...pieces) : 15,
    maxPieces: pieces.length ? Math.max(...pieces) : 45,
    // A range from one or two styles would mislead, so wait for at least four.
    minPerPiece: priced.length >= 4 ? Math.min(...priced) : null,
    maxPerPiece: priced.length >= 4 ? Math.max(...priced) : null,
  };
}

const card = (p, i) => `<li><a class="card" href="/product/${esc(p.slug)}">
  ${p.image ? `<img src="${esc(resizeImage(p.image, 400))}" alt="${esc(imageAlt(p))}" width="300" height="400"${i > 3 ? ' loading="lazy"' : ''}>` : ''}
  <b>${esc(p.title)}</b><span>${esc([p.sku, bundleText(p)].filter(Boolean).join(' · '))}</span>
  <span>${p.price ? `${inr(p.price)} per bundle` : 'Price on request'}</span></a></li>`;

function renderPage(page, { products, business }) {
  const url = `/${page.slug}`;
  const contact = contactFrom(business);
  const matching = products.filter(page.filter);
  const shown = matching.slice(0, page.limit);
  const stats = statsFor(matching);
  const faqs = page.faqs.map(([q, a]) => [q, a(stats)]);
  const cities = PAGES.filter((p) => p.city);

  const crumbs = [['Home', '/']];
  if (page.parent) crumbs.push([bySlug.get(page.parent).nav, `/${page.parent}`]);
  crumbs.push([page.nav, url]);

  const linkCards = (list) =>
    `<ul class="links">${list
      .map((p) => `<li><a href="/${p.slug}"><strong>${esc(p.nav)}</strong><span>${esc(p.summary)}</span></a></li>`)
      .join('')}</ul>`;

  // Without live products (database unreachable) the text still stands alone.
  const intro = matching.length ? page.intro(stats) : page.description;
  const body = page.body({ stats, cityLinks: linkCards(cities) });

  const graph = [
    {
      '@type': page.article ? 'Article' : 'CollectionPage',
      '@id': `${absolute(url)}#webpage`,
      url: absolute(url),
      name: page.h1,
      ...(page.article
        ? { headline: page.h1, author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, image: LOGO }
        : {}),
      description: page.description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': `${ORIGIN}/#website` },
      about: { '@id': ORG_ID },
    },
    breadcrumbSchema(crumbs),
    faqSchema(faqs),
  ];
  if (shown.length) graph.push(itemListSchema(shown));

  const image = shown[0] && shown[0].image ? resizeImage(shown[0].image, 1200) : LOGO;
  const enquiry = waLink(contact, `Hello HASH ZONE, I would like wholesale details for: ${page.nav}.`);
  const navItem = (href, label) =>
    `<li><a href="${href}"${href === url ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`;

  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${absolute(url)}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:type" content="${page.article ? 'article' : 'website'}">
<meta property="og:url" content="${absolute(url)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:site_name" content="HASH ZONE">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" type="image/x-icon" href="/favicon.ico?v=3">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=3">
<link rel="preconnect" href="https://res.cloudinary.com">
<style>${CSS}</style>
${ORG_SCHEMA ? `<script type="application/ld+json">${ORG_SCHEMA}</script>` : ''}
<script type="application/ld+json">${jsonLd({ '@context': 'https://schema.org', '@graph': graph })}</script>
${analytics}
</head>
<body>
<header><div class="wrap bar">
<a class="logo" href="/"><img src="/icons/Icon-96.png?v=3" alt="" width="36" height="36">HASH ZONE</a>
<nav aria-label="Main"><ul class="nav">${navItem('/products', 'All products')}${PAGES.filter((p) => p.primary)
    .map((p) => navItem(`/${p.slug}`, p.nav))
    .join('')}${navItem('/contact', 'Contact')}</ul></nav>
</div></header>
<main class="wrap">
<nav class="crumbs" aria-label="Breadcrumb">${crumbs
    .map(([name, href], i) => (i < crumbs.length - 1 ? `<a href="${href}">${esc(name)}</a> / ` : `<span aria-current="page">${esc(name)}</span>`))
    .join('')}</nav>
<h1>${esc(page.h1)}</h1>
<p class="lead">${esc(intro)}</p>
<p class="cta"><a class="btn dark" href="/products">See full catalogue</a><a class="btn" href="${esc(enquiry)}">WhatsApp for bulk price</a></p>
${shown.length ? `<h2>${page.city || page.article || page.limit < 20 ? 'Styles to start with' : 'Current styles'}</h2><ul class="grid">${shown.map(card).join('')}</ul>${matching.length > shown.length ? `<p><a href="/products">See all ${matching.length} styles in the catalogue</a></p>` : ''}` : ''}
<div class="text">${body.replace(/<table>/g, '<div class="scroll"><table>').replace(/<\/table>/g, '</table></div>')}
${faqHtml(faqs)}</div>
<h2>Related pages</h2>${linkCards(page.related.map((s) => bySlug.get(s)))}
</main>
<footer><div class="wrap cols">
<div><h2>Sections</h2><ul>${PAGES.filter((p) => !p.city && !p.article && /wear|shirts|crop/.test(p.slug) && !/manufacturers/.test(p.slug))
    .map((p) => navItem(`/${p.slug}`, p.nav))
    .join('')}</ul></div>
<div><h2>Wholesale</h2><ul>${['wholesale-garments-tirupur', 't-shirt-manufacturers-tirupur', 'private-label-clothing-manufacturer', 'buy-wholesale-clothes-from-tirupur']
    .map((s) => navItem(`/${s}`, bySlug.get(s).nav))
    .join('')}${navItem('/about', 'About us')}${navItem('/faq', 'Help and FAQs')}${navItem('/shipping-policy', 'Shipping policy')}</ul></div>
<div><h2>Delivery areas</h2><ul>${navItem('/wholesale-clothing-supplier-india', 'All India')}${cities.map((p) => navItem(`/${p.slug}`, p.nav)).join('')}</ul></div>
<div><h2>Contact</h2>${contactBlock(contact)}</div>
</div></footer>
</body>
</html>`;
}

module.exports = { renderAppPage, renderProduct, renderPage, renderNotFound, plainShell, esc };
