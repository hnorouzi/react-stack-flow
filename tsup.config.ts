import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: false,  // موقتاً غیرفعال
  clean: true,
  sourcemap: true,
  external: ['react', 'react-dom', 'animation-trigger'],
  target: 'es2020',
  platform: 'browser',
  esbuildOptions(options) {
    options.jsx = 'automatic';
  }
});