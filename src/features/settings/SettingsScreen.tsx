import React, { useState } from 'react';
import { Alert, Share, View } from 'react-native';
import { usePersistenceStatus, useStore, useT } from '../../data/store';
import { Btn, Card, Field, Notice, Pill, Pills, Screen, Small, Title } from '../../shared/ui/components';
import { makeFreshState, makeSampleState } from '../../data/seed';
import { useAuth } from '../auth/AuthProvider';
import { ShopManager } from '../shops/ShopManager';

export default function SettingsScreen() {
  const { state, dispatch } = useStore();
  const t = useT();
  const { flush } = usePersistenceStatus();
  const { session, busy, signOut } = useAuth();
  const s = state.settings;
  const [shopName, setShopName] = useState(s.shopName);
  const [ownerPhone, setOwnerPhone] = useState(s.ownerPhone);
  const [gstin, setGstin] = useState(s.gstin);
  const [logoutError, setLogoutError] = useState<'shopSaveFailed' | 'signOutFailed' | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError(null);
    try {
      try {
        await flush();
      } catch {
        setLogoutError('shopSaveFailed');
        return;
      }
      await signOut();
    } catch {
      setLogoutError('signOutFailed');
    } finally {
      setLoggingOut(false);
    }
  }

  const save = () => dispatch({ type: 'updateSettings', patch: { shopName: shopName.trim() || s.shopName, ownerPhone: ownerPhone.trim(), gstin: gstin.trim().toUpperCase() } });

  const confirm = (fn: () => void) =>
    Alert.alert(t('settings'), t('confirmReset'), [
      { text: t('cancel'), style: 'cancel' },
      { text: 'OK', style: 'destructive', onPress: fn },
    ]);

  return (
    <Screen>
      <Card>
        <Title>{t('shopDetails')}</Title>
        <Field label={t('shopName')} value={shopName} onChangeText={setShopName} onBlur={save} />
        <Field label={t('ownerPhone')} value={ownerPhone} onChangeText={setOwnerPhone} onBlur={save} keyboardType="phone-pad" />
        <Field label={t('gstin')} value={gstin} onChangeText={setGstin} onBlur={save} autoCapitalize="characters" />
        <View style={{ gap: 8 }}>
          <Btn title={t('save')} onPress={save} />
          <ShopManager />
        </View>
      </Card>

      <Card>
        <Title>{t('language')}</Title>
        <Pills>
          <Pill label="English" on={s.lang === 'en'} onPress={() => dispatch({ type: 'updateSettings', patch: { lang: 'en' } })} />
          <Pill label="हिन्दी" on={s.lang === 'hi'} onPress={() => dispatch({ type: 'updateSettings', patch: { lang: 'hi' } })} />
        </Pills>
      </Card>

      <Card style={{ gap: 8 }}>
        <Title>{t('shopData')}</Title>
        <Btn kind="ghost" title={t('exportData')} onPress={() => Share.share({ title: 'Dukan Hisab data', message: JSON.stringify(state) })} />
        <Btn kind="ghost" title={t('startFresh')} onPress={() => confirm(() => dispatch({ type: 'replace', state: makeFreshState(state) }))} />
        <Btn kind="danger" title={t('loadSample')} onPress={() => confirm(() => {
          const sample = makeSampleState();
          dispatch({ type: 'replace', state: { ...sample, settings: { ...s, nextBillNo: sample.settings.nextBillNo } } });
        })} />
      </Card>
      <Card style={{ gap: 8 }}>
        <Title>{t('account')}</Title>
        <Small>{session?.email}</Small>
        {logoutError && <Notice tone="r">{t(logoutError)}</Notice>}
        <Btn kind="ghost" title={t(loggingOut || busy ? 'signingOut' : 'signOut')} disabled={loggingOut || busy} onPress={logout} />
      </Card>
    </Screen>
  );
}
