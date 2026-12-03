import React, { useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useStore, useT } from '../../data/store';
import { useNav } from '../../application/navigation/routes';
import { B, Btn, C, KPI, KPIGrid, Notice, Screen, Small, Title } from '../../shared/ui/components';
import { type } from '../../shared/ui/theme';
import { DAY, daysAgo, fmtDate, inr, inrShort, startOfDay, daysUntil } from '../../shared/format';
import { cheaperSupplierHints, customerBalances, isExpiringSoon, profitFor, stockInsights, supplierDues } from '../../domain/analytics';
import { briefingMessage, openWhatsApp } from '../../integrations/whatsapp';

/** The daily briefing: Munim tells the owner what needs attention instead of waiting for a report. */
export default function HomeScreen() {
  const { state } = useStore();
  const t = useT();
  const nav = useNav();

  const d = useMemo(() => {
    const today = startOfDay();
    const p = profitFor(state, today, today + DAY);
    const stock = stockInsights(state);
    const low = stock.filter((i) => i.status === 'low').sort((a, b) => a.daysLeft - b.daysLeft);
    const exp = stock.filter(isExpiringSoon).sort((a, b) => (a.expiresIn ?? 0) - (b.expiresIn ?? 0));
    const bal = customerBalances(state);
    const owed = bal.filter((c) => c.balance > 0);
    const old = owed.filter((c) => c.oldestDays > 14);
    const recentPay = bal
      .filter((c) => c.lastPayment && daysAgo(c.lastPayment.date) <= 1)
      .sort((a, b) => b.lastPayment!.date.localeCompare(a.lastPayment!.date));
    const dues = supplierDues(state).filter((x) => x.due > 0 && x.nextDueDate && daysUntil(x.nextDueDate) <= 7);
    const cheaper = cheaperSupplierHints(state);
    return { p, low, exp, owed, old, recentPay, dues, cheaper };
  }, [state]);

  const sendBriefing = () => {
    if (!state.settings.ownerPhone) {
      Alert.alert(t('settings'), t('ownerPhone'), [
        { text: t('cancel'), style: 'cancel' },
        { text: t('settings'), onPress: () => nav.navigate('Settings') },
      ]);
      return;
    }
    openWhatsApp(state.settings.ownerPhone, briefingMessage(state));
  };

  const nothing = !d.low.length && !d.exp.length && !d.dues.length && !d.old.length && !d.cheaper.length;

  return (
    <Screen>
      <View style={styles.overview}>
        <View style={styles.shop}>
          <Small color={C.onBrandMuted}>{fmtDate(Date.now())}</Small>
          <Text accessibilityRole="header" style={styles.shopName}>{state.settings.shopName}</Text>
        </View>
        <Btn kind="ghost" title={t('newBill')} onPress={() => nav.navigate('Tabs', { screen: 'Bill' })} />
      </View>
      <KPIGrid>
        <KPI value={inr(d.p.sales)} label={t('salesBills', { n: d.p.count })} />
        <KPI value={inr(d.p.profit)} label={t('estProfit')} color={d.p.profit >= 0 ? C.success : C.danger} />
        <KPI value={inrShort(d.owed.reduce((x, c) => x + c.balance, 0))} label={t('udharDue')} />
        <KPI value={inr(d.p.byMode.upi)} label={t('upiToday')} />
      </KPIGrid>

      <Title>{t('needsAttention')}</Title>
      {d.low.length > 0 && (
        <Notice tone="r" onPress={() => nav.navigate('OrderList')}>
          <B>{t('lowItems', { n: d.low.length })}</B>{' '}
          {t('lowDetail', { name: d.low[0].product.name, stock: Math.max(0, d.low[0].product.stock), rate: +d.low[0].perDay.toFixed(1) })}
        </Notice>
      )}
      {d.exp.length > 0 && (
        <Notice tone="y" onPress={() => nav.navigate('Tabs', { screen: 'Stock', params: { filter: 'expiring' } })}>
          <B>{t('expiringItems', { n: d.exp.length })}</B> {t('expDetail', { name: d.exp[0].product.name, stock: d.exp[0].product.stock })}
        </Notice>
      )}
      {d.recentPay.slice(0, 2).map((c) => (
        <Notice key={c.customer.id} tone="g" onPress={() => nav.navigate('CustomerDetail', { id: c.customer.id })}>
          <B>{t('paidBack', { name: c.customer.name, amt: inr(c.lastPayment!.amount) })}</B>{' '}
          {t('paidBackWhen', { when: daysAgo(c.lastPayment!.date) === 0 ? t('today') : t('yesterday') })}
        </Notice>
      ))}
      {d.dues.map((x) => (
        <Notice key={x.supplier.id} tone={x.overdue ? 'r' : 'y'} onPress={() => nav.navigate('SupplierDetail', { id: x.supplier.id })}>
          <B>{t(x.overdue ? 'supplierOverdue' : 'supplierDue', { name: x.supplier.name, amt: inr(x.due), date: fmtDate(x.nextDueDate!) })}</B>
        </Notice>
      ))}
      {d.old.length > 0 && (
        <Notice tone="y" onPress={() => nav.navigate('Tabs', { screen: 'Khata' })}>
          {t('oldUdhar', { n: d.old.length })}
        </Notice>
      )}
      {d.cheaper.slice(0, 2).map((h) => (
        <Notice key={h.product.id} tone="g" onPress={() => nav.navigate('SupplierDetail', { id: h.cheaper.id })}>
          {t('cheaper', { amt: inr(h.save), name: h.product.name, sup: h.cheaper.name })}
        </Notice>
      ))}
      {nothing && <Notice tone="g">{t('allClear')}</Notice>}

      <Btn title={t('sendBriefing')} kind="ghost" style={styles.briefing} onPress={sendBriefing} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  overview: {
    backgroundColor: C.brandDark,
    borderRadius: 16,
    padding: 22,
    marginBottom: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
  },
  shop: { flexGrow: 1, flexShrink: 1, flexBasis: 230, gap: 4 },
  shopName: { fontSize: type.display, fontWeight: '700', color: C.onBrand },
  briefing: { alignSelf: 'flex-start', marginTop: 6 },
});
