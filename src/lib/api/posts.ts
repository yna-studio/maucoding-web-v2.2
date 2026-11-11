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
	username?: string;
	featured?: boolean;
	notid?: string;
	lastupdatedon?: number;
	tag?: string;
	keyword?: string;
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
		if (query.username) params.append('username', query.username);
		if (query.featured !== undefined) params.append('featured', query.featured.toString());
		if (query.notid) params.append('notid', query.notid);
		if (query.lastupdatedon !== undefined)
			params.append('lastupdatedon', query.lastupdatedon.toString());
		if (query.tag) params.append('tag', query.tag);
		if (query.keyword) params.append('keyword', query.keyword);
		if (query.draft !== undefined) params.append('draft', query.draft.toString());

		const queryString = params.toString();
		const url = queryString ? `/posts?${queryString}` : '/posts';

		return (await apiClient.get(url)) as unknown as PostsResponse;
	},

	// Fetch single post by slug or ID
	getById: async (id: string): Promise<Post> => {
		return (await apiClient.get(`/post/${id}`)) as unknown as Post;
	},

	// Create new post
	create: async (data: Partial<Post>): Promise<Post> => {
		return (await apiClient.post('/posts', data)) as unknown as Post;
	},

	// Update post
	update: async (id: string, data: Partial<Post>): Promise<Post> => {
		return (await apiClient.put(`/posts/${id}`, data)) as unknown as Post;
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
	getByAuthor: async (
		username: string,
		query: Omit<PostsQuery, 'username'> = {}
	): Promise<PostsResponse> => {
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
		return await postsApi.getAll({ ...query, keyword: searchTerm });
	}
};

// Helper functions for common operations
export const postHelpers = {
	// Get post by ID
	getById: async (postId: string): Promise<Post> => {
		const response = await postsApi.getById(postId);
		return response;
	},

	// Format date for display
	formatDate: (timestamp: number): string => {
		const date = new Date(timestamp * 1000);
		return date.toLocaleDateString('id-ID', {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		});
	},

	// Format relative time (e.g., "2 days ago")
	formatRelativeTime: (timestamp: number): string => {
		const now = Date.now();
		const postTime = timestamp * 1000;
		const diffMs = now - postTime;
		const diffSeconds = Math.floor(diffMs / 1000);
		const diffMinutes = Math.floor(diffSeconds / 60);
		const diffHours = Math.floor(diffMinutes / 60);
		const diffDays = Math.floor(diffHours / 24);
		const diffWeeks = Math.floor(diffDays / 7);
		const diffMonths = Math.floor(diffDays / 30);
		const diffYears = Math.floor(diffDays / 365);

		if (diffSeconds < 60) return 'just now';
		if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
		if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
		if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
		if (diffWeeks < 4) return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`;
		if (diffMonths < 12) return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`;
		return `${diffYears} year${diffYears > 1 ? 's' : ''} ago`;
	},

	// Format compact numbers (e.g., 4000 -> 4k, 1500000 -> 1.5M)
	formatCompactNumber: (num: number): string => {
		if (num < 1000) return num.toString();
		if (num < 1000000) {
			const thousands = num / 1000;
			return thousands >= 10 ? `${Math.floor(thousands)}k` : `${thousands.toFixed(1)}k`;
		}
		if (num < 1000000000) {
			const millions = num / 1000000;
			return millions >= 10 ? `${Math.floor(millions)}M` : `${millions.toFixed(1)}M`;
		}
		const billions = num / 1000000000;
		return billions >= 10 ? `${Math.floor(billions)}B` : `${billions.toFixed(1)}B`;
	},

	// Get reading time from content
	getReadingTime: (content: string): string => {
		const wordsPerMinute = 200;
		const words = content?.replace(/<[^>]*>/g, '').split(/\s+/).length;
		const minutes = Math.ceil(words / wordsPerMinute);
		return `${minutes} min read`;
	},

	// Get post URL
	getPostUrl: (post: Post): string => {
		return `/post/${post._id}`;
	},

	// Get excerpt from content (first 25 words)
	getExcerpt: (content: string): string => {
		const plainText = content?.replace(/<[^>]*>/g, '');
		const words = plainText.split(/\s+/).slice(0, 25);
		return words.join(' ') + (words.length >= 25 ? '...' : '');
	},

	// Generate slug from nospace title
	getSlug: (post: Post): string => {
		return (
			post.nospace_title ||
			post.title
				.toLowerCase()
				.replace(/[^a-z0-9]/g, '-')
				.replace(/-+/g, '-')
		);
	}
};
