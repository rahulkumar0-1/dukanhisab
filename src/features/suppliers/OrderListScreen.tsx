import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useStore, useT } from '../../data/store';
import { useNav } from '../../application/navigation/routes';
import { Btn, Card, Empty, Row, Screen, Small, Title } from '../../shared/ui/components';
import { inr } from '../../shared/format';
import { StockInsight, stockInsights } from '../../domain/analytics';
import { openWhatsApp, orderMessage } from '../../integrations/whatsapp';
import { weekday } from '../../shared/i18n';

/** Purchase suggestions from actual sales, grouped by supplier, ready to send. */
export default function OrderListScreen() {
  const { state } = useStore();
  const t = useT();
  const nav = useNav();

  const groups = useMemo(() => {
    const m = new Map<string, StockInsight[]>();
    stockInsights(state)
      .filter((i) => i.suggestQty > 0)
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .forEach((i) => {
        const k = i.product.supplierId ?? '';
        m.set(k, [...(m.get(k) ?? []), i]);
      });
    return [...m.entries()].map(([sid, items]) => ({ supplier: state.suppliers.find((s) => s.id === sid), items }));
  }, [state]);

  if (!groups.length)
    return (
      <Screen>
        <Empty text={t('noSuggestions')} />
      </Screen>
    );

  return (
    <Screen>
      <Small style={{ marginBottom: 12 }}>Quantities cover the supplier's delivery time plus one week of sales.</Small>
      {groups.map(({ supplier, items }) => {
        const est = items.reduce((x, i) => x + i.suggestQty * i.product.cost, 0);
        return (
          <Card key={supplier?.id ?? 'none'}>
            <Title>{supplier?.name ?? t('noSupplier')}</Title>
            {items.map((i) => (
              <Row
                key={i.product.id}
                left={i.product.name}
                sub={`${t('left', { n: Math.max(0, i.product.stock) })}${i.perDay > 0 ? ` · ${i.perDay.toFixed(1)}/day` : ''}${i.runOut ? ' · ' + weekday(state.settings.lang, i.runOut) : ''}`}
                right={'×' + i.suggestQty}
                onPress={() => nav.navigate('ProductForm', { id: i.product.id })}
              />
            ))}
            <Small style={{ marginVertical: 8 }}>≈ {inr(est)}</Small>
            {supplier ? (
              <View style={{ gap: 8 }}>
                <Btn kind="green" title={t('sendOrder')} onPress={() => openWhatsApp(supplier.phone, orderMessage(state, supplier, items))} />
                <Btn kind="ghost" title={t('purchase')} onPress={() => nav.navigate('PurchaseForm', { supplierId: supplier.id })} />
              </View>
            ) : null}
          </Card>
        );
      })}
    </Screen>
  );
}
