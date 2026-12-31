// Site-wide facts and the text for app routes (/products, /about, /faq ...).
//
// The Flutter app draws on a canvas, so crawlers cannot read its text. Each entry
// here is the plain-HTML equivalent of what the matching app screen shows. If the
// wording in the app changes, update it here too so the two stay consistent.

const ORIGIN = 'https://www.hashzone.co.in';
const LOGO = `${ORIGIN}/assets/assets/images/logo_new.jpg`;

// Used only when the live settings document cannot be read.
const CONTACT_FALLBACK = {
  whatsApp: '+919884875578',
  phones: ['+919363002473', '+919884875578', '+919944277003'],
  email: 'Smtind20@gmail.com',
  address: '29 TNK Puram, 3rd Kongu Main Road, Tiruppur 641607',
  maps: 'https://maps.app.goo.gl/AMCqy8xrLEotZ7pr7',
};

function contactFrom(business) {
  const b = business || {};
  const phones = Array.isArray(b.contactNumbers) ? b.contactNumbers.filter(Boolean) : [];
  return {
    whatsApp: b.whatsAppNumber || CONTACT_FALLBACK.whatsApp,
    phones: phones.length ? phones : CONTACT_FALLBACK.phones,
    email: b.email || CONTACT_FALLBACK.email,
    address: String(b.storeAddress || CONTACT_FALLBACK.address).replace(/\s+/g, ' ').trim(),
    maps: b.googleMapsUrl || CONTACT_FALLBACK.maps,
  };
}

const TRANSIT = [
  ['South India (Tamil Nadu, Karnataka, Kerala, Andhra Pradesh, Telangana)', '2 to 4 business days'],
  ['West and Central India (Maharashtra, Gujarat, Madhya Pradesh, Goa)', '3 to 5 business days'],
  ['North India (Delhi NCR, Haryana, Punjab, Rajasthan, Uttar Pradesh)', '4 to 6 business days'],
  ['East and North-East India (West Bengal, Odisha, Bihar, Assam, North-East)', '5 to 8 business days'],
];

const transitTable = `<table><thead><tr><th>Region</th><th>Estimated transit after dispatch</th></tr></thead><tbody>${TRANSIT.map(
  ([region, days]) => `<tr><td>${region}</td><td>${days}</td></tr>`
).join('')}</tbody></table>`;

const FAQS = [
  ['What is a HashZone wholesale bundle?', 'HashZone operates on a manufacturer-direct wholesale model. Instead of single retail pieces, garments are sold in pre-packaged bundles containing a defined size assortment (for example S, M, L, XL), a set number of pieces per size, and a single fixed wholesale bundle price.'],
  ['Can I purchase individual pieces instead of a bundle?', 'Products are sold in complete wholesale bundles as listed. Single-piece retail purchases are not available unless explicitly configured on a specific promotional listing.'],
  ['How do I create an account on HashZone?', 'Click "Login / Register" in the top navigation bar. You can sign up with your email and password, or sign in with Google. You then enter your business details, contact information and delivery address, and accept the Terms & Conditions and Privacy Policy.'],
  ['How can I pay for my wholesale order?', 'We accept direct bank transfer (NEFT, RTGS, IMPS or NetBanking) and official business UPI. Banking details are displayed during checkout.'],
  ['How do I verify my bank transfer payment?', 'After transferring funds to our official account, enter your 12-digit Unique Transaction Reference (UTR) and optionally upload the payment screenshot in the checkout screen. Our admin team cross-verifies the credit and confirms your order.'],
  ['How long does payment verification take?', 'Our team confirms bank credits during business hours, typically within 15 minutes to 2 hours.'],
  ['Can I cancel my order?', 'Orders can be cancelled before dispatch by contacting our support desk. Once an order is packed, dispatched and assigned a tracking number, cancellation is subject to courier feasibility.'],
  ['How long does delivery take and how are shipping charges calculated?', 'Consignments are dispatched from our Tiruppur facility within 1 to 3 business days following payment confirmation. Transit typically takes 3 to 7 business days across India. Shipping charges are calculated from parcel weight, volume and destination PIN code.'],
  ['Where can I find my invoice and receipt?', 'Receipts and official GST tax invoices are available after logging in, under My Account, My Orders.'],
];

// `body(ctx)` returns trusted HTML. ctx: { contact, products, link, productGroups }.
const APP_PAGES = {
  '/products': {
    title: 'Shop by Category: Wholesale Catalogue | HASH ZONE',
    description:
      'Browse the full HASH ZONE wholesale catalogue by category: menswear, womenswear, boyswear and girlswear bundles made in Tiruppur, with sizes and bundle prices.',
    h1: 'Wholesale clothing catalogue',
    type: 'CollectionPage',
    listsProducts: true,
    body: (ctx) =>
      `<p>Every style below is sold as a wholesale bundle with a fixed size assortment, made and dispatched from Tiruppur, Tamil Nadu.</p>${ctx.productGroups}`,
  },
  '/about': {
    title: 'About HASH ZONE | Sree Meenakshi Textiles, Tiruppur',
    description:
      'Sree Meenakshi Textiles (SMT) has made clothing in Tiruppur since 1998. HASH ZONE is our wholesale store for menswear, womenswear and kidswear.',
    h1: 'About HASH ZONE and Sree Meenakshi Textiles (SMT)',
    type: 'AboutPage',
    body: () => `
      <p>Sree Meenakshi Textiles (SMT) is engaged in the business of manufacturing and supplying complete, premium clothing solutions. HASH ZONE is our wholesale digital store.</p>
      <h2>Our journey since 1998</h2>
      <p>We started in 1998 with a small setup and 2 dedicated employees. Today we provide clothing solutions to both domestic and international markets.</p>
      <h2>Catering to all three segments</h2>
      <p>We are one of the few manufacturers who cater to all three core market segments: <a href="/mens-wear-wholesale">men</a>, <a href="/womens-wear-wholesale">women</a> and <a href="/kids-wear-wholesale">kids</a>.</p>
      <h2>Our clothing solutions</h2>
      <ul>
        <li><strong>Comfortable:</strong> crafted with soft fabrics for all-day wearability.</li>
        <li><strong>Trendy:</strong> modern designs and contemporary cuts across every line.</li>
        <li><strong>Sustainable:</strong> responsibly manufactured with eco-conscious clothing practices.</li>
        <li><strong>Affordable:</strong> quality products at competitive market prices.</li>
      </ul>
      <p>We strive to provide quality, trendy products at affordable prices.</p>`,
  },
  '/contact': {
    title: 'Contact HASH ZONE | Wholesale Enquiries, Tiruppur',
    description:
      'Call, WhatsApp or visit HASH ZONE in Tiruppur for bulk clothing prices and wholesale orders. Address, phone numbers, email and map for Sree Meenakshi Textiles.',
    h1: 'Contact HASH ZONE',
    type: 'ContactPage',
    body: (ctx) => `
      <p>Get in touch with our wholesale team for bulk pricing, bundle availability and custom production enquiries.</p>
      ${ctx.contactBlock}
      <p>Before you write, the <a href="/faq">help and FAQ page</a> answers the common questions about bundles, payment and delivery.</p>`,
  },
  '/faq': {
    title: 'Help & FAQs: Wholesale Orders | HASH ZONE',
    description:
      'Answers about HASH ZONE wholesale bundles, minimum quantity, bank transfer and UPI payment, delivery time, cancellation and GST invoices.',
    h1: 'Help and frequently asked questions',
    type: 'WebPage',
    faqs: FAQS,
    body: () =>
      `<p>Common questions about our wholesale bundle model, ordering, payment verification and delivery.</p>`,
  },
  '/shipping-policy': {
    title: 'Shipping & Delivery Policy | HASH ZONE Wholesale',
    description:
      'Dispatch from Tiruppur in 1 to 3 business days, estimated transit by region, freight calculation and tracking for HASH ZONE wholesale orders in India.',
    h1: 'Shipping and delivery policy',
    type: 'WebPage',
    body: () => `
      <p>All orders are processed, packaged and dispatched directly from our garment manufacturing facility in Tiruppur, Tamil Nadu.</p>
      <h2>Order processing</h2>
      <p>Standard wholesale bundle orders are prepared for dispatch within 1 to 3 business days of payment verification, excluding Sundays and holidays. Custom production runs, bespoke printing or consignments above 500 pieces may need a dedicated production schedule agreed during enquiry.</p>
      <h2>Estimated transit times</h2>${transitTable}
      <p>Remote or out-of-delivery-area PIN codes can take 1 to 3 additional business days. These are estimates, not guarantees.</p>
      <h2>Shipping charges</h2>
      <p>Charges depend on destination, total weight, parcel dimensions and the carrier selected.</p>
      <h2>Carriers and tracking</h2>
      <p>We work with surface transport operators and couriers including VRL Logistics, TCI Express, Professional Couriers, KPN Transport, Delhivery, DTDC, Blue Dart and India Post Speed Post. Your tracking number appears under My Account, My Orders after dispatch.</p>`,
  },
  '/refund-policy': {
    title: 'Refund & Cancellation Policy | HASH ZONE Wholesale',
    description:
      'How to cancel a HASH ZONE wholesale order, report a manufacturing defect within 48 hours, and receive an approved refund within 7 working days.',
    h1: 'Refund and cancellation policy',
    type: 'WebPage',
    body: () => `
      <h2>Cancellation</h2>
      <p>You may cancel free of charge before payment is verified. After confirmation but before dispatch, cancellation may be requested and, if approved, the bundle price is refunded in full. Orders that have been dispatched cannot be cancelled.</p>
      <h2>Defective or incorrect goods</h2>
      <p>Report transit damage, manufacturing defects or wrong items within 48 hours of delivery, with photographs and an unboxing video. If verified, we arrange a replacement, a credit note or a proportionate refund.</p>
      <h2>Refund timeline</h2>
      <p>Eligible refunds are generally processed within 7 working days after approval, by bank transfer to the verified source account.</p>`,
  },
  '/terms': {
    title: 'Terms & Conditions | HASH ZONE Wholesale Garments',
    description:
      'Terms governing wholesale clothing bundles, pricing, payment verification, shipping and claims on HASH ZONE, operated by Sree Meenakshi Textiles, Tiruppur.',
    h1: 'Terms and conditions',
    type: 'WebPage',
    body: () => `
      <p>HASH ZONE is operated by Sree Meenakshi Textiles (SMT), with manufacturing operations at Tiruppur, Tamil Nadu, India. The catalogue is intended for commercial buyers, retail store owners, distributors and resellers.</p>
      <ul>
        <li>Products are sold in pre-configured wholesale bundles with a defined size assortment, pieces per size and a single bundle price.</li>
        <li>Prices are in Indian Rupees and represent one complete bundle.</li>
        <li>An order is confirmed only after our team verifies receipt of full payment by bank transfer or UPI. Cash on delivery is currently disabled for online bundle checkout.</li>
        <li>Defects, transit damage or quantity discrepancies must be reported within 48 hours of delivery.</li>
      </ul>`,
  },
  '/privacy': {
    title: 'Privacy Policy | HASH ZONE Wholesale Garments',
    description:
      'How HASH ZONE (Sree Meenakshi Textiles, Tiruppur) collects, uses and protects account details, addresses and payment verification records.',
    h1: 'Privacy policy',
    type: 'WebPage',
    body: () => `
      <p>This policy describes how Sree Meenakshi Textiles ("HASH ZONE") collects, uses, stores and discloses information when you use this website.</p>
      <p>We collect the details needed to fulfil wholesale orders: your name and business name, email, mobile and WhatsApp numbers, delivery address, order details, and the payment reference or screenshot you submit for verification.</p>`,
  },
  '/grievance': {
    title: 'Grievance Redressal Mechanism | HASH ZONE Wholesale',
    description:
      'How to raise a formal grievance with HASH ZONE (Sree Meenakshi Textiles, Tiruppur), with acknowledgement in 48 hours and resolution within 30 days.',
    h1: 'Grievance redressal mechanism',
    type: 'WebPage',
    body: () => `
      <p>Sree Meenakshi Textiles has a structured grievance process for customer complaints, product quality concerns, payment verification issues and delivery problems.</p>
      <p>Include your name, registered mobile number, order ID, payment reference if relevant, and photographs or video where they help. We acknowledge grievances within 48 hours and resolve them within a maximum of 30 days.</p>`,
  },
};

// The app shows the same screen at both addresses, so only /faq is indexed.
const ALIASES = { '/support': '/faq' };

module.exports = { ORIGIN, LOGO, APP_PAGES, ALIASES, TRANSIT, transitTable, contactFrom };
