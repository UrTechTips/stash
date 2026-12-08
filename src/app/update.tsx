import { Button } from '@/components';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useUpdate } from '../app-state/UpdateProvider';
import { downloadAndInstallUpdate } from '../services/updater';
import { useTheme } from '../theme/ThemeProvider';

type Phase = 'idle' | 'downloading' | 'installing' | 'error';

export default function UpdateScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { update, status, check } = useUpdate();
  const [phase, setPhase] = useState<Phase>('idle');
  const [percent, setPercent] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'idle') check();
  }, []);

  const start = async () => {
    if (!update) return;
    setPhase('downloading');
    setPercent(0);
    setError(null);
    try {
      await downloadAndInstallUpdate(update, (p) => {
        if (p.totalBytesExpectedToWrite > 0) {
          setPercent(Math.floor((p.totalBytesWritten / p.totalBytesExpectedToWrite) * 100));
        }
      });
      setPhase('installing');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
      setPhase('error');
    }
  };

  const busy = phase === 'downloading';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 24, justifyContent: 'center', gap: 16 }}>
      {status === 'checking' && <ActivityIndicator />}

      {status === 'up-to-date' && <Text style={{color: colors.textPrimary, ...styles.headline}}>You're on the latest version.</Text>}

      {status === 'error' && <Text style={{ color: colors.textPrimary, ...styles.headline }}>Couldn't check for updates. Check your connection and try again.</Text>}

      {status === 'available' && update && (
        <>
          <Text style={{ color: colors.textPrimary, ...styles.headline }}>Version {update.version} is available</Text>
          {phase === 'installing' && (
            <Text style={{ color: colors.textSecondary }}>
              Opening the installer. If Android asks, allow installs from Stash, then come back and tap Install again.
            </Text>
          )}
          {phase === 'error' && <Text style={{ color: colors.stopText }}>{error}</Text>}

          {/* <Pressable onPress={start} disabled={busy} style={{ opacity: busy ? 0.5 : 1 }}>
            <Text style={{ color: colors.textPrimary }}>{phase === 'error' ? 'Retry' : phase === 'installing' ? 'Install again' : 'Download & install'}</Text>
          </Pressable> */}
          <Button label={busy ? `Downloading ${percent}%` : phase === 'error' ? 'Retry' : phase === 'installing' ? 'Install again' : 'Download & install'} onPress={start} disabled={busy} progress={busy ? percent / 100 : undefined} />
        </>
      )}

      {(status === 'up-to-date' || status === 'error') && (
        <Pressable onPress={check}><Text>Check again</Text></Pressable>
      )}

      {!busy && (
        <Pressable onPress={() => router.back()}><Text>Close</Text></Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headline: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  }
})