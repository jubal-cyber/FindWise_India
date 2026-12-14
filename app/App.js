import './global.css';
import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from './src/session';
import { NavProvider, useNav } from './src/nav';
import { BottomNav } from './src/components/ui';
import Registration from './src/screens/Registration';
import Home from './src/screens/Home';
import Search from './src/screens/Search';
import Explore from './src/screens/Explore';
import Cuisine from './src/screens/Cuisine';
import Settings from './src/screens/Settings';
import Camera from './src/screens/Camera';
import Result from './src/screens/Result';
import ProductDetail from './src/screens/ProductDetail';

const TAB_SCREENS = { home: Home, search: Search, explore: Explore, cuisine: Cuisine, settings: Settings };
const STACK_SCREENS = { camera: Camera, result: Result, product: ProductDetail };

function Shell() {
  const { tab, stack, goTab } = useNav();
  const top = stack[stack.length - 1];
  const Current = top ? STACK_SCREENS[top.name] : TAB_SCREENS[tab];
  return (
    <View className="flex-1 bg-paper">
      <View className="flex-1"><Current params={top?.params} /></View>
      {top?.name === 'camera' ? null : <BottomNav active={tab} onSelect={goTab} />}
    </View>
  );
}

function Root() {
  const { user, ready } = useSession();
  if (!ready) return <View className="flex-1 items-center justify-center bg-paper"><ActivityIndicator /></View>;
  if (!user) return <Registration />;
  // key resets navigation when a different user signs in
  return <NavProvider key={user.id}><Shell /></NavProvider>;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SessionProvider><Root /></SessionProvider>
    </SafeAreaProvider>
  );
}
