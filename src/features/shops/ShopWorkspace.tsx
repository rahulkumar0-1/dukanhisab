import React, { createContext, useContext, useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { mockShopApi } from '../../data/api/mockShopApi';
import { StoreProvider, useT } from '../../data/store';
import { Btn, C, Notice } from '../../shared/ui/components';

interface ActiveShop {
  email: string;
  shopId: string;
  setShopId: (id: string) => void;
}

const ActiveShopContext = createContext<ActiveShop | null>(null);

export function ShopWorkspace({ email, children }: { email: string; children: React.ReactNode }) {
  const t = useT();
  const [shopId, setShopId] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    mockShopApi.openAccount(email).then((directory) => {
      if (current) setShopId(directory.activeShopId);
    }).catch(() => {
      if (current) setLoadFailed(true);
    });
    return () => { current = false; };
  }, [email, attempt]);

  if (loadFailed) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: C.background }}>
        <Notice tone="r">{t('shopsLoadFailed')}</Notice>
        <Btn title={t('retry')} onPress={() => {
          setLoadFailed(false);
          setAttempt((value) => value + 1);
        }} />
      </SafeAreaView>
    );
  }

  if (!shopId) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', backgroundColor: C.background }}>
        <ActivityIndicator color={C.primary} size="large" />
      </SafeAreaView>
    );
  }

  return (
    <ActiveShopContext.Provider value={{ email, shopId, setShopId }}>
      <StoreProvider key={shopId} email={email} shopId={shopId}>
        {children}
      </StoreProvider>
    </ActiveShopContext.Provider>
  );
}

export function useActiveShop() {
  const shop = useContext(ActiveShopContext);
  if (!shop) throw new Error('useActiveShop must be used inside ShopWorkspace');
  return shop;
}
