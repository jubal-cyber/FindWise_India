import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable } from 'react-native';
import { Screen, Header, ProductImage, Body, Icon } from '../components/ui';
import { listProducts } from '../services/db';
import { useNav } from '../nav';

export default function Search() {
  const { push } = useNav();
  const [q, setQ] = useState('');
  const items = useMemo(() => listProducts(q), [q]);

  return (
    <Screen>
      <Header />
      <View className="px-5 pb-2">
        <View className="h-[50px] flex-row items-center rounded-[14px] border-2 border-ink bg-card px-3">
          <Icon name="search" size={20} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search products or brands" placeholderTextColor="#8AA0A6"
            className="ml-2 flex-1 text-[15px] text-ink" autoCorrect={false} />
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8 }} keyboardShouldPersistTaps="handled">
        {items.length === 0 ? (
          <Body>No product matches "{q}". We cover 9 products - clear the search to see them all.</Body>
        ) : items.map((p) => (
          <Pressable key={p.slug} onPress={() => push('product', { slug: p.slug })}
            className="mb-3 flex-row items-center rounded-[16px] border-2 border-ink bg-card p-2.5 active:opacity-80">
            <ProductImage slug={p.slug} width={60} aspect={0.8} />
            <View className="ml-3 flex-1">
              <Text className="text-[15px] font-bold text-ink">{p.name}</Text>
              <Text className="mt-0.5 text-[12px] text-mute">{[p.brand, p.category].filter(Boolean).join(', ')}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </Screen>
  );
}
