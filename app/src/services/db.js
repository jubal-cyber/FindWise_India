// Local database: the two supplied CSVs, converted to JSON and bundled with the app.
import foreignRows from '../data/foreign_ingredients.json';
import nutritionRows from '../data/nutrition.json';
import { ALLERGENS } from '../theme';
import { ALLERGEN_COLUMN, parseConcerns, allergenLevel } from './analysis';

export const slugify = (name) =>
  String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const nutritionByName = Object.fromEntries(nutritionRows.map((n) => [n.product_name, n]));

const summary = (f) => ({
  slug: slugify(f.product_name),
  name: f.product_name,
  brand: nutritionByName[f.product_name]?.brand || null,
  category: nutritionByName[f.product_name]?.category || null,
});

// Foreign-DB rows (used for product matching and verdicts)
export const getForeignRows = () => foreignRows;
export const getForeignRow = (slug) => foreignRows.find((f) => slugify(f.product_name) === slug) || null;

// Nutrition columns for a product (without the name key)
export function getNutrition(productName) {
  const { product_name, ...rest } = nutritionByName[productName] || {};
  return nutritionByName[productName] ? rest : null;
}

// Explore + Search (the 9 products only)
export function listProducts(q = '') {
  const list = [...foreignRows].sort((a, b) => a.product_name.localeCompare(b.product_name)).map(summary);
  const s = q.trim().toLowerCase();
  return s ? list.filter((p) => [p.name, p.brand, p.category].some((v) => String(v || '').toLowerCase().includes(s))) : list;
}

// Product detail: allergens + restricted (German food standards)
export function getProduct(slug) {
  const f = getForeignRow(slug);
  if (!f) return null;
  return {
    ...summary(f),
    allergens: ALLERGENS.map((a) => ({
      allergen: a, text: f[ALLERGEN_COLUMN[a]], level: allergenLevel(f[ALLERGEN_COLUMN[a]]),
    })),
    restricted: parseConcerns(f.ingredients_of_concern).map((e) => ({
      label: e.label, amount: e.amountText, amountStated: e.amountStated,
    })),
  };
}

// Settings -> DB viewer: both tables exactly as bundled
export const getForeignDb = () => ({ columns: Object.keys(foreignRows[0]), rows: foreignRows });
export const getNutritionDb = () => ({ columns: Object.keys(nutritionRows[0]), rows: nutritionRows });
