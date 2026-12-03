import React, { useLayoutEffect, useMemo, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStore, useT } from '../../data/store';
import { RootStackParamList } from '../../application/navigation/routes';
import { Btn, C, Card, Empty, Field, HeaderBtn, Pill, Pills, Row, Screen, Small, Title } from '../../shared/ui/components';
import { fmtDate, inr, num, uid } from '../../shared/format';
import { customerBalances } from '../../domain/analytics';
import { openWhatsApp, reminderMessage } from '../../integrations/whatsapp';

export default function CustomerDetailScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'CustomerDetail'>) {
  const { state, dispatch } = useStore();
  const t = useT();
  const id = route.params.id;
  const bal = useMemo(() => customerBalances(state).find((c) => c.customer.id === id), [state, id]);
  const [mode, setMode] = useState<'credit' | 'payment' | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  useLayoutEffect(() => {
    if (bal) navigation.setOptions({ title: bal.customer.name, headerRight: () => <HeaderBtn label="Edit" onPress={() => navigation.navigate('CustomerForm', { id })} /> });
  }, [bal?.customer.name]);

  const entries = useMemo(() => state.khata.filter((k) => k.customerId === id).sort((a, b) => b.date.localeCompare(a.date)), [state.khata, id]);
  const buys = useMemo(() => {
    const m = new Map<string, number>();
    state.bills.filter((b) => b.customerId === id).forEach((b) => b.items.forEach((i) => m.set(i.name, (m.get(i.name) ?? 0) + i.qty)));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [state.bills, id]);

  if (!bal) return <Empty text="—" />;
  const c = bal.customer;

  const submit = () => {
    if (!mode || num(amount) <= 0) return;
    dispatch({ type: 'addKhata', entry: { id: uid(), customerId: id, date: new Date().toISOString(), type: mode, amount: num(amount), note: note.trim() || undefined } });
    setMode(null);
    setAmount('');
    setNote('');
  };

  return (
    <Screen>
      <Small>{t('balance')}</Small>
      <Text style={{ fontSize: 34, fontWeight: '800', color: bal.balance > 0 ? C.danger : C.success }}>{inr(bal.balance)}</Text>
      {bal.balance > 0 && <Small style={{ marginBottom: 10 }}>{t('daysPending', { n: bal.oldestDays })}</Small>}
      <View style={{ flexDirection: 'row', gap: 8, marginVertical: 10, flexWrap: 'wrap' }}>
        <Btn small title={t('giveUdhar')} onPress={() => setMode('credit')} />
        <Btn small kind="green" title={t('receivePayment')} onPress={() => setMode('payment')} />
        {c.phone ? <Btn small kind="ghost" title={t('remind')} onPress={() => { openWhatsApp(c.phone, reminderMessage(state, c, bal.balance)); dispatch({ type: 'markReminded', customerId: id, date: new Date().toISOString() }); }} /> : null}
        {c.phone ? <Btn small kind="ghost" title={t('call')} onPress={() => Linking.openURL('tel:' + c.phone)} /> : null}
      </View>

      {mode && (
        <Card>
          <Title>{t(mode === 'credit' ? 'giveUdhar' : 'receivePayment')}</Title>
          <Field label={t('amount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" autoFocus />
          {mode === 'payment' && (
            <Pills>
              {['Cash', 'UPI'].map((m) => (
                <Pill key={m} label={m} on={note === m} onPress={() => setNote(m)} />
              ))}
            </Pills>
          )}
          <Field label={t('note')} value={note} onChangeText={setNote} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn kind="ghost" title={t('cancel')} onPress={() => setMode(null)} />
            <Btn style={{ flex: 1 }} kind={mode === 'credit' ? 'primary' : 'green'} title={t('save')} onPress={submit} />
          </View>
        </Card>
      )}

      <Title>{t('ledger')}</Title>
      {entries.length === 0 && <Empty text="—" />}
      {entries.map((e) => (
        <Row
          key={e.id}
          left={e.type === 'credit' ? t('udhar') : t('receivePayment')}
          sub={`${fmtDate(e.date)}${e.note ? ' · ' + e.note : ''}`}
          right={(e.type === 'credit' ? '+' : '−') + inr(e.amount)}
          rightColor={e.type === 'credit' ? C.danger : C.success}
        />
      ))}

      {buys.length > 0 && (
        <>
          <Title>{t('recentBuys')}</Title>
          {buys.map(([name, q]) => (
            <Row key={name} left={name} right={'×' + q} />
          ))}
        </>
      )}
    </Screen>
  );
}
