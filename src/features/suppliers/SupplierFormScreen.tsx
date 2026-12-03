import React, { useState } from 'react';
import { Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStore, useT } from '../../data/store';
import { RootStackParamList } from '../../application/navigation/routes';
import { Btn, Field, Screen } from '../../shared/ui/components';
import { num, uid } from '../../shared/format';

export default function SupplierFormScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'SupplierForm'>) {
  const { state, dispatch } = useStore();
  const t = useT();
  const existing = state.suppliers.find((s) => s.id === route.params?.id);
  const [name, setName] = useState(existing?.name ?? '');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [lead, setLead] = useState(String(existing?.leadDays ?? 2));

  const save = () => {
    if (!name.trim()) {
      Alert.alert(t('addSupplier'), t('name'));
      return;
    }
    dispatch({ type: 'saveSupplier', supplier: { id: existing?.id ?? uid(), name: name.trim(), phone: phone.trim(), leadDays: Math.max(0, Math.round(num(lead))) } });
    navigation.goBack();
  };

  return (
    <Screen footer={<Btn title={t('save')} kind="green" onPress={save} />}>
      <Field label={t('name')} value={name} onChangeText={setName} autoFocus={!existing} />
      <Field label={t('phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label={t('leadDays')} value={lead} onChangeText={setLead} keyboardType="number-pad" />
    </Screen>
  );
}
