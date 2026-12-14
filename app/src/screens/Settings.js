import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { Screen, Header, Card, H, Body, Btn, Pill } from '../components/ui';
import { getForeignDb, getNutritionDb } from '../services/db';
import { useSession } from '../session';

const Row = ({ k, v }) => (
  <View className="flex-row justify-between border-b border-tint py-2">
    <Text className="text-[14px] text-mute">{k}</Text>
    <Text className="ml-4 flex-1 text-right text-[14px] font-bold text-ink">{v || '-'}</Text>
  </View>
);

// Raw table viewer for the POC demo: shows both bundled tables exactly as stored.
function DbTable({ data }) {
  const wide = (c) => (c === 'product_name' ? 230 : c === 'ingredients_of_concern' ? 420 : 140);
  return (
    <ScrollView horizontal className="mt-3">
      <View>
        <View className="flex-row border-b-2 border-ink">
          {data.columns.map((c) => <Text key={c} style={{ width: wide(c) }} className="px-2 py-2 text-[11px] font-bold text-ink">{c}</Text>)}
        </View>
        {data.rows.map((r, i) => (
          <View key={i} className="flex-row border-b border-tint">
            {data.columns.map((c) => <Text key={c} style={{ width: wide(c) }} className="px-2 py-2 text-[12px] text-ink">{r[c] ?? ''}</Text>)}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export default function Settings() {
  const { user, setUser } = useSession();
  const [table, setTable] = useState('foreign');

  return (
    <Screen>
      <Header />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: 32 }}>
        <H className="mb-3">Settings</H>

        <Card>
          <H className="mb-1 text-[17px]">Your profile</H>
          <Row k="Name" v={user.name} />
          <Row k="Email" v={user.email} />
          <Row k="Country" v={user.country} />
          <Row k="Language" v={user.language} />
          <Row k="Allergen" v={user.allergen || 'None'} />
        </Card>

        <Card className="mt-4">
          <View className="flex-row items-center justify-between">
            <H className="text-[17px]">Your plan</H>
            <Pill>Standard</Pill>
          </View>
          <Body className="mt-2">You have the Standard plan: scans, search, explore and the database view.</Body>
        </Card>

        <Card className="mt-4">
          <H className="text-[17px]">Database (POC)</H>
          <Body className="mt-1">The two data tables bundled in the app, shown as stored.</Body>
          <View className="mt-3 flex-row">
            {[['foreign', 'Foreign ingredient DB'], ['nutrition', 'Nutrition data']].map(([id, label]) => (
              <Pressable key={id} onPress={() => setTable(id)}
                className={`mr-2 rounded-full border-2 px-3 py-1.5 ${table === id ? 'border-teal bg-tint' : 'border-ink bg-card'}`}>
                <Text className="text-[13px] font-bold text-ink">{label}</Text>
              </Pressable>
            ))}
          </View>
          <DbTable data={table === 'foreign' ? getForeignDb() : getNutritionDb()} />
        </Card>

        <Btn title="Sign out" variant="secondary" onPress={() => setUser(null)} className="mt-5" />
      </ScrollView>
    </Screen>
  );
}
