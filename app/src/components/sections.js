import React from 'react';
import { View, Text } from 'react-native';
import { Card, H, Body, LevelBadge, Tag } from './ui';

export const lower = (a) => (a || '').toLowerCase();

// Foreign-DB allergen list (all five allergens), user's own allergen highlighted
export function AllergenList({ items, mine }) {
  return (
    <Card>
      <H className="text-[17px]">Allergens</H>
      {items.map((a, i) => (
        <View key={a.allergen} className={`flex-row items-start justify-between py-2.5 ${i ? 'border-t border-tint' : ''}`}>
          <View className="flex-1 pr-3">
            <Text className="text-[14px] font-bold text-ink">{a.allergen}{a.allergen === mine ? '  (yours)' : ''}</Text>
            {a.level !== 'none' && a.text ? <Text className="mt-0.5 text-[12px] leading-4 text-mute">{a.text}</Text> : null}
          </View>
          <LevelBadge level={a.level} />
        </View>
      ))}
    </Card>
  );
}

// Ingredients restricted under German food standards, with the amount from the Foreign DB
export function RestrictedList({ items }) {
  return (
    <Card>
      <H className="text-[17px]">Restricted in German food standards</H>
      {items.length === 0 ? (
        <Body className="mt-2">No restricted ingredients identified for this product.</Body>
      ) : (
        items.map((r, i) => (
          <View key={`${r.label}-${i}`} className={`flex-row items-start justify-between py-2.5 ${i ? 'border-t border-tint' : ''}`}>
            <Text className="flex-1 pr-3 text-[14px] text-ink">{r.label}</Text>
            <Text className={`text-[12px] ${r.amountStated ? 'font-bold text-ink' : 'text-mute'}`}>{r.amount}</Text>
          </View>
        ))
      )}
    </Card>
  );
}

const fmt = (v) => {
  if (v == null || v === '' || /^n\/a$/i.test(String(v).trim())) return '-';
  const s = String(v).trim();
  const approx = /\(approx\)/i.test(s);
  const base = s.replace(/\s*\(approx\)/i, '');
  return approx ? `~${base}` : base;
};

const ROWS = [
  ['Energy (kcal)', 'energy_kcal'], ['Protein (g)', 'protein_g'], ['Carbohydrate (g)', 'carbohydrate_g'],
  ['Total sugars (g)', 'total_sugars_g'], ['Added sugars (g)', 'added_sugars_g'], ['Dietary fibre (g)', 'dietary_fibre_g'],
  ['Total fat (g)', 'total_fat_g'], ['Saturated fat (g)', 'saturated_fat_g'], ['Trans fat (g)', 'trans_fat_g'],
  ['Cholesterol (mg)', 'cholesterol_mg'], ['Sodium (mg)', 'sodium_mg'],
];

export function NutritionTable({ n }) {
  if (!n) return null;
  return (
    <Card>
      <H className="text-[17px]">Nutrition</H>
      {n.serving_size ? <Body className="mt-1">Serving size {n.serving_size}{n.net_quantity ? `, pack ${n.net_quantity}` : ''}</Body> : null}
      <View className="mt-2 flex-row border-b-2 border-ink pb-1.5">
        <Text className="flex-1 text-[12px] font-bold text-mute">Nutrient</Text>
        <Text className="w-[78px] text-right text-[12px] font-bold text-mute">Per 100 g</Text>
        <Text className="w-[78px] text-right text-[12px] font-bold text-mute">Per serve</Text>
      </View>
      {ROWS.map(([label, key]) => (
        <View key={key} className="flex-row border-b border-tint py-2">
          <Text className="flex-1 text-[14px] text-ink">{label}</Text>
          <Text className="w-[78px] text-right text-[14px] text-mute">{fmt(n[`${key}_per_100g`])}</Text>
          <Text className="w-[78px] text-right text-[14px] font-bold text-ink">{fmt(n[`${key}_per_serve`])}</Text>
        </View>
      ))}
    </Card>
  );
}
