import { redirect } from '@sveltejs/kit';
import {
	SUPER_SESSION_COOKIE,
	decodeSuperSession,
	type SuperSession
} from '$lib/server/superSession';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ cookies }) => {
	const token = cookies.get(SUPER_SESSION_COOKIE);
	const session = token ? decodeSuperSession(token) : null;

	if (!session) {
		cookies.delete(SUPER_SESSION_COOKIE, { path: '/' });
		throw redirect(303, '/super');
	}

	return {
		user: session as SuperSession
	};
};
