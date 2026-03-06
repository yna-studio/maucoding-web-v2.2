import axios from 'axios';

// Create axios instance with default configuration
export const apiClient = axios.create({
	baseURL: '', // Will be set per request
	timeout: 10000, // 10 seconds timeout
	headers: {
		'Content-Type': 'application/json',
	},
});

// Request interceptor to add base URL if needed
apiClient.interceptors.request.use(
	(config) => {
		// If baseURL is not set and we have a backend host, set it
		if (!config.baseURL && process.env.PRIVATE_MCDG_BE_HOST) {
			config.baseURL = process.env.PRIVATE_MCDG_BE_HOST;
		}
		
		console.log(`API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
	(response) => {
		console.log(`API Response: ${response.status} ${response.config.url}`);
		return response;
	},
	(error) => {
		console.error('API Error:', error);
		
		// Handle different error types
		if (error.response) {
			// Server responded with error status
			console.error('Response Error:', {
				status: error.response.status,
				data: error.response.data,
				url: error.config?.url
			});
		} else if (error.request) {
			// Request was made but no response received
			console.error('Network Error:', error.message);
		} else {
			// Something else happened
			console.error('Error:', error.message);
		}
		
		return Promise.reject(error);
	}
);

export default apiClient;
