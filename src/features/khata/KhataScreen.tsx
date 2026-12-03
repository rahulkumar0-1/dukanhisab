import React, { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useStore, useT } from '../../data/store';
import { useNav } from '../../application/navigation/routes';
import { Btn, C, Empty, Pill, Pills, Row, Screen, Small, st } from '../../shared/ui/components';
import { daysAgo, inr } from '../../shared/format';
import { CustomerBalance, customerBalances } from '../../domain/analytics';
import { openWhatsApp, reminderMessage } from '../../integrations/whatsapp';

export default function KhataScreen() {
  const { state, dispatch } = useStore();
  const t = useT();
  const nav = useNav();
  const [q, setQ] = useState('');
  const [onlyDue, setOnlyDue] = useState(true);

  const all = useMemo(() => customerBalances(state), [state]);
  const owed = all.filter((c) => c.balance > 0);
  const list = all.filter((c) => (!onlyDue || c.balance > 0) && (!q || c.customer.name.toLowerCase().includes(q.toLowerCase()) || c.customer.phone.includes(q)));
  // Due for a reminder: owes money and wasn't reminded in the last 3 days.
  const withPhone = owed.filter((c) => c.customer.phone);
  const queue = withPhone.filter((c) => (!c.customer.lastReminded || daysAgo(c.customer.lastReminded) >= 3));

  const remind = (c: CustomerBalance) => {
    openWhatsApp(c.customer.phone, reminderMessage(state, c.customer, c.balance));
    dispatch({ type: 'markReminded', customerId: c.customer.id, date: new Date().toISOString() });
  };

  return (
    <Screen
      footer={
        queue.length > 0 ? <Btn kind="green" title={t('remindNext', { i: withPhone.length - queue.length + 1, n: withPhone.length })} onPress={() => remind(queue[0])} /> : undefined
      }
    >
      <Small style={{ marginBottom: 12, fontSize: 17 }} color={C.ink}>{t('owe', { n: owed.length, amt: inr(owed.reduce((x, c) => x + c.balance, 0)) })}</Small>
      <TextInput value={q} onChangeText={setQ} placeholder={t('name') + ' / ' + t('phone')} placeholderTextColor="#a8999b" style={[st.input, { marginBottom: 10 }]} />
      <Pills>
        <Pill label={t('udharDue')} on={onlyDue} color={C.red} onPress={() => setOnlyDue(true)} />
        <Pill label={t('all')} on={!onlyDue} color={C.red} onPress={() => setOnlyDue(false)} />
      </Pills>
      {list.length === 0 && <Empty text="—" />}
      {list.map((c) => (
        <Row
          key={c.customer.id}
          left={c.customer.name}
          sub={
            c.balance > 0
              ? t('daysPending', { n: c.oldestDays }) + (c.customer.lastReminded ? ' · ' + t('reminded', { when: daysAgo(c.customer.lastReminded) === 0 ? t('today') : daysAgo(c.customer.lastReminded) + 'd' }) : '')
              : t('settled')
          }
          right={c.balance > 0 ? inr(c.balance) : '—'}
          rightColor={c.oldestDays > 14 ? C.red : undefined}
          onPress={() => nav.navigate('CustomerDetail', { id: c.customer.id })}
        >
          {c.balance > 0 && c.customer.phone ? (
            <View style={{ flexDirection: 'row', marginTop: 6 }}>
              <Btn small kind="ghost" title={t('remind')} onPress={() => remind(c)} />
            </View>
          ) : null}
        </Row>
      ))}
    </Screen>
  );
}
