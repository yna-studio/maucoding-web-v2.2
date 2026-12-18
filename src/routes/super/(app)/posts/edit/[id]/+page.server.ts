import { fail, redirect, type Cookies } from '@sveltejs/kit';
import { SUPER_SESSION_COOKIE, decodeSuperSession } from '$lib/server/superSession';
import { fetchSuperPost, updateSuperPost } from '$lib/server/superApi';
import { parseSuperPostFormData, normalizeSuperPostImage } from '$lib/server/superPostForm';
import type { Actions, PageServerLoad } from './$types';

const POST_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function getSession(cookies: Cookies) {
	const token = cookies.get(SUPER_SESSION_COOKIE);
	return token ? decodeSuperSession(token) : null;
}

export const load: PageServerLoad = async ({ params, cookies }) => {
	const session = getSession(cookies);
	if (!session) {
		cookies.delete(SUPER_SESSION_COOKIE, { path: '/' });
		throw redirect(303, '/super');
	}

	const id = params.id?.trim() ?? '';

	if (!id || !POST_ID_PATTERN.test(id)) {
		return {
			postId: id,
			post: null,
			loadError: 'Invalid post ID.'
		};
	}

	const result = await fetchSuperPost(id, session.id);

	if (!result.ok) {
		return {
			postId: id,
			post: null,
			loadError: result.error
		};
	}

	const post = result.post;
	const image = post.image?.original || post.image?.['600'] || post.image?.small || '';

	return {
		postId: id,
		post: {
			title: post.title ?? '',
			content: post.content ?? '',
			tags: Array.isArray(post.tags) ? post.tags : [],
			image,
			video: post.video ?? ''
		},
		loadError: null as string | null
	};
};

export const actions: Actions = {
	default: async ({ request, params, cookies }) => {
		const session = getSession(cookies);
		if (!session) {
			cookies.delete(SUPER_SESSION_COOKIE, { path: '/' });
			throw redirect(303, '/super');
		}

		const id = params.id?.trim() ?? '';

		if (!id || !POST_ID_PATTERN.test(id)) {
			return fail(400, { error: 'Invalid post ID.' });
		}

		const formData = await request.formData();
		const parsed = parseSuperPostFormData(formData);

		if (!parsed.ok) {
			return fail(400, { error: parsed.error });
		}

		const rawImage = parsed.data.image;
		// Keep an existing cover image URL as-is on update so the backend does
		// not re-upload it to Cloudinary on every edit.
		const image = /^https?:\/\//i.test(rawImage)
			? rawImage
			: await normalizeSuperPostImage(rawImage);

		if (!image) {
			return fail(400, {
				error: 'Cover image must be a valid image file or URL.'
			});
		}

		const result = await updateSuperPost(id, { ...parsed.data, image }, session.id);

		if (!result.ok) {
			return fail(result.status, { error: result.error });
		}

		throw redirect(303, '/super/posts?updated=1');
	}
};
