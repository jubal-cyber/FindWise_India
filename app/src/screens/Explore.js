import React from 'react';
import { View, Text, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { Screen, Header, ProductImage, Body, H } from '../components/ui';
import { listProducts } from '../services/db';
import { useNav } from '../nav';

const PAD = 20;
const GAP = 12;

export default function Explore() {
  const { push } = useNav();
  const { width } = useWindowDimensions();
  const tile = Math.floor((width - PAD * 2 - GAP) / 2); // 2 columns, square tiles
  const items = listProducts();

  return (
    <Screen>
      <Header />
      <ScrollView contentContainerStyle={{ padding: PAD, paddingTop: 4 }}>
        <H>Explore</H>
        <Body className="mb-4 mt-1">Tap a product to see its allergens and restricted ingredients.</Body>
        <View className="flex-row flex-wrap justify-between">
          {items.map((p) => (
            <Pressable key={p.slug} onPress={() => push('product', { slug: p.slug })} style={{ width: tile, marginBottom: GAP + 4 }} className="active:opacity-80">
              <ProductImage slug={p.slug} width={tile} aspect={1} />
              <Text numberOfLines={2} style={{ minHeight: 34 }} className="mt-1.5 text-[13px] font-bold leading-[17px] text-ink">{p.name}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
