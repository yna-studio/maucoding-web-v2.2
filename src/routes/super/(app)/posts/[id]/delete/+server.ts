import { json } from '@sveltejs/kit';
import axios from 'axios';
import { SUPER_SESSION_COOKIE, decodeSuperSession } from '$lib/server/superSession';
import { getSuperPostsApiConfig, parseSuperApiBody } from '$lib/server/superApi';
import type { RequestHandler } from './$types';

interface DeletePostApiResponse {
	status?: number;
	message?: string;
}

export const POST: RequestHandler = async ({ params, cookies }) => {
	const token = cookies.get(SUPER_SESSION_COOKIE);
	const session = token ? decodeSuperSession(token) : null;

	if (!session) {
		return json({ error: 'Unauthorized.' }, { status: 401 });
	}

	const id = params.id?.trim() ?? '';

	if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
		return json({ error: 'Invalid post ID.' }, { status: 400 });
	}

	const config = getSuperPostsApiConfig(session.id);

	if (!config) {
		console.error('Super posts API configuration is incomplete');
		return json({ error: 'Posts service is not configured.' }, { status: 500 });
	}

	try {
		const response = await axios.post<DeletePostApiResponse | string>(
			`${config.baseUrl}/api/post/${encodeURIComponent(id)}/delete`,
			{},
			{
				headers: {
					...config.headers,
					'Content-Type': 'application/json'
				},
				timeout: 30000,
				// The backend responds with HTTP 444 even when the body reports success.
				validateStatus: () => true
			}
		);

		const payload = parseSuperApiBody<DeletePostApiResponse>(response.data);

		if (!payload || payload.status !== 200) {
			console.error('Super delete post API returned an unexpected response:', payload);
			return json({ error: payload?.message || 'Failed to delete post.' }, { status: 502 });
		}

		return json({ success: true, message: payload.message || 'Post deleted.' });
	} catch (err) {
		console.error('Super delete post request failed:', err);
		return json({ error: 'Unable to connect to the posts server.' }, { status: 502 });
	}
};
