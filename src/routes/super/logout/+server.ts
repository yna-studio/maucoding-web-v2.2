import { redirect } from '@sveltejs/kit';
import { SUPER_SESSION_COOKIE } from '$lib/server/superSession';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ cookies }) => {
	cookies.delete(SUPER_SESSION_COOKIE, { path: '/' });
	throw redirect(303, '/super');
};
