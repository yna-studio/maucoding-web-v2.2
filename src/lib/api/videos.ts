import { apiClient } from './axios';

// Video interface
export interface Video {
	_id: string;
	title: string;
	description: string;
	thumbnails: string;
	tags: string[];
	duration?: string;
	views: number;
	createdAt: string;
	iframeUrl: string;
	published: string;
	author?: {
		username: string;
		fullname: string;
		avatar: {
			small: string;
		};
	};
}

// Videos response interface
export interface VideosResponse {
	result: Video[];
	total: number;
	page: number;
	limit: number;
}

// Videos query interface
export interface VideosQuery {
	page?: number;
	offset?: number;
	limit?: number;
	search?: string;
	tag?: string;
	username?: string;
	notid?: string;
}

// Videos API client
export const videosApi = {
	// Get all videos with optional query parameters
	getAll: async (query: VideosQuery = {}): Promise<VideosResponse> => {
		const params = new URLSearchParams();

		if (query.page !== undefined) params.append('page', query.page.toString());
		if (query.limit !== undefined) params.append('limit', query.limit.toString());
		if (query.search !== undefined) params.append('search', query.search);
		if (query.tag !== undefined) params.append('tag', query.tag);
		if (query.username !== undefined) params.append('username', query.username);
		if (query.notid) params.append('notid', query.notid);

		const queryString = params.toString();
		const endpoint = queryString ? `/videos?${queryString}` : '/videos';

		return (await apiClient.get(endpoint)) as unknown as VideosResponse;
	},

	// Get video by ID
	getById: async (id: string): Promise<Video> => {
		return (await apiClient.get(`/video/${id}`)) as unknown as Video;
	},

	// Get videos by tag
	getByTag: async (tag: string, query: Omit<VideosQuery, 'tag'> = {}): Promise<VideosResponse> => {
		return await videosApi.getAll({ ...query, tag });
	},

	// Get videos by author
	getByAuthor: async (
		username: string,
		query: Omit<VideosQuery, 'username'> = {}
	): Promise<VideosResponse> => {
		return await videosApi.getAll({ ...query, username });
	},

	// Search videos
	search: async (searchTerm: string, query: VideosQuery = {}): Promise<VideosResponse> => {
		return await videosApi.getAll({ ...query, search: searchTerm });
	}
};
