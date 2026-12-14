import React from 'react';
import { View, Text, Pressable, Modal, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { H, Body, ProductImage, Icon } from './ui';
import { listProducts } from '../services/db';

// Demo Mode: choose one of the 9 bundled products (as a sample scan, or "which product is in your photo?").
export default function ProductPicker({ visible, title, subtitle, onPick, onClose }) {
  const items = listProducts();
  const { width } = useWindowDimensions();
  const tile = Math.floor((width - 40 - 12) / 2);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-paper">
        <View className="flex-row items-start justify-between px-5 pb-2 pt-4">
          <View className="flex-1 pr-3">
            <H>{title}</H>
            {subtitle ? <Body className="mt-1">{subtitle}</Body> : null}
          </View>
          <Pressable onPress={onClose} className="h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-card"><Icon name="close" size={20} /></Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8 }}>
          <View className="flex-row flex-wrap justify-between">
            {items.map((p) => (
              <Pressable key={p.slug} onPress={() => onPick(p.slug)} style={{ width: tile, marginBottom: 16 }} className="active:opacity-80">
                <ProductImage slug={p.slug} width={tile} aspect={1} />
                <Text numberOfLines={2} style={{ minHeight: 34 }} className="mt-1.5 text-[13px] font-bold leading-[17px] text-ink">{p.name}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
