import React, { useRef, useState } from 'react';
import { View, Text, Pressable, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Icon, H, Body } from '../components/ui';
import ProductPicker from '../components/ProductPicker';
import { scanMode, scanProduct, scanImages } from '../services/scanner';
import { useSession } from '../session';
import { useNav } from '../nav';

const MAX_SHOTS = 3; // qwen/qwen3.8-27b on Groq accepts at most 3 images per request

// Resize to keep the upload small, then base64-encode for the vision API.
async function toBase64(uri) {
  const ref = await ImageManipulator.manipulate(uri).resize({ width: 1280 }).renderAsync();
  const out = await ref.saveAsync({ base64: true, compress: 0.7, format: SaveFormat.JPEG });
  return { base64: out.base64, mediaType: 'image/jpeg' };
}

export default function Camera() {
  const { user } = useSession();
  const { pop, replace } = useNav();
  const [perm, request] = useCameraPermissions();
  const ref = useRef(null);
  const [shots, setShots] = useState([]);
  const [busy, setBusy] = useState(false);
  const [taking, setTaking] = useState(false);
  const [picker, setPicker] = useState(null); // 'sample' | 'choose' | null
  const demo = scanMode() === 'demo';

  const showResult = (slug) => {
    try { replace('result', { result: scanProduct(slug, user) }); }
    catch (e) { Alert.alert('Could not open result', e.message); }
  };

  const onPick = (slug) => { setPicker(null); showResult(slug); };

  const samples = (
    <ProductPicker
      visible={!!picker}
      title={picker === 'sample' ? 'Sample scan' : 'Which product is this?'}
      subtitle={picker === 'sample'
        ? 'Demo Mode: pick a product image to scan.'
        : 'Demo Mode cannot recognise a photo by itself. Pick the product you photographed.'}
      onPick={onPick}
      onClose={() => setPicker(null)}
    />
  );

  if (!perm) return <View className="flex-1 bg-paper" />;

  if (!perm.granted) {
    return (
      <SafeAreaView className="flex-1 bg-paper px-6">
        <View className="flex-1 items-center justify-center">
          <Icon name="camera" size={44} />
          <H className="mt-4 text-center">Allow camera access</H>
          <Body className="mb-6 mt-2 text-center">FindWise needs the camera to read ingredient lists.</Body>
          <Btn title="Allow camera" onPress={request} className="w-full" />
          <Btn title="Use a sample image" variant="secondary" onPress={() => setPicker('sample')} className="mt-3 w-full" />
          <Btn title="Not now" variant="secondary" onPress={pop} className="mt-3 w-full" />
        </View>
        {samples}
      </SafeAreaView>
    );
  }

  const capture = async () => {
    if (taking || shots.length >= MAX_SHOTS) return;
    setTaking(true);
    try {
      const p = await ref.current?.takePictureAsync({ quality: 0.5 });
      if (p?.uri) setShots((s) => [...s, { uri: p.uri }]);
    } catch (e) {
      Alert.alert('Could not take photo', 'Try again.');
    } finally { setTaking(false); }
  };

  const analyse = async () => {
    if (demo) return setPicker('choose');
    setBusy(true);
    try {
      const images = await Promise.all(shots.map((s) => toBase64(s.uri)));
      const result = await scanImages(images, user);
      replace('result', { result });
    } catch (e) {
      Alert.alert('Could not analyse', e.message);
      setBusy(false);
    }
  };

  return (
    <View className="flex-1 bg-black">
      <CameraView ref={ref} style={{ flex: 1 }} facing="back" />
      <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
        <View className="h-[46%] w-[82%] rounded-[22px] border-[3px] border-white/80" />
        <Text className="mt-3 rounded-full bg-black/55 px-3 py-1 text-[13px] text-white">Fit the ingredient list inside the frame</Text>
      </View>
      <SafeAreaView edges={['top']} className="absolute left-0 right-0 top-0 flex-row items-center justify-between px-4 pt-2">
        <Pressable onPress={pop} className="h-11 w-11 items-center justify-center rounded-full bg-white"><Icon name="close" /></Pressable>
        <View className="flex-row items-center">
          {demo ? (
            <Pressable onPress={() => setPicker('sample')} className="mr-2 rounded-full bg-sun px-3 py-1.5">
              <Text className="text-[12px] font-bold text-ink">Sample images</Text>
            </Pressable>
          ) : null}
          <Text className="rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-ink">{shots.length}/{MAX_SHOTS} photos</Text>
        </View>
      </SafeAreaView>
      <SafeAreaView edges={['bottom']} className="absolute bottom-0 left-0 right-0 bg-black/60 px-4 pb-3 pt-3">
        {demo ? <Text className="mb-2 text-center text-[12px] text-white/80">Demo Mode: no internet or API key needed</Text> : null}
        {shots.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
            {shots.map((s, i) => (
              <Pressable key={s.uri} onPress={() => setShots((arr) => arr.filter((_, k) => k !== i))} className="mr-2">
                <Image source={{ uri: s.uri }} className="h-16 w-16 rounded-[10px] border-2 border-white" />
                <View className="absolute -right-1 -top-1 h-5 w-5 items-center justify-center rounded-full bg-danger"><Text className="text-[11px] font-bold text-white">x</Text></View>
              </Pressable>
            ))}
          </ScrollView>
        )}
        <View className="flex-row items-center">
          <View className="flex-1 pr-3">
            <Btn title={shots.length ? `Analyse ${shots.length} photo${shots.length > 1 ? 's' : ''}` : 'Take a photo first'} onPress={analyse} disabled={!shots.length} />
          </View>
          <Pressable onPress={capture} disabled={taking || shots.length >= MAX_SHOTS}
            className={`h-[64px] w-[64px] items-center justify-center rounded-full border-4 border-white ${shots.length >= MAX_SHOTS ? 'opacity-40' : ''}`}>
            <View className="h-[46px] w-[46px] rounded-full bg-white" />
          </Pressable>
        </View>
      </SafeAreaView>
      {busy && (
        <View className="absolute inset-0 items-center justify-center bg-black/70">
          <ActivityIndicator size="large" color="#fff" />
          <Text className="mt-4 text-[16px] font-bold text-white">Reading the label...</Text>
          <Text className="mt-1 text-[13px] text-white/80">This takes a few seconds</Text>
        </View>
      )}
      {samples}
    </View>
  );
}
