import { postHelpers } from '$lib/api/posts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	try {
		const slug: string = params.slug;

		// need convert as helpers
		function getIdFromSlug(slug: string): string {
			const parts = slug.split('-');
			const id = parts[parts.length - 1] || '';
			return id;
		}

		const postId: string = getIdFromSlug(slug);

        // start request to BE 
        const post = await postHelpers.getById(postId);

		return {
			id: postId,
			post: post
		};
	} catch (error) {
		console.error('Error fetching post:', error);
		return {
			id: '',
			post: {},
			error: 'Failed to fetch post data'
		};
	}
};
