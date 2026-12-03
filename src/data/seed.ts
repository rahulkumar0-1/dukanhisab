import { AppState, Bill, BillItem, Customer, Expense, KhataEntry, Lang, PaymentMode, Product, Purchase, Supplier, SupplierPayment } from '../domain/types';
import { DAY, startOfDay, toYMD } from '../shared/format';

/**
 * A sample shop so the app shows something useful on first launch.
 * Barcodes are placeholders: scan a real pack in the item form to replace them.
 */

// [name, category, price, cost, gst, stock, reorder, supplier, expiryInDays?]
const CATALOGUE: [string, string, number, number, number, number, number, string, number?][] = [
  ['Aashirvaad Atta 5kg', 'Staples', 265, 238, 5, 3, 5, 's1'],
  ['Tata Salt 1kg', 'Staples', 28, 24, 5, 40, 10, 's1'],
  ['Fortune Sunflower Oil 1L', 'Oil & Ghee', 155, 142, 5, 8, 6, 's1'],
  ['India Gate Basmati 1kg', 'Staples', 135, 118, 5, 14, 5, 's1'],
  ['Toor Dal 1kg (loose)', 'Staples', 160, 138, 0, 22, 8, 's1'],
  ['Sugar 1kg (loose)', 'Staples', 46, 41, 5, 35, 10, 's1'],
  ['Tata Tea Premium 250g', 'Beverages', 140, 124, 5, 5, 6, 's2'],
  ['Bru Instant Coffee 50g', 'Beverages', 105, 92, 18, 12, 4, 's2'],
  ['Parle-G 250g', 'Biscuits & Snacks', 25, 21.5, 18, 60, 24, 's2'],
  ['Good Day Cashew 200g', 'Biscuits & Snacks', 40, 34, 18, 26, 10, 's2'],
  ['Haldiram Bhujia 200g', 'Biscuits & Snacks', 55, 44, 12, 18, 8, 's2'],
  ['Maggi 2-Minute Noodles 70g', 'Packaged Food', 14, 12, 12, 46, 24, 's2'],
  ['Kissan Tomato Ketchup 500g', 'Packaged Food', 120, 101, 12, 7, 3, 's2'],
  ['Surf Excel Easy Wash 1kg', 'Household', 140, 124, 18, 15, 6, 's2'],
  ['Vim Bar 200g', 'Household', 20, 17, 18, 30, 12, 's2'],
  ['Colgate Strong Teeth 100g', 'Personal Care', 58, 50, 18, 20, 8, 's2'],
  ['Lifebuoy Soap 125g', 'Personal Care', 38, 32, 18, 32, 12, 's2'],
  ['Dettol Liquid 250ml', 'Personal Care', 112, 96, 18, 9, 4, 's2'],
  ['Amul Taaza Milk 1L', 'Dairy', 68, 64, 0, 9, 12, 's3', 3],
  ['Amul Butter 100g', 'Dairy', 57, 52, 12, 16, 6, 's3', 20],
  ['Amul Paneer 200g', 'Dairy', 90, 80, 5, 6, 4, 's3', 4],
  ['Britannia Bread 400g', 'Dairy', 45, 39, 0, 8, 6, 's3', 2],
  ['Eggs (tray of 6)', 'Dairy', 48, 41, 0, 20, 8, 's3', 9],
  ['Loose Dry Fruits Mix 250g', 'Dry Fruits', 240, 187, 5, 10, 4, 's1'],
];

const SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'Gupta Traders', phone: '9800000001', leadDays: 2 },
  { id: 's2', name: 'Shree Agencies', phone: '9800000002', leadDays: 3 },
  { id: 's3', name: 'Krishna Dairy Agency', phone: '9800000003', leadDays: 1 },
];

const CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Ramesh Yadav', phone: '9800000011' },
  { id: 'c2', name: 'Sunita Devi', phone: '9800000012' },
  { id: 'c3', name: 'Mohan (Flat 4B)', phone: '9800000013' },
  { id: 'c4', name: 'Kavita S.', phone: '9800000014' },
  { id: 'c5', name: 'Iqbal Bhai', phone: '9800000015' },
];

/** Small deterministic random generator so the sample looks the same every time. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeSampleState(): AppState {
  const r = rng(42);
  const today = startOfDay();
  const products: Product[] = CATALOGUE.map(([name, category, price, cost, gstRate, stock, reorderLevel, supplierId, exp], i) => ({
    id: 'p' + (i + 1),
    name,
    category,
    price,
    cost,
    gstRate,
    stock,
    reorderLevel,
    supplierId,
    barcode: '89000000' + String(i + 1).padStart(5, '0'),
    expiry: exp !== undefined ? toYMD(today + exp * DAY) : undefined,
  }));

  // Fast movers get picked more often.
  const weights = products.map((p) => (p.price < 60 ? 5 : p.price < 150 ? 3 : 1.5));
  const wsum = weights.reduce((a, b) => a + b, 0);
  const pick = () => {
    let x = r() * wsum;
    for (let i = 0; i < products.length; i++) if ((x -= weights[i]) <= 0) return products[i];
    return products[0];
  };

  const bills: Bill[] = [];
  const khata: KhataEntry[] = [];
  let no = 1;
  for (let d = 13; d >= 0; d--) {
    const n = d === 0 ? 9 : 10 + Math.floor(r() * 6);
    for (let k = 0; k < n; k++) {
      const date = new Date(today - d * DAY + (8 + (k / n) * 12) * 3_600_000 + Math.floor(r() * 1_800_000));
      const lines = new Map<string, BillItem>();
      const count = 1 + Math.floor(r() * 4);
      for (let j = 0; j < count; j++) {
        const p = pick();
        const q = 1 + (p.price < 30 ? Math.floor(r() * 3) : 0);
        const ex = lines.get(p.id);
        if (ex) ex.qty += q;
        else lines.set(p.id, { productId: p.id, name: p.name, qty: q, price: p.price, cost: p.cost, gstRate: p.gstRate });
      }
      const items = [...lines.values()];
      const total = items.reduce((s, i) => s + i.qty * i.price, 0);
      const x = r();
      const mode: PaymentMode = x < 0.34 ? 'cash' : x < 0.86 ? 'upi' : x < 0.91 ? 'card' : 'udhar';
      const bill: Bill = { id: 'b' + no, no, date: date.toISOString(), items, discount: 0, total, mode };
      if (mode === 'udhar') {
        bill.customerId = CUSTOMERS[Math.floor(r() * CUSTOMERS.length)].id;
        khata.push({ id: 'k' + no, customerId: bill.customerId, date: bill.date, type: 'credit', amount: total, note: `Bill #${no}`, billId: bill.id });
      }
      bills.push(bill);
      no++;
    }
  }

  // Older udhar carried over from the paper khata, and some payments back.
  const older: [string, number, number][] = [['c1', 1240, 21], ['c2', 3800, 9], ['c3', 620, 3], ['c4', 2150, 14], ['c5', 900, 30]];
  older.forEach(([customerId, amount, ago], i) =>
    khata.push({ id: 'ko' + i, customerId, date: new Date(today - ago * DAY + 10 * 3_600_000).toISOString(), type: 'credit', amount, note: 'From paper khata' }),
  );
  khata.push({ id: 'kp1', customerId: 'c1', date: new Date(today - 0 * DAY + 9 * 3_600_000).toISOString(), type: 'payment', amount: 800, note: 'UPI' });
  khata.push({ id: 'kp2', customerId: 'c2', date: new Date(today - 4 * DAY + 18 * 3_600_000).toISOString(), type: 'payment', amount: 1500, note: 'Cash' });

  const purchases: Purchase[] = [
    {
      id: 'pu1', supplierId: 's1', date: new Date(today - 6 * DAY).toISOString(), invoiceNo: 'GT-2291',
      items: [{ productId: 'p1', name: 'Aashirvaad Atta 5kg', qty: 10, cost: 238 }, { productId: 'p3', name: 'Fortune Sunflower Oil 1L', qty: 24, cost: 142 }, { productId: 'p6', name: 'Sugar 1kg (loose)', qty: 50, cost: 41 }],
      total: 2380 + 3408 + 2050, paid: 0, dueDate: toYMD(today + 2 * DAY),
    },
    {
      id: 'pu2', supplierId: 's2', date: new Date(today - 10 * DAY).toISOString(), invoiceNo: 'SA-0817',
      items: [{ productId: 'p3', name: 'Fortune Sunflower Oil 1L', qty: 12, cost: 137 }, { productId: 'p9', name: 'Parle-G 250g', qty: 96, cost: 21.5 }, { productId: 'p14', name: 'Surf Excel Easy Wash 1kg', qty: 20, cost: 124 }],
      total: 1644 + 2064 + 2480, paid: 3000, dueDate: toYMD(today - 1 * DAY),
    },
    {
      id: 'pu3', supplierId: 's3', date: new Date(today - 1 * DAY).toISOString(),
      items: [{ productId: 'p19', name: 'Amul Taaza Milk 1L', qty: 24, cost: 64 }, { productId: 'p21', name: 'Amul Paneer 200g', qty: 10, cost: 80 }],
      total: 1536 + 800, paid: 2336, dueDate: toYMD(today - 1 * DAY),
    },
  ];
  const supplierPayments: SupplierPayment[] = [
    { id: 'sp1', supplierId: 's2', date: new Date(today - 10 * DAY).toISOString(), amount: 3000 },
    { id: 'sp2', supplierId: 's3', date: new Date(today - 1 * DAY).toISOString(), amount: 2336 },
  ];

  const expenses: Expense[] = [
    { id: 'e1', date: new Date(today - 12 * DAY).toISOString(), category: 'Rent', amount: 3000, note: 'Half-month rent' },
    { id: 'e2', date: new Date(today - 7 * DAY).toISOString(), category: 'Salary', amount: 2500, note: 'Helper, weekly' },
    { id: 'e3', date: new Date(today - 3 * DAY).toISOString(), category: 'Electricity', amount: 1200 },
    { id: 'e4', date: new Date(today - 1 * DAY).toISOString(), category: 'Transport', amount: 350 },
    { id: 'e5', date: new Date(today + 10 * 3_600_000).toISOString(), category: 'Other', amount: 120, note: 'Tea and snacks' },
  ];

  return {
    version: 1,
    settings: { shopName: 'Sharma General Store', ownerPhone: '', gstin: '', lang: 'en', nextBillNo: no },
    products,
    bills,
    customers: CUSTOMERS,
    khata,
    suppliers: SUPPLIERS,
    purchases,
    supplierPayments,
    expenses,
  };
}

export function makeEmptyShop(shopName: string, lang: Lang): AppState {
  return {
    version: 1,
    settings: { shopName, lang, ownerPhone: '', gstin: '', nextBillNo: 1 },
    products: [],
    bills: [],
    customers: [],
    khata: [],
    suppliers: [],
    purchases: [],
    supplierPayments: [],
    expenses: [],
  };
}

/** Keeps the item catalogue (with stock set to zero) and suppliers, clears everything else. */
export function makeFreshState(from: AppState): AppState {
  return {
    ...makeEmptyShop(from.settings.shopName, from.settings.lang),
    settings: { ...from.settings, nextBillNo: 1 },
    products: from.products.map((p) => ({ ...p, stock: 0, expiry: undefined })),
    suppliers: from.suppliers,
  };
}
