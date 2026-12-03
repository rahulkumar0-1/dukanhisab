import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { usePersistenceStatus, useT } from '../data/store';
import { AuthProvider, useAuth } from '../features/auth/AuthProvider';
import SignInScreen from '../features/auth/SignInScreen';
import { ShopWorkspace } from '../features/shops/ShopWorkspace';
import { ShopManager } from '../features/shops/ShopManager';
import { RootNavigator } from './navigation/RootNavigator';
import { linking } from './navigation/linking';
import { Btn, C, Notice } from '../shared/ui/components';

const theme = {
  ...DefaultTheme,
  colors: {
    primary: C.primary,
    background: C.background,
    card: C.surface,
    text: C.text,
    border: C.border,
    notification: C.danger,
  },
};

function LoadingScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.background }}>
      <ActivityIndicator color={C.primary} size="large" />
    </View>
  );
}

function AuthGate() {
  const { session, restoreStatus, retryRestore } = useAuth();
  const t = useT();

  if (restoreStatus === 'loading') return <LoadingScreen />;
  if (restoreStatus === 'error') {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: C.background }}>
        <Notice tone="r">{t('sessionLoadFailed')}</Notice>
        <Btn title={t('retry')} onPress={retryRestore} />
      </SafeAreaView>
    );
  }

  return session ? (
    <ShopWorkspace key={session.email} email={session.email}>
      <Root />
    </ShopWorkspace>
  ) : <SignInScreen />;
}

function Root() {
  const { loadStatus, saveFailed, retryLoad, retrySave } = usePersistenceStatus();
  const t = useT();
  if (loadStatus === 'error') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: C.background }}>
        <Notice tone="r">{t('shopLoadFailed')}</Notice>
        <Btn title={t('retry')} onPress={retryLoad} />
        <ShopManager />
      </View>
    );
  }
  if (loadStatus === 'loading') return <LoadingScreen />;
  return (
    <View style={{ flex: 1 }}>
      <NavigationContainer theme={theme} linking={linking}>
        <RootNavigator />
      </NavigationContainer>
      {saveFailed && (
        <SafeAreaView edges={['bottom']} style={{ backgroundColor: C.background, padding: 12 }}>
          <Notice tone="r" onPress={retrySave}>{t('shopSaveFailed')}</Notice>
        </SafeAreaView>
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <AuthGate />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
