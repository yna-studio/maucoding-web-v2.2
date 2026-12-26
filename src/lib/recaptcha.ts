// reCAPTCHA v3 browser helper.
// The script is only loaded when /super mounts, not globally on every page.
interface Grecaptcha {
	ready(callback: () => void): void;
	execute(siteKey: string, options: { action: string }): Promise<string>;
}

declare global {
	interface Window {
		grecaptcha?: Grecaptcha;
	}
}

const SCRIPT_ATTR = 'data-google-recaptcha-v3';
const LOAD_TIMEOUT_MS = 15000;
// Shared promise so the reCAPTCHA script is injected at most once per page load.
let loadPromise: Promise<Grecaptcha> | null = null;

export async function loadRecaptcha(siteKey: string): Promise<Grecaptcha> {
	if (typeof window === 'undefined') {
		throw new Error('reCAPTCHA is only available in the browser.');
	}

	if (!siteKey) {
		throw new Error('reCAPTCHA site key is not configured.');
	}

	if (loadPromise) return loadPromise;

	loadPromise = new Promise<Grecaptcha>((resolve, reject) => {
		let settled = false;
		const timer = window.setTimeout(() => {
			fail(new Error('Timed out while loading reCAPTCHA.'));
		}, LOAD_TIMEOUT_MS);

		function succeed(grecaptcha: Grecaptcha) {
			if (settled) return;
			settled = true;
			window.clearTimeout(timer);
			resolve(grecaptcha);
		}

		function fail(error: Error) {
			if (settled) return;
			settled = true;
			window.clearTimeout(timer);
			reject(error);
		}

		const resolveWhenReady = () => {
			const grecaptcha = window.grecaptcha;

			if (!grecaptcha) {
				fail(new Error('reCAPTCHA failed to load.'));
				return;
			}

			grecaptcha.ready(() => succeed(grecaptcha));
		};

		if (window.grecaptcha && typeof window.grecaptcha.ready === 'function') {
			resolveWhenReady();
			return;
		}

		let script = document.querySelector<HTMLScriptElement>(`script[${SCRIPT_ATTR}]`);

		// Inject the v3 script for this site key only when it is not already present.
		if (!script) {
			script = document.createElement('script');
			script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
			script.async = true;
			script.defer = true;
			script.setAttribute(SCRIPT_ATTR, 'true');
			document.head.appendChild(script);
		}

		script.addEventListener('load', resolveWhenReady, { once: true });
		script.addEventListener(
			'error',
			() => {
				script?.remove();
				fail(new Error('Unable to load reCAPTCHA. Check your network or ad blocker.'));
			},
			{ once: true }
		);
	}).catch((error) => {
		// Allow a later retry if loading failed.
		loadPromise = null;
		throw error;
	});

	return loadPromise;
}

// Generate a fresh single-use reCAPTCHA v3 token for the given action.
export async function executeRecaptcha(siteKey: string, action = 'login'): Promise<string> {
	const grecaptcha = await loadRecaptcha(siteKey);
	const token = await grecaptcha.execute(siteKey, { action });

	if (!token) {
		throw new Error('reCAPTCHA did not return a token.');
	}

	return token;
}
