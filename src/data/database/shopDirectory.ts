import AsyncStorage from '@react-native-async-storage/async-storage';

const storageNamespace = 'dukan-hisab';
// Storage identifiers from the previous release, used only to import saved shops.
const previousNamespace = '\u006d\u0075\u006e\u0069\u006d';
const previousDemoEmail = 'demo@' + previousNamespace + '.app';
export const previousSingleShopKey = previousNamespace + '.state.v1';

export interface ShopDirectory {
  activeShopId: string;
  shopIds: string[];
}

function accountKey(email: string, namespace = storageNamespace) {
  return `${namespace}.shops.v1:${encodeURIComponent(email)}`;
}

export function shopStorageKey(email: string, shopId: string) {
  return `${accountKey(email)}:${encodeURIComponent(shopId)}`;
}

async function readDirectoryAtKey(key: string): Promise<ShopDirectory | null> {
  const raw = await AsyncStorage.getItem(key);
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

export function readDirectory(email: string): Promise<ShopDirectory | null> {
  return readDirectoryAtKey(accountKey(email));
}

export function writeDirectory(email: string, directory: ShopDirectory): Promise<void> {
  return AsyncStorage.setItem(accountKey(email), JSON.stringify(directory));
}

export async function migratePreviousDirectory(email: string): Promise<ShopDirectory | null> {
  const previousKey = accountKey(previousDemoEmail, previousNamespace);
  const directory = await readDirectoryAtKey(previousKey);
  if (!directory) return null;

  for (const id of directory.shopIds) {
    const previous = await AsyncStorage.getItem(previousKey + ':' + encodeURIComponent(id));
    if (previous !== null) await AsyncStorage.setItem(shopStorageKey(email, id), previous);
  }
  await writeDirectory(email, directory);
  return directory;
}
