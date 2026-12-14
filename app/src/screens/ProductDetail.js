import React from 'react';
import { View, Text, ScrollView, useWindowDimensions } from 'react-native';
import { Screen, BackBar, Body, ProductImage } from '../components/ui';
import { AllergenList, RestrictedList } from '../components/sections';
import { getProduct } from '../services/db';
import { useSession } from '../session';
import { useNav } from '../nav';

export default function ProductDetail({ params }) {
  const { user } = useSession();
  const { pop } = useNav();
  const p = getProduct(params.slug);
  const { width } = useWindowDimensions();

  return (
    <Screen>
      <BackBar title="Product" onBack={pop} />
      {!p ? (
        <View className="p-5"><Body>Product not found.</Body></View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: 28 }}>
          <ProductImage slug={p.slug} width={width - 40} aspect={0.95} />
          <Text className="mt-4 text-[18px] font-bold text-ink">{p.name}</Text>
          <Text className="mb-4 text-[13px] text-mute">{[p.brand, p.category].filter(Boolean).join(', ')}</Text>
          <AllergenList items={p.allergens} mine={user.allergen} />
          <View className="mt-4"><RestrictedList items={p.restricted} /></View>
        </ScrollView>
      )}
    </Screen>
  );
}
