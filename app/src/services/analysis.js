// Pure functions (no I/O) so they are easy to test.
import { ALLERGENS } from '../theme';

// allergen label -> foreign_ingredients column
const ALLERGEN_COLUMN = {
  "Cow's milk": 'cows_milk',
  Eggs: 'eggs',
  Peanuts: 'peanuts',
  'Tree nuts': 'tree_nuts',
  Shellfish: 'shellfish',
};
export { ALLERGEN_COLUMN };

// ---------- Allergen level from a Foreign-DB allergen cell ----------
// 'contains' | 'may' | 'unclear' | 'none'
export function allergenLevel(cell) {
  const t = String(cell ?? '').trim().toLowerCase();
  if (!t || t === 'not declared') return 'none';
  if (t.startsWith('contains')) return 'contains';
  if (t.includes('may contain')) return 'may';
  return 'unclear'; // e.g. "Unspecified nut on label; ..."
}

const SEVERITY = { none: 0, unclear: 1, may: 2, contains: 3 };
const worst = (a, b) => (SEVERITY[b] > SEVERITY[a] ? b : a);

// ---------- INS / additive code handling ----------
// "322(i)" -> {base:'322', sub:'i'}; "150d" -> {base:'150d', sub:''}
const CODE_RE = /(\d{3}[a-z]?)(?:\s*\(\s*(i{1,3}|iv|v|vi{1,3}|ix|x)\s*\))?/gi;

export function extractCodes(text) {
  const out = [];
  for (const m of String(text ?? '').matchAll(CODE_RE)) {
    out.push({ base: m[1].toLowerCase(), sub: (m[2] || '').toLowerCase() });
  }
  return out;
}
const codesMatch = (a, b) => a.base === b.base && (!a.sub || !b.sub || a.sub === b.sub);

// ---------- Parse "Ingredients of potential regulatory concern" ----------
// Entries are separated by ";", each ends with "(amount ...)" or "(3%)".
export function parseConcerns(text) {
  const t = String(text ?? '').trim();
  if (!t || /^no additives/i.test(t)) return [];
  return t
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((raw) => {
      const m = raw.match(/\(([^()]*)\)\s*$/);
      const amountText = m ? m[1].trim() : null;
      const label = (m ? raw.slice(0, m.index) : raw).trim();
      const amountStated = !!amountText && !/not stated/i.test(amountText);
      // codes only after an "INS" keyword (so "3%" or "0.05%" never count)
      const insPart = label.match(/INS\s*(.*)$/i);
      const codes = insPart ? extractCodes(insPart[1]) : [];
      return { raw, label, codes, amountStated, amountText: amountStated ? amountText : 'amount not stated' };
    });
}

// ---------- Which scanned ingredient matches which restricted entry ----------
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

function ingredientMatchesEntry(ing, entry) {
  if (entry.codes.length) {
    const ingCodes = [
      ...extractCodes((ing.insCodes || []).join(' ')),
      ...extractCodes((String(ing.name).match(/INS\s*(.*)$/i) || [, ''])[1]),
    ];
    return ingCodes.some((c) => entry.codes.some((e) => codesMatch(c, e)));
  }
  const a = norm(ing.name);
  const b = norm(entry.label);
  if (!a || !b) return false;
  if (a.includes(b) || (a.length >= 4 && b.includes(a))) return true;
  return a.includes('flavour') && b.includes('flavour');
}

// ---------- Product matching (only the 9 products in the DB) ----------
export function matchProduct(products, llmMatch, llmName) {
  const names = products.map((p) => p.product_name);
  const exact = names.find((n) => norm(n) === norm(llmMatch));
  if (exact) return products.find((p) => p.product_name === exact);
  const tokens = (s) => new Set(norm(s).split(' ').filter((w) => w.length > 1));
  const q = tokens(llmName || llmMatch);
  if (!q.size) return null;
  let best = null;
  let bestScore = 0;
  for (const p of products) {
    const t = tokens(p.product_name);
    const inter = [...q].filter((w) => t.has(w)).length;
    const score = inter / (q.size + t.size - inter);
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return bestScore >= 0.35 ? best : null;
}

// ---------- Main analysis ----------
export function analyze({ product, user, vision }) {
  const allergen = ALLERGENS.includes(user.allergen) ? user.allergen : null;
  const entries = parseConcerns(product.ingredients_of_concern);
  const ingredients = (vision.ingredients || []).map((i) => ({
    name: String(i.name || '').trim(),
    insCodes: Array.isArray(i.insCodes) ? i.insCodes : [],
    amountText: i.amountText || null,
    allergens: (Array.isArray(i.allergens) ? i.allergens : []).filter((a) => ALLERGENS.includes(a)),
  })).filter((i) => i.name);

  // restricted (German standard) flags per ingredient, with the amount from the Foreign DB
  const matchedEntries = new Set();
  const rows = ingredients.map((ing) => {
    const idx = entries.findIndex((e, k) => !matchedEntries.has(k) && ingredientMatchesEntry(ing, e));
    let restricted = null;
    if (idx >= 0) {
      matchedEntries.add(idx);
      restricted = { label: entries[idx].label, amount: entries[idx].amountText, amountStated: entries[idx].amountStated };
    }
    return { name: ing.name, amount: ing.amountText, allergens: ing.allergens, restricted };
  });

  // allergen verdict: Foreign-DB product allergen cell + ingredient-level hits
  let verdict;
  if (!allergen) {
    verdict = { status: 'no_allergen', allergen: null, level: 'none', reason: null };
  } else {
    const cell = product[ALLERGEN_COLUMN[allergen]];
    let level = allergenLevel(cell);
    const hitIngredients = rows.filter((r) => r.allergens.includes(allergen)).map((r) => r.name);
    if (hitIngredients.length) level = worst(level, 'contains');
    verdict = {
      status: level === 'none' ? 'safe' : 'unsafe',
      allergen,
      level,
      dbNote: cell,
      hitIngredients,
    };
  }

  return {
    matched: true,
    product: { name: product.product_name },
    verdict,
    ingredients: rows,
    restricted: entries.map((e, k) => ({
      label: e.label, amount: e.amountText, amountStated: e.amountStated, foundOnLabel: matchedEntries.has(k),
    })),
    allergenTable: ALLERGENS.map((a) => ({
      allergen: a, text: product[ALLERGEN_COLUMN[a]], level: allergenLevel(product[ALLERGEN_COLUMN[a]]),
    })),
  };
}
