import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const { post_id } = params;
		
		if (!post_id) {
			return error(400, 'Post ID is required');
		}

		// Get backend host from environment variable
		const backendHost = env.PRIVATE_MCDG_BE_HOST;
		if (!backendHost) {
			return error(500, 'Backend host not configured');
		}

		// Construct the backend URL
		const backendUrl = `${backendHost}/api/post/${post_id}`;

		console.log(`Fetching post detail from: ${backendUrl}`);

		// Make request to backend
		const response = await axios.get(backendUrl, {
			timeout: 30000,
			headers: {
				'Content-Type': 'application/json'
			}
		});

		return json(response.data, {
			headers: {
				'Content-Type': 'application/json',
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type'
			}
		});

	} catch (err: any) {
		console.error('Post detail API error:', err);
		
		// Handle different types of errors
		if (err.response) {
			const status = err.response.status;
			const message = err.response.data?.message || 'Failed to fetch post detail';
			
			if (status === 404) {
				return error(404, 'Post not found');
			}
			
			return error(status, message);
		}
		
		// Network or other errors
		return error(500, 'Internal server error');
	}
};

export const OPTIONS: RequestHandler = async () => {
	return new Response(null, {
		status: 200,
		headers: {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type'
		}
	});
};
