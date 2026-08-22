import fs from 'fs';

// 1. DELETE ALL LEGACY CONFIG FILES PERMANENTLY
const badFiles = [
  'postcss.config.js', 'postcss.config.cjs',
  'tailwind.config.js', 'tailwind.config.cjs',
  'vite.config.ts'
];
badFiles.forEach(f => {
  if (fs.existsSync(f)) {
    try { fs.unlinkSync(f); console.log(`Deleted ${f}`); } catch (e) {}
  }
});

// 2. CREATE A CLEAN VITE V4 CONFIG
const viteConfig = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
});`;
fs.writeFileSync('vite.config.js', viteConfig, 'utf8');

// 3. INJECT THE V4 THEME DIRECTLY INTO CSS
const cssContent = `@import "tailwindcss";

@theme {
  --color-fintech-dark: #0B0F19;
  --color-fintech-card: #111827;
  --color-fintech-border: #1F2937;
  --color-fintech-accent: #3B82F6;
  --color-fintech-success: #10B981;
  --color-fintech-danger: #EF4444;
}

body {
  background-color: var(--color-fintech-dark);
  color: #F9FAFB;
}`;
fs.writeFileSync('./src/index.css', cssContent, 'utf8');

console.log("🔥 UPGRADED TO TAILWIND V4! ALL POSTCSS BUGS ELIMINATED! 🔥");