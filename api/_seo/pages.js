// Standalone wholesale pages (no Flutter): one page per real section of the
// catalogue, the Tirupur pages, and a small set of delivery-city pages.
//
// Rules for adding a page:
//  1. Only for something HASH ZONE really sells or does.
//  2. The text must be useful on its own and different from every other page.
//     Google treats near-identical city pages as "doorway" spam.
//  3. Never state a certification, capacity, price or MOQ that is not true.
//
// `body(ctx)` returns trusted HTML. ctx.stats is worked out from live products:
// { count, minPieces, maxPieces, minPerPiece, maxPerPiece, sizes }.

const { transitTable } = require('./site');

const dept = (...slugs) => (p) => slugs.includes(p.departmentSlug);
const title = (re) => (p) => re.test(p.title);

const isTee = (p) =>
  /t-?\s?shirt|tee\b/i.test(p.title) || p.categorySlug === 'tshirt';

const bundleRange = (s) =>
  s.minPieces === s.maxPieces ? `${s.minPieces}` : `${s.minPieces} to ${s.maxPieces}`;

// A sentence about price, only when enough styles have a real price set.
const priceNote = (s) =>
  s.minPerPiece && s.maxPerPiece
    ? `<p>At today's listed bundle prices, styles on this page work out to between ₹${s.minPerPiece} and ₹${s.maxPerPiece} per piece before freight. Styles marked "price on request" are quoted on WhatsApp.</p>`
    : `<p>Prices for these styles are quoted on WhatsApp.</p>`;

const orderSteps = `
  <ol>
    <li>Pick your styles and note the SKU, or add bundles to the cart in the <a href="/products">full catalogue</a>.</li>
    <li>Create a business account with your delivery address.</li>
    <li>Pay by bank transfer (NEFT, RTGS, IMPS) or business UPI and enter the UTR number.</li>
    <li>We verify the payment and dispatch from Tiruppur within 1 to 3 business days. A GST invoice is added to your account.</li>
  </ol>`;

const PAGES = [
  // ── Tirupur ────────────────────────────────────────────────────────────────
  {
    slug: 'wholesale-garments-tirupur',
    nav: 'Wholesale garments Tirupur',
    title: 'Wholesale Garments in Tirupur | HASH ZONE',
    description:
      'Buy wholesale garments in Tirupur direct from the manufacturer. Men, women and kids clothing in size-wise bundles, dispatched in 1 to 3 business days.',
    h1: 'Wholesale garments in Tirupur, direct from the manufacturer',
    summary: 'Bulk clothing for shops and resellers, made in Tirupur since 1998.',
    filter: () => true,
    limit: 24,
    intro: (s) =>
      `HASH ZONE is the wholesale store of Sree Meenakshi Textiles, a clothing manufacturer working in Tiruppur (also spelt Tirupur) since 1998. Shops, distributors and resellers buy ${s.count} current styles in ready bundles of ${bundleRange(s)} pieces, with every size already sorted.`,
    body: ({ stats }) => `
      <h2>What you can buy in bulk</h2>
      <ul>
        <li><a href="/mens-wear-wholesale">Men's T-shirts</a>: round neck, collar, full sleeve and jacquard styles in M to 2XL.</li>
        <li><a href="/womens-wear-wholesale">Women's tops and T-shirts</a>: box tops, regular tees, co-ord sets and <a href="/crop-tops-wholesale">crop tops</a>.</li>
        <li><a href="/boys-wear-wholesale">Boys' T-shirts and sets</a>, and <a href="/girls-wear-wholesale">girls' tops and co-ords</a>, in kids' number sizes.</li>
      </ul>
      <h2>How bundle pricing works</h2>
      <p>You buy a bundle, not loose pieces. Each bundle has a fixed number of pieces per size, usually five, so a men's M to 2XL bundle is 20 pieces: five each of M, L, XL and 2XL. One price covers the whole bundle, which keeps the size ratio right for a retail shelf and makes the cost per piece easy to work out.</p>
      ${priceNote(stats)}
      <h2>Why buyers come to Tirupur for knitwear</h2>
      <p>Knitting, dyeing, printing, stitching and packing units all sit within the same district, so knitted garments such as T-shirts, tops and kids' sets are made here at a scale and price that are hard to match elsewhere in India. Buying from a manufacturer in the town, rather than through a city wholesaler, takes one margin out of the chain.</p>
      <h2>How to place a wholesale order</h2>${orderSteps}
      <h2>Visit us in Tirupur</h2>
      <p>If you are travelling to Tirupur for buying, message us on WhatsApp first so we can confirm timings.</p>`,
    faqs: [
      ['What is the minimum order for wholesale garments?', (s) => `The minimum is one bundle of a style. Bundles currently range from ${bundleRange(s)} pieces. A few styles state a higher minimum in their product description.`],
      ['Do you sell single pieces?', () => 'No. Products are sold as complete wholesale bundles unless a listing says otherwise.'],
      ['Is Cash on Delivery available?', () => 'No. Online bundle orders are paid in advance by bank transfer or business UPI.'],
      ['Do you give a GST invoice?', () => 'Yes. An official GST tax invoice is uploaded to your account after billing and dispatch.'],
    ],
    related: ['t-shirt-manufacturers-tirupur', 'wholesale-t-shirts', 'kids-wear-wholesale', 'buy-wholesale-clothes-from-tirupur'],
  },
  {
    slug: 't-shirt-manufacturers-tirupur',
    nav: 'T-shirt manufacturer Tirupur',
    title: 'T-Shirt Manufacturers in Tirupur | HASH ZONE',
    description:
      'T-shirt manufacturer in Tirupur supplying round neck, collar, drop shoulder and jacquard T-shirts for men, women and kids in wholesale bundles across India.',
    h1: 'T-shirt manufacturer in Tirupur for shops and bulk buyers',
    summary: 'Round neck, collar, drop shoulder and jacquard tees from the maker.',
    filter: isTee,
    limit: 24,
    intro: (s) =>
      `We make and sell T-shirts from Tiruppur for retailers, distributors and online sellers. There are ${s.count} T-shirt styles in the current range, supplied in bundles of ${bundleRange(s)} pieces with an even split of sizes.`,
    body: ({ stats }) => `
      <h2>T-shirt styles we make</h2>
      <ul>
        <li><strong>Round neck:</strong> plain, printed and jacquard, in half and full sleeve.</li>
        <li><strong>Collar T-shirts:</strong> see the <a href="/polo-t-shirts-wholesale">polo and collar range</a>.</li>
        <li><strong>Drop shoulder:</strong> relaxed fits for boys, girls and women.</li>
        <li><strong>Front and back print:</strong> mainly in the women's and boys' ranges.</li>
      </ul>
      <h2>Fabrics and finishes in the current range</h2>
      <p>Style names on this page tell you the fabric or finish: bio wash (an enzyme wash that removes surface fuzz and softens the cloth), jacquard (the pattern is knitted in, not printed), two-way lycra (stretches in both directions), dry fit, tencil, fox cotton and looper knit. Ask us for the exact composition and GSM of a style before a large order, since these differ from one style to the next.</p>
      <h2>What to check when you compare Tirupur manufacturers</h2>
      <ul>
        <li><strong>Minimum quantity.</strong> Many units quote 500 or 1,000 pieces per style. Our ready stock starts at a single bundle.</li>
        <li><strong>Ready stock or made to order.</strong> Ready bundles ship in 1 to 3 business days. Fresh production takes longer anywhere.</li>
        <li><strong>Size ratio.</strong> Ask how many pieces of each size you get. Ours is printed on every listing.</li>
        <li><strong>Defect policy.</strong> We accept claims for manufacturing defects within 48 hours of delivery, with photos and an unboxing video.</li>
      </ul>
      ${priceNote(stats)}
      <p>Need your own design or label? Read about <a href="/private-label-clothing-manufacturer">private label and custom production</a>.</p>`,
    faqs: [
      ['How many T-shirts do I have to order?', (s) => `Usually one bundle of a style. T-shirt bundles are ${bundleRange(s)} pieces. If a style needs a higher minimum, its product description says so.`],
      ['How fast can you ship T-shirts from Tirupur?', () => 'Ready bundles are dispatched within 1 to 3 business days of payment confirmation. Transit is usually 2 to 4 business days in South India and 3 to 8 elsewhere.'],
      ['Can you print my logo or design?', () => 'Custom production and printing are handled by enquiry. Quantities above 500 pieces may need a dedicated production schedule.'],
    ],
    related: ['wholesale-t-shirts', 'polo-t-shirts-wholesale', 'private-label-clothing-manufacturer', 'wholesale-garments-tirupur'],
  },

  // ── Sections ───────────────────────────────────────────────────────────────
  {
    slug: 'wholesale-t-shirts',
    nav: 'T-shirts',
    primary: true,
    title: 'Wholesale T-Shirts in Bulk, India | HASH ZONE',
    description:
      'Order T-shirts in bulk from a Tirupur manufacturer. Men, women, boys and girls styles in ready size-wise bundles with clear bundle prices and GST invoice.',
    h1: 'Wholesale T-shirts in bulk',
    summary: 'Every T-shirt in the range, for men, women, boys and girls.',
    filter: isTee,
    limit: 60,
    intro: (s) =>
      `Stock your shop with ${s.count} T-shirt styles sold in ready bundles of ${bundleRange(s)} pieces. Sizes are pre-sorted, so you can put a bundle on the shelf the day it arrives.`,
    body: ({ stats }) => `
      <h2>Choosing T-shirts for resale</h2>
      <p>For a first order, spread your budget over several styles in one bundle each instead of going deep on one. You will see which necklines, fits and prints move in your area, then reorder those by SKU. Basics such as plain full sleeve and bio wash tees sell all year. Printed and drop shoulder styles turn faster but date sooner.</p>
      <h2>Bulk T-shirts by section</h2>
      <ul>
        <li><a href="/mens-wear-wholesale">Men's T-shirts</a>, M to 2XL</li>
        <li><a href="/womens-wear-wholesale">Women's T-shirts and tops</a>, M to 2XL</li>
        <li><a href="/boys-wear-wholesale">Boys' T-shirts</a>, kids' number sizes</li>
        <li><a href="/polo-t-shirts-wholesale">Polo and collar T-shirts</a></li>
      </ul>
      ${priceNote(stats)}`,
    faqs: [
      ['Can I mix sizes in a bundle?', () => 'Each bundle already contains a fixed mix of sizes, usually five pieces per size. The mix is shown on the product page and cannot be changed for ready stock.'],
      ['Can I order several T-shirt styles together?', () => 'Yes. Add one or more bundles of each style to the same order.'],
    ],
    related: ['t-shirt-manufacturers-tirupur', 'mens-wear-wholesale', 'polo-t-shirts-wholesale', 'boys-wear-wholesale'],
  },
  {
    slug: 'mens-wear-wholesale',
    nav: "Men's wear",
    primary: true,
    title: "Men's Wear Wholesale: Bulk T-Shirts | HASH ZONE",
    description:
      "Men's T-shirts wholesale from Tirupur: collar, round neck, full sleeve, jacquard and lycra styles in M to 2XL bundles of 15 or 20 pieces for retailers.",
    h1: "Men's wear wholesale",
    summary: 'Round neck, collar, jacquard and full sleeve T-shirts, M to 2XL.',
    filter: dept('menswear'),
    limit: 60,
    intro: (s) =>
      `${s.count} men's T-shirt styles made in Tiruppur, sold to retailers and distributors in bundles of ${bundleRange(s)} pieces.`,
    body: ({ stats }) => `
      <h2>What is in the men's range</h2>
      <ul>
        <li><strong>Collar T-shirts</strong>, including contrast jacquard collars, for smart casual buyers.</li>
        <li><strong>Full sleeve T-shirts</strong> in plain, bio wash and jacquard, which sell through the cooler months and as year-round basics.</li>
        <li><strong>Textured and stripe knits</strong> such as Manchester knit and cationic stripe.</li>
        <li><strong>Two-way lycra T-shirts</strong> with stretch for a closer fit.</li>
      </ul>
      <h2>Men's bundle sizes</h2>
      <p>An M to 2XL bundle has 20 pieces and an M to XL bundle has 15, five pieces of each size in both. If larger sizes sell well in your shop, choose the M to 2XL styles.</p>
      ${priceNote(stats)}`,
    faqs: [
      ["What sizes do men's T-shirts come in?", () => "Men's bundles run M to XL or M to 2XL, with five pieces of each size."],
      ['Do you have oversized or drop shoulder T-shirts for men?', () => "Not in the men's range at the moment. Drop shoulder styles are available for boys, girls and women."],
    ],
    related: ['polo-t-shirts-wholesale', 'wholesale-t-shirts', 'boys-wear-wholesale', 't-shirt-manufacturers-tirupur'],
  },
  {
    slug: 'womens-wear-wholesale',
    nav: "Women's wear",
    primary: true,
    title: "Women's Wear Wholesale: Tops & Tees | HASH ZONE",
    description:
      "Ladies tops wholesale from a Tirupur manufacturer: box tops, T-shirts, crop tops, shirt tops and co-ord sets in M to 2XL bundles for boutiques and resellers.",
    h1: "Women's wear wholesale",
    summary: 'Box tops, T-shirts, shirt tops, co-ord sets and lowers.',
    filter: dept('womenswear'),
    limit: 60,
    intro: (s) =>
      `The women's section is our largest, with ${s.count} styles of tops, T-shirts, crop tops and co-ords for boutiques, ladies' wear shops and online sellers. Bundles are ${bundleRange(s)} pieces.`,
    body: ({ stats }) => `
      <h2>Ladies' styles you can order</h2>
      <ul>
        <li><strong>Box tops:</strong> loose, square-cut tops in several knits, our widest group.</li>
        <li><strong>T-shirts:</strong> regular, drop shoulder and printed.</li>
        <li><strong>Shirt tops:</strong> collared and printed.</li>
        <li><strong><a href="/crop-tops-wholesale">Crop tops</a>:</strong> plain, collared, jacquard and printed.</li>
        <li><strong>Co-ord sets and lowers</strong> to go with the tops.</li>
      </ul>
      <h2>For boutiques and online sellers</h2>
      <p>Because a bundle is 15 or 20 pieces, a small boutique can carry many designs without tying up money in one. Online sellers can photograph one piece per design and reorder by SKU once a listing starts selling.</p>
      ${priceNote(stats)}`,
    faqs: [
      ["What sizes do women's bundles include?", () => 'Bundles run M to XL (15 pieces) or M to 2XL (20 pieces), with five pieces per size.'],
      ['Do you supply sarees, kurtis or ethnic wear?', () => "The current women's catalogue is knitted western wear: tops, T-shirts, crop tops, co-ords and lowers."],
    ],
    related: ['crop-tops-wholesale', 'girls-wear-wholesale', 'wholesale-t-shirts', 'wholesale-garments-tirupur'],
  },
  {
    slug: 'crop-tops-wholesale',
    nav: 'Crop tops',
    title: 'Crop Tops Wholesale for Women | HASH ZONE',
    description:
      "Women's crop tops wholesale from Tirupur. Plain, collared, jacquard and front and back printed crop tops in bundles of 15 or 20 pieces, shipped across India.",
    h1: 'Crop tops wholesale',
    summary: 'Plain, collared, jacquard and printed crop tops for women.',
    filter: (p) => p.categorySlug === 'crop-top' || /crop/i.test(p.title),
    limit: 60,
    intro: (s) =>
      `${s.count} women's crop top designs, made in Tiruppur and packed in bundles of ${bundleRange(s)} pieces.`,
    body: ({ stats }) => `
      <h2>Crop top designs in stock</h2>
      <p>The range covers plain crop tops, collared and polo-neck crops, jacquard knits including a leaf pattern, fox cotton crops, and prints on the front, or on both front and back.</p>
      <h2>How shops usually buy crop tops</h2>
      <p>Crop tops are trend-led, so it is safer to carry more designs and fewer bundles of each. Start with two or three plain or collared styles that pair with high-waist jeans, then add prints as you learn what your customers pick.</p>
      ${priceNote(stats)}`,
    faqs: [
      ['What is the minimum order for crop tops?', (s) => `Usually one bundle per design, which is ${bundleRange(s)} pieces. A few designs state a 30 piece minimum in the product description.`],
    ],
    related: ['womens-wear-wholesale', 'girls-wear-wholesale', 'wholesale-t-shirts', 'wholesale-garments-tirupur'],
  },
  {
    slug: 'polo-t-shirts-wholesale',
    nav: 'Polo & collar T-shirts',
    title: 'Polo T-Shirts Wholesale & Collar Tees | HASH ZONE',
    description:
      'Polo and collar T-shirts wholesale from a Tirupur manufacturer, for men, women, boys and girls. Ready bundles with sizes sorted and a GST invoice.',
    h1: 'Polo and collar T-shirts wholesale',
    summary: 'Collar styles for men, women, boys and girls.',
    filter: title(/collar|polo/i),
    limit: 60,
    intro: (s) =>
      `Collar T-shirts for the whole family: ${s.count} styles across men, women, boys and girls, in bundles of ${bundleRange(s)} pieces.`,
    body: ({ stats }) => `
      <h2>Collar styles by section</h2>
      <ul>
        <li><strong>Men:</strong> plain collar T-shirts and contrast jacquard collars.</li>
        <li><strong>Women:</strong> collared crop tops and collar shirt tops.</li>
        <li><strong>Boys:</strong> collar T-shirts, fancy half sleeve collars and collar sets.</li>
        <li><strong>Girls:</strong> back-printed collar T-shirts.</li>
      </ul>
      <h2>Polos for uniforms and staff wear</h2>
      <p>These are fashion styles for resale in ready colours. For staff uniforms or a logo on a plain polo, send us the quantity, colour and artwork and we will tell you whether we can take it up as <a href="/private-label-clothing-manufacturer">custom production</a>.</p>
      ${priceNote(stats)}`,
    faqs: [
      ['Is a collar T-shirt the same as a polo T-shirt?', () => 'In Indian wholesale the two names are used for the same thing: a knitted T-shirt with a collar and a short button placket. Some fashion styles have a collar without buttons, so check the product photo.'],
    ],
    related: ['mens-wear-wholesale', 'boys-wear-wholesale', 'wholesale-t-shirts', 'private-label-clothing-manufacturer'],
  },
  {
    slug: 'kids-wear-wholesale',
    nav: 'Kids wear',
    primary: true,
    title: 'Kids Wear Wholesale from Tirupur | HASH ZONE',
    description:
      'Kids wear wholesale from a Tirupur manufacturer. Boys T-shirts and sets, girls tops and co-ords in full size-run bundles for kids shops across India.',
    h1: 'Kids wear wholesale',
    summary: 'Boys and girls clothing in full size-run bundles.',
    filter: dept('boyswear', 'girlswear'),
    limit: 24,
    intro: (s) =>
      `${s.count} styles of boys' and girls' clothing from Tiruppur, packed as full size runs of ${bundleRange(s)} pieces so a kids' shop can serve every age from one bundle.`,
    body: ({ stats }) => `
      <h2>Choose a section</h2>
      <ul>
        <li><a href="/boys-wear-wholesale"><strong>Boys' wear</strong></a>: T-shirts, drop shoulder tees, collar tees, T-shirt and shorts sets, pyjama sets.</li>
        <li><a href="/girls-wear-wholesale"><strong>Girls' wear</strong></a>: tops, T-shirts, balloon and ruffle sleeves, co-ord sets.</li>
      </ul>
      <h2>Understanding kids' number sizes</h2>
      <p>Kids' garments in Tirupur are sold by number, not by age. Our bundles use two scales. The 18 to 36 scale goes up in steps of two, and the 40 to 75 scale goes up in steps of five. Makers cut differently, so ask us for measurements, or check one piece against your existing stock, before you print age labels.</p>
      ${priceNote(stats)}`,
    faqs: [
      ["How many pieces are in a kids' bundle?", (s) => `Between ${s.minPieces} and ${s.maxPieces} pieces, with five of each size.`],
      ["Can I buy only one size of a kids' style?", () => 'No. Bundles are full size runs. Buying one size alone would leave the rest of the run unsold.'],
    ],
    related: ['boys-wear-wholesale', 'girls-wear-wholesale', 'wholesale-t-shirts', 'wholesale-garments-tirupur'],
  },
  {
    slug: 'boys-wear-wholesale',
    nav: "Boys' wear",
    primary: true,
    title: 'Boys Wear Wholesale: T-Shirts & Sets | HASH ZONE',
    description:
      'Boys T-shirts and sets wholesale from Tirupur: drop shoulder, collar, printed and dry fit tees, plus shorts sets and pyjama sets in full size bundles.',
    h1: "Boys' wear wholesale",
    summary: 'T-shirts, drop shoulder tees, shorts sets and pyjama sets.',
    filter: dept('boyswear'),
    limit: 60,
    intro: (s) =>
      `${s.count} boys' styles, from everyday printed T-shirts to matching sets, in bundles of ${bundleRange(s)} pieces.`,
    body: ({ stats }) => `
      <h2>Boys' T-shirts</h2>
      <p>Fabrics include tencil, fox cotton, looper knit, bio wash and dry fit. Drop shoulder and back-print styles are aimed at older boys, while collar and half sleeve printed tees work for family occasions and daily wear.</p>
      <h2>Boys' sets</h2>
      <p>Sets pair a T-shirt with shorts or pyjamas and are packed 20 or 25 pieces to a bundle. They give a higher bill value than a single T-shirt and are popular as gifts.</p>
      ${priceNote(stats)}`,
    faqs: [
      ["Which sizes are in boys' T-shirt bundles?", () => 'Most T-shirt bundles run 22 to 36 (40 pieces). Some run 18 to 32, 18 to 34 or 45 to 75. The exact run is shown on each product.'],
    ],
    related: ['girls-wear-wholesale', 'kids-wear-wholesale', 'polo-t-shirts-wholesale', 'mens-wear-wholesale'],
  },
  {
    slug: 'girls-wear-wholesale',
    nav: "Girls' wear",
    primary: true,
    title: 'Girls Wear Wholesale: Tops & Co-ords | HASH ZONE',
    description:
      'Girls tops wholesale from Tirupur: balloon tops, ruffle sleeve tops, T-shirts, knit tops and co-ord sets in 35 and 40 piece bundles for kids shops.',
    h1: "Girls' wear wholesale",
    summary: 'Tops, T-shirts, occasion knits and co-ord sets.',
    filter: dept('girlswear'),
    limit: 60,
    intro: (s) =>
      `${s.count} girls' tops, T-shirts and co-ords made in Tiruppur, in bundles of ${bundleRange(s)} pieces covering the full size run.`,
    body: ({ stats }) => `
      <h2>Styles for daily wear and occasions</h2>
      <p>For daily wear there are printed and back-printed T-shirts, double tone tops and lycra tops. For birthdays and festivals, look at the occasion knit top, butterfly and balloon tops, ruffle sleeves and the girls' co-ord set.</p>
      <h2>Planning festival stock</h2>
      <p>Girls' occasion wear sells in short bursts before Diwali, Pongal, Eid, Christmas and the school year. Order three to four weeks ahead so there is time for dispatch, transit and a second order of the designs that sell first.</p>
      ${priceNote(stats)}`,
    faqs: [
      ["Which sizes are in girls' bundles?", () => 'Most run 22 to 36 (40 pieces). Tencil styles run 45 to 75 (35 pieces).'],
    ],
    related: ['boys-wear-wholesale', 'kids-wear-wholesale', 'crop-tops-wholesale', 'womens-wear-wholesale'],
  },
  {
    slug: 'private-label-clothing-manufacturer',
    nav: 'Private label & custom',
    title: 'Private Label Clothing Manufacturer | HASH ZONE',
    description:
      'Private label and custom clothing production in Tiruppur, India. Send a sample, quantity and artwork to discuss knitted T-shirts, tops and kids wear.',
    h1: 'Private label and custom clothing production in Tiruppur, India',
    summary: 'Your design, label or print, produced by enquiry.',
    filter: (p) => Boolean(p.price),
    limit: 8,
    intro: () =>
      `Alongside ready bundles, Sree Meenakshi Textiles takes custom production enquiries from brands, retailers and exporters who want knitted garments made to their own design, print or label.`,
    body: () => `
      <h2>What to send us for a quote</h2>
      <ol>
        <li><strong>The garment:</strong> a photo, a sample piece or a tech pack.</li>
        <li><strong>Fabric:</strong> composition and GSM, or a reference garment if you are not sure.</li>
        <li><strong>Quantity and size ratio:</strong> total pieces, sizes, and number of colours.</li>
        <li><strong>Branding:</strong> neck label, hang tag, print or embroidery artwork, and packing.</li>
        <li><strong>Delivery:</strong> destination and the date you need the goods.</li>
      </ol>
      <h2>Quantities and timelines</h2>
      <p>Ready bundles ship in 1 to 3 business days. Custom runs, bespoke printing and orders above 500 pieces are different: they need a production schedule, which we agree with you during the enquiry. Knitting, dyeing and sampling take time at any factory, so plan for approval of a sample before bulk production starts.</p>
      <h2>Ready stock or private label?</h2>
      <table><thead><tr><th></th><th>Ready bundles</th><th>Private label</th></tr></thead><tbody>
        <tr><td>Best for</td><td>Shops testing styles or filling gaps fast</td><td>Brands that need their own design and label</td></tr>
        <tr><td>Starting quantity</td><td>One bundle, 15 to 45 pieces</td><td>Agreed by enquiry</td></tr>
        <tr><td>Dispatch</td><td>1 to 3 business days</td><td>As per the agreed schedule</td></tr>
        <tr><td>Design control</td><td>As listed</td><td>Fabric, colour, print, label and packing</td></tr>
      </tbody></table>
      <p>The styles below are ready stock, shown as examples of our knitted garments.</p>`,
    faqs: [
      ['Do you work with international buyers?', () => 'We supply domestic and international markets. Send your destination country and quantity so we can advise on what is possible.'],
      ['Can I see a sample first?', () => 'Ask when you enquire. Sampling terms depend on the garment and quantity.'],
    ],
    related: ['t-shirt-manufacturers-tirupur', 'wholesale-garments-tirupur', 'polo-t-shirts-wholesale', 'wholesale-clothing-supplier-india'],
  },
  {
    slug: 'buy-wholesale-clothes-from-tirupur',
    nav: 'Tirupur buying guide',
    title: 'How to Buy Wholesale Clothes from Tirupur',
    description:
      'A practical guide for shop owners: how Tirupur wholesale works, minimum quantities, checking quality, freight, GST and payment safety before you order.',
    h1: 'How to buy wholesale clothes from Tirupur: a guide for shop owners',
    summary: 'Minimums, quality checks, freight, GST and safe payment.',
    article: true,
    filter: () => true,
    limit: 8,
    intro: () =>
      `Tirupur supplies knitwear to shops all over India. If you have not bought from the town before, this guide explains how the trade works and what to check before you send money.`,
    body: () => `
      <h2>1. Know the three kinds of seller</h2>
      <ul>
        <li><strong>Manufacturers with ready stock</strong> sell finished styles in bundles. Low minimums, fast dispatch, no design changes.</li>
        <li><strong>Job-work and export units</strong> make garments to order. You control the design, but minimums are often 500 to 1,000 pieces per style and production takes weeks.</li>
        <li><strong>Traders and stock-lot dealers</strong> resell other people's goods, including export surplus. Prices can be low, but sizes are broken and repeats are not possible.</li>
      </ul>
      <h2>2. Compare the price per piece, not the bundle price</h2>
      <p>Divide the bundle price by the number of pieces, then add freight per piece. A ₹2,750 bundle of 20 is ₹137.50 a piece. If freight for the parcel is ₹200, your landed cost is ₹147.50 before GST. Do this for every supplier so you compare like with like.</p>
      <h2>3. Ask these questions about quality</h2>
      <ul>
        <li>What is the fabric composition and GSM? A higher GSM means a heavier cloth.</li>
        <li>Has it been bio washed or pre-shrunk?</li>
        <li>Is the print screen, DTF or sublimation? Ask how it holds up in washing.</li>
        <li>How many pieces of each size are in the bundle?</li>
      </ul>
      <h2>4. Check the seller before you pay</h2>
      <ul>
        <li>Look up the GSTIN on the government GST portal and match the business name to the bank account name.</li>
        <li>Find the address on Google Maps, and video call the unit if the order is large.</li>
        <li>Read the returns policy. At HASH ZONE, defects must be reported within 48 hours with an unboxing video. See our <a href="/refund-policy">refund policy</a>.</li>
        <li>Start with a small order. One bundle each of a few styles tells you more than any photo.</li>
      </ul>
      <h2>5. Understand freight and delivery time</h2>
      <p>Small parcels usually go by courier, and heavier consignments are cheaper by surface transport. These are our own estimates from Tiruppur:</p>${transitTable}
      <h2>6. GST on wholesale purchases</h2>
      <p>Buyers in Tamil Nadu are charged CGST and SGST. Buyers in other states are charged IGST. If you are GST registered, give your GSTIN and ask for a tax invoice so you can claim input credit. Check the current rate with your accountant, as garment rates depend on the price per piece and have changed over time.</p>
      <h2>7. Plan around the season</h2>
      <p>Tirupur is busiest before Diwali and Pongal. Place festival orders at least three to four weeks early.</p>`,
    faqs: [
      ['Can I buy from Tirupur without visiting?', () => 'Yes. Most ready-stock sellers take orders by website or WhatsApp and ship by courier or transport. Start with a small order to check quality.'],
      ['Is Tirupur the same as Tiruppur?', () => 'Yes. Tiruppur is the official spelling and Tirupur is the older, still common one.'],
    ],
    related: ['wholesale-garments-tirupur', 't-shirt-manufacturers-tirupur', 'wholesale-clothing-supplier-india', 'kids-wear-wholesale'],
  },

  // ── Delivery areas ─────────────────────────────────────────────────────────
  {
    slug: 'wholesale-clothing-supplier-india',
    nav: 'Delivery across India',
    title: 'Wholesale Clothing Supplier in India | HASH ZONE',
    description:
      'Wholesale clothing supplier shipping from Tirupur to shops across India. See delivery time by region, freight options and how to order bulk clothes online.',
    h1: 'Wholesale clothing supplier delivering across India',
    summary: 'Delivery times, freight and GST by region.',
    filter: () => true,
    limit: 12,
    intro: () =>
      `We dispatch wholesale bundles from Tiruppur to shops in every part of India. This page shows how long delivery takes, how freight is worked out, and how tax differs by state.`,
    body: ({ cityLinks }) => `
      <h2>Delivery time from Tiruppur by region</h2>
      <p>Orders leave within 1 to 3 business days of payment confirmation. Transit after that is usually:</p>${transitTable}
      <p>Remote PIN codes can take 1 to 3 business days more. Full details are in the <a href="/shipping-policy">shipping policy</a>.</p>
      <h2>How freight is calculated</h2>
      <p>Freight depends on destination, weight, parcel size and carrier. A single bundle travels by courier. Several bundles together are often cheaper per piece by surface transport, collected from the transport office in your town. If you have a preferred transporter with a Tiruppur booking office, tell us.</p>
      <h2>City guides</h2>
      <p>Notes on delivery, freight and what to stock for buyers in these cities:</p>
      ${cityLinks}
      <h2>GST and invoices</h2>
      <p>Orders within Tamil Nadu carry CGST and SGST. Orders to other states carry IGST. A GST tax invoice is uploaded to your account for every order.</p>`,
    faqs: [
      ['Do you deliver to small towns?', () => 'Yes, wherever a courier or transport service operates. If your PIN code cannot be reached, we arrange delivery to the nearest transport hub or refund the order.'],
      ['Who pays for shipping?', () => 'The buyer. Charges are worked out separately from the bundle price and shared before or at dispatch.'],
    ],
    related: ['wholesale-garments-tirupur', 'wholesale-t-shirts', 'kids-wear-wholesale', 'buy-wholesale-clothes-from-tirupur'],
  },
];

// City pages: each needs its own delivery facts, buying advice and product pick.
const CITIES = [
  {
    city: 'Chennai',
    region: 'Tamil Nadu',
    title: 'Wholesale Clothing Supplier for Chennai | HASH ZONE',
    description:
      'Bulk T-shirts, tops and kids wear for Chennai shops, direct from a Tirupur manufacturer. Delivery in 2 to 4 business days with CGST and SGST invoice.',
    pick: title(/tencil|dry fit|drop|down shoulder/i),
    intro:
      'Retailers in Chennai can buy straight from a Tiruppur manufacturer instead of paying a second wholesaler. Parcels normally arrive 2 to 4 business days after dispatch.',
    body: `
      <h2>Buying in Chennai or direct from Tirupur?</h2>
      <p>Wholesale streets such as Sowcarpet and Mint Street are good when you need stock today and want to touch the fabric. Much of the knitwear sold there is made in Tirupur, so ordering direct makes sense for lines you repeat every month: T-shirts, kids' sets and basic tops. Many shops do both, using the city market for urgent gaps and the manufacturer for regular stock.</p>
      <h2>What suits Chennai's climate</h2>
      <p>With heat and humidity most of the year, light and stretchy knits outsell heavy ones. Tencil, dry fit and relaxed drop shoulder shapes are sensible first picks, and full sleeve styles are better kept to a small quantity.</p>
      <h2>Delivery and tax</h2>
      <p>Tiruppur and Chennai are in the same state, so your invoice carries CGST and SGST. Small orders go by courier to your door. Larger consignments can go by surface transport for collection in the city.</p>
      <h2>When to order</h2>
      <p>Aim to have Diwali stock in the shop by early October, and Pongal stock by the last week of December.</p>`,
    faq: ['How long does delivery from Tirupur to Chennai take?', 'Usually 2 to 4 business days after dispatch. Dispatch itself is within 1 to 3 business days of payment confirmation.'],
  },
  {
    city: 'Coimbatore',
    region: 'Tamil Nadu',
    title: 'Wholesale Garments for Coimbatore Shops | HASH ZONE',
    description:
      'Wholesale garments for Coimbatore retailers from neighbouring Tirupur. Visit the manufacturer or order T-shirts, tops and kids wear in bundles online.',
    pick: () => true,
    intro:
      'Coimbatore is the next district to Tiruppur, so shops here have an advantage most of India does not: you can visit the manufacturer in the morning and be back by evening.',
    body: `
      <h2>Visit, or order online</h2>
      <p>If you are choosing a new range, come and see it. Message us on WhatsApp before you travel so we can confirm timings, and list the SKUs you are interested in from the <a href="/products">catalogue</a>. For repeat orders there is no need to travel: order online by SKU and we send the bundles.</p>
      <h2>Buy small, reorder often</h2>
      <p>Being this close changes how you can buy. A shop in Delhi has to hold several weeks of stock because each delivery takes days. A Coimbatore shop can take one bundle per style and reorder what sells, which keeps less money on the shelf and fewer old designs to clear.</p>
      <h2>Woven here, knitted there</h2>
      <p>Coimbatore is known for spinning mills and woven cotton. Tiruppur is known for knits: T-shirts, tops, leggings, kids' sets. If your shop already sells shirts and sarees sourced locally, knitwear from Tiruppur fills the casual and kids' side.</p>
      <h2>Tax</h2>
      <p>Both places are in Tamil Nadu, so invoices carry CGST and SGST.</p>`,
    faq: ['Can I collect my order from Tirupur myself?', 'Contact us on WhatsApp before you travel to agree a time and confirm that the bundles you want are available.'],
  },
  {
    city: 'Bengaluru',
    region: 'Karnataka',
    title: 'Wholesale Clothing Supplier, Bangalore | HASH ZONE',
    description:
      'Wholesale T-shirts, box tops and kids wear for Bangalore retailers and online sellers, shipped from a Tirupur manufacturer in 2 to 4 business days.',
    pick: title(/box|fox|drop/i),
    intro:
      'We supply shops and online sellers in Bengaluru (Bangalore) with T-shirts, tops and kids wear from Tiruppur. Transit is usually 2 to 4 business days.',
    body: `
      <h2>For shops and for online sellers</h2>
      <p>Bengaluru has a large number of small brands and marketplace sellers as well as traditional shops around Chickpet. Both can work with bundles, in different ways. A shop needs a full size run on the shelf. An online seller needs a few designs photographed well and steady repeats of the winners, so choose styles you can reorder by SKU.</p>
      <h2>Styles that fit the city</h2>
      <p>The mild climate gives a longer season for full sleeves and heavier knits than coastal cities have. Young buyers favour relaxed fits, so box tops, drop shoulder tees and fox cotton styles are a good starting point.</p>
      <h2>Interstate tax</h2>
      <p>Tiruppur to Bengaluru is an interstate sale, so your invoice shows IGST rather than CGST and SGST. If you are registered, enter your GSTIN so you can claim the credit.</p>
      <h2>Freight</h2>
      <p>Bengaluru is well served by both courier and overnight surface transport from Tiruppur. For more than two or three bundles, ask us to compare the two.</p>`,
    faq: ['Do you supply online sellers in Bangalore?', 'Yes. You buy full bundles, list the pieces on your own store or marketplace, and reorder by SKU. We do not ship single pieces to your customers.'],
  },
  {
    city: 'Hyderabad',
    region: 'Telangana',
    title: 'Wholesale Clothing Supplier, Hyderabad | HASH ZONE',
    description:
      'Bulk T-shirts, kids sets and tops for Hyderabad and Secunderabad shops from a Tirupur manufacturer. 2 to 4 business days transit, IGST invoice.',
    pick: title(/set|co-?ord|print|occasion|butterfly/i),
    intro:
      'Shops in Hyderabad and Secunderabad order knitted T-shirts, tops and kids sets from us in Tiruppur. Goods usually take 2 to 4 business days in transit.',
    body: `
      <h2>Build your order around the festival calendar</h2>
      <p>Hyderabad has several strong selling periods a year: Ramzan and Eid, Bonalu, Dasara and Diwali, then Sankranti in January. Kids' sets, co-ords and printed tops do best in these weeks. Plain T-shirts carry the months in between. Order each festival's stock about a month ahead, since both transport and factories get crowded close to the date.</p>
      <h2>Filling the gap in local markets</h2>
      <p>Markets such as Begum Bazaar and Koti are strong in fabric, ethnic wear and general goods. For knitted casual wear, buying from the place it is made gives you a full size run and the option to repeat a design.</p>
      <h2>Tax and freight</h2>
      <p>This is an interstate sale, so IGST applies. Single bundles go by courier. For larger orders we can book surface transport to Hyderabad or use a transporter you already work with.</p>`,
    faq: ['Which kids sizes should a Hyderabad shop start with?', 'Start with a full size run, such as 22 to 36 for T-shirts or 40 to 60 for sets. Your own sales will soon show which sizes finish first.'],
  },
  {
    city: 'Mumbai',
    region: 'Maharashtra',
    title: 'Wholesale Clothing Supplier for Mumbai | HASH ZONE',
    description:
      'Wholesale crop tops, box tops, T-shirts and kids wear for Mumbai boutiques and resellers from a Tirupur manufacturer. Transit 3 to 5 business days.',
    pick: title(/crop|genz|garba|box/i),
    intro:
      'Boutiques, street retailers and resellers in Mumbai, Thane and Navi Mumbai can order Tiruppur knitwear in bundles from 15 pieces. Transit is usually 3 to 5 business days.',
    body: `
      <h2>Small bundles suit small shops</h2>
      <p>Shop space in Mumbai is expensive, so deep stock is a cost. Women's bundles of 15 or 20 pieces let you hang several designs in a small space and change them often. Crop tops and box tops are the natural place to start.</p>
      <h2>Knitwear alongside the Dadar and Crawford Market trade</h2>
      <p>Mumbai's own wholesale markets are quick for fashion that changes weekly. What they rarely offer is an even size run with a SKU you can repeat. Use the local market for one-off pieces and a manufacturer for the T-shirts and tops you want in stock all season.</p>
      <h2>Monsoon and Navratri</h2>
      <p>From June to September, allow extra days for transit and keep parcels off the shop floor. Order Navratri and Diwali stock in late August or early September so it does not get caught in the rush.</p>
      <h2>Tax</h2>
      <p>Goods sent from Tamil Nadu to Maharashtra carry IGST.</p>`,
    faq: ['How long does a parcel from Tirupur to Mumbai take?', 'Usually 3 to 5 business days after dispatch. Heavy rain can add time during the monsoon.'],
  },
  {
    city: 'Delhi',
    region: 'Delhi NCR',
    title: 'Wholesale Clothing Supplier, Delhi NCR | HASH ZONE',
    description:
      'Tirupur knitwear wholesale for Delhi, Noida, Gurugram and Ghaziabad shops: full sleeve, collar and jacquard T-shirts. Transit 4 to 6 business days.',
    pick: title(/full sleeve|f\/s|l\/s|jacquard|jaquard|collar|manchester/i),
    intro:
      'We send wholesale knitwear from Tiruppur to retailers in Delhi, Noida, Gurugram, Faridabad and Ghaziabad. Allow 4 to 6 business days in transit.',
    body: `
      <h2>Why a Delhi shop would buy from the south</h2>
      <p>Delhi has some of the largest garment markets in the country, including Gandhi Nagar and Tank Road, so price alone is not always the reason. Buyers come to Tirupur for knitted cotton: cleaner finishing on T-shirts, sorted sizes, and the ability to reorder the same style later.</p>
      <h2>Order larger, less often</h2>
      <p>With 4 to 6 days in transit, single-bundle orders cost more per piece in freight. Combine several styles into one consignment and send it by surface transport. A monthly order planned from your sales register usually works out better than weekly small parcels.</p>
      <h2>Stock for a real winter</h2>
      <p>Delhi has a season for long sleeves that southern cities do not. Full sleeve, bio wash and jacquard men's T-shirts sell from October to February, on their own and as a layer under jackets. Move to half sleeve and collar styles from March.</p>
      <h2>Tax</h2>
      <p>IGST applies to goods sent from Tamil Nadu to Delhi, Uttar Pradesh and Haryana.</p>`,
    faq: ['How long does delivery from Tirupur to Delhi take?', 'Usually 4 to 6 business days after dispatch by surface courier or transport.'],
  },
];

for (const c of CITIES) {
  PAGES.push({
    slug: `wholesale-clothing-supplier-${c.city.toLowerCase()}`,
    nav: c.city,
    city: c.city,
    region: c.region,
    title: c.title,
    description: c.description,
    h1: `Wholesale clothing supplier for ${c.city === 'Delhi' ? 'Delhi NCR' : c.city} shops`,
    summary: `Delivery, tax and stock advice for ${c.city} buyers.`,
    parent: 'wholesale-clothing-supplier-india',
    filter: c.pick,
    limit: 8,
    intro: () => c.intro,
    body: () => c.body,
    faqs: [[c.faq[0], () => c.faq[1]]],
    related: ['wholesale-clothing-supplier-india', 'wholesale-t-shirts', 'kids-wear-wholesale', 'womens-wear-wholesale'],
  });
}

module.exports = { PAGES, bySlug: new Map(PAGES.map((p) => [p.slug, p])) };
