import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useStore, useT } from '../../data/store';
import { useNav } from '../../application/navigation/routes';
import { Btn, C, Empty, Row, Screen, Small } from '../../shared/ui/components';
import { fmtDate, inr } from '../../shared/format';
import { supplierDues } from '../../domain/analytics';

export default function SuppliersScreen() {
  const { state } = useStore();
  const t = useT();
  const nav = useNav();
  const dues = useMemo(() => supplierDues(state), [state]);
  const total = dues.reduce((x, d) => x + d.due, 0);

  return (
    <Screen>
      <Small style={{ fontSize: 17, marginBottom: 12 }} color={C.text}>
        {t('payable')}: {inr(total)}
      </Small>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
        <Btn small title={'+ ' + t('addSupplier')} onPress={() => nav.navigate('SupplierForm')} />
        <Btn small kind="ghost" title={t('purchase')} onPress={() => nav.navigate('PurchaseForm')} />
        <Btn small kind="ghost" title={t('orderList')} onPress={() => nav.navigate('OrderList')} />
      </View>
      {dues.length === 0 && <Empty text="—" />}
      {dues.map((d) => (
        <Row
          key={d.supplier.id}
          left={d.supplier.name}
          sub={d.due > 0 && d.nextDueDate ? t('nextDue', { date: fmtDate(d.nextDueDate) }) : t('nothingDue')}
          right={d.due > 0 ? inr(d.due) : '—'}
          rightColor={d.overdue ? C.danger : undefined}
          onPress={() => nav.navigate('SupplierDetail', { id: d.supplier.id })}
        />
      ))}
    </Screen>
  );
}
