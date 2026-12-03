import type { AppState, Lang } from '../../domain/types';
import { uid } from '../../shared/format';
import { readShop, writeShop } from '../database/localDatabase';
import { migratePreviousDirectory, previousSingleShopKey, readDirectory, shopStorageKey, writeDirectory, type ShopDirectory } from '../database/shopDirectory';
import { makeEmptyShop, makeSampleState } from '../seed';
import { demoAccount } from './mockAuthApi';

export interface ShopSummary {
  id: string;
  name: string | null;
}

async function getDirectory(email: string): Promise<ShopDirectory> {
  const directory = await readDirectory(email);
  if (!directory) throw new Error('Shop directory has not been initialized');
  return directory;
}

async function getShop(email: string, shopId: string): Promise<AppState> {
  const shop = await readShop(shopStorageKey(email, shopId));
  if (!shop) throw new Error('Shop data is missing');
  return shop;
}

let pendingDirectoryChange: Promise<unknown> = Promise.resolve();

function updateDirectory<T>(operation: () => Promise<T>): Promise<T> {
  const change = pendingDirectoryChange.then(operation);
  pendingDirectoryChange = change.catch(() => {});
  return change;
}

export const mockShopApi = {
  openAccount(email: string): Promise<ShopDirectory> {
    return updateDirectory(async () => {
      const existing = await readDirectory(email);
      if (existing) return existing;

      const isDemo = email === demoAccount.email;
      if (isDemo) {
        const migrated = await migratePreviousDirectory(email);
        if (migrated) return migrated;
      }

      const shopId = 'first-shop';
      const key = shopStorageKey(email, shopId);
      const initial = await readShop(key) ??
        (isDemo ? await readShop(previousSingleShopKey) : null) ??
        makeSampleState();
      await writeShop(key, initial);
      const directory = { shopIds: [shopId], activeShopId: shopId };
      await writeDirectory(email, directory);
      return directory;
    });
  },

  async listShops(email: string): Promise<ShopSummary[]> {
    const directory = await getDirectory(email);
    return Promise.all(directory.shopIds.map(async (id) => {
      try {
        const shop = await getShop(email, id);
        return { id, name: shop.settings.shopName };
      } catch {
        return { id, name: null };
      }
    }));
  },

  createShop(email: string, name: string, lang: Lang): Promise<string> {
    return updateDirectory(async () => {
      const shopName = name.trim();
      if (!shopName) throw new Error('Shop name is required');

      const directory = await getDirectory(email);
      const shopId = uid();
      await writeShop(shopStorageKey(email, shopId), makeEmptyShop(shopName, lang));
      await writeDirectory(email, {
        shopIds: [...directory.shopIds, shopId],
        activeShopId: shopId,
      });
      return shopId;
    });
  },

  selectShop(email: string, shopId: string): Promise<void> {
    return updateDirectory(async () => {
      const directory = await getDirectory(email);
      if (!directory.shopIds.includes(shopId)) throw new Error('Unknown shop');
      await getShop(email, shopId);
      await writeDirectory(email, { ...directory, activeShopId: shopId });
    });
  },

  getShop,

  putShop(email: string, shopId: string, snapshot: AppState): Promise<void> {
    return writeShop(shopStorageKey(email, shopId), snapshot);
  },
};
