import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // GitHub Pages の /todo-app/ 配下でも動くよう、相対パスで出力する
  base: './',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // 起動処理だけの main.tsx、型定義、テスト自体は集計しない
      exclude: ['src/main.tsx', 'src/types.ts', 'src/test/**', 'src/**/*.test.{ts,tsx}'],
      // 100% のファイルも一覧に表示する
      // json-summary は CI の実行サマリーに使う
      reporter: [['text', { skipFull: false }], 'html', 'json-summary'],
    },
  },
});
