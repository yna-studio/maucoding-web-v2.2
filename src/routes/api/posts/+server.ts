import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';

export const GET: RequestHandler = async ({ url }) => {
	try {

		// Backend API URL from environment variable
		const backendURL = `${env.PRIVATE_MCDG_BE_HOST}/api/posts`;
		
		// Pass query parameters
		const searchParams = url.searchParams.toString();
		const fullUrl = backendURL + (searchParams ? `?${searchParams}` : '');
		
		console.log('Fetching posts from:', fullUrl);
		
		// Make request to backend
		const response = await axios.get(fullUrl, {
			timeout: 30000,
			headers: {
				'Content-Type': 'application/json',
				'User-Agent': 'MauCoding-Web/2.2.0',
			}
		});
		
		// Return the backend response
		return json(response.data, {
			status: response.status,
			headers: {
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type, Authorization',
			}
		});
		
	} catch (error: any) {
		console.error('Posts API error:', error);
		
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
			return json({ error: 'Network error' }, {
				status: 503
			});
		} else {
			// Other errors
			return json({ error: 'Internal server error' }, {
				status: 500
			});
		}
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		// Backend API URL from environment variable
		const backendHost = process.env.MCDG_BE_HOST || 'http://103.161.185.25:20223';
		const backendURL = `${backendHost}/api/posts`;
		
		// Forward headers from original request
		const headers: Record<string, string> = {};
		request.headers.forEach((value, key) => {
			if (!['host', 'connection', 'upgrade'].includes(key.toLowerCase())) {
				headers[key] = value;
			}
		});
		
		// Get request body
		const body = await request.json();
		
		// Make request to backend
		const response = await axios.post(backendURL, body, { 
			headers,
			timeout: 30000
		});
		
		return json(response.data, {
			status: response.status,
			headers: {
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type, Authorization',
			}
		});
	} catch (error: any) {
		console.error('Posts API error:', error);
		return json({ error: 'Internal server error' }, {
			status: 500
		});
	}
};
