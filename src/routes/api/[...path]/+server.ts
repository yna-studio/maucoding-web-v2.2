import { json, type RequestHandler } from '@sveltejs/kit';
import axios from 'axios';

// Backend service configurations
const BACKEND_SERVICES = {
	// Main backend API
	api: {
		baseURL: process.env.MCDG_BE_HOST || 'http://103.161.185.25:20223',
		timeout: 30000
	},
	// Additional services can be added here
	auth: {
		baseURL: process.env.MCDG_AUTH_HOST || 'http://103.161.185.25:20224',
		timeout: 15000
	},
	media: {
		baseURL: process.env.MCDG_MEDIA_HOST || 'http://103.161.185.25:20225',
		timeout: 60000
	}
} as const;

type ServiceKey = keyof typeof BACKEND_SERVICES;

// Determine which backend service to use based on path
function getBackendService(path: string): { service: ServiceKey; servicePath: string } {
	const pathParts = path.split('/');

	// Default to main API service
	let service: ServiceKey = 'api';
	let servicePath = path;

	// Route to specific services based on path prefix
	if (pathParts[0] === 'auth') {
		service = 'auth';
		servicePath = pathParts.slice(1).join('/');
	} else if (pathParts[0] === 'media') {
		service = 'media';
		servicePath = pathParts.slice(1).join('/');
	}

	return { service, servicePath };
}

// Create axios instance for each service
function createAxiosInstance(serviceKey: ServiceKey) {
	const config = BACKEND_SERVICES[serviceKey];

	return axios.create({
		baseURL: config.baseURL,
		timeout: config.timeout,
		headers: {
			'User-Agent': 'MauCoding-Web/2.2.0'
		},
		// Enable CORS for cross-origin requests
		withCredentials: false
	});
}

export const GET: RequestHandler = async ({ params, request, url }) => {
	try {
		// Debug logging
		console.log('API Gateway called:', { params, url: url?.href });

		const path = params.path || '';
		console.log('Processing path:', path);

		const { service, servicePath } = getBackendService(path);
		console.log('Routing to:', { service, servicePath });

		const axiosInstance = createAxiosInstance(service);

		// Pass query parameters
		const searchParams = url.searchParams.toString();
		const fullUrl = servicePath + (searchParams ? `?${searchParams}` : '');

		// Forward headers from original request
		const headers: Record<string, string> = {};
		request.headers.forEach((value, key) => {
			// Skip problematic headers
			if (!['host', 'connection', 'upgrade'].includes(key.toLowerCase())) {
				headers[key] = value;
			}
		});

		const response = await axiosInstance.get(fullUrl, { headers });

		return json(response.data, {
			status: response.status,
			headers: {
				// Forward CORS headers
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type, Authorization'
			}
		});
	} catch (error: any) {
		console.error('API Gateway GET Error:', error.message);

		// Handle different error types
		if (error.response) {
			// Backend responded with error
			return json(error.response.data || { error: 'Backend error' }, {
				status: error.response.status
			});
		} else if (error.request) {
			// Network error
			return json(
				{ error: 'Backend service unavailable' },
				{
					status: 503
				}
			);
		} else {
			// Other error
			return json(
				{ error: 'Internal server error' },
				{
					status: 500
				}
			);
		}
	}
};

export const POST: RequestHandler = async ({ params, request, url }) => {
	try {
		const { service, servicePath } = getBackendService(params.path || '');
		const axiosInstance = createAxiosInstance(service);

		// Get request body
		const body = await request.json().catch(() => null);

		// Forward headers
		const headers: Record<string, string> = {};
		request.headers.forEach((value, key) => {
			if (!['host', 'connection', 'upgrade'].includes(key.toLowerCase())) {
				headers[key] = value;
			}
		});

		// Pass query parameters
		const searchParams = url.searchParams.toString();
		const fullUrl = servicePath + (searchParams ? `?${searchParams}` : '');

		const response = await axiosInstance.post(fullUrl, body, { headers });

		return json(response.data, {
			status: response.status,
			headers: {
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type, Authorization'
			}
		});
	} catch (error: any) {
		console.error('API Gateway POST Error:', error.message);

		if (error.response) {
			return json(error.response.data || { error: 'Backend error' }, {
				status: error.response.status
			});
		} else if (error.request) {
			return json(
				{ error: 'Backend service unavailable' },
				{
					status: 503
				}
			);
		} else {
			return json(
				{ error: 'Internal server error' },
				{
					status: 500
				}
			);
		}
	}
};

export const PUT: RequestHandler = async ({ params, request, url }) => {
	try {
		const { service, servicePath } = getBackendService(params.path || '');
		const axiosInstance = createAxiosInstance(service);

		const body = await request.json().catch(() => null);

		const headers: Record<string, string> = {};
		request.headers.forEach((value, key) => {
			if (!['host', 'connection', 'upgrade'].includes(key.toLowerCase())) {
				headers[key] = value;
			}
		});

		const searchParams = url.searchParams.toString();
		const fullUrl = servicePath + (searchParams ? `?${searchParams}` : '');

		const response = await axiosInstance.put(fullUrl, body, { headers });

		return json(response.data, {
			status: response.status,
			headers: {
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type, Authorization'
			}
		});
	} catch (error: any) {
		console.error('API Gateway PUT Error:', error.message);

		if (error.response) {
			return json(error.response.data || { error: 'Backend error' }, {
				status: error.response.status
			});
		} else if (error.request) {
			return json(
				{ error: 'Backend service unavailable' },
				{
					status: 503
				}
			);
		} else {
			return json(
				{ error: 'Internal server error' },
				{
					status: 500
				}
			);
		}
	}
};

export const DELETE: RequestHandler = async ({ params, request }) => {
	try {
		const { service, servicePath } = getBackendService(params.path || '');
		const axiosInstance = createAxiosInstance(service);

		const headers: Record<string, string> = {};
		request.headers.forEach((value, key) => {
			if (!['host', 'connection', 'upgrade'].includes(key.toLowerCase())) {
				headers[key] = value;
			}
		});

		const response = await axiosInstance.delete(servicePath, { headers });

		return json(response.data, {
			status: response.status,
			headers: {
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type, Authorization'
			}
		});
	} catch (error: any) {
		console.error('API Gateway DELETE Error:', error.message);

		if (error.response) {
			return json(error.response.data || { error: 'Backend error' }, {
				status: error.response.status
			});
		} else if (error.request) {
			return json(
				{ error: 'Backend service unavailable' },
				{
					status: 503
				}
			);
		} else {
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
