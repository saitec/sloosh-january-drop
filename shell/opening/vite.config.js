import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
export default defineConfig({ plugins: [react()], build: { outDir: "../site/opening", emptyOutDir: true, cssCodeSplit: false, rollupOptions: { input: "index.tsx", preserveEntrySignatures: "strict", output: { format: "es", entryFileNames: "opening.js", assetFileNames: "opening.[ext]", inlineDynamicImports: true } } } });
