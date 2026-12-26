import { json, type Handle } from '@sveltejs/kit';
import { env } from '$env/dynamic/public';

// Custom CSRF protection for unsafe form submissions.
// SvelteKit's built-in check compares the browser's Origin header with the request
// URL origin. In production the app runs behind nginx/Cloudflare, which terminates
// HTTPS and forwards an internal http request, causing a false 403 Forbidden on
// valid same-site form POSTs (e.g. /super login and /super/posts actions).
const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const FORM_CONTENT_TYPES = new Set([
	'application/x-www-form-urlencoded',
	'multipart/form-data',
	'text/plain'
]);

function isFormContentType(request: Request): boolean {
	const contentType = request.headers.get('content-type');
	if (!contentType) return false;

	const mimeType = contentType.split(';', 1)[0].trim().toLowerCase();
	return FORM_CONTENT_TYPES.has(mimeType);
}

function parseUrl(value: string | undefined): URL | null {
	if (!value) return null;

	try {
		const trimmed = value.trim();
		if (!trimmed) return null;

		return new URL(trimmed.includes('://') ? trimmed : `https://${trimmed}`);
	} catch {
		return null;
	}
}

function isAllowedOrigin(request: Request, requestUrl: URL): boolean {
	const originHeader = request.headers.get('origin');
	const origin = parseUrl(originHeader ?? undefined);
	if (!origin) return false;

	const allowedHosts = new Set<string>();
	allowedHosts.add(requestUrl.host.toLowerCase());

	const host = request.headers.get('host');
	if (host) {
		allowedHosts.add(host.trim().toLowerCase());
	}

	const forwardedHost = request.headers.get('x-forwarded-host');
	if (forwardedHost) {
		for (const part of forwardedHost.split(',')) {
			const forwarded = part.trim().toLowerCase();
			if (forwarded) allowedHosts.add(forwarded);
		}
	}

	// Allow the configured public site host, which covers proxy setups where the
	// internal Host/URL is localhost but the browser Origin is https://maucoding.com.
	const configuredSite = parseUrl(env.PUBLIC_MCDG_WEB_HOST);
	if (configuredSite) {
		allowedHosts.add(configuredSite.host.toLowerCase());
	}

	return allowedHosts.has(origin.host.toLowerCase());
}

export const handle: Handle = async ({ event, resolve }) => {
	const { request, url } = event;

	if (
		UNSAFE_METHODS.has(request.method) &&
		isFormContentType(request) &&
		!isAllowedOrigin(request, url)
	) {
		const message = `Cross-site ${request.method} form submissions are forbidden`;

		if ((request.headers.get('accept') ?? '').toLowerCase().includes('application/json')) {
			return json({ message }, { status: 403 });
		}

		return new Response(message, {
			status: 403,
			headers: { 'content-type': 'text/plain; charset=utf-8' }
		});
	}

	return resolve(event);
};
