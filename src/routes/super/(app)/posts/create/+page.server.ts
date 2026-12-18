import { fail, redirect, type Cookies } from '@sveltejs/kit';
import { SUPER_SESSION_COOKIE, decodeSuperSession } from '$lib/server/superSession';
import { createSuperPost } from '$lib/server/superApi';
import { parseSuperPostFormData, normalizeSuperPostImage } from '$lib/server/superPostForm';
import type { Actions, PageServerLoad } from './$types';

function getSession(cookies: Cookies) {
	const token = cookies.get(SUPER_SESSION_COOKIE);
	return token ? decodeSuperSession(token) : null;
}

export const load: PageServerLoad = async ({ cookies }) => {
	if (!getSession(cookies)) {
		cookies.delete(SUPER_SESSION_COOKIE, { path: '/' });
		throw redirect(303, '/super');
	}

	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const session = getSession(cookies);
		if (!session) {
			cookies.delete(SUPER_SESSION_COOKIE, { path: '/' });
			throw redirect(303, '/super');
		}

		const formData = await request.formData();
		const parsed = parseSuperPostFormData(formData);

		if (!parsed.ok) {
			return fail(400, { error: parsed.error });
		}

		const image = await normalizeSuperPostImage(parsed.data.image);

		if (!image) {
			return fail(400, {
				error: 'Cover image must be a valid image file or URL.'
			});
		}

		const result = await createSuperPost({ ...parsed.data, image }, session.id);

		if (!result.ok) {
			return fail(result.status, { error: result.error });
		}

		throw redirect(303, '/super/posts?created=1');
	}
};
