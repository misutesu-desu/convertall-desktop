import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  build: {
    outDir: path.resolve(__dirname, 'dist/main'),
    emptyOutDir: false,
    ssr: true,
    lib: {
      entry: {
        main: path.resolve(__dirname, 'src/main/main.ts'),
        preload: path.resolve(__dirname, 'src/main/preload.ts'),
      },
      formats: ['cjs'],
      fileName: '[name]',
    },
    rollupOptions: {
      external: [
        'electron',
        'sharp',
        'fluent-ffmpeg',
        'ffmpeg-static',
        'pdf-lib',
        'mammoth',
        'path',
        'fs',
        'child_process',
        'os',
        'events'
      ],
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
});
