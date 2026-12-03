import React, { useLayoutEffect, useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStore, useT } from '../../data/store';
import { RootStackParamList } from '../../application/navigation/routes';
import { Btn, C, Card, Field, Pill, Pills, Row, Screen, Small, Title } from '../../shared/ui/components';
import { fmtDate, inr, isYMD, num, uid } from '../../shared/format';
import { supplierPrices } from '../../domain/analytics';
import { onNextScan } from '../scanning/scanBus';

const GST = [0, 5, 12, 18, 28];

export default function ProductFormScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'ProductForm'>) {
  const { state, dispatch } = useStore();
  const t = useT();
  const existing = state.products.find((p) => p.id === route.params?.id);

  const [name, setName] = useState(existing?.name ?? '');
  const [barcode, setBarcode] = useState(existing?.barcode ?? route.params?.barcode ?? '');
  const [category, setCategory] = useState(existing?.category ?? '');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [cost, setCost] = useState(existing ? String(existing.cost) : '');
  const [gstRate, setGstRate] = useState(existing?.gstRate ?? 5);
  const [stock, setStock] = useState(existing ? String(existing.stock) : '0');
  const [reorder, setReorder] = useState(existing ? String(existing.reorderLevel) : '5');
  const [expiry, setExpiry] = useState(existing?.expiry ?? '');
  const [supplierId, setSupplierId] = useState(existing?.supplierId);
  const [lossQty, setLossQty] = useState('');

  useLayoutEffect(() => {
    if (existing) navigation.setOptions({ title: existing.name });
  }, [existing?.name]);

  const categories = useMemo(() => [...new Set(state.products.map((p) => p.category))].sort(), [state.products]);
  const prices = existing ? supplierPrices(state, existing.id) : [];

  const save = () => {
    if (!name.trim() || num(price) <= 0) {
      Alert.alert(t('addItem'), 'Enter a name and a selling price.');
      return;
    }
    if (expiry && !isYMD(expiry)) {
      Alert.alert(t('expiryDate'), 'Use the format YYYY-MM-DD, for example 2026-12-31.');
      return;
    }
    if (barcode && state.products.some((p) => p.barcode === barcode.trim() && p.id !== existing?.id)) {
      Alert.alert(t('barcode'), 'Another item already has this barcode.');
      return;
    }
    dispatch({
      type: 'saveProduct',
      product: {
        id: existing?.id ?? uid(),
        name: name.trim(),
        barcode: barcode.trim() || undefined,
        category: category.trim() || 'Other',
        price: num(price),
        cost: num(cost) || num(price),
        gstRate,
        stock: Math.round(num(stock) * (stock.trim().startsWith('-') ? -1 : 1)),
        reorderLevel: Math.round(num(reorder)),
        expiry: expiry || undefined,
        supplierId,
      },
    });
    navigation.goBack();
  };

  const remove = () =>
    Alert.alert(t('delete'), existing!.name, [
      { text: t('cancel'), style: 'cancel' },
      { text: t('delete'), style: 'destructive', onPress: () => { dispatch({ type: 'deleteProduct', id: existing!.id }); navigation.goBack(); } },
    ]);

  const writeOff = () => {
    const q = Math.round(num(lossQty));
    if (!existing || q <= 0) return;
    dispatch({ type: 'writeOff', productId: existing.id, qty: q, date: new Date().toISOString() });
    setStock(String(existing.stock - q));
    setLossQty('');
    Alert.alert(t('writeOff'), `${existing.name} ×${q} · ${inr(q * existing.cost)}`);
  };

  const scan = () => {
    onNextScan((code) => setBarcode(code));
    navigation.navigate('Scanner');
  };

  return (
    <Screen footer={<Btn title={t('save')} kind="green" onPress={save} />}>
      <Field label={t('name')} value={name} onChangeText={setName} placeholder="Tata Salt 1kg" />
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
        <View style={{ flex: 1 }}>
          <Field label={t('barcode')} value={barcode} onChangeText={setBarcode} keyboardType="number-pad" />
        </View>
        <Btn title={t('scan')} kind="ghost" onPress={scan} style={{ marginBottom: 12 }} />
      </View>
      <Field label={t('category')} value={category} onChangeText={setCategory} />
      <Pills>
        {categories.map((c) => (
          <Pill key={c} label={c} on={c === category} onPress={() => setCategory(c)} />
        ))}
      </Pills>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Field label={t('sellPrice')} value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label={t('costPrice')} value={cost} onChangeText={setCost} keyboardType="decimal-pad" />
        </View>
      </View>
      {num(price) > 0 && num(cost) > 0 && <Small style={{ marginTop: -6, marginBottom: 10 }}>Margin {(((num(price) - num(cost)) / num(price)) * 100).toFixed(1)}%</Small>}
      <Small style={{ marginBottom: 6 }}>{t('gstRate')}</Small>
      <Pills>
        {GST.map((g) => (
          <Pill key={g} label={g + '%'} on={gstRate === g} onPress={() => setGstRate(g)} />
        ))}
      </Pills>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Field label={t('inStock')} value={stock} onChangeText={setStock} keyboardType="numbers-and-punctuation" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label={t('reorderAt')} value={reorder} onChangeText={setReorder} keyboardType="number-pad" />
        </View>
      </View>
      <Field label={t('expiryDate')} value={expiry} onChangeText={setExpiry} placeholder="2026-12-31" keyboardType="numbers-and-punctuation" />
      <Small style={{ marginBottom: 6 }}>{t('supplier')}</Small>
      <Pills>
        {state.suppliers.map((s) => (
          <Pill key={s.id} label={s.name} on={supplierId === s.id} onPress={() => setSupplierId(supplierId === s.id ? undefined : s.id)} />
        ))}
      </Pills>

      {prices.length > 0 && (
        <Card>
          <Title>{t('priceList')}</Title>
          {prices.map((p, i) => (
            <Row key={p.supplier.id} left={p.supplier.name} sub={fmtDate(p.date)} right={inr(p.cost)} rightColor={i === 0 && prices.length > 1 ? C.success : undefined} />
          ))}
        </Card>
      )}

      {existing && (
        <Card>
          <Title>{t('writeOff')}</Title>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <View style={{ flex: 1 }}>
              <Field label={t('qty')} value={lossQty} onChangeText={setLossQty} keyboardType="number-pad" />
            </View>
            <Btn title={t('remove')} kind="danger" onPress={writeOff} style={{ marginBottom: 12 }} />
          </View>
          <Small>Counted as a stock-loss expense, so profit stays honest.</Small>
        </Card>
      )}
      {existing && <Btn title={t('delete')} kind="danger" onPress={remove} />}
    </Screen>
  );
}
