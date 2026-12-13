import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { unlock } from '../platform/lock';
import { useTheme } from '../theme/ThemeProvider';
import { typography } from '../theme/typography';
import { Button } from './forms';

export function LockGate({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const { colors } = useTheme();
  const [locked, setLocked] = useState(enabled);
  const [appState, setAppState] = useState(AppState.currentState);
  const prompting = useRef(false);
  const autoPrompted = useRef(false);

  const tryUnlock = useCallback(async () => {
    if (prompting.current) return;
    prompting.current = true;
    try {
      if (await unlock()) setLocked(false);
    } finally {
      prompting.current = false;
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const sub = AppState.addEventListener('change', (state) => {
      setAppState(state);
      if (state === 'background' && !prompting.current) {
        setLocked(true);
        autoPrompted.current = false;
      }
    });
    return () => sub.remove();
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !locked || appState !== 'active' || autoPrompted.current) return;
    autoPrompted.current = true;
    tryUnlock();
  }, [enabled, locked, appState, tryUnlock]);

  if (!enabled || !locked) return <>{children}</>;
  return (
    <View style={[styles.wrap, { backgroundColor: colors.background }]}>
      <Text style={[typography.headlineLarge, { color: colors.textPrimary }]}>Stash is locked</Text>
      <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
        Unlock with your fingerprint, face or phone PIN to see your money.
      </Text>
      <Button label="Unlock" onPress={tryUnlock} style={{ alignSelf: 'stretch', marginTop: 12 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 8 },
});