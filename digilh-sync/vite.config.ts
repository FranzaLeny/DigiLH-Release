import resolvePath from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [react(), tailwindcss()],
	resolve: {
		alias: {
			'@': resolvePath.resolve(__dirname, './src'),
			'@shared': resolvePath.resolve(__dirname, './shared')
		}
	}
});
