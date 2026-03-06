import { apiClient } from './axios';

// Types for post data
export interface Post {
	_id: string;
	title: string;
	excerpt: string;
	content: string;
	views: number;
	comments: number;
	tags: Array<{
		name: string;
	}>;
	app: Record<string, any>;
	draft: boolean;
	video: string;
	lang: string;
	image: {
		600: string;
		original: string;
		small: string;
	};
	author: {
		fullname: string;
		username: string;
		avatar: {
			original: string;
			small: string;
		};
	};
	created_on: number;
	updated_on: number;
	nospace_title: string;
}

export interface PostsQuery {
	page?: number;
	limit?: number;
	tag?: string;
	username?: string;
	draft?: boolean;
}

export interface PostsResponse {
	result: Post[];
	status: number;
	message: string;
}

// Posts API module
export const postsApi = {
	// Fetch posts with query parameters
	getAll: async (query: PostsQuery = {}): Promise<PostsResponse> => {
		const params = new URLSearchParams();
		
		// Add query parameters if they exist
		if (query.page !== undefined) params.append('page', query.page.toString());
		if (query.limit !== undefined) params.append('limit', query.limit.toString());
		if (query.tag) params.append('tag', query.tag);
		if (query.username) params.append('username', query.username);
		if (query.draft !== undefined) params.append('draft', query.draft.toString());
		
		const queryString = params.toString();
		const url = queryString ? `/posts?${queryString}` : '/posts';
		
		return await apiClient.get(url) as unknown as PostsResponse;
	},

	// Fetch single post by slug or ID
	getById: async (id: string): Promise<Post> => {
		return await apiClient.get(`/posts/${id}`) as unknown as Post;
	},

	// Create new post
	create: async (data: Partial<Post>): Promise<Post> => {
		return await apiClient.post('/posts', data) as unknown as Post;
	},

	// Update post
	update: async (id: string, data: Partial<Post>): Promise<Post> => {
		return await apiClient.put(`/posts/${id}`, data) as unknown as Post;
	},

	// Delete post
	delete: async (id: string): Promise<void> => {
		await apiClient.delete(`/posts/${id}`);
	},

	// Get posts by tag
	getByTag: async (tag: string, query: Omit<PostsQuery, 'tag'> = {}): Promise<PostsResponse> => {
		return await postsApi.getAll({ ...query, tag });
	},

	// Get posts by author
	getByAuthor: async (username: string, query: Omit<PostsQuery, 'username'> = {}): Promise<PostsResponse> => {
		return await postsApi.getAll({ ...query, username });
	},

	// Get published posts only
	getPublished: async (query: Omit<PostsQuery, 'draft'> = {}): Promise<PostsResponse> => {
		return await postsApi.getAll({ ...query, draft: false });
	},

	// Get draft posts only
	getDrafts: async (query: Omit<PostsQuery, 'draft'> = {}): Promise<PostsResponse> => {
		return await postsApi.getAll({ ...query, draft: true });
	},

	// Search posts
	search: async (searchTerm: string, query: PostsQuery = {}): Promise<PostsResponse> => {
		const params = new URLSearchParams();
		
		if (query.page !== undefined) params.append('page', query.page.toString());
		if (query.limit !== undefined) params.append('limit', query.limit.toString());
		if (query.tag) params.append('tag', query.tag);
		if (query.username) params.append('username', query.username);
		if (query.draft !== undefined) params.append('draft', query.draft.toString());
		params.append('search', searchTerm);
		
		const queryString = params.toString();
		const url = queryString ? `/posts/search?${queryString}` : '/posts/search';
		
		return await apiClient.get(url) as unknown as PostsResponse;
	},
};

// Helper functions for common operations
export const postHelpers = {
	// Format date for display
	formatDate: (timestamp: number): string => {
		const date = new Date(timestamp * 1000);
		const options: Intl.DateTimeFormatOptions = {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		};
		return date.toLocaleDateString('id-ID', options);
	},

	// Generate post URL
	getPostUrl: (post: Post): string => {
		return `/posts/${post._id}`;
	},

	// Get reading time in minutes
	getReadingTime: (content: string): string => {
		const wordsPerMinute = 200;
		const words = content.trim().split(/\s+/).length;
		const minutes = Math.ceil(words / wordsPerMinute);
		return `${minutes} min read`;
	},

	// Strip HTML and get first 3 lines for excerpt
	getExcerpt: (content: string, maxLength: number = 150): string => {
		// Remove HTML tags
		const textContent = content.replace(/<[^>]*>/g, '');
		const words = textContent.trim().split(/\s+/);
		
		// Get first 3 words
		const excerptWords = words.slice(0, 25).join(' ');
		return excerptWords + (words.length > 3 ? '...' : '');
	},

	// Check if post is published
	isPublished: (post: Post): boolean => !post.draft,

	// Get featured image
	getFeaturedImage: (post: Post): string => {
		return post.image?.small || '/images/default-post-thumbnail.jpg';
	},

	// Generate slug from nospace title
	getSlug: (post: Post): string => {
		return post.nospace_title || post.title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
	},
};
