import { json, type RequestHandler } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';

export const GET: RequestHandler = async ({ url }) => {
	try {
		// Backend API URL from environment variable
		const backendURL = `${env.PRIVATE_MCDG_BE_HOST}/api/tags`;

		// Get query parameters
		const limit = url.searchParams.get('limit');

		// Build query string
		const searchParams = new URLSearchParams();
		if (limit) {
			searchParams.append('limit', limit);
		}

		const queryString = searchParams.toString();
		const fullUrl = backendURL + (queryString ? `?${queryString}` : '');

		console.log('Fetching tags from:', fullUrl);

		// Make request to backend
		const response = await axios.get(fullUrl, {
			timeout: 30000,
			headers: {
				'User-Agent': 'MauCoding-Web/2.2.0'
			}
		});

		// Return the backend response
		return json(response.data, {
			status: response.status,
			headers: {
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type, Authorization'
			}
		});
	} catch (error: any) {
		console.error('Tags API error:', error);

		// Handle different error types
		if (error.code === 'ECONNABORTED') {
			return json({ error: 'Request timeout' }, { status: 408 });
		} else if (error.response) {
			// Backend responded with error status
			return json(error.response.data, {
				status: error.response.status
			});
		} else if (error.request) {
			// Network error
			return json(
				{ error: 'Network error' },
				{
					status: 503
				}
			);
		} else {
			// Other errors
			return json(
				{ error: 'Internal server error' },
				{
					status: 500
				}
			);
		}
	}
};

// Handle CORS preflight requests
export const OPTIONS: RequestHandler = async () => {
	return new Response(null, {
		status: 200,
		headers: {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type, Authorization'
		}
	});
};
