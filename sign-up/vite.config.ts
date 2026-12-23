import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ base: './', plugins: [react()], build: { target: 'es2022', outDir: 'site', assetsDir: 'app', rollupOptions: { output: { entryFileNames: 'app/[name].js', assetFileNames: 'app/[name][extname]' } } } })
