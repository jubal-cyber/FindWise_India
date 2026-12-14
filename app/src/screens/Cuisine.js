import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Screen, Header, Card, H, Body, Icon } from '../components/ui';

// Placeholder: restaurant levels will be added later.
export default function Cuisine() {
  return (
    <Screen>
      <Header />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4 }}>
        <H>Local cuisine</H>
        <Body className="mb-4 mt-1">Find local dishes by restaurant level.</Body>
        <View className="mb-4 flex-row">
          {['Local', '1 star', '2 star'].map((l) => (
            <View key={l} className="mr-2 flex-row items-center rounded-full border-2 border-dashed border-mute px-3 py-1.5 opacity-70">
              <Icon name="lock" size={14} color="#5B7178" />
              <Text className="ml-1.5 text-[13px] font-bold text-mute">{l}</Text>
            </View>
          ))}
        </View>
        <Card className="items-center py-8">
          <Icon name="bowl" size={40} />
          <H className="mt-3">Coming soon</H>
          <Body className="mt-1 text-center">Local cuisine by restaurant level is not available yet.</Body>
        </Card>
      </ScrollView>
    </Screen>
  );
}
