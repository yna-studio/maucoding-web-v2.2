import { env } from '$env/dynamic/private';

// Server-side reCAPTCHA v3 verification.
// Validates the token with Google and checks both the action name and minimum score.
const SITEVERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';
const VERIFY_TIMEOUT_MS = 15000;
const DEFAULT_MIN_SCORE = 0.5;
const DEFAULT_EXPECTED_ACTION = 'login';

interface SiteVerifyResponse {
	success?: boolean;
	challenge_ts?: string;
	hostname?: string;
	score?: number;
	action?: string;
	'error-codes'?: string[];
}

export type RecaptchaVerification =
	| { ok: true; score: number }
	| {
			ok: false;
			reason: 'missing' | 'configuration' | 'network' | 'failed';
			errorCodes?: string[];
	  };

export async function verifyRecaptchaToken(
	token: string,
	options: { expectedAction?: string; minScore?: number } = {}
): Promise<RecaptchaVerification> {
	const expectedAction = options.expectedAction ?? DEFAULT_EXPECTED_ACTION;
	const minScore = options.minScore ?? DEFAULT_MIN_SCORE;
	// Secret key stays server-side (never exposed through $env/static/public).
	const secret = env.PRIVATE_GOOGLE_RECAPTCHA_SECRET_KEY;

	if (!secret) {
		console.error(
			'reCAPTCHA verification skipped: PRIVATE_GOOGLE_RECAPTCHA_SECRET_KEY is not set.'
		);
		return { ok: false, reason: 'configuration' };
	}

	if (!token) {
		return { ok: false, reason: 'missing' };
	}

	let data: SiteVerifyResponse;

	try {
		// Exchange the browser token with Google's siteverify endpoint.
		const response = await fetch(SITEVERIFY_URL, {
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: new URLSearchParams({ secret, response: token }),
			signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS)
		});

		if (!response.ok) {
			console.error(`reCAPTCHA siteverify returned HTTP ${response.status}.`);
			return { ok: false, reason: 'network' };
		}

		data = (await response.json()) as SiteVerifyResponse;
	} catch (error) {
		console.error('reCAPTCHA verification request failed:', error);
		return { ok: false, reason: 'network' };
	}

	if (!data.success) {
		console.warn('reCAPTCHA verification failed:', data['error-codes'] ?? 'unknown error');
		return { ok: false, reason: 'failed', errorCodes: data['error-codes'] };
	}

	// Reject tokens generated for a different reCAPTCHA action.
	if (data.action !== expectedAction) {
		console.warn(
			`reCAPTCHA action mismatch: expected "${expectedAction}", received "${data.action ?? ''}".`
		);
		return { ok: false, reason: 'failed' };
	}

	// Reject low-score (likely bot) requests based on the configured threshold.
	if (typeof data.score !== 'number' || data.score < minScore) {
		console.warn(`reCAPTCHA score below threshold: ${data.score ?? 'missing'} < ${minScore}.`);
		return { ok: false, reason: 'failed' };
	}

	return { ok: true, score: data.score };
}
