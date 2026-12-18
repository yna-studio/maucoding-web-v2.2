import { redirect } from '@sveltejs/kit';
import { SUPER_SESSION_COOKIE, decodeSuperSession } from '$lib/server/superSession';
import { fetchSuperPostsPage } from '$lib/server/superApi';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, url }) => {
	const token = cookies.get(SUPER_SESSION_COOKIE);
	const session = token ? decodeSuperSession(token) : null;

	if (!session) {
		cookies.delete(SUPER_SESSION_COOKIE, { path: '/' });
		throw redirect(303, '/super');
	}

	const notice =
		url.searchParams.get('created') === '1'
			? 'Post created successfully.'
			: url.searchParams.get('updated') === '1'
				? 'Post updated successfully.'
				: null;

	const result = await fetchSuperPostsPage(1, session.id);

	if (!result.ok) {
		return {
			posts: [],
			page: 1,
			hasMore: false,
			loadError: result.error,
			notice
		};
	}

	return {
		...result.data,
		loadError: null as string | null,
		notice
	};
};
