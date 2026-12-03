import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider, usePersistenceStatus, useT } from '../data/store';
import { RootNavigator } from './navigation/RootNavigator';
import { linking } from './navigation/linking';
import { Btn, C, Notice } from '../shared/ui/components';

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: C.red, background: C.bg } };

function Root() {
  const { loadStatus, saveFailed, retryLoad, retrySave } = usePersistenceStatus();
  const t = useT();
  if (loadStatus === 'error') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: C.bg }}>
        <Notice tone="r">{t('shopLoadFailed')}</Notice>
        <Btn title={t('retry')} onPress={retryLoad} />
      </View>
    );
  }
  if (loadStatus === 'loading')
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.red }}>
        <ActivityIndicator color="#fff" size="large" />
      </View>
    );
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <NavigationContainer theme={theme} linking={linking}>
        <RootNavigator />
      </NavigationContainer>
      {saveFailed && (
        <SafeAreaView edges={['bottom']} style={{ backgroundColor: C.bg, padding: 12 }}>
          <Notice tone="r" onPress={retrySave}>{t('shopSaveFailed')}</Notice>
        </SafeAreaView>
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
