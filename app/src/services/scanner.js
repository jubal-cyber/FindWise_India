// Scanner service: the ONE place that turns a scan into a result.
//  - Demo Mode (no GROQ_API_KEY): the user picks the product (or a bundled sample image) and the result
//    comes straight from the local database. The database has no full ingredient list, so none is shown.
//  - Vision mode (GROQ_API_KEY set): Groq reads the photos (services/vision.js), then the same product
//    matching, allergen verdict and restricted-ingredient logic runs on the extracted ingredients.
// To plug in a different vision API later, replace readLabel() in services/vision.js
// (keep the JSON shape documented in buildPrompt()).
import { analyze, matchProduct } from './analysis';
import { getForeignRows, getForeignRow, getNutrition, slugify } from './db';
import { readLabel, visionConfigured, visionModel } from './vision';

export const scanMode = () => (visionConfigured() ? 'vision' : 'demo');
export { visionModel };

function buildResult(product, user, vision, source) {
  const result = analyze({ product, user, vision });
  const nutrition = getNutrition(product.product_name);
  return {
    ...result,
    source,
    product: { name: product.product_name, slug: slugify(product.product_name), brand: nutrition?.brand },
    nutrition,
  };
}

// Demo Mode: result for a product chosen by the user (sample image or "which product is this?")
export function scanProduct(slug, user) {
  const product = getForeignRow(slug);
  if (!product) throw new Error('Product not found.');
  return buildResult(product, user, { ingredients: [] }, 'demo');
}

// Vision mode: images = [{ base64, mediaType }]
export async function scanImages(images, user) {
  const products = getForeignRows();
  const vision = await readLabel(images, products.map((p) => p.product_name));
  if (vision.isFoodLabel === false) {
    return { matched: false, reason: 'not_food', message: 'That does not look like a packaged food product. Try again.' };
  }
  const product = matchProduct(products, vision.matchedProduct, vision.productName);
  if (!product) {
    return {
      matched: false,
      reason: 'unknown_product',
      message: 'This product is not in the FindWise database yet. We currently cover 9 products - see Explore.',
    };
  }
  return buildResult(product, user, vision, 'vision');
}
