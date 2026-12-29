import { useEffect, useState } from 'react';
import { createSectionId, loadSections, saveSections } from '../lib/storage';
import type { Section } from '../types';

/** 常にある、どのセクションにも属さないタスクの置き場 */
export const UNSORTED: Section = { id: '', name: '未分類' };

/** セクションの状態と操作。変更のたびに保存する */
export function useSections() {
  const [sections, setSections] = useState<Section[]>(loadSections);

  useEffect(() => {
    saveSections(sections);
  }, [sections]);

  const addSection = (name: string) => {
    setSections((current) => {
      const exists = [UNSORTED, ...current].some((section) => section.name === name);
      return exists ? current : [...current, { id: createSectionId(), name }];
    });
  };

  const deleteSection = (id: string) => {
    setSections((current) => current.filter((section) => section.id !== id));
  };

  return { sections, addSection, deleteSection };
}
