import { Alert, Linking } from 'react-native';
import { AppState, Bill, Customer, Supplier } from '../domain/types';
import { fmtDate, inr, startOfDay, DAY, waPhone } from '../shared/format';
import { StockInsight, cashFlow, customerBalances, isExpiringSoon, profitFor, stockInsights, supplierDues } from '../domain/analytics';

/**
 * Opens WhatsApp with a ready message; the owner presses send.
 * Sending without a tap (bulk reminders, scheduled briefings) needs the
 * WhatsApp Business API on a server, which is outside this offline app.
 */
export async function openWhatsApp(phone: string, text: string) {
  const p = phone ? waPhone(phone) : '';
  const url = `https://wa.me/${p}?text=${encodeURIComponent(text)}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('WhatsApp', 'Could not open WhatsApp on this phone.');
  }
}

export function billMessage(s: AppState, b: Bill) {
  const lines = b.items.map((i) => `${i.name} ×${i.qty}  ${inr(i.qty * i.price)}`);
  const gst = b.items.reduce((x, i) => x + (i.qty * i.price * i.gstRate) / (100 + i.gstRate), 0);
  return [
    `*${s.settings.shopName}*`,
    s.settings.gstin ? `GSTIN ${s.settings.gstin}` : '',
    `Bill #${b.no} · ${fmtDate(b.date)}`,
    '',
    ...lines,
    b.discount ? `Discount  −${inr(b.discount)}` : '',
    `*Total ${inr(b.total)}*  (${b.mode.toUpperCase()})`,
    `GST included: ${inr(gst)}`,
    '',
    'Thank you! 🙏',
  ]
    .filter((l, i, a) => l !== '' || (a[i - 1] ?? '') !== '')
    .join('\n');
}

export function reminderMessage(s: AppState, c: Customer, balance: number) {
  return `Namaste ${c.name} ji 🙏\nYour udhar at *${s.settings.shopName}* is ${inr(balance)}.\nPlease pay at the shop or by UPI when convenient. Thank you!`;
}

export function orderMessage(s: AppState, sup: Supplier | undefined, items: StockInsight[]) {
  return [
    `Namaste${sup ? ' ' + sup.name : ''} 🙏`,
    `Order from *${s.settings.shopName}*:`,
    '',
    ...items.map((i, n) => `${n + 1}. ${i.product.name}: ${i.suggestQty}`),
    '',
    'Please confirm the delivery date. Thank you!',
  ].join('\n');
}

export function briefingMessage(s: AppState) {
  const today = startOfDay();
  const p = profitFor(s, today, today + DAY);
  const st = stockInsights(s);
  const low = st.filter((i) => i.status === 'low');
  const exp = st.filter(isExpiringSoon);
  const owed = customerBalances(s).filter((c) => c.balance > 0);
  const dues = supplierDues(s).filter((d) => d.due > 0 && d.nextDueDate && (new Date(d.nextDueDate).getTime() - today) / DAY <= 3);
  const cf = cashFlow(s, today, today + DAY);
  const out = [
    `*${s.settings.shopName} · ${fmtDate(today)}*`,
    `Sales ${inr(p.sales)} in ${p.count} bills`,
    `Est. profit ${inr(p.profit)}`,
    `Cash in today ${inr(cf.salesIn + cf.udharIn)}`,
    `Udhar outstanding ${inr(owed.reduce((x, c) => x + c.balance, 0))} (${owed.length} customers)`,
  ];
  if (low.length) out.push('', `*Order soon (${low.length}):*`, ...low.slice(0, 6).map((i) => `• ${i.product.name}: ${Math.max(0, i.product.stock)} left, order ${i.suggestQty}`));
  if (exp.length) out.push('', '*Expiring this week:*', ...exp.slice(0, 5).map((i) => `• ${i.product.name} ×${i.product.stock} (${fmtDate(i.product.expiry!)})`));
  if (dues.length) out.push('', '*Supplier payments due:*', ...dues.map((d) => `• ${d.supplier.name}: ${inr(d.due)} by ${fmtDate(d.nextDueDate!)}`));
  return out.join('\n');
}
