import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '$env/dynamic/private';

export const SUPER_SESSION_COOKIE = 'super_session';
export const SUPER_SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours


// Inteface of SuperSession data
export interface SuperSession {
	id: string;
	username?: string;
	fullname?: string;
	email?: string;
	avatar?: string;
}

function getSecret(): string {
	return env.PRIVATE_MCDG_SEAL || env.PRIVATE_APP_KEY || '';
}

function sign(payload: string): string {
	return createHmac('sha256', getSecret()).update(payload).digest('base64url');
}

export function encodeSuperSession(session: SuperSession): string {
	const payload = Buffer.from(JSON.stringify(session)).toString('base64url');
	return `${payload}.${sign(payload)}`;
}

export function decodeSuperSession(token: string): SuperSession | null {
	const [payload, signature] = token.split('.');
	if (!payload || !signature) return null;

	const expected = sign(payload);
	const actualBuffer = Buffer.from(signature);
	const expectedBuffer = Buffer.from(expected);

	if (actualBuffer.length !== expectedBuffer.length) return null;
	if (!timingSafeEqual(actualBuffer, expectedBuffer)) return null;

	try {
		const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
		if (!session || typeof session.id !== 'string') return null;
		return session as SuperSession;
	} catch {
		return null;
	}
}
