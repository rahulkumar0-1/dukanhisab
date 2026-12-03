import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { mockShopApi, type ShopSummary } from '../../data/api/mockShopApi';
import { usePersistenceStatus, useStore, useT } from '../../data/store';
import { Btn, C, Card, Field, Notice, Row, Screen, Title } from '../../shared/ui/components';
import { useActiveShop } from './ShopWorkspace';

export function ShopManager() {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Btn kind="ghost" title={t('manageShops')} onPress={() => setOpen(true)} />
      {open && <ShopPicker close={() => setOpen(false)} />}
    </>
  );
}

function ShopPicker({ close }: { close: () => void }) {
  const { email, shopId, setShopId } = useActiveShop();
  const { state } = useStore();
  const { flush } = usePersistenceStatus();
  const t = useT();
  const [shops, setShops] = useState<ShopSummary[] | null>(null);
  const [name, setName] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [listFailed, setListFailed] = useState(false);
  const [error, setError] = useState<'shopSaveFailed' | 'shopSwitchFailed' | 'shopCreateFailed' | null>(null);
  const updating = useRef(false);

  useEffect(() => {
    let current = true;
    mockShopApi.listShops(email).then((list) => {
      if (current) setShops(list);
    }).catch(() => {
      if (current) setListFailed(true);
    });
    return () => { current = false; };
  }, [email, attempt]);

  async function changeShop(nextId?: string) {
    if (updating.current) return;
    updating.current = true;
    setBusy(true);
    setError(null);
    try {
      try {
        await flush();
      } catch {
        setError('shopSaveFailed');
        return;
      }

      if (nextId) await mockShopApi.selectShop(email, nextId);
      const activeId = nextId ?? await mockShopApi.createShop(email, name, state.settings.lang);
      close();
      setShopId(activeId);
    } catch {
      setError(nextId ? 'shopSwitchFailed' : 'shopCreateFailed');
    } finally {
      updating.current = false;
      setBusy(false);
    }
  }

  function closeWhenIdle() {
    if (!updating.current) close();
  }

  return (
    <Modal animationType="slide" onRequestClose={closeWhenIdle}>
      <SafeAreaView style={{ flex: 1, backgroundColor: C.background }}>
        <Screen>
          <Title>{t('manageShops')}</Title>
          {listFailed ? (
            <View style={{ gap: 8 }}>
              <Notice tone="r">{t('shopsLoadFailed')}</Notice>
              <Btn title={t('retry')} onPress={() => {
                setListFailed(false);
                setAttempt((value) => value + 1);
              }} />
            </View>
          ) : shops ? (
            <Card>
              {shops.map((shop) => (
                <Row
                  key={shop.id}
                  left={shop.id === shopId && state.settings.shopName ? state.settings.shopName : shop.name ?? t('shopUnavailable')}
                  right={shop.id === shopId ? t('activeShop') : undefined}
                  onPress={!busy && shop.id !== shopId && shop.name !== null ? () => changeShop(shop.id) : undefined}
                />
              ))}
            </Card>
          ) : <ActivityIndicator color={C.primary} />}
          <Card>
            <Field label={t('shopName')} accessibilityLabel={t('shopName')} value={name} onChangeText={setName} editable={!busy} />
            <Btn title={t('addShop')} disabled={busy || !shops || !name.trim()} onPress={() => changeShop()} />
          </Card>
          {error && <Notice tone="r">{t(error)}</Notice>}
          <Btn kind="ghost" title={t('done')} disabled={busy} onPress={closeWhenIdle} />
        </Screen>
      </SafeAreaView>
    </Modal>
  );
}
