import React, { useState } from 'react';
import { Alert, Share, View } from 'react-native';
import { useStore, useT } from '../../data/store';
import { Btn, C, Card, Field, Pill, Pills, Screen, Small, Title } from '../../shared/ui/components';
import { makeFreshState, makeSampleState } from '../../data/seed';

export default function SettingsScreen() {
  const { state, dispatch } = useStore();
  const t = useT();
  const s = state.settings;
  const [shopName, setShopName] = useState(s.shopName);
  const [ownerPhone, setOwnerPhone] = useState(s.ownerPhone);
  const [gstin, setGstin] = useState(s.gstin);

  const save = () => dispatch({ type: 'updateSettings', patch: { shopName: shopName.trim() || s.shopName, ownerPhone: ownerPhone.trim(), gstin: gstin.trim().toUpperCase() } });

  const confirm = (fn: () => void) =>
    Alert.alert(t('settings'), t('confirmReset'), [
      { text: t('cancel'), style: 'cancel' },
      { text: 'OK', style: 'destructive', onPress: fn },
    ]);

  return (
    <Screen>
      <Title>{t('language')}</Title>
      <Pills>
        <Pill label="English" on={s.lang === 'en'} color={C.red} onPress={() => dispatch({ type: 'updateSettings', patch: { lang: 'en' } })} />
        <Pill label="हिन्दी" on={s.lang === 'hi'} color={C.red} onPress={() => dispatch({ type: 'updateSettings', patch: { lang: 'hi' } })} />
      </Pills>

      <Card>
        <Field label={t('shopName')} value={shopName} onChangeText={setShopName} onBlur={save} />
        <Field label={t('ownerPhone')} value={ownerPhone} onChangeText={setOwnerPhone} onBlur={save} keyboardType="phone-pad" />
        <Field label={t('gstin')} value={gstin} onChangeText={setGstin} onBlur={save} autoCapitalize="characters" />
        <Btn title={t('save')} kind="green" onPress={save} />
      </Card>

      <View style={{ gap: 10 }}>
        <Btn kind="ghost" title={t('exportData')} onPress={() => Share.share({ title: 'Munim data', message: JSON.stringify(state) })} />
        <Btn kind="ghost" title={t('startFresh')} onPress={() => confirm(() => dispatch({ type: 'replace', state: makeFreshState(state) }))} />
        <Btn kind="danger" title={t('loadSample')} onPress={() => confirm(() => dispatch({ type: 'replace', state: { ...makeSampleState(), settings: { ...makeSampleState().settings, lang: s.lang } } }))} />
      </View>
      <Small style={{ marginTop: 16 }}>
        Your shop's data stays on this phone. Nothing is uploaded or shared unless you send it yourself. Use "Export all data" to keep a backup.
      </Small>
    </Screen>
  );
}
