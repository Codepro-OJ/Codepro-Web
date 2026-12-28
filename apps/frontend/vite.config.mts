import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const dir = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: dir('.'),
  base: '/frontend/dist/',
  publicDir: false,
  plugins: [react({ jsxImportSource: '@cp' })],
  resolve: { alias: { '@cp': dir('./src/jsx'), '@': dir('./src') } },
  build: {
    outDir: process.env.CP_OUT_DIR || dir('../../frontend/dist'),
    emptyOutDir: true,
    manifest: true,
    rolldownOptions: { input: dir('./src/main.tsx') },
  },
});
