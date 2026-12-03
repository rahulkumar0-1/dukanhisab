import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useStore, useT } from '../../data/store';
import { useNav } from '../../application/navigation/routes';
import { Bill, BillItem, PaymentMode, Product } from '../../domain/types';
import { Input, Btn, C, Card, Empty, Field, Pill, Pills, Screen, Small, Title, st } from '../../shared/ui/components';
import { layout } from '../../shared/ui/theme';
import { inr, num, uid } from '../../shared/format';
import { velocities } from '../../domain/analytics';
import { onNextScan } from '../scanning/scanBus';
import { billMessage, openWhatsApp } from '../../integrations/whatsapp';

const MODES: PaymentMode[] = ['cash', 'upi', 'card', 'udhar'];

export default function BillScreen() {
  const { state, dispatch } = useStore();
  const { width, fontScale } = useWindowDimensions();
  const wideCheckout = width / fontScale >= layout.desktopBreakpoint;
  const t = useT();
  const nav = useNav();
  const [q, setQ] = useState('');
  const [cart, setCart] = useState<BillItem[]>([]);
  const [discount, setDiscount] = useState('');
  const [mode, setMode] = useState<PaymentMode>('upi');
  const [customerId, setCustomerId] = useState<string | undefined>();
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [adding, setAdding] = useState(false);

  const frequent = useMemo(() => {
    const v = velocities(state);
    return [...state.products].sort((a, b) => (v.get(b.id) ?? 0) - (v.get(a.id) ?? 0)).slice(0, 8);
  }, [state]);

  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return state.products.filter((p) => p.name.toLowerCase().includes(s) || p.barcode === s).slice(0, 8);
  }, [q, state.products]);

  const add = (p: Product, n = 1) => {
    setCart((c) => {
      const ex = c.find((i) => i.productId === p.id);
      if (ex) return c.map((i) => (i.productId === p.id ? { ...i, qty: i.qty + n } : i));
      return [...c, { productId: p.id, name: p.name, qty: n, price: p.price, cost: p.cost, gstRate: p.gstRate }];
    });
    setQ('');
  };

  const change = (id: string, d: number) =>
    setCart((c) => c.map((i) => (i.productId === id ? { ...i, qty: i.qty + d } : i)).filter((i) => i.qty > 0));

  const scan = () => {
    onNextScan((code) => {
      const p = state.products.find((x) => x.barcode === code);
      if (p) add(p);
      else
        Alert.alert(t('notInCatalogue'), t('notFound', { code }), [
          { text: t('cancel'), style: 'cancel' },
          { text: t('add'), onPress: () => nav.navigate('ProductForm', { barcode: code }) },
        ]);
    });
    nav.navigate('Scanner');
  };

  const subtotal = cart.reduce((x, i) => x + i.qty * i.price, 0);
  const disc = Math.min(num(discount), subtotal);
  const total = subtotal - disc;
  const gst = cart.reduce((x, i) => x + (i.qty * i.price * i.gstRate) / (100 + i.gstRate), 0) * (subtotal ? total / subtotal : 1);
  const customer = state.customers.find((c) => c.id === customerId);

  const reset = () => {
    setCart([]);
    setDiscount('');
    setMode('upi');
    setCustomerId(undefined);
    setAdding(false);
    setNewName('');
    setNewPhone('');
  };

  const save = () => {
    let cid = customerId;
    if (adding && newName.trim()) {
      cid = uid();
      dispatch({ type: 'saveCustomer', customer: { id: cid, name: newName.trim(), phone: newPhone.trim() } });
    }
    if (mode === 'udhar' && !cid) {
      Alert.alert(t('udhar'), t('needCustomer'));
      return;
    }
    const bill: Bill = { id: uid(), no: state.settings.nextBillNo, date: new Date().toISOString(), items: cart, discount: disc, total, mode, customerId: cid };
    dispatch({ type: 'createBill', bill });
    const phone = cid === customerId ? customer?.phone ?? '' : newPhone.trim();
    reset();
    Alert.alert(t('billSaved', { no: bill.no }), `${inr(bill.total)} · ${t(bill.mode)}`, [
      { text: t('done'), style: 'cancel' },
      { text: t('sendWhatsapp'), onPress: () => openWhatsApp(phone, billMessage(state, bill)) },
    ]);
  };

  return (
    <Screen
      footer={
        cart.length > 0 ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn title={t('clearBill')} kind="ghost" onPress={reset} />
            <Btn title={`${t('saveBill')} · ${inr(total)}`} onPress={save} style={{ flex: 1 }} />
          </View>
        ) : undefined
      }
    >
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
        <Input value={q} onChangeText={setQ} placeholder={t('searchItem')} style={{ flex: 1 }} returnKeyType="search" />
        <Btn title={t('scan')} kind="ghost" onPress={scan} />
      </View>

      {q ? (
        <Card style={{ paddingVertical: 4 }}>
          {matches.length ? (
            matches.map((p) => (
              <Pressable key={p.id} onPress={() => add(p)} style={[st.row, { justifyContent: 'space-between' }]}>
                <Text style={{ fontSize: 15, flex: 1 }}>{p.name}</Text>
                <Text style={{ fontSize: 15, fontWeight: '600' }}>{inr(p.price)}</Text>
              </Pressable>
            ))
          ) : (
            <Empty text="—" />
          )}
        </Card>
      ) : (
        <>
          <Small style={{ marginBottom: 6 }}>{t('frequent')}</Small>
          <Pills>
            {frequent.map((p) => (
              <Pill key={p.id} label={`${p.name.split(' ').slice(0, 2).join(' ')} · ${inr(p.price)}`} onPress={() => add(p)} />
            ))}
          </Pills>
        </>
      )}

      {cart.length === 0 ? (
        <Card><Empty text={t('cartEmpty')} /></Card>
      ) : (
        <View style={wideCheckout && styles.checkoutColumns}>
          <Card style={wideCheckout && styles.itemsCard}>
            <Title>{t('billItems')}</Title>
            {cart.map((i) => (
              <View key={i.productId} style={[st.row, { gap: 8 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15 }}>{i.name}</Text>
                  <Small>{inr(i.price)} each</Small>
                </View>
                <QtyBtn label="−" onPress={() => change(i.productId, -1)} />
                <Text style={{ minWidth: 24, textAlign: 'center', fontSize: 16, fontWeight: '700' }}>{i.qty}</Text>
                <QtyBtn label="+" onPress={() => change(i.productId, 1)} />
                <Text style={{ minWidth: 64, textAlign: 'right', fontSize: 15, fontWeight: '600' }}>{inr(i.qty * i.price)}</Text>
              </View>
            ))}
          </Card>
          <Card style={wideCheckout && styles.paymentCard}>
            <Title>{t('payment')}</Title>
            <View style={{ marginTop: 12 }}>
              <Field label={t('discount')} value={discount} onChangeText={setDiscount} keyboardType="numeric" placeholder="0" />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
              <Text style={{ fontSize: 22, fontWeight: '800' }}>{t('total')}</Text>
              <Text style={styles.totalAmount}>{inr(total)}</Text>
            </View>
            <Small style={{ marginBottom: 12 }}>{t('gstIncl', { gst: inr(gst), n: cart.length })}</Small>

            <Pills>
              {MODES.map((m) => (
                <Pill key={m} label={t(m)} on={mode === m} onPress={() => setMode(m)} />
              ))}
            </Pills>

            <Small style={{ marginBottom: 6 }} color={mode === 'udhar' ? C.warning : C.textMuted}>
              {mode === 'udhar' ? t('pickCustomer') : t('customerForBill')}
            </Small>
            <Pills>
              {state.customers.map((c) => (
                <Pill key={c.id} label={c.name} on={!adding && customerId === c.id} onPress={() => { setAdding(false); setCustomerId(customerId === c.id ? undefined : c.id); }} />
              ))}
              <Pill label={'+ ' + t('newCustomer')} on={adding} onPress={() => { setAdding(!adding); setCustomerId(undefined); }} />
            </Pills>
            {adding && (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Field label={t('name')} value={newName} onChangeText={setNewName} />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label={t('phone')} value={newPhone} onChangeText={setNewPhone} keyboardType="phone-pad" />
                </View>
              </View>
            )}
          </Card>
        </View>
      )}
    </Screen>
  );
}

const QtyBtn = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" onPress={onPress} hitSlop={4} style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: C.surfaceMuted, alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ fontSize: 20, fontWeight: '700', color: C.text }}>{label}</Text>
  </Pressable>
);


const styles = StyleSheet.create({
  checkoutColumns: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  itemsCard: { flex: 3, minWidth: 0 },
  paymentCard: { flex: 2, minWidth: 0 },
  totalAmount: { color: C.primary, fontSize: 23, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
