import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { base } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [ok, err] = useFonts({
    Overpass_600SemiBold: require('../assets/fonts/Overpass_600SemiBold.ttf'),
    Overpass_800ExtraBold: require('../assets/fonts/Overpass_800ExtraBold.ttf'),
    OverpassMono_600SemiBold: require('../assets/fonts/OverpassMono_600SemiBold.ttf'),
    SourceSerif4_600SemiBold_Italic: require('../assets/fonts/SourceSerif4_600SemiBold_Italic.ttf'),
  });
  const dark = useColorScheme() === 'dark';
  useEffect(() => { if (ok || err) SplashScreen.hideAsync().catch(() => {}); }, [ok, err]);
  if (!ok && !err) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: base[dark ? 'dark' : 'light'].paper } }} />
    </GestureHandlerRootView>
  );
}
