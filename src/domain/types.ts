export type PaymentMode = 'cash' | 'upi' | 'card' | 'udhar';
export type Lang = 'en' | 'hi';

export interface Product {
  id: string;
  name: string;
  barcode?: string;
  category: string;
  /** Selling price per unit, GST inclusive (usually MRP or less). */
  price: number;
  /** Latest purchase cost per unit, GST inclusive. */
  cost: number;
  gstRate: number;
  stock: number;
  /** Alert when stock falls to this level or below. */
  reorderLevel: number;
  /** Earliest expiry date of the stock on the shelf, YYYY-MM-DD. */
  expiry?: string;
  supplierId?: string;
}

export interface BillItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
  cost: number;
  gstRate: number;
}

export interface Bill {
  id: string;
  no: number;
  date: string;
  items: BillItem[];
  discount: number;
  total: number;
  mode: PaymentMode;
  customerId?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  lastReminded?: string;
}

export interface KhataEntry {
  id: string;
  customerId: string;
  date: string;
  /** credit = customer took goods on udhar; payment = customer paid back. */
  type: 'credit' | 'payment';
  amount: number;
  note?: string;
  billId?: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  /** Days between placing an order and receiving it. */
  leadDays: number;
}

export interface PurchaseItem {
  productId: string;
  name: string;
  qty: number;
  cost: number;
}

export interface Purchase {
  id: string;
  supplierId: string;
  date: string;
  invoiceNo?: string;
  items: PurchaseItem[];
  total: number;
  paid: number;
  dueDate: string;
}

export interface SupplierPayment {
  id: string;
  supplierId: string;
  date: string;
  amount: number;
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  amount: number;
  note?: string;
}

export interface Settings {
  shopName: string;
  ownerPhone: string;
  gstin: string;
  lang: Lang;
  nextBillNo: number;
}

export interface AppState {
  version: 1;
  settings: Settings;
  products: Product[];
  bills: Bill[];
  customers: Customer[];
  khata: KhataEntry[];
  suppliers: Supplier[];
  purchases: Purchase[];
  supplierPayments: SupplierPayment[];
  expenses: Expense[];
}
