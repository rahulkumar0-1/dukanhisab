import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ShopDirectory {
  activeShopId: string;
  shopIds: string[];
}

function accountKey(email: string) {
  return `munim.shops.v1:${encodeURIComponent(email)}`;
}

export function shopStorageKey(email: string, shopId: string) {
  return `${accountKey(email)}:${encodeURIComponent(shopId)}`;
}

export async function readDirectory(email: string): Promise<ShopDirectory | null> {
  const raw = await AsyncStorage.getItem(accountKey(email));
  if (raw === null) return null;

  const saved = JSON.parse(raw) as Partial<ShopDirectory> | null;
  if (
    typeof saved?.activeShopId !== 'string' ||
    !Array.isArray(saved.shopIds) ||
    !saved.shopIds.every((id) => typeof id === 'string' && id.length > 0) ||
    new Set(saved.shopIds).size !== saved.shopIds.length ||
    !saved.shopIds.includes(saved.activeShopId)
  ) {
    throw new Error('Invalid shop directory');
  }
  return { shopIds: saved.shopIds, activeShopId: saved.activeShopId };
}

export function writeDirectory(email: string, directory: ShopDirectory): Promise<void> {
  return AsyncStorage.setItem(accountKey(email), JSON.stringify(directory));
}
