import { resolve } from 'path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'electron-vite';

export default defineConfig({
	main: {
		build: {
			outDir: 'dist/bundle/main',
			rollupOptions: {
				external: ['electron', '@libsql/client'],
				input: { index: resolve(__dirname, 'electron/main.ts') },
				output: { format: 'cjs', entryFileNames: '[name].js' }
			}
		},
		resolve: { alias: { '@shared': resolve(__dirname, 'shared') } }
	},
	preload: {
		build: {
			outDir: 'dist/bundle/preload',
			rollupOptions: {
				external: ['electron'],
				input: { index: resolve(__dirname, 'electron/preload.ts') },
				output: { format: 'cjs', entryFileNames: '[name].js' }
			}
		},
		resolve: { alias: { '@shared': resolve(__dirname, 'shared') } }
	},
	renderer: {
		root: '.',
		build: {
			outDir: 'dist/bundle/renderer',
			rollupOptions: { input: { index: resolve(__dirname, 'index.html') } }
		},
		resolve: { alias: { '@': resolve(__dirname, 'src'), '@shared': resolve(__dirname, 'shared') } },
		plugins: [react(), tailwindcss()]
	}
});

