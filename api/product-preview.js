// Serves /product/:id - the normal app page, with the product's own title, image,
// price schema and text so that Google and WhatsApp/Facebook previews can read it.

const { getCatalog, findProduct } = require('./_seo/catalog');
const { renderProduct, renderNotFound, plainShell } = require('./_seo/render');

module.exports = async (req, res) => {
  const { id } = req.query;

  if (!id) {
    return res.status(400).send('Product ID or Slug is required');
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  try {
    const { products } = await getCatalog();
    const product = findProduct(products, id);
    if (!product) {
      // The app shows "Product not found"; the 404 keeps it out of Google.
      res.setHeader('Cache-Control', 'no-store');
      return res.status(404).send(renderNotFound());
    }
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).send(renderProduct(product, products));
  } catch (error) {
    // Database unreachable: still load the app, just without the extra metadata.
    console.error('Error rendering product page:', error);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(plainShell());
  }
};
