import React, { useMemo, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useStore, useT } from '../../data/store';
import { Btn, C, Card, Field, KPI, KPIGrid, Meter, Notice, Pill, Pills, Row, Screen, Small, Title, B } from '../../shared/ui/components';
import { DAY, fmtDate, inr, inrShort, num, startOfDay, uid } from '../../shared/format';
import { cashFlow, marginByProduct, profitFor } from '../../domain/analytics';

type Period = 'todayP' | 'week' | 'month';
const LEN: Record<Period, number> = { todayP: 1, week: 7, month: 30 };
const CATS = ['Rent', 'Salary', 'Electricity', 'Transport', 'Other'];

export default function ProfitScreen() {
  const { state, dispatch } = useStore();
  const t = useT();
  const [period, setPeriod] = useState<Period>('week');
  const [adding, setAdding] = useState(false);
  const [cat, setCat] = useState('Rent');
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');

  const d = useMemo(() => {
    const to = startOfDay() + DAY;
    const from = to - LEN[period] * DAY;
    const cur = profitFor(state, from, to);
    const prev = profitFor(state, from - LEN[period] * DAY, from);
    const margins = marginByProduct(state, from, to).filter((m) => m.qty > 0);
    const cf = cashFlow(state, from, to);
    const expenses = state.expenses
      .filter((e) => {
        const x = new Date(e.date).getTime();
        return x >= from && x < to;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
    return { cur, prev, margins, cf, expenses };
  }, [state, period]);

  const change = d.prev.sales ? ((d.cur.sales - d.prev.sales) / d.prev.sales) * 100 : 0;
  const best = d.margins.slice(0, 4);
  const worst = d.margins.length > 6 ? d.margins.slice(-3).reverse() : [];
  const modes = (['cash', 'upi', 'card', 'udhar'] as const).map((m) => [m, d.cur.byMode[m]] as const);

  const saveExpense = () => {
    if (num(amt) <= 0) return;
    dispatch({ type: 'addExpense', expense: { id: uid(), date: new Date().toISOString(), category: cat, amount: num(amt), note: note.trim() || undefined } });
    setAdding(false);
    setAmt('');
    setNote('');
  };

  return (
    <Screen>
      <Pills>
        {(['todayP', 'week', 'month'] as Period[]).map((p) => (
          <Pill key={p} label={t(p)} on={period === p} onPress={() => setPeriod(p)} />
        ))}
      </Pills>
      <KPIGrid>
        <KPI value={inrShort(d.cur.sales)} label={`${t('sales')}${d.prev.sales ? `, ${change >= 0 ? '+' : ''}${change.toFixed(0)}%` : ''}`} />
        <KPI value={inrShort(d.cur.gross)} label={t('grossMargin')} />
        <KPI value={inrShort(d.cur.expenses)} label={t('expenses')} />
        <KPI value={inrShort(d.cur.profit)} label={t('estProfit')} color={d.cur.profit >= 0 ? C.success : C.danger} />
      </KPIGrid>
      <Small style={{ marginTop: -4, marginBottom: 12 }}>
        Profit = sales − cost of goods sold − expenses. {d.cur.count} bills, GST collected {inr(d.cur.gst)}.
      </Small>

      {best.length > 0 && (
        <Card>
          <Title>{t('bestMargin')}</Title>
          {best.map((m) => (
            <Row key={m.name} left={m.name} sub={`${inr(m.sales)} sold · ${inr(m.gross)} earned`} right={m.margin.toFixed(0) + '%'} rightColor={C.success} />
          ))}
          {worst.length > 0 && (
            <>
              <Title>{t('lowMargin')}</Title>
              {worst.map((m) => (
                <Row key={m.name} left={m.name} sub={`${inr(m.sales)} sold`} right={m.margin.toFixed(0) + '%'} rightColor={C.warning} />
              ))}
            </>
          )}
        </Card>
      )}

      <Card>
        <Title>{t('cashFlowT')}</Title>
        <Row left={t('cashIn')} right={'+' + inr(d.cf.salesIn)} rightColor={C.success} />
        <Row left={t('udharIn')} right={'+' + inr(d.cf.udharIn)} rightColor={C.success} />
        <Row left={t('supplierOut')} right={'−' + inr(d.cf.supplierOut)} rightColor={C.danger} />
        <Row left={t('expenseOut')} right={'−' + inr(d.cf.expenseOut)} rightColor={C.danger} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 10 }}>
          <Text style={{ fontSize: 18, fontWeight: '800' }}>{t('netCash')}</Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: d.cf.net >= 0 ? C.success : C.danger }}>{inr(d.cf.net)}</Text>
        </View>
        <View style={{ marginTop: 10 }}>
          <Notice tone="y">
            {t('receivable')}: <B>{inr(d.cf.receivable)}</B> · {t('payable')}: <B>{inr(d.cf.payable)}</B>
          </Notice>
        </View>
      </Card>

      {d.cur.sales > 0 && (
        <Card>
          <Title>{t('paymentSplit')}</Title>
          {modes.map(([m, v]) => (
            <View key={m} style={{ marginBottom: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 15 }}>{t(m)}</Text>
                <Text style={{ fontSize: 15, fontWeight: '600' }}>
                  {inr(v)} · {((v / d.cur.sales) * 100).toFixed(0)}%
                </Text>
              </View>
              <Meter pct={(v / d.cur.sales) * 100} color={m === 'udhar' ? C.warning : C.primary} />
            </View>
          ))}
        </Card>
      )}

      <Title right={!adding ? <Btn small title={'+ ' + t('addExpense')} onPress={() => setAdding(true)} /> : undefined}>{t('expenses')}</Title>
      {adding && (
        <Card>
          <Pills>
            {CATS.map((c) => (
              <Pill key={c} label={c} on={cat === c} onPress={() => setCat(c)} />
            ))}
          </Pills>
          <Field label={t('amount')} value={amt} onChangeText={setAmt} keyboardType="decimal-pad" autoFocus />
          <Field label={t('note')} value={note} onChangeText={setNote} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn kind="ghost" title={t('cancel')} onPress={() => setAdding(false)} />
            <Btn style={{ flex: 1 }} kind="green" title={t('save')} onPress={saveExpense} />
          </View>
        </Card>
      )}
      {d.expenses.map((e) => (
        <Row
          key={e.id}
          left={e.category}
          sub={`${fmtDate(e.date)}${e.note ? ' · ' + e.note : ''}`}
          right={inr(e.amount)}
          onPress={() =>
            Alert.alert(e.category, inr(e.amount), [
              { text: t('cancel'), style: 'cancel' },
              { text: t('delete'), style: 'destructive', onPress: () => dispatch({ type: 'deleteExpense', id: e.id }) },
            ])
          }
        />
      ))}
    </Screen>
  );
}
