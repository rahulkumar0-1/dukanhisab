import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppState } from '../../domain/types';

export const LEGACY_SHOP_KEY = 'munim.state.v1';
const collections = [
  'products', 'bills', 'customers', 'khata', 'suppliers', 'purchases', 'supplierPayments', 'expenses',
] as const;

let pendingWrite: Promise<void> = Promise.resolve();

export async function readShop(key: string): Promise<AppState | null> {
  await pendingWrite;
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return null;

  const saved = JSON.parse(raw) as Partial<AppState> | null;
  const settings = saved?.settings;
  if (
    saved?.version !== 1 ||
    typeof settings?.shopName !== 'string' ||
    typeof settings.ownerPhone !== 'string' ||
    typeof settings.gstin !== 'string' ||
    (settings.lang !== 'en' && settings.lang !== 'hi') ||
    !Number.isFinite(settings.nextBillNo) ||
    !collections.every((key) => Array.isArray(saved[key]))
  ) {
    throw new Error('Invalid saved shop data');
  }
  return saved as AppState;
}

export function writeShop(key: string, state: AppState): Promise<void> {
  const write = pendingWrite.then(() => AsyncStorage.setItem(key, JSON.stringify(state)));
  // Keep later saves working even if an earlier write fails.
  pendingWrite = write.catch(() => {});
  return write;
}
