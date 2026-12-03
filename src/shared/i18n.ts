import { Lang } from '../domain/types';

/** Shop words, not accounting words. Hindi falls back to English for any missing key. */
const en = {
  retry: 'Retry',
  shopLoadFailed: 'Could not open the saved shop data.',
  shopSaveFailed: 'Could not save shop changes. Tap to retry.',
  // tabs
  home: 'Home', bill: 'Bill', stock: 'Stock', khata: 'Khata', profit: 'Profit',
  // home
  todayTitle: "Today's hisaab",
  salesBills: 'Sales, {n} bills', estProfit: 'Est. profit', udharDue: 'Udhar due', upiToday: 'UPI today',
  needsAttention: 'Needs attention today',
  lowItems: '{n} items low.', lowDetail: '{name}: {stock} left, sells {rate} a day.',
  expiringItems: '{n} items expire this week.', expDetail: '{name} ×{stock}, put them at the front.',
  paidBack: '{name} paid {amt}', paidBackWhen: 'received {when}',
  supplierDue: 'Pay {name} {amt} by {date}.', supplierOverdue: '{name}: {amt} was due on {date}.',
  cheaper: 'Save {amt} a unit on {name}: {sup} is cheaper.',
  oldUdhar: '{n} customers owe for more than 14 days. Send reminders?',
  allClear: 'All clear. Nothing urgent today.',
  newBill: 'New bill', sendBriefing: "Send today's briefing on WhatsApp", settings: 'Settings',
  today: 'today', yesterday: 'yesterday',
  // bill
  searchItem: 'Search item or barcode', scan: 'Scan', frequent: 'Frequent items',
  cartEmpty: 'Tap an item or scan a barcode to start the bill.',
  discount: 'Discount (₹)', total: 'Total', gstIncl: 'GST included ({gst}) · {n} items',
  cash: 'Cash', upi: 'UPI', card: 'Card', udhar: 'Udhar',
  customerForBill: 'Customer (optional, to send the bill)', pickCustomer: 'Who is taking it on udhar?',
  newCustomer: 'New customer', saveBill: 'Save bill', billSaved: 'Bill #{no} saved',
  sendWhatsapp: 'Send on WhatsApp', done: 'Done', add: 'Add', cancel: 'Cancel', save: 'Save', delete: 'Delete',
  notFound: 'Barcode {code} is not in your items yet. Add it now?', notInCatalogue: 'New item',
  needCustomer: 'Pick or add a customer for udhar.', clearBill: 'Clear',
  // stock
  itemsCount: '{n} items · {v} stock value', all: 'All', low: 'Low', expiring: 'Expiring',
  addItem: 'Add item', suppliers: 'Suppliers', orderList: 'Order list', purchase: 'Record purchase',
  left: '{n} left', orderNow: 'Order {n} now', orderBy: 'Order {n}, runs out {day}', okFor: 'OK for {n} days', okNoSales: 'No sales in 2 weeks',
  expiresOn: 'Expires {date}', expired: 'Expired {date}',
  // khata
  owe: '{n} customers owe {amt}', addCustomer: 'Add customer', remind: 'Remind', reminded: 'Reminded {when}',
  daysPending: '{n} days pending', settled: 'Settled', remindAll: 'Remind everyone due',
  remindNext: 'Send next reminder ({i} of {n})',
  giveUdhar: 'Give udhar', receivePayment: 'Payment received', amount: 'Amount (₹)', note: 'Note',
  balance: 'Balance', ledger: 'Ledger', recentBuys: 'What they buy', call: 'Call',
  // suppliers
  dueTo: 'Due {amt}', nextDue: 'next due {date}', nothingDue: 'Nothing due', pay: 'Pay',
  sendOrder: 'Send order on WhatsApp', addSupplier: 'Add supplier', leadDays: 'Delivery takes (days)',
  priceList: 'Last prices', purchases: 'Purchases',
  noSuggestions: 'Stock looks fine. Nothing to order right now.', noSupplier: 'No supplier set',
  // profit
  todayP: 'Today', week: 'This week', month: 'This month',
  sales: 'Sales', grossMargin: 'Gross margin', expenses: 'Expenses', vsPrev: '{d} vs previous',
  bestMargin: 'Best margin', lowMargin: 'Lowest margin', cashFlowT: 'Cash flow',
  cashIn: 'Sales collected (cash, UPI, card)', udharIn: 'Udhar collected', supplierOut: 'Paid to suppliers', expenseOut: 'Expenses paid',
  netCash: 'Net cash', receivable: 'Customers owe you', payable: 'You owe suppliers',
  addExpense: 'Add expense', paymentSplit: 'How customers paid',
  // settings
  shopName: 'Shop name', ownerPhone: 'Your WhatsApp number (for the daily briefing)', gstin: 'GSTIN (optional)',
  language: 'Language', exportData: 'Export all data', loadSample: 'Load sample shop', startFresh: 'Start fresh (keep item list)',
  confirmReset: 'This replaces everything on this phone. Continue?',
  name: 'Name', phone: 'Phone', category: 'Category', sellPrice: 'Selling price (₹)', costPrice: 'Cost price (₹)',
  gstRate: 'GST %', inStock: 'In stock', reorderAt: 'Alert when stock is at or below', expiryDate: 'Earliest expiry (YYYY-MM-DD)',
  barcode: 'Barcode', supplier: 'Supplier', writeOff: 'Remove expired or damaged', qty: 'Qty', remove: 'Remove',
};

export type TKey = keyof typeof en;

const hi: Partial<Record<TKey, string>> = {
  retry: 'फिर कोशिश करें',
  shopLoadFailed: 'दुकान का सेव किया हुआ डेटा नहीं खुल सका।',
  shopSaveFailed: 'दुकान के बदलाव सेव नहीं हो सके। फिर कोशिश करने के लिए यहाँ दबाएँ।',

  home: 'होम', bill: 'बिल', stock: 'स्टॉक', khata: 'खाता', profit: 'मुनाफ़ा',
  todayTitle: 'आज का हिसाब',
  salesBills: 'बिक्री, {n} बिल', estProfit: 'अनुमानित मुनाफ़ा', udharDue: 'उधार बाकी', upiToday: 'आज UPI',
  needsAttention: 'आज ध्यान दें',
  lowItems: '{n} सामान कम हैं।', lowDetail: '{name}: {stock} बचे, रोज़ {rate} बिकते हैं।',
  expiringItems: '{n} सामान इस हफ़्ते एक्सपायर होंगे।', expDetail: '{name} ×{stock}, इन्हें आगे रखें।',
  paidBack: '{name} ने {amt} दिए', paidBackWhen: '{when} मिले',
  supplierDue: '{name} को {date} तक {amt} देने हैं।', supplierOverdue: '{name}: {amt} {date} को देना था।',
  cheaper: '{name} पर {amt} प्रति पीस बचत: {sup} सस्ता है।',
  oldUdhar: '{n} ग्राहकों का उधार 14 दिन से पुराना है। याद दिलाएँ?',
  allClear: 'सब ठीक है। आज कुछ ज़रूरी नहीं।',
  newBill: 'नया बिल', sendBriefing: 'आज का हिसाब WhatsApp पर भेजें', settings: 'सेटिंग',
  today: 'आज', yesterday: 'कल',
  searchItem: 'सामान या बारकोड खोजें', scan: 'स्कैन', frequent: 'ज़्यादा बिकने वाले',
  cartEmpty: 'बिल शुरू करने के लिए सामान चुनें या बारकोड स्कैन करें।',
  discount: 'छूट (₹)', total: 'कुल', gstIncl: 'GST शामिल ({gst}) · {n} सामान',
  cash: 'नकद', upi: 'UPI', card: 'कार्ड', udhar: 'उधार',
  customerForBill: 'ग्राहक (बिल भेजने के लिए, ज़रूरी नहीं)', pickCustomer: 'उधार किसके नाम?',
  newCustomer: 'नया ग्राहक', saveBill: 'बिल सेव करें', billSaved: 'बिल #{no} सेव हुआ',
  sendWhatsapp: 'WhatsApp पर भेजें', done: 'ठीक है', add: 'जोड़ें', cancel: 'रद्द करें', save: 'सेव करें', delete: 'हटाएँ',
  notFound: 'बारकोड {code} आपके सामान में नहीं है। अभी जोड़ें?', notInCatalogue: 'नया सामान',
  needCustomer: 'उधार के लिए ग्राहक चुनें या जोड़ें।', clearBill: 'साफ़ करें',
  itemsCount: '{n} सामान · {v} का स्टॉक', all: 'सभी', low: 'कम', expiring: 'एक्सपायरी',
  addItem: 'सामान जोड़ें', suppliers: 'सप्लायर', orderList: 'ऑर्डर लिस्ट', purchase: 'खरीद दर्ज करें',
  left: '{n} बचे', orderNow: 'अभी {n} मँगाएँ', orderBy: '{n} मँगाएँ, {day} तक खत्म', okFor: '{n} दिन के लिए ठीक', okNoSales: '2 हफ़्ते से बिक्री नहीं',
  expiresOn: '{date} को एक्सपायर', expired: '{date} को एक्सपायर हो गया',
  owe: '{n} ग्राहकों पर {amt} बाकी', addCustomer: 'ग्राहक जोड़ें', remind: 'याद दिलाएँ', reminded: '{when} याद दिलाया',
  daysPending: '{n} दिन से बाकी', settled: 'हिसाब साफ़', remindAll: 'सबको याद दिलाएँ',
  remindNext: 'अगला रिमाइंडर भेजें ({i} / {n})',
  giveUdhar: 'उधार दिया', receivePayment: 'पैसे मिले', amount: 'रकम (₹)', note: 'नोट',
  balance: 'बाकी', ledger: 'खाता बही', recentBuys: 'क्या खरीदते हैं', call: 'कॉल',
  dueTo: '{amt} बाकी', nextDue: '{date} तक', nothingDue: 'कुछ बाकी नहीं', pay: 'भुगतान',
  sendOrder: 'WhatsApp पर ऑर्डर भेजें', addSupplier: 'सप्लायर जोड़ें', leadDays: 'माल आने में (दिन)',
  priceList: 'पिछले रेट', purchases: 'खरीद',
  noSuggestions: 'स्टॉक ठीक है। अभी कुछ मँगाना नहीं।', noSupplier: 'सप्लायर तय नहीं',
  todayP: 'आज', week: 'इस हफ़्ते', month: 'इस महीने',
  sales: 'बिक्री', grossMargin: 'कुल मार्जिन', expenses: 'खर्चे', vsPrev: 'पिछली बार से {d}',
  bestMargin: 'सबसे अच्छा मार्जिन', lowMargin: 'सबसे कम मार्जिन', cashFlowT: 'पैसे का हिसाब',
  cashIn: 'बिक्री से आए (नकद, UPI, कार्ड)', udharIn: 'उधार वसूला', supplierOut: 'सप्लायर को दिए', expenseOut: 'खर्चे दिए',
  netCash: 'कुल नकद', receivable: 'ग्राहकों पर बाकी', payable: 'सप्लायर का बाकी',
  addExpense: 'खर्चा जोड़ें', paymentSplit: 'ग्राहकों ने कैसे दिया',
  shopName: 'दुकान का नाम', ownerPhone: 'आपका WhatsApp नंबर (रोज़ के हिसाब के लिए)', gstin: 'GSTIN (ज़रूरी नहीं)',
  language: 'भाषा', exportData: 'सारा डेटा निकालें', loadSample: 'नमूना दुकान लोड करें', startFresh: 'नई शुरुआत (सामान की लिस्ट रखें)',
  confirmReset: 'इस फ़ोन का सारा डेटा बदल जाएगा। आगे बढ़ें?',
  name: 'नाम', phone: 'फ़ोन', category: 'श्रेणी', sellPrice: 'बिक्री दाम (₹)', costPrice: 'खरीद दाम (₹)',
  gstRate: 'GST %', inStock: 'स्टॉक में', reorderAt: 'इतना या कम बचे तो बताएँ', expiryDate: 'सबसे पहली एक्सपायरी (YYYY-MM-DD)',
  barcode: 'बारकोड', supplier: 'सप्लायर', writeOff: 'एक्सपायर या खराब माल हटाएँ', qty: 'मात्रा', remove: 'हटाएँ',
};

const dicts: Record<Lang, Partial<Record<TKey, string>>> = { en, hi };

export function translate(lang: Lang, k: TKey, vars?: Record<string, string | number>) {
  let s = dicts[lang][k] ?? en[k];
  if (vars) for (const [name, v] of Object.entries(vars)) s = s.split(`{${name}}`).join(String(v));
  return s;
}

const DAYS = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'] };
export const weekday = (lang: Lang, t: number) => DAYS[lang][new Date(t).getDay()];
