import adapter from '@sveltejs/adapter-auto';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// ✅ This is crucial: vitePreprocess allows Svelte to handle TypeScript
	preprocess: vitePreprocess(),

	kit: {
		// adapter-auto only supports some environments, see https://kit.svelte.dev/docs/adapter-auto for a list.
		// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
		// See https://kit.svelte.dev/docs/adapters for more information about adapters.
		adapter: adapter(),
		// CSRF origin validation is handled in src/hooks.server.ts so that production
		// behind a TLS-terminating reverse proxy (nginx/Cloudflare) compares the browser
		// Origin against the real host instead of failing on internal http vs https.
		csrf: {
			checkOrigin: false
		},
		alias: {
			$lib: './src/lib',
			$components: './src/lib/components',
			$api: './src/lib/api'
		}
	}
};

export default config;
