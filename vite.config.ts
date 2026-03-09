import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	server: {
		port: 20262,
		host: true
	},
	preview: {
		port: 20262,
		host: true,
		allowedHosts: ['maucoding.com', 'www.maucoding.com', 'localhost', '127.0.0.1']
	}
});
