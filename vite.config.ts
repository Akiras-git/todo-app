import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages の /todo-app/ 配下でも動くよう、相対パスで出力する
  base: './',
  plugins: [react(), tailwindcss()],
});
