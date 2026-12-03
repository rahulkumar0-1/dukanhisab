import React, { useMemo, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStore, useT } from '../../data/store';
import { RootStackParamList } from '../../application/navigation/routes';
import { PurchaseItem } from '../../domain/types';
import { Btn, C, Card, Field, Pill, Pills, Screen, Small, Title, st } from '../../shared/ui/components';
import { DAY, inr, num, startOfDay, toYMD, uid } from '../../shared/format';
import { onNextScan } from '../scanning/scanBus';

type Line = PurchaseItem & { qtyS: string; costS: string };

/** Records a supplier's invoice: stock goes up, cost price updates, and the amount owed is tracked. */
export default function PurchaseFormScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'PurchaseForm'>) {
  const { state, dispatch } = useStore();
  const t = useT();
  const [supplierId, setSupplierId] = useState(route.params?.supplierId ?? state.suppliers[0]?.id);
  const [q, setQ] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [invoiceNo, setInvoiceNo] = useState('');
  const [dueDays, setDueDays] = useState('7');
  const [paid, setPaid] = useState('');

  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return state.products.filter((p) => p.name.toLowerCase().includes(s) || p.barcode === s).slice(0, 6);
  }, [q, state.products]);

  const add = (productId: string) => {
    const p = state.products.find((x) => x.id === productId);
    if (p)
      setLines((ls) => (ls.some((l) => l.productId === p.id) ? ls : [...ls, { productId: p.id, name: p.name, qty: 0, cost: p.cost, qtyS: '', costS: String(p.cost) }]));
    setQ('');
  };

  const scan = () => {
    onNextScan((code) => {
      const p = state.products.find((x) => x.barcode === code);
      if (p) add(p.id);
      else Alert.alert(t('notInCatalogue'), t('notFound', { code }), [{ text: t('cancel') }, { text: t('add'), onPress: () => navigation.navigate('ProductForm', { barcode: code }) }]);
    });
    navigation.navigate('Scanner');
  };

  const update = (id: string, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.productId === id ? { ...l, ...patch } : l)));
  const total = lines.reduce((x, l) => x + num(l.qtyS) * num(l.costS), 0);

  const save = () => {
    const items = lines.map((l) => ({ productId: l.productId, name: l.name, qty: Math.round(num(l.qtyS)), cost: num(l.costS) })).filter((i) => i.qty > 0);
    if (!supplierId || !items.length) {
      Alert.alert(t('purchase'), 'Pick a supplier and enter at least one item with a quantity.');
      return;
    }
    const tot = items.reduce((x, i) => x + i.qty * i.cost, 0);
    dispatch({
      type: 'addPurchase',
      purchase: {
        id: uid(),
        supplierId,
        date: new Date().toISOString(),
        invoiceNo: invoiceNo.trim() || undefined,
        items,
        total: tot,
        paid: Math.min(num(paid), tot),
        dueDate: toYMD(startOfDay() + Math.round(num(dueDays)) * DAY),
      },
    });
    navigation.goBack();
  };

  return (
    <Screen footer={<Btn title={`${t('save')} · ${inr(total)}`} kind="green" onPress={save} disabled={!lines.length} />}>
      <Small style={{ marginBottom: 6 }}>{t('supplier')}</Small>
      <Pills>
        {state.suppliers.map((s) => (
          <Pill key={s.id} label={s.name} on={supplierId === s.id} onPress={() => setSupplierId(s.id)} />
        ))}
        <Pill label={'+ ' + t('addSupplier')} onPress={() => navigation.navigate('SupplierForm')} />
      </Pills>
      <Field label="Invoice no." value={invoiceNo} onChangeText={setInvoiceNo} />

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
        <TextInput value={q} onChangeText={setQ} placeholder={t('searchItem')} placeholderTextColor="#a8999b" style={[st.input, { flex: 1 }]} />
        <Btn title={t('scan')} kind="ghost" onPress={scan} />
      </View>
      {matches.length > 0 && (
        <Card style={{ paddingVertical: 4 }}>
          {matches.map((p) => (
            <Pressable key={p.id} onPress={() => add(p.id)} style={st.row}>
              <Text style={{ fontSize: 15 }}>{p.name}</Text>
            </Pressable>
          ))}
        </Card>
      )}

      {lines.map((l) => (
        <View key={l.productId} style={[st.row, { gap: 8 }]}>
          <Text style={{ flex: 1, fontSize: 15 }}>{l.name}</Text>
          <TextInput value={l.qtyS} onChangeText={(v) => update(l.productId, { qtyS: v })} placeholder={t('qty')} keyboardType="number-pad" style={[st.input, { width: 70, minHeight: 40, paddingVertical: 6 }]} />
          <TextInput value={l.costS} onChangeText={(v) => update(l.productId, { costS: v })} placeholder="₹" keyboardType="decimal-pad" style={[st.input, { width: 80, minHeight: 40, paddingVertical: 6 }]} />
          <Pressable onPress={() => setLines((ls) => ls.filter((x) => x.productId !== l.productId))} hitSlop={8}>
            <Text style={{ color: C.red, fontSize: 18 }}>✕</Text>
          </Pressable>
        </View>
      ))}
      {lines.length > 0 && <Small style={{ marginTop: 6 }}>{t('qty')} · cost per unit (₹)</Small>}

      <Title>{t('pay')}</Title>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Field label="Paid now (₹)" value={paid} onChangeText={setPaid} keyboardType="decimal-pad" placeholder="0" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Rest due in (days)" value={dueDays} onChangeText={setDueDays} keyboardType="number-pad" />
        </View>
      </View>
    </Screen>
  );
}
