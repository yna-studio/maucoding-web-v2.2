import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';

export const GET: RequestHandler = async ({ url }) => {
	try {
		// Backend API URL from environment variable
		const backendURL = `${env.PRIVATE_MCDG_BE_HOST}/api/videos`;
		
		// Get query parameters with defaults
		const searchParams = url.searchParams;
		const limit = searchParams.get('limit') || '9';
		const page = searchParams.get('page') || '1';
		
		// Build query string
		const queryString = new URLSearchParams({
			limit,
			page
		}).toString();
		
		const fullUrl = backendURL + (queryString ? `?${queryString}` : '');
		
		console.log('Fetching videos from:', fullUrl);
		
		// Make request to backend
		const response = await axios.get(fullUrl, {
			timeout: 30000,
			headers: {
				'Content-Type': 'application/json',
				'User-Agent': 'MauCoding-Web/2.2.0',
			}
		});
		
		// Return backend response
		return json(response.data, {
			status: response.status,
			headers: {
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type, Authorization',
			}
		});
	} catch (error: any) {
		console.error('Videos API error:', error);
		return json(
			{ 
				message: 'Failed to fetch videos',
				error: error.message || 'Unknown error'
			},
			{ status: 500 }
		);
	}
};
