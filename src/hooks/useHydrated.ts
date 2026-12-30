import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// 静的HTMLと初回描画を揃え、画面幅やクエリ文字列はその後の描画から使う。
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
