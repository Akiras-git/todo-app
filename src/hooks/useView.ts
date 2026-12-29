import { useEffect, useState } from 'react';
import { loadView, saveView } from '../lib/storage';
import type { View } from '../types';

/** 表示形式の状態。選んだ形式は保存する */
export function useView() {
  const [view, setView] = useState<View>(loadView);

  useEffect(() => {
    saveView(view);
  }, [view]);

  return [view, setView] as const;
}
