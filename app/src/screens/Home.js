import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Screen, Header, Pill, ArtScan, Btn, Card, H, Body } from '../components/ui';
import { useSession } from '../session';
import { useNav } from '../nav';

// "Camera" tab landing screen
export default function Home() {
  const { user } = useSession();
  const { push } = useNav();
  return (
    <Screen>
      <Header right={<Pill>Standard</Pill>} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8 }}>
        <H>Hi {user.name.split(' ')[0]}</H>
        <Body className="mb-4 mt-1">Photograph a product and its ingredient list. We check it for you.</Body>
        <ArtScan />
        <Btn title="Scan ingredients" onPress={() => push('camera')} className="mt-5" />
        <Card className="mt-5">
          <H className="text-[17px]">Is it safe for me?</H>
          <Body className="mt-1">
            {user.allergen
              ? `Each scan is checked against your allergen: ${user.allergen}. You also see any ingredient restricted under German food standards.`
              : 'You did not set an allergen, so each scan only reports ingredients restricted under German food standards.'}
          </Body>
        </Card>
      </ScrollView>
    </Screen>
  );
}
