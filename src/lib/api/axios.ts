import axios from 'axios';
import { env } from '$env/dynamic/public';

// Create an Axios instance for API gateway
const api = axios.create({
	baseURL: `${typeof window === "undefined" ? env.PUBLIC_MCDG_WEB_HOST : ""}/api`, // Use local API gateway
	timeout: 30000, // Increased timeout for gateway
	headers: {
		'Content-Type': 'application/json'
	}
});

// Request interceptor to add auth token if available
api.interceptors.request.use(
	(config) => {
		// You can add authentication token here
		// const token = localStorage.getItem('token');
		// if (token) {
		// 	config.headers.Authorization = `Bearer ${token}`;
		// }
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

// Response interceptor for error handling
api.interceptors.response.use(
	(response) => {
		return response.data as any;
	},
	(error) => {
		// Handle common error scenarios
		if (error.response?.status === 401) {
			// Handle unauthorized access
			// window.location.href = '/login';
		} else if (error.code === 'ECONNABORTED') {
			// Handle timeout
			console.error('Request timeout - backend might be slow');
		}
		return Promise.reject(error);
	}
);

// API methods
export const apiClient = {
	// GET request
	get: <T = any>(url: string, params?: any) => api.get<T>(url, { params }),

	// POST request
	post: <T = any>(url: string, data?: any) => api.post<T>(url, data),

	// PUT request
	put: <T = any>(url: string, data?: any) => api.put<T>(url, data),

	// DELETE request
	delete: <T = any>(url: string) => api.delete<T>(url),

	// PATCH request
	patch: <T = any>(url: string, data?: any) => api.patch<T>(url, data)
};

// Example API endpoints using the gateway
export const postsApi = {
	getAll: () => apiClient.get('/posts'), // Routes to: http://103.161.185.25:20223/posts
	getById: (id: string) => apiClient.get(`/posts/${id}`), // Routes to: http://103.161.185.25:20223/posts/{id}
	create: (data: any) => apiClient.post('/posts', data),
	update: (id: string, data: any) => apiClient.put(`/posts/${id}`, data),
	delete: (id: string) => apiClient.delete(`/posts/${id}`)
};

export const tagsApi = {
	getAll: () => apiClient.get('/tags'), // Routes to: http://103.161.185.25:20223/tags
	getPopular: (limit: number = 10) => apiClient.get(`/tags?limit=${limit}`),
	getBySlug: (slug: string) => apiClient.get(`/tags/${slug}`)
};

export const videosApi = {
	getAll: () => apiClient.get('/videos'), // Routes to: http://103.161.185.25:20223/videos
	getById: (id: string) => apiClient.get(`/videos/${id}`),
	create: (data: any) => apiClient.post('/videos', data),
	update: (id: string, data: any) => apiClient.put(`/videos/${id}`, data),
	delete: (id: string) => apiClient.delete(`/videos/${id}`)
};

// Example for different backend services
export const authApi = {
	login: (credentials: any) => apiClient.post('/auth/login', credentials), // Routes to: http://103.161.185.25:20224/login
	register: (userData: any) => apiClient.post('/auth/register', userData), // Routes to: http://103.161.185.25:20224/register
	refresh: (token: string) => apiClient.post('/auth/refresh', { token })
};

export const mediaApi = {
	upload: (file: FormData) => apiClient.post('/media/upload', file), // Routes to: http://103.161.185.25:20225/upload
	getImages: () => apiClient.get('/media/images'),
	deleteImage: (id: string) => apiClient.delete(`/media/images/${id}`)
};

export default api;
