import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useStore, useT } from '../../data/store';
import { TabParamList, useNav } from '../../application/navigation/routes';
import { Btn, C, Empty, Meter, Pill, Pills, Screen, Small, st } from '../../shared/ui/components';
import { fmtDate, inrShort } from '../../shared/format';
import { StockInsight, isExpiringSoon, stockInsights, stockValue } from '../../domain/analytics';
import { weekday } from '../../shared/i18n';

type Filter = 'all' | 'low' | 'expiring';

export default function StockScreen({ route }: BottomTabScreenProps<TabParamList, 'Stock'>) {
  const { state } = useStore();
  const t = useT();
  const nav = useNav();
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');

  useEffect(() => {
    setFilter(route.params?.filter ?? 'all');
  }, [route.params?.filter]);

  const all = useMemo(() => stockInsights(state), [state]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const rank = { low: 0, watch: 1, ok: 2 };
    return all
      .filter((i) => (filter === 'low' ? i.status !== 'ok' : filter === 'expiring' ? isExpiringSoon(i) : true))
      .filter((i) => !s || i.product.name.toLowerCase().includes(s) || i.product.category.toLowerCase().includes(s) || i.product.barcode === s)
      .sort((a, b) => rank[a.status] - rank[b.status] || a.daysLeft - b.daysLeft || a.product.name.localeCompare(b.product.name));
  }, [all, filter, q]);

  const lowCount = all.filter((i) => i.status !== 'ok').length;
  const expCount = all.filter(isExpiringSoon).length;

  return (
    <Screen>
      <Small style={{ marginBottom: 10, fontSize: 15 }}>{t('itemsCount', { n: state.products.length, v: inrShort(stockValue(state)) })}</Small>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        <Btn small title={'+ ' + t('addItem')} onPress={() => nav.navigate('ProductForm')} />
        <Btn small kind="ghost" title={t('orderList')} onPress={() => nav.navigate('OrderList')} />
        <Btn small kind="ghost" title={t('purchase')} onPress={() => nav.navigate('PurchaseForm')} />
      </View>
      <TextInput value={q} onChangeText={setQ} placeholder={t('searchItem')} placeholderTextColor="#a8999b" style={[st.input, { marginBottom: 10 }]} />
      <Pills>
        <Pill label={t('all')} on={filter === 'all'} color={C.red} onPress={() => setFilter('all')} />
        <Pill label={`${t('low')} (${lowCount})`} on={filter === 'low'} color={C.red} onPress={() => setFilter('low')} />
        <Pill label={`${t('expiring')} (${expCount})`} on={filter === 'expiring'} color={C.red} onPress={() => setFilter('expiring')} />
      </Pills>
      {list.length === 0 ? <Empty text="—" /> : list.map((i) => <StockRow key={i.product.id} i={i} onPress={() => nav.navigate('ProductForm', { id: i.product.id })} />)}
    </Screen>
  );
}

function StockRow({ i, onPress }: { i: StockInsight; onPress: () => void }) {
  const t = useT();
  const { state } = useStore();
  const lang = state.settings.lang;
  const color = i.status === 'low' ? C.red : i.status === 'watch' ? C.amber : C.leaf;
  const pct = isFinite(i.daysLeft) ? (i.daysLeft / 21) * 100 : 100;
  let msg: string;
  if (i.status === 'low') msg = t('orderNow', { n: i.suggestQty });
  else if (i.status === 'watch') msg = t('orderBy', { n: i.suggestQty, day: i.runOut ? weekday(lang, i.runOut) : '' });
  else msg = isFinite(i.daysLeft) ? t('okFor', { n: Math.floor(i.daysLeft) }) : t('okNoSales');
  const exp = i.product.expiry && i.product.stock > 0 && i.expiresIn !== undefined && i.expiresIn <= 7;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ paddingVertical: 10, borderBottomWidth: 1, borderStyle: 'dashed', borderColor: C.line }, pressed && { backgroundColor: C.soft }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
        <Text style={{ fontSize: 15, flex: 1 }}>{i.product.name}</Text>
        <Text style={{ fontSize: 15, fontWeight: '600' }}>{t('left', { n: Math.max(0, i.product.stock) })}</Text>
      </View>
      <Meter pct={pct} color={color} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 3 }}>
        <Text style={{ fontSize: 13, color }}>{msg}</Text>
        {exp ? (
          <Text style={{ fontSize: 13, color: C.amber, fontWeight: '600' }}>
            {t(i.expiresIn! < 0 ? 'expired' : 'expiresOn', { date: fmtDate(i.product.expiry!) })}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
