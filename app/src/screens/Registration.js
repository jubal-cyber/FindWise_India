import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Screen, Header, ArtBowl, Field, Select, Btn, H, Body } from '../components/ui';
import { LANGUAGES, COUNTRIES, ALLERGENS } from '../theme';
import { useSession } from '../session';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Registration() {
  const { setUser } = useSession();
  const [language, setLanguage] = useState('English');
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [email, setEmail] = useState('');
  const [allergen, setAllergen] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!name.trim()) return Alert.alert('Name needed', 'Enter your name.');
    if (!country) return Alert.alert('Country needed', 'Select your country.');
    if (!EMAIL_RE.test(email.trim())) return Alert.alert('Check your email', 'Enter a valid email address.');
    setBusy(true);
    try {
      await setUser({
        id: `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
        email: email.trim().toLowerCase(),
        name: name.trim(),
        country,
        language,
        allergen: allergen || null,
        tier: 'standard',
      });
    } catch (e) {
      Alert.alert('Could not save', e.message);
    } finally { setBusy(false); }
  };

  return (
    <Screen>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Header />
          <View className="mt-2"><ArtBowl /></View>
          <H className="mt-5">Eat with confidence</H>
          <Body className="mb-5 mt-1">Tell us a little about you. We use it to check packaged food against your allergen.</Body>
          <Select label="Language" value={language} options={LANGUAGES} onChange={setLanguage} />
          <Field label="Name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
          <Select label="Country" value={country} options={COUNTRIES} onChange={setCountry} placeholder="Select country" />
          <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@gmail.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
          <Select label="Any specific allergen?" optional value={allergen} options={ALLERGENS} onChange={setAllergen} placeholder="None" />
          <Btn title="Get started" onPress={submit} loading={busy} className="mt-2" />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
