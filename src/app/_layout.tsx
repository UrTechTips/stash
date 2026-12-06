import { UpdateProvider } from '@/app-state/UpdateProvider';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { AppProvider, useQuery } from '../app-state/AppProvider';
import { useReminderSync } from '../app-state/useReminderSync';
import { LockGate } from '../components/LockGate';
import { loadSettings } from '../db/settings';
import { setupNotifications } from '../platform/notifications';
import { needsOnboarding } from '../services/bootstrap';
import { ThemeProvider, useTheme } from '../theme/ThemeProvider';

SplashScreen.preventAutoHideAsync();
setupNotifications();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_600SemiBold,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  console.log('[boot] fonts', { fontsLoaded, fontError });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);
  if (!fontsLoaded) return null;

  return (
    <ThemeProvider>
      <AppProvider>
        <ThemedApp />
      </AppProvider>
    </ThemeProvider>
  );
}

function ThemedApp() {
  const { data: settings } = useQuery((db) => loadSettings(db));
  console.log('[boot] settings', settings);

  if (!settings) return null;

  return (
    <ThemeProvider scheme={settings.theme} palette={settings.palette}>
      <UpdateProvider autoCheck={settings.automaticUpdates}>
        <LockGate enabled={settings.appLock}>
          <Shell />
        </LockGate>
      </UpdateProvider>
    </ThemeProvider>
  );
}

function Shell() {
  const { colors, isDark } = useTheme();
  const { data: needsSetup } = useQuery((db) => needsOnboarding(db));
  console.log('[boot] needsSetup', needsSetup);
  useReminderSync();
  if (needsSetup === undefined) return <Debug label="checking onboarding" />;

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={needsSetup}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={!needsSetup}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="transaction/[id]" />
          <Stack.Screen name="account/[id]" />
          <Stack.Screen name="goal/[id]" />
          <Stack.Screen name="goal/edit" />
          <Stack.Screen name="insights" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="recurring" />
          <Stack.Screen name="recurring-edit" />
          <Stack.Screen name="categories" />
          <Stack.Screen name="category-edit" />
          <Stack.Screen name="update" options={{ presentation: 'modal', gestureEnabled: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export function Debug({ label }: { label: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#000' }}>{label}</Text>
    </View>
  );
}