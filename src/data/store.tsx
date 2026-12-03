import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { AppState, Lang } from '../domain/types';
import { uid } from '../shared/format';
import { translate, type TKey } from '../shared/i18n';
import { mockShopApi } from './api/mockShopApi';
import { reduceState, type StoreAction } from './reducer';
import { makeEmptyShop } from './seed';

type WithoutEntryId<T> = T extends { entryId: string } ? Omit<T, 'entryId'> : T;
export type Action = WithoutEntryId<StoreAction>;

interface StoreValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

interface PersistenceStatus {
  loadStatus: 'loading' | 'ready' | 'error';
  saveFailed: boolean;
  retryLoad: () => void;
  retrySave: () => void;
  flush: () => Promise<void>;
}

const StoreContext = createContext<StoreValue | null>(null);
const PersistenceContext = createContext<PersistenceStatus | null>(null);
const LanguageContext = createContext<Lang>('en');

export function StoreProvider({ email, shopId, children }: {
  email: string;
  shopId: string;
  children: React.ReactNode;
}) {
  const [state, applyAction] = useReducer(reduceState, undefined, () => makeEmptyShop('', 'en'));
  const [loadStatus, setLoadStatus] = useState<PersistenceStatus['loadStatus']>('loading');
  const [saveFailed, setSaveFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saveAttempt, setSaveAttempt] = useState(0);
  const lastSaved = useRef<AppState | null>(null);

  const dispatch = useCallback((action: Action) => {
    switch (action.type) {
      case 'writeOff':
      case 'createBill':
      case 'addPurchase':
      case 'paySupplier':
        applyAction({ ...action, entryId: uid() });
        break;
      default:
        applyAction(action);
    }
  }, []);

  const retryLoad = useCallback(() => {
    setLoadStatus('loading');
    setLoadAttempt((attempt) => attempt + 1);
  }, []);
  const retrySave = useCallback(() => setSaveAttempt((attempt) => attempt + 1), []);

  useEffect(() => {
    let current = true;
    mockShopApi.getShop(email, shopId).then((saved) => {
      if (!current) return;
      lastSaved.current = saved;
      applyAction({ type: 'replace', state: saved });
      setLoadStatus('ready');
    }).catch(() => {
      if (current) setLoadStatus('error');
    });
    return () => { current = false; };
  }, [email, shopId, loadAttempt]);

  useEffect(() => {
    if (loadStatus !== 'ready' || state === lastSaved.current) return;
    let current = true;
    mockShopApi.putShop(email, shopId, state).then(() => {
      if (!current) return;
      lastSaved.current = state;
      setSaveFailed(false);
    }).catch(() => {
      if (current) setSaveFailed(true);
    });
    return () => { current = false; };
  }, [email, shopId, state, loadStatus, saveAttempt]);

  const flush = useCallback(async () => {
    if (loadStatus !== 'ready' || state === lastSaved.current) return;
    await mockShopApi.putShop(email, shopId, state);
    lastSaved.current = state;
    setSaveFailed(false);
  }, [email, shopId, state, loadStatus]);

  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);
  const status = useMemo(
    () => ({ loadStatus, saveFailed, retryLoad, retrySave, flush }),
    [loadStatus, saveFailed, retryLoad, retrySave, flush],
  );
  return (
    <PersistenceContext.Provider value={status}>
      <LanguageContext.Provider value={state.settings.lang}>
        <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
      </LanguageContext.Provider>
    </PersistenceContext.Provider>
  );
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}

export function usePersistenceStatus() {
  const value = useContext(PersistenceContext);
  if (!value) throw new Error('usePersistenceStatus must be used inside StoreProvider');
  return value;
}

export function useT() {
  const lang = useContext(LanguageContext);
  return useCallback((key: TKey, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang]);
}
