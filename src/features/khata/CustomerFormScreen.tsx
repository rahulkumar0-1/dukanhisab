import React, { useState } from 'react';
import { Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStore, useT } from '../../data/store';
import { RootStackParamList } from '../../application/navigation/routes';
import { Btn, Field, Screen } from '../../shared/ui/components';
import { num, uid } from '../../shared/format';

export default function CustomerFormScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'CustomerForm'>) {
  const { state, dispatch } = useStore();
  const t = useT();
  const existing = state.customers.find((c) => c.id === route.params?.id);
  const [name, setName] = useState(existing?.name ?? '');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [opening, setOpening] = useState('');

  const save = () => {
    if (!name.trim()) {
      Alert.alert(t('addCustomer'), t('name'));
      return;
    }
    const id = existing?.id ?? uid();
    dispatch({ type: 'saveCustomer', customer: { ...existing, id, name: name.trim(), phone: phone.trim() } });
    if (!existing && num(opening) > 0)
      dispatch({ type: 'addKhata', entry: { id: uid(), customerId: id, date: new Date().toISOString(), type: 'credit', amount: num(opening), note: 'From paper khata' } });
    navigation.goBack();
  };

  return (
    <Screen footer={<Btn title={t('save')} kind="green" onPress={save} />}>
      <Field label={t('name')} value={name} onChangeText={setName} autoFocus={!existing} />
      <Field label={t('phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      {!existing && <Field label="Udhar already owed from the old notebook (₹)" value={opening} onChangeText={setOpening} keyboardType="decimal-pad" placeholder="0" />}
    </Screen>
  );
}
