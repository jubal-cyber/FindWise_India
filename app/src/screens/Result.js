import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Screen, BackBar, Card, H, Body, Btn, Tag, ProductImage } from '../components/ui';
import { RestrictedList, NutritionTable, lower } from '../components/sections';
import { useNav } from '../nav';

function Verdict({ v }) {
  if (v.status === 'safe') {
    return (
      <Card tone="ok">
        <H>Good to eat</H>
        <Body className="mt-1 text-ink">Nice choice! We found no {lower(v.allergen)} listed on this product, so it looks fine for you.</Body>
      </Card>
    );
  }
  if (v.status === 'no_allergen') {
    return (
      <Card tone="ok">
        <H>No allergen set</H>
        <Body className="mt-1 text-ink">You did not choose an allergen, so we only checked for restricted ingredients below.</Body>
      </Card>
    );
  }
  const a = lower(v.allergen);
  const reason = {
    contains: `It contains ${a}, which is on your allergen list.${v.hitIngredients?.length ? ` Found in: ${v.hitIngredients.join(', ')}.` : ''}`,
    may: `It may contain ${a}, which is on your allergen list.`,
    unclear: `The label is unclear about ${a}, so we cannot say it is safe for you.`,
  }[v.level];
  return (
    <Card tone="bad">
      <H>This product may not be suitable for you</H>
      <Body className="mt-1 text-ink">{reason} Please skip this one.</Body>
    </Card>
  );
}

export default function Result({ params }) {
  const { pop, replace } = useNav();
  const r = params.result;

  if (!r.matched) {
    return (
      <Screen>
        <BackBar title="Scan result" onBack={pop} />
        <View className="p-5">
          <Card>
            <H>{r.reason === 'not_food' ? 'No product found' : 'Product not in our database'}</H>
            <Body className="mt-1">{r.message}</Body>
          </Card>
          <Btn title="Scan again" onPress={() => replace('camera')} className="mt-5" />
        </View>
      </Screen>
    );
  }

  const mine = r.verdict.allergen;
  return (
    <Screen>
      <BackBar title="Scan result" onBack={pop} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: 28 }}>
        <View className="mb-4 flex-row items-center">
          <ProductImage slug={r.product.slug} width={64} aspect={0.8} />
          <View className="ml-3 flex-1">
            <Text className="text-[16px] font-bold text-ink">{r.product.name}</Text>
            {r.product.brand ? <Text className="text-[13px] text-mute">{r.product.brand}</Text> : null}
          </View>
        </View>

        <Verdict v={r.verdict} />

        {r.source === 'demo' ? (
          <Body className="mt-3">Demo Mode: showing the database record for this product. A full ingredient list needs a real scan (Groq key).</Body>
        ) : (
          <Card className="mt-4">
            <H className="text-[17px]">Ingredients</H>
            {r.ingredients.length === 0 ? (
              <Body className="mt-2">The ingredient list was not visible. Scan again with the ingredient list in the frame.</Body>
            ) : (
              r.ingredients.map((ing, i) => (
                <View key={`${ing.name}-${i}`} className={`flex-row items-start justify-between py-2.5 ${i ? 'border-t border-tint' : ''}`}>
                  <View className="flex-1 pr-3">
                    <Text className="text-[14px] text-ink">{ing.name}</Text>
                    {(ing.amount || ing.restricted?.amountStated) ? (
                      <Text className="mt-0.5 text-[12px] text-mute">{ing.amount || ing.restricted.amount}</Text>
                    ) : null}
                  </View>
                  <View className="items-end">
                    {ing.allergens.map((a) => <Tag key={a} tone={a === mine ? 'danger' : 'warn'}>{a === mine ? `Allergen: ${a}` : a}</Tag>)}
                    {ing.restricted ? <Tag tone="danger">{`Restricted${ing.restricted.amountStated ? '' : ' (amount not stated)'}`}</Tag> : null}
                  </View>
                </View>
              ))
            )}
          </Card>
        )}

        <View className="mt-4"><RestrictedList items={r.restricted} /></View>
        <View className="mt-4"><NutritionTable n={r.nutrition} /></View>
        <Btn title="Scan another product" variant="secondary" onPress={() => replace('camera')} className="mt-5" />
      </ScrollView>
    </Screen>
  );
}
