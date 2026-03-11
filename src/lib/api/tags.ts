// Tags API types and functions
export interface Tag {
	_id: string;
	name: string;
	slug: string;
	count?: number;
	created_on?: number;
	updated_on?: number;
}

export interface TagsQuery {
	limit?: number;
	page?: number;
}

export interface TagsResponse {
	result: Tag[];
	status: number;
	message: string;
}

// Tags API module
export const tagsApi = {
	// Fetch tags with query parameters
	getAll: async (query: TagsQuery = {}): Promise<TagsResponse> => {
		const params = new URLSearchParams();
		
		// Add query parameters if they exist
		if (query.limit !== undefined) params.append('limit', query.limit.toString());
		if (query.page !== undefined) params.append('page', query.page.toString());
		
		const queryString = params.toString();
		const url = queryString ? `/tags?${queryString}` : '/tags';
		
		return await apiClient.get(url) as unknown as TagsResponse;
	},

	// Get popular tags (with limit)
	getPopular: async (limit: number = 10): Promise<TagsResponse> => {
		return await tagsApi.getAll({ page: 0 ,limit });
	},

	// Get tag by slug
	getBySlug: async (slug: string): Promise<Tag> => {
		return await apiClient.get(`/tags/${slug}`) as unknown as Tag;
	}
};

// Import apiClient
import { apiClient } from './axios';
