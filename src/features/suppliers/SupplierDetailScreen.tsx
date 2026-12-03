import React, { useLayoutEffect, useMemo, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStore, useT } from '../../data/store';
import { RootStackParamList } from '../../application/navigation/routes';
import { Btn, C, Card, Empty, Field, HeaderBtn, Row, Screen, Small, Title } from '../../shared/ui/components';
import { fmtDate, inr, num } from '../../shared/format';
import { stockInsights, supplierDues, supplierPrices } from '../../domain/analytics';
import { openWhatsApp, orderMessage } from '../../integrations/whatsapp';

export default function SupplierDetailScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'SupplierDetail'>) {
  const { state, dispatch } = useStore();
  const t = useT();
  const id = route.params.id;
  const sup = state.suppliers.find((s) => s.id === id);
  const [paying, setPaying] = useState(false);
  const [amount, setAmount] = useState('');

  useLayoutEffect(() => {
    if (sup) navigation.setOptions({ title: sup.name, headerRight: () => <HeaderBtn label="Edit" onPress={() => navigation.navigate('SupplierForm', { id })} /> });
  }, [sup?.name]);

  const due = useMemo(() => supplierDues(state).find((d) => d.supplier.id === id), [state, id]);
  const toOrder = useMemo(() => stockInsights(state).filter((i) => i.product.supplierId === id && i.suggestQty > 0), [state, id]);
  const purchases = useMemo(() => state.purchases.filter((p) => p.supplierId === id).sort((a, b) => b.date.localeCompare(a.date)), [state.purchases, id]);
  const priceList = useMemo(() => {
    const ids = new Set(purchases.flatMap((p) => p.items.map((i) => i.productId)));
    return state.products
      .filter((p) => ids.has(p.id))
      .map((p) => {
        const prices = supplierPrices(state, p.id);
        const mine = prices.find((x) => x.supplier.id === id);
        return { p, mine, best: prices[0] };
      })
      .filter((x) => x.mine);
  }, [state, purchases, id]);

  if (!sup) return <Empty text="—" />;

  const pay = () => {
    const a = num(amount);
    if (a <= 0) return;
    dispatch({ type: 'paySupplier', supplierId: id, amount: a, date: new Date().toISOString() });
    setPaying(false);
    setAmount('');
  };

  const sendOrder = () => {
    if (!toOrder.length) {
      Alert.alert(t('orderList'), t('noSuggestions'));
      return;
    }
    openWhatsApp(sup.phone, orderMessage(state, sup, toOrder));
  };

  return (
    <Screen>
      <Small>{t('payable')}</Small>
      <Text style={{ fontSize: 34, fontWeight: '800', color: due?.overdue ? C.danger : C.text }}>{inr(due?.due ?? 0)}</Text>
      {due?.nextDueDate && due.due > 0 ? <Small>{t('nextDue', { date: fmtDate(due.nextDueDate) })}</Small> : null}
      <View style={{ flexDirection: 'row', gap: 8, marginVertical: 12, flexWrap: 'wrap' }}>
        <Btn small title={t('purchase')} onPress={() => navigation.navigate('PurchaseForm', { supplierId: id })} />
        <Btn small kind="green" title={t('pay')} onPress={() => { setPaying(true); setAmount(String(due?.due ?? '')); }} />
        <Btn small kind="ghost" title={t('sendOrder')} onPress={sendOrder} />
      </View>

      {paying && (
        <Card>
          <Field label={t('amount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" autoFocus />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn kind="ghost" title={t('cancel')} onPress={() => setPaying(false)} />
            <Btn style={{ flex: 1 }} kind="green" title={t('pay')} onPress={pay} />
          </View>
        </Card>
      )}

      {toOrder.length > 0 && (
        <>
          <Title>{t('orderList')}</Title>
          {toOrder.map((i) => (
            <Row key={i.product.id} left={i.product.name} sub={t('left', { n: Math.max(0, i.product.stock) })} right={'×' + i.suggestQty} />
          ))}
        </>
      )}

      {priceList.length > 0 && (
        <>
          <Title>{t('priceList')}</Title>
          {priceList.map(({ p, mine, best }) => (
            <Row
              key={p.id}
              left={p.name}
              sub={best && best.supplier.id !== id && best.cost < mine!.cost ? `${best.supplier.name}: ${inr(best.cost)}` : undefined}
              right={inr(mine!.cost)}
              rightColor={best && best.supplier.id !== id && best.cost < mine!.cost ? C.danger : C.success}
            />
          ))}
        </>
      )}

      <Title>{t('purchases')}</Title>
      {purchases.length === 0 && <Empty text="—" />}
      {purchases.map((p) => (
        <Row
          key={p.id}
          left={`${fmtDate(p.date)}${p.invoiceNo ? ' · ' + p.invoiceNo : ''}`}
          sub={`${p.items.length} items · ${p.total - p.paid > 0.5 ? t('dueTo', { amt: inr(p.total - p.paid) }) + ' · ' + fmtDate(p.dueDate) : t('settled')}`}
          right={inr(p.total)}
        />
      ))}
    </Screen>
  );
}
