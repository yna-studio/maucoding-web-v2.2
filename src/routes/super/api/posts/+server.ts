import { json } from '@sveltejs/kit';
import { SUPER_SESSION_COOKIE, decodeSuperSession } from '$lib/server/superSession';
import { fetchSuperPostsPage } from '$lib/server/superApi';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, cookies }) => {
	const token = cookies.get(SUPER_SESSION_COOKIE);
	const session = token ? decodeSuperSession(token) : null;

	if (!session) {
		return json({ error: 'Unauthorized.' }, { status: 401 });
	}

	const pageParam = Number(url.searchParams.get('page') ?? '1');
	const page = Number.isFinite(pageParam) && pageParam >= 1 ? Math.floor(pageParam) : 1;

	const result = await fetchSuperPostsPage(page, session.id);

	if (!result.ok) {
		return json({ error: result.error }, { status: result.status });
	}

	return json(result.data);
};
