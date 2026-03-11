import { videosApi, type Video } from './videos';

// Re-export Video type for convenience
export type { Video };

// Video helpers for formatting and processing
export const videoHelpers = {
	// Format date for display
	formatDate: (dateString: string): string => {
		if (!dateString) return 'Unknown date';

		const date = new Date(dateString);
		return date.toLocaleDateString('id-ID', {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		});
	},

	// Get featured thumbnail
	getFeaturedThumbnail: (video: Video): string => {
		return (
			video.thumbnails || '/images/default-video-thumbnail.jpg'
		);
	},

	// Get reading time from video duration
	getDuration: (video: Video): string => {
		return video.duration || 'Unknown duration';
	},

	// Format views count
	formatViews: (views: number): string => {
		if (views >= 1000000) {
			return `${(views / 1000000).toFixed(1)}M views`;
		} else if (views >= 1000) {
			return `${(views / 1000).toFixed(1)}K views`;
		} else {
			return `${views} views`;
		}
	},

	// Get author display name
	getAuthorName: (video: Video): string => {
		return video.author?.fullname || video.author?.username || 'Unknown Author';
	},

	// Get author profile URL
	getAuthorUrl: (video: Video): string => {
		return `/author/${video.author?.username}`;
	},

	// Get author avatar
	getAuthorAvatar: (video: Video): string => {
		return video.author?.avatar?.small || '/images/default-avatar.png';
	},

	// Get video tags
	getTags: (video: Video): string[] => {
		return video.tags || [];
	},

	// Get video embed URL
	getEmbedUrl: (video: Video): string => {
		return video.iframeUrl || '';
	},

	// Check if video is published
	isPublished: (video: Video): boolean => {
		return video.published === 'MauCoding'; // Assuming published status
	},

	// Generate video URL from title and ID
	getVideoUrl: (video: Video): string => {
		const titleSlug = video.title
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.trim('-');
		return `/video/${titleSlug}-${video._id}`;
	}
};

// Main API functions for getting videos
export const getVideos = {
	// Get latest videos
	getLatest: async (limit: number = 9): Promise<Video[]> => {
		try {
			const response = await videosApi.getAll({ limit, page: 0 });
			return response.result || [];
		} catch (error) {
			console.error('Failed to fetch latest videos:', error);
			return [];
		}
	},

	// Get videos by tag
	getByTag: async (tag: string, limit: number = 9): Promise<Video[]> => {
		try {
			const response = await videosApi.getAll({ tag, limit, page: 0 });
			return response.result || [];
		} catch (error) {
			console.error(`Failed to fetch videos by tag "${tag}":`, error);
			return [];
		}
	},

	// Get videos by author
	getByAuthor: async (username: string, limit: number = 9): Promise<Video[]> => {
		try {
			const response = await videosApi.getAll({ username, limit, page: 0 });
			return response.result || [];
		} catch (error) {
			console.error(`Failed to fetch videos by author "${username}":`, error);
			return [];
		}
	},

	// Search videos
	search: async (searchTerm: string, limit: number = 9): Promise<Video[]> => {
		try {
			const response = await videosApi.getAll({ search: searchTerm, limit, page: 0 });
			return response.result || [];
		} catch (error) {
			console.error(`Failed to search videos: "${searchTerm}"`, error);
			return [];
		}
	},

	// Get video by ID
	getById: async (id: string): Promise<Video | null> => {
		try {
			return await videosApi.getById(id);
		} catch (error) {
			console.error(`Failed to fetch video by ID "${id}":`, error);
			return null;
		}
	},

	// Get paginated videos
	getPaginated: async (
		page: number = 0,
		limit: number = 9
	): Promise<{ videos: Video[]; total: number }> => {
		try {
			const response = await videosApi.getAll({ page, limit });
			return {
				videos: response.result || [],
				total: response.total || 0
			};
		} catch (error) {
			console.error(`Failed to fetch paginated videos (page ${page}):`, error);
			return {
				videos: [],
				total: 0
			};
		}
	}
};
