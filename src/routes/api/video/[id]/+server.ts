import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import axios from 'axios';
import { env } from '$env/dynamic/private';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const { id } = params as { id: string };
		
		if (!id) {
			return error(400, 'Video ID is required');
		}

		const backendHost = env.PRIVATE_MCDG_BE_HOST;
		if (!backendHost) {
			return error(500, 'Backend host not configured');
		}

		const backendUrl = `${backendHost}/api/video/${id}`;
		console.log(`Fetching video detail from: ${backendUrl}`);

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
		console.error('Video detail gateway error:', err);
		
		if (err.response) {
			return error(err.response.status, err.response.data?.message || 'Failed to fetch video');
		}
		
		return error(500, 'Internal server error');
	}
};
